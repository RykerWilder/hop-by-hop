const natScene = {
  id: 'nat',
  label: 'NAT (one to one)',
  nodes: [
    { id: 'pc1', icon: 'laptop', label: 'PC 1', sub: '192.168.1.10', x: 13, y: 26 },
    { id: 'pc2', icon: 'desktop', label: 'PC 2', sub: '192.168.1.11', x: 13, y: 75 },
    { id: 'rt', icon: 'router', label: 'NAT router', sub: '2 public IPs', x: 50, y: 51 },
    { id: 'srv', icon: 'server', label: 'Website', sub: '198.51.100.80', x: 86, y: 51 },
  ],
  links: [['pc1', 'rt'], ['pc2', 'rt'], ['rt', 'srv']],
  zones: [
    { label: 'Private network', x: 2, y: 2, w: 34, h: 96 },
    { label: 'Internet', x: 68, y: 2, w: 30, h: 96 },
  ],
  table: { title: 'Router’s NAT table', columns: ['Private IP', 'Public IP'], empty: 'No translations yet' },
  steps: [
    {
      title: 'Private addresses stay at home',
      text: 'Addresses like 192.168.x.x are used in millions of networks, so they cannot be used on the Internet. The router has to replace them. Here it has two public addresses: 203.0.113.5 and 203.0.113.6.',
    },
    {
      title: 'PC 1 sends to the website',
      text: 'The envelope leaves with the private address as the sender.',
      packets: [{ path: ['pc1', 'rt'], kind: 'req', label: 'Private' }],
      envelope: { from: '192.168.1.10 (private)', to: '198.51.100.80', message: 'Send me the page.' },
    },
    {
      title: 'The router changes the sender',
      text: 'It swaps the private IP for a free public IP and writes down the pairing.',
      packets: [{ path: ['rt', 'srv'], kind: 'req', label: 'Public' }],
      rows: [['192.168.1.10', '203.0.113.5']],
      envelope: {
        from: '203.0.113.5 (it was 192.168.1.10)',
        to: '198.51.100.80',
        message: 'Send me the page.',
      },
    },
    {
      title: 'PC 2 gets the second address',
      text: 'Each device going out takes a whole public IP for itself.',
      packets: [{ path: ['pc2', 'rt', 'srv'], kind: 'req', label: 'PC 2' }],
      rows: [['192.168.1.11', '203.0.113.6']],
      envelope: { from: '192.168.1.11, which the router changes to 203.0.113.6', to: '198.51.100.80' },
    },
    {
      title: 'The answer comes back',
      text: 'The website replies to the public IP. The router checks its table and puts the right private address back.',
      packets: [{ path: ['srv', 'rt', 'pc1'], kind: 'res', label: 'Page' }],
      marks: { pc1: ['Arrived', 'yes'] },
      envelope: { from: '198.51.100.80', to: '203.0.113.5, which the router changes to 192.168.1.10' },
    },
    {
      title: 'The limit: public IPs run out',
      text: 'With only two public addresses, a third device would have to wait. The answer is to use ports as well: that is PAT. A fixed one-to-one pairing (static NAT) is still useful to make an internal server reachable.',
    },
  ],
}

