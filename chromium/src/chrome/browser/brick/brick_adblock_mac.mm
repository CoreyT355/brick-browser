// Copyright 2026 The Brick Authors
// Use of this source code is governed by a BSD-style license that can be
// found in the LICENSE file.

// BKAdblock and BKBoosts on Chromium itself: a port of Brick's CEF engine
// (Sources/BrickEngine/BKEngine.mm), with uBlock Origin's engines
// (chrome/common/brick/brick_ubo.h) run in JavaScriptCore.

#import "chrome/browser/brick/BrickEngine.h"

#include "chrome/browser/brick/brick_adblock.h"

#include <atomic>
#include <map>
#include <memory>
#include <mutex>
#include <set>
#include <shared_mutex>
#include <string>
#include <vector>

#include "base/compiler_specific.h"
#include "base/containers/span.h"
#include "base/byte_size.h"
#include "base/numerics/byte_conversions.h"
#include "base/functional/bind.h"
#include "base/logging.h"
#include "base/memory/raw_ptr.h"
#include "base/memory/scoped_refptr.h"
#include "base/no_destructor.h"
#include "base/task/sequenced_task_runner.h"
#include "base/task/thread_pool.h"
#include "chrome/browser/brick/brick_host.h"
#include "chrome/common/brick/brick_page.mojom.h"
#include "chrome/common/brick/brick_site.h"
#include "chrome/common/brick/brick_ubo.h"
#include "content/public/browser/browser_task_traits.h"
#include "content/public/browser/browser_thread.h"
#include "content/public/browser/render_frame_host.h"
#include "content/public/browser/render_process_host.h"
#include "ipc/ipc_channel_proxy.h"
#include "mojo/public/cpp/bindings/associated_remote.h"
#include "mojo/public/cpp/bindings/receiver_set.h"
#include "mojo/public/cpp/bindings/remote.h"
#include "mojo/public/cpp/system/data_pipe.h"
#include "net/base/isolation_info.h"
#include "net/base/net_errors.h"
#include "net/http/http_response_headers.h"
#include "net/http/http_util.h"
#include "services/network/public/cpp/resource_request.h"
#include "services/network/public/cpp/url_loader_completion_status.h"
#include "services/network/public/cpp/url_loader_factory_builder.h"
#include "services/network/public/mojom/fetch_api.mojom-shared.h"
#include "services/network/public/mojom/url_loader.mojom.h"
#include "services/network/public/mojom/url_loader_factory.mojom.h"
#include "services/network/public/mojom/url_response_head.mojom.h"
#include "url/gurl.h"
#include "url/origin.h"

