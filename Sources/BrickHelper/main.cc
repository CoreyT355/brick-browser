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
#include <vector>

#include "brick_site.h"
#include "brick_ubo.h"
#include "include/cef_app.h"
#include "include/cef_command_line.h"
#include "include/cef_parser.h"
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
    if (state->HasKey(brick::kKeyBoosts)) ParseBoosts(state->GetString(brick::kKeyBoosts).ToString());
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

  struct Boost { std::string site, css, js; };
  const std::vector<Boost> &Boosts() const { return boosts_; }

  bool Disabled(const std::string &topURL) {
    return brick::HostDisabled(disabled_, brick::SiteHost(topURL));
  }

 private:
  void ParseBoosts(const std::string &json) {
    boosts_.clear();
    CefRefPtr<CefValue> value = CefParseJSON(json, JSON_PARSER_RFC);
    if (!value || value->GetType() != VTYPE_LIST) return;
    CefRefPtr<CefListValue> list = value->GetList();
    for (size_t i = 0; i < list->GetSize(); i++) {
      CefRefPtr<CefDictionaryValue> d = list->GetDictionary(i);
      if (!d) continue;
      boosts_.push_back({d->GetString("site").ToString(), d->GetString("css").ToString(), d->GetString("js").ToString()});
    }
  }

  std::vector<Boost> boosts_;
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

/// window.__brickOverscroll(deltaX): forwards unconsumed horizontal wheel deltas to the browser process.
class OverscrollHandler : public CefV8Handler {
 public:
  bool Execute(const CefString &name, CefRefPtr<CefV8Value> object, const CefV8ValueList &args,
               CefRefPtr<CefV8Value> &retval, CefString &exception) override {
    if (args.empty() || !args[0]->IsDouble()) return true;
    CefRefPtr<CefV8Context> ctx = CefV8Context::GetCurrentContext();
    if (!ctx) return true;
    CefRefPtr<CefFrame> frame = ctx->GetFrame();
    if (!frame) return true;
    CefRefPtr<CefProcessMessage> msg = CefProcessMessage::Create(brick::kOverscrollMessage);
    msg->GetArgumentList()->SetDouble(0, args[0]->GetDoubleValue());
    frame->SendProcessMessage(PID_BROWSER, msg);
    return true;
  }
  IMPLEMENT_REFCOUNTING(OverscrollHandler);
};

/// window.__brickMedia(audible, playingVideo): reports this frame's media activity to the browser process.
class MediaHandler : public CefV8Handler {
 public:
  bool Execute(const CefString &name, CefRefPtr<CefV8Value> object, const CefV8ValueList &args,
               CefRefPtr<CefV8Value> &retval, CefString &exception) override {
    if (args.size() < 2) return true;
    CefRefPtr<CefV8Context> ctx = CefV8Context::GetCurrentContext();
    if (!ctx) return true;
    CefRefPtr<CefFrame> frame = ctx->GetFrame();
    if (!frame) return true;
    SendMediaReport(frame, args[0]->GetBoolValue(), args[1]->GetBoolValue());
    return true;
  }
  static void SendMediaReport(CefRefPtr<CefFrame> frame, bool audible, bool video) {
    CefRefPtr<CefProcessMessage> msg = CefProcessMessage::Create(brick::kMediaMessage);
    CefRefPtr<CefListValue> a = msg->GetArgumentList();
    a->SetString(0, frame->GetIdentifier());
    a->SetBool(1, audible);
    a->SetBool(2, video);
    frame->SendProcessMessage(PID_BROWSER, msg);
  }
  IMPLEMENT_REFCOUNTING(MediaHandler);
};

