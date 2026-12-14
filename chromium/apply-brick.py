#!/usr/bin/env python3
"""Applies Brick's changes to a plain Chromium 159 checkout (chromium/src).

Usage: python3 -I apply-brick.py <chromium checkout>/src
Copies the new Brick files from src/ next to this script and edits Chromium's own files in place. Each edit is skipped when it is
already there, so the script can be run again. Exits non-zero when an anchor is missing.
"""
import os
import shutil
import sys

SRC = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
# Brick's repository (this script lives in its chromium/ folder).
REPO = os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
HEADER = os.path.join(REPO, "Sources", "BrickEngine", "include", "BrickEngine.h")
MISSING = []


def edit(path, old, new, marker):
    full = os.path.join(SRC, path)
    if not os.path.exists(full):
        MISSING.append(path)
        print(f"MISSING FILE: {path}")
        return
    text = open(full, encoding="utf-8").read()
    if marker in text:
        print(f"already: {path} ({marker})")
        return
    if old not in text:
        MISSING.append(path)
        print(f"MISSING: {path}: {old[:70]!r}")
        return
    open(full, "w", encoding="utf-8").write(text.replace(old, new, 1))
    print(f"edited:  {path}")


# Extension popups anchor to Brick's anchor over its page when there is one.
TOOLBAR = "chrome/browser/ui/views/extensions/extensions_toolbar_desktop"
edit(TOOLBAR + ".h",
     "  views::BubbleAnchor GetReferenceButtonForPopup(\n"
     "      const extensions::ExtensionId& action_id) override;\n",
     "  views::BubbleAnchor GetReferenceButtonForPopup(\n"
     "      const extensions::ExtensionId& action_id) override;\n"
     "  // Brick: anchors `action_id`'s popup to `anchor` (over Brick's page), or\n"
     "  // back to the toolbar button when `anchor` is null.\n"
     "  void SetBrickPopupAnchor(const std::string& action_id, views::View* anchor);\n",
     "SetBrickPopupAnchor")
edit(TOOLBAR + ".h",
     "  // Popped-out extension, if any.\n",
     "  // Brick: anchors that popups go to, by action id.\n"
     "  std::map<std::string, raw_ptr<views::View>> brick_popup_anchors_;\n"
     "\n"
     "  // Popped-out extension, if any.\n",
     "brick_popup_anchors_")
edit(TOOLBAR + ".cc",
     "views::BubbleAnchor ExtensionsToolbarDesktop::GetReferenceButtonForPopup(\n"
     "    const extensions::ExtensionId& action_id) {\n",
     "void ExtensionsToolbarDesktop::SetBrickPopupAnchor(\n"
     "    const std::string& action_id,\n"
     "    views::View* anchor) {\n"
     "  if (anchor) {\n"
     "    brick_popup_anchors_[action_id] = anchor;\n"
     "  } else {\n"
     "    brick_popup_anchors_.erase(action_id);\n"
     "  }\n"
     "}\n"
     "\n"
     "views::BubbleAnchor ExtensionsToolbarDesktop::GetReferenceButtonForPopup(\n"
     "    const extensions::ExtensionId& action_id) {\n"
     "  auto brick = brick_popup_anchors_.find(action_id);\n"
     "  if (brick != brick_popup_anchors_.end() && brick->second->IsDrawn()) {\n"
     "    return views::BubbleAnchor(brick->second.get());\n"
     "  }\n",
     "void ExtensionsToolbarDesktop::SetBrickPopupAnchor")
print("done")

# ---- Brick's own app on top of Chromium (hosted mode) ----
import re
for rel in ["chrome/browser/brick/brick_host.h", "chrome/browser/brick/brick_host.cc",
            "chrome/browser/brick/brick_engine_mac.mm"]:
    os.makedirs(os.path.dirname(os.path.join(SRC, rel)), exist_ok=True)
    shutil.copyfile(os.path.join(HERE, "src", rel), os.path.join(SRC, rel))
    print(f"copied:  {rel}")

# Brick's engine header, with every class and notification exported from the framework.
header = open(os.path.join(sys.argv[2] if len(sys.argv) > 2 else
                           HEADER),
              encoding="utf-8").read()
header = header.replace("@interface ", "__attribute__((visibility(\"default\"))) @interface ")
header = header.replace("FOUNDATION_EXPORT NSNotificationName", "__attribute__((visibility(\"default\"))) FOUNDATION_EXPORT NSNotificationName")
header = header.replace("extern NSNotificationName", "__attribute__((visibility(\"default\"))) extern NSNotificationName")
# BKApplication is Chrome's application class underneath.
header = header.replace("#import <AppKit/AppKit.h>",
                        "#import <AppKit/AppKit.h>\n#import \"chrome/browser/chrome_browser_application_mac.h\"")
header = header.replace("@interface BKApplication : NSApplication", "@interface BKApplication : BrowserCrApplication")
open(os.path.join(SRC, "chrome/browser/brick/BrickEngine.h"), "w", encoding="utf-8").write(header)
print("written: chrome/browser/brick/BrickEngine.h")

edit("chrome/browser/BUILD.gn",
     '      "app_controller_mac.mm",\n',
     '      "app_controller_mac.mm",\n'
     '      "brick/BrickEngine.h",\n'
     '      "brick/brick_engine_mac.mm",\n'
     '      "brick/brick_host.cc",\n'
     '      "brick/brick_host.h",\n',
     "brick/brick_engine_mac.mm")

