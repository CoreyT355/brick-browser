// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef CHROME_RENDERER_BRICK_BRICK_PAGE_OBSERVER_H_
#define CHROME_RENDERER_BRICK_BRICK_PAGE_OBSERVER_H_

#include "chrome/common/brick/brick_page.mojom.h"
#include "content/public/renderer/render_frame_observer.h"
#include "mojo/public/cpp/bindings/remote.h"
#include "v8/include/v8-forward.h"

namespace brick {

// Command-line switch Brick's browser process gives renderers when Chrome runs
// under Brick's app.
inline constexpr char kBrickHostedSwitch[] = "brick-hosted";

// Runs Brick's page scripts in each web page's main world as its script
// context is created, before the page's own scripts (what CEF Brick's renderer
// helper does in OnContextCreated), and reports their calls to Brick's tab
// over brick::mojom::PageHost. One per frame; deletes itself with the frame.
class PageObserver : public content::RenderFrameObserver {
 public:
  explicit PageObserver(content::RenderFrame* render_frame);
  PageObserver(const PageObserver&) = delete;
  PageObserver& operator=(const PageObserver&) = delete;

  // content::RenderFrameObserver:
  void DidCreateScriptContext(v8::Local<v8::Context> context,
                              int32_t world_id) override;
  void OnDestruct() override;

  mojom::PageHost* host();

 private:
  ~PageObserver() override;

  mojo::Remote<mojom::PageHost> host_;
};

}  // namespace brick

#endif  // CHROME_RENDERER_BRICK_BRICK_PAGE_OBSERVER_H_
