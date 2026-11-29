// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

#ifndef CHROME_BROWSER_BRICK_BRICK_HOST_H_
#define CHROME_BROWSER_BRICK_BRICK_HOST_H_

namespace input {
struct NativeWebKeyboardEvent;
}

namespace brick {

// True when Chrome runs underneath Brick's own app (Brick's Swift shell called
// ChromeMain through BKEngine). Chrome then leaves the application delegate,
// the main menu and its windows to Brick: its browser windows stay hidden and
// only hold Brick's tabs.
bool IsHosted();
void SetHosted();

// A key event the page didn't handle. Chrome would send it back to its own
// window; hosted, the page lives in Brick's window, so that would deliver it
// to the page again (and again). Instead only Brick's main menu gets a chance
// (⌘ shortcuts). Returns whether it was handled.
// Called during Chrome's startup when hosted: keeps Chrome running (normally its
// AppController's job) until Brick quits.
void KeepChromeAlive();

bool HandleUnhandledKeyboardEvent(const input::NativeWebKeyboardEvent& event);

}  // namespace brick

#endif  // CHROME_BROWSER_BRICK_BRICK_HOST_H_