edit("chrome/app/framework.exports",
     "_ChromeMain\n",
     "_ChromeMain\n"
     "# Brick: BrickEngine's classes and notifications (Brick's Swift app links the framework).\n"
     "_OBJC_CLASS_$_BK*\n"
     "_OBJC_METACLASS_$_BK*\n"
     "_BKDownloadDidUpdateNotification\n",
     "_OBJC_CLASS_$_BK*")

# Hosted: Brick's AppDelegate stays the application delegate; Chrome builds no main menu.
edit("chrome/browser/app_controller_mac.mm",
     "    AppController* sharedController = [[AppController alloc] init];\n"
     "    NSApp.delegate = sharedController;\n"
     "    return sharedController;\n"
     "  }();\n"
     "\n"
     "  CHECK_NE(nil, sharedController);\n"
     "  CHECK_EQ(NSApp.delegate, sharedController);\n",
     "    AppController* sharedController = [[AppController alloc] init];\n"
     "    if (!brick::IsHosted()) {  // Brick: its own app delegate stays\n"
     "      NSApp.delegate = sharedController;\n"
     "    }\n"
     "    return sharedController;\n"
     "  }();\n"
     "\n"
     "  CHECK_NE(nil, sharedController);\n"
     "  CHECK(brick::IsHosted() || NSApp.delegate == sharedController);\n",
     "Brick: its own app delegate stays")
edit("chrome/browser/app_controller_mac.mm",
     '#import "chrome/browser/app_controller_mac.h"\n',
     '#import "chrome/browser/app_controller_mac.h"\n'
     '#include "chrome/browser/brick/brick_host.h"\n',
     'brick/brick_host.h')
edit("chrome/browser/chrome_browser_main_mac.mm",
     "  CHECK_EQ(nil, NSApp.delegate);\n"
     "  AppController* app_controller = AppController.sharedController;\n"
     "  CHECK_NE(nil, NSApp.delegate);\n"
     "\n"
     "  chrome::BuildMainMenu(NSApp, app_controller,\n"
     "                        l10n_util::GetStringUTF16(IDS_PRODUCT_NAME),\n"
     "                        /*is_pwa=*/false,\n"
     "                        /*is_rtl=*/base::i18n::IsRTL());\n"
     "  [app_controller mainMenuCreated];\n",
     "  // Brick: when hosted, Brick's app delegate and main menu stay.\n"
     "  CHECK(brick::IsHosted() || NSApp.delegate == nil);\n"
     "  AppController* app_controller = AppController.sharedController;\n"
     "  CHECK_NE(nil, NSApp.delegate);\n"
     "\n"
     "  if (!brick::IsHosted()) {\n"
     "    chrome::BuildMainMenu(NSApp, app_controller,\n"
     "                          l10n_util::GetStringUTF16(IDS_PRODUCT_NAME),\n"
     "                          /*is_pwa=*/false,\n"
     "                          /*is_rtl=*/base::i18n::IsRTL());\n"
     "    [app_controller mainMenuCreated];\n"
     "  }\n",
     "Brick: when hosted")
edit("chrome/browser/chrome_browser_main_mac.mm",
     '#include "chrome/browser/chrome_browser_main_mac.h"\n',
     '#include "chrome/browser/chrome_browser_main_mac.h"\n'
     '#include "chrome/browser/brick/brick_host.h"\n',
     'brick/brick_host.h')

# Hosted: Chrome's (hidden) browser window never shows the page; Brick's window does.
edit("chrome/browser/ui/views/frame/browser_view.cc",
     "      multi_contents_view_->GetActiveContentsView()->SetWebContents(\n"
     "          new_contents);\n"
     "    }\n",
     "      multi_contents_view_->GetActiveContentsView()->SetWebContents(\n"
     "          brick::IsHosted() ? nullptr : new_contents);  // Brick\n"
     "    }\n",
     "brick::IsHosted() ? nullptr : new_contents")
edit("chrome/browser/ui/views/frame/browser_view.cc",
     '#include "chrome/browser/ui/views/frame/browser_view.h"\n',
     '#include "chrome/browser/ui/views/frame/browser_view.h"\n'
     '#include "chrome/browser/brick/brick_host.h"\n',
     'brick/brick_host.h')
print("hosted mode done")

# Hosted: Chrome's browser windows hold Brick's tabs and never show (DevTools windows still do).
edit("chrome/browser/ui/views/frame/browser_view.cc",
     "void BrowserView::Show() {\n",
     "void BrowserView::Show() {\n"
     "  if (brick::IsHosted() && browser_->GetType() != BrowserWindowInterface::TYPE_DEVTOOLS) {\n"
     "    return;  // Brick: pages are shown in Brick's windows\n"
     "  }\n",
     "Brick: pages are shown in Brick's windows")
edit("chrome/browser/ui/views/frame/browser_view.cc",
     "void BrowserView::ShowInactive() {\n",
     "void BrowserView::ShowInactive() {\n"
     "  if (brick::IsHosted() && browser_->GetType() != BrowserWindowInterface::TYPE_DEVTOOLS) {\n"
     "    return;  // Brick\n"
     "  }\n",
     "void BrowserView::ShowInactive() {\n  if (brick::IsHosted()")
