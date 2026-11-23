// Geometry helpers for Chrome-style page windows. Plain C (CoreGraphics only) so it compiles standalone.
#ifndef BKPageGeometry_h
#define BKPageGeometry_h

#include <CoreGraphics/CoreGraphics.h>
#include <math.h>
#include <stdbool.h>

/// The page window's frame for a placeholder rect in screen coordinates, snapped outward to whole device pixels.
static inline CGRect BKPageWindowFrame(CGRect placeholderOnScreen, CGFloat backingScale) {
  CGRect r = placeholderOnScreen;
  if (CGRectIsNull(r) || CGRectIsInfinite(r) || r.size.width <= 0 || r.size.height <= 0) return CGRectZero;
  CGFloat s = backingScale > 0 ? backingScale : 1;
  const CGFloat eps = 1e-6;  // values already on the pixel grid must not creep to the next pixel
  CGFloat minX = floor(r.origin.x * s + eps) / s;
  CGFloat minY = floor(r.origin.y * s + eps) / s;
  CGFloat maxX = ceil((r.origin.x + r.size.width) * s - eps) / s;
  CGFloat maxY = ceil((r.origin.y + r.size.height) * s - eps) / s;
  return CGRectMake(minX, minY, maxX - minX, maxY - minY);
}

/// Whether the page window is ordered in.
static inline bool BKPageWindowShouldShow(bool active, bool inWindow, bool hiddenOrHasHiddenAncestor, bool hostVisible,
                                          bool hostMiniaturized, CGSize size) {
  return active && inWindow && !hiddenOrHasHiddenAncestor && hostVisible && !hostMiniaturized && size.width > 1 &&
         size.height > 1;
}

#endif
