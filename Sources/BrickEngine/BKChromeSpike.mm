// Chrome-style runtime spike (docs/chrome-style-feasibility.md). Only reached when BRICK_CHROME_SPIKE is set
// (Sources/Brick/main.swift); nothing here runs in a normal launch.
//
// Opens Chrome-style CEF Views windows and logs "[ext-spike] ..." lines:
//   window A: a normal CEF window; a 250 pt AppKit "sidebar" view is added inside it as a sibling.
//   window B: a frameless CEF window attached as a child window of a plain AppKit host window that has the
//             sidebar, i.e. Brick's chrome in AppKit with the page area supplied by a Chrome-style window.
//   window C: like A, but on its own CefRequestContext (a non-global profile).
// BRICK_CHROME_TRIAL=webstore opens only window B on the Chrome Web Store, for a manual install attempt.
// Follow-up questions (handoffs/45): service worker, real extensions, ad blocker, profiles, focus,
// full screen, rounded corners, memory.

#import <AppKit/AppKit.h>

#include <atomic>
#include <map>
#include <string>

#include "include/cef_app.h"
#include "include/cef_client.h"
#include "include/cef_devtools_message_observer.h"
#include "include/cef_parser.h"
#include "include/cef_request_context.h"
#include "include/views/cef_browser_view.h"
#include "include/views/cef_window.h"

#import "BrickEngine.h"

static NSString *SpikeStr(const CefString &s) { return [NSString stringWithUTF8String:s.ToString().c_str()] ?: @""; }

static void SpikeAfter(double seconds, dispatch_block_t block) {
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(seconds * NSEC_PER_SEC)), dispatch_get_main_queue(), block);
}

static bool SpikeTrialIs(const char *name) {
  const char *t = getenv("BRICK_CHROME_TRIAL");
  return t && strcmp(t, name) == 0;
}

static NSString *SpikeType(cef_resource_type_t type) {
  switch (type) {
    case RT_SCRIPT: return @"script";
    case RT_IMAGE: return @"image";
    case RT_SUB_FRAME: return @"sub_frame";
    case RT_MAIN_FRAME: return @"main_frame";
    default: return @"other";
  }
}

