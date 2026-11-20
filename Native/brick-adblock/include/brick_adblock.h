// C ABI over adblock-rust. Implemented in Native/brick-adblock/src/lib.rs.
// All functions are thread-safe for a given engine once it is built.
#pragma once

#include <stdbool.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef struct BAEngine BAEngine;

/// Builds an engine from `count` filter-list texts (ABP/uBO syntax).
/// `trusted[i]` lets list i use privileged (trusted-*) scriptlets. May be NULL.
BAEngine *ba_engine_from_lists(const char *const *lists, const bool *trusted, size_t count);
/// Loads an engine previously written by ba_engine_save. NULL on failure.
BAEngine *ba_engine_load(const char *path);
/// Same, from an in-memory copy of the saved file.
BAEngine *ba_engine_from_bytes(const unsigned char *bytes, size_t len);
bool ba_engine_save(const BAEngine *engine, const char *path);
/// Loads scriptlet/redirect resources (JSON array of adblock `Resource`s).
bool ba_engine_use_resources_json(BAEngine *engine, const char *json);
void ba_engine_free(BAEngine *engine);

/// `request_type`: script, image, stylesheet, xmlhttprequest, sub_frame, font, media, ping, other…
bool ba_should_block(const BAEngine *engine, const char *url, const char *source_url,
                     const char *request_type);

/// JavaScript to run at document start for `url` (scriptlets + hiding CSS +
/// generic-hide observer). Free with ba_string_free. NULL if nothing to do.
char *ba_page_script(const BAEngine *engine, const char *url);

/// JSON array of selectors to hide for newly seen classes/ids.
/// `classes_json`/`ids_json`: JSON string arrays. `exceptions_json`: from the page script.
char *ba_hidden_selectors(const BAEngine *engine, const char *classes_json, const char *ids_json,
                          const char *exceptions_json);

void ba_string_free(char *s);

#ifdef __cplusplus
}
#endif
