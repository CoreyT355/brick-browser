// Minimal stand-in for uBlock Origin's extension-only `vAPI` global. The
// filtering engines only touch a handful of members; everything else is for
// the extension UI and has no meaning inside Brick.
const noopTimer = { on() { return this; }, off() { return this; }, offon() { return this; },
                    onidle() { return this; }, ongoing() { return false; } };
let secretCounter = 0;
const secret = (n = 1) => `brick${(++secretCounter).toString(36)}${Math.random().toString(36).slice(2, 2 + 4 * n)}`;

globalThis.vAPI = {
  // No timers in JavaScriptCore; cache pruning is simply skipped (sessions are short).
  defer: { create() { return noopTimer; } },
  tabs: { insertCSS() {}, executeScript() {}, query() { return Promise.resolve([]); } },
  webextFlavor: { env: ['chromium', 'native_css_has'], soup: new Set(['chromium']) },
  getURL: path => `brick-adblock://resources${path}`,
  generateSecret: secret,
  warSecret: { short: secret, long: secret },
  localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
  messaging: { send() {} },
};
