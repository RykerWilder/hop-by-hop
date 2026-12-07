const readNodes = [
  { id: 'vis', icon: 'laptop', label: 'Visitor', x: 13, y: 26 },
  { id: 'bad', icon: 'intruder', label: 'Attacker', x: 13, y: 74 },
  { id: 'fw', icon: 'firewall', label: 'Firewall', x: 37, y: 50 },
  { id: 'waf', icon: 'waf', label: 'WAF', x: 63, y: 50 },
  { id: 'app', icon: 'server', label: 'Web app', x: 87, y: 50 },
]
const readLinks = [['vis', 'fw'], ['bad', 'fw'], ['fw', 'waf'], ['waf', 'app']]

const botNodes = [
  { id: 'vis', icon: 'laptop', label: 'Visitor', x: 13, y: 26 },
  { id: 'bot', icon: 'intruder', label: 'Bot', x: 13, y: 74 },
  { id: 'waf', icon: 'waf', label: 'WAF', x: 50, y: 50 },
  { id: 'app', icon: 'server', label: 'Login page', x: 87, y: 50 },
]
const botLinks = [['vis', 'waf'], ['bot', 'waf'], ['waf', 'app']]

const nodes = [
  { id: 'visit', icon: 'laptop', label: 'Visitor', x: 13, y: 20 },
  { id: 'site', icon: 'server', label: 'Outside site', x: 13, y: 50 },
  { id: 'bad', icon: 'intruder', label: 'Intruder', x: 13, y: 80 },
  { id: 'fw', icon: 'firewall', label: 'Firewall', x: 50, y: 50 },
  { id: 'web', icon: 'server', label: 'Web server', x: 86, y: 28 },
  { id: 'pc', icon: 'desktop', label: 'Office PC', x: 86, y: 74 },
]
const links = [['visit', 'fw'], ['site', 'fw'], ['bad', 'fw'], ['fw', 'web'], ['fw', 'pc']]