print("hidden windows done")

# Hosted: unhandled page keys go to Brick's menu, never back to the page (that looped forever).
edit("chrome/browser/ui/views/frame/browser_view.cc",
     "bool BrowserView::HandleKeyboardEvent(const NativeWebKeyboardEvent& event) {\n",
     "bool BrowserView::HandleKeyboardEvent(const NativeWebKeyboardEvent& event) {\n"
     "  if (brick::IsHosted()) {\n"
     "    return brick::HandleUnhandledKeyboardEvent(event);  // Brick\n"
     "  }\n",
     "brick::HandleUnhandledKeyboardEvent(event);  // Brick")
print("keys done")

edit("chrome/browser/chrome_browser_main_mac.mm",
     "  // Brick: when hosted, Brick's app delegate and main menu stay.\n",
     "  // Brick: when hosted, Brick's app delegate and main menu stay, and Brick\n"
     "  // keeps Chrome running until it quits.\n"
     "  if (brick::IsHosted()) {\n"
     "    brick::KeepChromeAlive();\n"
     "  }\n",
     "brick::KeepChromeAlive();")
print("keep alive done")


# Hosted in Brick, Chrome's toolbar is never on screen, so an animation in it
# may never finish; Chrome would queue the popup behind it forever. Show the
# popup straight away instead.
edit(TOOLBAR + ".cc",
     '#include "base/feature_list.h"\n',
     '#include "base/feature_list.h"\n'
     '#include "base/logging.h"\n'
     '#include "chrome/browser/brick/brick_host.h"\n',
     '#include "chrome/browser/brick/brick_host.h"')
edit(TOOLBAR + ".cc",
     "  UpdateIconVisibility(action_id);\n"
     "  GetAnimatingLayoutManager()->PostOrQueueAction(std::move(closure));\n",
     "  UpdateIconVisibility(action_id);\n"
     "  if (brick::IsHosted()) {\n"
     "    UpdateContainerVisibility();\n"
     "    std::move(closure).Run();  // Brick: don't wait on the hidden toolbar\n"
     "    return;\n"
     "  }\n"
     "  GetAnimatingLayoutManager()->PostOrQueueAction(std::move(closure));\n",
     "don't wait on the hidden toolbar")
print("popout done")

# Brick's engine classes live in Chromium's framework and Brick's Swift app uses
# them, so they're exported. A release build checks every export against this
# list and fails on any it doesn't know.
# They're data, not code, so they sit after _ChromeMain (the check lists exports by address).
edit("chrome/app/framework.order",
     "_ChromeMain\n",
     "_ChromeMain\n\n"
     "# Brick's engine (chrome/browser/brick), used by Brick's Swift app.\n"
     "_BKDownloadDidUpdateNotification\n"
     + "".join(f"_OBJC_CLASS_$_{c}\n_OBJC_METACLASS_$_{c}\n"
               for c in ["BKAdblock", "BKApplication", "BKBoosts", "BKDownloads",
                         "BKEngine", "BKProfile", "BKTab"]),
     "Brick's engine (chrome/browser/brick)")
print("framework order done")

# Brick's private spaces each get their own in-memory profile (an off-the-record
# profile with a unique id). Chrome only
# lets its main incognito profile have browser windows; Brick's tabs live in a
# hidden browser window, so these profiles need one too.
edit("chrome/browser/profiles/profile.cc",
     "  if (*this == PrimaryID() || IsDevTools() ||\n",
     "  if (*this == PrimaryID() || IsDevTools() ||\n"
     "      base::StartsWith(profile_id_, \"Brick::Ephemeral\",  // Brick's private spaces\n"
     "                       base::CompareCase::SENSITIVE) ||\n",
     "Brick's private spaces")
print("private profiles done")

# Brick's DevTools session with each page (page scripts, capture, test input).
for rel in ["chrome/browser/brick/brick_page_agent.h", "chrome/browser/brick/brick_page_agent.cc"]:
    shutil.copyfile(os.path.join(HERE, "src", rel), os.path.join(SRC, rel))
    print(f"copied:  {rel}")
edit("chrome/browser/BUILD.gn",
     '      "brick/brick_host.h",\n',
     '      "brick/brick_host.h",\n'
     '      "brick/brick_page_agent.cc",\n'
     '      "brick/brick_page_agent.h",\n',
     "brick/brick_page_agent.cc")
print("page agent done")

# Brick's page scripts run in the renderer (chrome/renderer/brick) and report to
# Brick's tab over brick.mojom.PageHost.
for rel in ["chrome/common/brick/brick_page.mojom",
            "chrome/renderer/brick/brick_page_observer.h",
            "chrome/renderer/brick/brick_page_observer.cc",
            "chrome/browser/brick/brick_page_host.h"]:
    os.makedirs(os.path.dirname(os.path.join(SRC, rel)), exist_ok=True)
    shutil.copyfile(os.path.join(HERE, "src", rel), os.path.join(SRC, rel))
    print(f"copied:  {rel}")
edit("chrome/common/BUILD.gn",
     '    "chrome_render_frame.mojom",\n',
     '    "brick/brick_page.mojom",\n'
     '    "chrome_render_frame.mojom",\n',
     "brick/brick_page.mojom")
