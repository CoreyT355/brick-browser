(function () {
  'use strict';
  // __brickAdblock(classesJSON, idsJSON, hostname, exceptionsJSON) -> CSS text; bound natively
  // just before this runs. Capture and remove it so the page never sees it.
  const generic = window.__brickAdblock;
  try { delete window.__brickAdblock; } catch (e) {}

  // 1. Scriptlets must run before any page script.
  try {
/*SCRIPTLETS*/
  } catch (e) {}

  // 2. Site-specific hiding rules (CSS prepared by the engine).
  let sheet = null;
  const withRoot = (fn) => {
    if (document.documentElement) return fn();
    const mo = new MutationObserver(() => {
      if (document.documentElement) { mo.disconnect(); fn(); }
    });
    mo.observe(document, { childList: true });
  };
  const append = (text) => {
    if (!text) return;
    withRoot(() => {
      if (!sheet || !sheet.isConnected) {
        sheet = document.createElement('style');
        sheet.setAttribute('data-brick', '');
        (document.head || document.documentElement).appendChild(sheet);
      }
      sheet.textContent += '\n' + text;
    });
  };
  append(/*CSS*/);
  try {
/*PROCEDURAL*/
  } catch (e) {}

  // 3. Generic rules keyed on class/id, resolved as elements appear.
  if (!/*GENERIC*/ || typeof generic !== 'function') return;
  const hostname = /*HOSTNAME*/;
  const exceptions = JSON.stringify(/*EXCEPTIONS*/);
  const seenClasses = new Set(), seenIds = new Set();
  let newClasses = [], newIds = [], queued = false;
  const note = (el) => {
    if (el.nodeType !== 1) return;
    if (el.id && !seenIds.has(el.id)) { seenIds.add(el.id); newIds.push(el.id); }
    for (const c of el.classList || []) {
      if (!seenClasses.has(c)) { seenClasses.add(c); newClasses.push(c); }
    }
  };
  const flush = () => {
    queued = false;
    if (!newClasses.length && !newIds.length) return;
    const c = JSON.stringify(newClasses), i = JSON.stringify(newIds);
    newClasses = []; newIds = [];
    try { append(generic(c, i, hostname, exceptions)); } catch (e) {}
  };
  const queue = () => { if (!queued) { queued = true; setTimeout(flush, 0); } };
  const scan = (root) => {
    note(root);
    if (root.querySelectorAll) for (const el of root.querySelectorAll('[id],[class]')) note(el);
    queue();
  };
  withRoot(() => {
    scan(document.documentElement);
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'attributes') note(r.target);
        else for (const n of r.addedNodes) if (n.nodeType === 1) scan(n);
      }
      queue();
    }).observe(document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'id'],
    });
  });
})();
