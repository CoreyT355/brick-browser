// Entry point of the bundle Brick runs inside JavaScriptCore (browser process)
// and V8 (renderers). Exposes one global, `BrickUBO`. Everything here wraps
// uBlock Origin's own engines (GPLv3); see scripts/build-ubo-engine.mjs.
import './shim/polyfills.js';
import './shim/vapi.js';
import * as sfp from '../../third_party/ubo/js/static-filtering-parser.js';
import { CompiledListReader, CompiledListWriter } from '../../third_party/ubo/js/static-filtering-io.js';
import { FilteringContext } from '../../third_party/ubo/js/filtering-context.js';
import { LineIterator } from '../../third_party/ubo/js/text-utils.js';
import { hostnameFromURI, domainFromHostname } from '../../third_party/ubo/js/uri-utils.js';
import * as s14e from '../../third_party/ubo/js/s14e-serializer.js';
import snfe from '../../third_party/ubo/js/static-net-filtering.js';
import staticExtFilteringEngine from '../../third_party/ubo/js/static-ext-filtering.js';
import cosmeticFilteringEngine from '../../third_party/ubo/js/cosmetic-filtering.js';
import scriptletEngine from './shim/scriptlet-filtering.js';
import publicSuffixList from '../../third_party/ubo/lib/publicsuffixlist/publicsuffixlist.js';
import punycode from '../../third_party/ubo/lib/punycode.js';
import µb from './shim/background.js';
import redirectableResources from '../../third_party/ubo/js/redirect-resources.js';
import pageTemplate from './page-script.template.js?text';
import proceduralRuntime from './generated/procedural.runtime.js?text';
import pslText from '../../third_party/ubo/assets/public_suffix_list.dat?text';

const fctx = new FilteringContext();

// uBlock's redirect logic (static network engine) picks a resource by token; the browser process
// serves the stub itself, so this only needs to say which names and aliases exist.
const redirectTokens = new Map();
for (const [name, details] of redirectableResources) {
  redirectTokens.set(name, name);
  if (details.alias !== undefined) for (const alias of [].concat(details.alias)) redirectTokens.set(alias, name);
}
const redirectShim = {
  hasToken: (token) => redirectTokens.has(token),
  tokenToURL: (_fctx, token) => redirectTokens.get(token),
};

function compile(raw, name = '', trusted = false) {
  const writer = new CompiledListWriter();
  if (name) writer.properties.set('name', name);
  const parser = new sfp.AstFilterParser({
    trustedSource: trusted,
    maxTokenLength: snfe.MAX_TOKEN_LENGTH,
    nativeCssHas: true,
    canFilterResponseBody: false,
  });
  const compiler = snfe.createCompiler(parser);
  const lines = new LineIterator(sfp.utils.preparser.prune(raw, vAPI.webextFlavor.env));
  compiler.start(writer);
  while (lines.eot() === false) {
    let line = lines.next();
    while (line.endsWith(' \\')) {
      if (lines.peek(4) !== '    ') break;
      line = line.slice(0, -2).trim() + lines.next().trim();
    }
    parser.parse(line);
    if (parser.isFilter() === false || parser.hasError()) continue;
    if (parser.isExtendedFilter()) { staticExtFilteringEngine.compile(parser, writer); continue; }
    if (parser.isNetworkFilter() === false) continue;
    compiler.compile(parser, writer);
  }
  compiler.finish(writer);
  parser.finish();
  return `${µb.systemSettings.compiledMagic}\n${writer.toString()}`;
}

function load(compiledLists) {
  snfe.reset();
  staticExtFilteringEngine.reset();
  for (const compiled of compiledLists) {
    const reader = new CompiledListReader(compiled);
    snfe.fromCompiled(reader);
    staticExtFilteringEngine.fromCompiledContent(reader, { skipGenericCosmetic: false, skipCosmetic: false });
  }
  snfe.freeze();
  snfe.optimize();
  staticExtFilteringEngine.freeze();
}

const hashFromStr = (type, s) => {
  const len = s.length;
  const step = len + 7 >>> 3;
  let hash = (type << 5) + type ^ len;
  for (let i = 0; i < len; i += step) hash = (hash << 5) + hash ^ s.charCodeAt(i);
  return hash & 0xFFFFFF;
};

function page(url, topURL) {
  const hostname = hostnameFromURI(url);
  const domain = domainFromHostname(hostname);
  const top = topURL || url;
  const noGeneric = snfe.matchRequest(fctx.fromDetails({ url: top, originURL: top, type: 'generichide' })) === 2;
  const noSpecific = snfe.matchRequest(fctx.fromDetails({ url: top, originURL: top, type: 'specifichide' })) === 2;
  const cosmetic = cosmeticFilteringEngine.retrieveSpecificSelectors(
    { hostname, domain },
    { noSpecificCosmeticFiltering: noSpecific, noGenericCosmeticFiltering: noGeneric });
  let origin = '';
  try { origin = new URL(top).origin; } catch { /* keep empty */ }
  return { hostname, cosmetic, noGeneric, script: scriptletEngine.getContentScript(url, origin) };
}