edit("chrome/renderer/BUILD.gn",
     '    "chrome_render_frame_observer.cc",\n',
     '    "brick/brick_page_observer.cc",\n'
     '    "brick/brick_page_observer.h",\n'
     '    "chrome_render_frame_observer.cc",\n',
     "brick/brick_page_observer.cc")
edit("chrome/browser/BUILD.gn",
     '      "brick/brick_page_agent.h",\n',
     '      "brick/brick_page_agent.h",\n'
     '      "brick/brick_page_host.h",\n',
     "brick/brick_page_host.h")
edit("chrome/browser/chrome_browser_interface_binders.cc",
     '#include "chrome/browser/accessibility/accessibility_labels_service.h"\n',
     '#include "chrome/browser/accessibility/accessibility_labels_service.h"\n'
     '#include "chrome/browser/brick/brick_page_host.h"\n'
     '#include "chrome/common/brick/brick_page.mojom.h"\n',
     "brick/brick_page_host.h")
edit("chrome/browser/chrome_browser_interface_binders.cc",
     "  map->Add<image_annotation::mojom::Annotator>(&BindImageAnnotator);\n",
     "  map->Add<image_annotation::mojom::Annotator>(&BindImageAnnotator);\n"
     "  map->Add<brick::mojom::PageHost>(&brick::BindPageHost);  // Brick\n",
     "brick::mojom::PageHost")
edit("chrome/renderer/chrome_content_renderer_client.cc",
     '#include "chrome/renderer/chrome_content_renderer_client.h"\n',
     '#include "chrome/renderer/chrome_content_renderer_client.h"\n'
     '#include "chrome/renderer/brick/brick_page_observer.h"\n',
     "brick/brick_page_observer.h")
edit("chrome/renderer/chrome_content_renderer_client.cc",
     "  new prerender::NoStatePrefetchRenderFrameObserver(render_frame);\n",
     "  new prerender::NoStatePrefetchRenderFrameObserver(render_frame);\n"
     "  // Brick: its page scripts, when Chrome runs under Brick's app.\n"
     "  if (base::CommandLine::ForCurrentProcess()->HasSwitch(\n"
     "          brick::kBrickHostedSwitch)) {\n"
     "    new brick::PageObserver(render_frame);\n"
     "  }\n",
     "new brick::PageObserver(render_frame)")
edit("chrome/browser/chrome_content_browser_client.cc",
     '#include "chrome/browser/browser_process.h"\n',
     '#include "chrome/browser/brick/brick_host.h"\n'
     '#include "chrome/browser/browser_process.h"\n',
     '"chrome/browser/brick/brick_host.h"')
edit("chrome/browser/chrome_content_browser_client.cc",
     "    int child_process_id) {\n"
     "  crash_keys::AppendStringAnnotationsCommandLineSwitch(command_line);\n",
     "    int child_process_id) {\n"
     "  crash_keys::AppendStringAnnotationsCommandLineSwitch(command_line);\n"
     "  // Brick: renderers run Brick's page scripts (chrome/renderer/brick).\n"
     "  if (brick::IsHosted() &&\n"
     "      command_line->GetSwitchValueASCII(switches::kProcessType) ==\n"
     "          switches::kRendererProcess) {\n"
     "    command_line->AppendSwitch(\"brick-hosted\");\n"
     "  }\n",
     'AppendSwitch(\\"brick-hosted\\")' if False else 'command_line->AppendSwitch("brick-hosted")')
print("page scripts done")

# Page dialogs and permission prompts are Brick's own sheets (brick_dialogs_mac.mm):
# Chrome would show them in its hidden browser window.
for rel in ["chrome/browser/brick/brick_dialogs.h", "chrome/browser/brick/brick_dialogs_mac.mm"]:
    shutil.copyfile(os.path.join(HERE, "src", rel), os.path.join(SRC, rel))
    print(f"copied:  {rel}")
edit("chrome/browser/BUILD.gn",
     '      "brick/brick_host.h",\n',
     '      "brick/brick_dialogs.h",\n'
     '      "brick/brick_dialogs_mac.mm",\n'
     '      "brick/brick_host.h",\n',
     "brick/brick_dialogs_mac.mm")
edit("chrome/browser/ui/browser.cc",
     '#include "chrome/browser/ui/browser.h"\n',
     '#include "chrome/browser/brick/brick_dialogs.h"\n'
     '#include "chrome/browser/brick/brick_host.h"\n'
     '#include "chrome/browser/ui/browser.h"\n',
     "brick/brick_dialogs.h")
edit("chrome/browser/ui/browser_web_contents_delegate/browser_web_contents_delegate.cc",
     "    content::WebContents* source) {\n"
     "  return javascript_dialogs::TabModalDialogManager::FromWebContents(source);\n",
     "    content::WebContents* source) {\n"
     "  if (brick::IsHosted()) {\n"
     "    return brick::GetJavaScriptDialogManager();  // Brick's own sheets\n"
     "  }\n"
     "  return javascript_dialogs::TabModalDialogManager::FromWebContents(source);\n",
     "brick::GetJavaScriptDialogManager()")
edit("chrome/browser/ui/views/permissions/permission_prompt_factory.cc",
     '#include "chrome/browser/ui/views/permissions/permission_prompt_factory.h"\n',
     '#include "chrome/browser/brick/brick_dialogs.h"\n'
     '#include "chrome/browser/brick/brick_host.h"\n'
     '#include "chrome/browser/ui/views/permissions/permission_prompt_factory.h"\n',
     "brick/brick_dialogs.h")