/// Wires the handler types Brick relies on and logs the first time each fires.
class SpikeClient : public CefClient,
                    public CefRequestHandler,
                    public CefResourceRequestHandler,
                    public CefLifeSpanHandler,
                    public CefDownloadHandler,
                    public CefPermissionHandler,
                    public CefDevToolsMessageObserver {
 public:
  explicit SpikeClient(const char *name) : name_(name) {}

  CefRefPtr<CefRequestHandler> GetRequestHandler() override { return this; }
  CefRefPtr<CefLifeSpanHandler> GetLifeSpanHandler() override { return this; }
  CefRefPtr<CefDownloadHandler> GetDownloadHandler() override { return this; }
  CefRefPtr<CefPermissionHandler> GetPermissionHandler() override { return this; }

  CefRefPtr<CefResourceRequestHandler> GetResourceRequestHandler(CefRefPtr<CefBrowser>, CefRefPtr<CefFrame>,
                                                                 CefRefPtr<CefRequest>, bool, bool,
                                                                 const CefString &, bool &) override {
    return this;
  }
  ReturnValue OnBeforeResourceLoad(CefRefPtr<CefBrowser> browser, CefRefPtr<CefFrame>, CefRefPtr<CefRequest> request,
                                   CefRefPtr<CefCallback>) override {
    std::string url = request->GetURL().ToString();
    Fired(request_, "request OnBeforeResourceLoad", url);
    std::string first = request->GetFirstPartyForCookies().ToString();
    if (first.empty() && browser && browser->GetMainFrame()) first = browser->GetMainFrame()->GetURL().ToString();
    if (BKSpikeShouldBlock([NSString stringWithUTF8String:url.c_str()], [NSString stringWithUTF8String:first.c_str()],
                           SpikeType(request->GetResourceType()))) {
      NSLog(@"[ext-spike] %s adblock blocked %s", name_, url.c_str());
      return RV_CANCEL;
    }
    return RV_CONTINUE;
  }
  bool OnBeforePopup(CefRefPtr<CefBrowser>, CefRefPtr<CefFrame>, int, const CefString &target_url,
                     const CefString &, WindowOpenDisposition, bool user_gesture, const CefPopupFeatures &,
                     CefWindowInfo &, CefRefPtr<CefClient> &, CefBrowserSettings &,
                     CefRefPtr<CefDictionaryValue> &, bool *) override {
    Fired(popup_, "lifespan OnBeforePopup", target_url.ToString() + (user_gesture ? " (gesture)" : ""));
    return true;  // cancel: the spike only needs to know the hook fires
  }
  bool CanDownload(CefRefPtr<CefBrowser>, const CefString &url, const CefString &) override {
    Fired(download_, "download CanDownload", url.ToString().substr(0, 60));
    return false;  // never write anything to disk
  }
  bool OnBeforeDownload(CefRefPtr<CefBrowser>, CefRefPtr<CefDownloadItem>, const CefString &,
                        CefRefPtr<CefBeforeDownloadCallback>) override {
    return false;
  }
  bool OnShowPermissionPrompt(CefRefPtr<CefBrowser>, uint64_t, const CefString &origin, uint32_t,
                              CefRefPtr<CefPermissionPromptCallback> callback) override {
    Fired(permission_, "permission OnShowPermissionPrompt", origin.ToString());
    callback->Continue(CEF_PERMISSION_RESULT_DENY);
    return true;
  }

  // DevTools results: id -> what the call was for.
  void Expect(int id, NSString *label) { labels_[id] = label; }
  void OnDevToolsMethodResult(CefRefPtr<CefBrowser>, int message_id, bool success, const void *result,
                              size_t result_size) override {
    NSString *label = labels_.count(message_id) ? labels_[message_id] : @"devtools";
    NSString *value = @"(none)";
    if (result && result_size) {
      CefRefPtr<CefValue> v = CefParseJSON(result, result_size, JSON_PARSER_RFC);
      if (v && v->GetType() == VTYPE_DICTIONARY) {
        CefRefPtr<CefDictionaryValue> r = v->GetDictionary()->GetDictionary("result");
        if (r && r->HasKey("value")) value = SpikeStr(r->GetString("value"));
      }
    }
    NSLog(@"[ext-spike] %s %@ ok=%d value=%@", name_, label, success, value);
  }

  /// One line for the hooks that never fired.
  void ReportSilent() {
    NSMutableArray *silent = [NSMutableArray array];
    if (!request_) [silent addObject:@"request"];
    if (!popup_) [silent addObject:@"popup"];
    if (!download_) [silent addObject:@"download"];
    if (!permission_) [silent addObject:@"permission"];
    NSLog(@"[ext-spike] %s chrome-style handlers silent: %@", name_,
          silent.count ? [silent componentsJoinedByString:@", "] : @"(none)");
  }

 private:
  void Fired(std::atomic<bool> &flag, const char *hook, const std::string &detail) {
    if (flag.exchange(true)) return;
    NSLog(@"[ext-spike] %s chrome-style handlers fired: %s (%s)", name_, hook, detail.c_str());
  }
  const char *name_;
  std::atomic<bool> request_{false}, popup_{false}, download_{false}, permission_{false};
  std::map<int, NSString *> labels_;
  IMPLEMENT_REFCOUNTING(SpikeClient);
};

static int gSpikeMessageId = 1000;

