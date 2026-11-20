// Replaces uBlock's scriptlet-filtering.js, which is wired to the WebExtension
// scripting API. This keeps the same code-generation path (make-scriptlets.js
// and the page templates) but returns the generated page script directly.
import * as makeScriptlets from '../../../third_party/ubo/js/make-scriptlets.js';
import { domainFromHostname, hostnameFromURI } from '../../../third_party/ubo/js/uri-utils.js';
import { ScriptletFilteringEngine } from '../../../third_party/ubo/js/scriptlet-filtering-core.js';
import { builtinScriptlets } from '../../../third_party/ubo/js/resources/scriptlets.js';
import templateBegin from '../../../third_party/ubo/js/scriptlet-begin.template.js?text';
import templateCore from '../../../third_party/ubo/js/scriptlet.template.js?text';
import templateEnd from '../../../third_party/ubo/js/scriptlet-end.template.js?text';

class BrickScriptletEngine extends ScriptletFilteringEngine {
  reset() { super.reset(); makeScriptlets.resetAll(); }
  freeze() { super.freeze(); this.#resetCompiler(); }
  fromSelfie(selfie) { this.#resetCompiler(); return super.fromSelfie(selfie); }

  #resetCompiler() {
    makeScriptlets.resetAll();
    makeScriptlets.init(builtinScriptlets);
  }

  // Returns the MAIN-world script for `url`, or null when no scriptlet applies.
  getContentScript(url, topOrigin) {
    const hostname = hostnameFromURI(url);
    const domain = domainFromHostname(hostname);
    const map = this.scriptletDB.retrieveOne(hostname, domain);
    if (map.size === 0) return null;
    makeScriptlets.reset();
    for (const [rawargs, details] of map) {
      details.args = JSON.parse(rawargs);
      details.trustedSource = true;
      makeScriptlets.compile('uBlock', details);
    }
    const secret = Math.random().toString(36).slice(2);
    const core = makeScriptlets.commit('uBlock', templateCore, secret);
    if (!core.MAIN) return null;
    const framework = makeScriptlets.commitFramework(templateBegin, templateEnd, secret);
    const globals = topOrigin ? { topOrigin } : {};
    return [
      '(function uBO_mainWorldScriptlets() {',
      `const $SCRIPTLET_GLOBALS$ = ${JSON.stringify(globals)};`,
      framework.MAIN.beginCode, core.MAIN.code, framework.MAIN.endCode,
      '})();',
    ].join('\n');
  }
}

export const ScriptletFilteringEngineEx = BrickScriptletEngine;
export default new BrickScriptletEngine();
