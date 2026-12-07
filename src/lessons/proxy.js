const forwardNodes = [
  { id: 'pc1', icon: 'laptop', label: 'PC 1', x: 13, y: 26 },
  { id: 'pc2', icon: 'laptop', label: 'PC 2', x: 13, y: 74 },
  { id: 'px', icon: 'proxy', label: 'Proxy', sub: '203.0.113.3', x: 50, y: 50 },
  { id: 'web', icon: 'server', label: 'Website', x: 87, y: 50 },
]
const forwardLinks = [['pc1', 'px'], ['pc2', 'px'], ['px', 'web']]

const reverseNodes = [
  { id: 'c1', icon: 'laptop', label: 'Visitor 1', x: 13, y: 26 },
  { id: 'c2', icon: 'laptop', label: 'Visitor 2', x: 13, y: 74 },
  { id: 'rp', icon: 'proxy', label: 'Proxy', sub: '203.0.113.10', x: 47, y: 50 },
  { id: 's1', icon: 'server', label: 'Server 1', sub: '10.0.1.11', x: 87, y: 26 },
  { id: 's2', icon: 'server', label: 'Server 2', sub: '10.0.1.12', x: 87, y: 74 },
]
const reverseLinks = [['c1', 'rp'], ['c2', 'rp'], ['rp', 's1'], ['rp', 's2']]

