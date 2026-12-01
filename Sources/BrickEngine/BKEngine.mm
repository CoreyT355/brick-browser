// BrickEngine implementation: CEF <-> Objective-C.
// All CEF browser-process callbacks used here arrive on the UI thread, which on
// macOS is the main thread, so we call straight into AppKit/Swift.
#import <os/log.h>
#import "BrickEngine.h"
#import <QuartzCore/QuartzCore.h>

#include <atomic>
#include <crt_externs.h>
#include <fstream>
#include <map>
#include <memory>
#include <mutex>
#include <set>
#include <vector>
#include <shared_mutex>

#include "include/cef_app.h"
#include "include/cef_application_mac.h"
#include "include/cef_browser.h"
#include "include/base/cef_callback.h"
#include "include/cef_client.h"
#include "include/cef_command_handler.h"
#include "include/cef_context_menu_handler.h"
#include "include/cef_id_mappers.h"
#include "include/cef_version.h"
#include "include/cef_devtools_message_observer.h"
#include "include/cef_parser.h"
#include "include/cef_task.h"
#include "include/wrapper/cef_closure_task.h"
#include "include/wrapper/cef_stream_resource_handler.h"
#include "include/wrapper/cef_library_loader.h"
#include "include/views/cef_box_layout.h"
#include "include/views/cef_browser_view.h"
#include "include/views/cef_browser_view_delegate.h"
#include "include/views/cef_window.h"
#include "include/views/cef_window_delegate.h"

#import "BKPageGeometry.h"

#include "brick_site.h"
#include "brick_ubo.h"

NSNotificationName const BKTabPageWindowDidAttachNotification = @"BKTabPageWindowDidAttachNotification";

static NSString *BKString(const CefString &s) {
  return [NSString stringWithUTF8String:s.ToString().c_str()] ?: @"";
}

#pragma mark - BKApplication

@interface BKApplication () <CefAppProtocol> {
  BOOL _handlingSendEvent;
}
@end

@implementation BKApplication
- (BOOL)isHandlingSendEvent { return _handlingSendEvent; }
- (void)setHandlingSendEvent:(BOOL)value { _handlingSendEvent = value; }
- (void)sendEvent:(NSEvent *)event {
  CefScopedSendingEvent sendingEventScoper;
  [super sendEvent:event];
}
@end

#pragma mark - Global browser registry

static std::unique_ptr<CefScopedLibraryLoader> gLibraryLoader;
static std::map<int, CefRefPtr<CefBrowser>> gBrowsers;
static void (^gCloseAllCompletion)(void) = nil;

static void BKBrowserClosed(int identifier) {
  gBrowsers.erase(identifier);
  if (gBrowsers.empty() && gCloseAllCompletion) {
    auto completion = gCloseAllCompletion;
    gCloseAllCompletion = nil;
    dispatch_async(dispatch_get_main_queue(), completion);
  }
}

#pragma mark - Content blocker state (shared with the IO thread)

static std::shared_mutex gAdblockLock;  // guards gAdblock + gDisabledHosts
static brick::ubo::Engine *gAdblock = nullptr;
static std::set<std::string> gDisabledHosts;
static std::atomic<bool> gAdblockEnabled{true};
static NSString *gAdblockDirectory = nil;

static const char *BKAdblockType(cef_resource_type_t type) {
  switch (type) {
    case RT_SUB_FRAME: return "sub_frame";
    case RT_STYLESHEET: return "stylesheet";
    case RT_SCRIPT:
    case RT_WORKER:
    case RT_SHARED_WORKER:
    case RT_SERVICE_WORKER: return "script";
    case RT_IMAGE:
    case RT_FAVICON: return "image";
    case RT_FONT_RESOURCE: return "font";
    case RT_OBJECT: return "object";
    case RT_MEDIA: return "media";
    case RT_XHR: return "xmlhttprequest";
    case RT_PING: return "ping";
    case RT_CSP_REPORT: return "csp_report";
    default: return "other";
  }
}

/// uBlock's neutered stub resources for $redirect filters, loaded once (browser process only).
struct BKStub { std::string mime; std::string body; };
static const std::map<std::string, BKStub> &BKStubs() {
  static std::map<std::string, BKStub> stubs;
  static std::once_flag once;
  std::call_once(once, [] {
    NSString *path = [NSBundle.mainBundle pathForResource:@"ubo-resources" ofType:@"json" inDirectory:@"Adblock"];
    NSData *data = path ? [NSData dataWithContentsOfFile:path] : nil;
    id json = data ? [NSJSONSerialization JSONObjectWithData:data options:0 error:nil] : nil;
    if (![json isKindOfClass:NSDictionary.class]) return;
    [(NSDictionary *)json enumerateKeysAndObjectsUsingBlock:^(NSString *name, NSDictionary *entry, BOOL *stop) {
      NSData *body = [[NSData alloc] initWithBase64EncodedString:entry[@"body"] ?: @"" options:0];
      if (!body) return;
      stubs[name.UTF8String] = {[entry[@"mime"] UTF8String] ?: "text/plain",
                                std::string((const char *)body.bytes, body.length)};
    }];
  });
  return stubs;
}

/// Requests answered with a stub instead of being cancelled: request id -> resource name.
static std::mutex gStubPendingLock;
static std::map<uint64_t, std::string> gStubPending;

/// Called on CEF's IO thread for every subresource. When `redirect` is non-null and uBlock has a
/// stub for the blocked request, its resource name is stored there.
static bool BKShouldBlock(const std::string &url, const std::string &firstParty,
                          cef_resource_type_t type, std::string *redirect = nullptr) {
  if (!gAdblockEnabled.load(std::memory_order_relaxed)) return false;
  if (type == RT_MAIN_FRAME || !brick::IsWebURL(url)) return false;
  std::shared_lock lock(gAdblockLock);
  if (!gAdblock) return false;
  if (brick::IsWebURL(firstParty) && brick::HostDisabled(gDisabledHosts, brick::SiteHost(firstParty)))
    return false;
  const std::string &source = firstParty.empty() ? url : firstParty;
  bool block = gAdblock->Match(url, source, BKAdblockType(type)) == 1;
  if (block && redirect) {
    std::string name = gAdblock->MatchRedirect(url, source, BKAdblockType(type));
    if (!name.empty() && BKStubs().count(name)) *redirect = name;
  }
  static const bool debug = getenv("BRICK_ADBLOCK_DEBUG") != nullptr;
  if (debug && block) fprintf(stderr, "[brick-adblock] blocked %s (%s)\n", url.c_str(), BKAdblockType(type));
  return block;
}

/// Called on CEF's IO thread for every request that is not blocked: the URL with uBlock's `$removeparam`
/// parameters stripped, or "" when nothing changes. Honors the same global and per-site switches as blocking.
static std::string BKRemoveParams(const std::string &url, const std::string &firstParty, cef_resource_type_t type) {
  if (!gAdblockEnabled.load(std::memory_order_relaxed)) return "";
  if (!brick::IsWebURL(url) || url.find('?') == std::string::npos) return "";  // cheap pre-check before the JS call
  std::shared_lock lock(gAdblockLock);
  if (!gAdblock) return "";
  const std::string &source = (type == RT_MAIN_FRAME || firstParty.empty()) ? url : firstParty;
  if (brick::IsWebURL(source) && brick::HostDisabled(gDisabledHosts, brick::SiteHost(source))) return "";
  std::string rewritten = gAdblock->MatchRemoveParam(url, source, BKAdblockType(type));
  static const bool debug = getenv("BRICK_ADBLOCK_DEBUG") != nullptr;
  if (debug && !rewritten.empty())
    fprintf(stderr, "[brick-adblock] removeparam: %s -> %s\n", url.c_str(), rewritten.c_str());
  return rewritten;
}

// What sandboxed renderers need, kept in memory so it can be pushed over IPC.
static std::string gBundleSource, gSelfie;  // guarded by gAdblockLock
static std::string gBoostsJSON = "[]";      // guarded by gAdblockLock
static int gEngineGeneration = 0;

/// Snapshot of the blocker state for renderers. `withEngine` is false for toggle-only updates.
static CefRefPtr<CefDictionaryValue> BKBlockerState(bool withEngine) {
  CefRefPtr<CefDictionaryValue> d = CefDictionaryValue::Create();
  std::shared_lock lock(gAdblockLock);
  std::string hosts;
  if (!gAdblockEnabled) hosts += "*\n";
  for (auto &h : gDisabledHosts) hosts += h + "\n";
  d->SetString(brick::kKeyDisabledHosts, hosts);
  d->SetString(brick::kKeyBoosts, gBoostsJSON);
  if (withEngine && !gSelfie.empty()) {
    d->SetInt(brick::kKeyGeneration, gEngineGeneration);
    d->SetString(brick::kKeyBundle, gBundleSource);
    d->SetString(brick::kKeySelfie, gSelfie);
  }
  return d;
}

/// Pushes the state to every open tab's renderer. Safe from any thread.
static void BKSendBlockerState(bool withEngine) {
  for (auto &entry : gBrowsers) {
    // Every frame, not just the main one: cross-site iframes can live in their own renderer processes.
    std::vector<CefString> ids;
    entry.second->GetFrameIdentifiers(ids);
    for (auto &id : ids) {
      CefRefPtr<CefFrame> frame = entry.second->GetFrameByIdentifier(id);
      if (!frame) continue;
      CefRefPtr<CefProcessMessage> msg = CefProcessMessage::Create(brick::kAdblockMessage);
      msg->GetArgumentList()->SetDictionary(0, BKBlockerState(withEngine));
      frame->SendProcessMessage(PID_RENDERER, msg);
    }
  }
}

static void BKBroadcastBlockerState(bool withEngine) {
  if (CefCurrentlyOn(TID_UI)) BKSendBlockerState(withEngine);
  else CefPostTask(TID_UI, CefCreateClosureTask(base::BindOnce(&BKSendBlockerState, withEngine)));
}

/// Dev builds (scripts/bundle.sh sets BrickMockKeychain in Info.plist) keep Chromium's
/// cookie-encryption key in memory instead of the login keychain. Every rebuild gets a
/// new ad-hoc signature, so macOS would otherwise re-ask for "Chromium Safe Storage"
/// access each time, and Chromium's network process blocks until someone clicks Allow.
static BOOL BKUseMockKeychain() {
  return [NSBundle.mainBundle.infoDictionary[@"BrickMockKeychain"] boolValue];
}

static void (^gChromeWindowURLHandler)(NSString *url, NSString *profilePath);

/// Chrome style: the client of browsers Chrome creates in windows of its own (an extension's chrome.tabs.create,
/// a welcome page after an install). Brick never shows those windows: the window is made invisible at once, the
/// first real URL is handed to Brick (which opens it as a sidebar tab), and the browser is closed, which closes
/// Chrome's window with it.
class BKAdoptClient : public CefClient, public CefDisplayHandler, public CefLifeSpanHandler {
 public:
  CefRefPtr<CefDisplayHandler> GetDisplayHandler() override { return this; }
  CefRefPtr<CefLifeSpanHandler> GetLifeSpanHandler() override { return this; }

  void OnAfterCreated(CefRefPtr<CefBrowser> browser) override {
    Hide(browser);
    CefRefPtr<CefFrame> main = browser->GetMainFrame();
    if (main) Adopt(browser, main->GetURL());
  }
  void OnAddressChange(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, const CefString &url) override {
    if (frame->IsMain()) Adopt(browser, url);
  }

 private:
  static void Hide(CefRefPtr<CefBrowser> browser) {
    id handle = (__bridge id)browser->GetHost()->GetWindowHandle();
    NSWindow *window = [handle isKindOfClass:NSView.class] ? ((NSView *)handle).window : nil;
    window.alphaValue = 0;
    window.ignoresMouseEvents = YES;
    [window orderOut:nil];
  }
  void Adopt(CefRefPtr<CefBrowser> browser, const CefString &cefURL) {
    NSString *url = BKString(cefURL);
    int id = browser->GetIdentifier();
    if (url.length == 0 || [url isEqualToString:@"about:blank"] || adopted_.count(id)) return;
    adopted_.insert(id);
    Hide(browser);
    CefRefPtr<CefRequestContext> context = browser->GetHost()->GetRequestContext();
    NSString *profilePath = context ? BKString(context->GetCachePath()) : @"";
    NSLog(@"[page] Chrome window adopted as a tab: %@", url);
    if (gChromeWindowURLHandler) gChromeWindowURLHandler(url, profilePath);
    browser->GetHost()->CloseBrowser(true);
  }
  std::set<int> adopted_;
  IMPLEMENT_REFCOUNTING(BKAdoptClient);
};