namespace {

#pragma mark - Blocker state (shared with the proxy's thread)

struct State {
  std::shared_mutex lock;  // guards everything below
  raw_ptr<brick::ubo::Engine> engine = nullptr;
  std::set<std::string> disabled_hosts;
  // What renderers need.
  std::string bundle, selfie;
  std::string boosts = "[]";
  int generation = 0;
};
State& S() {
  static base::NoDestructor<State> state;
  return *state;
}
std::atomic<bool> g_enabled{true};
NSString* g_directory = nil;  // main thread

// uBlock's request types.
const char* TypeFor(const network::ResourceRequest& request) {
  using network::mojom::RequestDestination;
  switch (request.destination) {
    case RequestDestination::kIframe:
    case RequestDestination::kFrame:
    case RequestDestination::kFencedframe:
      return "sub_frame";
    case RequestDestination::kStyle:
      return "stylesheet";
    case RequestDestination::kScript:
    case RequestDestination::kWorker:
    case RequestDestination::kSharedWorker:
    case RequestDestination::kServiceWorker:
    case RequestDestination::kAudioWorklet:
    case RequestDestination::kPaintWorklet:
      return "script";
    case RequestDestination::kImage:
      return "image";
    case RequestDestination::kFont:
      return "font";
    case RequestDestination::kObject:
    case RequestDestination::kEmbed:
      return "object";
    case RequestDestination::kAudio:
    case RequestDestination::kVideo:
    case RequestDestination::kTrack:
      return "media";
    case RequestDestination::kReport:
      return "csp_report";
    case RequestDestination::kEmpty:
      return request.keepalive ? "ping" : "xmlhttprequest";
    default:
      return "other";
  }
}

// uBlock's neutered stub resources for $redirect filters, loaded once.
struct Stub {
  std::string mime;
  std::string body;
};
const std::map<std::string, Stub>& Stubs() {
  static base::NoDestructor<std::map<std::string, Stub>> stubs;
  static std::once_flag once;
  std::call_once(once, [] {
    NSString* path = [NSBundle.mainBundle pathForResource:@"ubo-resources"
                                                   ofType:@"json"
                                              inDirectory:@"Adblock"];
    NSData* data = path ? [NSData dataWithContentsOfFile:path] : nil;
    id json = data ? [NSJSONSerialization JSONObjectWithData:data options:0 error:nil] : nil;
    if (![json isKindOfClass:NSDictionary.class]) {
      return;
    }
    [(NSDictionary*)json enumerateKeysAndObjectsUsingBlock:^(
                             NSString* name, NSDictionary* entry, BOOL* stop) {
      NSData* body = [[NSData alloc] initWithBase64EncodedString:entry[@"body"] ?: @""
                                                         options:0];
      if (!body) {
        return;
      }
      (*stubs)[name.UTF8String] = {[entry[@"mime"] UTF8String] ?: "text/plain",
                                   std::string((const char*)body.bytes, body.length)};
    }];
  });
  return *stubs;
}

// Whether to block a subresource or subframe. `redirect` gets uBlock's stub
// for it, when it has one.
bool ShouldBlock(const std::string& url,
                 const std::string& first_party,
                 const char* type,
                 std::string* redirect) {
  if (!g_enabled.load(std::memory_order_relaxed) || !brick::IsWebURL(url)) {
    return false;
  }
  std::shared_lock lock(S().lock);
  if (!S().engine) {
    return false;
  }
  if (brick::IsWebURL(first_party) &&
      brick::HostDisabled(S().disabled_hosts, brick::SiteHost(first_party))) {
    return false;
  }
  const std::string& source = first_party.empty() ? url : first_party;
  bool block = S().engine->Match(url, source, type) == 1;
  if (block && redirect) {
    std::string name = S().engine->MatchRedirect(url, source, type);
    if (!name.empty() && Stubs().count(name)) {
      *redirect = name;
    }
  }
  static const bool debug = getenv("BRICK_ADBLOCK_DEBUG") != nullptr;
  if (debug && block) {
    LOG(ERROR) << "brick-adblock: blocked " << url << " (" << type << ")";
  }
  return block;
}

// The URL with uBlock's $removeparam parameters stripped, or "".
std::string RemoveParams(const std::string& url,
                         const std::string& first_party,
                         const char* type) {
  if (!g_enabled.load(std::memory_order_relaxed) || !brick::IsWebURL(url) ||
      url.find('?') == std::string::npos) {
    return std::string();
  }
  std::shared_lock lock(S().lock);
  if (!S().engine) {
    return std::string();
  }
  const std::string& source = first_party.empty() ? url : first_party;
  if (brick::IsWebURL(source) &&
      brick::HostDisabled(S().disabled_hosts, brick::SiteHost(source))) {
    return std::string();
  }
  return S().engine->MatchRemoveParam(url, source, type);
}

#pragma mark - Renderers

void SendState(content::RenderProcessHost* host, bool with_engine) {
  IPC::ChannelProxy* channel = host->GetChannel();
  if (!channel) {
    return;
  }
  std::string hosts, boosts, bundle, selfie;
  int generation;
  {
    std::shared_lock lock(S().lock);
    if (!g_enabled) {
      hosts += "*\n";
    }
    for (const std::string& host_name : S().disabled_hosts) {
      hosts += host_name + "\n";
    }
    boosts = S().boosts;
    generation = S().generation;
    if (with_engine && !S().selfie.empty()) {
      bundle = S().bundle;
      selfie = S().selfie;
    }
  }
  mojo::AssociatedRemote<brick::mojom::Renderer> renderer;
  channel->GetRemoteAssociatedInterface(&renderer);
  renderer->SetBlockerState(hosts, boosts);
  if (!selfie.empty()) {
    renderer->SetEngine(generation, bundle, selfie);
  }
}

// Every renderer, on the UI thread.
void Broadcast(bool with_engine) {
  // Before Chrome is up there are no renderers: each gets the state when it
  // starts (RenderProcessWillLaunch).
  if (!content::BrowserThread::IsThreadInitialized(content::BrowserThread::UI)) {
    return;
  }
  if (!content::BrowserThread::CurrentlyOn(content::BrowserThread::UI)) {
    content::GetUIThreadTaskRunner({})->PostTask(
        FROM_HERE, base::BindOnce(&Broadcast, with_engine));
    return;
  }
  for (auto it = content::RenderProcessHost::AllHostsIterator(); !it.IsAtEnd();
       it.Advance()) {
    SendState(it.GetCurrentValue(), with_engine);
  }
}

#pragma mark - Network

// Answers a request with uBlock's stub instead of the network.
void ServeStub(const Stub& stub,
               mojo::PendingRemote<network::mojom::URLLoaderClient> pending) {
  mojo::Remote<network::mojom::URLLoaderClient> client(std::move(pending));
  auto head = network::mojom::URLResponseHead::New();
  std::string raw = "HTTP/1.1 200 OK\r\nContent-Type: " + stub.mime +
                    "\r\nAccess-Control-Allow-Origin: *\r\nCache-Control: no-store\r\n\r\n";
  head->headers = base::MakeRefCounted<net::HttpResponseHeaders>(
      net::HttpUtil::AssembleRawHeaders(raw));
  head->mime_type = stub.mime;
  head->content_length = stub.body.size();
  mojo::ScopedDataPipeProducerHandle producer;
  mojo::ScopedDataPipeConsumerHandle consumer;
  if (mojo::CreateDataPipe(std::max<size_t>(stub.body.size(), 1), producer,
                           consumer) != MOJO_RESULT_OK) {
    client->OnComplete(network::URLLoaderCompletionStatus(net::ERR_BLOCKED_BY_CLIENT));
    return;
  }
  if (!stub.body.empty()) {
    producer->WriteAllData(base::as_byte_span(stub.body));
  }
  producer.reset();
  client->OnReceiveResponse(std::move(head), std::move(consumer), std::nullopt);
  network::URLLoaderCompletionStatus status(net::OK);
  status.decoded_body_length = base::ByteSize(stub.body.size());
  status.encoded_body_length = base::ByteSize(stub.body.size());
  client->OnComplete(status);
}

// Sits in front of a page's (or navigation's) loader factory. Lives on its own
// sequence, so matching never runs on the UI thread.
class BlockingFactory : public network::mojom::URLLoaderFactory {
 public:
  BlockingFactory(std::string first_party,
                  content::GlobalRenderFrameHostId frame,
                  mojo::PendingReceiver<network::mojom::URLLoaderFactory> receiver,
                  mojo::PendingRemote<network::mojom::URLLoaderFactory> target)
      : first_party_(std::move(first_party)), frame_(frame), target_(std::move(target)) {
    receivers_.Add(this, std::move(receiver));
    receivers_.set_disconnect_handler(base::BindRepeating(
        &BlockingFactory::OnDisconnect, base::Unretained(this)));
    target_.set_disconnect_handler(
        base::BindOnce(&BlockingFactory::Destroy, base::Unretained(this)));
  }

