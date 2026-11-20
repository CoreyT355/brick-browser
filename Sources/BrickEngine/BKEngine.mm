// BrickEngine implementation: CEF <-> Objective-C.
// All CEF browser-process callbacks used here arrive on the UI thread, which on
// macOS is the main thread, so we call straight into AppKit/Swift.
#import "BrickEngine.h"

#include <atomic>
#include <crt_externs.h>
#include <fstream>
#include <map>
#include <memory>
#include <mutex>
#include <set>
#include <shared_mutex>

#include "include/cef_app.h"
#include "include/cef_application_mac.h"
#include "include/cef_browser.h"
#include "include/cef_client.h"
#include "include/wrapper/cef_library_loader.h"

#include "brick_adblock.h"
#include "brick_adblock_site.h"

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
static BAEngine *gAdblock = nullptr;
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

/// Called on CEF's IO thread for every subresource.
static bool BKShouldBlock(const std::string &url, const std::string &firstParty,
                          cef_resource_type_t type) {
  if (!gAdblockEnabled.load(std::memory_order_relaxed)) return false;
  if (type == RT_MAIN_FRAME || !brick::IsWebURL(url)) return false;
  std::shared_lock lock(gAdblockLock);
  if (!gAdblock) return false;
  if (brick::IsWebURL(firstParty) && brick::HostDisabled(gDisabledHosts, brick::SiteHost(firstParty)))
    return false;
  const std::string &source = firstParty.empty() ? url : firstParty;
  return ba_should_block(gAdblock, url.c_str(), source.c_str(), BKAdblockType(type));
}

/// Mirrors enabled/disabledHosts to disk for renderer processes.
static void BKWriteDisabledHosts() {
  if (!gAdblockDirectory) return;
  NSString *path = [gAdblockDirectory stringByAppendingPathComponent:@(brick::kDisabledHostsFile)];
  std::ofstream out(path.UTF8String, std::ios::trunc);
  if (!gAdblockEnabled) out << "*\n";
  std::shared_lock lock(gAdblockLock);
  for (auto &h : gDisabledHosts) out << h << "\n";
}

/// Browser-process CefApp: tells every child process where the engine lives.
class BKBrowserApp : public CefApp, public CefBrowserProcessHandler {
 public:
  CefRefPtr<CefBrowserProcessHandler> GetBrowserProcessHandler() override { return this; }
  void OnBeforeChildProcessLaunch(CefRefPtr<CefCommandLine> command_line) override {
    if (gAdblockDirectory)
      command_line->AppendSwitchWithValue(brick::kAdblockDirSwitch, gAdblockDirectory.UTF8String);
  }
 private:
  IMPLEMENT_REFCOUNTING(BKBrowserApp);
};

#pragma mark - BKTab private interface

@interface BKTab ()
- (void)bk_didCreateBrowser:(CefRefPtr<CefBrowser>)browser;
- (void)bk_browserDidClose;
@end

#pragma mark - BKClient (one per tab)

