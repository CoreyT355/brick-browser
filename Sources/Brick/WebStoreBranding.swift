import Foundation

/// The Chrome Web Store page as Brick shows it, as Arc does: its buttons say "Add to Brick" / "Remove from Brick",
/// and the "Switch to Chrome to install extensions" banner is hidden (installing works in Brick's Chrome style).
/// Pushed with the boosts, so it runs in the store's pages; not listed among the user's boosts.
enum WebStoreBranding {
    static let site = "chromewebstore.google.com"

    /// The "Switch to Chrome?" card is a Google bar callout in its own frame (ogs.google.com/widget/callout). In
    /// callouts the store opened, this hides the card and answers "No thanks" so Google closes it.
    static let calloutSite = "ogs.google.com"
    static let calloutScript = #"""
    (function () {
      if (location.pathname.indexOf('/widget/callout') !== 0) return;
      if (location.search.indexOf('origin=https%3A%2F%2Fchromewebstore.google.com') < 0) return;
      var style = document.createElement('style');
      style.textContent = 'html { opacity: 0 !important; }';
      (document.head || document.documentElement).appendChild(style);
      var tries = 0;
      var timer = setInterval(function () {
        tries++;
        var buttons = document.querySelectorAll('button, [role="button"], a');
        for (var i = 0; i < buttons.length; i++) {
          if (/^\s*No thanks\s*$/i.test(buttons[i].textContent || '')) {
            buttons[i].click();
            clearInterval(timer);
            return;
          }
        }
        if (tries > 100) clearInterval(timer);
      }, 100);
    })();
    """#

    /// The page script: rewrites the store's text as it renders (the store is a single-page app, so it keeps
    /// watching for new content).
    static let script = #"""
    (function () {
      if (window.__brickStoreBranding) return;
      window.__brickStoreBranding = true;
      var swaps = [[/\bAdd to Chrome\b/g, 'Add to Brick'], [/\bRemove from Chrome\b/g, 'Remove from Brick'],
                   [/\bAdded to Chrome\b/g, 'Added to Brick'], [/\bAvailable on Chrome\b/g, 'Available on Brick']];
      function swap(text) {
        var out = text;
        for (var i = 0; i < swaps.length; i++) out = out.replace(swaps[i][0], swaps[i][1]);
        return out;
      }
      function hideSwitchBanner(node) {
        // "Switch to Chrome?" (a card with No thanks / Yes) or "Switch to Chrome to install..." (a banner with an
        // Install Chrome link): hide the smallest block holding the message and its buttons.
        var el = node.parentElement;
        for (var depth = 0; el && depth < 10; depth++, el = el.parentElement) {
          var text = el.textContent || '';
          if (text.length > 400) return;
          if (el.querySelector('button, a, [role="button"]')) {
            el.style.setProperty('display', 'none', 'important');
            return;
          }
        }
      }
      function fix(root) {
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        var node;
        while ((node = walker.nextNode())) {
          var text = node.nodeValue;
          if (!text || text.indexOf('Chrome') < 0) continue;
          if (/Switch to Chrome/.test(text)) { hideSwitchBanner(node); continue; }
          var swapped = swap(text);
          if (swapped !== text) node.nodeValue = swapped;
        }
        var labelled = (root.querySelectorAll ? root.querySelectorAll('[aria-label*="Chrome"]') : []);
        for (var j = 0; j < labelled.length; j++) {
          var label = labelled[j].getAttribute('aria-label');
          var newLabel = swap(label);
          if (newLabel !== label) labelled[j].setAttribute('aria-label', newLabel);
        }
      }
      function start() {
        fix(document.body);
        new MutationObserver(function (records) {
          for (var i = 0; i < records.length; i++) {
            var r = records[i];
            if (r.type === 'characterData') { var p = r.target.parentNode; if (p) fix(p); }
            for (var k = 0; k < r.addedNodes.length; k++) {
              var n = r.addedNodes[k];
              if (n.nodeType === 1) fix(n); else if (n.nodeType === 3 && n.parentNode) fix(n.parentNode);
            }
          }
        }).observe(document.body, { childList: true, subtree: true, characterData: true });
      }
      if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
    })();
    """#
}
