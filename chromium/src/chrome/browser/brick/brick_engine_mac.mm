// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

// BrickEngine on Chromium itself. Brick's Swift shell links "Chromium
// Framework" and uses the classes declared in BrickEngine.h, which are
// implemented here on top of Chrome's own profiles, tabs and browser windows:
//
// - Brick's app is the main program. BKEngine runs ChromeMain in hosted mode
//   (brick::IsHosted): Chrome leaves the app delegate and the main menu to
//   Brick and opens no windows of its own.
// - Each Brick tab is a real Chrome tab in a hidden Chrome browser window (one
//   per profile), so extensions see normal tabs. Its page view is shown inside
//   Brick's window instead of Chrome's.
// - Tabs Chrome opens by itself (window.open, links to a new tab, extensions)
//   are handed to Brick, which adopts the page as a Brick tab.

#import "chrome/browser/brick/BrickEngine.h"

#include <map>
#include <set>
#include <string>
#include <vector>

#include "base/command_line.h"
#include "base/functional/callback_helpers.h"
#include "base/functional/bind.h"
#include "base/logging.h"
#include "base/no_destructor.h"
#include "base/strings/sys_string_conversions.h"
#include "base/strings/utf_string_conversions.h"
#include "base/task/single_thread_task_runner.h"
#include "base/time/time.h"
#include "chrome/browser/app_controller_mac.h"
#include "chrome/browser/brick/brick_host.h"
#include "chrome/browser/brick/brick_page_agent.h"
#include "chrome/browser/brick/brick_page_host.h"
#include "chrome/browser/brick/brick_adblock.h"
#include "chrome/common/brick/brick_page.mojom.h"
#include "mojo/public/cpp/bindings/self_owned_receiver.h"
#include "content/public/browser/global_routing_id.h"
#include "chrome/browser/browser_process.h"
#include "chrome/browser/devtools/devtools_window.h"
#include "chrome/common/pref_names.h"
#include "components/prefs/scoped_user_pref_update.h"
#include "chrome/browser/lifetime/browser_shutdown.h"
#include "chrome/browser/profiles/profile.h"
#include "chrome/browser/profiles/profile_manager.h"
#include "chrome/browser/ui/browser.h"
#include "base/scoped_observation.h"
#include "chrome/browser/ui/browser_window/public/browser_collection_observer.h"
#include "chrome/browser/ui/browser_window/public/create_browser_window.h"
#include "chrome/browser/ui/browser_window/public/global_browser_collection.h"
#include "chrome/browser/ui/navigator/browser_navigator.h"
#include "chrome/browser/ui/navigator/browser_navigator_params.h"
#include "chrome/browser/ui/browser_window.h"
#include "chrome/browser/ui/tabs/tab_enums.h"
#include "chrome/browser/ui/tabs/tab_strip_model.h"
#include "chrome/browser/ui/tabs/tab_strip_model_observer.h"
#include "chrome/browser/ui/extensions/extensions_toolbar_view_model.h"
#include "chrome/browser/ui/toolbar/toolbar_action_view_model.h"
#include "chrome/browser/ui/toolbar/toolbar_actions_model.h"
#include "chrome/browser/ui/views/extensions/extensions_toolbar_desktop.h"
#include "chrome/browser/ui/views/frame/browser_view.h"
#include "chrome/browser/ui/views/toolbar/toolbar_view.h"
#include "extensions/browser/extension_registry.h"
#include "extensions/browser/extension_action.h"
#include "extensions/browser/extension_action_manager.h"
#include "components/sessions/content/session_tab_helper.h"
#include "extensions/common/extension.h"
#include "ui/gfx/mac/coordinate_conversion.h"
#include "ui/views/view.h"
#include "ui/views/widget/widget.h"
#include "components/find_in_page/find_tab_helper.h"
#include "components/input/native_web_keyboard_event.h"
#include "components/keep_alive_registry/keep_alive_types.h"
#include "components/keep_alive_registry/scoped_keep_alive.h"
#include "components/find_in_page/find_types.h"
#include "components/prefs/pref_change_registrar.h"
#include "components/prefs/pref_service.h"
#include "chrome/browser/profiles/profile_observer.h"
#include "base/scoped_observation.h"
#include "base/scoped_multi_source_observation.h"
#include "components/url_formatter/url_fixer.h"
#include "components/version_info/version_info.h"
#include "content/public/browser/host_zoom_map.h"
#include "content/public/browser/download_manager.h"
#include "components/download/public/common/download_item.h"
#include "content/public/browser/media_player_id.h"
#include "base/strings/string_number_conversions.h"
#include "content/public/browser/browsing_data_remover.h"
#include "content/public/browser/ssl_host_state_delegate.h"
#include "content/public/browser/storage_partition.h"
#include "services/network/public/mojom/cookie_manager.mojom.h"
#include "chrome/browser/profiles/delete_profile_helper.h"
#include "chrome/browser/profiles/profile_metrics.h"
#include "chrome/browser/profiles/profile_attributes_storage.h"
#include "content/public/browser/navigation_controller.h"
#include "content/public/browser/navigation_handle.h"
#include "content/public/browser/navigation_throttle.h"
#include "content/public/browser/navigation_throttle_registry.h"
#include "content/public/browser/render_frame_host.h"
#include "content/public/browser/web_contents.h"
#include "content/public/browser/web_contents_observer.h"
#include "content/public/common/isolated_world_ids.h"
#include "third_party/blink/public/mojom/favicon/favicon_url.mojom.h"
#include "ui/gfx/native_ui_types.h"
#include "url/gurl.h"
#include "url/url_constants.h"

extern "C" int ChromeMain(int argc, const char** argv);

namespace brick {
// brick_dialogs_mac.mm: "Remember until I quit Brick" answers.
NSArray<NSDictionary<NSString*, id>*>* RememberedPermissions();
void ForgetPermission(NSString* key);
void ForgetAllPermissions();
}  // namespace brick

NSNotificationName const BKDownloadDidUpdateNotification = @"BKDownloadDidUpdateNotification";

@interface BKTab ()
- (void)bk_titleChanged;
- (void)bk_urlChanged;
- (void)bk_loadingChanged;
- (void)bk_faviconChanged:(NSString*)url;
- (void)bk_navigationStarted;
- (void)bk_destroyed;
- (void)bk_audibleChanged:(BOOL)audible;
- (void)bk_fullscreenChanged:(BOOL)fullscreen;
- (void)bk_videoPlayer:(const content::MediaPlayerId&)player playing:(BOOL)playing;
- (content::WebContents*)bk_contents;
@end

@interface BKProfile ()
- (instancetype)initWithBrickIdentifier:(NSString*)identifier ephemeral:(BOOL)ephemeral;
- (Profile*)bk_profile;
- (void)bk_whenReady:(void (^)(Profile* profile))block;
@end

namespace {

NSString* g_cache_path = nil;
BOOL g_shows_extensions_toolbar = NO;
void (^g_chrome_window_url_handler)(NSString*, NSString*) = nil;

NSString* ToNS(const std::u16string& s) {
  return base::SysUTF16ToNSString(s);
}
NSString* ToNS(const std::string& s) {
  return base::SysUTF8ToNSString(s);
}
std::string ToUTF8(NSString* s) {
  return base::SysNSStringToUTF8(s ?: @"");
}
GURL FixURL(NSString* url) {
  return url_formatter::FixupURL(ToUTF8(url), std::string());
}

// Contents that belong to a Brick tab, and pages Chrome opened by itself that
// wait for Brick to adopt them (by URL).
std::set<content::WebContents*>& OwnedContents() {
  static base::NoDestructor<std::set<content::WebContents*>> owned;
  return *owned;
}
std::multimap<std::string, content::WebContents*>& PendingAdoption() {
  static base::NoDestructor<std::multimap<std::string, content::WebContents*>>
      pending;
  return *pending;
}

// The Brick tab that was activated last: the opener of pages Chrome opens.
__weak BKTab* g_last_active_tab = nil;
// Set while a Brick tab creates its own Chrome tab.
bool g_inserting_own_tab = false;

class TabObserver : public content::WebContentsObserver {
 public:
  TabObserver(content::WebContents* contents, BKTab* tab)
      : content::WebContentsObserver(contents), tab_(tab) {}