edit("chrome/browser/ui/views/permissions/permission_prompt_factory.cc",
     "    permissions::PermissionPrompt::Delegate* delegate) {\n"
     "  if (delegate->ShouldDropCurrentRequestIfCannotShowQuietly() &&\n",
     "    permissions::PermissionPrompt::Delegate* delegate) {\n"
     "  if (brick::IsHosted()) {\n"
     "    return brick::CreatePermissionPrompt(web_contents, delegate);  // Brick\n"
     "  }\n"
     "  if (delegate->ShouldDropCurrentRequestIfCannotShowQuietly() &&\n",
     "brick::CreatePermissionPrompt")
print("dialogs done")

# Peek: a navigation throttle lets Brick open a clicked link in Peek instead.
edit("chrome/browser/chrome_content_browser_client.cc",
     '#include "chrome/browser/brick/brick_host.h"\n',
     '#include "chrome/browser/brick/brick_host.h"\n'
     '#include "chrome/browser/brick/brick_page_host.h"\n',
     '"chrome/browser/brick/brick_page_host.h"')
edit("chrome/browser/chrome_content_browser_client.cc",
     "    content::NavigationThrottleRegistry& registry) {\n"
     "  CreateAndAddChromeThrottlesForNavigation(registry);\n",
     "    content::NavigationThrottleRegistry& registry) {\n"
     "  brick::AddNavigationThrottles(registry);  // Brick: Peek\n"
     "  CreateAndAddChromeThrottlesForNavigation(registry);\n",
     "brick::AddNavigationThrottles(registry)")
print("peek done")

# Ad blocking and boosts (uBlock Origin's engines in JavaScriptCore): a loader factory proxy in the browser, page scripts in the
# renderer. uBlock's wrapper headers come from Brick's repository.
UBO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(
    sys.argv[2] if len(sys.argv) > 2 else
    HEADER)))),
    "Native", "brick-ubo", "include")
# Brick's shared code, not written to Chromium's buffer-safety rules.
for name in ["brick_ubo.h", "brick_site.h"]:
    text = open(os.path.join(UBO, name), encoding="utf-8").read()
    text = text.replace("#pragma once\n",
                        "#pragma once\n"
                        "#pragma clang diagnostic push\n"
                        "#pragma clang diagnostic ignored \"-Wunsafe-buffer-usage\"\n"
                        "#pragma clang diagnostic ignored \"-Wunsafe-buffer-usage-in-libc-call\"\n", 1)
    text += "#pragma clang diagnostic pop\n"
    open(os.path.join(SRC, "chrome/common/brick", name), "w", encoding="utf-8").write(text)
    print(f"copied:  chrome/common/brick/{name}")
for rel in ["chrome/browser/brick/brick_adblock.h", "chrome/browser/brick/brick_adblock_mac.mm",
            "chrome/renderer/brick/brick_renderer.h", "chrome/renderer/brick/brick_renderer.cc"]:
    shutil.copyfile(os.path.join(HERE, "src", rel), os.path.join(SRC, rel))
    print(f"copied:  {rel}")
edit("chrome/browser/BUILD.gn",
     '      "brick/BrickEngine.h",\n',
     '      "brick/BrickEngine.h",\n'
     '      "brick/brick_adblock.h",\n'
     '      "brick/brick_adblock_mac.mm",\n',
     "brick/brick_adblock_mac.mm")
edit("chrome/browser/BUILD.gn",
     '      "IOKit.framework",\n      "LocalAuthentication.framework",\n',
     '      "IOKit.framework",\n      "JavaScriptCore.framework",  # Brick: uBlock Origin\'s engines\n'
     '      "LocalAuthentication.framework",\n',
     "JavaScriptCore.framework")
edit("chrome/renderer/BUILD.gn",
     '    "brick/brick_page_observer.h",\n',
     '    "brick/brick_page_observer.h",\n'
     '    "brick/brick_renderer.cc",\n'
     '    "brick/brick_renderer.h",\n',
     "brick/brick_renderer.cc")
edit("chrome/renderer/BUILD.gn",
     'static_library("renderer") {\n',
     'static_library("renderer") {\n'
     '  if (is_mac) {\n'
     '    frameworks = [ "JavaScriptCore.framework" ]  # Brick: uBlock Origin\'s engines\n'
     '  }\n',
     'frameworks = [ "JavaScriptCore.framework" ]')
edit("chrome/renderer/chrome_content_renderer_client.cc",
     '#include "chrome/renderer/brick/brick_page_observer.h"\n',
     '#include "chrome/renderer/brick/brick_page_observer.h"\n'
     '#include "chrome/renderer/brick/brick_renderer.h"\n',
     "brick/brick_renderer.h")
edit("chrome/renderer/chrome_content_renderer_client.cc",
     "void ChromeContentRendererClient::RenderThreadStarted() {\n"
     "  RenderThread* thread = RenderThread::Get();\n",
     "void ChromeContentRendererClient::RenderThreadStarted() {\n"
     "  RenderThread* thread = RenderThread::Get();\n"
     "  // Brick: ad blocking and boosts state, when Chrome runs under Brick's app.\n"
     "  if (base::CommandLine::ForCurrentProcess()->HasSwitch(\n"
     "          brick::kBrickHostedSwitch)) {\n"
     "    brick::Renderer::Start();\n"
     "  }\n",
     "brick::Renderer::Start()")
