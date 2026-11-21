// Minimal page-side `vAPI` so uBlock Origin's own procedural filterer
// (third_party/ubo/js/contentscript-extra.js, unmodified) runs inside a web page.
// Concatenated ahead of that file by scripts/build-ubo-engine.mjs; the pair lives
// inside one function scope, so none of this is visible to the page.
const vAPI = {
  hideStyle: 'display:none!important;',
  randomToken() {
    const n = String.fromCharCode(Math.floor(Math.random() * 26) + 97);
    return n + Math.floor((Math.random() * 0.5 + 0.5) * Number.MAX_SAFE_INTEGER).toString(36).slice(0, 8);
  },
  domWatcher: null,
  domFilterer: null,
};

(function () {
  const listeners = new Set();
  let observer = null, queued = false, added = [], removed = false;

  const flush = () => {
    queued = false;
    const a = added; added = [];
    const r = removed; removed = false;
    for (const l of listeners) { try { l.onDOMChanged(a, r); } catch (e) { /* never break the page */ } }
  };
  const start = () => {
    if (observer) return;
    observer = new MutationObserver((records) => {
      for (const rec of records) {
        for (const n of rec.addedNodes) if (n.nodeType === 1) added.push(n);
        if (rec.removedNodes.length) removed = true;
      }
      if (!queued) { queued = true; setTimeout(flush, 16); }
    });
    observer.observe(document, { childList: true, subtree: true });
  };

  vAPI.domWatcher = {
    addListener(l) { listeners.add(l); start(); try { l.onDOMCreated(); } catch (e) {} },
    removeListener(l) { listeners.delete(l); },
  };

  let sheet = null, pending = [], commitQueued = false;
  const flushCSS = () => {
    if (!pending.length) return;
    const root = document.documentElement;
    if (!root) {
      const mo = new MutationObserver(() => { if (document.documentElement) { mo.disconnect(); flushCSS(); } });
      mo.observe(document, { childList: true });
      return;
    }
    if (!sheet || !sheet.isConnected) {
      sheet = document.createElement('style');
      sheet.setAttribute('data-brick-procedural', '');
      (document.head || root).appendChild(sheet);
    }
    sheet.textContent += '\n' + pending.join('\n');
    pending = [];
  };

  vAPI.domFilterer = {
    proceduralFilterer: null,
    addCSS(css) { if (css) { pending.push(css); flushCSS(); } },
    commit() {
      if (commitQueued) return;
      commitQueued = true;
      setTimeout(() => { commitQueued = false; this.commitNow(); }, 0);
    },
    commitNow() {
      const f = this.proceduralFilterer;
      if (f && f.mustApplySelectors) f.commitNow();
    },
    hasListeners() { return false; },
    triggerListeners() {},
  };
})();