static void SpikeEval(CefRefPtr<CefBrowser> browser, CefRefPtr<SpikeClient> client, NSString *label,
                      const char *expression, bool gesture = false) {
  if (!browser) { NSLog(@"[ext-spike] eval failed: no browser for %@", label); return; }
  CefRefPtr<CefDictionaryValue> params = CefDictionaryValue::Create();
  params->SetString("expression", expression);
  params->SetBool("returnByValue", true);
  if (gesture) params->SetBool("userGesture", true);
  int id = ++gSpikeMessageId;
  client->Expect(id, label);
  browser->GetHost()->ExecuteDevToolsMethod(id, "Runtime.evaluate", params);
}

static cef_chrome_toolbar_type_t SpikeToolbar() {
  const char *t = getenv("BRICK_CHROME_TOOLBAR");
  return (t && strcmp(t, "normal") == 0) ? CEF_CTT_NORMAL : CEF_CTT_NONE;
}

/// Real extensions the user supplied (BRICK_SPIKE_EXTENSIONS, comma-separated unpacked folders).
static void SpikeLogRealExtensions() {
  const char *list = getenv("BRICK_SPIKE_EXTENSIONS");
  if (!list || !*list) {
    NSLog(@"[ext-spike] real extensions: not tested: no real extension provided");
    return;
  }
  for (NSString *path in [[NSString stringWithUTF8String:list] componentsSeparatedByString:@","]) {
    NSData *data = [NSData dataWithContentsOfFile:[path stringByAppendingPathComponent:@"manifest.json"]];
    NSDictionary *m = data ? [NSJSONSerialization JSONObjectWithData:data options:0 error:nil] : nil;
    NSLog(@"[ext-spike] real extension %@: name=%@ version=%@ manifest_version=%@", path.lastPathComponent,
          m[@"name"] ?: @"(unreadable)", m[@"version"] ?: @"?", m[@"manifest_version"] ?: @"?");
  }
}

static NSString *SpikeRSS() {
  // Sum resident memory of this process and its descendants (the helpers).
  NSPipe *pipe = [NSPipe pipe];
  NSTask *task = [[NSTask alloc] init];
  task.executableURL = [NSURL fileURLWithPath:@"/bin/ps"];
  task.arguments = @[@"-axo", @"pid=,ppid=,rss="];
  task.standardOutput = pipe;
  NSError *error = nil;
  if (![task launchAndReturnError:&error]) return @"ps failed";
  NSData *out = [pipe.fileHandleForReading readDataToEndOfFile];
  [task waitUntilExit];
  NSString *text = [[NSString alloc] initWithData:out encoding:NSUTF8StringEncoding] ?: @"";
  std::map<int, int> parent;
  std::map<int, long> rss;
  for (NSString *line in [text componentsSeparatedByString:@"\n"]) {
    int pid = 0, ppid = 0; long kb = 0;
    if (sscanf(line.UTF8String, "%d %d %ld", &pid, &ppid, &kb) == 3) { parent[pid] = ppid; rss[pid] = kb; }
  }
  int me = getpid();
  long total = 0; int count = 0;
  for (auto &e : parent) {
    int pid = e.first;
    for (int hop = 0, p = pid; hop < 6 && p > 1; hop++, p = parent.count(p) ? parent[p] : 0) {
      if (p == me) { total += rss[pid]; count++; break; }
    }
  }
  return [NSString stringWithFormat:@"processes=%d rss=%.0f MB", count, total / 1024.0];
}

class SpikeBrowserViewDelegate : public CefBrowserViewDelegate {
 public:
  SpikeBrowserViewDelegate(const char *name, CefRefPtr<SpikeClient> client, void (*script)(CefRefPtr<CefBrowser>, CefRefPtr<SpikeClient>))
      : name_(name), client_(client), script_(script) {}
  cef_runtime_style_t GetBrowserRuntimeStyle() override { return CEF_RUNTIME_STYLE_CHROME; }
  ChromeToolbarType GetChromeToolbarType(CefRefPtr<CefBrowserView>) override { return SpikeToolbar(); }
  void OnBrowserCreated(CefRefPtr<CefBrowserView> browserView, CefRefPtr<CefBrowser> browser) override;
 private:
  const char *name_;
  CefRefPtr<SpikeClient> client_;
  void (*script_)(CefRefPtr<CefBrowser>, CefRefPtr<SpikeClient>);
  CefRefPtr<CefRegistration> observer_;
  IMPLEMENT_REFCOUNTING(SpikeBrowserViewDelegate);
};