  void CreateLoaderAndStart(
      mojo::PendingReceiver<network::mojom::URLLoader> loader,
      int32_t request_id,
      uint32_t options,
      const network::ResourceRequest& request,
      mojo::PendingRemote<network::mojom::URLLoaderClient> client,
      const net::MutableNetworkTrafficAnnotationTag& traffic_annotation)
      override {
    const std::string url = request.url.spec();
    const bool main_frame =
        request.destination == network::mojom::RequestDestination::kDocument;
    const char* type = main_frame ? "main_frame" : TypeFor(request);
    // A top-level page is its own first party.
    std::string first_party = main_frame ? url : first_party_;
    if (first_party.empty() && request.site_for_cookies.RepresentativeUrl().is_valid()) {
      first_party = request.site_for_cookies.RepresentativeUrl().spec();
    }
    std::string redirect;
    if (!main_frame && ShouldBlock(url, first_party, type, &redirect)) {
      content::GetUIThreadTaskRunner({})->PostTask(
          FROM_HERE, base::BindOnce(&brick::ReportBlockedRequest, frame_, url));
      if (!redirect.empty()) {
        ServeStub(Stubs().at(redirect), std::move(client));
      } else {
        mojo::Remote<network::mojom::URLLoaderClient>(std::move(client))
            ->OnComplete(network::URLLoaderCompletionStatus(net::ERR_BLOCKED_BY_CLIENT));
      }
      return;
    }
    std::string rewritten = RemoveParams(url, first_party, type);
    if (!rewritten.empty() && GURL(rewritten).is_valid()) {
      static const bool debug = getenv("BRICK_ADBLOCK_DEBUG") != nullptr;
      if (debug) {
        LOG(ERROR) << "brick-adblock: removeparam " << url << " -> " << rewritten;
      }
      network::ResourceRequest changed = request;
      changed.url = GURL(rewritten);
      target_->CreateLoaderAndStart(std::move(loader), request_id, options, changed,
                                    std::move(client), traffic_annotation);
      return;
    }
    target_->CreateLoaderAndStart(std::move(loader), request_id, options, request,
                                  std::move(client), traffic_annotation);
  }

