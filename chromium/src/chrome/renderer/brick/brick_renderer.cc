// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#include "chrome/renderer/brick/brick_renderer.h"

#include <stdlib.h>

#include "base/functional/bind.h"
#include "base/json/json_reader.h"
#include "base/logging.h"
#include "base/values.h"
#include "chrome/common/brick/brick_site.h"
#include "chrome/common/brick/brick_ubo.h"
#include "content/public/renderer/render_thread.h"
#include "third_party/blink/public/common/associated_interfaces/associated_interface_registry.h"

namespace brick {

namespace {
Renderer* g_renderer = nullptr;
}  // namespace

// static
void Renderer::Start() {
  if (g_renderer) {
    return;
  }
  // Sandboxed renderers can't map JIT memory: JavaScriptCore runs as an
  // interpreter (as in CEF Brick's renderer helper). Before it starts.
  setenv("JSC_useJIT", "0", 1);
  g_renderer = new Renderer();
  content::RenderThread::Get()->AddObserver(g_renderer);
}

// static
Renderer* Renderer::Get() {
  return g_renderer;
}

Renderer::Renderer() = default;
Renderer::~Renderer() = default;

bool Renderer::Disabled(const std::string& top) const {
  return HostDisabled(disabled_, SiteHost(top));
}

void Renderer::RegisterMojoInterfaces(
    blink::AssociatedInterfaceRegistry* associated_interfaces) {
  associated_interfaces->AddInterface<mojom::Renderer>(
      base::BindRepeating(&Renderer::Bind, base::Unretained(this)));
}

void Renderer::UnregisterMojoInterfaces(
    blink::AssociatedInterfaceRegistry* associated_interfaces) {
  associated_interfaces->RemoveInterface(mojom::Renderer::Name_);
}

void Renderer::Bind(mojo::PendingAssociatedReceiver<mojom::Renderer> receiver) {
  receivers_.Add(this, std::move(receiver));
}

void Renderer::SetBlockerState(const std::string& disabled_hosts,
                               const std::string& boosts) {
  disabled_ = ParseDisabledHosts(disabled_hosts);
  boosts_.clear();
  std::optional<base::Value> list = base::JSONReader::Read(boosts, base::JSON_PARSE_RFC);
  if (!list || !list->is_list()) {
    return;
  }
  for (const base::Value& item : list->GetList()) {
    const base::DictValue* dict = item.GetIfDict();
    if (!dict) {
      continue;
    }
    const std::string* site = dict->FindString("site");
    const std::string* css = dict->FindString("css");
    const std::string* js = dict->FindString("js");
    boosts_.push_back({site ? *site : "", css ? *css : "", js ? *js : ""});
  }
}

void Renderer::SetEngine(int32_t generation,
                         const std::string& bundle,
                         const std::string& selfie) {
  static const bool debug = getenv("BRICK_ADBLOCK_DEBUG") != nullptr;
  if ((generation == generation_ && engine_) || selfie.empty()) {
    return;
  }
  // The bundle is only needed to create the JavaScript context, once.
  if (!engine_) {
    engine_.reset(ubo::Engine::Create(bundle));
    if (debug) {
      LOG(ERROR) << "brick-adblock: renderer engine " << (engine_ ? "created" : "FAILED");
    }
    if (!engine_) {
      return;
    }
  }
  bool restored = engine_->LoadExtSelfie(selfie);
  if (debug) {
    LOG(ERROR) << "brick-adblock: renderer restore " << (restored ? "ok" : "FAILED");
  }
  if (restored) {
    generation_ = generation;
  }
}

}  // namespace brick
