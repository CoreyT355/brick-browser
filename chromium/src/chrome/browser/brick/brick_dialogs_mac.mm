// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#include "chrome/browser/brick/brick_dialogs.h"

#import <AppKit/AppKit.h>

#include <algorithm>
#include <map>
#include <string>
#include <variant>
#include <vector>

#include "base/functional/bind.h"
#include "base/memory/raw_ptr.h"
#include "base/memory/weak_ptr.h"
#include "base/logging.h"
#include "base/no_destructor.h"
#include "base/observer_list.h"
#include "base/strings/sys_string_conversions.h"
#include "base/task/single_thread_task_runner.h"
#include "chrome/browser/content_settings/host_content_settings_map_factory.h"
#include "chrome/browser/profiles/profile.h"
#include "components/content_settings/core/browser/host_content_settings_map.h"
#include "components/permissions/permission_request.h"
#include "components/permissions/permission_uma_util.h"
#include "components/permissions/permission_util.h"
#include "components/permissions/request_type.h"
#include "components/web_modal/modal_dialog_host.h"
#include "components/web_modal/web_contents_modal_dialog_host.h"
#include "content/public/browser/javascript_dialog_manager.h"
#include "content/public/browser/render_frame_host.h"
#include "content/public/browser/web_contents.h"
#include "content/public/browser/web_contents_observer.h"
#include "content/public/browser/web_contents_user_data.h"
#include "ui/gfx/mac/coordinate_conversion.h"
#include "ui/gfx/native_ui_types.h"
#include "ui/views/view.h"
#include "ui/views/widget/widget.h"
#include "ui/views/widget/widget_observer.h"
#include "url/gurl.h"
#include "url/origin.h"

namespace brick {

namespace {

NSString* ToNS(const std::string& s) {
  return base::SysUTF8ToNSString(s);
}
NSString* ToNS(const std::u16string& s) {
  return base::SysUTF16ToNSString(s);
}

// The window of the Brick tab showing `contents`, when it is on screen.
NSWindow* VisibleWindowFor(content::WebContents* contents) {
  NSView* view = contents ? contents->GetNativeView().GetNativeNSView() : nil;
  NSWindow* window = view.window;
  return window.isVisible && !view.hiddenOrHasHiddenAncestor ? window : nil;
}

// "example.com" for "https://example.com".
NSString* SiteOf(NSString* origin) {
  NSString* host = [NSURL URLWithString:origin].host;
  return host.length ? host : origin;
}

#pragma mark - JavaScript dialogs

// Native sheet for alert / confirm / prompt / beforeunload, like the CEF
// engine's BKShowDialog.
class DialogManager : public content::JavaScriptDialogManager {
 public:
  void RunJavaScriptDialog(content::WebContents* web_contents,
                           content::RenderFrameHost* render_frame_host,
                           content::JavaScriptDialogType dialog_type,
                           const std::u16string& message_text,
                           const std::u16string& default_prompt_text,
                           DialogClosedCallback callback,
                           bool* did_suppress_message) override {
    *did_suppress_message = false;
    NSString* origin =
        render_frame_host
            ? ToNS(render_frame_host->GetLastCommittedOrigin().Serialize())
            : @"";
    Show(web_contents, origin, ToNS(message_text), @"OK",
         dialog_type != content::JAVASCRIPT_DIALOG_TYPE_ALERT,
         dialog_type == content::JAVASCRIPT_DIALOG_TYPE_PROMPT
             ? ToNS(default_prompt_text)
             : nil,
         std::move(callback));
  }

  void RunBeforeUnloadDialog(content::WebContents* web_contents,
                             content::RenderFrameHost* render_frame_host,
                             bool is_reload,
                             DialogClosedCallback callback) override {
    Show(web_contents, @"",
         is_reload ? @"Reload this page? Changes you made may not be saved."
                   : @"Leave this page? Changes you made may not be saved.",
         is_reload ? @"Reload" : @"Leave", YES, nil, std::move(callback));
  }

  void CancelDialogs(content::WebContents* web_contents,
                     bool reset_state) override {
    std::vector<int> ids;
    for (auto& [id, open] : open_) {
      if (open.contents == web_contents) {
        ids.push_back(id);
      }
    }
    for (int id : ids) {
      Open open = std::move(open_[id]);
      open_.erase(id);
      [open.window endSheet:open.alert.window];
      std::move(open.callback).Run(false, std::u16string());
    }
  }

