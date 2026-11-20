// Web APIs that uBlock's engines use but a bare JavaScriptCore context lacks.
const g = globalThis;
g.self ??= g;

// No event loop in a bare JavaScriptCore context: deferred work simply runs now.
g.setTimeout ??= (fn, _ms, ...args) => { fn(...args); return 0; };
g.clearTimeout ??= () => {};
g.queueMicrotask ??= fn => Promise.resolve().then(fn);
g.performance ??= { now: () => Date.now() };

g.console ??= { log() {}, info() {}, warn() {}, error() {}, debug() {} };

g.structuredClone ??= function structuredClone(v) {
  if (v === null || typeof v !== 'object') return v;
  if (v instanceof Map) return new Map([...v].map(([k, x]) => [structuredClone(k), structuredClone(x)]));
  if (v instanceof Set) return new Set([...v].map(structuredClone));
  if (Array.isArray(v)) return v.map(structuredClone);
  if (ArrayBuffer.isView(v)) return new v.constructor(v);
  if (v instanceof ArrayBuffer) return v.slice(0);
  const out = {};
  for (const k of Object.keys(v)) out[k] = structuredClone(v[k]);
  return out;
};

g.TextEncoder ??= class TextEncoder {
  encode(s = '') {
    const out = [];
    for (const ch of s) {
      let c = ch.codePointAt(0);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | c >> 6, 0x80 | c & 63);
      else if (c < 0x10000) out.push(0xe0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
      else out.push(0xf0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    }
    return new Uint8Array(out);
  }
};

g.TextDecoder ??= class TextDecoder {
  decode(b) {
    if (!b) return '';
    const u = b instanceof Uint8Array ? b : new Uint8Array(b.buffer ?? b);
    let s = '';
    for (let i = 0; i < u.length;) {
      const c = u[i++];
      let cp = c;
      if (c >= 0xf0) cp = (c & 7) << 18 | (u[i++] & 63) << 12 | (u[i++] & 63) << 6 | u[i++] & 63;
      else if (c >= 0xe0) cp = (c & 15) << 12 | (u[i++] & 63) << 6 | u[i++] & 63;
      else if (c >= 0xc0) cp = (c & 31) << 6 | u[i++] & 63;
      s += String.fromCodePoint(cp);
    }
    return s;
  }
};

// Minimal URL: uBlock's parser uses `new URL(...).hostname = x` as a hostname
// normaliser (lowercase, punycode, reject invalid characters), and the network
// engine builds URLs for `$removeparam`. No other URL features are needed.
import punycode from '../../../third_party/ubo/lib/punycode.js';

g.URL ??= class URL {
  constructor(input, base) {
    let s = String(input);
    const m = /^([a-z][a-z0-9+.-]*:)(?:\/\/([^/?#]*))?([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(s);
    if (!m) {
      if (base === undefined) throw new TypeError('Invalid URL');
      return new URL(new URL(base).origin + (s.startsWith('/') ? '' : '/') + s);
    }
    this.protocol = m[1].toLowerCase();
    this._host = m[2] ?? '';
    this.pathname = m[3] || '/';
    this.search = m[4] && m[4] !== '?' ? m[4] : '';
    this.hash = m[5] && m[5] !== '#' ? m[5] : '';
    this.hostname = this._host.replace(/^.*@/, '').replace(/:\d*$/, '');
  }
  get hostname() { return this._hostname; }
  set hostname(v) {
    v = String(v);
    if (/[\s#/:<>?@[\\\]^|%]/.test(v) && !/^\[.*\]$/.test(v)) throw new TypeError('Invalid hostname');
    this._hostname = punycode.toASCII(v.toLowerCase());
  }
  get host() { return this._hostname; }
  get origin() { return `${this.protocol}//${this._hostname}`; }
  get href() { return `${this.origin}${this.pathname}${this.search}${this.hash}`; }
  toString() { return this.href; }
  get searchParams() {
    const self = this;
    const entries = () => (self.search.slice(1) ? self.search.slice(1).split('&') : []).map(p => {
      const i = p.indexOf('=');
      return i < 0 ? [p, ''] : [p.slice(0, i), p.slice(i + 1)];
    });
    return {
      keys: () => entries().map(e => decodeURIComponent(e[0])),
      get: k => entries().find(e => decodeURIComponent(e[0]) === k)?.[1] ?? null,
      has: k => entries().some(e => decodeURIComponent(e[0]) === k),
      delete(k) {
        const rest = entries().filter(e => decodeURIComponent(e[0]) !== k);
        self.search = rest.length ? '?' + rest.map(e => e[1] === '' && !self.search.includes(e[0] + '=') ? e[0] : e.join('=')).join('&') : '';
      },
      toString: () => self.search.slice(1),
      [Symbol.iterator]: () => entries().map(e => [decodeURIComponent(e[0]), decodeURIComponent(e[1])])[Symbol.iterator](),
    };
  }
};