publicSuffixList.parse(pslText, punycode.toASCII);

globalThis.BrickUBO = {
  compile,

  // mode: 'all' (browser process) or 'ext' (renderers only need cosmetic + scriptlets).
  load(compiledLists, mode = 'all') {
    if (mode === 'all') snfe.reset();
    staticExtFilteringEngine.reset();
    for (const compiled of compiledLists) {
      const reader = new CompiledListReader(compiled);
      if (mode === 'all') snfe.fromCompiled(reader);
      staticExtFilteringEngine.fromCompiledContent(reader, { skipGenericCosmetic: false, skipCosmetic: false });
    }
    if (mode === 'all') { snfe.freeze(); snfe.optimize(); }
    staticExtFilteringEngine.freeze();
  },

  // Cosmetic/scriptlet state for renderers (a string), restored with loadExtSelfie().
  extSelfie() {
    return JSON.stringify({ cosmetic: cosmeticFilteringEngine.toSelfie(), scriptlet: scriptletEngine.toSelfie() },
      (_, v) => v instanceof Map ? { $map: [...v] } : v instanceof Set ? { $set: [...v] } : ArrayBuffer.isView(v) ? { $typed: v.constructor.name, d: [...v] } : v);
  },
  loadExtSelfie(text) {
    const o = JSON.parse(text, (_, v) => {
      if (v && typeof v === 'object') {
        if ('$map' in v) return new Map(v.$map);
        if ('$set' in v) return new Set(v.$set);
        if ('$typed' in v) return new globalThis[v.$typed](v.d);
      }
      return v;
    });
    cosmeticFilteringEngine.fromSelfie(o.cosmetic);
    scriptletEngine.fromSelfie(o.scriptlet);
  },

  // Network: 0 = no match, 1 = block, 2 = allow (exception).
  match(url, originURL, type) {
    return snfe.matchRequest(fctx.fromDetails({ url, originURL, type }));
  },
  // Name of the stub resource uBlock would redirect this request to, or null. Call after match() === 1.
  matchRedirect(url, originURL, type) {
    const ctx = fctx.fromDetails({ url, originURL, type });
    ctx.redirectURL = undefined;
    const directives = snfe.redirectRequest(redirectShim, ctx);
    const name = directives ? ctx.redirectURL : undefined;
    return typeof name === 'string' ? name : null;
  },
  // The URL with its `$removeparam` parameters stripped, or null when no filter changes it.
  matchRemoveParam(url, originURL, type) {
    const ctx = fctx.fromDetails({ url, originURL, type });
    if (!snfe.hasQuery(ctx)) return null;
    ctx.redirectURL = undefined;
    snfe.filterQuery(ctx);
    const rewritten = ctx.redirectURL;
    return typeof rewritten === 'string' && rewritten !== url ? rewritten : null;
  },
  lastFilter() { return snfe.toLogData(); },

  // The script a renderer evaluates in the page's main world at document start
  // (scriptlets, site hiding rules and the generic class/id surveyor), or null.
  pageScript(url, topURL) {
    const p = page(url, topURL);
    const css = p.cosmetic.injectedCSS || '';
    const procedural = p.cosmetic.proceduralFilters || [];
    if (!css && !p.script && p.noGeneric && !procedural.length) return null;
    return pageTemplate
      .replace('/*SCRIPTLETS*/', () => p.script || '')
      .replace('/*CSS*/', () => JSON.stringify(css))
      .replace('/*PROCEDURAL*/', () => procedural.length
        ? `(${proceduralRuntime}).BrickProcedural(${JSON.stringify(JSON.stringify(procedural))});` : '')
      .replace('/*HOSTNAME*/', () => JSON.stringify(p.hostname))
      .replace('/*EXCEPTIONS*/', () => JSON.stringify(p.cosmetic.exceptionFilters || []))
      .replace('/*GENERIC*/', () => (!p.noGeneric && !p.cosmetic.disableSurveyor) ? 'true' : 'false');
  },

  // Generic class/id rules for newly seen names: returns CSS ('' when none).
  generic(hostname, classesJSON, idsJSON, exceptionsJSON) {
    const classes = JSON.parse(classesJSON), ids = JSON.parse(idsJSON), exceptions = JSON.parse(exceptionsJSON);
    const hashes = [];
    for (const c of classes) hashes.push(hashFromStr(0x2E, c));
    for (const i of ids) hashes.push(hashFromStr(0x23, i));
    const r = cosmeticFilteringEngine.retrieveGenericSelectors({ hostname, hashes, exceptions, safeOnly: false });
    return r?.injectedCSS || '';
  },

  counts() { return { net: snfe.acceptedCount, ext: staticExtFilteringEngine.acceptedCount }; },
};