 private:
  struct Open {
    raw_ptr<content::WebContents> contents = nullptr;
    NSAlert* __strong alert = nil;
    NSWindow* __strong window = nil;
    DialogClosedCallback callback;
  };

  void Show(content::WebContents* contents,
            NSString* origin,
            NSString* message,
            NSString* ok_title,
            BOOL has_cancel,
            NSString* prompt_default,
            DialogClosedCallback callback) {
    NSString* site = origin.length ? SiteOf(origin) : @"";
    NSAlert* alert = [[NSAlert alloc] init];
    alert.messageText = site.length
                            ? [NSString stringWithFormat:@"%@ says", site]
                            : @"This page says";
    alert.informativeText = message ?: @"";
    [alert addButtonWithTitle:ok_title];
    if (has_cancel) {
      [alert addButtonWithTitle:@"Cancel"];
    }
    NSTextField* field = nil;
    if (prompt_default) {
      field = [[NSTextField alloc] initWithFrame:NSMakeRect(0, 0, 280, 24)];
      field.stringValue = prompt_default;
      alert.accessoryView = field;
    }
    NSWindow* window = VisibleWindowFor(contents);
    int id = ++next_id_;
    open_[id] = Open{contents, alert, window, std::move(callback)};
    base::WeakPtr<DialogManager> weak = weak_factory_.GetWeakPtr();
    void (^finish)(NSModalResponse) = ^(NSModalResponse response) {
      if (weak) {
        weak->Finish(id, response == NSAlertFirstButtonReturn,
                     field ? field.stringValue : @"");
      }
    };
    if (window) {
      [alert beginSheetModalForWindow:window completionHandler:finish];
      if (field) {
        [alert.window makeFirstResponder:field];
      }
    } else {
      finish([alert runModal]);
    }
  }

  void Finish(int id, bool ok, NSString* text) {
    auto it = open_.find(id);
    if (it == open_.end()) {
      return;  // canceled
    }
    DialogClosedCallback callback = std::move(it->second.callback);
    open_.erase(it);
    std::move(callback).Run(ok, base::SysNSStringToUTF16(text ?: @""));
  }

