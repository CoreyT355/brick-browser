// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#include "chrome/renderer/brick/brick_page_observer.h"

#include <array>
#include <map>

#include "base/json/json_writer.h"
#include "base/no_destructor.h"
#include "base/values.h"
#include "chrome/common/brick/brick_site.h"
#include "chrome/common/brick/brick_ubo.h"
#include "chrome/renderer/brick/brick_renderer.h"
#include "content/public/common/isolated_world_ids.h"
#include "content/public/renderer/render_frame.h"
#include "third_party/blink/public/platform/browser_interface_broker_proxy.h"
#include "third_party/blink/public/platform/web_url.h"
#include "third_party/blink/public/web/web_document.h"
#include "third_party/blink/public/web/web_local_frame.h"
#include "third_party/blink/public/platform/web_security_origin.h"
#include "url/origin.h"
#include "url/gurl.h"
#include "v8/include/v8-context.h"
#include "v8/include/v8-function.h"
#include "v8/include/v8-isolate.h"
#include "v8/include/v8-primitive.h"
#include "v8/include/v8-script.h"

namespace brick {

namespace {

// The same scripts as CEF Brick's renderer helper
// (Sources/BrickHelper/main.cc in Brick's repository).

// Reports, once, the first real keystroke into a text field, text area or
// editable element, so the memory saver never unloads a tab with a
// half-written comment or form. Scripted (untrusted) input events don't count.
const char kEditedScript[] = R"JS((function () {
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

// Passive wheel listener. Reports the horizontal delta (sign flipped: fingers
// right = positive = back) only when nothing under the pointer can scroll that
// way. Never calls preventDefault.
const char kOverscrollScript[] = R"JS((function () {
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

std::map<content::RenderFrame*, PageObserver*>& Observers() {
  static base::NoDestructor<std::map<content::RenderFrame*, PageObserver*>>
      observers;
  return *observers;
}

// The observer of the frame whose script called.
PageObserver* Caller(const v8::FunctionCallbackInfo<v8::Value>& info) {
  blink::WebLocalFrame* frame = blink::WebLocalFrame::FrameForContext(
      info.GetIsolate()->GetCurrentContext());
  if (!frame) {
    return nullptr;
  }
  auto it = Observers().find(content::RenderFrame::FromWebFrame(frame));
  return it == Observers().end() ? nullptr : it->second;
}

void Edited(const v8::FunctionCallbackInfo<v8::Value>& info) {
  if (PageObserver* observer = Caller(info)) {
    observer->host()->Edited();
  }
}

void Overscroll(const v8::FunctionCallbackInfo<v8::Value>& info) {
  if (info.Length() < 1 || !info[0]->IsNumber()) {
    return;
  }
  if (PageObserver* observer = Caller(info)) {
    observer->host()->Overscroll(info[0].As<v8::Number>()->Value());
  }
}

// Defines a hidden (non-enumerable) global function, then runs the script
// that takes it.
void Inject(v8::Isolate* isolate,
            v8::Local<v8::Context> context,
            const char* name,
            v8::FunctionCallback callback,
            const char* source) {
  v8::TryCatch try_catch(isolate);
  v8::Local<v8::Function> function;
  v8::Local<v8::String> key;
  if (!v8::Function::New(context, callback).ToLocal(&function) ||
      !v8::String::NewFromUtf8(isolate, name).ToLocal(&key) ||
      context->Global()
          ->DefineOwnProperty(context, key, function, v8::DontEnum)
          .IsNothing()) {
    return;
  }
  v8::Local<v8::String> code;
  v8::Local<v8::Script> script;
  if (v8::String::NewFromUtf8(isolate, source).ToLocal(&code) &&
      v8::Script::Compile(context, code).ToLocal(&script)) {
    std::ignore = script->Run(context);
  }
}

// window.__brickAdblock(classesJSON, idsJSON, hostname, exceptionsJSON) ->
// CSS ("" when none): uBlock's generic cosmetic filters for newly seen classes
// and ids (its page script's surveyor calls it).
void Selectors(const v8::FunctionCallbackInfo<v8::Value>& info) {
  v8::Isolate* isolate = info.GetIsolate();
  Renderer* renderer = Renderer::Get();
  ubo::Engine* engine = renderer ? renderer->engine() : nullptr;
  std::string css;
  if (engine && info.Length() >= 4) {
    std::array<std::string, 4> args;
    for (int i = 0; i < 4; i++) {
      if (!info[i]->IsString()) {
        info.GetReturnValue().SetEmptyString();
        return;
      }
      v8::String::Utf8Value value(isolate, info[i]);
      args[i] = *value ? std::string(*value, value.length()) : std::string();
    }
    css = engine->Generic(args[2], args[0], args[1], args[3]);
  }
  v8::Local<v8::String> result;
  if (v8::String::NewFromUtf8(isolate, css.c_str(), v8::NewStringType::kNormal,
                              static_cast<int>(css.size()))
          .ToLocal(&result)) {
    info.GetReturnValue().Set(result);
  }
}

void Run(v8::Isolate* isolate, v8::Local<v8::Context> context, const std::string& source) {
  v8::TryCatch try_catch(isolate);
  v8::Local<v8::String> code;
  v8::Local<v8::Script> script;
  if (v8::String::NewFromUtf8(isolate, source.c_str(), v8::NewStringType::kNormal,
                              static_cast<int>(source.size()))
          .ToLocal(&code) &&
      v8::Script::Compile(context, code).ToLocal(&script)) {
    std::ignore = script->Run(context);
  }
}

// uBlock Origin's page script: scriptlets, site hiding CSS and the generic
// surveyor. `top` is the tab's top-level page.
void InjectAdblock(v8::Isolate* isolate,
                   v8::Local<v8::Context> context,
                   const std::string& url,
                   const std::string& top) {
  Renderer* renderer = Renderer::Get();
  ubo::Engine* engine = renderer ? renderer->engine() : nullptr;
  const std::string& page = IsWebURL(top) ? top : url;
  if (!engine || renderer->Disabled(page)) {
    return;
  }
  std::string script;
  if (!engine->PageScript(url, page, &script)) {
    return;
  }
  v8::Local<v8::Function> function;
  v8::Local<v8::String> key;
  if (!v8::Function::New(context, &Selectors).ToLocal(&function) ||
      !v8::String::NewFromUtf8(isolate, "__brickAdblock").ToLocal(&key) ||
      context->Global()->DefineOwnProperty(context, key, function, v8::DontEnum).IsNothing()) {
    return;
  }
  Run(isolate, context, script);
}

// Per-site custom CSS and JS, independent of the blocker. Each boost's CSS and
// JS run separately so a broken one never affects the page or the others.
void InjectBoosts(v8::Isolate* isolate,
                  v8::Local<v8::Context> context,
                  const std::string& url) {
  Renderer* renderer = Renderer::Get();
  if (!renderer) {
    return;
  }
  const std::string host = SiteHost(url);
  for (const Renderer::Boost& boost : renderer->boosts()) {
    if (!SiteMatches(host, boost.site)) {
      continue;
    }
    if (!boost.css.empty()) {
      std::string literal;
      base::JSONWriter::Write(base::Value(boost.css), &literal);
      Run(isolate, context,
          "(function(css){try{var add=function(){var s=document.createElement('style');"
          "s.setAttribute('data-brick-boost','');s.textContent=css;"
          "(document.head||document.documentElement).appendChild(s);};"
          "if(document.documentElement){add();}else{var mo=new MutationObserver(function(){"
          "if(document.documentElement){mo.disconnect();add();}});mo.observe(document,{childList:true});}"
          "}catch(e){}})(" + literal + ");");
    }
    if (!boost.js.empty()) {
      Run(isolate, context, boost.js);
    }
  }
}

}  // namespace

PageObserver::PageObserver(content::RenderFrame* render_frame)
    : content::RenderFrameObserver(render_frame) {
  Observers()[render_frame] = this;
}

PageObserver::~PageObserver() {
  Observers().erase(render_frame());
}

void PageObserver::OnDestruct() {
  delete this;
}

mojom::PageHost* PageObserver::host() {
  if (!host_.is_bound()) {
    render_frame()->GetBrowserInterfaceBroker().GetInterface(
        host_.BindNewPipeAndPassReceiver());
  }
  return host_.get();
}

void PageObserver::DidCreateScriptContext(v8::Local<v8::Context> context,
                                          int32_t world_id) {
  // The page's own world, web pages only (like the CEF helper).
  if (world_id != content::ISOLATED_WORLD_ID_GLOBAL) {
    return;
  }
  GURL url(render_frame()->GetWebFrame()->GetDocument().Url());
  if (!url.SchemeIsHTTPOrHTTPS()) {
    return;
  }
  v8::Isolate* isolate = v8::Isolate::GetCurrent();
  v8::HandleScope handle_scope(isolate);
  v8::Context::Scope context_scope(context);
  // Unsaved-input reporter for the memory saver: every frame.
  Inject(isolate, context, "__brickEdited", &Edited, kEditedScript);
  // Swipe-to-navigate reporter: top-level frame only.
  if (render_frame()->IsMainFrame()) {
    Inject(isolate, context, "__brickOverscroll", &Overscroll,
           kOverscrollScript);
  }
  // The tab's top-level page (in another process for a cross-site frame).
  blink::WebFrame* top_frame = render_frame()->GetWebFrame()->Top();
  std::string top =
      top_frame->IsWebLocalFrame()
          ? GURL(top_frame->ToWebLocalFrame()->GetDocument().Url()).spec()
          : url::Origin(top_frame->GetSecurityOrigin()).GetURL().spec();
  InjectAdblock(isolate, context, url.spec(), top);
  InjectBoosts(isolate, context, url.spec());
}

}  // namespace brick