/// Window A's test sequence.
static void SpikeRunScriptA(CefRefPtr<CefBrowser> browser, CefRefPtr<SpikeClient> client) {
  SpikeLogRealExtensions();
  SpikeAfter(6, ^{
    SpikeEval(browser, client, @"probe",
              "JSON.stringify({href: location.href, title: document.title, ext: document.documentElement.dataset.brickExt || null})");
  });
  SpikeAfter(7, ^{
    SpikeEval(browser, client, @"trigger-popup", "String(!!window.open('https://example.org/'))", true);
    SpikeEval(browser, client, @"trigger-download",
              "(() => { const a = document.createElement('a'); a.href = 'data:text/plain,brick'; a.download = 'x.txt'; "
              "document.body.appendChild(a); a.click(); return 'clicked'; })()", true);
    SpikeEval(browser, client, @"trigger-permission",
              "(() => { navigator.geolocation.getCurrentPosition(() => {}, () => {}); return 'asked'; })()", true);
  });
  SpikeAfter(8.5, ^{
    SpikeEval(browser, client, @"adblock-trigger",
              "(() => { const s = document.createElement('script'); s.src = 'https://example.com/blocked.js'; "
              "document.head.appendChild(s); return 'script tag added'; })()");
  });
  SpikeAfter(12, ^{ NSLog(@"[ext-spike] A memory %@", SpikeRSS()); });
  SpikeAfter(13, ^{ browser->GetMainFrame()->LoadURL("chrome://extensions"); });
  SpikeAfter(17, ^{
    SpikeEval(browser, client, @"chrome-extensions",
              "(() => { try { const m = document.querySelector('extensions-manager');"
              "const l = m.shadowRoot.querySelector('extensions-item-list');"
              "const items = [...l.shadowRoot.querySelectorAll('extensions-item')].map(i => ({name: i.data.name, id: i.data.id, state: i.data.state, errors: (i.data.runtimeErrors || []).length + (i.data.manifestErrors || []).length, views: (i.data.views || []).map(v => v.type)}));"
              "return JSON.stringify({href: location.href, title: document.title, manager: true, items}); }"
              "catch (e) { return JSON.stringify({href: location.href, title: document.title, manager: !!document.querySelector('extensions-manager'), error: String(e)}); } })()");
  });
  SpikeAfter(18, ^{
    const char *ext = getenv("BRICK_EXT_ID");
    std::string url = std::string("chrome-extension://") + (ext && *ext ? ext : "ojjmiagkpopfcdaoiifomkddlngbmnbk") + "/popup.html";
    browser->GetMainFrame()->LoadURL(url);
  });
  SpikeAfter(22, ^{
    SpikeEval(browser, client, @"extension-popup", "JSON.stringify({href: location.href, title: document.title})");
  });
  SpikeAfter(26, ^{
    client->ReportSilent();
    NSLog(@"[ext-spike] done");
  });
}

/// Window C (its own request context): does the extension run in a non-global profile?
static void SpikeRunScriptC(CefRefPtr<CefBrowser> browser, CefRefPtr<SpikeClient> client) {
  SpikeAfter(6, ^{
    SpikeEval(browser, client, @"profile-probe",
              "JSON.stringify({href: location.href, ext: document.documentElement.dataset.brickExt || null})");
  });
}

