import Foundation

/// The page in the first Today tab of a new Brick: what's different from other browsers, in half a minute. It's a
/// file in the support folder, rewritten at every launch (so a restored tab always has the current text). It sits
/// in Today, so it is archived like any other tab, which shows the rule it explains.
///
/// Its buttons can't call Brick directly, so each sets the address's fragment to an action (`#brick-import`);
/// BrowserStore sees the address change and runs it.
enum WelcomePage {
    enum Action: String, CaseIterable {
        case importData = "brick-import"
        case settings = "brick-settings"
    }

    static let title = "Welcome to Brick"

    static var fileURL: URL { BrickConfig.supportDirectory.appendingPathComponent("Welcome.html") }

    /// Writes the page (cheap; done at launch, before any tab loads).
    static func install(at url: URL = fileURL) {
        try? Data(html.utf8).write(to: url, options: .atomic)
    }

    /// The action an address asks for: the welcome page with one of the action fragments.
    static func action(in address: String, page: URL = fileURL) -> Action? {
        guard let parsed = URL(string: address), parsed.isFileURL,
              parsed.standardizedFileURL.path == page.standardizedFileURL.path,
              let fragment = parsed.fragment else { return nil }
        return Action(rawValue: fragment)
    }

    /// Whether an address is the welcome page (with or without a fragment); it's kept out of history.
    static func isWelcome(_ address: String, page: URL = fileURL) -> Bool {
        guard let parsed = URL(string: address), parsed.isFileURL else { return false }
        return parsed.standardizedFileURL.path == page.standardizedFileURL.path
    }

