// Runs Resources/Adblock/ubo-engine.js (uBlock Origin's filtering engines, GPLv3,
// bundled by scripts/build-ubo-engine.mjs) inside JavaScriptCore.
//
// Used by the browser process (network matching, list compilation) and by each
// renderer (cosmetic filtering and scriptlets). Calls are serialised by a mutex:
// a JS context is single-threaded, and the browser process matches requests on
// a sequence of its own.
#pragma once

#include <JavaScriptCore/JavaScriptCore.h>

#include <cstdio>
#include <mutex>
#include <string>
#include <vector>

namespace brick::ubo {

class Engine {
 public:
  /// Evaluates the bundle. nullptr on failure.
  static Engine *Create(const std::string &bundleSource) {
    auto *e = new Engine();
    if (!e->Init(bundleSource)) {
      delete e;
      return nullptr;
    }
    return e;
  }

  ~Engine() {
    if (api_) JSValueUnprotect(ctx_, api_);
    if (ctx_) JSGlobalContextRelease(ctx_);
  }

  /// Compiles one filter list's text (slow; do once per download and keep the result).
  bool Compile(const std::string &raw, const std::string &name, bool trusted, std::string *out) {
    std::lock_guard<std::mutex> lock(mu_);
    JSValueRef args[] = {Str(raw), Str(name), JSValueMakeBoolean(ctx_, trusted)};
    return StringResult(Call("compile", 3, args), out);
  }

  /// Replaces the engine's contents with already-compiled lists. `full` loads the network
  /// engine too (browser process); renderers only need cosmetic rules and scriptlets.
  bool Load(const std::vector<std::string> &compiled, bool full) {
    std::lock_guard<std::mutex> lock(mu_);
    // The collector only scans the C stack, not this vector's heap storage: protect each string
    // until the array that owns them exists.
    std::vector<JSValueRef> items;
    for (auto &c : compiled) {
      JSValueRef v = Str(c);
      JSValueProtect(ctx_, v);
      items.push_back(v);
    }
    JSValueRef exc = nullptr;
    JSObjectRef array = JSObjectMakeArray(ctx_, items.size(), items.data(), &exc);
    for (JSValueRef v : items) JSValueUnprotect(ctx_, v);
    if (exc) return Report("load", exc), false;
    JSValueProtect(ctx_, array);
    JSValueRef args[] = {array, Str(full ? "all" : "ext")};
    bool ok = Call("load", 2, args) != nullptr;
    JSValueUnprotect(ctx_, array);
    return ok;
  }

  /// Cosmetic + scriptlet state for renderers.
  bool ExtSelfie(std::string *out) {
    std::lock_guard<std::mutex> lock(mu_);
    return StringResult(Call("extSelfie", 0, nullptr), out);
  }
  bool LoadExtSelfie(const std::string &selfie) {
    std::lock_guard<std::mutex> lock(mu_);
    JSValueRef args[] = {Str(selfie)};
    return Call("loadExtSelfie", 1, args) != nullptr;
  }

  /// 0 = no match, 1 = block, 2 = explicit allow.
  int Match(const std::string &url, const std::string &origin, const char *type) {
    std::lock_guard<std::mutex> lock(mu_);
    JSValueRef args[] = {Str(url), Str(origin), Str(type)};
    JSValueRef r = Call("match", 3, args);
    return r ? (int)JSValueToNumber(ctx_, r, nullptr) : 0;
  }

  /// Name of the stub resource uBlock would redirect a blocked request to ("" when none).
  std::string MatchRedirect(const std::string &url, const std::string &origin, const char *type) {
    std::lock_guard<std::mutex> lock(mu_);
    JSValueRef args[] = {Str(url), Str(origin), Str(type)};
    JSValueRef r = Call("matchRedirect", 3, args);
    std::string out;
    if (r && JSValueIsString(ctx_, r)) StringResult(r, &out);
    return out;
  }