void SpikeBrowserViewDelegate::OnBrowserCreated(CefRefPtr<CefBrowserView> browserView, CefRefPtr<CefBrowser> browser) {
  NSLog(@"[ext-spike] %s chrome-style runtime style = %d (0 default, 1 chrome, 2 alloy)", name_,
        (int)browser->GetHost()->GetRuntimeStyle());
  const char *name = name_;
  CefRefPtr<CefBrowserView> keepView = browserView;
  SpikeAfter(3, ^{
    CefRefPtr<CefView> toolbar = keepView->GetChromeToolbar();
    CefRect b = toolbar ? toolbar->GetBounds() : CefRect();
    NSLog(@"[ext-spike] %s chrome toolbar present=%d bounds=%d,%d %dx%d", name, toolbar != nullptr, b.x, b.y, b.width, b.height);
  });
  observer_ = browser->GetHost()->AddDevToolsMessageObserver(client_);
  if (script_) script_(browser, client_);
}

static NSView *SpikeSidebar(CGFloat height) {
  NSView *v = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, 250, height)];
  v.wantsLayer = YES;
  v.layer.backgroundColor = NSColor.systemPurpleColor.CGColor;
  v.autoresizingMask = NSViewHeightSizable | NSViewMaxXMargin;
  return v;
}

static NSWindow *gHostWindow;  // window B's AppKit host (Brick-style chrome)
static NSView *gSidebarA;
static id gKeyMonitor;

static NSString *SpikeWinName(NSWindow *w) { return w ? NSStringFromClass(w.class) : @"(none)"; }

static BOOL SpikeAligned(NSWindow *host, NSWindow *child) {
  NSRect content = [host contentRectForFrameRect:host.frame];
  return fabs(NSMinX(child.frame) - (NSMinX(content) + 250)) < 1 && fabs(NSWidth(child.frame) - (NSWidth(content) - 250)) < 1;
}

class SpikeWindowDelegate : public CefWindowDelegate {
 public:
  SpikeWindowDelegate(const char *name, CefRefPtr<CefBrowserView> view, bool frameless, CefRect bounds, bool exerciseHost)
      : name_(name), view_(view), frameless_(frameless), bounds_(bounds), exerciseHost_(exerciseHost) {}
  cef_runtime_style_t GetWindowRuntimeStyle() override { return CEF_RUNTIME_STYLE_CHROME; }
  bool IsFrameless(CefRefPtr<CefWindow>) override { return frameless_; }
  CefRect GetInitialBounds(CefRefPtr<CefWindow>) override { return bounds_; }
  bool CanClose(CefRefPtr<CefWindow>) override { return true; }
  void OnWindowCreated(CefRefPtr<CefWindow> window) override {
    window->AddChildView(view_);
    window->Show();
    CefRefPtr<CefWindow> keep = window;
    CefRefPtr<CefBrowserView> keepView = view_;
    const char *name = name_;
    bool frameless = frameless_, exercise = exerciseHost_;
    SpikeAfter(1.5, ^{
      if (frameless) SpikeAttachToHost(keep, keepView, name, exercise);
      else if (exercise) SpikeSidebarInside(keep, name);
    });
  }

 private:
  static NSString *Frame(NSRect r) { return NSStringFromRect(r); }

  /// Window A: a sibling AppKit view inside the CEF window. Does it stay, and does CEF re-lay out over it?
  static void SpikeSidebarInside(CefRefPtr<CefWindow> window, const char *name) {
    NSView *handle = (__bridge NSView *)window->GetWindowHandle();
    NSWindow *ns = [handle isKindOfClass:NSView.class] ? handle.window : nil;
    NSLog(@"[ext-spike] %s window handle class=%@ window=%@ contentView=%@", name,
          NSStringFromClass([handle class]), ns ? NSStringFromClass(ns.class) : @"(none)",
          ns ? NSStringFromClass(ns.contentView.class) : @"(none)");
    if (!ns) { NSLog(@"[ext-spike] %s sidebar-inside failed: no NSWindow", name); return; }
    NSView *content = ns.contentView;
    gSidebarA = SpikeSidebar(content.bounds.size.height);
    [content addSubview:gSidebarA positioned:NSWindowAbove relativeTo:nil];
    NSView *cefRoot = handle;
    NSRect shifted = cefRoot.frame;
    shifted.origin.x = 250;
    shifted.size.width = content.bounds.size.width - 250;
    cefRoot.frame = shifted;
    NSLog(@"[ext-spike] %s sidebar-inside before: sidebar=%@ cef=%@ attached=%d", name, Frame(gSidebarA.frame),
          Frame(cefRoot.frame), gSidebarA.superview != nil);
    NSRect f = ns.frame;
    f.size.width += 100;
    [ns setFrame:f display:YES];
    SpikeAfter(1, ^{
      NSLog(@"[ext-spike] %s sidebar-inside after resize +100: sidebar=%@ cef=%@ attached=%d", name,
            Frame(gSidebarA.frame), Frame(cefRoot.frame), gSidebarA.superview != nil);
    });
  }

