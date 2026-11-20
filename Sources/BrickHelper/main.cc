// Chromium sub-process entry point. Copied into the five
// "Brick Helper (…).app" bundles by scripts/bundle.sh.
//
// In renderer processes it also does cosmetic filtering + scriptlet injection:
// the browser process sends the compiled adblock engine over IPC (renderers are
// sandboxed and can't read files); each renderer loads it and, when a page's JS
// context is created (before any page script runs), evaluates the page script
// produced by ba_page_script().

#include <unistd.h>

#include <mutex>
#include <set>
#include <string>

#include "brick_adblock.h"
#include "brick_adblock_site.h"
#include "include/cef_app.h"
#include "include/cef_command_line.h"
#include "include/cef_sandbox_mac.h"
#include "include/cef_render_process_handler.h"
#include "include/cef_v8.h"
#include "include/wrapper/cef_library_loader.h"

namespace {

/// Renderer-local copy of the blocker state. Pushed by the browser process (see
/// brick_adblock_site.h); a sandboxed renderer can't read it from disk.
class RendererBlocker {
 public:
  void Apply(CefRefPtr<CefDictionaryValue> state) {
    if (!state) return;
    if (state->HasKey(brick::kKeyDisabledHosts))
      disabled_ = brick::ParseDisabledHosts(state->GetString(brick::kKeyDisabledHosts).ToString());
    if (!state->HasKey(brick::kKeyGeneration)) return;
    int gen = state->GetInt(brick::kKeyGeneration);
    if (gen == generation_ && engine_) return;  // same engine: skip the deserialize
    CefRefPtr<CefBinaryValue> bytes =
        state->HasKey(brick::kKeyEngine) ? state->GetBinary(brick::kKeyEngine) : nullptr;
    if (!bytes || bytes->GetSize() == 0) return;
    std::string raw(bytes->GetSize(), '\0');
    bytes->GetData(raw.data(), raw.size(), 0);
    BAEngine *fresh = ba_engine_from_bytes(reinterpret_cast<const unsigned char *>(raw.data()), raw.size());
    if (!fresh) return;
    if (state->HasKey(brick::kKeyResources)) {
      std::string resources = state->GetString(brick::kKeyResources).ToString();
      if (!resources.empty()) ba_engine_use_resources_json(fresh, resources.c_str());
    }
    if (engine_) ba_engine_free(engine_);
    engine_ = fresh;
    generation_ = gen;
  }

  BAEngine *Engine() { return engine_; }

  bool Disabled(const std::string &topURL) {
    return brick::HostDisabled(disabled_, brick::SiteHost(topURL));
  }

 private:
  BAEngine *engine_ = nullptr;
  int generation_ = -1;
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

  void OnBrowserCreated(CefRefPtr<CefBrowser> browser, CefRefPtr<CefDictionaryValue> extra_info) override {
    gBlocker.Apply(extra_info);
  }

  bool OnProcessMessageReceived(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                                CefProcessId source_process, CefRefPtr<CefProcessMessage> message) override {
    if (message->GetName() != brick::kAdblockMessage) return false;
    gBlocker.Apply(message->GetArgumentList()->GetDictionary(0));
    return true;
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
  // Must come first: it locks the process down (macOS Seatbelt) before any web
  // content or Chromium code runs in it. libcef_sandbox.dylib ships inside the framework.
  CefScopedSandboxContext sandboxContext;
  if (!sandboxContext.Initialize(argc, argv)) return 1;

  CefScopedLibraryLoader libraryLoader;
  if (!libraryLoader.LoadInHelper()) return 1;

  CefMainArgs mainArgs(argc, argv);
  CefRefPtr<HelperApp> app = new HelperApp();
  return CefExecuteProcess(mainArgs, app, nullptr);
}