  void TitleWasSet(content::NavigationEntry* entry) override {
    [tab_ bk_titleChanged];
  }
  void DidStartLoading() override { [tab_ bk_loadingChanged]; }
  void DidStopLoading() override { [tab_ bk_loadingChanged]; }
  void DidStartNavigation(content::NavigationHandle* handle) override {
    if (handle->IsInPrimaryMainFrame() && !handle->IsSameDocument()) {
      [tab_ bk_navigationStarted];
    }
  }
  void DidFinishNavigation(content::NavigationHandle* handle) override {
    if (handle->IsInPrimaryMainFrame() && handle->HasCommitted()) {
      [tab_ bk_urlChanged];
      [tab_ bk_loadingChanged];
    }
  }
  void DidUpdateFaviconURL(
      content::RenderFrameHost* rfh,
      const std::vector<blink::mojom::FaviconURLPtr>& candidates,
      blink::mojom::FaviconUpdateReason reason) override {
    for (const auto& candidate : candidates) {
      if (candidate->icon_type == blink::mojom::FaviconIconType::kFavicon) {
        [tab_ bk_faviconChanged:ToNS(candidate->icon_url.spec())];
        return;
      }
    }
  }
  // Media activity, from Chromium itself (Web Audio included).
  void OnAudioStateChanged(bool audible) override {
    [tab_ bk_audibleChanged:audible];
  }
  void MediaStartedPlaying(const MediaPlayerInfo& info,
                           const content::MediaPlayerId& id) override {
    if (info.has_video) {
      [tab_ bk_videoPlayer:id playing:YES];
    }
  }
  void MediaStoppedPlaying(const MediaPlayerInfo& info,
                           const content::MediaPlayerId& id,
                           WebContentsObserver::MediaStoppedReason reason) override {
    [tab_ bk_videoPlayer:id playing:NO];
  }
  // Page full screen (a video's full-screen button): hosted, Chrome keeps it
  // inside the tab's view (fullscreen_controller.cc), and Brick fills its
  // window with that view.
  void DidToggleFullscreenModeForTab(bool entered_fullscreen,
                                     bool will_cause_resize) override {
    [tab_ bk_fullscreenChanged:entered_fullscreen];
  }
  void WebContentsDestroyed() override { [tab_ bk_destroyed]; }

 private:
  __weak BKTab* tab_;
};

void HandToBrick(content::WebContents* contents);
void UndockDevTools(Profile* profile);

// Pages inserted into one of Brick's hidden browsers that no Brick tab owns.
class StripObserver : public TabStripModelObserver {
 public:
  void OnTabStripModelChanged(TabStripModel* model,
                              const TabStripModelChange& change,
                              const TabStripSelectionChange& selection) override {
    if (change.type() != TabStripModelChange::kInserted || g_inserting_own_tab) {
      return;
    }
    for (const auto& inserted : change.GetInsert()->contents) {
      content::WebContents* contents = inserted.contents;
      if (!OwnedContents().contains(contents)) {
        HandToBrick(contents);
      }
    }
  }
};

bool g_creating_hidden_browser = false;

std::unique_ptr<ScopedKeepAlive>& BrickKeepAlive() {
  static base::NoDestructor<std::unique_ptr<ScopedKeepAlive>> keep_alive;
  return *keep_alive;
}

// Hidden Chrome browsers, one per profile.
std::map<Profile*, Browser*>& HiddenBrowsers() {
  static base::NoDestructor<std::map<Profile*, Browser*>> browsers;
  return *browsers;
}

bool IsHiddenBrowser(Browser* browser) {
  for (auto& [profile, hidden] : HiddenBrowsers()) {
    if (hidden == browser) {
      return true;
    }
  }
  return false;
}

// Logs when a popup window appears over the extension popup anchor (polls for
// up to 5 s).
void ReportPopup(NSWindow* anchor_window, base::TimeTicks started, int checks) {
  __weak NSWindow* weak_anchor = anchor_window;
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 100 * NSEC_PER_MSEC),
                 dispatch_get_main_queue(), ^{
                   NSWindow* anchor = weak_anchor;
                   NSUInteger popups = 0;
                   for (NSWindow* child in anchor.childWindows) {
                     popups += child.visible ? 1 : 0;
                   }
                   if (popups == 0 && anchor && checks < 50) {
                     ReportPopup(anchor, started, checks + 1);
                     return;
                   }
                   LOG(ERROR) << "brick: extension popup "
                              << (popups ? "shown after " : "not shown within ")
                              << (base::TimeTicks::Now() - started).InMilliseconds()
                              << " ms";
                 });
}

void EnsureForeignObserver();

Browser* HiddenBrowserFor(Profile* profile) {
  EnsureForeignObserver();
  auto found = HiddenBrowsers().find(profile);
  if (found != HiddenBrowsers().end()) {
    return found->second;
  }
  if (GetBrowserWindowCreationStatusForProfile(*profile) !=
      BrowserWindowInterface::CreationStatus::kOk) {
    LOG(ERROR) << "brick: Chrome can't open a window for profile "
               << profile->GetPath().value() << " (status "
               << static_cast<int>(GetBrowserWindowCreationStatusForProfile(*profile))
               << ", windows allowed " << profile->AllowsBrowserWindows()
               << ", off the record " << profile->IsOffTheRecord() << ")";
    return nullptr;
  }
  // OnBrowserCreated runs inside Create: it must not take
  // this window for one Chrome opened by itself.
  g_creating_hidden_browser = true;
  Browser* browser = static_cast<Browser*>(
      CreateBrowserWindow(BrowserWindowCreateParams(*profile, false)));
  g_creating_hidden_browser = false;
  static base::NoDestructor<StripObserver> strip_observer;
  browser->tab_strip_model()->AddObserver(strip_observer.get());
  HiddenBrowsers()[profile] = browser;
  // A blank placeholder tab keeps the window (and with it the profile) alive:
  // Chrome closes a browser whose last tab closes and then unloads its
  // profile, while Brick still holds tabs of that profile.
  NavigateParams params(browser, GURL(url::kAboutBlankURL),
                        ui::PAGE_TRANSITION_AUTO_TOPLEVEL);
  params.disposition = WindowOpenDisposition::kNewBackgroundTab;
  params.window_action = NavigateParams::WindowAction::kNoAction;
  g_inserting_own_tab = true;
  Navigate(&params);
  g_inserting_own_tab = false;
  return browser;
}

// Asks Brick to open `contents`'s page as a tab and keeps the page until a
// Brick tab with its URL adopts it (or closes it after 10 s). The URL of a
// page opened by window.open is only known once its navigation starts.
void HandToBrick(content::WebContents* contents) {
  base::WeakPtr<content::WebContents> weak = contents->GetWeakPtr();
  base::SingleThreadTaskRunner::GetCurrentDefault()->PostDelayedTask(
      FROM_HERE,
      base::BindOnce(
          [](base::WeakPtr<content::WebContents> weak) {
            if (!weak || OwnedContents().contains(weak.get())) {
              return;
            }
            std::string url = weak->GetVisibleURL().spec();
            if (url.empty()) {
              url = "about:blank";
            }
            PendingAdoption().emplace(url, weak.get());
            BKTab* opener = g_last_active_tab;
            VLOG(1) << "brick: page opened by Chrome " << url;
            if (opener) {
              [opener.delegate tab:opener
                  requestsNewTabWithURL:ToNS(url)
                             foreground:YES];
            } else if (g_chrome_window_url_handler) {
              g_chrome_window_url_handler(ToNS(url), @"");
            }
            base::SingleThreadTaskRunner::GetCurrentDefault()->PostDelayedTask(
                FROM_HERE,
                base::BindOnce(
                    [](base::WeakPtr<content::WebContents> weak) {
                      if (!weak || OwnedContents().contains(weak.get())) {
                        return;
                      }
                      for (auto it = PendingAdoption().begin();
                           it != PendingAdoption().end(); ++it) {
                        if (it->second == weak.get()) {
                          PendingAdoption().erase(it);
                          break;
                        }
                      }
                      weak->ClosePage();
                    },
                    weak),
                base::Seconds(10));
          },
          weak),
      base::Milliseconds(150));
}

// Chrome browser windows Brick didn't create (popups, extension windows): their
// pages become Brick tabs and the window closes.
class ForeignBrowserObserver : public BrowserCollectionObserver {
 public:
  // The collection exists once Chrome's browser process does.
  void EnsureObserving() {
    if (!observation_.IsObserving()) {
      observation_.Observe(GlobalBrowserCollection::GetInstance());
    }
  }

  // Chrome closes a browser whose last tab closed: a new hidden one is made
  // when a Brick tab needs it again.
  void OnBrowserClosed(BrowserWindowInterface* window) override {
    Browser* browser = static_cast<Browser*>(window);
    for (auto it = HiddenBrowsers().begin(); it != HiddenBrowsers().end(); ++it) {
      if (it->second == browser) {
        HiddenBrowsers().erase(it);
        return;
      }
    }
  }

