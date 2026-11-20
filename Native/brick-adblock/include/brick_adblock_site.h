// Shared by the browser process (BrickEngine) and renderers (BrickHelper).
#pragma once

#include <fstream>
#include <set>
#include <string>

namespace brick {

constexpr const char *kAdblockDirSwitch = "brick-adblock-dir";
constexpr const char *kEngineFile = "engine.dat";
constexpr const char *kResourcesFile = "resources.json";
/// One hostname per line. A line containing just "*" means blocking is off everywhere.
constexpr const char *kDisabledHostsFile = "disabled-hosts.txt";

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

inline std::set<std::string> ReadDisabledHosts(const std::string &path) {
  std::set<std::string> hosts;
  std::ifstream in(path);
  for (std::string line; std::getline(in, line);)
    if (!line.empty()) hosts.insert(line);
  return hosts;
}

}  // namespace brick