class BKBrowserApp : public CefApp, public CefBrowserProcessHandler {
 public:
  CefRefPtr<CefBrowserProcessHandler> GetBrowserProcessHandler() override { return this; }
  CefRefPtr<CefClient> GetDefaultClient() override {
    static CefRefPtr<CefClient> client = new BKAdoptClient();
    return client;
  }
  /// Launching Brick again while it runs (Dock click, `open`, another build) must not make CEF open a stray
  /// Chrome-style "New Tab - Chromium" window in the running instance: just bring the app forward.
  bool OnAlreadyRunningAppRelaunch(CefRefPtr<CefCommandLine> command_line, const CefString &current_directory) override {
    dispatch_async(dispatch_get_main_queue(), ^{ [NSApp activateIgnoringOtherApps:YES]; });
    return true;
  }
  void OnBeforeCommandLineProcessing(const CefString &process_type,
                                     CefRefPtr<CefCommandLine> command_line) override {
    if (process_type.empty() && BKUseMockKeychain()) command_line->AppendSwitch("use-mock-keychain");
    // Privacy: no Chromium background services (component updates, domain reliability, pings,
    // phishing-detection uploads, crash upload). Child processes inherit these from the browser process.
    if (process_type.empty()) {
      for (const char *sw : {"disable-background-networking", "disable-component-update", "disable-domain-reliability",
                             "disable-client-side-phishing-detection", "no-pings", "disable-breakpad", "disable-sync"})
        command_line->AppendSwitch(sw);
      // Chrome style: Brick's transparent overlay window (sidebar reveal, find bar, swipe arrow) sits above every
      // page window, and Chromium's macOS occlusion tracking counts it as covering the page. The page then reports
      // visibilityState "hidden", requestAnimationFrame stops, and timers are throttled, which broke the two-finger
      // back/forward swipe. Brick decides what is visible itself, so turn occlusion tracking off.
      // Also: every page window's (hidden) Chrome toolbar loads the omnibox's suggestion popup as WebUI pages
      // (chrome://omnibox-popup.top-chrome), in a renderer of their own: about 75 MB with nothing open. Brick never
      // shows Chrome's omnibox; with these off Chrome falls back to its native popup, created only when used.
      std::string features = command_line->GetSwitchValue("disable-features").ToString();
      const char *disabled = "MacWebContentsOcclusion,WebUIOmniboxPopup,WebUIOmniboxAimPopup,WebUIOmniboxFullPopup";
      features += features.empty() ? disabled : std::string(",") + disabled;
      command_line->AppendSwitchWithValue("disable-features", features);
      command_line->AppendSwitch("disable-backgrounding-occluded-windows");
    }
#if DEBUG || defined(BRICK_SMOKE)
    // Smoke tests: load a local unpacked test extension (debug and release-smoke builds only).
    const char *testExtension = getenv("BRICK_TEST_EXTENSION");
    if (process_type.empty() && testExtension && *testExtension)
      command_line->AppendSwitchWithValue("load-extension", testExtension);
#endif
  }
  void OnBeforeChildProcessLaunch(CefRefPtr<CefCommandLine> command_line) override {
    if (BKUseMockKeychain()) command_line->AppendSwitch("use-mock-keychain");
  }
 private:
  IMPLEMENT_REFCOUNTING(BKBrowserApp);
};

#pragma mark - BKTab private interface

@interface BKTab ()
- (void)bk_didCreateBrowser:(CefRefPtr<CefBrowser>)browser;
- (void)bk_browserDidClose;
- (void)bk_pageWindowCreated:(CefRefPtr<CefWindow>)window;
- (void)bk_pageWindowDestroyed;
- (void)bk_toolbarCreated:(CefRefPtr<CefView>)toolbar;
@end

@interface BKProfile ()
/// Whether the profile can host browsers: false until CEF has finished creating its Chrome profile (asynchronous for
/// every non-default profile). Browsers created before that fail.
- (BOOL)bk_ready;
/// Turns off Chrome's own password saving and form autofill in this profile (see the implementation). Call on the
/// main thread before creating a browser in it; it runs once per profile and launch.
- (void)bk_applyBrickPreferences;
/// Runs the block on the main thread once the profile is ready (immediately if it already is).
- (void)bk_whenReady:(void (^)(void))block;
/// Nil for the default profile (the global context).
- (CefRefPtr<CefRequestContext>)bk_context;
@end

#pragma mark - Permissions

static NSMutableDictionary<NSString *, NSNumber *> *gPermissionMemory;  // "profile|origin|what" -> allow?

static NSString *BKPermissionPhrase(uint32_t mask) {
  NSMutableArray<NSString *> *parts = [NSMutableArray array];
  if (mask & CEF_PERMISSION_TYPE_GEOLOCATION) [parts addObject:@"know your location"];
  if (mask & CEF_PERMISSION_TYPE_NOTIFICATIONS) [parts addObject:@"show notifications"];
  if (mask & CEF_PERMISSION_TYPE_CLIPBOARD) [parts addObject:@"see what you copy to the clipboard"];
  if (mask & CEF_PERMISSION_TYPE_CAMERA_STREAM) [parts addObject:@"use your camera"];
  if (mask & CEF_PERMISSION_TYPE_MIC_STREAM) [parts addObject:@"use your microphone"];
  if (mask & CEF_PERMISSION_TYPE_MIDI_SYSEX) [parts addObject:@"use your MIDI devices"];
  if (mask & CEF_PERMISSION_TYPE_KEYBOARD_LOCK) [parts addObject:@"take over your keyboard"];
  if (mask & CEF_PERMISSION_TYPE_LOCAL_FONTS) [parts addObject:@"see the fonts you have installed"];
  if (mask & CEF_PERMISSION_TYPE_WINDOW_MANAGEMENT) [parts addObject:@"manage windows on your displays"];
#if CHROME_VERSION_MAJOR >= 147  // CEF_PERMISSION_TYPE_SENSORS
  if (mask & CEF_PERMISSION_TYPE_SENSORS) [parts addObject:@"use your motion sensors"];
#endif
  return [parts componentsJoinedByString:@" and "];
}

/// Permission types we prompt for; the rest keep CEF's defaults.
static const uint32_t kPromptedPermissions =
    CEF_PERMISSION_TYPE_GEOLOCATION | CEF_PERMISSION_TYPE_NOTIFICATIONS | CEF_PERMISSION_TYPE_CLIPBOARD |
    CEF_PERMISSION_TYPE_CAMERA_STREAM | CEF_PERMISSION_TYPE_MIC_STREAM | CEF_PERMISSION_TYPE_MIDI_SYSEX |
    CEF_PERMISSION_TYPE_KEYBOARD_LOCK | CEF_PERMISSION_TYPE_LOCAL_FONTS |
    CEF_PERMISSION_TYPE_WINDOW_MANAGEMENT
#if CHROME_VERSION_MAJOR >= 147  // CEF_PERMISSION_TYPE_SENSORS
    | CEF_PERMISSION_TYPE_SENSORS
#endif
    ;

static void BKAskPermission(CefRefPtr<CefBrowser> browser, NSString *origin, NSString *phrase,
                            void (^decide)(BOOL allow)) {
  // Remembered answers are per profile (keyed by its cache path); in-memory profiles never remember.
  CefRefPtr<CefRequestContext> context = browser ? browser->GetHost()->GetRequestContext() : nullptr;
  NSString *profileKey = context ? BKString(context->GetCachePath()) : @"";
  BOOL canRemember = profileKey.length > 0;
  NSString *key = [NSString stringWithFormat:@"%@|%@|%@", profileKey, origin, phrase];
  if (!gPermissionMemory) gPermissionMemory = [NSMutableDictionary dictionary];
  NSNumber *known = canRemember ? gPermissionMemory[key] : nil;
  if (known) { decide(known.boolValue); return; }

  NSURL *url = [NSURL URLWithString:origin];
  NSString *site = url.host ?: origin;
  NSAlert *alert = [[NSAlert alloc] init];
  alert.messageText = [NSString stringWithFormat:@"“%@” wants to %@", site, phrase];
  alert.informativeText = @"Only allow this if you trust the site.";
  [alert addButtonWithTitle:@"Allow"];
  [alert addButtonWithTitle:@"Block"];
  alert.showsSuppressionButton = canRemember;
  alert.suppressionButton.title = @"Remember until I quit Brick";

  void (^finish)(NSModalResponse) = ^(NSModalResponse response) {
    BOOL allow = response == NSAlertFirstButtonReturn;
    if (canRemember && alert.suppressionButton.state == NSControlStateValueOn) gPermissionMemory[key] = @(allow);
    decide(allow);
  };
  NSView *view = browser ? (__bridge NSView *)browser->GetHost()->GetWindowHandle() : nil;
  if (view.window.isVisible) [alert beginSheetModalForWindow:view.window completionHandler:finish];
  else finish([alert runModal]);
}

#pragma mark - JavaScript dialogs

/// Native sheet for alert / confirm / prompt / beforeunload. `input` is non-nil for prompt().
static void BKShowDialog(CefRefPtr<CefBrowser> browser, NSString *origin, NSString *message,
                         NSString *okTitle, BOOL hasCancel, NSString *promptDefault,
                         void (^done)(BOOL ok, NSString *text)) {
  NSString *site = [NSURL URLWithString:origin].host ?: origin;
  NSAlert *alert = [[NSAlert alloc] init];
  alert.messageText = site.length ? [NSString stringWithFormat:@"%@ says", site] : @"This page says";
  alert.informativeText = message ?: @"";
  [alert addButtonWithTitle:okTitle];
  if (hasCancel) [alert addButtonWithTitle:@"Cancel"];
  NSTextField *field = nil;
  if (promptDefault) {
    field = [[NSTextField alloc] initWithFrame:NSMakeRect(0, 0, 280, 24)];
    field.stringValue = promptDefault;
    alert.accessoryView = field;
  }
  void (^finish)(NSModalResponse) = ^(NSModalResponse response) {
    done(response == NSAlertFirstButtonReturn, field.stringValue);
  };
  NSView *view = browser ? (__bridge NSView *)browser->GetHost()->GetWindowHandle() : nil;
  if (view.window.isVisible) {
    [alert beginSheetModalForWindow:view.window completionHandler:finish];
    if (field) [alert.window makeFirstResponder:field];
  } else {
    finish([alert runModal]);
  }
}

#pragma mark - Downloads

NSNotificationName const BKDownloadDidUpdateNotification = @"BKDownloadDidUpdateNotification";

static std::mutex gDownloadLock;
static std::map<uint32_t, CefRefPtr<CefDownloadItemCallback>> gDownloadCallbacks;

static NSString *BKUniqueDownloadPath(NSString *suggested) {
  NSString *name = suggested.lastPathComponent;
  while ([name hasPrefix:@"."]) name = [name substringFromIndex:1];
  if (name.length == 0) name = @"download";
  NSURL *dir = [NSFileManager.defaultManager URLsForDirectory:NSDownloadsDirectory inDomains:NSUserDomainMask].firstObject;
  NSString *base = name.stringByDeletingPathExtension, *ext = name.pathExtension;
  NSString *path = [dir.path stringByAppendingPathComponent:name];
  for (int i = 2; [NSFileManager.defaultManager fileExistsAtPath:path]; i++) {
    NSString *candidate = ext.length ? [NSString stringWithFormat:@"%@ (%d).%@", base, i, ext]
                                     : [NSString stringWithFormat:@"%@ (%d)", base, i];
    path = [dir.path stringByAppendingPathComponent:candidate];
  }
  return path;
}

#pragma mark - BKBaseClient: handlers shared by tabs and popup windows