// Reports whether any media element in this frame is playing audibly / playing video. Capture-phase
// listeners see every media element, including ones never attached to the DOM. Web Audio is not seen.
static const char kMediaScript[] = R"JS((function () {
  var send = globalThis.__brickMedia;
  try { delete globalThis.__brickMedia; } catch (e) {}
  if (typeof send !== 'function') return;
  var seen = new Set(), lastA = false, lastV = false, queued = false;
  function compute() {
    queued = false;
    var a = false, v = false;
    seen.forEach(function (el) {
      var playing = !el.paused && !el.ended && el.readyState >= 2;
      if (!playing) return;
      if (!el.muted && el.volume > 0) a = true;
      if (el.tagName === 'VIDEO' && el.videoWidth > 0 && el.videoHeight > 0) v = true;
    });
    if (a !== lastA || v !== lastV) { lastA = a; lastV = v; send(a, v); }
  }
  function note(e) {
    var t = e.target;
    if (!t || (t.tagName !== 'VIDEO' && t.tagName !== 'AUDIO')) return;
    seen.add(t);
    if (!queued) { queued = true; setTimeout(compute, 0); }
  }
  ['play', 'playing', 'pause', 'ended', 'emptied', 'volumechange'].forEach(function (n) {
    window.addEventListener(n, note, true);
  });
})();)JS";

/// window.__brickEdited(): tells the browser process the user typed into this frame (see kEditedScript).
class EditedHandler : public CefV8Handler {
 public:
  bool Execute(const CefString &name, CefRefPtr<CefV8Value> object, const CefV8ValueList &args,
               CefRefPtr<CefV8Value> &retval, CefString &exception) override {
    CefRefPtr<CefV8Context> ctx = CefV8Context::GetCurrentContext();
    CefRefPtr<CefFrame> frame = ctx ? ctx->GetFrame() : nullptr;
    if (frame) frame->SendProcessMessage(PID_BROWSER, CefProcessMessage::Create(brick::kEditedMessage));
    return true;
  }
  IMPLEMENT_REFCOUNTING(EditedHandler);
};

// Reports, once, the first real keystroke into a text field, text area or editable element, so the memory saver
// never unloads a tab with a half-written comment or form. Scripted (untrusted) input events don't count.
static const char kEditedScript[] = R"JS((function () {
  var send = globalThis.__brickEdited;
  try { delete globalThis.__brickEdited; } catch (e) {}
  if (typeof send !== 'function') return;
  function editable(t) {
    if (!t || t.nodeType !== 1) return false;
    if (t.isContentEditable || t.tagName === 'TEXTAREA') return true;
    if (t.tagName !== 'INPUT') return false;
    return !/^(button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/i.test(t.type || '');
  }
  function onInput(e) {
    if (!e.isTrusted || !editable(e.composedPath ? e.composedPath()[0] : e.target)) return;
    window.removeEventListener('input', onInput, true);
    send();
  }
  window.addEventListener('input', onInput, true);
})();)JS";