    static let html = #"""
    <!doctype html>
    <html lang="en">
    <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>Welcome to Brick</title>
    <style>
      :root {
        --bg: #fbf8f5; --card: #ffffff; --ink: #1c1638; --muted: #625b7d; --line: #ebe5f2;
        --violet-1: #8a6cff; --violet-2: #5b43e6; --violet-3: #2e2290;
        --brick: #e4553a; --brick-top: #f99b74; --brick-side: #a9341f;
        --key: #f3effa; --key-edge: #d9d1ea; --tint: #f4f0ff; --tint-ink: #4a36c9;
        --mock: #f6f3fb; --row: #ffffff;
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --bg: #13102a; --card: #1d1940; --ink: #f2efff; --muted: #a9a2c9; --line: #2d2858;
          --key: #2a2556; --key-edge: #3c3673; --tint: #262058; --tint-ink: #b9abff;
          --mock: #17143a; --row: #241f4f;
        }
      }
      * { box-sizing: border-box; }
      body {
        margin: 0; background: var(--bg); color: var(--ink);
        font: 15px/1.55 -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      h1, h2, .rounded { font-family: ui-rounded, "SF Pro Rounded", -apple-system, sans-serif; }
      main { max-width: 860px; margin: 0 auto; padding: 32px 24px 64px; }

      /* Hero: the app icon's violet, with its faint brick wall. */
      .hero {
        position: relative; overflow: hidden; border-radius: 28px; padding: 40px 40px 36px; color: #fff;
        background:
          radial-gradient(120% 90% at 30% 20%, rgba(255,255,255,0.22), transparent 60%),
          linear-gradient(135deg, var(--violet-1), var(--violet-2) 55%, var(--violet-3));
        display: grid; grid-template-columns: auto 1fr; gap: 28px; align-items: center;
        box-shadow: 0 18px 40px -18px rgba(46, 34, 144, 0.55);
      }
      .hero::before {
        content: ""; position: absolute; inset: 0; opacity: 0.12; pointer-events: none;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='64'%3E%3Cpath d='M0 1.5H120M0 33.5H120M1.5 0V32M61.5 32V64' stroke='%23fff' stroke-width='3' fill='none'/%3E%3C/svg%3E");
        background-size: 120px 64px;
      }
      .hero > * { position: relative; }
      .mascot { width: 112px; height: 112px; filter: drop-shadow(0 10px 14px rgba(20, 12, 74, 0.45)); }
      .hero h1 { font-size: 42px; line-height: 1.05; font-weight: 800; letter-spacing: -0.02em; margin: 0 0 10px; }
      .hero p { margin: 0; font-size: 17px; color: rgba(255,255,255,0.86); max-width: 34em; }

      /* The two kinds of tabs, with a little sidebar to show them. */
      .tabs {
        margin-top: 20px; background: var(--card); border: 1px solid var(--line); border-radius: 22px;
        padding: 26px 28px; display: grid; grid-template-columns: 1fr 250px; gap: 28px; align-items: center;
      }
      h2 { font-size: 20px; font-weight: 700; letter-spacing: -0.01em; margin: 0 0 8px; }
      p { margin: 0 0 10px; }
      p:last-child { margin-bottom: 0; }
      .muted { color: var(--muted); }
      .kind { display: flex; gap: 12px; margin: 14px 0; }
      .kind .dot { flex: none; width: 10px; height: 10px; border-radius: 3px; margin-top: 7px; }
      .kind b { display: block; }
      .mock {
        background: var(--mock); border: 1px solid var(--line); border-radius: 16px; padding: 14px 12px;
        font-size: 13px;
      }
      .mock .label { font-size: 11px; font-weight: 700; color: var(--muted); padding: 0 8px 4px; }
      .mock .row {
        display: flex; align-items: center; gap: 8px; background: var(--row); border-radius: 9px;
        padding: 6px 8px; margin-bottom: 4px; box-shadow: 0 1px 0 var(--line);
      }
      .mock .fav { width: 14px; height: 14px; border-radius: 4px; flex: none; }
      .mock .rule { display: flex; align-items: center; gap: 8px; margin: 10px 0 8px; }
      .mock .rule .label { padding-bottom: 0; }
      .mock .rule span.line { flex: 1; height: 1px; background: var(--line); }
      .mock .row.fading { opacity: 0.45; }
      .mock .row .when { margin-left: auto; font-size: 11px; color: var(--muted); }

      /* Everything else: small cards. */
      .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 14px; }
      .card { background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 18px; }
      .card h3 { font: 700 15px/1.3 ui-rounded, "SF Pro Rounded", -apple-system, sans-serif; margin: 10px 0 6px; }
      .card p { font-size: 14px; color: var(--muted); }
      .icon {
        width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center;
        background: var(--tint); color: var(--tint-ink);
      }
      .icon svg { width: 18px; height: 18px; }
      kbd {
        font: 600 12px/1 -apple-system, BlinkMacSystemFont, sans-serif; color: var(--ink);
        background: var(--key); border: 1px solid var(--key-edge); border-bottom-width: 2px;
        border-radius: 6px; padding: 2px 6px; white-space: nowrap;
      }

      /* Buttons that look like the brick: a lighter top, a darker side. */
      .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 26px; }
      a.button {
        display: inline-block; text-decoration: none; font: 700 15px/1 ui-rounded, "SF Pro Rounded", -apple-system, sans-serif;
        border-radius: 12px; padding: 13px 20px; transition: transform 0.08s ease, box-shadow 0.08s ease;
      }
      a.button.primary {
        color: #fff; background: linear-gradient(var(--brick-top) -60%, var(--brick) 45%);
        box-shadow: 0 4px 0 var(--brick-side), 0 10px 18px -8px rgba(169, 52, 31, 0.6);
      }
      a.button.primary:active { transform: translateY(3px); box-shadow: 0 1px 0 var(--brick-side); }
      a.button.secondary { color: var(--tint-ink); background: var(--tint); }
      a.button:hover { filter: brightness(1.04); }
      .foot { margin-top: 22px; font-size: 13px; }

      @media (max-width: 760px) {
        .grid { grid-template-columns: 1fr 1fr; }
        .tabs { grid-template-columns: 1fr; }
      }
      @media (max-width: 520px) {
        .grid { grid-template-columns: 1fr; }
        .hero { grid-template-columns: 1fr; padding: 28px; }
        .hero h1 { font-size: 34px; }
      }
    </style>
    </head>
    <body>
    <main>
      <header class="hero">
        <svg class="mascot" viewBox="0 0 64 64" aria-hidden="true">
          <g stroke-linejoin="round" stroke-width="3">
            <path d="M6 24 L13 17 L58 17 L51 24 Z" fill="#F99B74" stroke="#F99B74"/>
            <path d="M51 24 L58 17 L58 44 L51 52 Z" fill="#A9341F" stroke="#A9341F"/>
            <path d="M6 24 H51 V52 H6 Z" fill="#E4553A" stroke="#E4553A"/>
          </g>
          <path d="M15 20 H44" stroke="#fff" stroke-opacity="0.5" stroke-width="1.4" stroke-linecap="round"/>
          <ellipse cx="21" cy="35" rx="5" ry="6" fill="#FFFFFF"/>
          <ellipse cx="36" cy="35" rx="5" ry="6" fill="#FFFFFF"/>
          <circle cx="22.5" cy="34" r="2.8" fill="#2A1209"/>
          <circle cx="37.5" cy="34" r="2.8" fill="#2A1209"/>
          <circle cx="23.3" cy="33" r="0.9" fill="#FFFFFF"/>
          <circle cx="38.3" cy="33" r="0.9" fill="#FFFFFF"/>
          <ellipse cx="13.5" cy="43" rx="3" ry="1.8" fill="#FF9E8A" opacity="0.8"/>
          <ellipse cx="43.5" cy="43" rx="3" ry="1.8" fill="#FF9E8A" opacity="0.8"/>
          <path d="M24 44 Q28.5 48.5 33 44" fill="none" stroke="#4A170B" stroke-width="2.6" stroke-linecap="round"/>
        </svg>
        <div>
          <h1>Welcome to Brick</h1>
          <p>Your tabs live in the sidebar, not across the top. Here's what works a little differently.</p>
        </div>
      </header>

      <section class="tabs">
        <div>
          <h2>Two kinds of tabs</h2>
          <p class="muted">Each space in the sidebar has two sections.</p>
          <div class="kind">
            <span class="dot" style="background: var(--violet-2)"></span>
            <div><b>Pinned</b><span class="muted">Sites you come back to. They never close on their own. Closing one with <kbd>⌘W</kbd> just puts it to sleep.</span></div>
          </div>
          <div class="kind">
            <span class="dot" style="background: var(--brick)"></span>
            <div><b>Today</b><span class="muted">Everything else. A tab you haven't looked at for 12 hours moves to the Archive. You can change the time in Settings, or turn it off.</span></div>
          </div>
          <p>To keep a tab, drag it up into Pinned or press <kbd>⌘D</kbd>. This page is in Today too, so it will tidy itself away.</p>
        </div>
        <div class="mock" aria-hidden="true">
          <div class="label">Pinned</div>
          <div class="row"><span class="fav" style="background: var(--violet-2)"></span>GitHub</div>
          <div class="row"><span class="fav" style="background: #3aa17e"></span>Docs</div>
          <div class="rule"><span class="label">Today</span><span class="line"></span></div>
          <div class="row"><span class="fav" style="background: var(--brick)"></span>Welcome to Brick<span class="when">now</span></div>
          <div class="row"><span class="fav" style="background: #e9a23b"></span>Recipe search<span class="when">2h</span></div>
          <div class="row fading"><span class="fav" style="background: #8b8b9a"></span>Old article<span class="when">12h</span></div>
        </div>
      </section>

      <div class="grid">
        <div class="card">
          <div class="icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg></div>
          <h3>Open anything with ⌘T</h3>
          <p>Type an address, a search, or the name of a tab you already have open. It runs commands too: try “capture”.</p>
        </div>
        <div class="card">
          <div class="icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="4" width="10" height="12" rx="2.5"/><path d="M15.5 6v8"/></svg></div>
          <h3>Spaces</h3>
          <p>Keep work and home apart. Switch with the icons at the bottom of the sidebar, a two-finger swipe over it, or <kbd>⌃1</kbd>–<kbd>⌃9</kbd>.</p>
        </div>
        <div class="card">
          <div class="icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M10 2.8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z"/></svg></div>
          <h3>Favorites</h3>
          <p>The tiles at the top of the sidebar are in every space. Drag a tab up there to add one.</p>
        </div>
        <div class="card">
          <div class="icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="3.5" width="15" height="13" rx="2.5"/><path d="M10 3.5v13"/></svg></div>
          <h3>Split view</h3>
          <p>Drag a tab from the sidebar onto the side of the page, or press <kbd>⌃⇧=</kbd>.</p>
        </div>
        <div class="card">
          <div class="icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M1.8 10s3-5.5 8.2-5.5 8.2 5.5 8.2 5.5-3 5.5-8.2 5.5S1.8 10 1.8 10z"/><circle cx="10" cy="10" r="2.4"/></svg></div>
          <h3>Peek</h3>
          <p>A link from a pinned tab or favorite to another site opens in a preview, so the pinned tab stays put.</p>
        </div>
        <div class="card">
          <div class="icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="3.5" width="15" height="4" rx="1.2"/><path d="M4 7.5v8a1.5 1.5 0 001.5 1.5h9A1.5 1.5 0 0016 15.5v-8M8 11h4"/></svg></div>
          <h3>Find what you closed</h3>
          <p><kbd>⌘⇧T</kbd> reopens the last tab. Older ones are in the Archive, the box at the bottom-left of the sidebar.</p>
        </div>
      </div>

      <div class="actions">
        <a class="button primary" href="#brick-import">Import from Arc or Chrome</a>
        <a class="button secondary" href="#brick-settings">Open Settings</a>
      </div>
      <p class="foot muted">Hide the sidebar with <kbd>⌘S</kbd>. Close this tab with <kbd>⌘W</kbd> whenever you're ready.</p>
    </main>
    <script>
      // The button set the fragment for Brick to see; clear it so the same button works again.
      addEventListener('hashchange', function () {
        if (location.hash.indexOf('#brick-') === 0) {
          setTimeout(function () { history.replaceState(null, '', location.pathname); }, 200);
        }
      });
    </script>
    </body>
    </html>
    """#
}