class BKBaseClient : public CefClient,
                     public CefRequestHandler,
                     public CefResourceRequestHandler,
                     public CefPermissionHandler,
                     public CefDownloadHandler,
                     public CefJSDialogHandler {
 public:
  CefRefPtr<CefJSDialogHandler> GetJSDialogHandler() override { return this; }
  CefRefPtr<CefRequestHandler> GetRequestHandler() override { return this; }
  CefRefPtr<CefPermissionHandler> GetPermissionHandler() override { return this; }
  CefRefPtr<CefDownloadHandler> GetDownloadHandler() override { return this; }

  /// Main thread. Subclasses count blocked requests.
  virtual void DidBlock(NSString *url) {}

  // CefRequestHandler
  /// A renderer process (new tab, or a cross-site navigation that swapped processes) just came up;
  /// it can't read the engine from disk, so hand it the current state.
  void OnRenderViewReady(CefRefPtr<CefBrowser> browser) override {
    CefRefPtr<CefFrame> frame = browser->GetMainFrame();
    if (!frame) return;
    CefRefPtr<CefProcessMessage> msg = CefProcessMessage::Create(brick::kAdblockMessage);
    msg->GetArgumentList()->SetDictionary(0, BKBlockerState(true));
    frame->SendProcessMessage(PID_RENDERER, msg);
  }
  /// A page's renderer died (crash, out of memory, killed). Chromium shows its "Aw, Snap" page; Brick logs it so
  /// scripts/smoke.sh (which fails on "[brick-crash]") and anyone running Brick from Terminal can see it.
  void OnRenderProcessTerminated(CefRefPtr<CefBrowser> browser, TerminationStatus status, int error_code,
                                 const CefString &error_string) override {
    static const char *names[] = {"abnormal", "killed", "crashed", "out of memory", "launch failed", "integrity failure"};
    const char *name = status >= 0 && status < (int)(sizeof(names) / sizeof(names[0])) ? names[status] : "ended";
    CefRefPtr<CefFrame> frame = browser ? browser->GetMainFrame() : nullptr;
    std::string url = frame ? frame->GetURL().ToString() : "";
    fprintf(stderr, "[brick-crash] page process %s (status %d, code %d) %s\n", name, (int)status, error_code, url.c_str());
  }
  CefRefPtr<CefResourceRequestHandler> GetResourceRequestHandler(
      CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, CefRefPtr<CefRequest> request,
      bool is_navigation, bool is_download, const CefString &request_initiator,
      bool &disable_default_handling) override {
    return this;
  }

  // CefResourceRequestHandler (IO thread)
  ReturnValue OnBeforeResourceLoad(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                                   CefRefPtr<CefRequest> request,
                                   CefRefPtr<CefCallback> callback) override {
    std::string url = request->GetURL().ToString();
    std::string firstParty = request->GetFirstPartyForCookies().ToString();
    if (firstParty.empty() && browser) {
      CefRefPtr<CefFrame> main = browser->GetMainFrame();  // can be null
      if (main) firstParty = main->GetURL().ToString();
    }
    std::string redirect;
    if (!BKShouldBlock(url, firstParty, request->GetResourceType(), &redirect)) {
      std::string rewritten = BKRemoveParams(url, firstParty, request->GetResourceType());
      if (!rewritten.empty()) request->SetURL(rewritten);
      return RV_CONTINUE;
    }
    NSString *blocked = BKString(url);
    CefRefPtr<BKBaseClient> self(this);
    dispatch_async(dispatch_get_main_queue(), ^{ self->DidBlock(blocked); });
    if (!redirect.empty()) {  // answer with uBlock's stub (see GetResourceHandler) instead of cancelling
      std::lock_guard<std::mutex> lock(gStubPendingLock);
      gStubPending[request->GetIdentifier()] = redirect;
      return RV_CONTINUE;
    }
    return RV_CANCEL;
  }

  CefRefPtr<CefResourceHandler> GetResourceHandler(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                                                   CefRefPtr<CefRequest> request) override {
    std::string name;
    {
      std::lock_guard<std::mutex> lock(gStubPendingLock);
      auto it = gStubPending.find(request->GetIdentifier());
      if (it == gStubPending.end()) return nullptr;
      name = it->second;
      gStubPending.erase(it);
    }
    auto stub = BKStubs().find(name);
    if (stub == BKStubs().end()) return nullptr;
    CefResponse::HeaderMap headers;
    headers.insert({"Access-Control-Allow-Origin", "*"});
    headers.insert({"Cache-Control", "no-store"});
    return new CefStreamResourceHandler(200, "OK", stub->second.mime, headers,
                                        CefStreamReader::CreateForData((void *)stub->second.body.data(),
                                                                       stub->second.body.size()));
  }

  // CefPermissionHandler: camera / microphone
  bool OnRequestMediaAccessPermission(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                                      const CefString &requesting_origin, uint32_t requested,
                                      CefRefPtr<CefMediaAccessCallback> callback) override {
    // Screen sharing needs a system picker we don't have: refuse it outright.
    const uint32_t desktop = CEF_MEDIA_PERMISSION_DESKTOP_AUDIO_CAPTURE | CEF_MEDIA_PERMISSION_DESKTOP_VIDEO_CAPTURE;
    if (requested & desktop) { callback->Cancel(); return true; }
    uint32_t mask = 0;
    if (requested & CEF_MEDIA_PERMISSION_DEVICE_VIDEO_CAPTURE) mask |= CEF_PERMISSION_TYPE_CAMERA_STREAM;
    if (requested & CEF_MEDIA_PERMISSION_DEVICE_AUDIO_CAPTURE) mask |= CEF_PERMISSION_TYPE_MIC_STREAM;
    BKAskPermission(browser, BKString(requesting_origin), BKPermissionPhrase(mask), ^(BOOL allow) {
      if (allow) callback->Continue(requested); else callback->Cancel();
    });
    return true;
  }

  // CefPermissionHandler: location, notifications, clipboard, …
  bool OnShowPermissionPrompt(CefRefPtr<CefBrowser> browser, uint64_t prompt_id,
                              const CefString &requesting_origin, uint32_t requested,
                              CefRefPtr<CefPermissionPromptCallback> callback) override {
    if (!(requested & kPromptedPermissions)) return false;  // CEF default
    BKAskPermission(browser, BKString(requesting_origin), BKPermissionPhrase(requested & kPromptedPermissions),
                    ^(BOOL allow) {
      callback->Continue(allow ? CEF_PERMISSION_RESULT_ACCEPT : CEF_PERMISSION_RESULT_DENY);
    });
    return true;
  }

  // CefJSDialogHandler
  bool OnJSDialog(CefRefPtr<CefBrowser> browser, const CefString &origin_url, JSDialogType type,
                  const CefString &message_text, const CefString &default_prompt_text,
                  CefRefPtr<CefJSDialogCallback> callback, bool &suppress_message) override {
    BOOL isPrompt = type == JSDIALOGTYPE_PROMPT;
    BKShowDialog(browser, BKString(origin_url), BKString(message_text), @"OK", type != JSDIALOGTYPE_ALERT,
                 isPrompt ? BKString(default_prompt_text) : nil, ^(BOOL ok, NSString *text) {
      callback->Continue(ok, text ? text.UTF8String : "");
    });
    return true;
  }
  bool OnBeforeUnloadDialog(CefRefPtr<CefBrowser> browser, const CefString &message_text, bool is_reload,
                            CefRefPtr<CefJSDialogCallback> callback) override {
    BKShowDialog(browser, @"", is_reload ? @"Reload this page? Changes you made may not be saved."
                                          : @"Leave this page? Changes you made may not be saved.",
                 is_reload ? @"Reload" : @"Leave", YES, nil, ^(BOOL ok, NSString *) { callback->Continue(ok, ""); });
    return true;
  }

  // CefDownloadHandler: save to ~/Downloads without a dialog
  bool OnBeforeDownload(CefRefPtr<CefBrowser> browser, CefRefPtr<CefDownloadItem> item,
                        const CefString &suggested_name, CefRefPtr<CefBeforeDownloadCallback> callback) override {
    callback->Continue(BKUniqueDownloadPath(BKString(suggested_name)).UTF8String, false);
    return true;
  }
  void OnDownloadUpdated(CefRefPtr<CefBrowser> browser, CefRefPtr<CefDownloadItem> item,
                         CefRefPtr<CefDownloadItemCallback> callback) override {
    uint32_t identifier = item->GetId();
    {
      std::lock_guard<std::mutex> lock(gDownloadLock);
      if (item->IsInProgress()) gDownloadCallbacks[identifier] = callback;
      else gDownloadCallbacks.erase(identifier);
    }
    CefRefPtr<CefRequestContext> context = browser->GetHost()->GetRequestContext();
    BOOL isPrivate = context && !context->IsGlobal() && context->GetCachePath().empty();
    NSDictionary *info = @{
      @"identifier": @(identifier),
      @"url": BKString(item->GetURL()),
      @"fullPath": BKString(item->GetFullPath()),
      @"suggestedFileName": BKString(item->GetSuggestedFileName()),
      @"receivedBytes": @(item->GetReceivedBytes()),
      @"totalBytes": @(item->GetTotalBytes()),
      @"percent": @(item->GetPercentComplete()),
      @"isComplete": @(item->IsComplete()),
      @"isCanceled": @(item->IsCanceled()),
      @"isInProgress": @(item->IsInProgress()),
      @"startTime": @(item->GetStartTime().val / 1e6 - 11644473600.0),
      @"isPrivate": @(isPrivate),
    };
    dispatch_async(dispatch_get_main_queue(), ^{
      [NSNotificationCenter.defaultCenter postNotificationName:BKDownloadDidUpdateNotification object:nil userInfo:info];
    });
    if (!item->IsComplete()) return;
    NSString *path = BKString(item->GetFullPath());
    // Makes the Downloads stack in the Dock bounce, like other browsers.
    [NSDistributedNotificationCenter.defaultCenter postNotificationName:@"com.apple.DownloadFileFinished"
                                                                 object:path];
  }
};

#pragma mark - BKPopupClient (real popup windows, e.g. OAuth sign-in)

class BKPopupClient : public BKBaseClient,
                      public CefDisplayHandler,
                      public CefLifeSpanHandler {
 public:
  CefRefPtr<CefDisplayHandler> GetDisplayHandler() override { return this; }
  CefRefPtr<CefLifeSpanHandler> GetLifeSpanHandler() override { return this; }

  void OnTitleChange(CefRefPtr<CefBrowser> browser, const CefString &title) override {
    NSView *view = (__bridge NSView *)browser->GetHost()->GetWindowHandle();
    view.window.title = BKString(title);
  }

  bool OnBeforePopup(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, int popup_id,
                     const CefString &target_url, const CefString &target_frame_name,
                     WindowOpenDisposition target_disposition, bool user_gesture,
                     const CefPopupFeatures &popupFeatures, CefWindowInfo &windowInfo,
                     CefRefPtr<CefClient> &client, CefBrowserSettings &settings,
                     CefRefPtr<CefDictionaryValue> &extra_info,
                     bool *no_javascript_access) override {
    return true;  // no popups from popups
  }

  void OnAfterCreated(CefRefPtr<CefBrowser> browser) override {
    gBrowsers[browser->GetIdentifier()] = browser;
  }
  // DoClose keeps CEF's default (false): the popup owns its NSWindow, so CEF closes it.
  void OnBeforeClose(CefRefPtr<CefBrowser> browser) override { BKBrowserClosed(browser->GetIdentifier()); }

 private:
  IMPLEMENT_REFCOUNTING(BKPopupClient);
};

#pragma mark - BKClient (one per tab)

/// Chrome's own tab, window, history and navigation commands, by id (ids are version-specific, so they are looked
/// up once by name). Brick owns these; Chrome style blocks them in the key handler and hides them from Chrome's menus.
static const std::map<int, std::string> &BKBlockedChromeCommands() {
  static std::map<int, std::string> blocked;
  static dispatch_once_t once;
  dispatch_once(&once, ^{
    static const char *const names[] = {
        "IDC_NEW_TAB", "IDC_NEW_WINDOW", "IDC_NEW_INCOGNITO_WINDOW", "IDC_CLOSE_TAB", "IDC_CLOSE_WINDOW",
        "IDC_RESTORE_TAB", "IDC_SELECT_NEXT_TAB", "IDC_SELECT_PREVIOUS_TAB", "IDC_SHOW_HISTORY",
        "IDC_SHOW_DOWNLOADS", "IDC_SHOW_BOOKMARK_MANAGER", "IDC_OPTIONS", "IDC_FOCUS_LOCATION",
        "IDC_FOCUS_SEARCH", "IDC_CONTENT_CONTEXT_OPENLINKNEWTAB", "IDC_CONTENT_CONTEXT_OPENLINKNEWWINDOW"};
    for (const char *name : names) {
      int id = cef_id_for_command_id_name(name);
      if (id >= 0) blocked[id] = name;
    }
  });
  return blocked;
}

