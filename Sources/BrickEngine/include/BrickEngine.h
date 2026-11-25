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
/// A user-initiated main-frame navigation is about to start (not a redirect). Return YES to cancel it,
/// e.g. because Brick opens the link in Peek instead. Called synchronously on the main thread.
- (BOOL)tab:(BKTab *)tab shouldPeekURL:(NSString *)url;
/// Unconsumed horizontal wheel delta from the page (positive = fingers right = back). Main thread.
- (void)tab:(BKTab *)tab didOverscrollHorizontally:(double)deltaX;
/// Media activity of one frame (HTML media elements only; Web Audio isn't seen). The delegate
/// aggregates frames per tab. Main thread.
- (void)tab:(BKTab *)tab didChangeAudible:(BOOL)audible playingVideo:(BOOL)playingVideo inFrame:(NSString *)frame;
/// The user typed into a text field or editable element of the page (or one of its frames), so it may hold unsaved
/// input. Sent at most once per page load and frame. Main thread.
- (void)tabDidReceiveTypedInput:(BKTab *)tab;
@end

/// Content blocking with uBlock Origin's filtering engines (GPLv3), run in
/// JavaScriptCore. Network blocking runs in the browser process; cosmetic
/// filtering and scriptlets run in each renderer, which is sent its state over IPC.
@interface BKAdblock : NSObject
/// Where compiled.dat lives. Set before +[BKEngine start…].
@property (class, nonatomic, copy, nullable) NSString *directory;
@property (class, nonatomic) BOOL enabled;
/// Sites (top-level hostnames) where blocking is off.
@property (class, nonatomic, copy) NSSet<NSString *> *disabledHosts;
/// Loads previously compiled lists from `directory` (a second or so: call off the main thread).
+ (BOOL)loadSavedEngine;
/// Compiles filter lists into a new engine, saves them to `directory` and swaps
/// it in. Slow (seconds): call off the main thread.
/// `trusted`: indexes of lists allowed to use privileged (trusted-*) scriptlets.
+ (BOOL)rebuildWithLists:(NSArray<NSString *> *)lists
                 trusted:(NSIndexSet *)trusted;
@end

/// Chrome style: posted (object: the host NSWindow) whenever a tab's page window is attached to or ordered in a
/// host window, so overlay windows can put themselves back on top.
FOUNDATION_EXPORT NSNotificationName const BKTabPageWindowDidAttachNotification;


@interface BKEngine : NSObject
/// Loads "Chromium Embedded Framework.framework" from Contents/Frameworks. Call first.
+ (BOOL)loadFramework;
/// Initializes CEF. Call after BKApplication.shared exists.
+ (BOOL)startWithCachePath:(NSString *)cachePath;
/// Chrome-style page windows (extensions) instead of embedded Alloy views. Set before +startWithCachePath:; fixed for the process.
@property (class, nonatomic) BOOL usesChromeStyle;
/// Chrome style: show Chrome's slim toolbar strip above pages (it carries extension buttons and the Extensions menu).
/// Applies to tabs created afterwards.
@property (class, nonatomic) BOOL showsExtensionsToolbar;
/// Chrome style: called on the main thread when Chrome itself tries to open a page in a window of its own (an
/// extension's chrome.tabs.create or chrome.windows.create, for example). Brick opens the URL as a tab instead and
/// closes Chrome's window. profilePath is the opening profile's cache path (empty for the default profile).
@property (class, nonatomic, copy, nullable) void (^chromeWindowURLHandler)(NSString *url, NSString *profilePath);
/// Runs the Chromium/AppKit message loop until +quitMessageLoop. Blocks.
+ (void)runMessageLoop;
+ (void)quitMessageLoop;
+ (void)shutdown;
/// Closes every live browser, then calls completion on the main thread.
+ (void)closeAllTabsWithCompletion:(void (^)(void))completion;
/// CEF's compile-time version string (CEF_VERSION), e.g. 158.0.3+g8c29be2+chromium-158.0.8127.18.
+ (NSString *)cefVersion;
/// Remembered permission choices ("Remember until I quit Brick"). Each dictionary has "key" (opaque storage key),
/// "profilePath", "origin", "phrase" (e.g. "use your camera") and "allow" (NSNumber BOOL).
+ (NSArray<NSDictionary<NSString *, id> *> *)rememberedPermissions;
/// Removes one remembered choice; unknown keys are ignored.
+ (void)forgetPermissionWithKey:(NSString *)key;
/// Removes every remembered choice.
+ (void)forgetAllPermissions;
@end

