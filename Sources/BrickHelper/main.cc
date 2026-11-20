// Chromium sub-process entry point. Copied into the five
// "Brick Helper (…).app" bundles by scripts/bundle.sh.
//
// In renderer processes it also does cosmetic filtering + scriptlet injection:
// the browser process saves the compiled adblock engine to a directory passed
// via --brick-adblock-dir; each renderer loads it and, when a page's JS
// context is created (before any page script runs), evaluates the page script
// produced by ba_page_script().
#include <sys/stat.h>

#include <mutex>
#include <set>
#include <string>

#include "brick_adblock.h"
#include "brick_adblock_site.h"
#include "include/cef_app.h"
#include "include/cef_command_line.h"
#include "include/cef_render_process_handler.h"
#include "include/cef_v8.h"
#include "include/wrapper/cef_library_loader.h"

namespace {

std::string ReadFile(const std::string &path) {
  std::ifstream in(path, std::ios::binary);
  return std::string((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
}

// Nanosecond resolution: a per-site toggle followed quickly by a reload can
// land in the same second as the previous write.
long long ModTime(const std::string &path) {
  struct stat st {};
  if (stat(path.c_str(), &st) != 0) return 0;
  return (long long)st.st_mtimespec.tv_sec * 1000000000LL + st.st_mtimespec.tv_nsec;
}

/// Renderer-local copy of the engine; reloaded when the browser rebuilds it.
class RendererBlocker {
 public:
  void Configure(const std::string &dir) { dir_ = dir; }

  BAEngine *Engine() {
    if (dir_.empty()) return nullptr;
    std::string enginePath = dir_ + "/" + brick::kEngineFile;
    long long mtime = ModTime(enginePath);
    if (mtime != engineMTime_) {
      engineMTime_ = mtime;
      if (engine_) ba_engine_free(engine_);
      engine_ = mtime ? ba_engine_load(enginePath.c_str()) : nullptr;
      if (engine_) {
        std::string resources = ReadFile(dir_ + "/" + brick::kResourcesFile);
        if (!resources.empty()) ba_engine_use_resources_json(engine_, resources.c_str());
      }
    }
    return engine_;
  }

  bool Disabled(const std::string &topURL) {
    std::string path = dir_ + "/" + brick::kDisabledHostsFile;
    long long mtime = ModTime(path);
    if (mtime != hostsMTime_) {
      hostsMTime_ = mtime;
      disabled_ = brick::ReadDisabledHosts(path);
    }
    return brick::HostDisabled(disabled_, brick::SiteHost(topURL));
  }

 private:
  std::string dir_;
  BAEngine *engine_ = nullptr;
  long long engineMTime_ = -1, hostsMTime_ = -1;
  std::set<std::string> disabled_;
};

RendererBlocker gBlocker;

/// window.__brickAdblock(classesJSON, idsJSON, exceptionsJSON) -> selectorsJSON
class SelectorsHandler : public CefV8Handler {
 public:
  bool Execute(const CefString &name, CefRefPtr<CefV8Value> object, const CefV8ValueList &args,
               CefRefPtr<CefV8Value> &retval, CefString &exception) override {
    BAEngine *engine = gBlocker.Engine();
    if (!engine || args.size() < 3) {
      retval = CefV8Value::CreateString("[]");
      return true;
    }
    std::string c = args[0]->GetStringValue(), i = args[1]->GetStringValue(),
                e = args[2]->GetStringValue();
    char *json = ba_hidden_selectors(engine, c.c_str(), i.c_str(), e.c_str());
    retval = CefV8Value::CreateString(json ? json : "[]");
    ba_string_free(json);
    return true;
  }
  IMPLEMENT_REFCOUNTING(SelectorsHandler);
};

class HelperApp : public CefApp, public CefRenderProcessHandler {
 public:
  CefRefPtr<CefRenderProcessHandler> GetRenderProcessHandler() override { return this; }

  void OnWebKitInitialized() override {
    auto cl = CefCommandLine::GetGlobalCommandLine();
    if (cl && cl->HasSwitch(brick::kAdblockDirSwitch))
      gBlocker.Configure(cl->GetSwitchValue(brick::kAdblockDirSwitch).ToString());
  }

  void OnContextCreated(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                        CefRefPtr<CefV8Context> context) override {
    // Any of these can be null (pre-rendered pages, frames being detached);
    // dereferencing a null CefRefPtr aborts the whole renderer process.
    if (!frame || !browser) return;
    std::string url = frame->GetURL().ToString();
    if (!brick::IsWebURL(url)) return;
    CefRefPtr<CefFrame> mainFrame = browser->GetMainFrame();
    std::string top = mainFrame ? mainFrame->GetURL().ToString() : url;
    if (gBlocker.Disabled(brick::IsWebURL(top) ? top : url)) return;
    BAEngine *engine = gBlocker.Engine();
    if (!engine) return;

    char *script = ba_page_script(engine, url.c_str());
    if (!script) return;
    context->GetGlobal()->SetValue("__brickAdblock",
                                   CefV8Value::CreateFunction("__brickAdblock", new SelectorsHandler()),
                                   V8_PROPERTY_ATTRIBUTE_DONTENUM);
    CefRefPtr<CefV8Value> result;
    CefRefPtr<CefV8Exception> exception;
    context->Eval(script, "brick-adblock://page-script", 0, result, exception);
    ba_string_free(script);
  }

 private:
  IMPLEMENT_REFCOUNTING(HelperApp);
};

}  // namespace

int main(int argc, char *argv[]) {
  CefScopedLibraryLoader libraryLoader;
  if (!libraryLoader.LoadInHelper()) return 1;

  CefMainArgs mainArgs(argc, argv);
  CefRefPtr<HelperApp> app = new HelperApp();
  return CefExecuteProcess(mainArgs, app, nullptr);
}