edit("chrome/browser/chrome_content_browser_client.cc",
     '#include "chrome/browser/brick/brick_page_host.h"\n',
     '#include "chrome/browser/brick/brick_page_host.h"\n'
     '#include "chrome/browser/brick/brick_adblock.h"\n',
     '"chrome/browser/brick/brick_adblock.h"')
edit("chrome/browser/chrome_content_browser_client.cc",
     "    content::RenderProcessHost* host) {\n"
     "  Profile* profile = Profile::FromBrowserContext(host->GetBrowserContext());\n",
     "    content::RenderProcessHost* host) {\n"
     "  brick::RenderProcessWillLaunch(host);  // Brick: ad blocking and boosts\n"
     "  Profile* profile = Profile::FromBrowserContext(host->GetBrowserContext());\n",
     "brick::RenderProcessWillLaunch(host)")
edit("chrome/browser/chrome_content_browser_client.cc",
     "    scoped_refptr<base::SequencedTaskRunner> navigation_response_task_runner,\n"
     "    bool is_for_network_service) {\n"
     "#if BUILDFLAG(ENABLE_EXTENSIONS_CORE)\n"
     "  auto* web_request_api =\n",
     "    scoped_refptr<base::SequencedTaskRunner> navigation_response_task_runner,\n"
     "    bool is_for_network_service) {\n"
     "  // Brick: its ad blocker sees requests first.\n"
     "  brick::WillCreateURLLoaderFactory(frame, type, isolation_info, factory_builder);\n"
     "#if BUILDFLAG(ENABLE_EXTENSIONS_CORE)\n"
     "  auto* web_request_api =\n",
     "brick::WillCreateURLLoaderFactory(")
print("adblock done")

# Swipe-to-navigate is Brick's own (its page scripts report the swipe and Brick
# animates it); Chrome's history swiper would navigate a second time.
edit("chrome/browser/renderer_host/chrome_render_widget_host_view_mac_delegate.mm",
     '#import "chrome/browser/renderer_host/chrome_render_widget_host_view_mac_delegate.h"\n',
     '#include "chrome/browser/brick/brick_host.h"\n'
     '#import "chrome/browser/renderer_host/chrome_render_widget_host_view_mac_delegate.h"\n',
     "brick/brick_host.h")
edit("chrome/browser/renderer_host/chrome_render_widget_host_view_mac_delegate.mm",
     "- (BOOL)shouldAllowHistorySwiping {\n"
     "  content::WebContents* webContents = self.webContents;\n",
     "- (BOOL)shouldAllowHistorySwiping {\n"
     "  if (brick::IsHosted()) {\n"
     "    return NO;  // Brick: swipes are Brick's own\n"
     "  }\n"
     "  content::WebContents* webContents = self.webContents;\n",
     "swipes are Brick's own")
print("swipe done")

# Hosted in Brick, Chrome's browser windows are never shown, so Chrome's own
# sidebar isn't needed; switched on for them it breaks windows that have no tab
# strip state, such as DevTools (Chrome crashes building them).
print("devtools window done")

# Chrome's automatic picture-in-picture: Chrome pops a playing video out into its own window when its tab is switched
# away from (Brick tells Chrome's hidden tab strip which tab is active), and that page then keeps drawing in the
# background. Brick's Little Window is its own.
edit("chrome/browser/picture_in_picture/auto_picture_in_picture_tab_helper.cc",
     "void AutoPictureInPictureTabHelper::MaybeEnterAutoPictureInPicture() {\n",
     "void AutoPictureInPictureTabHelper::MaybeEnterAutoPictureInPicture() {\n"
     "  if (brick::IsHosted()) {\n"
     "    return;  // Brick: no automatic picture-in-picture\n"
     "  }\n",
     "Brick: no automatic picture-in-picture")
edit("chrome/browser/picture_in_picture/auto_picture_in_picture_tab_helper.cc",
     '#include "chrome/browser/picture_in_picture/auto_picture_in_picture_tab_helper.h"\n',
     '#include "chrome/browser/picture_in_picture/auto_picture_in_picture_tab_helper.h"\n\n'
     '#include "chrome/browser/brick/brick_host.h"\n',
     '"chrome/browser/brick/brick_host.h"')
# Brick: the same for Chrome's per-tab dialog host (tab dialogs ask Browser).
edit("chrome/browser/ui/browser.cc",
     "Browser::GetWebContentsModalDialogHostForTab(\n"
     "    tabs::TabInterface* tab_interface) {\n",
     "Browser::GetWebContentsModalDialogHostForTab(\n"
     "    tabs::TabInterface* tab_interface) {\n"
     "  if (brick::IsHosted()) {  // Brick: over the tab's page in Brick's window\n"
     "    if (auto* host = brick::GetModalDialogHost(tab_interface->GetContents())) {\n"
     "      return host;\n"
     "    }\n"
     "  }\n",
     "brick::GetModalDialogHost(tab_interface->GetContents())")
print("auto picture-in-picture done")