/// Per-site custom CSS and JavaScript ("boosts"), injected by each renderer when a page's JS context is created.
@interface BKBoosts : NSObject
/// A JSON array of enabled boosts: [{"site": "github.com", "css": "...", "js": "..."}]. Pushed to every
/// renderer; applies to pages loaded afterwards.
+ (void)setBoostsJSON:(NSString *)json;
@end

/// An isolated browsing profile: its own cookies, storage, cache and remembered permissions.
/// Backed by a CEF request context.
@interface BKProfile : NSObject
/// Today's behaviour: the global request context.
+ (BKProfile *)defaultProfile;
/// Persistent; data lives in <cache root>/Profile-<identifier> (Chrome only accepts direct children of the root). The same identifier returns the same
/// instance for the whole run.
+ (BKProfile *)profileWithIdentifier:(NSString *)identifier;
/// A new in-memory profile on every call; nothing reaches disk.
+ (BKProfile *)ephemeralProfile;
/// Writes every profile's cookie store (and the default's) to disk now. Completion runs on the main thread.
+ (void)flushAllStoresWithCompletion:(void (^)(void))completion;
/// Removes a persistent profile's folder. Ignored (and logged) while a live browser still uses it.
+ (void)deleteProfileDataWithIdentifier:(NSString *)identifier;

/// "default", the given identifier, or "ephemeral-<uuid>".
@property (nonatomic, readonly, copy) NSString *identifier;
@property (nonatomic, readonly) BOOL isEphemeral;
/// The profile's Chrome data folder (its Preferences, Extensions, ...): <cache root>/Default for the default profile,
/// <cache root>/Profile-<identifier> for a named one. Nil for ephemeral profiles.
@property (nonatomic, readonly, nullable) NSString *dataDirectory;

/// Chrome style: the current value of one of the profile's Chrome preferences (an NSNumber for booleans and numbers,
/// an NSString for strings), or nil when the profile has no such preference (always nil in the Classic engine). Main
/// thread. Used by the smoke tests to check, for example, that password saving stays off.
- (nullable id)preferenceValueForName:(NSString *)name;
/// Chrome style: sets one of the profile's Chrome preferences (NSNumber, booleans included, or NSString). NO when the
/// profile has no such preference or it can't be set. Brick switches its credential preferences straight back off.
- (BOOL)setPreferenceValue:(id)value forName:(NSString *)name;

/// Clears this profile's cookies, HTTP cache and certificate exceptions (CEF has no call for
/// localStorage / IndexedDB; deleting a persistent profile's folder removes those). Completion runs on the main thread.
- (void)clearAllDataWithCompletion:(void (^)(void))completion;

- (instancetype)init NS_UNAVAILABLE;
@end

/// One web page. The CEF browser is created lazily the first time the tab is
/// attached to a window, so restored/unloaded tabs cost nothing.
@interface BKTab : NSObject
- (instancetype)initWithURL:(NSString *)url profile:(BKProfile *)profile delegate:(nullable id<BKTabDelegate>)delegate NS_DESIGNATED_INITIALIZER;
/// In the default profile.
- (instancetype)initWithURL:(NSString *)url delegate:(nullable id<BKTabDelegate>)delegate;
- (instancetype)init NS_UNAVAILABLE;
@property (nonatomic, readonly) BKProfile *profile;

