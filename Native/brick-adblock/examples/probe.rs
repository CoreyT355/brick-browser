// Debug probe: cargo run --release --example probe -- <url> [class...]
use std::ffi::{CStr, CString};
use brick_adblock::*;
fn main() {
    let args: Vec<String> = std::env::args().collect();
    let dir = format!("{}/Library/Application Support/Brick/Adblock", std::env::var("HOME").unwrap());
    let path = CString::new(format!("{dir}/engine.dat")).unwrap();
    unsafe {
        let e = ba_engine_load(path.as_ptr());
        assert!(!e.is_null(), "load failed");
        if let Ok(res) = std::fs::read_to_string(format!("{dir}/resources.json")) {
            let c = CString::new(res).unwrap();
            println!("resources loaded: {}", ba_engine_use_resources_json(e, c.as_ptr()));
        }
        let url = CString::new(args[1].clone()).unwrap();
        let s = ba_page_script(e, url.as_ptr());
        if s.is_null() { println!("page script: NULL"); } else {
            let t = CStr::from_ptr(s).to_string_lossy();
            println!("page script: {} bytes; generichide={}", t.len(), t.contains("if (true ||"));
            if let Ok(dump) = std::env::var("PROBE_DUMP") { std::fs::write(dump, t.as_bytes()).unwrap(); }
        }
        let classes = CString::new(serde_json::to_string(&args[2..]).unwrap()).unwrap();
        let empty = CString::new("[]").unwrap();
        let sel = ba_hidden_selectors(e, classes.as_ptr(), empty.as_ptr(), empty.as_ptr());
        println!("selectors for classes: {}", CStr::from_ptr(sel).to_string_lossy());
        let ad = CString::new("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js").unwrap();
        println!("block ad script: {}", ba_should_block(e, ad.as_ptr(), url.as_ptr(), c"script".as_ptr()));
    }
}