class BKClient : public BKBaseClient,
                 public CefDisplayHandler,
                 public CefLifeSpanHandler,
                 public CefLoadHandler,
                 public CefCommandHandler,
                 public CefContextMenuHandler {
 public:
  explicit BKClient(BKTab *tab) : tab_(tab) {}

  // Chrome style only: Alloy keeps its default handling (no command or context-menu handler).
  CefRefPtr<CefCommandHandler> GetCommandHandler() override { return BKEngine.usesChromeStyle ? this : nullptr; }
  CefRefPtr<CefContextMenuHandler> GetContextMenuHandler() override { return BKEngine.usesChromeStyle ? this : nullptr; }

  // CefContextMenuHandler: remember the link under the pointer so "Open Link in New Tab/Window" can be
  // routed into Brick (OnChromeCommand carries no URL).
  void OnBeforeContextMenu(CefRefPtr<CefBrowser>, CefRefPtr<CefFrame>, CefRefPtr<CefContextMenuParams> params,
                           CefRefPtr<CefMenuModel>) override {
    lastLinkURL_ = params->GetLinkUrl();
  }
  bool OnContextMenuCommand(CefRefPtr<CefBrowser>, CefRefPtr<CefFrame>, CefRefPtr<CefContextMenuParams> params, int,
                            EventFlags) override {
    if (!params->GetLinkUrl().empty()) lastLinkURL_ = params->GetLinkUrl();
    return false;
  }

  // Chrome style shows no buttons or page-action icons of its own; the extensions container is not one of the
  // hideable buttons, so extension buttons and the Extensions menu stay.
  bool IsChromeToolbarButtonVisible(cef_chrome_toolbar_button_type_t) override { return false; }
  bool IsChromePageActionIconVisible(cef_chrome_page_action_icon_type_t) override { return false; }
  bool IsChromeAppMenuItemVisible(CefRefPtr<CefBrowser>, int command_id) override {
    return BKBlockedChromeCommands().find(command_id) == BKBlockedChromeCommands().end();
  }

  // CefCommandHandler (Chrome style): Brick owns tabs, windows, history and navigation chrome, so Chrome's
  // own commands for those do nothing. Page-level commands (copy, paste, find, zoom, ...) fall through.
  bool OnChromeCommand(CefRefPtr<CefBrowser>, int command_id, cef_window_open_disposition_t) override {
    const std::map<int, std::string> &blocked = BKBlockedChromeCommands();
    static int openLinkTab = -1, openLinkWindow = -1;
    static dispatch_once_t once;
    dispatch_once(&once, ^{
      openLinkTab = cef_id_for_command_id_name("IDC_CONTENT_CONTEXT_OPENLINKNEWTAB");
      openLinkWindow = cef_id_for_command_id_name("IDC_CONTENT_CONTEXT_OPENLINKNEWWINDOW");
    });
    auto it = blocked.find(command_id);
    static BOOL debug = getenv("BRICK_PAGE_DEBUG") != nullptr;
    if (it == blocked.end()) {
      if (debug) NSLog(@"[page] chrome command %d allowed", command_id);
      return false;
    }
    if (debug) NSLog(@"[page] chrome command %s blocked", it->second.c_str());
    if ((command_id == openLinkTab || command_id == openLinkWindow) && !lastLinkURL_.empty()) {
      BKTab *tab = tab_;
      [tab.delegate tab:tab requestsNewTabWithURL:BKString(lastLinkURL_) foreground:YES];
    }
    return true;
  }

  CefRefPtr<CefDisplayHandler> GetDisplayHandler() override { return this; }
  CefRefPtr<CefLifeSpanHandler> GetLifeSpanHandler() override { return this; }
  CefRefPtr<CefLoadHandler> GetLoadHandler() override { return this; }

  void DidBlock(NSString *url) override {
    BKTab *tab = tab_;
    id<BKTabDelegate> d = tab.delegate;
    if ([d respondsToSelector:@selector(tab:didBlockRequestToURL:)]) [d tab:tab didBlockRequestToURL:url];
  }

  bool OnProcessMessageReceived(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                                CefProcessId source_process,
                                CefRefPtr<CefProcessMessage> message) override {
    if (message->GetName() == brick::kMediaMessage) {
      CefRefPtr<CefListValue> a = message->GetArgumentList();
      NSString *frameID = BKString(a->GetString(0));
      BOOL audible = a->GetBool(1), video = a->GetBool(2);
      BKTab *tab = tab_;
      id<BKTabDelegate> d = tab.delegate;
      if ([d respondsToSelector:@selector(tab:didChangeAudible:playingVideo:inFrame:)])
        [d tab:tab didChangeAudible:audible playingVideo:video inFrame:frameID];
      return true;
    }
    if (message->GetName() == brick::kEditedMessage) {
      BKTab *tab = tab_;
      id<BKTabDelegate> d = tab.delegate;
      if ([d respondsToSelector:@selector(tabDidReceiveTypedInput:)]) [d tabDidReceiveTypedInput:tab];
      return true;
    }
    if (message->GetName() != brick::kOverscrollMessage) return false;
    double dx = message->GetArgumentList()->GetDouble(0);
    BKTab *tab = tab_;
    id<BKTabDelegate> d = tab.delegate;
    if ([d respondsToSelector:@selector(tab:didOverscrollHorizontally:)]) [d tab:tab didOverscrollHorizontally:dx];
    return true;
  }

  // CefDisplayHandler
  void OnTitleChange(CefRefPtr<CefBrowser> browser, const CefString &title) override {
    BKTab *tab = tab_;
    [tab.delegate tab:tab didChangeTitle:BKString(title)];
  }
  void OnAddressChange(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                       const CefString &url) override {
    if (!frame->IsMain()) return;
    BKTab *tab = tab_;
    [tab.delegate tab:tab didChangeURL:BKString(url)];
  }
  void OnFaviconURLChange(CefRefPtr<CefBrowser> browser,
                          const std::vector<CefString> &icon_urls) override {
    if (icon_urls.empty()) return;
    BKTab *tab = tab_;
    [tab.delegate tab:tab didChangeFaviconURL:BKString(icon_urls.front())];
  }

  // CefLoadHandler
  void OnLoadingStateChange(CefRefPtr<CefBrowser> browser, bool isLoading, bool canGoBack,
                            bool canGoForward) override {
    BKTab *tab = tab_;
    [tab.delegate tab:tab didChangeLoading:isLoading canGoBack:canGoBack canGoForward:canGoForward];
  }
  void OnLoadStart(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                   TransitionType transition_type) override {
    if (!frame->IsMain()) return;
    BKTab *tab = tab_;
    id<BKTabDelegate> d = tab.delegate;
    if ([d respondsToSelector:@selector(tabDidStartNavigation:)]) [d tabDidStartNavigation:tab];
  }

  // CefRequestHandler (UI thread = main thread): lets Brick turn a link click into Peek.
  bool OnBeforeBrowse(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, CefRefPtr<CefRequest> request,
                      bool user_gesture, bool is_redirect) override {
    if (!frame->IsMain() || !user_gesture || is_redirect) return false;
    BKTab *tab = tab_;
    id<BKTabDelegate> d = tab.delegate;
    if (![d respondsToSelector:@selector(tab:shouldPeekURL:)]) return false;
    return [d tab:tab shouldPeekURL:BKString(request->GetURL())];
  }

  // CefLifeSpanHandler
  bool OnBeforePopup(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, int popup_id,
                     const CefString &target_url, const CefString &target_frame_name,
                     WindowOpenDisposition target_disposition, bool user_gesture,
                     const CefPopupFeatures &popupFeatures, CefWindowInfo &windowInfo,
                     CefRefPtr<CefClient> &client, CefBrowserSettings &settings,
                     CefRefPtr<CefDictionaryValue> &extra_info,
                     bool *no_javascript_access) override {
    // Popup blocker: pages can't open windows or tabs without a user gesture.
    if (!user_gesture) return true;

    // window.open(url, name, "width=…"): a real popup window, so window.opener
    // keeps working (OAuth / "Sign in with …" flows depend on it).
    if (target_disposition == CEF_WOD_NEW_POPUP) {
      client = new BKPopupClient();
      extra_info = BKBlockerState(true);
      return false;
    }

    // Everything else (target=_blank, cmd-click, window.open without features)
    // becomes a sidebar tab; Brick owns tab placement.
    BOOL foreground = target_disposition != CEF_WOD_NEW_BACKGROUND_TAB;
    BKTab *tab = tab_;
    [tab.delegate tab:tab requestsNewTabWithURL:BKString(target_url) foreground:foreground];
    return true;
  }

  void OnAfterCreated(CefRefPtr<CefBrowser> browser) override {
    gBrowsers[browser->GetIdentifier()] = browser;
  }

  bool DoClose(CefRefPtr<CefBrowser> browser) override {
    // Many browsers share one NSWindow, so CEF must NOT send performClose: to
    // it (the default when we return false). Detach the browser's view
    // instead; releasing it lets CEF finish destruction -> OnBeforeClose.
    if (BKEngine.usesChromeStyle) return false;  // the page window owns the browser view; CEF closes it
    NSView *view = (__bridge NSView *)browser->GetHost()->GetWindowHandle();
    [view removeFromSuperview];
    return true;
  }

  void OnBeforeClose(CefRefPtr<CefBrowser> browser) override {
    BKTab *tab = tab_;
    [tab bk_browserDidClose];
    BKBrowserClosed(browser->GetIdentifier());
  }

 private:
  __weak BKTab *tab_;
  CefString lastLinkURL_;
  IMPLEMENT_REFCOUNTING(BKClient);
};

#pragma mark - BKEngine

@implementation BKEngine

+ (BOOL)loadFramework {
  if (gLibraryLoader) return YES;
  gLibraryLoader = std::make_unique<CefScopedLibraryLoader>();
  return gLibraryLoader->LoadInMain();
}

static NSString *gCacheRoot;  // the root cache path; profiles live in <root>/Profile-<id>
static BOOL gUsesChromeStyle = NO;
static BOOL gShowsExtensionsToolbar = YES;

+ (BOOL)showsExtensionsToolbar { return gShowsExtensionsToolbar; }
+ (void)setShowsExtensionsToolbar:(BOOL)shows { gShowsExtensionsToolbar = shows; }
+ (void (^)(NSString *, NSString *))chromeWindowURLHandler { return gChromeWindowURLHandler; }
+ (void)setChromeWindowURLHandler:(void (^)(NSString *, NSString *))handler { gChromeWindowURLHandler = [handler copy]; }
static BOOL gEngineStarted = NO;

+ (BOOL)usesChromeStyle { return gUsesChromeStyle; }
+ (void)setUsesChromeStyle:(BOOL)usesChromeStyle {
  if (gEngineStarted) {
    NSLog(@"[engine] usesChromeStyle changed after start; ignored");
    return;
  }
  gUsesChromeStyle = usesChromeStyle;
}

+ (BOOL)startWithCachePath:(NSString *)cachePath {
  gCacheRoot = [cachePath copy];
  CefMainArgs mainArgs(*_NSGetArgc(), *_NSGetArgv());

  CefSettings settings;
  settings.no_sandbox = false;  // helpers initialise the sandbox themselves (BrickHelper/main.cc)
  CefString(&settings.root_cache_path) = cachePath.UTF8String;
  CefString(&settings.cache_path) = cachePath.UTF8String;
  CefString(&settings.locale) = NSLocale.currentLocale.languageCode.UTF8String ?: "en";

  CefRefPtr<BKBrowserApp> app = new BKBrowserApp();
  gEngineStarted = YES;
  return CefInitialize(mainArgs, settings, app, nullptr);
}

+ (void)runMessageLoop { CefRunMessageLoop(); }
+ (void)quitMessageLoop { CefQuitMessageLoop(); }
+ (void)shutdown { CefShutdown(); }
+ (NSString *)cefVersion { return @(CEF_VERSION); }

+ (NSArray<NSDictionary<NSString *, id> *> *)rememberedPermissions {
  NSMutableArray *out = [NSMutableArray array];
  for (NSString *key in gPermissionMemory) {
    NSArray<NSString *> *parts = [key componentsSeparatedByString:@"|"];
    if (parts.count != 3) continue;
    [out addObject:@{@"key": key, @"profilePath": parts[0], @"origin": parts[1], @"phrase": parts[2],
                     @"allow": gPermissionMemory[key]}];
  }
  return out;
}
+ (void)forgetPermissionWithKey:(NSString *)key { [gPermissionMemory removeObjectForKey:key]; }
+ (void)forgetAllPermissions { [gPermissionMemory removeAllObjects]; }

+ (void)closeAllTabsWithCompletion:(void (^)(void))completion {
  if (gBrowsers.empty()) {
    completion();
    return;
  }
  gCloseAllCompletion = [completion copy];
  auto snapshot = gBrowsers;  // CloseBrowser may mutate gBrowsers
  for (auto &entry : snapshot) entry.second->GetHost()->CloseBrowser(true);
}

@end

#pragma mark - BKProfile

/// Runs a block when a CEF completion callback fires.
class BKBlockCompletion : public CefCompletionCallback {
 public:
  explicit BKBlockCompletion(void (^block)(void)) : block_([block copy]) {}
  void OnComplete() override { if (block_) block_(); }
 private:
  void (^block_)(void);
  IMPLEMENT_REFCOUNTING(BKBlockCompletion);
};

class BKCookiesDeleted : public CefDeleteCookiesCallback {
 public:
  explicit BKCookiesDeleted(void (^block)(void)) : block_([block copy]) {}
  void OnComplete(int num_deleted) override { if (block_) block_(); }
 private:
  void (^block_)(void);
  IMPLEMENT_REFCOUNTING(BKCookiesDeleted);
};

static NSMutableDictionary<NSString *, BKProfile *> *gProfiles;

/// Chrome's settings for storing credentials, all kept off: Brick stores no passwords, cards or addresses (see
/// -[BKProfile bk_applyBrickPreferences]).
static const char *const kBKCredentialPreferences[] = {
    "credentials_enable_service",     // offer to save passwords (and passkeys) in Chrome's password manager
    "credentials_enable_autosignin",  // sign in automatically with saved credentials
    "autofill.profile_enabled",       // save and fill addresses
    "autofill.credit_card_enabled",   // save and fill payment cards
};

static void BKTurnOffPreference(CefRefPtr<CefRequestContext> context, const std::string &name, NSString *profile) {
  CefRefPtr<CefValue> current = context->GetPreference(name);
  if (current && current->GetType() == VTYPE_BOOL && !current->GetBool()) return;
  CefRefPtr<CefValue> value = CefValue::Create();
  value->SetBool(false);
  CefString error;
  if (!context->SetPreference(name, value, error))
    NSLog(@"Brick: could not turn off %s in profile %@: %s", name.c_str(), profile, error.ToString().c_str());
}

/// Turns a credential preference straight back off whenever something changes it. UI thread.
class BKKeepPreferenceOff : public CefPreferenceObserver {
 public:
  BKKeepPreferenceOff(CefRefPtr<CefRequestContext> context, NSString *profile) : context_(context), profile_(profile) {}
  void OnPreferenceChanged(const CefString &name) override {
    // Not from inside the change notification: set it on the next turn of the UI thread.
    CefRefPtr<CefRequestContext> context = context_;
    NSString *profile = profile_;
    std::string key = name.ToString();
    dispatch_async(dispatch_get_main_queue(), ^{ BKTurnOffPreference(context, key, profile); });
  }
 private:
  CefRefPtr<CefRequestContext> context_;
  NSString *profile_;
  IMPLEMENT_REFCOUNTING(BKKeepPreferenceOff);
};

/// Reports when a request context's Chrome profile has been created.
class BKContextHandler : public CefRequestContextHandler {
 public:
  explicit BKContextHandler(void (^ready)(void)) : ready_([ready copy]) {}
  void OnRequestContextInitialized(CefRefPtr<CefRequestContext>) override {
    if (ready_) ready_();
  }
 private:
  void (^ready_)(void);
  IMPLEMENT_REFCOUNTING(BKContextHandler);
};