  void OnBrowserCreated(BrowserWindowInterface* window) override {
    Browser* browser = static_cast<Browser*>(window);
    if (IsHiddenBrowser(browser) || g_creating_hidden_browser) {
      return;
    }
    // DevTools stays a window of its own.
    if (browser->GetType() == BrowserWindowInterface::TYPE_DEVTOOLS) {
      UndockDevTools(browser->GetProfile());
      return;
    }
    LOG(ERROR) << "brick: Chrome opened a window of its own (type "
                 << static_cast<int>(browser->GetType()) << ", "
                 << browser->tab_strip_model()->count() << " tabs)";
    base::SingleThreadTaskRunner::GetCurrentDefault()->PostTask(
        FROM_HERE, base::BindOnce(
                       [](base::WeakPtr<BrowserWindowInterface> window) {
                         if (!window) {
                           return;
                         }
                         Browser* browser = static_cast<Browser*>(window.get());
                         if (!browser) {
                           return;
                         }
                         TabStripModel* model = browser->tab_strip_model();
                         Browser* hidden = HiddenBrowserFor(browser->GetProfile());
                         if (!hidden || hidden == browser) {
                           return;
                         }
                         // Move each page into the hidden browser, where the
                         // strip observer hands it to Brick.
                         while (model->count() > 0) {
                           std::unique_ptr<tabs::TabModel> tab =
                               model->DetachTabAtForInsertion(0);
                           hidden->tab_strip_model()->AppendTab(std::move(tab),
                                                                false);
                         }
                         browser->GetWindow()->Close();
                       },
                       browser->GetWeakPtr()));
  }

 private:
  base::ScopedObservation<GlobalBrowserCollection, BrowserCollectionObserver>
      observation_{this};
};

// Chrome's settings for storing credentials, all kept off: Brick stores no
// passwords, cards or addresses (people use a password manager's extension).
// Set again on every launch, and switched straight
// back off while Brick runs if Chrome's settings page or an extension turns one
// on.
const char* const kCredentialPreferences[] = {
    "credentials_enable_service",     // offer to save passwords and passkeys
    "credentials_enable_autosignin",  // sign in with saved credentials
    "autofill.profile_enabled",       // save and fill addresses
    "autofill.credit_card_enabled",   // save and fill payment cards
};

class CredentialGuard : public ProfileObserver {
 public:
  explicit CredentialGuard(Profile* profile) {
    observation_.Observe(profile);
    registrar_.Init(profile->GetPrefs());
    for (const char* name : kCredentialPreferences) {
      TurnOff(profile->GetPrefs(), name);
      registrar_.Add(name, base::BindRepeating(&CredentialGuard::Changed,
                                               base::Unretained(this), name));
    }
  }

  void OnProfileWillBeDestroyed(Profile* profile) override;

 private:
  static void TurnOff(PrefService* prefs, const char* name) {
    const PrefService::Preference* pref = prefs->FindPreference(name);
    if (pref && pref->IsUserModifiable() && pref->GetValue()->is_bool() &&
        pref->GetValue()->GetBool()) {
      prefs->SetBoolean(name, false);
    }
  }
  void Changed(const char* name) {
    // Not from inside the change notification: on the next turn.
    base::SingleThreadTaskRunner::GetCurrentDefault()->PostTask(
        FROM_HERE, base::BindOnce(
                       [](base::WeakPtr<CredentialGuard> self, const char* name) {
                         if (self) {
                           TurnOff(self->registrar_.prefs(), name);
                         }
                       },
                       weak_factory_.GetWeakPtr(), name));
  }

  PrefChangeRegistrar registrar_;
  base::ScopedObservation<Profile, ProfileObserver> observation_{this};
  base::WeakPtrFactory<CredentialGuard> weak_factory_{this};
};

std::map<Profile*, std::unique_ptr<CredentialGuard>>& CredentialGuards() {
  static base::NoDestructor<std::map<Profile*, std::unique_ptr<CredentialGuard>>> guards;
  return *guards;
}

void CredentialGuard::OnProfileWillBeDestroyed(Profile* profile) {
  CredentialGuards().erase(profile);  // deletes this
}

// DevTools opens in a window of its own: docked, it
// would sit in Chrome's hidden browser window. Set whenever DevTools opens
// (Brick's menu or the page's Inspect), so docking it doesn't last.
void UndockDevTools(Profile* profile) {
  ScopedDictPrefUpdate update(profile->GetPrefs(), prefs::kDevToolsPreferences);
  update->Set("currentDockState", "\"undocked\"");
}

void KeepCredentialsOff(Profile* profile) {
  if (!CredentialGuards().contains(profile)) {
    CredentialGuards()[profile] = std::make_unique<CredentialGuard>(profile);
  }
}

// Runs a block once Chrome has finished removing browsing data, then deletes
// itself.
class RemovalDone : public content::BrowsingDataRemover::Observer {
 public:
  RemovalDone(content::BrowsingDataRemover* remover, void (^done)(void))
      : done_([done copy]) {
    observation_.Observe(remover);
  }
  void OnBrowsingDataRemoverDone(uint64_t failed_data_types) override {
    void (^done)(void) = done_;
    delete this;
    dispatch_async(dispatch_get_main_queue(), done);
  }

 private:
  void (^done_)(void);
  base::ScopedObservation<content::BrowsingDataRemover,
                          content::BrowsingDataRemover::Observer>
      observation_{this};
};

// The Brick tab showing each page.
std::map<content::WebContents*, __weak BKTab*>& TabsByContents() {
  static base::NoDestructor<std::map<content::WebContents*, __weak BKTab*>> tabs;
  return *tabs;
}

BKTab* TabForFrame(content::GlobalRenderFrameHostId id) {
  content::RenderFrameHost* frame = content::RenderFrameHost::FromID(id);
  content::WebContents* contents =
      frame ? content::WebContents::FromRenderFrameHost(frame) : nullptr;
  auto it = TabsByContents().find(contents);
  return it == TabsByContents().end() ? nil : it->second;
}

// One frame's page scripts (chrome/renderer/brick) reporting to Brick's tab.
class PageHostImpl : public brick::mojom::PageHost {
 public:
  explicit PageHostImpl(content::GlobalRenderFrameHostId frame) : frame_(frame) {}

  void Edited() override {
    BKTab* tab = TabForFrame(frame_);
    id<BKTabDelegate> delegate = tab.delegate;
    if ([delegate respondsToSelector:@selector(tabDidReceiveTypedInput:)]) {
      [delegate tabDidReceiveTypedInput:tab];
    }
  }

  void Overscroll(double delta_x) override {
    BKTab* tab = TabForFrame(frame_);
    id<BKTabDelegate> delegate = tab.delegate;
    if ([delegate respondsToSelector:@selector(tab:didOverscrollHorizontally:)]) {
      [delegate tab:tab didOverscrollHorizontally:delta_x];
    }
  }

 private:
  const content::GlobalRenderFrameHostId frame_;
};

// Downloads: Chrome saves them to ~/Downloads without asking (its default).
// Brick's downloads list follows them through
// BKDownloadDidUpdateNotification; Chrome's own download bubble lives in the
// hidden browser window.
class DownloadWatcher : public content::DownloadManager::Observer,
                        public download::DownloadItem::Observer {
 public:
  DownloadWatcher(content::DownloadManager* manager, bool is_private)
      : is_private_(is_private) {
    manager_observation_.Observe(manager);
  }

  // content::DownloadManager::Observer:
  void OnDownloadCreated(content::DownloadManager* manager,
                         download::DownloadItem* item) override {
    item_observations_.AddObservation(item);
    Post(item);
  }
  void ManagerGoingDown(content::DownloadManager* manager) override;

  // download::DownloadItem::Observer:
  void OnDownloadUpdated(download::DownloadItem* item) override {
    Post(item);
    if (item->GetState() == download::DownloadItem::COMPLETE && !item->IsTemporary()) {
      // Makes the Downloads stack in the Dock bounce, like other browsers.
      NSString* path = ToNS(item->GetTargetFilePath().value());
      if (![completed_ containsObject:path]) {
        [completed_ addObject:path];
        [NSDistributedNotificationCenter.defaultCenter
            postNotificationName:@"com.apple.DownloadFileFinished"
                          object:path];
      }
    }
  }
  void OnDownloadDestroyed(download::DownloadItem* item) override {
    item_observations_.RemoveObservation(item);
  }

 private:
  void Post(download::DownloadItem* item) {
    using State = download::DownloadItem::DownloadState;
    base::FilePath path = item->GetTargetFilePath().empty()
                              ? item->GetFullPath()
                              : item->GetTargetFilePath();
    std::string name = item->GetTargetFilePath().empty()
                           ? item->GetSuggestedFilename()
                           : item->GetTargetFilePath().BaseName().value();
    NSDictionary* info = @{
      @"identifier" : @(item->GetId()),
      @"url" : ToNS(item->GetURL().spec()),
      @"fullPath" : ToNS(path.value()),
      @"suggestedFileName" : ToNS(name),
      @"receivedBytes" : @(item->GetReceivedBytes()),
      @"totalBytes" : @(item->GetTotalBytes()),
      @"percent" : @(item->PercentComplete()),
      @"isComplete" : @(item->GetState() == State::COMPLETE),
      @"isCanceled" : @(item->GetState() == State::CANCELLED),
      @"isInProgress" : @(item->GetState() == State::IN_PROGRESS),
      @"startTime" : @(item->GetStartTime().InSecondsFSinceUnixEpoch()),
      @"isPrivate" : @(is_private_),
    };
    [NSNotificationCenter.defaultCenter
        postNotificationName:BKDownloadDidUpdateNotification
                      object:nil
                    userInfo:info];
  }

  const bool is_private_;
  NSMutableSet<NSString*>* completed_ = [NSMutableSet set];
  base::ScopedObservation<content::DownloadManager,
                          content::DownloadManager::Observer>
      manager_observation_{this};
  base::ScopedMultiSourceObservation<download::DownloadItem,
                                     download::DownloadItem::Observer>
      item_observations_{this};
};

