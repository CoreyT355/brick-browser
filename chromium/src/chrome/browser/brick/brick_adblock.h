// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef CHROME_BROWSER_BRICK_BRICK_ADBLOCK_H_
#define CHROME_BROWSER_BRICK_BRICK_ADBLOCK_H_

#include <string>

#include "content/public/browser/content_browser_client.h"
#include "content/public/browser/global_routing_id.h"

namespace content {
class RenderFrameHost;
class RenderProcessHost;
}  // namespace content

namespace net {
class IsolationInfo;
}

namespace network {
class URLLoaderFactoryBuilder;
}

namespace brick {

// Ad blocking with uBlock Origin's engines (BKAdblock), as in Brick's CEF
// engine. Network requests of Brick's pages go through a loader factory proxy
// that blocks them, answers them with uBlock's stub resources, or strips
// $removeparam parameters; cosmetic filtering, scriptlets and boosts run in
// each renderer (chrome/renderer/brick), which gets the engine's state when it
// starts and whenever it changes. Nothing unless Chrome runs under Brick.

// ChromeContentBrowserClient::WillCreateURLLoaderFactory.
void WillCreateURLLoaderFactory(
    content::RenderFrameHost* frame,
    content::ContentBrowserClient::URLLoaderFactoryType type,
    const net::IsolationInfo& isolation_info,
    network::URLLoaderFactoryBuilder& factory_builder);

// ChromeContentBrowserClient::RenderProcessWillLaunch: sends the renderer the
// blocker state and boosts.
void RenderProcessWillLaunch(content::RenderProcessHost* host);

// brick_engine_mac.mm: tells the Brick tab showing `frame` that a request of
// its page was blocked (BKTabDelegate's -tab:didBlockRequestToURL:). UI thread.
void ReportBlockedRequest(content::GlobalRenderFrameHostId frame,
                          const std::string& url);

}  // namespace brick

#endif  // CHROME_BROWSER_BRICK_BRICK_ADBLOCK_H_