  void Clone(mojo::PendingReceiver<network::mojom::URLLoaderFactory> receiver)
      override {
    receivers_.Add(this, std::move(receiver));
  }

 private:
  void OnDisconnect() {
    if (receivers_.empty()) {
      Destroy();
    }
  }
  void Destroy() { delete this; }

  const std::string first_party_;
  const content::GlobalRenderFrameHostId frame_;
  mojo::ReceiverSet<network::mojom::URLLoaderFactory> receivers_;
  mojo::Remote<network::mojom::URLLoaderFactory> target_;
};

scoped_refptr<base::SequencedTaskRunner> ProxyRunner() {
  static base::NoDestructor<scoped_refptr<base::SequencedTaskRunner>> runner(
      base::ThreadPool::CreateSequencedTaskRunner(
          {base::TaskPriority::USER_BLOCKING,
           base::TaskShutdownBehavior::SKIP_ON_SHUTDOWN}));
  return *runner;
}

#pragma mark - Engine files

// ubo-engine.js from Brick's app bundle: uBlock Origin's filtering engines.
std::string LoadEngineBundle() {
  NSString* path = [NSBundle.mainBundle pathForResource:@"ubo-engine"
                                                 ofType:@"js"
                                            inDirectory:@"Adblock"];
  NSData* data = path ? [NSData dataWithContentsOfFile:path] : nil;
  return data ? std::string((const char*)data.bytes, data.length) : std::string();
}

// compiled.dat: each compiled list as a little-endian uint32 length followed
// by its bytes (the CEF engine's format: the same file works with both).
NSData* PackLists(const std::vector<std::string>& lists) {
  NSMutableData* out = [NSMutableData data];
  for (const std::string& list : lists) {
    uint32_t n = (uint32_t)list.size();
    [out appendBytes:&n length:4];
    [out appendBytes:list.data() length:list.size()];
  }
  return out;
}
std::vector<std::string> UnpackLists(NSData* data) {
  std::vector<std::string> lists;
  // SAFETY: NSData's bytes are `length` bytes long.
  base::span<const uint8_t> bytes = UNSAFE_BUFFERS(
      base::span<const uint8_t>(static_cast<const uint8_t*>(data.bytes),
                                static_cast<size_t>(data.length)));
  while (bytes.size() >= 4) {
    uint32_t n = base::U32FromLittleEndian(bytes.first<4>());
    bytes = bytes.subspan<4>();
    if (bytes.size() < n) {
      return {};
    }
    base::span<const uint8_t> list = bytes.first(n);
    lists.emplace_back(list.begin(), list.end());
    bytes = bytes.subspan(n);
  }
  return lists;
}

// Takes ownership of `engine` and makes it current; renderers get it too.
void InstallEngine(brick::ubo::Engine* engine, const std::string& bundle) {
  std::string selfie;
  if (!engine->ExtSelfie(&selfie)) {
    delete engine;
    return;
  }
  brick::ubo::Engine* old;
  {
    std::unique_lock lock(S().lock);
    old = S().engine.get();
    S().engine = engine;
    S().bundle = bundle;
    S().selfie = std::move(selfie);
    S().generation++;
  }
  delete old;
  Broadcast(true);
}

}  // namespace