class BKClient : public CefClient,
                 public CefDisplayHandler,
                 public CefLifeSpanHandler,
                 public CefLoadHandler,
                 public CefRequestHandler,
                 public CefResourceRequestHandler {
 public:
  explicit BKClient(BKTab *tab) : tab_(tab) {}

  CefRefPtr<CefDisplayHandler> GetDisplayHandler() override { return this; }
  CefRefPtr<CefLifeSpanHandler> GetLifeSpanHandler() override { return this; }
  CefRefPtr<CefLoadHandler> GetLoadHandler() override { return this; }
  CefRefPtr<CefRequestHandler> GetRequestHandler() override { return this; }

  // CefRequestHandler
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
    if (firstParty.empty() && browser) firstParty = browser->GetMainFrame()->GetURL().ToString();
    if (!BKShouldBlock(url, firstParty, request->GetResourceType())) return RV_CONTINUE;

    __weak BKTab *weakTab = tab_;
    NSString *blocked = BKString(url);
    dispatch_async(dispatch_get_main_queue(), ^{
      BKTab *tab = weakTab;
      id<BKTabDelegate> d = tab.delegate;
      if ([d respondsToSelector:@selector(tab:didBlockRequestToURL:)]) [d tab:tab didBlockRequestToURL:blocked];
    });
    return RV_CANCEL;
  }

  // CefLoadHandler
  void OnLoadStart(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame,
                   TransitionType transition_type) override {
    if (!frame->IsMain()) return;
    BKTab *tab = tab_;
    id<BKTabDelegate> d = tab.delegate;
    if ([d respondsToSelector:@selector(tabDidStartNavigation:)]) [d tabDidStartNavigation:tab];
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

  // CefLifeSpanHandler
  bool OnBeforePopup(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame> frame, int popup_id,
                     const CefString &target_url, const CefString &target_frame_name,
                     WindowOpenDisposition target_disposition, bool user_gesture,
                     const CefPopupFeatures &popupFeatures, CefWindowInfo &windowInfo,
                     CefRefPtr<CefClient> &client, CefBrowserSettings &settings,
                     CefRefPtr<CefDictionaryValue> &extra_info,
                     bool *no_javascript_access) override {
    // Brick owns tab placement: every popup becomes a sidebar tab.
    BOOL foreground = target_disposition != CEF_WOD_NEW_BACKGROUND_TAB;
    BKTab *tab = tab_;
    [tab.delegate tab:tab requestsNewTabWithURL:BKString(target_url) foreground:foreground];
    return true;  // cancel CEF's own popup window
  }

  void OnAfterCreated(CefRefPtr<CefBrowser> browser) override {
    gBrowsers[browser->GetIdentifier()] = browser;
  }

  bool DoClose(CefRefPtr<CefBrowser> browser) override {
    // Many browsers share one NSWindow, so CEF must NOT send performClose: to
    // it (the default when we return false). Detach the browser's view
    // instead; releasing it lets CEF finish destruction -> OnBeforeClose.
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
  IMPLEMENT_REFCOUNTING(BKClient);
};

#pragma mark - BKEngine

@implementation BKEngine

+ (BOOL)loadFramework {
  if (gLibraryLoader) return YES;
  gLibraryLoader = std::make_unique<CefScopedLibraryLoader>();
  return gLibraryLoader->LoadInMain();
}

+ (BOOL)startWithCachePath:(NSString *)cachePath {
  CefMainArgs mainArgs(*_NSGetArgc(), *_NSGetArgv());

  CefSettings settings;
  settings.no_sandbox = true;  // TODO: link cef_sandbox and enable for release
  CefString(&settings.root_cache_path) = cachePath.UTF8String;
  CefString(&settings.cache_path) = cachePath.UTF8String;
  CefString(&settings.locale) = NSLocale.currentLocale.languageCode.UTF8String ?: "en";

  CefRefPtr<BKBrowserApp> app = new BKBrowserApp();
  return CefInitialize(mainArgs, settings, app, nullptr);
}

+ (void)runMessageLoop { CefRunMessageLoop(); }
+ (void)quitMessageLoop { CefQuitMessageLoop(); }
+ (void)shutdown { CefShutdown(); }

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

#pragma mark - BKTab

@implementation BKTab {
  CefRefPtr<BKClient> _client;
  CefRefPtr<CefBrowser> _browser;
  NSView *_view;
  NSString *_pendingURL;
  BOOL _closing;
}

- (instancetype)initWithURL:(NSString *)url delegate:(id<BKTabDelegate>)delegate {
  if ((self = [super init])) {
    _initialURL = [url copy];
    _pendingURL = [url copy];
    _delegate = delegate;
    _view = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, 800, 600)];
    _view.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    _view.wantsLayer = YES;
  }
  return self;
}

- (void)dealloc {
  if (_browser && !_closing) _browser->GetHost()->CloseBrowser(true);
}

- (NSView *)view { return _view; }
- (BOOL)isLoaded { return _browser != nullptr; }

- (NSView *)browserView {
  if (!_browser) return nil;
  return (__bridge NSView *)_browser->GetHost()->GetWindowHandle();
}

- (void)activate {
  if (_closing) return;
  if (!_browser) {
    if (!_view.window) return;  // must be in a window to create
    NSRect b = _view.bounds;
    CefWindowInfo info;
    info.SetAsChild((__bridge CefWindowHandle)_view,
                    CefRect(0, 0, (int)NSWidth(b), (int)NSHeight(b)));
    CefBrowserSettings browserSettings;
    _client = new BKClient(self);
    CefRefPtr<CefBrowser> browser = CefBrowserHost::CreateBrowserSync(
        info, _client, _pendingURL.UTF8String, browserSettings, nullptr, nullptr);
    [self bk_didCreateBrowser:browser];
  }
  self.browserView.hidden = NO;
  _browser->GetHost()->SetFocus(true);
}

