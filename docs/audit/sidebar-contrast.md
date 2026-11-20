# Sidebar contrast audit (2026-11-20)

Before: [sidebar-before.png](sidebar-before.png) · After: [sidebar-after.png](sidebar-after.png)
Each sheet shows all 5 theme presets × macOS light/dark appearance. They are rendered with
`Brick --snapshot-sidebar=<dir>` (debug builds only).

## Root cause
The sidebar's text used the system `.primary`/`.secondary`, which follow the **macOS appearance**,
while the background is a fixed **theme gradient**. In dark mode that meant white text on pastels.
On the Slate theme in light mode it meant black text on dark gray.

## Measured (WCAG 2.x, worst case across each gradient)
| Check (target) | Before | After |
|---|---|---|
| Primary text (4.5:1) | 1.29–10.1, fails in 6 of 10 theme×mode combos | 5.9–9.7 everywhere |
| Secondary text (4.5:1) | 1.18–3.55, fails everywhere | 4.8–7.2 everywhere |
| Selected-row text (4.5:1) | 1.06 (dark mode) – 13.7 | 13.4+ everywhere |
| URL pill text (4.5:1) | 1.18–11.7 | 9.1+ everywhere |
| Toolbar icons (3:1) | 1.21–5.5 | 4.8+ everywhere |
| **Total failures** | **49 / 70** | **0 / 30** (identical in light and dark mode) |

## Changes
- `SidebarPalette` derives ink (near-black or white) from the theme, picking whichever has the
  better worst-case contrast across both gradient stops. It also drives the sidebar's
  `colorScheme`, so system controls and materials match the background.
- Selection is a near-white pill with dark ink, a hairline stroke and a shadow on every theme,
  and selected titles are medium weight. State no longer depends on a faint tint.
- The URL pill and shield are a dark well on dark themes and a light chip on light ones.
  Favorite tiles are stronger; the selected favorite matches the selected-row treatment.
- Divider, "Clear", "New Tab", folder icons and hover states all use palette tokens.
- A themed loading spinner replaces the system mini spinner, which ignores tint.
- The active Space in the footer gets a backdrop; inactive Space icons are less faded.
- The Slate preset is slightly darker so secondary text passes on its top edge.

## Not covered
Popovers (Ad Blocker, Archive), the command bar and the little window. They use system
materials and follow the sidebar's or the system's color scheme; they weren't measured here.
Spaces saved before this change keep their stored Slate colors (secondary text 4.3:1 at the
top edge) until the theme is reapplied.