namespace brick {

void WillCreateURLLoaderFactory(
    content::RenderFrameHost* frame,
    content::ContentBrowserClient::URLLoaderFactoryType type,
    const net::IsolationInfo& isolation_info,
    network::URLLoaderFactoryBuilder& factory_builder) {
  using Type = content::ContentBrowserClient::URLLoaderFactoryType;
  if (!IsHosted() || (type != Type::kNavigation && type != Type::kDocumentSubResource &&
                      type != Type::kWorkerSubResource &&
                      type != Type::kServiceWorkerSubResource &&
                      type != Type::kServiceWorkerScript &&
                      type != Type::kWorkerMainResource)) {
    return;
  }
  // The page's top-level site: its requests' first party.
  std::string first_party;
  if (isolation_info.top_frame_origin() && !isolation_info.top_frame_origin()->opaque()) {
    first_party = isolation_info.top_frame_origin()->GetURL().spec();
  } else if (frame) {
    first_party = frame->GetOutermostMainFrame()->GetLastCommittedURL().spec();
  }
  content::GlobalRenderFrameHostId frame_id =
      frame ? frame->GetGlobalId() : content::GlobalRenderFrameHostId();
  auto [receiver, target] = factory_builder.Append();
  ProxyRunner()->PostTask(
      FROM_HERE,
      base::BindOnce(
          [](std::string first_party, content::GlobalRenderFrameHostId frame,
             mojo::PendingReceiver<network::mojom::URLLoaderFactory> receiver,
             mojo::PendingRemote<network::mojom::URLLoaderFactory> target) {
            new BlockingFactory(std::move(first_party), frame, std::move(receiver),
                                std::move(target));  // deletes itself
          },
          std::move(first_party), frame_id, std::move(receiver), std::move(target)));
}

void RenderProcessWillLaunch(content::RenderProcessHost* host) {
  if (IsHosted()) {
    SendState(host, /*with_engine=*/true);
  }
}

}  // namespace brick

#pragma mark - BKAdblock

@implementation BKAdblock

+ (NSString*)directory {
  return g_directory;
}
+ (void)setDirectory:(NSString*)directory {
  g_directory = [directory copy];
  if (directory) {
    [NSFileManager.defaultManager createDirectoryAtPath:directory
                            withIntermediateDirectories:YES
                                             attributes:nil
                                                  error:nil];
  }
}

+ (BOOL)enabled {
  return g_enabled;
}
+ (void)setEnabled:(BOOL)enabled {
  g_enabled = enabled;
  Broadcast(false);
}

+ (NSSet<NSString*>*)disabledHosts {
  std::shared_lock lock(S().lock);
  NSMutableSet* set = [NSMutableSet set];
  for (const std::string& host : S().disabled_hosts) {
    [set addObject:@(host.c_str())];
  }
  return set;
}
+ (void)setDisabledHosts:(NSSet<NSString*>*)hosts {
  {
    std::unique_lock lock(S().lock);
    S().disabled_hosts.clear();
    for (NSString* host in hosts) {
      S().disabled_hosts.insert(host.lowercaseString.UTF8String);
    }
  }
  Broadcast(false);
}

+ (BOOL)loadSavedEngine {
  NSString* directory = g_directory;
  if (!directory) {
    return NO;
  }
  NSData* data = [NSData
      dataWithContentsOfFile:[directory stringByAppendingPathComponent:@(brick::kCompiledFile)]];
  if (!data) {
    return NO;
  }
  std::vector<std::string> lists = UnpackLists(data);
  std::string bundle = LoadEngineBundle();
  if (lists.empty() || bundle.empty()) {
    return NO;
  }
  brick::ubo::Engine* engine = brick::ubo::Engine::Create(bundle);
  if (!engine) {
    return NO;
  }
  if (!engine->Load(lists, true)) {
    delete engine;
    return NO;
  }
  InstallEngine(engine, bundle);
  return YES;
}

+ (BOOL)rebuildWithLists:(NSArray<NSString*>*)lists trusted:(NSIndexSet*)trusted {
  NSString* directory = g_directory;
  if (!directory || lists.count == 0) {
    return NO;
  }
  std::string bundle = LoadEngineBundle();
  brick::ubo::Engine* engine = bundle.empty() ? nullptr : brick::ubo::Engine::Create(bundle);
  if (!engine) {
    return NO;
  }
  std::vector<std::string> compiled;
  for (NSUInteger i = 0; i < lists.count; i++) {
    std::string out;
    if (!engine->Compile(lists[i].UTF8String, "list" + std::to_string(i),
                         [trusted containsIndex:i], &out)) {
      delete engine;
      return NO;
    }
    compiled.push_back(std::move(out));
  }
  if (!engine->Load(compiled, true)) {
    delete engine;
    return NO;
  }
  NSString* path = [directory stringByAppendingPathComponent:@(brick::kCompiledFile)];
  if (![PackLists(compiled) writeToFile:path atomically:YES]) {
    delete engine;
    return NO;
  }
  InstallEngine(engine, bundle);
  return YES;
}

@end

#pragma mark - BKBoosts

@implementation BKBoosts
+ (void)setBoostsJSON:(NSString*)json {
  {
    std::unique_lock lock(S().lock);
    S().boosts = json.length ? json.UTF8String : "[]";
  }
  Broadcast(false);
}
@end
