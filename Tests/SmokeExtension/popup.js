// Reports what a colour picker would see after its button is clicked: the active tab of the last focused window and
// of the popup's own window, whether the visible page can be captured, and whether a script can run in it (the
// activeTab grant). The result goes into the page's title, where the smoke scenario reads it.
(async () => {
  const [last] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const [current] = await chrome.tabs.query({ active: true, currentWindow: true });
  let capture = "ok";
  try { await chrome.tabs.captureVisibleTab(current.windowId, { format: "png" }); }
  catch (e) { capture = "fail(" + e.message + ")"; }
  const report = `last=${last && last.url} current=${current && current.url} capture=${capture}`;
  try {
    await chrome.scripting.executeScript({ target: { tabId: current.id }, func: (t) => { document.title = t; },
                                           args: ["popup: " + report] });
  } catch (e) {
    document.body.textContent = "script failed: " + e.message;
  }
})();
