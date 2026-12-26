const crawler = /\b([\w.-]*(?:bot|crawler|spider|slurp|externalhit|inspectiontool)[\w.-]*)/i;
const script = /headless|phantomjs|puppeteer|playwright|selenium|python|curl\/|wget|go-http-client|node-fetch|axios|okhttp/i;

// Consumer relays such as iCloud Private Relay use Cloudflare, Akamai and
// Fastly, so those networks are deliberately absent.
const hosting = /amazon|\baws\b|google cloud|microsoft|digitalocean|\bovh|hetzner|linode|oracle|alibaba|aliyun|tencent|huawei cloud|vultr|choopa|constant company|leaseweb|contabo|m247|datacamp|scaleway/i;

/** A crawler's own name, 'automated' for scripted browsers, 'hosting' for a cloud or VPN network, or null. */
export function visitAutomation(userAgent: string | null, network: string | null, at: number) {
  const name = userAgent && crawler.exec(userAgent)?.[1];
  if (name) return name.slice(0, 60);
  // Renderers that freeze or round the clock report whole seconds. A person's click does so once in a thousand.
  if (!userAgent || script.test(userAgent) || at % 1000 === 0) return 'automated';
  return network && hosting.test(network) ? 'hosting' : null;
}
