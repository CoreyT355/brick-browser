// Chrome-style runtime spike (docs/chrome-style-feasibility.md). Only reached when BRICK_CHROME_SPIKE is set
// (Sources/Brick/main.swift); nothing here runs in a normal launch.
//
// Opens two CEF Views windows hosting Chrome-style CefBrowserViews and logs "[ext-spike] ..." lines:
//   window A: a normal CEF window; a 250 pt AppKit "sidebar" view is added inside it as a sibling.
//   window B: a frameless CEF window attached as a child window of a plain AppKit host window that has the
//             sidebar, i.e. Brick's chrome in AppKit with the page area supplied by a Chrome-style window.
// Then it probes the page (content-script marker), triggers a popup, a download and a permission prompt to
// see which handlers fire, opens chrome://extensions and the test extension's popup page, and logs "done".

#import <AppKit/AppKit.h>

#include <atomic>
#include <map>
#include <string>

#include "include/cef_app.h"
#include "include/cef_client.h"
#include "include/cef_devtools_message_observer.h"
#include "include/cef_parser.h"
#include "include/views/cef_browser_view.h"
#include "include/views/cef_window.h"

#import "BrickEngine.h"

static NSString *SpikeStr(const CefString &s) { return [NSString stringWithUTF8String:s.ToString().c_str()] ?: @""; }