  /// Window B: the frameless CEF window as a child of an AppKit host window that owns the sidebar.
  static void SpikeAttachToHost(CefRefPtr<CefWindow> window, CefRefPtr<CefBrowserView> view, const char *name, bool exercise) {
    NSView *handle = (__bridge NSView *)window->GetWindowHandle();
    NSWindow *child = [handle isKindOfClass:NSView.class] ? handle.window : nil;
    if (!child) { NSLog(@"[ext-spike] %s child-window failed: no NSWindow", name); return; }
    gHostWindow = [[NSWindow alloc] initWithContentRect:NSMakeRect(160, 120, 1000, 640)
                                              styleMask:NSWindowStyleMaskTitled | NSWindowStyleMaskResizable | NSWindowStyleMaskClosable
                                                backing:NSBackingStoreBuffered defer:NO];
    gHostWindow.title = @"Brick spike host";
    gHostWindow.releasedWhenClosed = NO;
    gHostWindow.collectionBehavior |= NSWindowCollectionBehaviorFullScreenPrimary;
    [gHostWindow.contentView addSubview:SpikeSidebar(gHostWindow.contentView.bounds.size.height)];
    [gHostWindow makeKeyAndOrderFront:nil];
    void (^place)(void) = ^{
      NSRect content = [gHostWindow contentRectForFrameRect:gHostWindow.frame];
      [child setFrame:NSMakeRect(NSMinX(content) + 250, NSMinY(content), NSWidth(content) - 250, NSHeight(content)) display:YES];
    };
    [gHostWindow addChildWindow:child ordered:NSWindowAbove];
    place();
    for (NSNotificationName n : @[NSWindowDidResizeNotification, NSWindowDidMoveNotification,
                                  NSWindowDidEnterFullScreenNotification, NSWindowDidExitFullScreenNotification])
      [NSNotificationCenter.defaultCenter addObserverForName:n object:gHostWindow queue:nil usingBlock:^(NSNotification *) { place(); }];
    NSLog(@"[ext-spike] %s child-window before: host=%@ child=%@ parent-ok=%d", name, Frame(gHostWindow.frame),
          Frame(child.frame), child.parentWindow == gHostWindow);
    if (!exercise) return;  // webstore trial: just show the window for the user

    NSRect f = gHostWindow.frame;
    f.size.width += 100;
    f.origin.x += 40;
    [gHostWindow setFrame:f display:YES];
    SpikeAfter(1, ^{
      NSLog(@"[ext-spike] %s child-window after resize+move: host=%@ child=%@ parent-ok=%d aligned=%d", name,
            Frame(gHostWindow.frame), Frame(child.frame), child.parentWindow == gHostWindow, SpikeAligned(gHostWindow, child));
    });

    // Rounded corners: set a radius on the child's content view layer, navigate, check it survived.
    child.contentView.wantsLayer = YES;
    child.contentView.layer.cornerRadius = 10;
    child.contentView.layer.masksToBounds = YES;
    NSLog(@"[ext-spike] %s cornerRadius set=%.1f", name, child.contentView.layer.cornerRadius);
    SpikeAfter(2.5, ^{
      CefRefPtr<CefBrowser> b = view->GetBrowser();
      if (b) b->GetMainFrame()->LoadURL("https://example.org/");
    });
    SpikeAfter(6, ^{
      NSLog(@"[ext-spike] %s cornerRadius after navigation=%.1f masks=%d layer=%@", name,
            child.contentView.layer.cornerRadius, child.contentView.layer.masksToBounds,
            NSStringFromClass(child.contentView.layer.class));
    });

    // Keyboard focus: which window is key/main, and where does a synthesized Cmd+L land?
    gKeyMonitor = [NSEvent addLocalMonitorForEventsMatchingMask:NSEventMaskKeyDown handler:^NSEvent *(NSEvent *e) {
      NSLog(@"[ext-spike] B keyDown seen: keyCode=%d window=%@ keyWindow=%@", e.keyCode, SpikeWinName(e.window), SpikeWinName(NSApp.keyWindow));
      return e;
    }];
    SpikeAfter(7, ^{
      [gHostWindow makeKeyAndOrderFront:nil];
      NSLog(@"[ext-spike] B focus host key: keyWindow=%@ mainWindow=%@ hostIsMain=%d", SpikeWinName(NSApp.keyWindow),
            SpikeWinName(NSApp.mainWindow), gHostWindow.isMainWindow);
      [child makeKeyAndOrderFront:nil];
      NSLog(@"[ext-spike] B focus child key: keyWindow=%@ mainWindow=%@ hostIsMain=%d childIsKey=%d", SpikeWinName(NSApp.keyWindow),
            SpikeWinName(NSApp.mainWindow), gHostWindow.isMainWindow, child.isKeyWindow);
      NSEvent *cmdL = [NSEvent keyEventWithType:NSEventTypeKeyDown location:NSZeroPoint
                                  modifierFlags:NSEventModifierFlagCommand timestamp:0 windowNumber:child.windowNumber
                                        context:nil characters:@"l" charactersIgnoringModifiers:@"l" isARepeat:NO keyCode:37];
      NSLog(@"[ext-spike] B focus synthesizing Cmd+L to child via -[NSApp sendEvent:] (not a real HID event)");
      [NSApp sendEvent:cmdL];
    });

    // Full screen and Spaces: does the child stay parented and aligned?
    SpikeAfter(10, ^{
      NSLog(@"[ext-spike] B fullscreen collectionBehavior host=0x%lx child=0x%lx", (unsigned long)gHostWindow.collectionBehavior,
            (unsigned long)child.collectionBehavior);
      [gHostWindow toggleFullScreen:nil];
    });
    SpikeAfter(14, ^{
      NSLog(@"[ext-spike] B fullscreen entered=%d host=%@ child=%@ parent-ok=%d childVisible=%d aligned=%d",
            (gHostWindow.styleMask & NSWindowStyleMaskFullScreen) != 0, Frame(gHostWindow.frame), Frame(child.frame),
            child.parentWindow == gHostWindow, child.isVisible, SpikeAligned(gHostWindow, child));
      [gHostWindow toggleFullScreen:nil];
    });
    SpikeAfter(18, ^{
      NSLog(@"[ext-spike] B fullscreen exited=%d host=%@ child=%@ parent-ok=%d childVisible=%d aligned=%d",
            (gHostWindow.styleMask & NSWindowStyleMaskFullScreen) == 0, Frame(gHostWindow.frame), Frame(child.frame),
            child.parentWindow == gHostWindow, child.isVisible, SpikeAligned(gHostWindow, child));
    });
  }