const patScene = {
  id: 'pat',
  label: 'PAT (many to one)',
  nodes: [
    { id: 'pc', icon: 'laptop', label: 'Laptop', sub: '192.168.1.10', x: 13, y: 18 },
    { id: 'phone', icon: 'phone', label: 'Phone', sub: '192.168.1.11', x: 13, y: 50 },
    { id: 'tv', icon: 'tv', label: 'TV', sub: '192.168.1.12', x: 13, y: 80 },
    { id: 'rt', icon: 'router', label: 'PAT router', sub: '203.0.113.5', x: 50, y: 50 },
    { id: 'srv', icon: 'server', label: 'Website', sub: '198.51.100.80', x: 86, y: 50 },
  ],
  links: [['pc', 'rt'], ['phone', 'rt'], ['tv', 'rt'], ['rt', 'srv']],
  zones: [
    { label: 'Home', x: 2, y: 2, w: 34, h: 96 },
    { label: 'Internet', x: 68, y: 2, w: 30, h: 96 },
  ],
  table: { title: 'Router’s PAT table', columns: ['Inside (IP:port)', 'Outside (IP:port)'], empty: 'No translations yet' },
  steps: [
    {
      title: 'One public IP for the whole home',
      text: 'This is what your router does. The port is a number that identifies a single conversation, a bit like an extension on a switchboard.',
    },
    {
      title: 'Three devices send at once',
      text: 'Notice that the laptop and the phone happened to choose the same source port, 51000.',
      packets: [
        { path: ['pc', 'rt'], kind: 'req', label: ':51000' },
        { path: ['phone', 'rt'], kind: 'req', label: ':51000' },
        { path: ['tv', 'rt'], kind: 'req', label: ':49500' },
      ],
      envelope: {
        from: 'Three different private senders',
        to: '198.51.100.80:443',
        fields: [['Laptop', '192.168.1.10:51000'], ['Phone', '192.168.1.11:51000'], ['TV', '192.168.1.12:49500']],
      },
    },
    {
      title: 'Same IP, different ports',
      text: 'The router puts its public IP on every envelope and gives each one a different port. Many real routers keep the original port if it is free and change it only when there is a clash.',
      packets: [
        { path: ['rt', 'srv'], kind: 'req', label: ':40001', at: 0 },
        { path: ['rt', 'srv'], kind: 'req', label: ':40002', at: 0.35 },
        { path: ['rt', 'srv'], kind: 'req', label: ':40003', at: 0.7 },
      ],
      rows: [
        ['192.168.1.10:51000', '203.0.113.5:40001'],
        ['192.168.1.11:51000', '203.0.113.5:40002'],
        ['192.168.1.12:49500', '203.0.113.5:40003'],
      ],
      envelope: { from: '203.0.113.5:40001, :40002, :40003', to: '198.51.100.80:443' },
    },
    {
      title: 'The port says who it is for',
      text: 'The website replies to port 40002. The router looks in its table and delivers to the phone.',
      packets: [{ path: ['srv', 'rt', 'phone'], kind: 'res', label: 'Reply' }],
      marks: { phone: ['That is mine', 'yes'] },
      envelope: {
        from: '198.51.100.80:443',
        to: '203.0.113.5:40002',
        fields: [['The router turns it into', '192.168.1.11:51000']],
      },
    },
    {
      title: 'An envelope nobody expected',
      text: 'Something arrives from outside on a port with no pairing: the router does not know who to give it to and drops it. To let someone in you set up port forwarding.',
      packets: [{ path: ['srv', 'rt'], kind: 'req', label: ':40999', blocked: true }],
      marks: { rt: ['Whose is it?', 'no'] },
      envelope: { from: 'A stranger', to: '203.0.113.5:40999', message: 'No matching row in the table.' },
    },
  ],
}