@implementation BKProfile {
  CefRefPtr<CefRequestContext> _context;
  NSString *_identifier;
  BOOL _ephemeral;
  BOOL _isDefault;
  BOOL _ready;
  BOOL _preferencesApplied;
  std::vector<CefRefPtr<CefRegistration>> _preferenceObservers;  // keep the credential preferences off
  NSMutableArray<void (^)(void)> *_waiting;
}

+ (BKProfile *)defaultProfile {
  static BKProfile *p;
  static dispatch_once_t once;
  dispatch_once(&once, ^{ p = [[BKProfile alloc] initIdentifier:@"default" ephemeral:NO isDefault:YES]; });
  return p;
}

+ (BKProfile *)profileWithIdentifier:(NSString *)identifier {
  if (!gProfiles) gProfiles = [NSMutableDictionary dictionary];
  BKProfile *existing = gProfiles[identifier];
  if (existing) return existing;
  BKProfile *p = [[BKProfile alloc] initIdentifier:identifier ephemeral:NO isDefault:NO];
  gProfiles[identifier] = p;
  return p;
}

+ (BKProfile *)ephemeralProfile {
  NSString *id = [@"ephemeral-" stringByAppendingString:NSUUID.UUID.UUIDString];
  return [[BKProfile alloc] initIdentifier:id ephemeral:YES isDefault:NO];
}

- (instancetype)initIdentifier:(NSString *)identifier ephemeral:(BOOL)ephemeral isDefault:(BOOL)isDefault {
  if ((self = [super init])) {
    _identifier = [identifier copy];
    _ephemeral = ephemeral;
    _isDefault = isDefault;
  }
  return self;
}

- (NSString *)identifier { return _identifier; }
- (BOOL)isEphemeral { return _ephemeral; }
- (NSString *)dataDirectory {
  if (_ephemeral || !gCacheRoot) return nil;
  return _isDefault ? [gCacheRoot stringByAppendingPathComponent:@"Default"] : [BKProfile pathForIdentifier:_identifier];
}

/// Chrome's profile manager only accepts a profile directory that is a direct child of the root cache path
/// (`Profiles/<id>` is refused and silently falls back to memory), so each profile is `<root>/Profile-<id>`.
+ (NSString *)pathForIdentifier:(NSString *)identifier {
  return [gCacheRoot stringByAppendingPathComponent:[@"Profile-" stringByAppendingString:identifier]];
}

- (BOOL)bk_ready { return _isDefault || _ready; }

/// Brick doesn't store passwords, payment cards or addresses: people use a password manager's extension (1Password,
/// Bitwarden, Apple's iCloud Passwords) instead. Chrome style runs Chrome's own password manager and autofill, whose
/// "Save password?" prompt would otherwise save into the profile with no Brick screen to see or delete what it holds.
/// The preferences are set again on every launch, so turning them back on in chrome://settings doesn't last. The
/// Classic engine has no such preferences (HasPreference is false) and nothing to turn off.
- (void)bk_applyBrickPreferences {
  if (_preferencesApplied) return;
  CefRefPtr<CefRequestContext> context = _isDefault ? CefRequestContext::GetGlobalContext() : [self bk_context];
  if (!context) return;
  _preferencesApplied = YES;
  for (const char *name : kBKCredentialPreferences) {
    if (!context->HasPreference(name) || !context->CanSetPreference(name)) continue;
    BKTurnOffPreference(context, name, _identifier);
    // And keep it off while Brick runs: Chrome's settings page (or an extension) could switch it back on.
    CefRefPtr<CefRegistration> registration =
        context->AddPreferenceObserver(name, new BKKeepPreferenceOff(context, _identifier));
    if (registration) _preferenceObservers.push_back(registration);
  }
}

- (void)bk_whenReady:(void (^)(void))block {
  if ([self bk_ready]) { block(); return; }
  if (!_waiting) _waiting = [NSMutableArray array];
  [_waiting addObject:[block copy]];
  [self bk_context];  // creating the context starts the profile
}

- (void)bk_contextBecameReady {
  _ready = YES;
  NSArray *waiting = _waiting;
  _waiting = nil;
  for (void (^block)(void) in waiting) block();
}

- (CefRefPtr<CefRequestContext>)bk_context {
  if (_isDefault) return nullptr;
  if (!_context) {
    CefRequestContextSettings settings;
    if (!_ephemeral) {
      NSString *path = [BKProfile pathForIdentifier:_identifier];
      [NSFileManager.defaultManager createDirectoryAtPath:path withIntermediateDirectories:YES attributes:nil error:nil];
      CefString(&settings.cache_path) = path.UTF8String;
      settings.persist_session_cookies = true;
    }  // empty cache_path = in memory
    __weak BKProfile *weakSelf = self;
    _context = CefRequestContext::CreateContext(settings, new BKContextHandler(^{
      dispatch_async(dispatch_get_main_queue(), ^{ [weakSelf bk_contextBecameReady]; });
    }));
  }
  return _context;
}

- (BOOL)setPreferenceValue:(id)value forName:(NSString *)name {
  CefRefPtr<CefRequestContext> context = _isDefault ? CefRequestContext::GetGlobalContext() : [self bk_context];
  if (!context || !context->HasPreference(name.UTF8String) || !context->CanSetPreference(name.UTF8String)) return NO;
  CefRefPtr<CefValue> v = CefValue::Create();
  if ([value isKindOfClass:NSString.class]) v->SetString([value UTF8String]);
  else if ([value isKindOfClass:NSNumber.class] && CFGetTypeID((__bridge CFTypeRef)value) == CFBooleanGetTypeID())
    v->SetBool([value boolValue]);
  else if ([value isKindOfClass:NSNumber.class]) v->SetDouble([value doubleValue]);
  else return NO;
  CefString error;
  return context->SetPreference(name.UTF8String, v, error);
}

- (id)preferenceValueForName:(NSString *)name {
  CefRefPtr<CefRequestContext> context = _isDefault ? CefRequestContext::GetGlobalContext() : [self bk_context];
  if (!context || !context->HasPreference(name.UTF8String)) return nil;
  CefRefPtr<CefValue> value = context->GetPreference(name.UTF8String);
  if (!value) return nil;
  switch (value->GetType()) {
    case VTYPE_BOOL: return @(value->GetBool());
    case VTYPE_INT: return @(value->GetInt());
    case VTYPE_DOUBLE: return @(value->GetDouble());
    case VTYPE_STRING: return BKString(value->GetString());
    default: return nil;
  }
}

- (void)clearAllDataWithCompletion:(void (^)(void))completion {
  void (^done)(void) = ^{ dispatch_async(dispatch_get_main_queue(), completion ?: ^{}); };
  CefRefPtr<CefRequestContext> context = _isDefault ? CefRequestContext::GetGlobalContext() : [self bk_context];
  if (!context) { done(); return; }
  CefRefPtr<CefRequestContext> keep = context;
  // Cookies, then the HTTP cache, then certificate exceptions.
  void (^afterCache)(void) = ^{
    keep->ClearCertificateExceptions(new BKBlockCompletion(done));
  };
  void (^afterCookies)(void) = ^{
#if CHROME_VERSION_MAJOR >= 144  // CefRequestContext::ClearHttpCache
    keep->ClearHttpCache(new BKBlockCompletion(afterCache));
#else
    afterCache();  // CEF 143 has no ClearHttpCache: the HTTP cache is left as is
#endif
  };
  CefRefPtr<CefCookieManager> cookies = keep->GetCookieManager(nullptr);
  if (!cookies || !cookies->DeleteCookies("", "", new BKCookiesDeleted(afterCookies))) afterCookies();
}

+ (void)flushAllStoresWithCompletion:(void (^)(void))completion {
  auto pending = std::make_shared<int>(1);
  void (^leave)(void) = ^{
    if (--*pending == 0) dispatch_async(dispatch_get_main_queue(), completion ?: ^{});
  };
  auto flush = [&](CefRefPtr<CefRequestContext> context) {
    if (!context) return;
    CefRefPtr<CefCookieManager> cookies = context->GetCookieManager(nullptr);
    if (!cookies) return;
    ++*pending;
    if (!cookies->FlushStore(new BKBlockCompletion(leave))) --*pending;
  };
  flush(CefRequestContext::GetGlobalContext());
  for (NSString *key in gProfiles) flush([gProfiles[key] bk_context]);
  leave();
}

+ (void)deleteProfileDataWithIdentifier:(NSString *)identifier {
  NSString *path = [self pathForIdentifier:identifier];
  for (auto &entry : gBrowsers) {
    CefRefPtr<CefRequestContext> context = entry.second->GetHost()->GetRequestContext();
    if (context && [BKString(context->GetCachePath()) isEqualToString:path]) {
      NSLog(@"BKProfile: not deleting “%@”: a live browser still uses it", identifier);
      return;
    }
  }
  [gProfiles removeObjectForKey:identifier];
  [NSFileManager.defaultManager removeItemAtPath:path error:nil];
}

@end

#pragma mark - DevTools results (capture)

/// Routes DevTools method results back to the block that asked, by message id.
class BKDevToolsResults : public CefDevToolsMessageObserver {
 public:
  using Handler = void (^)(bool success, CefRefPtr<CefDictionaryValue> result);
  void Expect(int id, Handler handler) { handlers_[id] = handler; }
  /// Removes and returns a pending handler (nil when it already ran or timed out).
  Handler Take(int id) {
    auto it = handlers_.find(id);
    if (it == handlers_.end()) return nil;
    Handler h = it->second;
    handlers_.erase(it);
    return h;
  }
  void OnDevToolsMethodResult(CefRefPtr<CefBrowser> browser, int message_id, bool success,
                              const void *result, size_t result_size) override {
    Handler h = Take(message_id);
    if (!h) return;
    CefRefPtr<CefDictionaryValue> dict;
    if (result && result_size) {
      CefRefPtr<CefValue> value = CefParseJSON(result, result_size, JSON_PARSER_RFC);
      if (value && value->GetType() == VTYPE_DICTIONARY) dict = value->GetDictionary();
    }
    h(success, dict);
  }
 private:
  std::map<int, Handler> handlers_;
  IMPLEMENT_REFCOUNTING(BKDevToolsResults);
};

#pragma mark - Chrome-style page window

@class BKTab;

/// The Chrome-style browser view's delegate: runtime style, no Chrome toolbar, and the browser hand-over.
class BKPageBrowserViewDelegate : public CefBrowserViewDelegate {
 public:
  BKPageBrowserViewDelegate(BKTab *tab, cef_chrome_toolbar_type_t toolbar) : tab_(tab), toolbar_(toolbar) {}
  cef_runtime_style_t GetBrowserRuntimeStyle() override { return CEF_RUNTIME_STYLE_CHROME; }
  cef_chrome_toolbar_type_t GetChromeToolbarType(CefRefPtr<CefBrowserView>) override { return toolbar_; }
  void OnBrowserCreated(CefRefPtr<CefBrowserView>, CefRefPtr<CefBrowser> browser) override;
  /// The Chrome toolbar only exists once the browser view is in a window; it is then laid out above the page
  /// (a vertical box, the page taking the rest of the height). Without this the toolbar is never shown.
  void OnWindowChanged(CefRefPtr<CefView> view, bool added) override {
    if (!added || toolbarAdded_ || toolbar_ == CEF_CTT_NONE) return;
    CefRefPtr<CefBrowserView> browserView = view->AsBrowserView();
    CefRefPtr<CefWindow> window = view->GetWindow();
    CefRefPtr<CefView> toolbar = browserView ? browserView->GetChromeToolbar() : nullptr;
    if (!window || !toolbar) return;
    toolbarAdded_ = true;
    CefBoxLayoutSettings settings;
    settings.horizontal = false;
    CefRefPtr<CefBoxLayout> layout = window->SetToBoxLayout(settings);
    window->AddChildViewAt(toolbar, 0);
    layout->SetFlexForView(view, 1);
    toolbar->SetVisible(false);  // shown (masked, above the card) only while an extension button is used
    window->Layout();
    [tab_ bk_toolbarCreated:toolbar];
  }
 private:
  __weak BKTab *tab_;
  cef_chrome_toolbar_type_t toolbar_;
  bool toolbarAdded_ = false;
  IMPLEMENT_REFCOUNTING(BKPageBrowserViewDelegate);
};

/// The frameless top-level window around a tab's browser view.
class BKPageWindowDelegate : public CefWindowDelegate {
 public:
  BKPageWindowDelegate(BKTab *tab, CefRefPtr<CefBrowserView> view) : tab_(tab), view_(view) {}
  cef_runtime_style_t GetWindowRuntimeStyle() override { return CEF_RUNTIME_STYLE_CHROME; }
  bool IsFrameless(CefRefPtr<CefWindow>) override { return true; }
  CefRect GetInitialBounds(CefRefPtr<CefWindow>) override { return CefRect(0, 0, 800, 600); }
  // Brick places page windows; the user moves and resizes Brick's window. A resizable page window also claims a
  // resize border a few points outside its frame (over the margin above the page), where a drag moved the page
  // window itself instead of Brick's window.
  bool CanResize(CefRefPtr<CefWindow>) override { return false; }
  bool CanMaximize(CefRefPtr<CefWindow>) override { return false; }
  bool CanMinimize(CefRefPtr<CefWindow>) override { return false; }
  bool CanClose(CefRefPtr<CefWindow>) override {
    CefRefPtr<CefBrowser> browser = view_ ? view_->GetBrowser() : nullptr;
    return browser ? browser->GetHost()->TryCloseBrowser() : true;
  }
  void OnWindowCreated(CefRefPtr<CefWindow> window) override;
  void OnWindowDestroyed(CefRefPtr<CefWindow> window) override;
 private:
  __weak BKTab *tab_;
  CefRefPtr<CefBrowserView> view_;
  IMPLEMENT_REFCOUNTING(BKPageWindowDelegate);
};