  int next_id_ = 0;
  std::map<int, Open> open_;
  base::WeakPtrFactory<DialogManager> weak_factory_{this};
};

#pragma mark - Permissions

// Remembered answers: "profile path|origin|phrase" -> allow. Kept until Brick
// quits, like the CEF engine's.
NSMutableDictionary<NSString*, NSNumber*>* PermissionMemory() {
  static NSMutableDictionary<NSString*, NSNumber*>* memory =
      [NSMutableDictionary dictionary];
  return memory;
}

// What the site wants, in the CEF engine's words.
NSString* Phrase(const permissions::PermissionRequest& request) {
  using permissions::RequestType;
  switch (request.request_type()) {
    case RequestType::kGeolocation:
      return @"know your location";
    case RequestType::kNotifications:
      return @"show notifications";
    case RequestType::kClipboard:
      return @"see what you copy to the clipboard";
    case RequestType::kCameraStream:
      return @"use your camera";
    case RequestType::kMicStream:
      return @"use your microphone";
    case RequestType::kMidiSysex:
      return @"use your MIDI devices";
    case RequestType::kKeyboardLock:
      return @"take over your keyboard";
    case RequestType::kLocalFonts:
      return @"see the fonts you have installed";
    case RequestType::kWindowManagement:
      return @"manage windows on your displays";
    default: {
      // Chrome's own wording for the rest, e.g. "Download multiple files".
      NSString* text = ToNS(request.GetMessageTextFragment());
      return text.length
                 ? [[text substringToIndex:1].lowercaseString
                       stringByAppendingString:[text substringFromIndex:1]]
                 : @"use a feature of your computer";
    }
  }
}

class PermissionPrompt : public permissions::PermissionPrompt {
 public:
  PermissionPrompt(content::WebContents* contents, Delegate* delegate)
      : contents_(contents), delegate_(delegate->GetWeakPtr()) {
    Profile* profile =
        Profile::FromBrowserContext(contents->GetBrowserContext());
    // In-memory profiles never remember.
    NSString* profile_key =
        profile->IsOffTheRecord() ? @"" : ToNS(profile->GetPath().value());
    NSString* origin = ToNS(url::Origin::Create(delegate->GetRequestingOrigin()).Serialize());
    NSMutableArray<NSString*>* parts = [NSMutableArray array];
    for (const auto& request : delegate->Requests()) {
      NSString* phrase = Phrase(*request);
      if (![parts containsObject:phrase]) {
        [parts addObject:phrase];
      }
      types_.push_back(request->GetContentSettingsType());
    }
    NSString* phrase = [parts componentsJoinedByString:@" and "];
    requesting_ = delegate->GetRequestingOrigin();
    embedding_ = delegate->GetEmbeddingOrigin();
    profile_ = profile->GetWeakPtr();

    BOOL can_remember = profile_key.length > 0;
    NSString* key =
        [NSString stringWithFormat:@"%@|%@|%@", profile_key, origin, phrase];
    NSNumber* known = can_remember ? PermissionMemory()[key] : nil;
    if (known) {
      // Not from inside Chrome's ShowPrompt: on the next turn.
      BOOL allow = known.boolValue;
      base::SingleThreadTaskRunner::GetCurrentDefault()->PostTask(
          FROM_HERE, base::BindOnce(&PermissionPrompt::Decide,
                                    weak_factory_.GetWeakPtr(), allow));
      return;
    }
    delegate->SetPromptShown();

    NSAlert* alert = [[NSAlert alloc] init];
    alert.messageText = [NSString
        stringWithFormat:@"“%@” wants to %@", SiteOf(origin), phrase];
    alert.informativeText = @"Only allow this if you trust the site.";
    [alert addButtonWithTitle:@"Allow"];
    [alert addButtonWithTitle:@"Block"];
    alert.showsSuppressionButton = can_remember;
    alert.suppressionButton.title = @"Remember until I quit Brick";
    alert_ = alert;
    base::WeakPtr<PermissionPrompt> weak = weak_factory_.GetWeakPtr();
    void (^finish)(NSModalResponse) = ^(NSModalResponse response) {
      if (response == NSModalResponseAbort || response == NSModalResponseStop) {
        return;  // closed by Brick (the request went away)
      }
      BOOL allow = response == NSAlertFirstButtonReturn;
      if (can_remember &&
          alert.suppressionButton.state == NSControlStateValueOn) {
        PermissionMemory()[key] = @(allow);
      }
      if (weak) {
        weak->Decide(allow);
      }
    };
    window_ = VisibleWindowFor(contents);
    if (window_) {
      [alert beginSheetModalForWindow:window_ completionHandler:finish];
    } else {
      // Not from inside Chrome's ShowPrompt.
      base::SingleThreadTaskRunner::GetCurrentDefault()->PostTask(
          FROM_HERE, base::BindOnce(
                         [](NSAlert* alert, void (^finish)(NSModalResponse)) {
                           finish([alert runModal]);
                         },
                         alert, finish));
    }
  }

  ~PermissionPrompt() override {
    if (alert_ && window_ && alert_.window.sheetParent) {
      [window_ endSheet:alert_.window returnCode:NSModalResponseAbort];
    }
  }

  // permissions::PermissionPrompt:
  bool UpdateAnchor() override { return true; }
  TabSwitchingBehavior GetTabSwitchingBehavior() override {
    return kKeepPromptAlive;  // the sheet stays on Brick's window
  }
  permissions::PermissionPromptDisposition GetPromptDisposition()
      const override {
    return permissions::PermissionPromptDisposition::CUSTOM_MODAL_DIALOG;
  }
  bool IsAskPrompt() const override { return true; }
  std::optional<gfx::Rect> GetViewBoundsInScreen() const override {
    return std::nullopt;
  }
  std::vector<permissions::ElementAnchoredBubbleVariant> GetPromptVariants()
      const override {
    return {};
  }
  std::optional<permissions::feature_params::PermissionElementPromptPosition>
  GetPromptPosition() const override {
    return std::nullopt;
  }