const cgnatScene = {
  id: 'cgnat',
  label: 'CGNAT (twice)',
  nodes: [
    { id: 'pc', icon: 'laptop', label: 'Your PC', sub: '192.168.1.10', x: 13, y: 27 },
    { id: 'rt', icon: 'router', label: 'Your router', sub: '100.64.0.2', x: 38, y: 27 },
    { id: 'npc', icon: 'desktop', label: 'Their PC', sub: '192.168.1.10', x: 13, y: 76 },
    { id: 'nrt', icon: 'router', label: 'Their router', sub: '100.64.0.3', x: 38, y: 76 },
    { id: 'cg', icon: 'cgnat', label: 'CGNAT', sub: '203.0.113.5', x: 63, y: 51 },
    { id: 'srv', icon: 'server', label: 'Website', sub: '198.51.100.80', x: 87, y: 51 },
  ],
  links: [['pc', 'rt'], ['rt', 'cg'], ['npc', 'nrt'], ['nrt', 'cg'], ['cg', 'srv']],
  zones: [
    { label: 'Your home', x: 2, y: 2, w: 47, h: 46 },
    { label: 'Neighbour’s home', x: 2, y: 52, w: 47, h: 46 },
    { label: 'Provider', x: 52, y: 2, w: 22, h: 96 },
  ],
  table: { title: 'Provider’s table (CGNAT)', columns: ['Customer (IP:port)', 'Public (IP:port)'], empty: 'No translations yet' },
  steps: [
    {
      title: 'More customers than addresses',
      text: 'Public IPv4 addresses are scarce, so many providers make several customers share one. Your router gets an in-between address from the range 100.64.0.0/10.',
    },
    {
      title: 'First change: your router',
      text: 'Your router does the usual PAT, but its “outside” address is not really public.',
      packets: [{ path: ['pc', 'rt', 'cg'], kind: 'req', label: 'You' }],
      envelope: {
        from: '192.168.1.10:51000, which the router changes to 100.64.0.2:40001',
        to: '198.51.100.80:443',
      },
    },
    {
      title: 'Second change: the provider',
      text: 'The provider’s device translates again, this time into the shared public IP.',
      packets: [{ path: ['cg', 'srv'], kind: 'req', label: ':12001' }],
      rows: [['100.64.0.2:40001', '203.0.113.5:12001']],
      envelope: { from: '203.0.113.5:12001 (it was 100.64.0.2:40001)', to: '198.51.100.80:443' },
    },
    {
      title: 'Your neighbour leaves from the same IP',
      text: 'To the website, you and your neighbour have the same address: only the ports differ. Even the private IPs inside the two homes can be identical with no problem.',
      packets: [{ path: ['npc', 'nrt', 'cg', 'srv'], kind: 'data', label: 'Theirs' }],
      rows: [['100.64.0.3:40001', '203.0.113.5:12002']],
      envelope: { from: '203.0.113.5:12002', to: '198.51.100.80:443' },
    },
    {
      title: 'The reply is translated back twice',
      text: 'The provider finds your router, and your router finds your PC.',
      packets: [{ path: ['srv', 'cg', 'rt', 'pc'], kind: 'res', label: 'Reply' }],
      marks: { pc: ['Arrived', 'yes'] },
      envelope: { from: '198.51.100.80:443', to: '203.0.113.5:12001' },
    },
    {
      title: 'The problem: getting in from outside',
      text: 'You want to reach your home camera from far away. The request stops at the provider, where you cannot open ports. Typical solutions: ask for a public IP, use IPv6, a VPN or a tunnel service.',
      packets: [{ path: ['srv', 'cg'], kind: 'req', label: 'Let me in', blocked: true }],
      marks: { cg: ['For whom?', 'no'] },
      envelope: { from: 'You, away from home', to: '203.0.113.5:8080', message: 'Port forwarding on your router is not enough.' },
    },
  ],
}

export default {
  id: 'nat',
  name: 'NAT, PAT and CGNAT',
  menu: 'NAT, PAT, CGNAT',
  full: 'Network Address Translation',
  icon: 'router',
  keywords: 'pat cgnat port address translation private public',
  short: 'How many private addresses get out to the Internet.',
  analogy:
    'An office with many extensions and few outside lines: the operator changes the caller’s number and notes who was talking, so the answer can be passed back to them.',
  scenes: [natScene, patScene, cgnatScene],
  compare: {
    title: 'NAT, PAT and CGNAT compared',
    columns: ['', 'One-to-one NAT', 'PAT', 'CGNAT'],
    rows: [
      ['What changes', 'Only the IP', 'IP and port', 'IP and port, a second time'],
      ['Public IPs', 'One per device going out', 'One for the whole network', 'One shared by many customers'],
      ['Who runs it', 'You or your company', 'Your router', 'Your provider'],
      ['Receiving from outside', 'Yes, with a fixed pairing', 'Yes, with port forwarding', 'Usually not'],
    ],
  },
  remember: [
    'In everyday talk “NAT” often means the PAT done by a home router.',
    'PAT is also called NAPT or “NAT overload”.',
    'CGNAT is one more NAT, done by your provider.',
  ],
  warning:
    'NAT is not a firewall. It drops envelopes it cannot match to anyone, but it does not replace real security rules.',
  facts: [
    ['Private IP ranges', '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16'],
    ['Range reserved for CGNAT', '100.64.0.0/10 (100.64.0.0 to 100.127.255.255)'],
    ['Are you behind CGNAT?', 'Likely if your router’s WAN IP is in that range, or differs from the one websites see'],
    ['Why it exists', 'There are too few IPv4 addresses. IPv6 has enough for everyone'],
  ],
}