static void SpikeAfter(double seconds, dispatch_block_t block) {
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(seconds * NSEC_PER_SEC)), dispatch_get_main_queue(), block);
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
  ReturnValue OnBeforeResourceLoad(CefRefPtr<CefBrowser>, CefRefPtr<CefFrame>, CefRefPtr<CefRequest> request,
                                   CefRefPtr<CefCallback>) override {
    Fired(request_, "request OnBeforeResourceLoad", request->GetURL().ToString());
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

class SpikeBrowserViewDelegate : public CefBrowserViewDelegate {
 public:
  SpikeBrowserViewDelegate(const char *name, CefRefPtr<SpikeClient> client, bool runScript)
      : name_(name), client_(client), runScript_(runScript) {}
  cef_runtime_style_t GetBrowserRuntimeStyle() override { return CEF_RUNTIME_STYLE_CHROME; }
  ChromeToolbarType GetChromeToolbarType(CefRefPtr<CefBrowserView>) override { return SpikeToolbar(); }
  void OnBrowserCreated(CefRefPtr<CefBrowserView>, CefRefPtr<CefBrowser> browser) override;
 private:
  const char *name_;
  CefRefPtr<SpikeClient> client_;
  bool runScript_;
  CefRefPtr<CefRegistration> observer_;
  IMPLEMENT_REFCOUNTING(SpikeBrowserViewDelegate);
};

/// The test sequence, run in window A's browser only.
static void SpikeRunScript(CefRefPtr<CefBrowser> browser, CefRefPtr<SpikeClient> client) {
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
  SpikeAfter(10, ^{ browser->GetMainFrame()->LoadURL("chrome://extensions"); });
  SpikeAfter(14, ^{
    SpikeEval(browser, client, @"chrome-extensions",
              "JSON.stringify({href: location.href, title: document.title, manager: !!document.querySelector('extensions-manager')})");
  });
  SpikeAfter(15, ^{
    const char *ext = getenv("BRICK_EXT_ID");
    std::string url = std::string("chrome-extension://") + (ext && *ext ? ext : "ojjmiagkpopfcdaoiifomkddlngbmnbk") + "/popup.html";
    browser->GetMainFrame()->LoadURL(url);
  });
  SpikeAfter(19, ^{
    SpikeEval(browser, client, @"extension-popup", "JSON.stringify({href: location.href, title: document.title})");
  });
  SpikeAfter(21, ^{
    client->ReportSilent();
    NSLog(@"[ext-spike] done");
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
  if (runScript_) SpikeRunScript(browser, client_);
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

class SpikeWindowDelegate : public CefWindowDelegate {
 public:
  SpikeWindowDelegate(const char *name, CefRefPtr<CefBrowserView> view, bool frameless, CefRect bounds)
      : name_(name), view_(view), frameless_(frameless), bounds_(bounds) {}
  cef_runtime_style_t GetWindowRuntimeStyle() override { return CEF_RUNTIME_STYLE_CHROME; }
  bool IsFrameless(CefRefPtr<CefWindow>) override { return frameless_; }
  CefRect GetInitialBounds(CefRefPtr<CefWindow>) override { return bounds_; }
  bool CanClose(CefRefPtr<CefWindow>) override { return true; }
  void OnWindowCreated(CefRefPtr<CefWindow> window) override {
    window->AddChildView(view_);
    window->Show();
    CefRefPtr<CefWindow> keep = window;
    const char *name = name_;
    bool frameless = frameless_;
    SpikeAfter(1.5, ^{ frameless ? SpikeAttachToHost(keep, name) : SpikeSidebarInside(keep, name); });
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
    // Try to make room for the sidebar by moving CEF's own view right.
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
  static void SpikeAttachToHost(CefRefPtr<CefWindow> window, const char *name) {
    NSView *handle = (__bridge NSView *)window->GetWindowHandle();
    NSWindow *child = [handle isKindOfClass:NSView.class] ? handle.window : nil;
    if (!child) { NSLog(@"[ext-spike] %s child-window failed: no NSWindow", name); return; }
    gHostWindow = [[NSWindow alloc] initWithContentRect:NSMakeRect(160, 120, 1000, 640)
                                              styleMask:NSWindowStyleMaskTitled | NSWindowStyleMaskResizable | NSWindowStyleMaskClosable
                                                backing:NSBackingStoreBuffered defer:NO];
    gHostWindow.title = @"Brick spike host";
    gHostWindow.releasedWhenClosed = NO;
    [gHostWindow.contentView addSubview:SpikeSidebar(gHostWindow.contentView.bounds.size.height)];
    [gHostWindow makeKeyAndOrderFront:nil];
    void (^place)(void) = ^{
      NSRect content = [gHostWindow contentRectForFrameRect:gHostWindow.frame];
      [child setFrame:NSMakeRect(NSMinX(content) + 250, NSMinY(content), NSWidth(content) - 250, NSHeight(content)) display:YES];
    };
    [gHostWindow addChildWindow:child ordered:NSWindowAbove];
    place();
    [NSNotificationCenter.defaultCenter addObserverForName:NSWindowDidResizeNotification object:gHostWindow queue:nil
                                                usingBlock:^(NSNotification *) { place(); }];
    [NSNotificationCenter.defaultCenter addObserverForName:NSWindowDidMoveNotification object:gHostWindow queue:nil
                                                usingBlock:^(NSNotification *) { place(); }];
    NSLog(@"[ext-spike] %s child-window before: host=%@ child=%@ parent-ok=%d", name, Frame(gHostWindow.frame),
          Frame(child.frame), child.parentWindow == gHostWindow);
    NSRect f = gHostWindow.frame;
    f.size.width += 100;
    f.origin.x += 40;
    [gHostWindow setFrame:f display:YES];
    SpikeAfter(1, ^{
      NSRect content = [gHostWindow contentRectForFrameRect:gHostWindow.frame];
      BOOL aligned = fabs(NSMinX(child.frame) - (NSMinX(content) + 250)) < 1 && fabs(NSWidth(child.frame) - (NSWidth(content) - 250)) < 1;
      NSLog(@"[ext-spike] %s child-window after resize+move: host=%@ child=%@ parent-ok=%d aligned=%d", name,
            Frame(gHostWindow.frame), Frame(child.frame), child.parentWindow == gHostWindow, aligned);
    });
  }

  const char *name_;
  CefRefPtr<CefBrowserView> view_;
  bool frameless_;
  CefRect bounds_;
  IMPLEMENT_REFCOUNTING(SpikeWindowDelegate);
};

static CefRefPtr<CefWindow> SpikeMakeWindow(const char *name, NSString *url, bool frameless, bool runScript, CefRect bounds) {
  CefRefPtr<SpikeClient> client = new SpikeClient(name);
  CefBrowserSettings settings;
  CefRefPtr<CefBrowserView> view = CefBrowserView::CreateBrowserView(
      client, url.UTF8String, settings, nullptr, nullptr, new SpikeBrowserViewDelegate(name, client, runScript));
  if (!view) { NSLog(@"[ext-spike] %s CreateBrowserView failed", name); return nullptr; }
  CefRefPtr<CefWindow> window = CefWindow::CreateTopLevelWindow(new SpikeWindowDelegate(name, view, frameless, bounds));
  if (!window) NSLog(@"[ext-spike] %s CreateTopLevelWindow failed", name);
  return window;
}

static CefRefPtr<CefWindow> gSpikeA, gSpikeB;

void BKRunChromeSpike(NSString *startURL) {
  NSString *url = startURL.length ? startURL : @"https://example.com/";
  NSLog(@"[ext-spike] chrome-style spike starting: url=%@ toolbar=%s", url,
        SpikeToolbar() == CEF_CTT_NORMAL ? "normal" : "none");
  dispatch_async(dispatch_get_main_queue(), ^{
    gSpikeA = SpikeMakeWindow("A", url, false, true, CefRect(60, 60, 1000, 640));
    gSpikeB = SpikeMakeWindow("B", url, true, false, CefRect(200, 200, 750, 640));
  });
}