 private:
  // Allow lasts this visit (Chrome's "Allow this time") where Chrome supports
  // it; Block isn't stored in Chrome's settings, so the site asks again next
  // time, as in the CEF engine. "Remember until I quit Brick" is Brick's own
  // memory above.
  void Decide(bool allow) {
    if (!delegate_) {
      return;
    }
    delegate_->SetDecisionTime();
    if (allow) {
      bool once = !types_.empty();
      for (ContentSettingsType type : types_) {
        once = once && permissions::PermissionUtil::DoesSupportTemporaryGrants(type);
      }
      if (once) {
        delegate_->AcceptThisTime(/*prompt_options=*/std::monostate());
      } else {
        delegate_->Accept(/*prompt_options=*/std::monostate());
      }
      return;
    }
    std::vector<ContentSettingsType> types = types_;
    GURL requesting = requesting_, embedding = embedding_;
    base::WeakPtr<Profile> profile = profile_;
    delegate_->Deny(/*prompt_options=*/std::monostate());  // deletes this
    base::SingleThreadTaskRunner::GetCurrentDefault()->PostTask(
        FROM_HERE, base::BindOnce(
                       [](base::WeakPtr<Profile> profile,
                          std::vector<ContentSettingsType> types, GURL requesting,
                          GURL embedding) {
                         if (!profile) {
                           return;
                         }
                         HostContentSettingsMap* map =
                             HostContentSettingsMapFactory::GetForProfile(
                                 profile.get());
                         for (ContentSettingsType type : types) {
                           if (map->GetContentSetting(requesting, embedding,
                                                      type) ==
                               CONTENT_SETTING_BLOCK) {
                             map->SetContentSettingDefaultScope(
                                 requesting, embedding, type,
                                 CONTENT_SETTING_DEFAULT);
                           }
                         }
                       },
                       profile, std::move(types), requesting, embedding));
  }