#pragma mark - BKTab

static void BKRoundPageWindow(NSWindow *window, CGFloat hiddenTop);

@implementation BKTab {
  CefRefPtr<BKDevToolsResults> _results;
  CefRefPtr<CefRegistration> _resultsRegistration;
  int _nextMessageId;
  CefRefPtr<BKClient> _client;
  CefRefPtr<CefBrowser> _browser;
  NSView *_view;
  NSString *_pendingURL;
  BOOL _closing;
  // Chrome style: the frameless page window that sits exactly over `_view`.
  CefRefPtr<CefWindow> _cefWindow;
  CefRefPtr<CefView> _toolbar;  // Chrome's toolbar: collapsed, shown only while an extension button is used
  NSInteger _toolbarUse;        // invalidates a pending hide when another press comes in
  NSWindow *_pageWindow;
  BOOL _active;
  BOOL _pageCreating;
  NSMutableArray *_syncTokens;       // NSNotificationCenter observers
  NSArray<NSView *> *_observedViews;  // the placeholder and its ancestors (frame notifications)
  CFRunLoopObserverRef _syncObserver;
  NSString *_toolbarKind;
  CGFloat _hiddenToolbarHeight;  // Chrome's toolbar sits above the page, outside the card, masked out
  NSRect _loggedFrame;
  int _loggedVisible;
  NSInteger _loggedParent;
}

- (instancetype)initWithURL:(NSString *)url delegate:(id<BKTabDelegate>)delegate {
  return [self initWithURL:url profile:BKProfile.defaultProfile delegate:delegate];
}

- (instancetype)initWithURL:(NSString *)url profile:(BKProfile *)profile delegate:(id<BKTabDelegate>)delegate {
  if ((self = [super init])) {
    _profile = profile;
    _initialURL = [url copy];
    _pendingURL = [url copy];
    _delegate = delegate;
    _view = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, 800, 600)];
    _view.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    _view.wantsLayer = YES;
    _view.layer.cornerRadius = 10;  // Chromium's composited layer needs its own clip to show the card's rounding
    _view.layer.cornerCurve = kCACornerCurveContinuous;
    _view.layer.masksToBounds = YES;
  }
  return self;
}

- (void)dealloc {
  if (_browser && !_closing) _browser->GetHost()->CloseBrowser(true);
  [self bk_stopPageSync];
}

- (NSView *)view { return _view; }
- (BOOL)isLoaded { return _browser != nullptr; }

- (NSView *)browserView {
  if (!_browser) return nil;
  return (__bridge NSView *)_browser->GetHost()->GetWindowHandle();
}

- (NSWindow *)pageWindow { return _pageWindow; }
- (NSString *)chromeToolbarKind { return _toolbarKind ?: @"none"; }
- (CGFloat)hiddenToolbarHeight { return _hiddenToolbarHeight; }

- (void)bk_toolbarCreated:(CefRefPtr<CefView>)toolbar {
  _toolbar = toolbar;
}

/// Shows or collapses Chrome's toolbar. Shown, it sits above the card (the window grows upward, that strip masked
/// out), so an extension's popup has its anchor; collapsed, the page window is exactly the card.
- (void)bk_setToolbarShown:(BOOL)shown {
  if (!_toolbar || !_cefWindow || _toolbar->IsVisible() == shown) return;
  _toolbar->SetVisible(shown);
  _cefWindow->Layout();
  _hiddenToolbarHeight = shown ? MAX(_toolbar->GetBounds().height, _toolbar->GetPreferredSize().height) : 0;
  [self bk_syncPageWindow];
}

#pragma mark Extension buttons (Chrome's hidden toolbar)

static NSString *BKAXRole(id el) { return [el respondsToSelector:@selector(accessibilityRole)] ? [el accessibilityRole] : nil; }
static NSArray *BKAXChildren(id el) {
  return [el respondsToSelector:@selector(accessibilityChildren)] ? ([el accessibilityChildren] ?: @[]) : @[];
}

/// Chrome's toolbar in the page window's accessibility tree.
static id BKAXFindToolbar(id el, int depth) {
  if (!el || depth > 12) return nil;
  if ([BKAXRole(el) isEqualToString:NSAccessibilityToolbarRole]) return el;
  for (id child in BKAXChildren(el)) {
    id found = BKAXFindToolbar(child, depth + 1);
    if (found) return found;
  }
  return nil;
}

static NSString *BKAXName(id el) {
  NSString *title = [el respondsToSelector:@selector(accessibilityTitle)] ? [el accessibilityTitle] : nil;
  if (title.length) return title;
  NSString *label = [el respondsToSelector:@selector(accessibilityLabel)] ? [el accessibilityLabel] : nil;
  return label ?: @"";
}

/// Every pop-up button under `el` (extension buttons are pop-up buttons), in order.
static void BKAXCollectPopUps(id el, int depth, NSMutableArray *out) {
  if (!el || depth > 8) return;
  if ([BKAXRole(el) isEqualToString:NSAccessibilityPopUpButtonRole]) [out addObject:el];
  for (id child in BKAXChildren(el)) BKAXCollectPopUps(child, depth + 1, out);
}

static BOOL BKAXContainsRole(id el, NSString *role, int depth) {
  if (!el || depth > 8) return NO;
  if ([BKAXRole(el) isEqualToString:role]) return YES;
  for (id child in BKAXChildren(el)) if (BKAXContainsRole(child, role, depth + 1)) return YES;
  return NO;
}

/// A one-line outline of the toolbar's accessibility tree (roles and names), for the log when a button isn't found.
static NSString *BKAXOutline(id el, int depth) {
  if (!el) return @"(no toolbar)";
  NSString *role = [BKAXRole(el) stringByReplacingOccurrencesOfString:@"AX" withString:@""] ?: @"?";
  NSString *name = BKAXName(el);
  NSMutableString *out = [NSMutableString stringWithFormat:@"%@%@", role, name.length ? [@":" stringByAppendingString:name] : @""];
  NSArray *kids = depth < 6 ? BKAXChildren(el) : @[];
  if (kids.count) {
    NSMutableArray *parts = [NSMutableArray array];
    for (id child in kids) [parts addObject:BKAXOutline(child, depth + 1)];
    [out appendFormat:@"[%@]", [parts componentsJoinedByString:@", "]];
  }
  return out;
}

static os_log_t BKExtensionsLog() {
  static os_log_t log = os_log_create("dev.brick.Brick", "extensions");
  return log;
}

/// The pinned extension buttons: the toolbar's extensions container is the group (not the location bar, which has
/// the address field) with the most pop-up buttons, and its last pop-up button is the Extensions (puzzle-piece) menu.
/// Other items Chrome may put in it (a site-access request button, separators) are skipped. The container is searched
/// for at any depth: some Chrome versions (CEF 143) nest it with the location bar inside one more group.
static void BKAXFindExtensionContainer(id el, int depth, NSArray **best) {
  if (!el || depth > 8) return;
  for (id child in BKAXChildren(el)) {
    if (![BKAXRole(child) isEqualToString:NSAccessibilityGroupRole]) continue;
    if (BKAXContainsRole(child, NSAccessibilityTextFieldRole, 0)) {
      BKAXFindExtensionContainer(child, depth + 1, best);
      continue;
    }
    NSMutableArray *popUps = [NSMutableArray array];
    BKAXCollectPopUps(child, 0, popUps);
    if (popUps.count >= MAX((*best).count, 1)) *best = popUps;
  }
}

- (NSArray *)bk_extensionButtons {
  if (!_pageWindow) return @[];
  NSArray *container = nil;
  BKAXFindExtensionContainer(BKAXFindToolbar(_pageWindow.contentView, 0), 0, &container);
  if (container.count < 2) return @[];
  return [container subarrayWithRange:NSMakeRange(0, container.count - 1)];
}

- (BOOL)pressToolbarExtensionNamed:(NSString *)name index:(NSInteger)index {
  if (!_toolbar || !_pageWindow) return NO;
  NSInteger use = ++_toolbarUse;
  [self bk_setToolbarShown:YES];
  [self bk_pressExtensionNamed:name index:index attempt:0 use:use];
  return YES;
}

/// The toolbar's accessibility tree fills in shortly after it is shown: retry for up to a second and a half. The
/// button is matched by name anywhere in the toolbar, else by its position among the pinned buttons.
- (void)bk_pressExtensionNamed:(NSString *)name index:(NSInteger)index attempt:(int)attempt use:(NSInteger)use {
  if (use != _toolbarUse) return;
  id toolbar = BKAXFindToolbar(_pageWindow.contentView, 0);
  NSMutableArray *all = [NSMutableArray array];
  BKAXCollectPopUps(toolbar, 0, all);
  id button = nil;
  for (id b in all) {
    if (name.length && [BKAXName(b).lowercaseString hasPrefix:name.lowercaseString]) { button = b; break; }
  }
  NSArray *buttons = [self bk_extensionButtons];
  // Chrome may label the button with a shorter name than the manifest's ("Color Picker" for "Color Picker -
  // Eyedropper Tool"): among the extension buttons (never the Extensions menu), take one whose name starts the
  // extension's name.
  if (!button && name.length) {
    for (id b in buttons) {
      NSString *label = BKAXName(b).lowercaseString;
      if (label.length >= 3 && [name.lowercaseString hasPrefix:label]) { button = b; break; }
    }
  }
  if (!button && index >= 0 && index < (NSInteger)buttons.count) button = buttons[index];
  static BOOL debug = getenv("BRICK_PAGE_DEBUG") != nullptr;
  if (!button) {
    __weak BKTab *weakSelf = self;
    if (attempt < 30) {
      dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 50 * NSEC_PER_MSEC), dispatch_get_main_queue(), ^{
        [weakSelf bk_pressExtensionNamed:name index:index attempt:attempt + 1 use:use];
      });
    } else {
      NSString *outline = BKAXOutline(toolbar, 0);
      os_log_error(BKExtensionsLog(), "no toolbar button for extension \"%{public}@\" (index %ld): %{public}@",
                   name, (long)index, outline);
      if (debug) NSLog(@"[page] no extension button \"%@\" (index %ld): %@", name, (long)index, outline);
      [self bk_setToolbarShown:NO];
    }
    return;
  }
  BOOL pressed = [button respondsToSelector:@selector(accessibilityPerformPress)] && [button accessibilityPerformPress];
  os_log(BKExtensionsLog(), "pressed toolbar button \"%{public}@\" for extension \"%{public}@\": %d (attempt %d)",
         BKAXName(button), name, pressed, attempt);
  if (debug) NSLog(@"[page] extension button \"%@\" pressed=%d (attempt %d)", name, pressed, attempt);
  [self bk_collapseToolbarWhenIdle:use since:CACurrentMediaTime()];
}

/// Collapses the toolbar again once no popup (a child window of the page window) is open: when the popup closes, or
/// 0.6 s after the press if none has opened by then (a popup may still open later; Chrome places it in the card).
/// Logs when the popup opens and how long it stayed open, or that none opened within 15 s.
- (void)bk_collapseToolbarWhenIdle:(NSInteger)use since:(CFTimeInterval)start {
  [self bk_watchToolbarPopup:use since:start openedAt:0];
}

- (void)bk_watchToolbarPopup:(NSInteger)use since:(CFTimeInterval)start openedAt:(CFTimeInterval)openedAt {
  if (use != _toolbarUse) return;
  CFTimeInterval now = CACurrentMediaTime();
  BOOL popupOpen = NO;
  for (NSWindow *child in _pageWindow.childWindows) popupOpen = popupOpen || child.isVisible;
  if (popupOpen && openedAt == 0) {
    openedAt = now;
    os_log(BKExtensionsLog(), "extension popup opened %.1f s after the press", now - start);
  } else if (!popupOpen && openedAt > 0) {
    os_log(BKExtensionsLog(), "extension popup closed after %.1f s open", now - openedAt);
    [self bk_setToolbarShown:NO];
    return;
  } else if (!popupOpen && now - start > 0.6) {
    [self bk_setToolbarShown:NO];
    if (now - start > 15) {
      os_log_error(BKExtensionsLog(), "no extension popup opened within 15 s of the press");
      return;
    }
  }
  __weak BKTab *weakSelf = self;
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (popupOpen ? 250 : 100) * NSEC_PER_MSEC), dispatch_get_main_queue(), ^{
    [weakSelf bk_watchToolbarPopup:use since:start openedAt:openedAt];
  });
}

/// The window that should stay main for a page window's host: the host itself, or (when the host is a window that
/// can't be main, such as the overlay that shows Peek) its nearest ancestor that can.
static NSWindow *BKMainWindowFor(NSWindow *window) {
  NSWindow *w = window;
  while (w && !w.canBecomeMainWindow) w = w.parentWindow;
  return w;
}