std::map<content::DownloadManager*, std::unique_ptr<DownloadWatcher>>&
DownloadWatchers() {
  static base::NoDestructor<
      std::map<content::DownloadManager*, std::unique_ptr<DownloadWatcher>>>
      watchers;
  return *watchers;
}

void DownloadWatcher::ManagerGoingDown(content::DownloadManager* manager) {
  DownloadWatchers().erase(manager);  // deletes this
}

void WatchDownloads(Profile* profile) {
  content::DownloadManager* manager = profile->GetDownloadManager();
  if (manager && !DownloadWatchers().contains(manager)) {
    DownloadWatchers()[manager] =
        std::make_unique<DownloadWatcher>(manager, profile->IsOffTheRecord());
  }
}

// A link the user clicked in a Brick tab's page: Brick may open it in Peek
// instead (-tab:shouldPeekURL:), and the tab's own navigation is dropped.
class PeekThrottle : public content::NavigationThrottle {
 public:
  using content::NavigationThrottle::NavigationThrottle;

  ThrottleCheckResult WillStartRequest() override {
    content::NavigationHandle* handle = navigation_handle();
    if (!handle->IsInPrimaryMainFrame() || handle->IsSameDocument() ||
        !handle->IsRendererInitiated() || !handle->HasUserGesture()) {
      return PROCEED;
    }
    auto it = TabsByContents().find(handle->GetWebContents());
    BKTab* tab = it == TabsByContents().end() ? nil : it->second;
    id<BKTabDelegate> delegate = tab.delegate;
    if ([delegate respondsToSelector:@selector(tab:shouldPeekURL:)] &&
        [delegate tab:tab shouldPeekURL:ToNS(handle->GetURL().spec())]) {
      return CANCEL_AND_IGNORE;
    }
    return PROCEED;
  }

  const char* GetNameForLogging() override { return "BrickPeekThrottle"; }
};

ForeignBrowserObserver& ForeignObserver() {
  static base::NoDestructor<ForeignBrowserObserver> observer;
  return *observer;
}

void EnsureForeignObserver() {
  ForeignObserver().EnsureObserving();
}

}  // namespace

namespace brick {

void BindPageHost(content::RenderFrameHost* frame,
                  mojo::PendingReceiver<mojom::PageHost> receiver) {
  if (!IsHosted()) {
    return;
  }
  mojo::MakeSelfOwnedReceiver(
      std::make_unique<PageHostImpl>(frame->GetGlobalId()), std::move(receiver));
}

void AddNavigationThrottles(content::NavigationThrottleRegistry& registry) {
  if (IsHosted() && TabsByContents().contains(
                        registry.GetNavigationHandle().GetWebContents())) {
    registry.AddThrottle(std::make_unique<PeekThrottle>(registry));
  }
}

void ReportBlockedRequest(content::GlobalRenderFrameHostId frame,
                          const std::string& url) {
  BKTab* tab = TabForFrame(frame);
  id<BKTabDelegate> delegate = tab.delegate;
  if ([delegate respondsToSelector:@selector(tab:didBlockRequestToURL:)]) {
    [delegate tab:tab didBlockRequestToURL:ToNS(url)];
  }
}

void KeepChromeAlive() {
  LOG(ERROR) << "brick: keeping Chrome alive";
  if (!BrickKeepAlive()) {
    BrickKeepAlive() = std::make_unique<ScopedKeepAlive>(
        KeepAliveOrigin::APP_CONTROLLER, KeepAliveRestartOption::DISABLED);
  }
}

bool HandleUnhandledKeyboardEvent(const input::NativeWebKeyboardEvent& event) {
  NSEvent* ns_event = event.os_event.Get();
  if (!ns_event || event.skip_if_unhandled || ns_event.type != NSEventTypeKeyDown) {
    return false;
  }
  if (!(ns_event.modifierFlags & (NSEventModifierFlagCommand | NSEventModifierFlagControl))) {
    return false;
  }
  return [NSApp.mainMenu performKeyEquivalent:ns_event];
}

}  // namespace brick

#pragma mark - BKApplication

@implementation BKApplication

- (void)terminate:(id)sender {
  if (!brick::IsHosted() || browser_shutdown::IsTryingToQuit()) {
    [super terminate:sender];
    return;
  }
  // Brick decides (it closes its tabs first, then calls +quitMessageLoop).
  id<NSApplicationDelegate> delegate = self.delegate;
  if ([delegate respondsToSelector:@selector(applicationShouldTerminate:)] &&
      [delegate applicationShouldTerminate:self] != NSTerminateNow) {
    return;
  }
  [BKEngine quitMessageLoop];
}

@end

// BKAdblock and BKBoosts: brick_adblock_mac.mm.

#pragma mark - BKEngine

@implementation BKEngine

// Brick links Chromium Framework directly, so there is nothing to load. Chrome's
// application class reads the command line when it is first used (before
// ChromeMain), so the process's command line is set up here, from the real
// arguments; +runMessageLoop adds Brick's switches.
+ (BOOL)loadFramework {
  if (!base::CommandLine::InitializedForCurrentProcess()) {
    std::vector<std::string> args;
    for (NSString* arg in NSProcessInfo.processInfo.arguments) {
      args.push_back(ToUTF8(arg));
    }
    std::vector<const char*> argv;
    for (const auto& arg : args) {
      argv.push_back(arg.c_str());
    }
    base::CommandLine::Init(static_cast<int>(argv.size()), argv.data());
  }
  return YES;
}

+ (BOOL)startWithCachePath:(NSString*)cachePath {
  g_cache_path = [cachePath copy];
  return YES;
}

+ (BOOL)showsExtensionsToolbar {
  return g_shows_extensions_toolbar;
}
+ (void)setShowsExtensionsToolbar:(BOOL)value {
  g_shows_extensions_toolbar = value;
}
+ (void (^)(NSString*, NSString*))chromeWindowURLHandler {
  return g_chrome_window_url_handler;
}
+ (void)setChromeWindowURLHandler:(void (^)(NSString*, NSString*))handler {
  g_chrome_window_url_handler = [handler copy];
}

+ (void)runMessageLoop {
  brick::SetHosted();
  std::vector<std::string> args;
  for (NSString* arg in NSProcessInfo.processInfo.arguments) {
    args.push_back(ToUTF8(arg));
  }
  if (g_cache_path) {
    args.push_back("--user-data-dir=" + ToUTF8(g_cache_path));
  }
  args.push_back("--no-startup-window");
  args.push_back("--no-first-run");
  args.push_back("--no-default-browser-check");
  // Privacy: no Chromium background services (component
  // updates, domain reliability, pings, phishing-detection uploads, crash
  // upload, sync). Child processes inherit these. Safe Browsing still updates
  // its lists (apply-brick.py) when the build has an API key.
  for (const char* sw :
       {"--disable-background-networking", "--disable-component-update",
        "--disable-domain-reliability",
        "--disable-client-side-phishing-detection", "--no-pings",
        "--disable-breakpad", "--disable-sync"}) {
    args.push_back(sw);
  }
  // Dev builds (scripts/bundle.sh sets BrickMockKeychain in
  // Info.plist) keep the cookie-encryption key in memory instead of the login
  // keychain: every rebuild gets a new ad hoc
  // signature, so macOS would ask for "Chromium Safe Storage" access each
  // time. Release builds use the keychain. BRICK_REAL_KEYCHAIN=1 forces it.
  if ([NSBundle.mainBundle.infoDictionary[@"BrickMockKeychain"] boolValue] &&
      !getenv("BRICK_REAL_KEYCHAIN")) {
    args.push_back("--use-mock-keychain");
  }
  // Autofill doesn't ask Google's servers about the forms on a page (it would
  // once the build has an API key).
  std::string disabled_features = "AutofillServerCommunication";
  // Smoke tests: load an unpacked test extension (Chromium only honours
  // --load-extension with this feature switched off).
  if (const char* extension = getenv("BRICK_TEST_EXTENSION")) {
    args.push_back(std::string("--load-extension=") + extension);
    disabled_features += ",DisableLoadExtensionCommandLineSwitch";
  }
  args.push_back("--disable-features=" + disabled_features);
  std::vector<const char*> argv;
  for (const auto& arg : args) {
    argv.push_back(arg.c_str());
  }
  argv.push_back(nullptr);
  // The command line already exists (see +loadFramework): ChromeMain keeps it,
  // so Brick's switches go into it directly.
  base::CommandLine* command_line = base::CommandLine::ForCurrentProcess();
  for (size_t i = 1; i < args.size(); ++i) {
    if (args[i].rfind("--", 0) == 0) {
      size_t equals = args[i].find('=');
      std::string name = args[i].substr(2, equals == std::string::npos ? std::string::npos : equals - 2);
      if (equals == std::string::npos) {
        command_line->AppendSwitch(name);
      } else {
        command_line->AppendSwitchASCII(name, args[i].substr(equals + 1));
      }
    }
  }
  ChromeMain(static_cast<int>(args.size()), argv.data());
}

