// Inert stand-ins for BrickEngine.h, linked only into the unit tests (Package.swift). The real classes live inside
// "Chromium Framework", which a test bundle can't load (its install name points into Brick.app). Brick's model code
// creates tabs and profiles but never needs a page in these tests: nothing here starts Chromium or loads anything.
#import "../../Sources/BrickEngine/include/BrickEngine.h"

NSNotificationName const BKDownloadDidUpdateNotification = @"BKDownloadDidUpdateNotification";

@implementation BKApplication
@end

@implementation BKAdblock
static NSString *gDirectory;
static BOOL gEnabled = YES;
static NSSet<NSString *> *gDisabledHosts;
+ (NSString *)directory { return gDirectory; }
+ (void)setDirectory:(NSString *)directory { gDirectory = [directory copy]; }
+ (BOOL)enabled { return gEnabled; }
+ (void)setEnabled:(BOOL)enabled { gEnabled = enabled; }
+ (NSSet<NSString *> *)disabledHosts { return gDisabledHosts ?: [NSSet set]; }
+ (void)setDisabledHosts:(NSSet<NSString *> *)hosts { gDisabledHosts = [hosts copy]; }
+ (BOOL)loadSavedEngine { return NO; }
+ (BOOL)rebuildWithLists:(NSArray<NSString *> *)lists trusted:(NSIndexSet *)trusted { return NO; }
@end

@implementation BKEngine
static BOOL gShowsExtensionsToolbar = YES;
static void (^gChromeWindowURLHandler)(NSString *, NSString *);
+ (BOOL)loadFramework { return NO; }
+ (BOOL)startWithCachePath:(NSString *)cachePath { return NO; }
+ (BOOL)showsExtensionsToolbar { return gShowsExtensionsToolbar; }
+ (void)setShowsExtensionsToolbar:(BOOL)value { gShowsExtensionsToolbar = value; }
+ (void (^)(NSString *, NSString *))chromeWindowURLHandler { return gChromeWindowURLHandler; }
+ (void)setChromeWindowURLHandler:(void (^)(NSString *, NSString *))handler { gChromeWindowURLHandler = [handler copy]; }
+ (void)runMessageLoop {}
+ (void)quitMessageLoop {}
+ (void)shutdown {}
+ (void)closeAllTabsWithCompletion:(void (^)(void))completion { if (completion) completion(); }
+ (NSString *)engineVersion { return @"Chromium (test stub)"; }
+ (NSArray<NSDictionary<NSString *, id> *> *)rememberedPermissions { return @[]; }
+ (void)forgetPermissionWithKey:(NSString *)key {}
+ (void)forgetAllPermissions {}
@end

@implementation BKBoosts
+ (void)setBoostsJSON:(NSString *)json {}
@end

@implementation BKProfile {
  NSString *_identifier;
  BOOL _ephemeral;
}
- (instancetype)initWithIdentifier:(NSString *)identifier ephemeral:(BOOL)ephemeral {
  if ((self = [super init])) {
    _identifier = [identifier copy];
    _ephemeral = ephemeral;
  }
  return self;
}
+ (BKProfile *)defaultProfile {
  static BKProfile *profile;
  if (!profile) profile = [[BKProfile alloc] initWithIdentifier:@"default" ephemeral:NO];
  return profile;
}
+ (BKProfile *)profileWithIdentifier:(NSString *)identifier {
  static NSMutableDictionary<NSString *, BKProfile *> *profiles;
  if (!profiles) profiles = [NSMutableDictionary dictionary];
  if (!profiles[identifier]) profiles[identifier] = [[BKProfile alloc] initWithIdentifier:identifier ephemeral:NO];
  return profiles[identifier];
}
+ (BKProfile *)ephemeralProfile {
  return [[BKProfile alloc] initWithIdentifier:[@"ephemeral-" stringByAppendingString:NSUUID.UUID.UUIDString]
                                     ephemeral:YES];
}
+ (void)flushAllStoresWithCompletion:(void (^)(void))completion { if (completion) completion(); }
+ (void)deleteProfileDataWithIdentifier:(NSString *)identifier {}
- (NSString *)identifier { return _identifier; }
- (BOOL)isEphemeral { return _ephemeral; }
- (NSString *)dataDirectory { return nil; }
- (id)preferenceValueForName:(NSString *)name { return nil; }
- (BOOL)setPreferenceValue:(id)value forName:(NSString *)name { return NO; }
- (void)clearAllDataWithCompletion:(void (^)(void))completion { if (completion) completion(); }
@end

@implementation BKTab {
  NSString *_initialURL;
  BKProfile *_profile;
  NSView *_view;
  BOOL _muted;
  double _zoom;
}
@synthesize delegate = _delegate;
- (instancetype)initWithURL:(NSString *)url profile:(BKProfile *)profile delegate:(id<BKTabDelegate>)delegate {
  if ((self = [super init])) {
    _initialURL = [url copy];
    _profile = profile;
    _delegate = delegate;
    _view = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, 800, 600)];
  }
  return self;
}
- (instancetype)initWithURL:(NSString *)url delegate:(id<BKTabDelegate>)delegate {
  return [self initWithURL:url profile:BKProfile.defaultProfile delegate:delegate];
}
- (BKProfile *)profile { return _profile; }
- (NSView *)view { return _view; }
- (BOOL)isLoaded { return NO; }
- (NSString *)initialURL { return _initialURL; }
- (BOOL)pressToolbarExtensionNamed:(NSString *)name index:(NSInteger)index { return NO; }
- (void)focusPage {}
- (void)activate {}
- (void)deactivate {}
- (void)loadURL:(NSString *)url {}
- (void)goBack {}
- (void)goForward {}
- (void)reload {}
- (void)reloadIgnoringCache {}
- (void)stopLoading {}
- (void)setZoomLevel:(double)level { _zoom = level; }
- (double)zoomLevel { return _zoom; }
- (void)setAudioMuted:(BOOL)muted { _muted = muted; }
- (BOOL)isAudioMuted { return _muted; }
- (void)evaluateWithUserGesture:(NSString *)expression {}
- (void)insertTextAsUser:(NSString *)text {}
- (void)captureRegion:(CGRect)cssRect fullPage:(BOOL)fullPage completion:(void (^)(NSImage *))completion {
  if (completion) completion(nil);
}
- (void)showDevTools {}
- (void)find:(NSString *)text forward:(BOOL)forward findNext:(BOOL)findNext {}
- (void)stopFinding {}
// No page was ever made, so the tab is closed at once (as the engine does for a tab that never loaded).
- (void)close {
  [self.delegate tabDidClose:self];
}
@end

@implementation BKDownloads
+ (void)cancelDownloadWithIdentifier:(uint32_t)identifier {}
@end