- (void)focusPage {
  if (!BKEngine.usesChromeStyle) {
    [_view.window makeFirstResponder:self.browserView ?: _view];
    if (_browser) _browser->GetHost()->SetFocus(true);
    return;
  }
  if (!_pageWindow || !_pageWindow.isVisible) return;
  [_pageWindow makeKeyWindow];
  if (_browser) _browser->GetHost()->SetFocus(true);
  NSWindow *main = BKMainWindowFor(_view.window);
  if (main && !main.isMainWindow) [main makeMainWindow];  // the page window is only key; Brick's window stays main
}

- (void)activate {
  if (_closing) return;
  if (!_browser && ![_profile bk_ready]) {
    // A named profile's Chrome profile is created asynchronously; browsers can only be created in it afterwards.
    _active = YES;
    __weak BKTab *weakSelf = self;
    [_profile bk_whenReady:^{
      BKTab *tab = weakSelf;
      if (tab && !tab->_closing && !tab->_browser && tab->_active) [tab activate];
    }];
    return;
  }
  if (BKEngine.usesChromeStyle) { [self bk_activateChromeStyle]; return; }
  if (!_browser) {
    if (!_view.window) return;  // must be in a window to create
    NSRect b = _view.bounds;
    CefWindowInfo info;
    info.SetAsChild((__bridge CefWindowHandle)_view,
                    CefRect(0, 0, (int)NSWidth(b), (int)NSHeight(b)));
    CefBrowserSettings browserSettings;
    [_profile bk_applyBrickPreferences];
    _client = new BKClient(self);
    CefRefPtr<CefBrowser> browser = CefBrowserHost::CreateBrowserSync(
        info, _client, _pendingURL.UTF8String, browserSettings, BKBlockerState(true),
        [_profile bk_context]);
    [self bk_didCreateBrowser:browser];
  }
  // CreateBrowserSync returns null when Chromium can't create the page (its profile is going away, shutdown):
  // dereferencing it aborted the app. The tab stays blank and is created again the next time it is shown.
  if (!_browser) return;
  self.browserView.hidden = NO;
  _browser->GetHost()->SetFocus(true);
}

- (void)deactivate {
  if (BKEngine.usesChromeStyle) { [self bk_deactivateChromeStyle]; return; }
  _active = NO;
  if (!_browser) return;
  _browser->GetHost()->SetFocus(false);
  self.browserView.hidden = YES;
}

#pragma mark Chrome-style page window

- (void)bk_activateChromeStyle {
  _active = YES;
  if (!_browser && !_cefWindow && !_pageCreating) {
    if (!_view.window) return;  // must be in a window to create
    _pageCreating = YES;
    CefBrowserSettings browserSettings;
    [_profile bk_applyBrickPreferences];
    _client = new BKClient(self);
    // The slim Chrome toolbar strip is the home of extension buttons and the Extensions menu. The type is fixed at
    // creation, so changing the setting applies to tabs opened afterwards. BRICK_CHROME_TOOLBAR=location tries the
    // location-bar-less variant.
    cef_chrome_toolbar_type_t toolbar = CEF_CTT_NONE;
    _toolbarKind = @"none";
    if (BKEngine.showsExtensionsToolbar) {
      toolbar = CEF_CTT_NORMAL;
      _toolbarKind = @"normal";
    }
    CefRefPtr<CefBrowserView> browserView = CefBrowserView::CreateBrowserView(
        _client, _pendingURL.UTF8String, browserSettings, BKBlockerState(true), [_profile bk_context],
        new BKPageBrowserViewDelegate(self, toolbar));
    CefWindow::CreateTopLevelWindow(new BKPageWindowDelegate(self, browserView));
  }
  [self bk_startPageSync];
  [self bk_syncPageWindow];
  if (_browser) _browser->GetHost()->SetFocus(true);
}

- (void)bk_deactivateChromeStyle {
  _active = NO;
  if (_browser) _browser->GetHost()->SetFocus(false);
  [self bk_syncPageWindow];
}

/// Called by the window delegate once CEF has created the NSWindow.
- (void)bk_pageWindowCreated:(CefRefPtr<CefWindow>)window {
  _cefWindow = window;
  _pageCreating = NO;
  NSView *handle = (__bridge NSView *)window->GetWindowHandle();
  NSWindow *ns = [handle isKindOfClass:NSView.class] ? handle.window : nil;
  if (!ns) {
    NSLog(@"[page] CEF window has no NSWindow");
    return;
  }
  _pageWindow = ns;
  [BKTab bk_trackPageWindow:ns];
  ns.opaque = NO;
  ns.backgroundColor = NSColor.clearColor;
  ns.hasShadow = NO;
  ns.releasedWhenClosed = NO;
  ns.movable = NO;  // a drag in the page's title area must not move the page window away from the card
  BKRoundPageWindow(ns, _hiddenToolbarHeight);
  [self bk_syncPageWindow];
}

/// Clips a page window to the web card: the part below the hidden toolbar strip (`hiddenTop` points at the top),
/// with the card's rounded corners. Chromium composites into layers it adds (and sometimes replaces) under the
/// content view, so the mask goes on the window's root view (the frame view); it is re-applied on every sync.
static void BKRoundPageWindow(NSWindow *window, CGFloat hiddenTop) {
  NSView *root = window.contentView.superview ?: window.contentView;
  if (!root) return;
  if (!root.wantsLayer) root.wantsLayer = YES;
  CALayer *layer = root.layer;
  NSRect visible = NSMakeRect(0, 0, NSWidth(window.frame), MAX(0, NSHeight(window.frame) - hiddenTop));
  visible = [root convertRect:visible fromView:nil];  // window coordinates (bottom-left origin) -> the root view's
  // A plain layer as the mask keeps the card's continuous corner curve (a path would give circular corners).
  CALayer *mask = layer.mask;
  if (!mask || !NSEqualRects(mask.frame, visible) || layer.masksToBounds) {
    [CATransaction begin];
    [CATransaction setDisableActions:YES];
    if (!mask) {
      mask = [CALayer layer];
      mask.backgroundColor = NSColor.blackColor.CGColor;
      mask.cornerRadius = 10;  // the web card's radius (MainWindowController.webCard)
      mask.cornerCurve = kCACornerCurveContinuous;
    }
    mask.frame = visible;
    layer.mask = mask;
    layer.cornerRadius = 0;
    layer.masksToBounds = NO;
    [CATransaction commit];
  }
}

/// Whenever a page window becomes key or main, its parent (the Brick window) is made main again in the same
/// run-loop turn, so NSApp.mainWindow stays the Brick window and the page window is only key.
static NSHashTable<NSWindow *> *gPageWindows;

+ (BOOL)isPageWindow:(NSWindow *)window { return window && [gPageWindows containsObject:window]; }

+ (void)bk_trackPageWindow:(NSWindow *)window {
  static dispatch_once_t once;
  dispatch_once(&once, ^{
    gPageWindows = [NSHashTable weakObjectsHashTable];
    NSHashTable<NSWindow *> *pageWindows = gPageWindows;
    void (^keepMain)(NSNotification *) = ^(NSNotification *note) {
      NSWindow *w = note.object;
      if (![pageWindows containsObject:w]) return;
      NSWindow *parent = BKMainWindowFor(w.parentWindow);
      if (parent && !parent.isMainWindow) [parent makeMainWindow];
    };
    [NSNotificationCenter.defaultCenter addObserverForName:NSWindowDidBecomeKeyNotification object:nil queue:nil usingBlock:keepMain];
    [NSNotificationCenter.defaultCenter addObserverForName:NSWindowDidBecomeMainNotification object:nil queue:nil usingBlock:keepMain];
  });
  [gPageWindows addObject:window];
}

- (void)bk_pageWindowDestroyed {
  [self bk_stopPageSync];
  if (_pageWindow.parentWindow) [_pageWindow.parentWindow removeChildWindow:_pageWindow];
  _pageWindow = nil;
  _cefWindow = nullptr;
  _toolbar = nullptr;
}

/// Puts the page window exactly over the placeholder, re-parents it when the placeholder changed windows, and
/// orders it in or out.
- (void)bk_syncPageWindow {
  NSWindow *page = _pageWindow;
  if (!page) return;
  NSWindow *host = _view.window;
  // A host that isn't on screen may be closing (its views are torn down after it orders out): attaching a child
  // window to it then aborts with "Cannot form weak reference". The page would be hidden anyway; the run-loop
  // backstop re-attaches it once the host is shown again (or comes back from the Dock).
  if (!host || !host.isVisible) {
    if (page.parentWindow) [page.parentWindow removeChildWindow:page];
    [page orderOut:nil];
    [self bk_logPageFrame:_loggedFrame visible:0 parent:0];
    return;
  }
  BOOL attached = NO;
  if (page.parentWindow != host) {
    if (page.parentWindow) [page.parentWindow removeChildWindow:page];
    [host addChildWindow:page ordered:NSWindowAbove];
    attached = YES;
  }
  NSRect onScreen = [host convertRectToScreen:[_view convertRect:_view.bounds toView:nil]];
  CGRect frame = BKPageWindowFrame(NSRectToCGRect(onScreen), host.backingScaleFactor);
  bool show = BKPageWindowShouldShow(_active, true, _view.hiddenOrHasHiddenAncestor, host.isVisible,
                                     host.isMiniaturized, frame.size);
  // Chrome's toolbar (the home of extension buttons) is kept but never seen: the window grows upward by its height
  // so the toolbar sits above the card, and that strip is masked out. Brick shows the extensions in its own sidebar.
  if (!CGRectIsEmpty(frame)) frame.size.height += _hiddenToolbarHeight;
  if (!CGRectIsEmpty(frame) && !NSEqualRects(page.frame, NSRectFromCGRect(frame)))
    [page setFrame:NSRectFromCGRect(frame) display:NO];
  BKRoundPageWindow(page, _hiddenToolbarHeight);
  if (show) {
    if (!page.isVisible) {
      [page orderWindow:NSWindowAbove relativeTo:host.windowNumber];
      attached = YES;
    }
  } else if (page.isVisible) {
    [page orderOut:nil];
  }
  if (attached) [NSNotificationCenter.defaultCenter postNotificationName:BKTabPageWindowDidAttachNotification object:host];
  [self bk_logPageFrame:page.frame visible:show ? 1 : 0 parent:host.windowNumber];
}

- (void)bk_logPageFrame:(NSRect)frame visible:(int)visible parent:(NSInteger)parent {
  static BOOL debug = getenv("BRICK_PAGE_DEBUG") != nullptr;
  if (!debug) return;
  if (NSEqualRects(frame, _loggedFrame) && visible == _loggedVisible && parent == _loggedParent) return;
  _loggedFrame = frame;
  _loggedVisible = visible;
  _loggedParent = parent;
  NSLog(@"[page] tab %d frame=%@ visible=%d parent=%ld", _browser ? _browser->GetIdentifier() : 0,
        NSStringFromRect(frame), visible, (long)parent);
}

/// Everything that can move the placeholder on screen triggers a sync: the host window's move, resize,
/// full-screen and backing changes, the frames of the placeholder and its ancestors, and (as a backstop for
/// anything else, such as animations) once per run-loop turn.
- (void)bk_startPageSync {
  if (_syncTokens) { [self bk_refreshObservedViews]; return; }
  _syncTokens = [NSMutableArray array];
  __weak BKTab *weakSelf = self;
  NSNotificationCenter *nc = NSNotificationCenter.defaultCenter;
  void (^sync)(NSNotification *) = ^(NSNotification *note) {
    BKTab *tab = weakSelf;
    if (!tab) return;
    if (note.object == nil || note.object == tab->_view.window || [note.object isKindOfClass:NSView.class])
      [tab bk_syncPageWindow];
  };
  for (NSNotificationName name : @[NSWindowDidResizeNotification, NSWindowDidMoveNotification,
                                   NSWindowDidEnterFullScreenNotification, NSWindowDidExitFullScreenNotification,
                                   NSWindowDidChangeBackingPropertiesNotification, NSWindowDidMiniaturizeNotification,
                                   NSWindowDidDeminiaturizeNotification, NSWindowDidChangeScreenNotification,
                                   NSWindowDidExposeNotification, NSViewFrameDidChangeNotification])
    [_syncTokens addObject:[nc addObserverForName:name object:nil queue:nil usingBlock:sync]];
  [self bk_refreshObservedViews];
  CFRunLoopObserverContext ctx = {0, (__bridge void *)self, nullptr, nullptr, nullptr};
  _syncObserver = CFRunLoopObserverCreate(kCFAllocatorDefault, kCFRunLoopBeforeWaiting, true, 2100000,
                                          [](CFRunLoopObserverRef, CFRunLoopActivity, void *info) {
                                            [(__bridge BKTab *)info bk_syncPageWindow];
                                          },
                                          &ctx);
  CFRunLoopAddObserver(CFRunLoopGetMain(), _syncObserver, kCFRunLoopCommonModes);
}

- (void)bk_refreshObservedViews {
  NSMutableArray *chain = [NSMutableArray array];
  for (NSView *v = _view; v; v = v.superview) {
    v.postsFrameChangedNotifications = YES;
    [chain addObject:v];
  }
  _observedViews = chain;
}

