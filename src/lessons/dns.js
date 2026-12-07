const nodes = [
  { id: 'pc', icon: 'laptop', label: 'Your PC', x: 13, y: 50 },
  { id: 'res', icon: 'dns', label: 'Resolver', x: 42, y: 50 },
  { id: 'root', icon: 'server', label: 'Root', sub: 'top level', x: 84, y: 18 },
  { id: 'tld', icon: 'server', label: '.com', sub: 'TLD server', x: 84, y: 50 },
  { id: 'auth', icon: 'server', label: 'example.com', sub: 'authoritative', x: 84, y: 80 },
]
const links = [['pc', 'res'], ['res', 'root'], ['res', 'tld'], ['res', 'auth']]

const ask = (to, question, answer) => [
  { path: ['res', to], kind: 'req', label: question },
  { path: [to, 'res'], kind: 'res', label: answer, at: 1.3 },
]

export default {
  id: 'dns',
  name: 'DNS',
  full: 'Domain Name System',
  icon: 'dns',
  keywords: 'domain name resolver nameserver nslookup dig record cache lookup',
  short: 'Turns names like example.com into IP addresses.',
  analogy:
    'The phone book of the Internet: you know the name, DNS finds the number. If your assistant does not know it, they ask around, starting from the top of the index.',
  scenes: [
    {
      id: 'lookup',
      label: 'Looking up a name',
      nodes,
      links,
      table: { title: 'Resolver’s cache', columns: ['Name', 'Address', 'Keep for'], empty: 'Nothing saved yet' },
      steps: [
        {
          title: 'You type www.example.com',
          text: 'Computers connect to IP addresses, not names. Before opening the site, your PC has to find the address.',
        },
        {
          title: 'The PC asks a resolver',
          text: 'The resolver does the searching for you. It is usually run by your provider or router, or you can choose a public one.',
          packets: [{ path: ['pc', 'res'], kind: 'req', label: 'Where?' }],
          envelope: { from: 'Your PC', to: 'Resolver, port 53', fields: [['Question', 'A record of www.example.com']] },
        },
        {
          title: 'First stop: a root server',
          text: 'The root does not know the address, but it knows who handles names ending in .com.',
          packets: ask('root', 'Who?', 'Ask .com'),
          envelope: { from: 'Root server', to: 'Resolver', message: 'Ask the servers for .com. Here they are.' },
        },
        {
          title: 'Second stop: the .com server',
          text: 'It does not know the address either, but it knows which server is in charge of example.com.',
          packets: ask('tld', 'Who?', 'Ask them'),
          envelope: { from: '.com server', to: 'Resolver', message: 'Ask the name servers of example.com.' },
        },
        {
          title: 'Third stop: the authoritative server',
          text: 'This server holds the official records of the domain and gives the answer.',
          packets: ask('auth', 'Address?', 'Here'),
          rows: [['www.example.com', '203.0.113.10', '3600 s']],
          envelope: {
            from: 'Authoritative server',
            to: 'Resolver',
            fields: [['Type', 'A (IPv4 address)'], ['Address', '203.0.113.10'], ['TTL', '3600 seconds']],
          },
        },
        {
          title: 'The answer reaches your PC',
          text: 'Now the browser can connect to that address.',
          packets: [{ path: ['res', 'pc'], kind: 'res', label: 'Address' }],
          marks: { pc: ['Got it', 'yes'] },
          envelope: { from: 'Resolver', to: 'Your PC', message: 'www.example.com is 203.0.113.10.' },
        },
        {
          title: 'Next time it is almost instant',
          text: 'Until the TTL runs out, the resolver answers from its cache without asking anyone else.',
          packets: [
            { path: ['pc', 'res'], kind: 'req', label: 'Where?' },
            { path: ['res', 'pc'], kind: 'res', label: 'Address', at: 1.3 },
          ],
          marks: { pc: ['That was quick', 'yes'] },
          envelope: { from: 'Resolver', to: 'Your PC', message: 'Already saved: 203.0.113.10.' },
        },
      ],
    },
  ],
  compare: {
    title: 'Common record types',
    columns: ['Record', 'What it holds', 'Example'],
    rows: [
      ['A', 'IPv4 address', '203.0.113.10'],
      ['AAAA', 'IPv6 address', '2001:db8::10'],
      ['CNAME', 'Another name (alias)', 'www points to example.com'],
      ['MX', 'Mail server of the domain', 'mail.example.com'],
      ['NS', 'Name servers of the domain', 'ns1.example.com'],
      ['TXT', 'Free text, also used for SPF and DKIM', 'v=spf1 mx -all'],
    ],
  },
  remember: [
    'DNS translates names into addresses.',
    'The resolver does the legwork and caches the answers.',
    'The TTL says how long an answer may be kept.',
  ],
  warning:
    'Classic DNS is not encrypted, so others on the path can see which names you ask for. DNS over TLS and DNS over HTTPS encrypt the questions.',
  facts: [
    ['Port', '53, UDP and TCP'],
    ['Encrypted variants', 'DNS over TLS (853), DNS over HTTPS (443)'],
    ['Try it', 'nslookup example.com (or dig example.com)'],
    ['Clear the cache on Windows', 'ipconfig /flushdns'],
  ],
}