+ (void)quitMessageLoop {
  BrickKeepAlive().reset();
  // Chrome 159 keeps itself running after its last window closes (a keep-alive
  // in AppController) until this is called, as its headless quit path does.
  app_controller_mac::AllowApplicationToTerminate();
  [AppController.sharedController tryToTerminateApplication];
}

+ (void)shutdown {
}

+ (void)closeAllTabsWithCompletion:(void (^)(void))completion {
  // Closing a browser's last tab removes it from HiddenBrowsers(): copy first.
  std::vector<base::WeakPtr<BrowserWindowInterface>> browsers;
  for (auto& [profile, browser] : HiddenBrowsers()) {
    browsers.push_back(browser->GetWeakPtr());
  }
  for (auto& browser : browsers) {
    if (browser) {
      static_cast<Browser*>(browser.get())->tab_strip_model()->CloseAllTabs();
    }
  }
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, NSEC_PER_SEC / 2),
                 dispatch_get_main_queue(), completion);
}

+ (NSString*)engineVersion {
  return [NSString stringWithFormat:@"Chromium %@",
                                    ToNS(std::string(
                                        version_info::GetVersionNumber()))];
}

+ (NSArray<NSDictionary<NSString*, id>*>*)rememberedPermissions {
  return brick::RememberedPermissions();
}
+ (void)forgetPermissionWithKey:(NSString*)key {
  brick::ForgetPermission(key);
}
+ (void)forgetAllPermissions {
  brick::ForgetAllPermissions();
}

@end

#pragma mark - BKProfile

@implementation BKProfile {
  NSString* _identifier;
  BOOL _ephemeral;
  // Weak: Chrome owns its profiles and frees them when it quits (or an
  // off-the-record one when its last tab closes), while BKProfiles live on.
  base::WeakPtr<Profile> _profile;
  BOOL _loading;
  BOOL _failed;
  NSMutableArray<void (^)(Profile*)>* _waiting;
}

+ (BKProfile*)defaultProfile {
  static BKProfile* profile =
      [[BKProfile alloc] initWithBrickIdentifier:@"default" ephemeral:NO];
  return profile;
}

static NSMutableDictionary<NSString*, BKProfile*>* g_named_profiles = nil;

+ (BKProfile*)profileWithIdentifier:(NSString*)identifier {
  if (!g_named_profiles) {
    g_named_profiles = [NSMutableDictionary dictionary];
  }
  BKProfile* profile = g_named_profiles[identifier];
  if (!profile) {
    profile = [[BKProfile alloc] initWithBrickIdentifier:identifier ephemeral:NO];
    g_named_profiles[identifier] = profile;
  }
  return profile;
}

+ (BKProfile*)ephemeralProfile {
  NSString* identifier = [@"ephemeral-"
      stringByAppendingString:NSUUID.UUID.UUIDString.lowercaseString];
  return [[BKProfile alloc] initWithBrickIdentifier:identifier ephemeral:YES];
}

// Writes every loaded profile's cookies to disk (in-memory profiles have
// nothing to write).
+ (void)flushAllStoresWithCompletion:(void (^)(void))completion {
  void (^done)(void) = [completion ?: ^{} copy];
  ProfileManager* manager = g_browser_process->profile_manager();
  std::vector<Profile*> profiles =
      manager ? manager->GetLoadedProfiles() : std::vector<Profile*>();
  auto pending = std::make_shared<size_t>(profiles.size() + 1);
  auto leave = base::BindRepeating(
      [](std::shared_ptr<size_t> pending, void (^done)(void)) {
        if (--*pending == 0) {
          dispatch_async(dispatch_get_main_queue(), done);
        }
      },
      pending, done);
  for (Profile* profile : profiles) {
    profile->GetDefaultStoragePartition()
        ->GetCookieManagerForBrowserProcess()
        ->FlushCookieStore(base::BindOnce(leave));
  }
  leave.Run();
}

// Deletes a named profile's folder, through Chrome so a loaded profile is
// unloaded first. Refused (and logged) while a Brick tab still shows a page of
// that profile.
+ (void)deleteProfileDataWithIdentifier:(NSString*)identifier {
  ProfileManager* manager = g_browser_process->profile_manager();
  if (!manager || !g_cache_path) {
    return;
  }
  base::FilePath dir = manager->user_data_dir().Append(
      ToUTF8([@"Profile-" stringByAppendingString:identifier]));
  Profile* loaded = manager->GetProfileByPath(dir);
  for (content::WebContents* contents : OwnedContents()) {
    if (loaded && Profile::FromBrowserContext(contents->GetBrowserContext())
                          ->GetOriginalProfile() == loaded) {
      LOG(ERROR) << "brick: not deleting profile " << ToUTF8(identifier)
                 << ": a tab still uses it";
      return;
    }
  }
  [g_named_profiles removeObjectForKey:identifier];
  // Only profiles Chrome knows (loaded once): it can't delete others.
  if (!loaded &&
      !manager->GetProfileAttributesStorage().GetProfileAttributesWithPath(dir)) {
    return;
  }
  manager->GetDeleteProfileHelper().MaybeScheduleProfileForDeletion(
      dir, base::DoNothing(), ProfileMetrics::DELETE_PROFILE_SETTINGS);
}

- (instancetype)initWithBrickIdentifier:(NSString*)identifier
                            ephemeral:(BOOL)ephemeral {
  if ((self = [super init])) {
    _identifier = [identifier copy];
    _ephemeral = ephemeral;
  }
  return self;
}

- (NSString*)identifier {
  return _identifier;
}

- (BOOL)isEphemeral {
  return _ephemeral;
}

- (NSString*)dataDirectory {
  if (_ephemeral || !g_cache_path) {
    return nil;
  }
  NSString* name = [_identifier isEqualToString:@"default"]
                       ? @"Default"
                       : [@"Profile-" stringByAppendingString:_identifier];
  return [g_cache_path stringByAppendingPathComponent:name];
}

// The Chrome profile once it is loaded, else null (and starts loading it).
// Chrome loads profiles from disk, so a profile other than the one Chrome
// started with is ready a moment later: use -bk_whenReady: to wait for it.
- (Profile*)bk_profile {
  if (_profile) {
    return _profile.get();
  }
  [self bk_whenReady:nil];
  return _profile.get();
}

// Runs `block` with the profile as soon as it is loaded (straight away when it
// already is).
- (void)bk_whenReady:(void (^)(Profile* profile))block {
  if (_profile || _failed) {
    if (block) {
      block(_profile.get());
    }
    return;
  }
  if (block) {
    if (!_waiting) {
      _waiting = [NSMutableArray array];
    }
    [_waiting addObject:[block copy]];
  }
  // Quitting: don't load a profile Chrome is tearing down.
  if (_loading || browser_shutdown::HasShutdownStarted()) {
    return;
  }
  ProfileManager* manager = g_browser_process->profile_manager();
  if (!manager) {
    return;
  }
  __weak BKProfile* weak_self = self;
  if (_ephemeral) {
    _loading = YES;
    [[BKProfile defaultProfile] bk_whenReady:^(Profile* original) {
      if (!original) {
        [weak_self bk_profileLoaded:nullptr];
        return;
      }
      [weak_self bk_profileLoaded:original->GetOffTheRecordProfile(
                                      Profile::OTRProfileID::CreateUnique("Brick::Ephemeral"),
                                      /*create_if_needed=*/true)];
    }];
    return;
  }
  base::FilePath dir = manager->user_data_dir().Append(
      base::SysNSStringToUTF8(self.dataDirectory.lastPathComponent));
  if (Profile* loaded = manager->GetProfileByPath(dir)) {
    [self bk_profileLoaded:loaded];
    return;
  }
  _loading = YES;
  LOG(ERROR) << "brick: loading profile " << dir.value();
  manager->CreateProfileAsync(dir, base::BindOnce(^(Profile* profile) {
                                [weak_self bk_profileLoaded:profile];
                              }));
}

