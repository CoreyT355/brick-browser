// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#include "chrome/browser/brick/brick_page_agent.h"

#include <utility>

#include "base/containers/span.h"
#include "base/json/json_reader.h"
#include "base/json/json_writer.h"
#include "base/logging.h"
#include "content/public/browser/devtools_agent_host.h"
#include "content/public/browser/web_contents.h"

namespace brick {

PageAgent::PageAgent(content::WebContents* contents)
    : host_(content::DevToolsAgentHost::GetOrCreateFor(contents)) {
  if (!host_->AttachClient(this)) {
    LOG(ERROR) << "brick: could not attach to the page";
    host_ = nullptr;
  }
}

PageAgent::~PageAgent() {
  if (host_) {
    host_->DetachClient(this);
  }
}

void PageAgent::Send(const std::string& method,
                     base::DictValue params,
                     ResultCallback callback) {
  if (!host_) {
    if (callback) {
      std::move(callback).Run(nullptr);
    }
    return;
  }
  int id = ++next_id_;
  if (callback) {
    pending_[id] = std::move(callback);
  }
  base::DictValue message;
  message.Set("id", id);
  message.Set("method", method);
  message.Set("params", std::move(params));
  std::string json;
  base::JSONWriter::Write(message, &json);
  host_->DispatchProtocolMessage(this, base::as_byte_span(json));
}

void PageAgent::DispatchProtocolMessage(content::DevToolsAgentHost* agent_host,
                                        base::span<const uint8_t> message) {
  std::optional<base::DictValue> parsed = base::JSONReader::ReadDict(
      std::string_view(reinterpret_cast<const char*>(message.data()),
                       message.size()),
      base::JSON_PARSE_RFC);
  if (!parsed) {
    return;
  }
  if (std::optional<int> id = parsed->FindInt("id")) {
    auto it = pending_.find(*id);
    if (it == pending_.end()) {
      return;
    }
    ResultCallback callback = std::move(it->second);
    pending_.erase(it);
    const base::DictValue* result =
        parsed->FindDict("error") ? nullptr : parsed->FindDict("result");
    std::move(callback).Run(result);
    return;
  }
}

void PageAgent::AgentHostClosed(content::DevToolsAgentHost* agent_host) {
  host_ = nullptr;
  std::map<int, ResultCallback> pending;
  pending.swap(pending_);
  for (auto& [id, callback] : pending) {
    std::move(callback).Run(nullptr);
  }
}

bool PageAgent::IsTrusted() {
  return true;  // Brick itself, like CEF's own DevTools calls.
}

bool PageAgent::AllowUnsafeOperations() {
  return true;
}

std::string PageAgent::GetTypeForMetrics() {
  return "Other";  // Chrome only accepts its own client types here.
}

}  // namespace brick
