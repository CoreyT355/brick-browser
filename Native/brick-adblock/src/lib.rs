//! C ABI over Brave's adblock-rust (MPL-2.0) for Brick.
//!
//! The browser process builds an engine from filter lists and saves it to
//! disk; each renderer process loads that file to compute per-page cosmetic
//! filtering and scriptlets synchronously at document start.

use std::collections::HashSet;
use std::ffi::{c_char, CStr, CString};
use std::ptr;

use adblock::lists::{FilterSet, ParseOptions};
use adblock::request::Request;
use adblock::resources::{PermissionMask, Resource};
use adblock::Engine;

pub struct BAEngine {
    engine: Engine,
}

unsafe fn str_arg<'a>(p: *const c_char) -> Option<&'a str> {
    if p.is_null() {
        return None;
    }
    CStr::from_ptr(p).to_str().ok()
}

fn into_c(s: String) -> *mut c_char {
    CString::new(s).map(CString::into_raw).unwrap_or(ptr::null_mut())
}

#[no_mangle]
pub unsafe extern "C" fn ba_engine_from_lists(
    lists: *const *const c_char,
    trusted: *const bool,
    count: usize,
) -> *mut BAEngine {
    let mut set = FilterSet::new(false);
    if !lists.is_null() {
        for i in 0..count {
            if let Some(text) = str_arg(*lists.add(i)) {
                let is_trusted = !trusted.is_null() && *trusted.add(i);
                let opts = ParseOptions {
                    // Trusted lists may use privileged (trusted-*) scriptlets.
                    permissions: if is_trusted { PermissionMask::from_bits(0xff) } else { PermissionMask::default() },
                    ..ParseOptions::default()
                };
                set.add_filter_list(text.to_owned(), opts);
            }
        }
    }
    let engine = Engine::new_with_filter_set(set);
    Box::into_raw(Box::new(BAEngine { engine }))
}

#[no_mangle]
pub unsafe extern "C" fn ba_engine_load(path: *const c_char) -> *mut BAEngine {
    let Some(path) = str_arg(path) else { return ptr::null_mut() };
    let Ok(bytes) = std::fs::read(path) else { return ptr::null_mut() };
    let mut engine = Engine::default();
    if engine.deserialize(&bytes).is_err() {
        return ptr::null_mut();
    }
    Box::into_raw(Box::new(BAEngine { engine }))
}

/// Builds an engine from bytes written by ba_engine_save (sent to sandboxed renderers over IPC,
/// which cannot read files). NULL on failure.
#[no_mangle]
pub unsafe extern "C" fn ba_engine_from_bytes(bytes: *const u8, len: usize) -> *mut BAEngine {
    if bytes.is_null() {
        return ptr::null_mut();
    }
    let mut engine = Engine::default();
    if engine.deserialize(std::slice::from_raw_parts(bytes, len)).is_err() {
        return ptr::null_mut();
    }
    Box::into_raw(Box::new(BAEngine { engine }))
}

#[no_mangle]
pub unsafe extern "C" fn ba_engine_save(engine: *const BAEngine, path: *const c_char) -> bool {
    let (Some(e), Some(path)) = (engine.as_ref(), str_arg(path)) else { return false };
    let tmp = format!("{path}.tmp");
    std::fs::write(&tmp, e.engine.serialize()).is_ok() && std::fs::rename(&tmp, path).is_ok()
}

#[no_mangle]
pub unsafe extern "C" fn ba_engine_use_resources_json(engine: *mut BAEngine, json: *const c_char) -> bool {
    let (Some(e), Some(json)) = (engine.as_mut(), str_arg(json)) else { return false };
    match serde_json::from_str::<Vec<Resource>>(json) {
        Ok(resources) => {
            e.engine.use_resources(resources);
            true
        }
        Err(_) => false,
    }
}

#[no_mangle]
pub unsafe extern "C" fn ba_engine_free(engine: *mut BAEngine) {
    if !engine.is_null() {
        drop(Box::from_raw(engine));
    }
}