/// Container view. Add it to your view hierarchy, then call -activate.
@property (nonatomic, readonly) NSView *view;
@property (nonatomic, weak, nullable) id<BKTabDelegate> delegate;
@property (nonatomic, readonly) BOOL isLoaded;
@property (nonatomic, readonly, copy) NSString *initialURL;
/// Chrome style only: the frameless window that shows this tab's page (nil in Alloy style or before activation).
@property (nonatomic, readonly, nullable) NSWindow *pageWindow;
/// Chrome style: whether the window is some tab's page window.
+ (BOOL)isPageWindow:(nullable NSWindow *)window;
/// Chrome style: the height of Chrome's toolbar while it is shown above the page window's visible area (masked out),
/// else 0. The page window is that much taller than the placeholder, growing upward.
@property (nonatomic, readonly) CGFloat hiddenToolbarHeight;
/// Chrome style: clicks an extension's button in the tab's Chrome toolbar (found by name, else by its position among
/// the pinned extensions), which runs its action or opens its popup. The toolbar is collapsed the rest of the time;
/// it is shown above the card, masked out, only until the popup closes. NO when the tab has no toolbar.
- (BOOL)pressToolbarExtensionNamed:(NSString *)name index:(NSInteger)index;
/// Chrome style: "none", "normal" or "location", the Chrome toolbar this tab's page was created with.
@property (nonatomic, readonly, copy) NSString *chromeToolbarKind;

/// Gives the page keyboard focus. Chrome style: the page window becomes key while the Brick window stays main.
- (void)focusPage;
/// Creates the browser if needed (view must be in a window) and marks it visible.
- (void)activate;
/// Hides the browser and lets Chromium throttle it.
- (void)deactivate;

- (void)loadURL:(NSString *)url;
- (void)goBack;
- (void)goForward;
- (void)reload;
/// Reload bypassing the HTTP cache (⌘⇧R).
- (void)reloadIgnoringCache;
- (void)stopLoading;
- (void)setZoomLevel:(double)level;
- (double)zoomLevel;
/// Mutes or unmutes the whole tab.
- (void)setAudioMuted:(BOOL)muted;
/// Runs JavaScript in the page's main frame as if the user had just interacted (DevTools Runtime.evaluate
/// with userGesture). Fire and forget.
- (void)evaluateWithUserGesture:(NSString *)expression;
/// Types text into the page's focused element through Chromium's input pipeline (DevTools Input.insertText), so the
/// page sees real, trusted input events. Works while Brick is in the background (smoke tests). Fire and forget.
- (void)insertTextAsUser:(NSString *)text;
@property (nonatomic, readonly) BOOL isAudioMuted;
/// Screenshot of the page via DevTools. `cssRect` is in CSS pixels from the viewport's top-left (a zero-size
/// rect captures the visible viewport); `fullPage` ignores it and captures the whole document. The completion
/// runs exactly once on the main thread: nil on error or after 10 s.
- (void)captureRegion:(CGRect)cssRect fullPage:(BOOL)fullPage completion:(void (^)(NSImage *_Nullable image))completion;
- (void)showDevTools;
/// `findNext` NO starts a new search (typing); YES steps to the next/previous match.
- (void)find:(NSString *)text forward:(BOOL)forward findNext:(BOOL)findNext;
- (void)stopFinding;
/// Asynchronously destroys the browser; delegate gets -tabDidClose:.
- (void)close;
@end

/// Posted on the main thread whenever a download starts, progresses, completes or is canceled.
/// userInfo: identifier, url, fullPath, suggestedFileName, receivedBytes, totalBytes, percent,
/// isComplete, isCanceled, isInProgress, startTime (seconds since 1970), isPrivate.
extern NSNotificationName const BKDownloadDidUpdateNotification;

@interface BKDownloads : NSObject
/// Cancels an in-progress download.
+ (void)cancelDownloadWithIdentifier:(uint32_t)identifier;
@end

NS_ASSUME_NONNULL_END