- (void)bk_profileLoaded:(Profile*)profile {
  _loading = NO;
  LOG(ERROR) << "brick: profile " << ToUTF8(_identifier) << " loaded=" << (profile != nullptr);
  if (!profile) {
    LOG(ERROR) << "brick: could not load profile " << ToUTF8(_identifier);
    _failed = YES;
    NSArray<void (^)(Profile*)>* waiting = _waiting;
    _waiting = nil;
    for (void (^block)(Profile*) in waiting) {
      block(nullptr);
    }
    return;
  }
  _profile = profile->GetWeakPtr();
  KeepCredentialsOff(profile);
  WatchDownloads(profile);
  UndockDevTools(profile);
  NSArray<void (^)(Profile*)>* waiting = _waiting;
  _waiting = nil;
  for (void (^block)(Profile*) in waiting) {
    if (_profile) {
      block(_profile.get());
    }
  }
}

- (id)preferenceValueForName:(NSString*)name {
  Profile* profile = [self bk_profile];
  const PrefService::Preference* pref =
      profile ? profile->GetPrefs()->FindPreference(ToUTF8(name)) : nullptr;
  if (!pref) {
    return nil;
  }
  const base::Value* value = pref->GetValue();
  if (value->is_bool()) {
    return @(value->GetBool());
  }
  if (value->is_int()) {
    return @(value->GetInt());
  }
  if (value->is_double()) {
    return @(value->GetDouble());
  }
  if (value->is_string()) {
    return ToNS(value->GetString());
  }
  return nil;
}

- (BOOL)setPreferenceValue:(id)value forName:(NSString*)name {
  Profile* profile = [self bk_profile];
  PrefService* prefs = profile ? profile->GetPrefs() : nullptr;
  const PrefService::Preference* pref =
      prefs ? prefs->FindPreference(ToUTF8(name)) : nullptr;
  if (!pref || !pref->IsUserModifiable()) {
    return NO;
  }
  if ([value isKindOfClass:NSString.class]) {
    prefs->SetString(ToUTF8(name), ToUTF8(value));
  } else if ([value isKindOfClass:NSNumber.class]) {
    const base::Value* current = pref->GetValue();
    if (current->is_bool()) {
      prefs->SetBoolean(ToUTF8(name), [value boolValue]);
    } else if (current->is_int()) {
      prefs->SetInteger(ToUTF8(name), [value intValue]);
    } else {
      prefs->SetDouble(ToUTF8(name), [value doubleValue]);
    }
  } else {
    return NO;
  }
  return YES;
}

// Cookies, the HTTP cache and certificate exceptions
// (site storage goes when a profile's folder is deleted).
- (void)clearAllDataWithCompletion:(void (^)(void))completion {
  void (^done)(void) = [completion ?: ^{} copy];
  [self bk_whenReady:^(Profile* profile) {
    if (!profile) {
      dispatch_async(dispatch_get_main_queue(), done);
      return;
    }
    if (content::SSLHostStateDelegate* ssl = profile->GetSSLHostStateDelegate()) {
      ssl->Clear(base::NullCallback());
    }
    using Remover = content::BrowsingDataRemover;
    content::BrowsingDataRemover* remover = profile->GetBrowsingDataRemover();
    remover->RemoveAndReply(
        base::Time(), base::Time::Max(),
        Remover::DATA_TYPE_COOKIES | Remover::DATA_TYPE_CACHE,
        Remover::ORIGIN_TYPE_UNPROTECTED_WEB | Remover::ORIGIN_TYPE_PROTECTED_WEB,
        new RemovalDone(remover, done));
  }];
}

@end

#pragma mark - BKTab

@implementation BKTab {
  BKProfile* _profile;
  NSString* _initialURL;
  NSView* _view;
  base::WeakPtr<content::WebContents> _contents;
  std::unique_ptr<TabObserver> _observer;
  BOOL _closed;
  BOOL _wantsActive;
  BOOL _waitingForProfile;
  std::unique_ptr<brick::PageAgent> _agent;
  BOOL _audible;
  std::set<content::MediaPlayerId> _videoPlayers;
}

@synthesize delegate = _delegate;

- (instancetype)initWithURL:(NSString*)url
                    profile:(BKProfile*)profile
                   delegate:(id<BKTabDelegate>)delegate {
  if ((self = [super init])) {
    _initialURL = [url copy];
    _profile = profile;
    _delegate = delegate;
    _view = [[NSView alloc] initWithFrame:NSMakeRect(0, 0, 800, 600)];
    _view.wantsLayer = YES;
    _view.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    // Chromium composites the page into layers of its own, which the web
    // card's rounding doesn't clip: the page needs its own (the card's radius,
    // MainWindowController.webCard).
    _view.layer.cornerRadius = 16;
    _view.layer.cornerCurve = kCACornerCurveContinuous;
    _view.layer.masksToBounds = YES;
  }
  return self;
}

- (instancetype)initWithURL:(NSString*)url delegate:(id<BKTabDelegate>)delegate {
  return [self initWithURL:url profile:[BKProfile defaultProfile] delegate:delegate];
}

- (BKProfile*)profile {
  return _profile;
}
- (NSView*)view {
  return _view;
}
- (BOOL)isLoaded {
  return _contents != nullptr;
}
- (NSString*)initialURL {
  return _initialURL;
}
- (content::WebContents*)bk_contents {
  return _contents.get();
}

// Creates the Chrome tab: adopts a page Chrome opened for this URL, else opens
// the URL in a new background tab of the profile's hidden browser.
- (void)bk_ensureContents {
  if (_contents || _closed) {
    return;
  }
  Profile* profile = [_profile bk_profile];
  if (!profile) {
    return;
  }
  content::WebContents* contents = nullptr;
  std::string url = FixURL(_initialURL).spec();
  auto pending = PendingAdoption().find(url);
  if (pending == PendingAdoption().end()) {
    pending = PendingAdoption().find(ToUTF8(_initialURL));
  }
  LOG(ERROR) << "brick: new tab " << url;
  if (pending != PendingAdoption().end()) {
    contents = pending->second;
    PendingAdoption().erase(pending);
  } else {
    // Chrome's own navigation path, so the tab gets all of Chrome's tab
    // helpers (extensions, find, permissions...).
    Browser* browser = HiddenBrowserFor(profile);
    if (!browser) {
      return;
    }
    NavigateParams params(browser, FixURL(_initialURL),
                          ui::PAGE_TRANSITION_AUTO_TOPLEVEL);
    params.disposition = WindowOpenDisposition::kNewBackgroundTab;
    params.window_action = NavigateParams::WindowAction::kNoAction;
    g_inserting_own_tab = true;  // the strip observer must not hand it to Brick
    Navigate(&params);
    g_inserting_own_tab = false;
    contents = params.navigated_or_inserted_contents;
    if (!contents) {
      LOG(ERROR) << "brick: could not open " << url;
      return;
    }
  }
  OwnedContents().insert(contents);
  _contents = contents->GetWeakPtr();
  _observer = std::make_unique<TabObserver>(contents, self);
  TabsByContents()[contents] = self;
  [self bk_titleChanged];
  [self bk_urlChanged];
}

- (void)focusPage {
  if (_contents) {
    _contents->Focus();
  }
}

- (void)activate {
  _wantsActive = YES;
  if (!_contents && ![_profile bk_profile]) {
    // The profile is still loading: shown once it is ready.
    if (!_waitingForProfile) {
      _waitingForProfile = YES;
      __weak BKTab* weak_self = self;
      [_profile bk_whenReady:^(Profile* profile) {
        BKTab* tab = weak_self;
        if (!tab) {
          return;
        }
        tab->_waitingForProfile = NO;
        if (!profile) {
          return;  // couldn't load it (logged)
        }
        tab->_waitingForProfile = NO;
        if (tab->_wantsActive) {
          [tab activate];
        }
      }];
    }
    return;
  }
  [self bk_ensureContents];
  if (!_contents) {
    return;
  }
  NSView* page = _contents->GetNativeView().GetNativeNSView();
  if (page.superview != _view) {
    page.frame = _view.bounds;
    page.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    page.wantsLayer = YES;
    page.layer.cornerRadius = 16;
    page.layer.cornerCurve = kCACornerCurveContinuous;
    page.layer.masksToBounds = YES;
    [_view addSubview:page];
  }
  page.hidden = NO;
  _contents->WasShown();
  g_last_active_tab = self;
  // Chrome's notion of the active tab (extensions' chrome.tabs, activeTab).
  for (auto& [profile, browser] : HiddenBrowsers()) {
    int index = browser->tab_strip_model()->GetIndexOfWebContents(_contents.get());
    if (index != TabStripModel::kNoTab) {
      browser->tab_strip_model()->ActivateTabAt(index);
    }
  }
}