  const char *name_;
  CefRefPtr<CefBrowserView> view_;
  bool frameless_;
  CefRect bounds_;
  bool exerciseHost_;
  IMPLEMENT_REFCOUNTING(SpikeWindowDelegate);
};

static CefRefPtr<CefWindow> SpikeMakeWindow(const char *name, NSString *url, bool frameless, CefRect bounds, bool exercise,
                                            void (*script)(CefRefPtr<CefBrowser>, CefRefPtr<SpikeClient>),
                                            CefRefPtr<CefRequestContext> context = nullptr) {
  CefRefPtr<SpikeClient> client = new SpikeClient(name);
  CefBrowserSettings settings;
  CefRefPtr<CefBrowserView> view = CefBrowserView::CreateBrowserView(
      client, url.UTF8String, settings, nullptr, context, new SpikeBrowserViewDelegate(name, client, script));
  if (!view) { NSLog(@"[ext-spike] %s CreateBrowserView failed", name); return nullptr; }
  CefRefPtr<CefWindow> window = CefWindow::CreateTopLevelWindow(new SpikeWindowDelegate(name, view, frameless, bounds, exercise));
  if (!window) NSLog(@"[ext-spike] %s CreateTopLevelWindow failed", name);
  return window;
}

static CefRefPtr<CefWindow> gSpikeA, gSpikeB, gSpikeC;