export default {
  id: 'proxy',
  name: 'Proxy vs reverse proxy',
  full: 'Forward proxy vs reverse proxy',
  icon: 'proxy',
  keywords: 'forward proxy squid nginx haproxy load balancer cache content filter gateway web filter cdn',
  short: 'A go-between for the users on the way out, or for the servers on the way in.',
  analogy:
    'A forward proxy is a personal assistant who makes your calls for you: the people on the other end only talk to the assistant. A reverse proxy is the receptionist of a company: visitors talk to reception and never learn which office handles their request.',
  scenes: [
    {
      id: 'forward',
      label: 'Forward proxy',
      nodes: forwardNodes,
      links: forwardLinks,
      zones: [
        { label: 'Company network', x: 2, y: 2, w: 58, h: 96 },
        { label: 'Internet', x: 68, y: 2, w: 30, h: 96 },
      ],
      steps: [
        {
          title: 'Users go through a proxy',
          text: 'In many companies computers do not connect to websites directly. The browsers are set to send every web request to a forward proxy, which makes the request for them.',
        },
        {
          title: 'PC 1 asks for a page',
          text: 'The browser sends the request to the proxy instead of the website.',
          packets: [{ path: ['pc1', 'px'], kind: 'req', label: 'GET news' }],
          envelope: {
            from: 'PC 1',
            to: 'Proxy',
            fields: [['Asks for', 'https://news.example/'], ['Browser setting', 'Use proxy, port 8080']],
          },
        },
        {
          title: 'The proxy checks the rules',
          text: 'Who is asking, and what for? The proxy can allow or refuse by user, by type of site or by a blocklist.',
          marks: { px: ['Allowed', 'yes'] },
          envelope: {
            title: 'Proxy rules',
            fields: [['User', 'alice'], ['Site type', 'News: allowed'], ['Rule', 'Block malware and gambling sites']],
          },
        },
        {
          title: 'It fetches the page for the PC',
          text: 'The proxy opens its own connection to the website and passes the answer back. The website sees the proxy’s address, not the PC’s.',
          packets: [
            { path: ['px', 'web'], kind: 'req', label: 'GET' },
            { path: ['web', 'px'], kind: 'res', label: 'Page', at: 1.3 },
            { path: ['px', 'pc1'], kind: 'res', label: 'Page', at: 2.4 },
          ],
          envelope: {
            title: 'What the website sees',
            fields: [['Request from', '203.0.113.3, the proxy'], ['Not visible', 'The PC behind it']],
          },
        },
        {
          title: 'It can keep a copy',
          text: 'PC 2 asks for the same page. The proxy still has a copy, so it answers at once without bothering the website. This is caching, and it saves bandwidth.',
          packets: [
            { path: ['pc2', 'px'], kind: 'req', label: 'GET news' },
            { path: ['px', 'pc2'], kind: 'res', label: 'Cached', at: 1.2 },
          ],
          marks: { px: ['Cached', 'yes'] },
          envelope: { from: 'Proxy', to: 'PC 2', fields: [['Answer', 'A saved copy'], ['Website asked', 'No']] },
        },
        {
          title: 'A blocked site',
          text: 'When someone asks for a site on the blocklist, the proxy refuses and shows a notice page. The request never leaves the company, which is how companies enforce web rules.',
          packets: [{ path: ['pc2', 'px'], kind: 'req', label: 'GET bet', blocked: true }],
          marks: { px: ['Blocked', 'no'] },
          envelope: {
            from: 'PC 2',
            to: 'Proxy',
            fields: [['Asks for', 'bet.example'], ['Rule', 'Gambling is blocked'], ['Result', 'A notice page']],
          },
        },
      ],
    },
    {
      id: 'reverse',
      label: 'Reverse proxy',
      nodes: reverseNodes,
      links: reverseLinks,
      zones: [
        { label: 'Internet', x: 2, y: 2, w: 28, h: 96 },
        { label: 'Private network', x: 64, y: 2, w: 34, h: 96 },
      ],
      steps: [
        {
          title: 'Visitors see one address',
          text: 'A reverse proxy works for the servers. Visitors connect to its public address and never learn that several servers, on private addresses, sit behind it.',
        },
        {
          title: 'A request arrives',
          text: 'Visitor 1 asks for the shopping cart page of shop.example. The request reaches the proxy, not a server.',
          packets: [{ path: ['c1', 'rp'], kind: 'req', label: 'GET /cart' }],
          envelope: {
            from: 'Visitor 1',
            to: 'shop.example, 203.0.113.10',
            fields: [['Request', 'GET /cart'], ['Connection', 'HTTPS, up to the proxy']],
          },
        },
        {
          title: 'It picks a server',
          text: 'The proxy chooses a server that is healthy and not too busy, and forwards the request. Sharing the work like this is called load balancing.',
          packets: [{ path: ['rp', 's1'], kind: 'req', label: 'GET /cart' }],
          marks: { s1: ['Got it', 'yes'] },
          envelope: {
            title: 'The proxy’s choice',
            fields: [['Server 1', 'Healthy, 20 users'], ['Server 2', 'Healthy, 35 users'], ['Chosen', 'Server 1']],
          },
        },
        {
          title: 'The answer goes back through it',
          text: 'The server replies to the proxy, and the proxy passes the page to the visitor.',
          packets: [{ path: ['s1', 'rp', 'c1'], kind: 'res', label: 'Page' }],
        },
        {
          title: 'The next visitor gets another server',
          text: 'Requests are shared among the servers, so none of them is overloaded.',
          packets: [{ path: ['c2', 'rp', 's2'], kind: 'req', label: 'GET /' }],
          marks: { s2: ['Got it', 'yes'] },
        },
        {
          title: 'A server fails and nobody notices',
          text: 'The proxy checks the servers all the time. Server 1 stops answering, so the proxy sends everything to Server 2. Visitors notice nothing.',
          packets: [
            { path: ['c1', 'rp'], kind: 'req', label: 'GET /' },
            { path: ['rp', 's2'], kind: 'req', label: 'GET /', at: 1 },
          ],
          marks: { s1: ['Down', 'no'], s2: ['Got it', 'yes'] },
          envelope: {
            title: 'Health check',
            fields: [['Server 1', 'No answer: taken out'], ['Server 2', 'Takes the traffic']],
          },
        },
        {
          title: 'One door, many jobs',
          text: 'Since all traffic passes through one door, the reverse proxy can also handle certificates, keep copies of popular pages, hide the servers and host a WAF. nginx, HAProxy and cloud load balancers all work this way.',
          envelope: {
            title: 'Other jobs of a reverse proxy',
            fields: [['TLS', 'Ends the encryption here'], ['Cache', 'Keeps popular pages'], ['Protection', 'Hides servers, can add a WAF']],
          },
        },
      ],
    },
  ],
  compare: {
    title: 'Forward and reverse proxy compared',
    columns: ['', 'Forward proxy', 'Reverse proxy'],
    rows: [
      ['Works for', 'The users', 'The servers'],
      ['Sits', 'Near the users, before the Internet', 'Near the servers, before the application'],
      ['Hides', 'The users from websites', 'The servers from visitors'],
      ['Typical uses', 'Web filtering, caching, logging', 'Load balancing, TLS, caching, protection'],
      ['Set up by', 'The browsers or the network', 'The server side only: visitors do nothing'],
    ],
  },
  remember: [
    'A proxy is a go-between that talks to the other side in your place.',
    'A forward proxy acts for the users, a reverse proxy for the servers.',
    'Both can filter, log and keep copies of what passes through.',
  ],
  warning:
    'Everything passes through a proxy, so it is a good place to filter and a good target for attackers. For HTTPS, a forward proxy normally just passes the encrypted connection along. Reading it needs TLS inspection, where the proxy decrypts and re-encrypts traffic with its own certificate.',
  facts: [
    ['Forward proxy ports', 'Often 8080 or 3128'],
    ['Well-known software', 'Squid (forward). nginx, HAProxy and Envoy (reverse)'],
    ['Not a VPN', 'A proxy usually handles one kind of traffic, mostly web. A VPN tunnels everything'],
    ['Visitor’s real address', 'A reverse proxy passes it to the servers in the X-Forwarded-For header'],
    ['Related', 'A WAF often runs inside a reverse proxy. NAT hides private addresses at the packet level'],
  ],
}
