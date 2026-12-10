import Foundation

/// Resume videos where you left off: a script in every page (pushed with the boosts, site "*") that remembers where
/// each long video was and seeks back there when the page loads again: after Brick restarts, a crash, a reload, or
/// the memory saver waking a tab. Positions live in the site's own localStorage, so they stay with the profile and a
/// private window forgets them.
///
/// Rules: only videos of a minute or more, not muted previews and not live streams. Nothing is restored within the
/// first 15 seconds or the last 30 (a finished video starts over), when the address asks for a time (YouTube's
/// `t=`), when the site has already moved the video (its own resume), or when the length differs (an ad, or a
/// different video at the same address). Entries older than 30 days are dropped; at most 50 per site are kept.
enum VideoResume {
    static let site = "*"

    static let script = #"""
    (function () {
      if (window.__brickResume) return;
      window.__brickResume = true;
      var PREFIX = '__brickResume:', MIN_DURATION = 60, MIN_POSITION = 15, END_MARGIN = 30, REWIND = 3;
      var MAX_AGE = 30 * 864e5, MAX_ENTRIES = 50, SAVE_EVERY = 5000;
      var TIME_PARAMS = { t: 1, start: 1, time_continue: 1 };
      var store;
      try { store = window.localStorage; } catch (e) { return; }
      if (!store) return;

      // The page address without a time to start at; `timed` says whether it had one.
      function page() {
        var href = String(location.href), hash = '', query = '', timed = false;
        var h = href.indexOf('#');
        if (h >= 0) { hash = href.slice(h); href = href.slice(0, h); }
        if (/^#t=/.test(hash)) { timed = true; hash = ''; }
        if (hash === '#') hash = '';
        var q = href.indexOf('?');
        if (q >= 0) { query = href.slice(q + 1); href = href.slice(0, q); }
        var kept = query.split('&').filter(function (pair) {
          if (!pair) return false;
          var name = decodeURIComponent(pair.split('=')[0]);
          if (TIME_PARAMS[name]) { timed = true; return false; }
          return true;
        });
        // An embedded player (Dropout's, Vimeo's, a YouTube embed) names its video in the path; its query tends to
        // carry per-visit tokens, which would make every visit look like a new video.
        if (window.top !== window) return { key: PREFIX + href, timed: timed };
        return { key: PREFIX + href + (kept.length ? '?' + kept.join('&') : '') + hash, timed: timed };
      }

      function read(key) {
        try {
          var e = JSON.parse(store.getItem(key));
          return e && typeof e.p === 'number' && typeof e.d === 'number' && typeof e.at === 'number' ? e : null;
        } catch (err) { return null; }
      }

      function prune() {
        try {
          var entries = [], now = Date.now();
          for (var i = 0; i < store.length; i++) {
            var k = store.key(i);
            if (k && k.indexOf(PREFIX) === 0) entries.push({ k: k, e: read(k) });
          }
          entries.sort(function (a, b) { return (b.e ? b.e.at : 0) - (a.e ? a.e.at : 0); });
          entries.forEach(function (x, i) {
            if (!x.e || i >= MAX_ENTRIES || now - x.e.at > MAX_AGE) store.removeItem(x.k);
          });
        } catch (err) {}
      }

      var states = new WeakMap(), tracked = [];
      function state(v) {
        var s = states.get(v);
        if (!s) { s = { key: null, last: 0, tried: null }; states.set(v, s); tracked.push(v); }
        return s;
      }
      function isVideo(t) { return t && t.tagName === 'VIDEO'; }
      function eligible(v) {
        var d = v.duration;
        return isFinite(d) && d >= MIN_DURATION && !v.muted;
      }

      function save(v, force) {
        var s = states.get(v);
        if (!s || !s.key || s.key !== page().key || !eligible(v)) return;
        var now = Date.now();
        if (!force && now - s.last < SAVE_EVERY) return;
        s.last = now;
        try {
          var t = v.currentTime, d = v.duration;
          if (v.ended || t < MIN_POSITION || t > d - END_MARGIN) { store.removeItem(s.key); return; }
          store.setItem(s.key, JSON.stringify({ p: t, d: d, at: now }));
          prune();
        } catch (err) {}
      }

      // At loadedmetadata, and again when playback starts: a single-page site (YouTube) may load the video before it
      // changes the address, so the address is taken again, and the restore tried again, once it plays.
      function restore(v) {
        var s = state(v), here = page();
        s.key = here.key;
        if (s.tried === here.key) return;
        s.tried = here.key;
        if (here.timed || !eligible(v) || v.currentTime > 5) return;
        var e = read(s.key);
        if (!e || Date.now() - e.at > MAX_AGE || Math.abs(e.d - v.duration) > 2) return;
        if (e.p < MIN_POSITION || e.p > v.duration - END_MARGIN) return;
        try { v.currentTime = Math.max(0, e.p - REWIND); } catch (err) {}
      }

      ['loadedmetadata', 'playing'].forEach(function (type) {
        window.addEventListener(type, function (ev) { if (isVideo(ev.target)) restore(ev.target); }, true);
      });
      // A new source (a single-page site moving to the next video): forget the old address until it has loaded.
      ['emptied', 'loadstart'].forEach(function (type) {
        window.addEventListener(type, function (ev) {
          if (!isVideo(ev.target)) return;
          var s = state(ev.target);
          s.key = null;
          s.tried = null;
        }, true);
      });
      window.addEventListener('timeupdate', function (ev) { if (isVideo(ev.target)) save(ev.target, false); }, true);
      ['pause', 'seeked', 'ended'].forEach(function (type) {
        window.addEventListener(type, function (ev) { if (isVideo(ev.target)) save(ev.target, true); }, true);
      });
      function saveAll() { tracked.forEach(function (v) { save(v, true); }); }
      window.addEventListener('pagehide', saveAll, true);
      window.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden') saveAll();
      }, true);
    })();
    """#
}