  /// The URL with `$removeparam` parameters stripped ("" when no filter changes it).
  std::string MatchRemoveParam(const std::string &url, const std::string &origin, const char *type) {
    std::lock_guard<std::mutex> lock(mu_);
    JSValueRef args[] = {Str(url), Str(origin), Str(type)};
    JSValueRef r = Call("matchRemoveParam", 3, args);
    std::string out;
    if (r && JSValueIsString(ctx_, r)) StringResult(r, &out);
    return out;
  }

  /// The script to evaluate in a page's main world at document start. False when none applies.
  bool PageScript(const std::string &url, const std::string &top, std::string *out) {
    std::lock_guard<std::mutex> lock(mu_);
    JSValueRef args[] = {Str(url), Str(top)};
    JSValueRef r = Call("pageScript", 2, args);
    if (!r || !JSValueIsString(ctx_, r)) return false;
    return StringResult(r, out);
  }

  /// CSS for newly seen classes/ids ("" when none). Arguments are JSON arrays.
  std::string Generic(const std::string &hostname, const std::string &classes, const std::string &ids,
                      const std::string &exceptions) {
    std::lock_guard<std::mutex> lock(mu_);
    JSValueRef args[] = {Str(hostname), Str(classes), Str(ids), Str(exceptions)};
    std::string out;
    StringResult(Call("generic", 4, args), &out);
    return out;
  }

 private:
  Engine() = default;

  bool Init(const std::string &source) {
    ctx_ = JSGlobalContextCreate(nullptr);
    if (!ctx_) return false;
    JSStringRef script = JSStringCreateWithUTF8CString(source.c_str());
    JSValueRef exc = nullptr;
    JSEvaluateScript(ctx_, script, nullptr, nullptr, 1, &exc);
    JSStringRelease(script);
    if (exc) return Report("bundle", exc), false;

    JSObjectRef global = JSContextGetGlobalObject(ctx_);
    JSStringRef name = JSStringCreateWithUTF8CString("BrickUBO");
    JSValueRef api = JSObjectGetProperty(ctx_, global, name, &exc);
    JSStringRelease(name);
    if (exc || !JSValueIsObject(ctx_, api)) return false;
    api_ = JSValueToObject(ctx_, api, nullptr);
    JSValueProtect(ctx_, api_);
    return true;
  }

  JSValueRef Str(const std::string &s) {
    JSStringRef j = JSStringCreateWithUTF8CString(s.c_str());
    JSValueRef v = JSValueMakeString(ctx_, j);
    JSStringRelease(j);
    return v;
  }

  JSValueRef Call(const char *fn, size_t argc, const JSValueRef *argv) {
    JSStringRef name = JSStringCreateWithUTF8CString(fn);
    JSValueRef exc = nullptr;
    JSValueRef f = JSObjectGetProperty(ctx_, api_, name, &exc);
    JSStringRelease(name);
    if (exc || !JSValueIsObject(ctx_, f)) return nullptr;
    JSValueRef result = JSObjectCallAsFunction(ctx_, JSValueToObject(ctx_, f, nullptr), api_, argc, argv, &exc);
    if (exc) return Report(fn, exc), nullptr;
    return result;
  }

  bool StringResult(JSValueRef v, std::string *out) {
    if (!v || !JSValueIsString(ctx_, v)) return false;
    JSStringRef s = JSValueToStringCopy(ctx_, v, nullptr);
    if (!s) return false;
    std::string buf(JSStringGetMaximumUTF8CStringSize(s), '\0');
    buf.resize(JSStringGetUTF8CString(s, buf.data(), buf.size()) - 1);
    JSStringRelease(s);
    *out = std::move(buf);
    return true;
  }

  void Report(const char *where, JSValueRef exc) {
    std::string msg;
    JSStringRef s = JSValueToStringCopy(ctx_, exc, nullptr);
    if (s) {
      std::string buf(JSStringGetMaximumUTF8CStringSize(s), '\0');
      buf.resize(JSStringGetUTF8CString(s, buf.data(), buf.size()) - 1);
      JSStringRelease(s);
      msg = buf;
    }
    fprintf(stderr, "[brick-ubo] %s failed: %s\n", where, msg.c_str());
  }

  JSGlobalContextRef ctx_ = nullptr;
  JSObjectRef api_ = nullptr;
  std::mutex mu_;
};

}  // namespace brick::ubo
