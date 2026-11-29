// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef CHROME_RENDERER_BRICK_BRICK_RENDERER_H_
#define CHROME_RENDERER_BRICK_BRICK_RENDERER_H_

#include <memory>
#include <set>
#include <string>
#include <vector>

#include "chrome/common/brick/brick_page.mojom.h"
#include "content/public/renderer/render_thread_observer.h"
#include "mojo/public/cpp/bindings/associated_receiver_set.h"

namespace brick {

namespace ubo {
class Engine;
}

// This renderer's copy of what Brick's browser process sends it (CEF Brick's
// RendererBlocker): sites where ad blocking is off, boosts, and uBlock
// Origin's engine for cosmetic filtering and scriptlets, run in
// JavaScriptCore. Renderer main thread.
class Renderer : public content::RenderThreadObserver, public mojom::Renderer {
 public:
  struct Boost {
    std::string site, css, js;
  };

  // Creates the one instance and registers it with the render thread.
  static void Start();
  // Null unless Chrome runs under Brick.
  static Renderer* Get();

  Renderer(const Renderer&) = delete;
  Renderer& operator=(const Renderer&) = delete;

  ubo::Engine* engine() { return engine_.get(); }
  const std::vector<Boost>& boosts() const { return boosts_; }
  // Whether blocking is off for the page whose top-level URL is `top`.
  bool Disabled(const std::string& top) const;

  // content::RenderThreadObserver:
  void RegisterMojoInterfaces(
      blink::AssociatedInterfaceRegistry* associated_interfaces) override;
  void UnregisterMojoInterfaces(
      blink::AssociatedInterfaceRegistry* associated_interfaces) override;

  // mojom::Renderer:
  void SetBlockerState(const std::string& disabled_hosts,
                       const std::string& boosts) override;
  void SetEngine(int32_t generation,
                 const std::string& bundle,
                 const std::string& selfie) override;

 private:
  Renderer();
  ~Renderer() override;

  void Bind(mojo::PendingAssociatedReceiver<mojom::Renderer> receiver);

  std::set<std::string> disabled_;
  std::vector<Boost> boosts_;
  std::unique_ptr<ubo::Engine> engine_;
  int generation_ = -1;
  mojo::AssociatedReceiverSet<mojom::Renderer> receivers_;
};

}  // namespace brick

#endif  // CHROME_RENDERER_BRICK_BRICK_RENDERER_H_
