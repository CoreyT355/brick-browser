// Tail of the procedural runtime. scripts/build-ubo-engine.mjs places this after
// shim/contentscript-vapi.js and uBlock's contentscript-extra.js in one function scope.
// Starts uBlock's procedural filterer for a JSON array of selector JSON strings
// (cosmetic.proceduralFilters). Never throws into the page.
function BrickProcedural(filtersJSON) {
  try {
    const list = JSON.parse(filtersJSON).map((s) => (typeof s === 'string' ? JSON.parse(s) : s));
    if (!list.length) return;
    const filterer = new vAPI.DOMProceduralFilterer(vAPI.domFilterer);
    vAPI.domFilterer.proceduralFilterer = filterer;
    filterer.addProceduralSelectors(list);
  } catch (e) { /* swallow */ }
}
