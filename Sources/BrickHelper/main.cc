// Chromium sub-process entry point. Copied into the five
// "Brick Helper (…).app" bundles by scripts/bundle.sh.
//
// In renderer processes it also does cosmetic filtering + scriptlet injection:
// the browser process sends uBlock Origin's engine bundle and the cosmetic +
// scriptlet state over IPC (renderers are sandboxed and can't read files); each
// renderer runs it in JavaScriptCore and, when a page's JS context is created
// (before any page script runs), evaluates the page script it produces.

#include <unistd.h>

#include <mutex>
#include <set>
#include <string>

#include "brick_site.h"
#include "brick_ubo.h"
#include "include/cef_app.h"
#include "include/cef_command_line.h"
#include "include/cef_sandbox_mac.h"
#include "include/cef_render_process_handler.h"
#include "include/cef_v8.h"
#include "include/wrapper/cef_library_loader.h"

namespace {

/// Renderer-local copy of the blocker state. Pushed by the browser process (see
/// brick_site.h); a sandboxed renderer can't read it from disk.
class RendererBlocker {
 public:
  void Apply(CefRefPtr<CefDictionaryValue> state) {
    static const bool debug = getenv("BRICK_ADBLOCK_DEBUG") != nullptr;
    if (debug)
      fprintf(stderr, "[brick-adblock] renderer %d state: %s gen=%d selfie=%d bundle=%d engine=%d\n", (int)getpid(),
              state ? "yes" : "null", state && state->HasKey(brick::kKeyGeneration) ? state->GetInt(brick::kKeyGeneration) : -1,
              state && state->HasKey(brick::kKeySelfie), state && state->HasKey(brick::kKeyBundle), engine_ != nullptr);
    if (!state) return;
    if (state->HasKey(brick::kKeyDisabledHosts))
      disabled_ = brick::ParseDisabledHosts(state->GetString(brick::kKeyDisabledHosts).ToString());
    if (!state->HasKey(brick::kKeyGeneration)) return;
    int gen = state->GetInt(brick::kKeyGeneration);
    if (gen == generation_ && engine_) return;  // same engine: skip the restore
    if (!state->HasKey(brick::kKeySelfie)) return;
    std::string selfie = state->GetString(brick::kKeySelfie).ToString();
    if (selfie.empty()) return;
    // The bundle is only needed to create the JS context, once per process.
    if (!engine_) {
      if (!state->HasKey(brick::kKeyBundle)) return;
      engine_ = brick::ubo::Engine::Create(state->GetString(brick::kKeyBundle).ToString());
      if (debug) fprintf(stderr, "[brick-adblock] renderer %d JavaScriptCore engine %s\n", (int)getpid(), engine_ ? "created" : "FAILED");
      if (!engine_) return;
    }
    bool restored = engine_->LoadExtSelfie(selfie);
    if (debug) fprintf(stderr, "[brick-adblock] renderer %d restore %s\n", (int)getpid(), restored ? "ok" : "FAILED");
    if (!restored) return;
    generation_ = gen;
  }

  brick::ubo::Engine *Engine() { return engine_; }

  bool Disabled(const std::string &topURL) {
    return brick::HostDisabled(disabled_, brick::SiteHost(topURL));
  }

 private:
  brick::ubo::Engine *engine_ = nullptr;
  int generation_ = -1;
  std::set<std::string> disabled_;
};

RendererBlocker gBlocker;

/// window.__brickAdblock(classesJSON, idsJSON, hostname, exceptionsJSON) -> CSS ("" when none)
class SelectorsHandler : public CefV8Handler {
 public:
  bool Execute(const CefString &name, CefRefPtr<CefV8Value> object, const CefV8ValueList &args,
               CefRefPtr<CefV8Value> &retval, CefString &exception) override {
    brick::ubo::Engine *engine = gBlocker.Engine();
    if (!engine || args.size() < 4) {
      retval = CefV8Value::CreateString("");
      return true;
    }
    retval = CefV8Value::CreateString(engine->Generic(args[2]->GetStringValue().ToString(),
                                                      args[0]->GetStringValue().ToString(),
                                                      args[1]->GetStringValue().ToString(),
                                                      args[3]->GetStringValue().ToString()));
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
    brick::ubo::Engine *engine = gBlocker.Engine();
    if (!engine) return;

    std::string script;
    bool has = engine->PageScript(url, brick::IsWebURL(top) ? top : url, &script);
    if (getenv("BRICK_ADBLOCK_DEBUG"))
      fprintf(stderr, "[brick-adblock] renderer %d page script %s (%zu bytes) for %s\n", (int)getpid(),
              has ? "yes" : "no", script.size(), url.c_str());
    if (!has) return;
    context->GetGlobal()->SetValue("__brickAdblock",
                                   CefV8Value::CreateFunction("__brickAdblock", new SelectorsHandler()),
                                   V8_PROPERTY_ATTRIBUTE_DONTENUM);
    CefRefPtr<CefV8Value> result;
    CefRefPtr<CefV8Exception> exception;
    context->Eval(script, "brick-adblock://page-script", 0, result, exception);
  }

 private:
  IMPLEMENT_REFCOUNTING(HelperApp);
};

}  // namespace

int main(int argc, char *argv[]) {
  // Sandboxed renderers can't map JIT memory; run JavaScriptCore as an interpreter (still fast enough:
  // page scripts build in a few ms). Must be set before JavaScriptCore initialises.
  setenv("JSC_useJIT", "0", 1);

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
