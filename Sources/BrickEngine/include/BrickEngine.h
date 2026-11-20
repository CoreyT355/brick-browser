// BrickEngine: the Objective-C boundary between the Swift shell and CEF.
// This header must stay pure Objective-C so Swift can import it.
#import <AppKit/AppKit.h>

NS_ASSUME_NONNULL_BEGIN

@class BKTab;

/// NSApplication subclass required by CEF (implements CefAppProtocol internally).
/// Must be the shared application: call `BKApplication.shared` before anything else.
@interface BKApplication : NSApplication
@end

@protocol BKTabDelegate <NSObject>
- (void)tab:(BKTab *)tab didChangeTitle:(NSString *)title;
- (void)tab:(BKTab *)tab didChangeURL:(NSString *)url;
- (void)tab:(BKTab *)tab didChangeLoading:(BOOL)loading canGoBack:(BOOL)canGoBack canGoForward:(BOOL)canGoForward;
- (void)tab:(BKTab *)tab didChangeFaviconURL:(NSString *)url;
/// window.open / target=_blank / cmd-click. Brick decides where it goes.
- (void)tab:(BKTab *)tab requestsNewTabWithURL:(NSString *)url foreground:(BOOL)foreground;
- (void)tabDidClose:(BKTab *)tab;
@optional
/// Main-frame navigation committed (reset per-page counters here).
- (void)tabDidStartNavigation:(BKTab *)tab;
/// A subresource was blocked by the content blocker. Main thread.
- (void)tab:(BKTab *)tab didBlockRequestToURL:(NSString *)url;
@end

/// Content blocking (Brave's adblock-rust over uBlock-syntax filter lists).
/// Network blocking runs in the browser process; cosmetic filtering and
/// scriptlets run in each renderer, which loads the engine from `directory`.
@interface BKAdblock : NSObject
/// Where engine.dat / resources.json / disabled-hosts.txt live. Set before +[BKEngine start…].
@property (class, nonatomic, copy, nullable) NSString *directory;
@property (class, nonatomic) BOOL enabled;
/// Sites (top-level hostnames) where blocking is off.
@property (class, nonatomic, copy) NSSet<NSString *> *disabledHosts;
/// Loads a previously built engine from `directory`. Fast; call at startup.
+ (BOOL)loadSavedEngine;
/// Compiles filter lists into a new engine, saves it to `directory` and swaps
/// it in. Slow (hundreds of ms): call off the main thread.
/// `trusted`: indexes of lists allowed to use privileged (trusted-*) scriptlets.
+ (BOOL)rebuildWithLists:(NSArray<NSString *> *)lists
                 trusted:(NSIndexSet *)trusted
           resourcesJSON:(nullable NSString *)resourcesJSON;
@end

@interface BKEngine : NSObject
/// Loads "Chromium Embedded Framework.framework" from Contents/Frameworks. Call first.
+ (BOOL)loadFramework;
/// Initializes CEF. Call after BKApplication.shared exists.
+ (BOOL)startWithCachePath:(NSString *)cachePath;
/// Runs the Chromium/AppKit message loop until +quitMessageLoop. Blocks.
+ (void)runMessageLoop;
+ (void)quitMessageLoop;
+ (void)shutdown;
/// Closes every live browser, then calls completion on the main thread.
+ (void)closeAllTabsWithCompletion:(void (^)(void))completion;
@end

/// One web page. The CEF browser is created lazily the first time the tab is
/// attached to a window, so restored/unloaded tabs cost nothing.
@interface BKTab : NSObject
- (instancetype)initWithURL:(NSString *)url delegate:(nullable id<BKTabDelegate>)delegate NS_DESIGNATED_INITIALIZER;
- (instancetype)init NS_UNAVAILABLE;

/// Container view. Add it to your view hierarchy, then call -activate.
@property (nonatomic, readonly) NSView *view;
@property (nonatomic, weak, nullable) id<BKTabDelegate> delegate;
@property (nonatomic, readonly) BOOL isLoaded;
@property (nonatomic, readonly, copy) NSString *initialURL;

/// Creates the browser if needed (view must be in a window) and marks it visible.
- (void)activate;
/// Hides the browser and lets Chromium throttle it.
- (void)deactivate;

- (void)loadURL:(NSString *)url;
- (void)goBack;
- (void)goForward;
- (void)reload;
- (void)stopLoading;
- (void)setZoomLevel:(double)level;
- (double)zoomLevel;
- (void)showDevTools;
/// `findNext` NO starts a new search (typing); YES steps to the next/previous match.
- (void)find:(NSString *)text forward:(BOOL)forward findNext:(BOOL)findNext;
- (void)stopFinding;
/// Asynchronously destroys the browser; delegate gets -tabDidClose:.
- (void)close;
@end

NS_ASSUME_NONNULL_END
