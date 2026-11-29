// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef CHROME_BROWSER_BRICK_BRICK_PAGE_HOST_H_
#define CHROME_BROWSER_BRICK_BRICK_PAGE_HOST_H_

#include "chrome/common/brick/brick_page.mojom-forward.h"
#include "mojo/public/cpp/bindings/pending_receiver.h"

namespace content {
class NavigationThrottleRegistry;
class RenderFrameHost;
}

namespace brick {

// Connects a frame's page scripts (chrome/renderer/brick) to the Brick tab
// showing it. Ignored unless Chrome runs under Brick's app.
void BindPageHost(content::RenderFrameHost* frame,
                  mojo::PendingReceiver<mojom::PageHost> receiver);

// Lets Brick open a link the user clicked in Peek instead of in the tab (the
// CEF engine's OnBeforeBrowse). Nothing unless Chrome runs under Brick's app.
void AddNavigationThrottles(content::NavigationThrottleRegistry& registry);

}  // namespace brick

#endif  // CHROME_BROWSER_BRICK_BRICK_PAGE_HOST_H_