# Chrome's tab-attached dialogs go over the tab's page in Brick's window, not Chrome's hidden browser window.
edit("chrome/browser/ui/web_modal/browser_window_modal_dialog_delegate.cc",
     "BrowserWindowModalDialogDelegate::GetWebContentsModalDialogHost(\n"
     "    content::WebContents* web_contents) {\n",
     "BrowserWindowModalDialogDelegate::GetWebContentsModalDialogHost(\n"
     "    content::WebContents* web_contents) {\n"
     "  if (brick::IsHosted()) {  // Brick: over the tab's page in Brick's window\n"
     "    if (auto* host = brick::GetModalDialogHost(web_contents)) {\n"
     "      return host;\n"
     "    }\n"
     "  }\n",
     "Brick: over the tab's page in Brick's window")
print("tab dialogs done")

# Safe Browsing keeps its lists up to date even though Brick runs with --disable-background-networking (which keeps
# Chrome's other background requests off). The lists need google_api_key in args.gn; without it this changes nothing.
edit("chrome/browser/safe_browsing/db/chrome_sb_protocol_config_provider.cc",
     "  base::CommandLine* cmdline = base::CommandLine::ForCurrentProcess();\n"
     "  return ::safe_browsing::GetSBProtocolConfig(\n"
     "      GetProtocolConfigClientName(),\n"
     "      cmdline->HasSwitch(::switches::kDisableBackgroundNetworking));\n",
     "  // Brick: Safe Browsing updates even with --disable-background-networking.\n"
     "  return ::safe_browsing::GetSBProtocolConfig(GetProtocolConfigClientName(),\n"
     "                                              /*disable_auto_update=*/false);\n",
     "Brick: Safe Browsing updates even with --disable-background-networking")
# Only the lists a public Safe Browsing API key may download: Chromium fetches every list in one request, and the
# Chrome-only ones (binary malware, extension malware, billing, download allowlist) make Google refuse all of it (404).
edit("components/safe_browsing/core/browser/db/sb_local_database_manager.cc",
     "      ListInfo(kSyncOnDesktopBuilds, \"UrlMalBin\", GetUrlMalBinId(),\n"
     "               SB_THREAT_TYPE_URL_BINARY_MALWARE),\n"
     "      ListInfo(kSyncOnDesktopBuilds, \"ChromeExtMalware\",\n"
     "               GetChromeExtMalwareId(), SB_THREAT_TYPE_EXTENSION),\n"
     "      ListInfo(kSyncAlways, \"UrlBilling\", GetUrlBillingId(),\n"
     "               SB_THREAT_TYPE_BILLING),\n"
     "      ListInfo(kSyncOnDesktopBuilds, \"UrlCsdDownloadAllowlist\",\n",
     "      // Brick: Chrome-only lists, which a public API key can't download.\n"
     "      ListInfo(kSyncOnChromeDesktopBuilds, \"UrlMalBin\", GetUrlMalBinId(),\n"
     "               SB_THREAT_TYPE_URL_BINARY_MALWARE),\n"
     "      ListInfo(kSyncOnChromeDesktopBuilds, \"ChromeExtMalware\",\n"
     "               GetChromeExtMalwareId(), SB_THREAT_TYPE_EXTENSION),\n"
     "      ListInfo(kSyncOnChromeDesktopBuilds || kSyncOnIos, \"UrlBilling\",\n"
     "               GetUrlBillingId(), SB_THREAT_TYPE_BILLING),\n"
     "      ListInfo(kSyncOnChromeDesktopBuilds, \"UrlCsdDownloadAllowlist\",\n",
     "Brick: Chrome-only lists, which a public API key can't download")
print("safe browsing done")

# Extension dialogs ("<extension> was added", and others tied to a tab) go over the tab's page in Brick's window.
# Chrome anchors them to its own toolbar or window, which in Brick is hidden off screen.
POST_INSTALL = "chrome/browser/ui/extensions/extension_post_install_dialog.cc"
edit(POST_INSTALL,
     '#include "chrome/browser/profiles/profile.h"\n',
     '#include "chrome/browser/brick/brick_host.h"\n#include "chrome/browser/profiles/profile.h"\n',
     '"chrome/browser/brick/brick_host.h"')
edit(POST_INSTALL,
     "  std::unique_ptr<ui::DialogModel> dialog_model = dialog_model_builder.Build();\n"
     "  ShowDialog(native_window, weak_delegate->model()->extension_id(),\n",
     "  std::unique_ptr<ui::DialogModel> dialog_model = dialog_model_builder.Build();\n"
     "  if (brick::IsHosted()) {  // Brick: over the tab's page in Brick's window\n"
     "    ShowWebModalDialog(web_contents, std::move(dialog_model));\n"
     "    return;\n"
     "  }\n"
     "  ShowDialog(native_window, weak_delegate->model()->extension_id(),\n",
     "Brick: over the tab's page in Brick's window")
DIALOG_UTILS = "chrome/browser/ui/extensions/extension_dialog_utils_views.cc"
edit(DIALOG_UTILS,
     '#include "chrome/browser/ui/browser_window/public/browser_window_interface.h"\n',
     '#include "chrome/browser/brick/brick_host.h"\n'
     '#include "chrome/browser/ui/browser_window/public/browser_window_interface.h"\n',
     '"chrome/browser/brick/brick_host.h"')