- (void)deactivate {
  _wantsActive = NO;
  if (!_contents) {
    return;
  }
  _contents->GetNativeView().GetNativeNSView().hidden = YES;
  _contents->WasHidden();
}

- (void)loadURL:(NSString*)url {
  [self bk_ensureContents];
  if (_contents) {
    _contents->GetController().LoadURL(FixURL(url), content::Referrer(),
                                       ui::PAGE_TRANSITION_TYPED, std::string());
  } else {
    _initialURL = [url copy];
  }
}
- (void)goBack {
  if (_contents && _contents->GetController().CanGoBack()) {
    _contents->GetController().GoBack();
  }
}
- (void)goForward {
  if (_contents && _contents->GetController().CanGoForward()) {
    _contents->GetController().GoForward();
  }
}
- (void)reload {
  if (_contents) {
    _contents->GetController().Reload(content::ReloadType::NORMAL, true);
  }
}
- (void)reloadIgnoringCache {
  if (_contents) {
    _contents->GetController().Reload(content::ReloadType::BYPASSING_CACHE, true);
  }
}
- (void)stopLoading {
  if (_contents) {
    _contents->Stop();
  }
}
- (void)setZoomLevel:(double)level {
  if (_contents) {
    content::HostZoomMap::SetZoomLevel(_contents.get(), level);
  }
}
- (double)zoomLevel {
  return _contents ? content::HostZoomMap::GetZoomLevel(_contents.get()) : 0;
}
- (void)setAudioMuted:(BOOL)muted {
  if (_contents) {
    _contents->SetAudioMuted(muted);
  }
}
- (BOOL)isAudioMuted {
  return _contents && _contents->IsAudioMuted();
}
- (BOOL)isFullscreen {
  return _contents && _contents->IsFullscreen();
}
- (void)exitFullscreen {
  if (_contents && _contents->IsFullscreen()) {
    // Brick changes its own window afterwards, which sends the page its new size.
    _contents->ExitFullscreen(/*will_cause_resize=*/false);
  }
}
- (void)bk_fullscreenChanged:(BOOL)fullscreen {
  if ([_delegate respondsToSelector:@selector(tab:didChangeFullscreen:)]) {
    [_delegate tab:self didChangeFullscreen:fullscreen];
  }
}
// The tab's DevTools session, attached the first time one of the calls below
// needs it.
- (brick::PageAgent*)bk_agent {
  if (!_agent && _contents) {
    _agent = std::make_unique<brick::PageAgent>(_contents.get());
  }
  return _agent.get();
}

- (void)evaluateWithUserGesture:(NSString*)expression {
  if (![self bk_agent]) {
    return;
  }
  base::DictValue params;
  params.Set("expression", ToUTF8(expression));
  params.Set("userGesture", true);
  params.Set("awaitPromise", false);
  params.Set("returnByValue", false);
  _agent->Send("Runtime.evaluate", std::move(params));
}

- (void)insertTextAsUser:(NSString*)text {
  if (![self bk_agent]) {
    return;
  }
  base::DictValue params;
  params.Set("text", ToUTF8(text));
  _agent->Send("Input.insertText", std::move(params));
}

// Page.captureScreenshot: the visible viewport, a CSS
// rect of it, or the whole document.
- (void)captureRegion:(CGRect)cssRect
             fullPage:(BOOL)fullPage
           completion:(void (^)(NSImage*))completion {
  void (^reply)(NSImage*) = [completion copy];
  if (![self bk_agent]) {
    dispatch_async(dispatch_get_main_queue(), ^{
      reply(nil);
    });
    return;
  }
  __block BOOL finished = NO;
  void (^finish)(NSImage*) = [^(NSImage* image) {
    if (finished) {
      return;
    }
    finished = YES;
    dispatch_async(dispatch_get_main_queue(), ^{
      reply(image);
    });
  } copy];
  // Nothing answered in 10 s.
  dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 10 * NSEC_PER_SEC),
                 dispatch_get_main_queue(), ^{
                   finish(nil);
                 });
  auto clip_for = [](double x, double y, double w, double h) {
    base::DictValue clip;
    clip.Set("x", x);
    clip.Set("y", y);
    clip.Set("width", w);
    clip.Set("height", h);
    clip.Set("scale", 1.0);
    return clip;
  };
  __weak BKTab* weak_self = self;
  void (^shoot)(std::optional<base::DictValue>, bool) =
      ^(std::optional<base::DictValue> clip, bool beyond_viewport) {
        BKTab* tab = weak_self;
        if (!tab || !tab->_agent) {
          finish(nil);
          return;
        }
        base::DictValue params;
        params.Set("format", "png");
        if (clip) {
          params.Set("clip", std::move(*clip));
        }
        if (beyond_viewport) {
          params.Set("captureBeyondViewport", true);
        }
        tab->_agent->Send(
            "Page.captureScreenshot", std::move(params),
            base::BindOnce(
                [](void (^finish)(NSImage*), const base::DictValue* result) {
                  const std::string* data = result ? result->FindString("data") : nullptr;
                  if (!data) {
                    finish(nil);
                    return;
                  }
                  NSData* png = [[NSData alloc]
                      initWithBase64EncodedString:ToNS(*data)
                                          options:0];
                  finish(png ? [[NSImage alloc] initWithData:png] : nil);
                },
                finish));
      };
  if (fullPage) {
    _agent->Send(
        "Page.getLayoutMetrics", base::DictValue(),
        base::BindOnce(
            [](void (^shoot)(std::optional<base::DictValue>, bool),
               void (^finish)(NSImage*), decltype(clip_for) clip_for,
               const base::DictValue* result) {
              const base::DictValue* size =
                  result ? result->FindDict("cssContentSize") : nullptr;
              if (!size) {
                finish(nil);
                return;
              }
              shoot(clip_for(0, 0, size->FindDouble("width").value_or(0),
                             size->FindDouble("height").value_or(0)),
                    true);
            },
            shoot, finish, clip_for));
  } else if (cssRect.size.width > 0 && cssRect.size.height > 0) {
    shoot(clip_for(cssRect.origin.x, cssRect.origin.y, cssRect.size.width,
                   cssRect.size.height),
          false);
  } else {
    shoot(std::nullopt, false);
  }
}

#pragma mark Media

- (void)bk_reportMedia {
  if ([_delegate respondsToSelector:@selector(tab:didChangeAudible:playingVideo:inFrame:)]) {
    [_delegate tab:self
        didChangeAudible:_audible
            playingVideo:!_videoPlayers.empty()
                 inFrame:@"tab"];
  }
}
- (void)bk_audibleChanged:(BOOL)audible {
  _audible = audible;
  [self bk_reportMedia];
}
- (void)bk_videoPlayer:(const content::MediaPlayerId&)player playing:(BOOL)playing {
  if (playing) {
    _videoPlayers.insert(player);
  } else {
    _videoPlayers.erase(player);
  }
  [self bk_reportMedia];
}