- (void)deactivate {
  if (!_browser) return;
  _browser->GetHost()->SetFocus(false);
  self.browserView.hidden = YES;
}

- (void)bk_didCreateBrowser:(CefRefPtr<CefBrowser>)browser {
  _browser = browser;
  if (!browser) return;
  gBrowsers[browser->GetIdentifier()] = browser;
  NSView *bv = self.browserView;
  bv.frame = _view.bounds;
  bv.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
}

- (void)bk_browserDidClose {
  _browser = nullptr;
  _client = nullptr;
  [self.delegate tabDidClose:self];
}

- (void)loadURL:(NSString *)url {
  _pendingURL = [url copy];
  if (_browser) _browser->GetMainFrame()->LoadURL(url.UTF8String);
}

- (void)goBack { if (_browser) _browser->GoBack(); }
- (void)goForward { if (_browser) _browser->GoForward(); }
- (void)reload { if (_browser) _browser->Reload(); }
- (void)stopLoading { if (_browser) _browser->StopLoad(); }
- (void)setZoomLevel:(double)level { if (_browser) _browser->GetHost()->SetZoomLevel(level); }
- (double)zoomLevel { return _browser ? _browser->GetHost()->GetZoomLevel() : 0; }

- (void)showDevTools {
  if (!_browser) return;
  CefWindowInfo info;  // default: CEF creates its own window
  CefBrowserSettings settings;
  _browser->GetHost()->ShowDevTools(info, nullptr, settings, CefPoint());
}

- (void)find:(NSString *)text forward:(BOOL)forward {
  if (_browser && text.length) _browser->GetHost()->Find(text.UTF8String, forward, false, true);
}
- (void)stopFinding { if (_browser) _browser->GetHost()->StopFinding(true); }

- (void)close {
  if (_closing) return;
  _closing = YES;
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
  BKWriteDisabledHosts();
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
  BKWriteDisabledHosts();
}

+ (void)installEngine:(BAEngine *)engine {
  BAEngine *old;
  {
    std::unique_lock lock(gAdblockLock);
    old = gAdblock;
    gAdblock = engine;
  }
  if (old) ba_engine_free(old);
}

+ (BOOL)loadSavedEngine {
  if (!gAdblockDirectory) return NO;
  NSString *path = [gAdblockDirectory stringByAppendingPathComponent:@(brick::kEngineFile)];
  BAEngine *engine = ba_engine_load(path.UTF8String);
  if (!engine) return NO;
  NSString *resources = [gAdblockDirectory stringByAppendingPathComponent:@(brick::kResourcesFile)];
  NSString *json = [NSString stringWithContentsOfFile:resources encoding:NSUTF8StringEncoding error:nil];
  if (json) ba_engine_use_resources_json(engine, json.UTF8String);
  [self installEngine:engine];
  BKWriteDisabledHosts();
  return YES;
}

+ (BOOL)rebuildWithLists:(NSArray<NSString *> *)lists
                 trusted:(NSIndexSet *)trusted
           resourcesJSON:(NSString *)resourcesJSON {
  if (!gAdblockDirectory || lists.count == 0) return NO;
  std::vector<const char *> texts;
  std::unique_ptr<bool[]> flags(new bool[lists.count]);
  for (NSUInteger i = 0; i < lists.count; i++) {
    texts.push_back(lists[i].UTF8String);
    flags[i] = [trusted containsIndex:i];
  }
  BAEngine *engine = ba_engine_from_lists(texts.data(), flags.get(), texts.size());
  if (!engine) return NO;

  NSString *path = [gAdblockDirectory stringByAppendingPathComponent:@(brick::kEngineFile)];
  if (!ba_engine_save(engine, path.UTF8String)) {
    ba_engine_free(engine);
    return NO;
  }
  if (resourcesJSON) {
    NSString *resources = [gAdblockDirectory stringByAppendingPathComponent:@(brick::kResourcesFile)];
    [resourcesJSON writeToFile:resources atomically:YES encoding:NSUTF8StringEncoding error:nil];
    ba_engine_use_resources_json(engine, resourcesJSON.UTF8String);
  }
  [self installEngine:engine];
  BKWriteDisabledHosts();
  return YES;
}

@end