  raw_ptr<content::WebContents> contents_;
  base::WeakPtr<Delegate> delegate_;
  std::vector<ContentSettingsType> types_;
  GURL requesting_;
  GURL embedding_;
  base::WeakPtr<Profile> profile_;
  NSAlert* __strong alert_ = nil;
  NSWindow* __strong window_ = nil;
  base::WeakPtrFactory<PermissionPrompt> weak_factory_{this};
};

}  // namespace

content::JavaScriptDialogManager* GetJavaScriptDialogManager() {
  static base::NoDestructor<DialogManager> manager;
  return manager.get();
}

std::unique_ptr<permissions::PermissionPrompt> CreatePermissionPrompt(
    content::WebContents* web_contents,
    permissions::PermissionPrompt::Delegate* delegate) {
  return std::make_unique<PermissionPrompt>(web_contents, delegate);
}

// For BKEngine's rememberedPermissions (declared in brick_engine_mac.mm).
NSArray<NSDictionary<NSString*, id>*>* RememberedPermissions() {
  NSMutableArray* list = [NSMutableArray array];
  for (NSString* key in PermissionMemory()) {
    NSArray<NSString*>* parts = [key componentsSeparatedByString:@"|"];
    if (parts.count < 3) {
      continue;
    }
    [list addObject:@{
      @"key" : key,
      @"profilePath" : parts[0],
      @"origin" : parts[1],
      @"phrase" : parts[2],
      @"allow" : PermissionMemory()[key],
    }];
  }
  return list;
}

void ForgetPermission(NSString* key) {
  if (key) {
    [PermissionMemory() removeObjectForKey:key];
  }
}

void ForgetAllPermissions() {
  [PermissionMemory() removeAllObjects];
}

#pragma mark - Tab-attached dialogs

namespace {

// Chrome's Mac dialogs must belong to a Chrome views window, and Brick's
// window is AppKit's own. So each tab with a dialog gets a transparent,
// click-through views window over its page, a child window of Brick's window
// (it moves with it), and Chrome's dialogs are its children: centred at the
// top of the page, at most its size, as in Chrome.
class ModalHost : public content::WebContentsUserData<ModalHost>,
                  public web_modal::WebContentsModalDialogHost,
                  public views::WidgetObserver,
                  public content::WebContentsObserver {
 public:
  ModalHost(const ModalHost&) = delete;
  ModalHost& operator=(const ModalHost&) = delete;
  ~ModalHost() override { Shutdown(); }

  // content::WebContentsObserver: while the tab's other helpers (the sign-in
  // dialog's among them) are still there to close their dialogs.
  void WebContentsDestroyed() override { Shutdown(); }

  // Null while the page isn't in a window.
  ModalHost* Prepare() {
    NSView* page = PageView();
    if (shut_down_ || !page.window) {
      return nullptr;
    }
    if (!widget_) {
      widget_ = new views::Widget();
      widget_->AddObserver(this);
      views::Widget::InitParams params(
          views::Widget::InitParams::NATIVE_WIDGET_OWNS_WIDGET,
          views::Widget::InitParams::TYPE_WINDOW_FRAMELESS);
      params.opacity = views::Widget::InitParams::WindowOpacity::kTranslucent;
      params.activatable = views::Widget::InitParams::Activatable::kNo;
      params.shadow_type = views::Widget::InitParams::ShadowType::kNone;
      params.name = "BrickDialogHost";
      widget_->Init(std::move(params));
      widget_->SetContentsView(std::make_unique<views::View>());
      widget_->GetNativeWindow().GetNativeNSWindow().ignoresMouseEvents = YES;
      // Follow the page as Brick lays it out (window resizes, split, sidebar).
      base::WeakPtr<ModalHost> weak = weak_factory_.GetWeakPtr();
      frame_observer_ = [NSNotificationCenter.defaultCenter
          addObserverForName:NSViewFrameDidChangeNotification
                      object:page
                       queue:nil
                  usingBlock:^(NSNotification*) {
                    if (weak) {
                      weak->Layout();
                    }
                  }];
    }
    Layout();
    return this;
  }

  // web_modal::WebContentsModalDialogHost:
  gfx::NativeView GetHostView() const override {
    return widget_ ? widget_->GetNativeView() : gfx::NativeView();
  }
  gfx::Point GetDialogPosition(const gfx::Size& size) override {
    gfx::Size host = GetMaximumDialogSize();
    return gfx::Point(std::max(0, (host.width() - size.width()) / 2), 0);
  }
  gfx::Size GetMaximumDialogSize() override {
    NSView* page = PageView();
    return gfx::Size(static_cast<int>(NSWidth(page.bounds)),
                     static_cast<int>(NSHeight(page.bounds)));
  }
  void AddObserver(web_modal::ModalDialogHostObserver* observer) override {
    observers_.AddObserver(observer);
  }
  void RemoveObserver(web_modal::ModalDialogHostObserver* observer) override {
    observers_.RemoveObserver(observer);
  }
  void NotifyPositionRequiresUpdate() override {
    for (web_modal::ModalDialogHostObserver& observer : observers_) {
      observer.OnPositionRequiresUpdate();
    }
  }

  // views::WidgetObserver:
  void OnWidgetDestroying(views::Widget* widget) override {
    widget->RemoveObserver(this);
    widget_ = nullptr;
  }

 private:
  friend class content::WebContentsUserData<ModalHost>;
  explicit ModalHost(content::WebContents* contents)
      : content::WebContentsUserData<ModalHost>(*contents),
        content::WebContentsObserver(contents) {}

  void Shutdown() {
    shut_down_ = true;
    if (frame_observer_) {
      [NSNotificationCenter.defaultCenter removeObserver:frame_observer_];
      frame_observer_ = nil;
    }
    for (web_modal::ModalDialogHostObserver& observer : observers_) {
      observer.OnHostDestroying();
    }
    if (widget_) {
      widget_->RemoveObserver(this);
      widget_.ExtractAsDangling()->Close();
    }
  }

  NSView* PageView() {
    return GetWebContents().GetNativeView().GetNativeNSView();
  }

  // Over the page, a child window of the window the page is in now.
  void Layout() {
    NSView* page = PageView();
    NSWindow* window = page.window;
    if (!widget_ || !window) {
      return;
    }
    NSRect rect =
        [window convertRectToScreen:[page convertRect:page.bounds toView:nil]];
    widget_->SetBounds(gfx::ScreenRectFromNSRect(rect));
    NSWindow* overlay = widget_->GetNativeWindow().GetNativeNSWindow();
    if (overlay.parentWindow != window) {
      [overlay.parentWindow removeChildWindow:overlay];
      widget_->ShowInactive();
      [window addChildWindow:overlay ordered:NSWindowAbove];
    }
    for (web_modal::ModalDialogHostObserver& observer : observers_) {
      observer.OnPositionRequiresUpdate();
    }
  }

  raw_ptr<views::Widget> widget_ = nullptr;
  id frame_observer_ = nil;
  bool shut_down_ = false;
  base::ObserverList<web_modal::ModalDialogHostObserver> observers_;
  base::WeakPtrFactory<ModalHost> weak_factory_{this};

  WEB_CONTENTS_USER_DATA_KEY_DECL();
};

WEB_CONTENTS_USER_DATA_KEY_IMPL(ModalHost);

}  // namespace

web_modal::WebContentsModalDialogHost* GetModalDialogHost(
    content::WebContents* web_contents) {
  return ModalHost::GetOrCreateForWebContents(web_contents)->Prepare();
}

}  // namespace brick
