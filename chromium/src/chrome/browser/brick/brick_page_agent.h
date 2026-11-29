// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef CHROME_BROWSER_BRICK_BRICK_PAGE_AGENT_H_
#define CHROME_BROWSER_BRICK_BRICK_PAGE_AGENT_H_

#include <map>
#include <string>

#include "base/functional/callback.h"
#include "base/memory/scoped_refptr.h"
#include "base/memory/weak_ptr.h"
#include "base/values.h"
#include "content/public/browser/devtools_agent_host_client.h"

namespace content {
class DevToolsAgentHost;
class WebContents;
}  // namespace content

namespace brick {

// One Brick tab's DevTools protocol session with its page, as Brick's CEF
// engine uses (CEF's ExecuteDevToolsMethod): page capture, script with a user
// gesture, trusted text input. No protocol domain is enabled, so the page
// can't tell it is attached.
class PageAgent : public content::DevToolsAgentHostClient {
 public:
  // A command's result, or null when it failed.
  using ResultCallback = base::OnceCallback<void(const base::DictValue*)>;
  explicit PageAgent(content::WebContents* contents);
  PageAgent(const PageAgent&) = delete;
  PageAgent& operator=(const PageAgent&) = delete;
  ~PageAgent() override;

  // Sends a DevTools method to the top-level page.
  void Send(const std::string& method,
            base::DictValue params,
            ResultCallback callback = ResultCallback());

  // content::DevToolsAgentHostClient:
  void DispatchProtocolMessage(content::DevToolsAgentHost* agent_host,
                               base::span<const uint8_t> message) override;
  void AgentHostClosed(content::DevToolsAgentHost* agent_host) override;
  bool IsTrusted() override;
  bool AllowUnsafeOperations() override;
  std::string GetTypeForMetrics() override;

 private:
  scoped_refptr<content::DevToolsAgentHost> host_;
  int next_id_ = 0;
  std::map<int, ResultCallback> pending_;
  base::WeakPtrFactory<PageAgent> weak_factory_{this};
};

}  // namespace brick

#endif  // CHROME_BROWSER_BRICK_BRICK_PAGE_AGENT_H_