edit(DIALOG_UTILS,
     "                std::unique_ptr<ui::DialogModel> dialog_model) {\n"
     "  ExtensionsContainerViews* const container =\n"
     "      GetExtensionsContainerViews(web_contents);\n",
     "                std::unique_ptr<ui::DialogModel> dialog_model) {\n"
     "  if (brick::IsHosted() && web_contents) {  // Brick: over the tab's page in Brick's window\n"
     "    ShowWebModalDialog(web_contents, std::move(dialog_model));\n"
     "    return;\n"
     "  }\n"
     "  ExtensionsContainerViews* const container =\n"
     "      GetExtensionsContainerViews(web_contents);\n",
     "Brick: over the tab's page in Brick's window")
print("extension dialogs done")

# Page full screen stays inside the tab's view, as Chrome does for a captured tab: Chrome's own (hidden) window must
# not go full screen. Brick then fills its window with the page (BKTabDelegate -tab:didChangeFullscreen:).
FULLSCREEN = "chrome/browser/ui/exclusive_access/fullscreen_controller.cc"
edit(FULLSCREEN,
     '#include "base/auto_reset.h"\n',
     '#include "base/auto_reset.h"\n#include "chrome/browser/brick/brick_host.h"\n',
     '"chrome/browser/brick/brick_host.h"')
edit(FULLSCREEN,
     "  if (enter_fullscreen) {\n"
     "    if (web_contents->IsBeingVisiblyCaptured()) {\n",
     "  if (enter_fullscreen) {\n"
     "    if (web_contents->IsBeingVisiblyCaptured() ||\n"
     "        brick::IsHosted()) {  // Brick: full screen inside Brick's window\n",
     "Brick: full screen inside Brick's window")
# Any of Brick's shown tabs may ask, not only the hidden window's active tab (its full screen stays in its view).
edit(FULLSCREEN,
     "  if (web_contents != exclusive_access_manager()\n"
     "                          ->context()\n"
     "                          ->GetWebContentsForExclusiveAccess()) {\n",
     "  if (!brick::IsHosted() &&  // Brick: any shown tab, not just Chrome's active one\n"
     "      web_contents != exclusive_access_manager()\n"
     "                          ->context()\n"
     "                          ->GetWebContentsForExclusiveAccess()) {\n",
     "Brick: any shown tab, not just Chrome's active one")
# A page activating itself (full screen, window.focus()) must not show Chrome's hidden window.
edit("chrome/browser/ui/browser_web_contents_delegate/browser_web_contents_delegate.cc",
     "  browser_->GetTabStripModel()->ActivateTabAt(index);\n"
     "  window_->Activate();\n",
     "  browser_->GetTabStripModel()->ActivateTabAt(index);\n"
     "  if (!brick::IsHosted()) {  // Brick: Chrome's window stays hidden\n"
     "    window_->Activate();\n"
     "  }\n",
     "Brick: Chrome's window stays hidden")
print("page full screen done")


# Right-click menus on pages: Chrome looks for the views window around the page to show its menu, and a page in
# Brick's window has none, so no menu opened. The hidden Chrome window holding the tab stands in (it only supplies
# the menu's colours); the menu still opens over Brick's window at the click.
CONTEXT_MENU = "chrome/browser/ui/cocoa/renderer_context_menu/render_view_context_menu_mac_cocoa.mm"
edit(CONTEXT_MENU,
     '#include "chrome/browser/headless/headless_mode_util.h"\n',
     '#include "chrome/browser/brick/brick_host.h"\n'
     '#include "chrome/browser/headless/headless_mode_util.h"\n'
     '#include "chrome/browser/ui/browser_window/public/browser_window_interface.h"\n'
     '#include "components/tabs/public/tab_interface.h"\n'
     '#include "ui/base/base_window.h"\n',
     '"chrome/browser/brick/brick_host.h"')
edit(CONTEXT_MENU,
     "      source_web_contents_->GetNativeView());\n"
     "\n"
     "  if (!widget || headless::IsHeadlessMode()) {\n",
     "      source_web_contents_->GetNativeView());\n"
     "  if (!widget && brick::IsHosted()) {\n"
     "    // Brick: the page is in Brick's window; use the hidden Chrome window holding its tab.\n"
     "    if (tabs::TabInterface* tab =\n"
     "            tabs::TabInterface::MaybeGetFromContents(source_web_contents_)) {\n"
     "      if (BrowserWindowInterface* browser = tab->GetBrowserWindowInterface();\n"
     "          browser && browser->GetWindow()) {\n"
     "        widget = views::Widget::GetWidgetForNativeWindow(\n"
     "            browser->GetWindow()->GetNativeWindow());\n"
     "      }\n"
     "    }\n"
     "  }\n"
     "\n"
     "  if (!widget || headless::IsHeadlessMode()) {\n",
     "Brick: the page is in Brick's window; use the hidden")
print("context menu done")

if MISSING:
    sys.exit(f"{len(MISSING)} anchors missing")

# 159: page dialogs and tab dialogs moved out of browser.cc.
for path in ["chrome/browser/ui/browser_web_contents_delegate/browser_web_contents_delegate.cc",
             "chrome/browser/ui/web_modal/browser_window_modal_dialog_delegate.cc"]:
    own = '#include "' + path[:-3] + '.h"\n'
    edit(path, own,
         own + '\n#include "chrome/browser/brick/brick_dialogs.h"\n#include "chrome/browser/brick/brick_host.h"\n',
         '"chrome/browser/brick/brick_dialogs.h"')
print("159 includes done")