- (void)bk_stopPageSync {
  for (id token in _syncTokens) [NSNotificationCenter.defaultCenter removeObserver:token];
  _syncTokens = nil;
  if (_syncObserver) {
    CFRunLoopRemoveObserver(CFRunLoopGetMain(), _syncObserver, kCFRunLoopCommonModes);
    CFRelease(_syncObserver);
    _syncObserver = nullptr;
  }
}

- (void)bk_didCreateBrowser:(CefRefPtr<CefBrowser>)browser {
  _browser = browser;
  if (!browser) return;
  gBrowsers[browser->GetIdentifier()] = browser;
  if (BKEngine.usesChromeStyle) return;  // the page window, not the placeholder, hosts the browser
  NSView *bv = self.browserView;
  bv.frame = _view.bounds;
  bv.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
  bv.wantsLayer = YES;
  bv.layer.cornerRadius = 10;
  bv.layer.cornerCurve = kCACornerCurveContinuous;
  bv.layer.masksToBounds = YES;
}

- (void)bk_browserDidClose {
  _browser = nullptr;
  _client = nullptr;
  if (_cefWindow) {
    [self bk_pageWindowDestroyed];  // idempotent: the window delegate may also report it
  }
  [self.delegate tabDidClose:self];
}

- (void)loadURL:(NSString *)url {
  _pendingURL = [url copy];
  if (!_browser) return;
  CefRefPtr<CefFrame> main = _browser->GetMainFrame();  // null while the browser is being torn down
  if (main) main->LoadURL(url.UTF8String);
}

- (void)goBack { if (_browser) _browser->GoBack(); }
- (void)goForward { if (_browser) _browser->GoForward(); }
- (void)reload { if (_browser) _browser->Reload(); }
- (void)reloadIgnoringCache { if (_browser) _browser->ReloadIgnoreCache(); }
- (void)stopLoading { if (_browser) _browser->StopLoad(); }
- (void)setZoomLevel:(double)level { if (_browser) _browser->GetHost()->SetZoomLevel(level); }
- (double)zoomLevel { return _browser ? _browser->GetHost()->GetZoomLevel() : 0; }
- (void)setAudioMuted:(BOOL)muted { if (_browser) _browser->GetHost()->SetAudioMuted(muted); }
- (BOOL)isAudioMuted { return _browser ? _browser->GetHost()->IsAudioMuted() : NO; }

- (void)evaluateWithUserGesture:(NSString *)expression {
  if (!_browser) return;
  CefRefPtr<CefDictionaryValue> params = CefDictionaryValue::Create();
  params->SetString("expression", expression.UTF8String);
  params->SetBool("userGesture", true);
  params->SetBool("awaitPromise", false);
  params->SetBool("returnByValue", false);
  _browser->GetHost()->ExecuteDevToolsMethod(0, "Runtime.evaluate", params);
}

- (void)insertTextAsUser:(NSString *)text {
  if (!_browser) return;
  CefRefPtr<CefDictionaryValue> params = CefDictionaryValue::Create();
  params->SetString("text", text.UTF8String);
  _browser->GetHost()->ExecuteDevToolsMethod(0, "Input.insertText", params);
}

/// Sends a DevTools method and calls `handler` with its result (once; nil-dict on failure).
- (void)sendDevTools:(const char *)method params:(CefRefPtr<CefDictionaryValue>)params
             handler:(BKDevToolsResults::Handler)handler {
  if (!_results) {
    _results = new BKDevToolsResults();
    _resultsRegistration = _browser->GetHost()->AddDevToolsMessageObserver(_results);
  }
  int messageId = ++_nextMessageId;
  _results->Expect(messageId, handler);
  _browser->GetHost()->ExecuteDevToolsMethod(messageId, method, params);
}

- (void)captureRegion:(CGRect)cssRect fullPage:(BOOL)fullPage completion:(void (^)(NSImage *_Nullable))completion {
  if (!_browser) { dispatch_async(dispatch_get_main_queue(), ^{ completion(nil); }); return; }
  __block BOOL finished = NO;
  void (^finish)(NSImage *) = ^(NSImage *image) {
    if (finished) return;
    finished = YES;
    dispatch_async(dispatch_get_main_queue(), ^{ completion(image); });
  };
  // Timeout: nothing answered in 10 s.
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 10 * NSEC_PER_SEC), dispatch_get_main_queue(), ^{ finish(nil); });

  auto shoot = ^(CefRefPtr<CefDictionaryValue> clip, bool beyondViewport) {
    CefRefPtr<CefDictionaryValue> params = CefDictionaryValue::Create();
    params->SetString("format", "png");
    if (clip) params->SetDictionary("clip", clip);
    if (beyondViewport) params->SetBool("captureBeyondViewport", true);
    [self sendDevTools:"Page.captureScreenshot" params:params handler:^(bool ok, CefRefPtr<CefDictionaryValue> result) {
      if (!ok || !result || !result->HasKey("data")) { finish(nil); return; }
      NSData *encoded = [[NSData alloc] initWithBase64EncodedString:BKString(result->GetString("data")) options:0];
      finish(encoded ? [[NSImage alloc] initWithData:encoded] : nil);
    }];
  };
  auto clipFor = ^CefRefPtr<CefDictionaryValue>(double x, double y, double w, double h) {
    CefRefPtr<CefDictionaryValue> clip = CefDictionaryValue::Create();
    clip->SetDouble("x", x); clip->SetDouble("y", y);
    clip->SetDouble("width", w); clip->SetDouble("height", h);
    clip->SetDouble("scale", 1);
    return clip;
  };

  if (fullPage) {
    [self sendDevTools:"Page.getLayoutMetrics" params:nullptr handler:^(bool ok, CefRefPtr<CefDictionaryValue> result) {
      CefRefPtr<CefDictionaryValue> size = (ok && result) ? result->GetDictionary("cssContentSize") : nullptr;
      if (!size) { finish(nil); return; }
      shoot(clipFor(0, 0, size->GetDouble("width"), size->GetDouble("height")), true);
    }];
  } else if (cssRect.size.width > 0 && cssRect.size.height > 0) {
    shoot(clipFor(cssRect.origin.x, cssRect.origin.y, cssRect.size.width, cssRect.size.height), false);
  } else {
    shoot(nullptr, false);
  }
}

- (void)showDevTools {
  if (!_browser) return;
  CefWindowInfo info;  // default: CEF creates its own window
  CefBrowserSettings settings;
  _browser->GetHost()->ShowDevTools(info, nullptr, settings, CefPoint());
}

- (void)find:(NSString *)text forward:(BOOL)forward findNext:(BOOL)findNext {
  if (!_browser) return;
  if (text.length == 0) { _browser->GetHost()->StopFinding(true); return; }
  _browser->GetHost()->Find(text.UTF8String, forward, false, findNext);
}
- (void)stopFinding { if (_browser) _browser->GetHost()->StopFinding(true); }

- (void)close {
  if (_closing) return;
  _closing = YES;
  [self bk_stopPageSync];
  [_pageWindow orderOut:nil];
  if (_browser) {
    _browser->GetHost()->CloseBrowser(true);
  } else {
    [self.delegate tabDidClose:self];
  }
}

@end

#pragma mark - BKAdblock

@implementation BKAdblock

+ (NSString *)directory { return gAdblockDirectory; }
+ (void)setDirectory:(NSString *)directory {
  gAdblockDirectory = [directory copy];
  if (directory)
    [NSFileManager.defaultManager createDirectoryAtPath:directory withIntermediateDirectories:YES attributes:nil error:nil];
}

+ (BOOL)enabled { return gAdblockEnabled; }
+ (void)setEnabled:(BOOL)enabled {
  gAdblockEnabled = enabled;
  BKBroadcastBlockerState(false);
}

+ (NSSet<NSString *> *)disabledHosts {
  std::shared_lock lock(gAdblockLock);
  NSMutableSet *set = [NSMutableSet set];
  for (auto &h : gDisabledHosts) [set addObject:@(h.c_str())];
  return set;
}
+ (void)setDisabledHosts:(NSSet<NSString *> *)hosts {
  {
    std::unique_lock lock(gAdblockLock);
    gDisabledHosts.clear();
    for (NSString *h in hosts) gDisabledHosts.insert(h.lowercaseString.UTF8String);
  }
  BKBroadcastBlockerState(false);
}

/// ubo-engine.js from the app bundle: uBlock Origin's filtering engines.
static std::string BKLoadEngineBundle() {
  NSString *path = [NSBundle.mainBundle pathForResource:@"ubo-engine" ofType:@"js" inDirectory:@"Adblock"];
  NSData *data = path ? [NSData dataWithContentsOfFile:path] : nil;
  return data ? std::string((const char *)data.bytes, data.length) : std::string();
}

/// compiled.dat: each compiled list as a little-endian uint32 length followed by its bytes.
static NSData *BKPackLists(const std::vector<std::string> &lists) {
  NSMutableData *out = [NSMutableData data];
  for (auto &l : lists) {
    uint32_t n = (uint32_t)l.size();
    [out appendBytes:&n length:4];
    [out appendBytes:l.data() length:l.size()];
  }
  return out;
}
static std::vector<std::string> BKUnpackLists(NSData *data) {
  std::vector<std::string> lists;
  const char *p = (const char *)data.bytes, *end = p + data.length;
  while (end - p >= 4) {
    uint32_t n;
    memcpy(&n, p, 4);
    p += 4;
    if ((size_t)(end - p) < n) return {};
    lists.emplace_back(p, n);
    p += n;
  }
  return lists;
}

/// Takes ownership of `engine` and makes it current; renderers get the new state.
static void BKInstallEngine(brick::ubo::Engine *engine, const std::string &bundle) {
  std::string selfie;
  if (!engine->ExtSelfie(&selfie)) {
    delete engine;
    return;
  }
  brick::ubo::Engine *old;
  {
    std::unique_lock lock(gAdblockLock);
    old = gAdblock;
    gAdblock = engine;
    gBundleSource = bundle;
    gSelfie = std::move(selfie);
    gEngineGeneration++;
  }
  delete old;
  BKBroadcastBlockerState(true);
}

+ (BOOL)loadSavedEngine {
  if (!gAdblockDirectory) return NO;
  NSData *data = [NSData dataWithContentsOfFile:[gAdblockDirectory stringByAppendingPathComponent:@(brick::kCompiledFile)]];
  if (!data) return NO;
  std::vector<std::string> lists = BKUnpackLists(data);
  std::string bundle = BKLoadEngineBundle();
  if (lists.empty() || bundle.empty()) return NO;
  brick::ubo::Engine *engine = brick::ubo::Engine::Create(bundle);
  if (!engine) return NO;
  if (!engine->Load(lists, true)) {
    delete engine;
    return NO;
  }
  BKInstallEngine(engine, bundle);
  return YES;
}

+ (BOOL)rebuildWithLists:(NSArray<NSString *> *)lists
                 trusted:(NSIndexSet *)trusted {
  if (!gAdblockDirectory || lists.count == 0) return NO;
  std::string bundle = BKLoadEngineBundle();
  brick::ubo::Engine *engine = bundle.empty() ? nullptr : brick::ubo::Engine::Create(bundle);
  if (!engine) return NO;
  std::vector<std::string> compiled;
  for (NSUInteger i = 0; i < lists.count; i++) {
    std::string out;
    if (!engine->Compile(lists[i].UTF8String, "list" + std::to_string(i), [trusted containsIndex:i], &out)) {
      delete engine;
      return NO;
    }
    compiled.push_back(std::move(out));
  }
  if (!engine->Load(compiled, true)) {
    delete engine;
    return NO;
  }
  NSString *path = [gAdblockDirectory stringByAppendingPathComponent:@(brick::kCompiledFile)];
  if (![BKPackLists(compiled) writeToFile:path atomically:YES]) {
    delete engine;
    return NO;
  }
  BKInstallEngine(engine, bundle);
  return YES;
}

@end

#pragma mark - BKBoosts

@implementation BKBoosts
+ (void)setBoostsJSON:(NSString *)json {
  {
    std::unique_lock lock(gAdblockLock);
    gBoostsJSON = json.length ? json.UTF8String : "[]";
  }
  BKBroadcastBlockerState(false);
}
@end

#pragma mark - BKDownloads

@implementation BKDownloads
+ (void)cancelDownloadWithIdentifier:(uint32_t)identifier {
  CefRefPtr<CefDownloadItemCallback> callback;
  {
    std::lock_guard<std::mutex> lock(gDownloadLock);
    auto it = gDownloadCallbacks.find(identifier);
    if (it != gDownloadCallbacks.end()) callback = it->second;
  }
  if (callback) callback->Cancel();
}
@end

void BKPageBrowserViewDelegate::OnBrowserCreated(CefRefPtr<CefBrowserView>, CefRefPtr<CefBrowser> browser) {
  [tab_ bk_didCreateBrowser:browser];
}

void BKPageWindowDelegate::OnWindowCreated(CefRefPtr<CefWindow> window) {
  window->AddChildView(view_);
  window->Show();
  [tab_ bk_pageWindowCreated:window];
}

void BKPageWindowDelegate::OnWindowDestroyed(CefRefPtr<CefWindow>) {
  [tab_ bk_pageWindowDestroyed];
  view_ = nullptr;
}
