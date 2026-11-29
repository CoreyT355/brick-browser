// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#include "chrome/browser/brick/brick_host.h"

namespace brick {

namespace {
bool g_hosted = false;
}  // namespace

bool IsHosted() {
  return g_hosted;
}

void SetHosted() {
  g_hosted = true;
}

}  // namespace brick