export default {
  id: 'firewall',
  name: 'Firewall vs WAF',
  full: 'Firewall vs Web Application Firewall',
  icon: 'firewall',
  keywords: 'acl rules allow deny block filter waf owasp sql injection xss cross-site scripting http bot rate limit cloudflare',
  short: 'One checks addresses and ports, the other reads web requests.',
  analogy:
    'A firewall is a bouncer holding a list: for each person he reads it from the top and does what the first matching line says. A WAF is a second guard at the shop counter who also reads what each visitor asks for, because some requests are fine at the door and harmful inside.',
  playground: true,
  playgroundLabel: 'Firewall: try it yourself',
  scenes: [
    {
      id: 'rules',
      label: 'Firewall: how it thinks',
      nodes,
      links,
      zones: [
        { label: 'Internet', x: 2, y: 2, w: 30, h: 96 },
        { label: 'Internal network', x: 68, y: 2, w: 30, h: 96 },
      ],
      table: {
        title: 'Rules, read from top to bottom',
        columns: ['Action', 'From', 'To'],
        initialRows: [
          ['Allow', 'Anyone', 'Web server, port 443'],
          ['Block', 'Anyone', 'Office PC, port 3389'],
          ['Allow', 'Internal network', 'Internet'],
          ['Block', 'Anyone', 'Everything else'],
        ],
      },
      steps: [
        {
          title: 'A border with rules',
          text: 'The firewall sits between the Internet and the internal network. It checks who is sending, to whom, and on which port.',
        },
        {
          title: 'A visitor opens the website',
          text: 'The envelope goes to the web server on port 443 (HTTPS). The first rule matches: it may pass.',
          packets: [{ path: ['visit', 'fw', 'web'], kind: 'req', label: ':443' }],
          activeRow: 0,
          marks: { fw: ['Rule 1: pass', 'yes'] },
          envelope: { from: 'Visitor', to: 'Web server', fields: [['Port', 'TCP 443 (HTTPS)']] },
        },
        {
          title: 'The intruder tries remote desktop',
          text: 'They want to control the office PC on port 3389. The second rule forbids it.',
          packets: [{ path: ['bad', 'fw'], kind: 'req', label: ':3389', blocked: true }],
          activeRow: 1,
          marks: { fw: ['Rule 2: no', 'no'] },
          envelope: { from: 'Intruder', to: 'Office PC', fields: [['Port', 'TCP 3389 (RDP)']] },
        },
        {
          title: 'They try another port',
          text: 'They try port 22 (SSH) on the web server. None of the specific rules matches, so the last one applies: block everything else.',
          packets: [{ path: ['bad', 'fw'], kind: 'req', label: ':22', blocked: true }],
          activeRow: 3,
          marks: { fw: ['Not listed', 'no'] },
          envelope: { from: 'Intruder', to: 'Web server', fields: [['Port', 'TCP 22 (SSH)']] },
        },
        {
          title: 'Going out is allowed',
          text: 'The office PC visits a website. The third rule allows it, and the firewall notes that this conversation is open.',
          packets: [{ path: ['pc', 'fw', 'site'], kind: 'req', label: 'Going out' }],
          activeRow: 2,
          marks: { fw: ['Noted', 'info'] },
          envelope: { from: 'Office PC', to: 'Outside site', fields: [['Port', 'TCP 443']] },
        },
        {
          title: 'The reply comes back without another rule',
          text: 'A “stateful” firewall remembers conversations started from inside and lets in the replies that belong to them.',
          packets: [{ path: ['site', 'fw', 'pc'], kind: 'res', label: 'Reply' }],
          marks: { fw: ['Expected it', 'yes'] },
          envelope: { from: 'Outside site', to: 'Office PC', message: 'A reply to a request already on record.' },
        },
      ],
    },
    {
      id: 'read',
      label: 'WAF: reading the request',
      nodes: readNodes,
      links: readLinks,
      zones: [{ label: 'Internet', x: 2, y: 2, w: 22, h: 96 }],
      steps: [
        {
          title: 'Two checkpoints in a row',
          text: 'A normal firewall decides by addresses and ports. A request to a website on port 443 is allowed, whatever it asks for. The WAF sits in front of the web application and reads the web request itself.',
        },
        {
          title: 'A normal request',
          text: 'A visitor searches for shoes. Both the firewall and the WAF find nothing wrong, and the request reaches the application.',
          packets: [{ path: ['vis', 'fw', 'waf', 'app'], kind: 'req', label: 'Search' }],
          marks: { waf: ['Fine', 'yes'] },
          envelope: {
            from: 'Visitor',
            to: 'Web app, port 443',
            fields: [['Request', 'GET /search?q=shoes'], ['Verdict', 'Normal: pass it on']],
          },
        },
        {
          title: 'The firewall lets the attacker in',
          text: 'The attacker also connects to port 443, so the firewall allows it. The address and the port are perfectly legal. Only the content is hostile.',
          packets: [{ path: ['bad', 'fw'], kind: 'req', label: 'Exploit' }],
          marks: { fw: ['Allowed', 'yes'] },
          envelope: {
            from: 'Attacker',
            to: 'Web app, port 443',
            fields: [['Port', '443: allowed'], ['Request', 'GET /search?q=\' OR \'1\'=\'1']],
          },
        },
        {
          title: 'The WAF reads it and blocks it',
          text: 'The WAF spots a pattern typical of SQL injection: text meant to trick the database behind the site. It drops the request and sends the attacker an error page.',
          packets: [{ path: ['fw', 'waf'], kind: 'req', label: 'Exploit', blocked: true }],
          marks: { waf: ['Blocked', 'no'] },
          envelope: {
            title: 'What the WAF decided',
            fields: [['Rule', 'SQL injection'], ['Action', 'Block and log'], ['Reply', '403 Forbidden']],
          },
        },
        {
          title: 'The application never sees it',
          text: 'The application does not receive the request, so a bug in its code could not be exploited this time. The WAF is a safety net: the bug is still there and needs to be fixed in the code.',
          marks: { app: ['Untouched', 'yes'] },
        },
      ],
    },
    {
      id: 'bots',
      label: 'WAF: stopping bots',
      nodes: botNodes,
      links: botLinks,
      steps: [
        {
          title: 'Someone guesses passwords',
          text: 'A bot tries one password after another on the login page. Each request on its own looks like a normal sign-in.',
          packets: [
            { path: ['bot', 'waf', 'app'], kind: 'req', label: 'Login' },
            { path: ['bot', 'waf', 'app'], kind: 'req', label: 'Login', at: 1 },
          ],
        },
        {
          title: 'The WAF counts',
          text: 'A rate limit rule counts requests from each address. People do not try 50 passwords in a minute, bots do.',
          marks: { waf: ['Counting', 'info'] },
          envelope: {
            title: 'Rule: rate limit',
            fields: [['Limit', '10 sign-ins a minute per address'], ['198.51.100.7', '47 so far']],
          },
        },
        {
          title: 'Over the limit',
          text: 'The bot has passed the limit. The WAF blocks its next requests for a while, or asks it to solve a challenge such as a CAPTCHA that people can pass.',
          packets: [{ path: ['bot', 'waf'], kind: 'req', label: 'Login', blocked: true }],
          marks: { waf: ['Too many', 'no'] },
          envelope: {
            from: 'Bot',
            to: 'Login page',
            fields: [['Action', 'Block for 10 minutes, or challenge'], ['Reply', '429 Too Many Requests']],
          },
        },
        {
          title: 'Real visitors carry on',
          text: 'Other visitors are counted separately, so they are not affected. One normal sign-in goes through.',
          packets: [{ path: ['vis', 'waf', 'app'], kind: 'req', label: 'Login' }],
          marks: { waf: ['Fine', 'yes'], app: ['Signed in', 'yes'] },
        },
      ],
    },
  ],
  compare: [
    {
      title: 'Firewall and WAF compared',
      columns: ['', 'Firewall', 'WAF'],
      rows: [
        ['Looks at', 'Addresses, ports and protocols', 'The content of web requests'],
        ['Example rule', 'Allow port 443 to the web server', 'Block requests that look like SQL injection'],
        ['Protects against', 'Unwanted connections', 'Attacks on a website or API'],
        ['Blind to', 'What is inside an allowed connection', 'Anything that is not web traffic'],
      ],
    },
    {
      title: 'What a WAF looks for',
      columns: ['Attack', 'What it tries'],
      rows: [
        ['SQL injection', 'Tricks the database into running the attacker’s commands'],
        ['Cross-site scripting (XSS)', 'Runs the attacker’s script in other visitors’ browsers'],
        ['Path traversal', 'Reads files outside the folder meant for the web'],
        ['Bots and floods', 'Guess passwords, copy content or overload the site'],
      ],
    },
  ],
  remember: [
    'Rules are read in order, and usually the first match wins.',
    'Good practice is to block everything and allow only what is needed.',
    'A stateful firewall remembers connections and lets the replies back in.',
    'A WAF reads web requests, so it can stop attacks such as SQL injection that a port rule cannot see.',
  ],
  warning:
    'A firewall is not an antivirus: if you allow traffic to a website, a dangerous file downloaded from it can still get through. A WAF is a safety net, not a cure: it can block legitimate requests by mistake, a disguised attack can slip past it, and the bugs in the code still need fixing.',
  facts: [
    ['Basic checks', 'Source and destination IP, protocol, port'],
    ['Types', 'Stateless looks at each envelope alone, stateful remembers conversations'],
    ['Advanced firewalls', 'Also recognise the application and the content (NGFW)'],
    ['Where it lives', 'In the router, in the operating system or in a dedicated appliance'],
    ['WAF traffic', 'HTTP and HTTPS, including the APIs built on them'],
    ['Where a WAF runs', 'In front of the web app: a cloud service, an appliance or a reverse proxy module'],
    ['WAF and HTTPS', 'It works where HTTPS is decrypted, or ends the encryption itself'],
    ['WAF modes', 'Log only, to test the rules, or block'],
    ['A list to know', 'The OWASP Top 10, the most common web application risks'],
  ],
}
