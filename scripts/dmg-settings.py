# dmgbuild settings for Brick.dmg (used by scripts/release.sh):
#   dmgbuild -s scripts/dmg-settings.py -D app=build/Brick.app -D background=<dir>/background.png \
#            -D icon=Resources/Brand/DiskIcon.icns Brick build/Brick.dmg
# The window shows Brick on the left, an arrow, and the Applications shortcut on the right. Keep the window
# size and icon centers in sync with scripts/make-dmg-background.swift.
import os.path

app = defines["app"]  # noqa: F821 (dmgbuild provides `defines`)

format = "UDZO"
filesystem = "HFS+"
size = None  # computed from the contents

files = [app]
symlinks = {"Applications": "/Applications"}
icon = defines.get("icon")  # noqa: F821  volume icon (scripts/make-dmg-icon.swift draws it)
hide_extensions = [os.path.basename(app)]

# background.png next to background@2x.png: dmgbuild combines them into a HiDPI background.
background = defines["background"]  # noqa: F821
window_rect = ((200, 120), (640, 400))
default_view = "icon-view"
show_status_bar = False
show_tab_view = False
show_toolbar = False
show_pathbar = False
show_sidebar = False
show_icon_preview = False
icon_size = 128
text_size = 13
arrange_by = None
icon_locations = {
    os.path.basename(app): (170, 166),
    "Applications": (470, 166),
}