#[no_mangle]
pub unsafe extern "C" fn ba_should_block(
    engine: *const BAEngine,
    url: *const c_char,
    source_url: *const c_char,
    request_type: *const c_char,
) -> bool {
    let (Some(e), Some(url)) = (engine.as_ref(), str_arg(url)) else { return false };
    let source = str_arg(source_url).unwrap_or(url);
    let kind = str_arg(request_type).unwrap_or("other");
    match Request::new(url, source, kind, "get") {
        Ok(request) => e.engine.check_network_request(&request).should_block(),
        Err(_) => false,
    }
}

#[no_mangle]
pub unsafe extern "C" fn ba_page_script(engine: *const BAEngine, url: *const c_char) -> *mut c_char {
    let (Some(e), Some(url)) = (engine.as_ref(), str_arg(url)) else { return ptr::null_mut() };
    let res = e.engine.url_cosmetic_resources(url);
    if res.hide_selectors.is_empty() && res.injected_script.is_empty() && res.generichide {
        return ptr::null_mut();
    }
    let selectors: Vec<&String> = res.hide_selectors.iter().collect();
    let exceptions: Vec<&String> = res.exceptions.iter().collect();
    let script = PAGE_SCRIPT
        .replace("/*SCRIPTLETS*/", &res.injected_script)
        .replace("/*SELECTORS*/", &serde_json::to_string(&selectors).unwrap_or_else(|_| "[]".into()))
        .replace("/*EXCEPTIONS*/", &serde_json::to_string(&serde_json::to_string(&exceptions).unwrap_or_default()).unwrap_or_else(|_| "\"[]\"".into()))
        .replace("/*GENERICHIDE*/", if res.generichide { "true" } else { "false" });
    into_c(script)
}

#[no_mangle]
pub unsafe extern "C" fn ba_hidden_selectors(
    engine: *const BAEngine,
    classes_json: *const c_char,
    ids_json: *const c_char,
    exceptions_json: *const c_char,
) -> *mut c_char {
    let Some(e) = engine.as_ref() else { return ptr::null_mut() };
    let parse = |p: *const c_char| -> Vec<String> {
        str_arg(p).and_then(|s| serde_json::from_str(s).ok()).unwrap_or_default()
    };
    let classes = parse(classes_json);
    let ids = parse(ids_json);
    let exceptions: HashSet<String> = parse(exceptions_json).into_iter().collect();
    let selectors = e.engine.hidden_class_id_selectors(&classes, &ids, &exceptions);
    into_c(serde_json::to_string(&selectors).unwrap_or_else(|_| "[]".into()))
}

#[no_mangle]
pub unsafe extern "C" fn ba_string_free(s: *mut c_char) {
    if !s.is_null() {
        drop(CString::from_raw(s));
    }
}

/// Runs in the page's main world from CefRenderProcessHandler::OnContextCreated,
/// before any page script. `window.__brickAdblock` is a native function bound
/// just before this runs; we capture and remove it immediately.
const PAGE_SCRIPT: &str = r#"(function () {
  'use strict';
  const nativeSelectors = window.__brickAdblock;
  try { delete window.__brickAdblock; } catch (e) {}

  // 1. Scriptlets (##+js(...)) must run before the page's own scripts.
  try {
/*SCRIPTLETS*/
  } catch (e) {}

  // 2. Site-specific hiding rules. One rule per selector so a bad selector
  //    only drops itself.
  const hide = (sels) => sels.map((s) => s + '{display:none!important}').join('\n');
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
  append(hide(/*SELECTORS*/));

  // 3. Generic rules keyed on class/id, resolved as elements appear.
  if (/*GENERICHIDE*/ || typeof nativeSelectors !== 'function') return;
  const exceptions = /*EXCEPTIONS*/;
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
    try { append(hide(JSON.parse(nativeSelectors(c, i, exceptions)))); } catch (e) {}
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
"#;