- (void)showDevTools {
  if (!_contents) {
    return;
  }
  UndockDevTools(Profile::FromBrowserContext(_contents->GetBrowserContext()));
  DevToolsWindow::OpenDevToolsWindow(_contents.get(), DevToolsToggleAction::Show(),
                                     DevToolsOpenedByAction::kMainMenuOrMainShortcut);
}
- (void)find:(NSString*)text forward:(BOOL)forward findNext:(BOOL)findNext {
  if (!_contents) {
    return;
  }
  if (auto* helper = find_in_page::FindTabHelper::FromWebContents(_contents.get())) {
    helper->StartFinding(base::SysNSStringToUTF16(text), forward,
                         /*case_sensitive=*/false, /*find_match=*/true);
  }
}
- (void)stopFinding {
  if (!_contents) {
    return;
  }
  if (auto* helper = find_in_page::FindTabHelper::FromWebContents(_contents.get())) {
    helper->StopFinding(find_in_page::SelectionAction::kKeep);
  }
}
// Opens an extension's popup (or runs its action) for this tab. The extension
// is found by name, else by its position among the pinned extensions. Chrome
// anchors popups to a toolbar button, but Chrome's toolbar lives in the hidden
// browser window; the popup is anchored instead to a small invisible widget at
// the top right of the page, a child window of Brick's window, so the popup
// shows over Brick's page like Chrome shows it over its own.
- (BOOL)pressToolbarExtensionNamed:(NSString*)name index:(NSInteger)index {
  if (!_contents || !_view.window) {
    LOG(ERROR) << "brick: extension button pressed with no page on screen";
    return NO;
  }
  Profile* profile = Profile::FromBrowserContext(_contents->GetBrowserContext());
  Browser* browser = nullptr;
  int tab_index = TabStripModel::kNoTab;
  for (auto& [p, b] : HiddenBrowsers()) {
    int i = b->tab_strip_model()->GetIndexOfWebContents(_contents.get());
    if (i != TabStripModel::kNoTab) {
      browser = b;
      tab_index = i;
    }
  }
  BrowserView* browser_view =
      browser ? BrowserView::GetBrowserViewForBrowser(browser) : nullptr;
  ExtensionsToolbarDesktop* container =
      browser_view && browser_view->toolbar()
          ? browser_view->toolbar()->extensions_container_for_testing()
          : nullptr;
  if (!container) {
    LOG(ERROR) << "brick: no extensions toolbar for this tab";
    return NO;
  }

  // Find the extension: by name, else the pinned one at `index`.
  std::string id;
  const std::string wanted = ToUTF8(name);
  for (const auto& extension :
       extensions::ExtensionRegistry::Get(profile)->enabled_extensions()) {
    if (extension->name() == wanted) {
      id = extension->id();
    }
  }
  if (id.empty()) {
    const auto& pinned = ToolbarActionsModel::Get(profile)->pinned_action_ids();
    if (index >= 0 && static_cast<size_t>(index) < pinned.size()) {
      id = pinned[index];
    }
  }
  ToolbarActionViewModel* action =
      id.empty() ? nullptr
                 : container->GetToolbarViewModel()->GetActionForId(id);
  if (!action) {
    LOG(ERROR) << "brick: no extension named \"" << wanted << "\" (or pinned at "
               << index << ")";
    return NO;
  }

  // The anchor: 32x2 points at the page's top right edge, 8 points in.
  static base::NoDestructor<std::unique_ptr<views::Widget>> anchor_widget;
  std::unique_ptr<views::Widget>& anchor = *anchor_widget;
  NSRect page = [_view convertRect:_view.bounds toView:nil];
  NSRect on_screen = [_view.window
      convertRectToScreen:NSMakeRect(NSMaxX(page) - 40, NSMaxY(page) - 2, 32, 2)];
  if (!anchor) {
    anchor = std::make_unique<views::Widget>();
    views::Widget::InitParams params(
        views::Widget::InitParams::CLIENT_OWNS_WIDGET,
        views::Widget::InitParams::TYPE_POPUP);
    params.opacity = views::Widget::InitParams::WindowOpacity::kTranslucent;
    params.activatable = views::Widget::InitParams::Activatable::kNo;
    params.shadow_type = views::Widget::InitParams::ShadowType::kNone;
    params.name = "BrickExtensionPopupAnchor";
    params.bounds = gfx::ScreenRectFromNSRect(on_screen);
    anchor->Init(std::move(params));
    anchor->SetContentsView(std::make_unique<views::View>());
  } else {
    anchor->SetBounds(gfx::ScreenRectFromNSRect(on_screen));
  }
  NSWindow* anchor_window = anchor->GetNativeWindow().GetNativeNSWindow();
  anchor_window.ignoresMouseEvents = YES;
  if (anchor_window.parentWindow != _view.window) {
    [anchor_window.parentWindow removeChildWindow:anchor_window];
    anchor->ShowInactive();
    [_view.window addChildWindow:anchor_window ordered:NSWindowAbove];
  } else {
    anchor->ShowInactive();
  }

  // Chrome closes a popup when its browser window is clicked; Brick's window
  // isn't a Chrome window, so close it when Brick's window becomes key again.
  static bool observing_key_windows = false;
  if (!observing_key_windows) {
    observing_key_windows = true;
    [NSNotificationCenter.defaultCenter
        addObserverForName:NSWindowDidBecomeKeyNotification
                    object:nil
                     queue:nil
                usingBlock:^(NSNotification* note) {
                  if (!*anchor_widget) {
                    return;
                  }
                  NSWindow* anchor_ns =
                      (*anchor_widget)->GetNativeWindow().GetNativeNSWindow();
                  NSWindow* key = note.object;
                  if (key == anchor_ns || key.parentWindow == anchor_ns) {
                    return;  // the popup itself
                  }
                  for (NSWindow* child in [anchor_ns.childWindows copy]) {
                    if (views::Widget* popup = views::Widget::GetWidgetForNativeWindow(
                            gfx::NativeWindow(child))) {
                      popup->Close();
                    }
                  }
                }];
  }

  // The extension acts on Chrome's active tab: make sure it is this one.
  browser->tab_strip_model()->ActivateTabAt(tab_index);
  container->SetBrickPopupAnchor(id, anchor->GetContentsView());
  LOG(ERROR) << "brick: pressing extension " << id << " (\"" << wanted << "\")";
  {
    // Diagnostics: why Chrome would refuse the click (button off for this page, no popup).
    const int tab_id = sessions::SessionTabHelper::IdForTab(_contents.get()).id();
    const extensions::Extension* ext =
        extensions::ExtensionRegistry::Get(browser->GetProfile())->enabled_extensions().GetByID(id);
    extensions::ExtensionAction* ext_action =
        ext ? extensions::ExtensionActionManager::Get(browser->GetProfile())->GetExtensionAction(*ext)
            : nullptr;
    LOG(ERROR) << "brick: page " << _contents->GetLastCommittedURL().spec()
               << " active=" << (browser->tab_strip_model()->GetActiveWebContents() == _contents.get())
               << " enabled=" << action->IsEnabled(_contents.get())
               << " visible=" << (ext_action && ext_action->GetIsVisible(tab_id))
               << " has_popup=" << (ext_action && ext_action->HasPopup(tab_id));
  }
  action->ExecuteUserAction(
      ToolbarActionViewModel::InvocationSource::kToolbarButton);

  // Diagnostics: report when the popup window appears.
  ReportPopup(anchor_window, base::TimeTicks::Now(), 0);
  return YES;
}

- (void)close {
  if (_closed) {
    return;
  }
  _closed = YES;
  if (!_contents) {
    dispatch_async(dispatch_get_main_queue(), ^{
      [self.delegate tabDidClose:self];
    });
    return;
  }
  for (auto& [profile, browser] : HiddenBrowsers()) {
    int index = browser->tab_strip_model()->GetIndexOfWebContents(_contents.get());
    if (index != TabStripModel::kNoTab) {
      browser->tab_strip_model()->CloseWebContentsAt(index, TabCloseTypes::CLOSE_NONE);
      return;
    }
  }
  _contents->ClosePage();
}

#pragma mark Observer callbacks

- (void)bk_titleChanged {
  if (_contents) {
    [_delegate tab:self didChangeTitle:ToNS(_contents->GetTitle())];
  }
}
- (void)bk_urlChanged {
  if (_contents) {
    GURL url = _contents->GetLastCommittedURL();
    if (url.is_empty()) {
      url = _contents->GetVisibleURL();
    }
    if (!url.is_empty()) {
      [_delegate tab:self didChangeURL:ToNS(url.spec())];
    }
  }
}
- (void)bk_loadingChanged {
  if (_contents) {
    [_delegate tab:self
        didChangeLoading:_contents->IsLoading()
               canGoBack:_contents->GetController().CanGoBack()
            canGoForward:_contents->GetController().CanGoForward()];
  }
}
- (void)bk_faviconChanged:(NSString*)url {
  [_delegate tab:self didChangeFaviconURL:url];
}
- (void)bk_navigationStarted {
  if ([_delegate respondsToSelector:@selector(tabDidStartNavigation:)]) {
    [_delegate tabDidStartNavigation:self];
  }
}
- (void)bk_destroyed {
  _agent.reset();
  TabsByContents().erase(_contents.get());
  if (_contents) {
    OwnedContents().erase(_contents.get());
  }
  _observer.reset();
  _contents = nullptr;
  _closed = YES;
  [_delegate tabDidClose:self];
}

@end

#pragma mark - BKDownloads

@implementation BKDownloads
+ (void)cancelDownloadWithIdentifier:(uint32_t)identifier {
  for (auto& [manager, watcher] : DownloadWatchers()) {
    if (download::DownloadItem* item = manager->GetDownload(identifier)) {
      item->Cancel(/*user_cancel=*/true);
      return;
    }
  }
}
@end