void BKRunChromeSpike(NSString *startURL) {
  NSString *url = startURL.length ? startURL : @"https://example.com/";
  NSLog(@"[ext-spike] chrome-style spike starting: url=%@ toolbar=%s trial=%s", url,
        SpikeToolbar() == CEF_CTT_NORMAL ? "normal" : "none", getenv("BRICK_CHROME_TRIAL") ?: "all");
  if (SpikeTrialIs("webstore")) {
    dispatch_async(dispatch_get_main_queue(), ^{
      gSpikeB = SpikeMakeWindow("B", @"https://chromewebstore.google.com/", true, CefRect(200, 200, 750, 640), false, nullptr);
      NSLog(@"[ext-spike] webstore trial: try one install in the spike window, then close it");
    });
    return;
  }
  // Compile a one-line list into the engine (slow, so off the main thread) before any page loads. Wait until
  // CEF's message loop is running: the rebuild posts a task to CEF's UI thread.
  SpikeAfter(0.5, ^{ dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
    BOOL ok = [BKAdblock rebuildWithLists:@[@"||example.com/blocked.js^"] trusted:[NSIndexSet indexSet]];
    NSLog(@"[ext-spike] adblock list compiled ok=%d", ok);
    dispatch_async(dispatch_get_main_queue(), ^{
      gSpikeA = SpikeMakeWindow("A", url, false, CefRect(60, 60, 1000, 640), true, SpikeRunScriptA);
      gSpikeB = SpikeMakeWindow("B", url, true, CefRect(200, 200, 750, 640), true, nullptr);
      // Window C: a non-global request context on its own cache path. Try a few directory names under the root
      // cache path, because Chrome style may only accept some of them.
      const char *cache = getenv("BRICK_CHROME_CACHE");
      NSString *root = cache ? [NSString stringWithUTF8String:cache] : NSTemporaryDirectory();
      for (NSString *dirName in @[@"profile-C", @"Profile 2", @"Profiles/spike-c"]) {
        NSString *profilePath = [root stringByAppendingPathComponent:dirName];
        [NSFileManager.defaultManager createDirectoryAtPath:profilePath withIntermediateDirectories:YES attributes:nil error:nil];
        CefRequestContextSettings rcs;
        CefString(&rcs.cache_path) = profilePath.UTF8String;
        CefRefPtr<CefRequestContext> context = CefRequestContext::CreateContext(rcs, nullptr);
        NSLog(@"[ext-spike] C context for '%@': created=%d", dirName, context != nullptr);
        if (!context) continue;
        gSpikeC = SpikeMakeWindow("C", url, false, CefRect(300, 300, 700, 500), false, SpikeRunScriptC, context);
        if (gSpikeC) { NSLog(@"[ext-spike] C window created with profile dir '%@'", dirName); break; }
      }
    });
  }); });
}
