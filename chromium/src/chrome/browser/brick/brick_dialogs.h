// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef CHROME_BROWSER_BRICK_BRICK_DIALOGS_H_
#define CHROME_BROWSER_BRICK_BRICK_DIALOGS_H_

#include <memory>

#include "components/permissions/permission_prompt.h"

namespace web_modal {
class WebContentsModalDialogHost;
}  // namespace web_modal

namespace content {
class JavaScriptDialogManager;
class WebContents;
}  // namespace content

namespace brick {

// Hosted in Brick, a page's alert / confirm / prompt / "Leave page?" dialogs
// and its permission requests are Brick's own sheets on Brick's window, the
// ones Brick's CEF engine shows: Chrome would show its dialogs and bubbles in
// its hidden browser window, where nobody sees them.
content::JavaScriptDialogManager* GetJavaScriptDialogManager();

std::unique_ptr<permissions::PermissionPrompt> CreatePermissionPrompt(
    content::WebContents* web_contents,
    permissions::PermissionPrompt::Delegate* delegate);

// Chrome's tab-attached dialogs (the sign-in box for HTTP authentication,
// print preview, certificate and device choosers): placed over the tab's page
// in Brick's window, where CEF Brick's Chrome-style page window shows them.
// Null while the page isn't in a window: Chrome's own placement then.
web_modal::WebContentsModalDialogHost* GetModalDialogHost(
    content::WebContents* web_contents);

}  // namespace brick

#endif  // CHROME_BROWSER_BRICK_BRICK_DIALOGS_H_