// Passive wheel listener. Reports the horizontal delta (sign flipped: fingers right = positive = back)
// only when nothing under the pointer can scroll that way. Never calls preventDefault.
static const char kOverscrollScript[] = R"JS((function () {
  var send = globalThis.__brickOverscroll;
  try { delete globalThis.__brickOverscroll; } catch (e) {}
  if (typeof send !== 'function') return;
  var pending = 0, scheduled = false;
  function canScroll(el, dx) {
    var cs = getComputedStyle(el);
    var ox = cs.overflowX;
    if (ox !== 'auto' && ox !== 'scroll' && ox !== 'overlay') return false;
    if (el.scrollWidth <= el.clientWidth + 1) return false;
    return dx > 0 ? el.scrollLeft + el.clientWidth < el.scrollWidth - 1 : el.scrollLeft > 0;
  }
  function consumed(target, dx) {
    for (var el = target; el && el !== document.documentElement && el.nodeType === 1; el = el.parentElement) {
      if (canScroll(el, dx)) return true;
    }
    var root = document.scrollingElement || document.documentElement;
    if (root && root.scrollWidth > root.clientWidth + 1) {
      if (dx > 0 ? root.scrollLeft + root.clientWidth < root.scrollWidth - 1 : root.scrollLeft > 0) return true;
    }
    return false;
  }
  function flush() {
    scheduled = false;
    var d = pending; pending = 0;
    if (d !== 0) send(d);
  }
  window.addEventListener('wheel', function (e) {
    var dx = e.deltaX;
    if (!dx || Math.abs(dx) <= Math.abs(e.deltaY) || e.ctrlKey) return;
    if (consumed(e.target, dx)) return;
    pending += -dx;
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
  }, { passive: true, capture: true });
})();)JS";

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

  void OnContextReleased(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                         CefRefPtr<CefV8Context> context) override {
    // A frame going away (navigation, removal) stops whatever it was playing.
    if (!frame || !brick::IsWebURL(frame->GetURL().ToString())) return;
    MediaHandler::SendMediaReport(frame, false, false);
  }

  void OnContextCreated(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                        CefRefPtr<CefV8Context> context) override {
    // Any of these can be null (pre-rendered pages, frames being detached);
    // dereferencing a null CefRefPtr aborts the whole renderer process.
    if (!frame || !browser) return;
    std::string url = frame->GetURL().ToString();
    if (!brick::IsWebURL(url)) return;
    // Media reporter: every frame, independent of the ad blocker.
    {
      context->GetGlobal()->SetValue("__brickMedia",
                                     CefV8Value::CreateFunction("__brickMedia", new MediaHandler()),
                                     V8_PROPERTY_ATTRIBUTE_DONTENUM);
      CefRefPtr<CefV8Value> r;
      CefRefPtr<CefV8Exception> e;
      context->Eval(kMediaScript, "brick://media", 0, r, e);
    }
    // Unsaved-input reporter for the memory saver: every frame (comment boxes often live in iframes).
    {
      context->GetGlobal()->SetValue("__brickEdited", CefV8Value::CreateFunction("__brickEdited", new EditedHandler()),
                                     V8_PROPERTY_ATTRIBUTE_DONTENUM);
      CefRefPtr<CefV8Value> r;
      CefRefPtr<CefV8Exception> e;
      context->Eval(kEditedScript, "brick://edited", 0, r, e);
    }
    // Swipe-to-navigate reporter: top-level frame only, independent of the ad blocker.
    if (frame->IsMain()) {
      context->GetGlobal()->SetValue("__brickOverscroll",
                                     CefV8Value::CreateFunction("__brickOverscroll", new OverscrollHandler()),
                                     V8_PROPERTY_ATTRIBUTE_DONTENUM);
      CefRefPtr<CefV8Value> r;
      CefRefPtr<CefV8Exception> e;
      context->Eval(kOverscrollScript, "brick://overscroll", 0, r, e);
    }
    InjectAdblock(browser, url, context);
    InjectBoosts(url, context);
  }

  /// uBlock Origin's page script: scriptlets, site hiding CSS and the generic surveyor.
  void InjectAdblock(CefRefPtr<CefBrowser> browser, const std::string &url, CefRefPtr<CefV8Context> context) {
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

  /// Per-site custom CSS and JS. Independent of the blocker (works on sites where blocking is off). Each boost's
  /// CSS and JS are evaluated separately so a broken one never affects the page or the other boosts.
  void InjectBoosts(const std::string &url, CefRefPtr<CefV8Context> context) {
    const std::string host = brick::SiteHost(url);
    for (const auto &boost : gBlocker.Boosts()) {
      if (!brick::SiteMatches(host, boost.site)) continue;
      CefRefPtr<CefV8Value> result;
      CefRefPtr<CefV8Exception> exception;
      if (!boost.css.empty()) {
        // JSON-encode the CSS as a JS string literal.
        CefRefPtr<CefValue> literal = CefValue::Create();
        literal->SetString(boost.css);
        std::string css = CefWriteJSON(literal, JSON_WRITER_DEFAULT).ToString();
        std::string script =
            "(function(css){try{var add=function(){var s=document.createElement('style');"
            "s.setAttribute('data-brick-boost','');s.textContent=css;"
            "(document.head||document.documentElement).appendChild(s);};"
            "if(document.documentElement){add();}else{var mo=new MutationObserver(function(){"
            "if(document.documentElement){mo.disconnect();add();}});mo.observe(document,{childList:true});}"
            "}catch(e){}})(" + css + ");";
        context->Eval(script, "brick://boost-css", 0, result, exception);
      }
      if (!boost.js.empty()) context->Eval(boost.js, "brick://boost-js", 0, result, exception);
    }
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
