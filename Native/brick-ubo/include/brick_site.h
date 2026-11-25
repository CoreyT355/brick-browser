// Shared by the browser process (BrickEngine) and renderers (BrickHelper).
#pragma once

#include <cctype>
#include <fstream>
#include <set>
#include <string>

namespace brick {

/// The compiled filter lists, saved by the browser process (length-prefixed blobs).
constexpr const char *kCompiledFile = "compiled.dat";

// Sandboxed renderers can't read files, so the browser process pushes the blocker state to them:
// in CefBrowserHost::CreateBrowser's extra_info, and afterwards as this process message
// (argument 0 is a dictionary with the same keys).
constexpr const char *kAdblockMessage = "brick-adblock-state";
constexpr const char *kKeyGeneration = "gen";        // int; bumped whenever the engine changes
constexpr const char *kKeyBundle = "bundle";         // string; ubo-engine.js (renderers can't read the app bundle)
constexpr const char *kKeySelfie = "selfie";         // string; cosmetic + scriptlet state (BrickUBO.extSelfie)
/// One hostname per line. A line containing just "*" means blocking is off everywhere.
constexpr const char *kKeyDisabledHosts = "disabled";
/// JSON array of enabled boosts: [{"site": "github.com", "css": "...", "js": "..."}]. Independent of the blocker.
constexpr const char *kKeyBoosts = "boosts";

/// Renderer -> browser: unconsumed horizontal wheel delta (argument 0, double; positive = back).
constexpr const char *kOverscrollMessage = "brick-overscroll";

/// Renderer -> browser: media activity of one frame. Arguments: 0 frame id (string), 1 audible (bool),
/// 2 playing video (bool). A frame that goes away reports false, false.
constexpr const char *kMediaMessage = "brick-media";

/// Renderer -> browser: the user typed into a text field or editable element of a frame, so the tab may hold
/// unsaved input (the memory saver leaves it loaded). No arguments; sent at most once per page load and frame.
constexpr const char *kEditedMessage = "brick-edited";

/// Whether a page host belongs to a boost's site: equal to it, or a subdomain of it. Case-insensitive; a leading
/// "www." on the host is ignored. An empty site matches nothing.
inline bool SiteMatches(const std::string &host, const std::string &site) {
  auto lower = [](std::string s) {
    for (auto &c : s) c = (char)tolower((unsigned char)c);
    return s;
  };
  std::string h = lower(host), s = lower(site);
  if (s.empty() || h.empty()) return false;
  if (h.compare(0, 4, "www.") == 0) h = h.substr(4);
  if (h == s) return true;
  return h.size() > s.size() + 1 && h.compare(h.size() - s.size() - 1, std::string::npos, "." + s) == 0;
}

/// "https://www.Example.com:443/x" -> "example.com"
inline std::string SiteHost(const std::string &url) {
  auto start = url.find("://");
  if (start == std::string::npos) return "";
  start += 3;
  auto end = url.find_first_of("/?#", start);
  std::string host = url.substr(start, end == std::string::npos ? std::string::npos : end - start);
  if (auto at = host.rfind('@'); at != std::string::npos) host = host.substr(at + 1);
  if (auto colon = host.rfind(':'); colon != std::string::npos && host.find(']') == std::string::npos)
    host = host.substr(0, colon);
  for (auto &c : host) c = (char)tolower((unsigned char)c);
  if (host.rfind("www.", 0) == 0) host = host.substr(4);
  return host;
}

inline bool IsWebURL(const std::string &url) {
  return url.rfind("http://", 0) == 0 || url.rfind("https://", 0) == 0;
}

/// True if `host` or any parent domain is in `disabled` (or "*" is).
inline bool HostDisabled(const std::set<std::string> &disabled, std::string host) {
  if (disabled.count("*")) return true;
  while (!host.empty()) {
    if (disabled.count(host)) return true;
    auto dot = host.find('.');
    if (dot == std::string::npos) break;
    host = host.substr(dot + 1);
  }
  return false;
}

inline std::set<std::string> ParseDisabledHosts(const std::string &text) {
  std::set<std::string> hosts;
  size_t pos = 0;
  while (pos <= text.size()) {
    size_t nl = text.find('\n', pos);
    if (nl == std::string::npos) nl = text.size();
    if (nl > pos) hosts.insert(text.substr(pos, nl - pos));
    pos = nl + 1;
  }
  return hosts;
}

}  // namespace brick
