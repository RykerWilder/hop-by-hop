const staticScene = {
  id: 'static',
  label: 'Static routes',
  nodes: [
    { id: 'pc', icon: 'laptop', label: 'Alice', x: 13, y: 50 },
    { id: 'r1', icon: 'router', label: 'Router 1', x: 38, y: 50 },
    { id: 'r2', icon: 'router', label: 'Router 2', x: 60, y: 22 },
    { id: 'r3', icon: 'router', label: 'Router 3', x: 60, y: 78 },
    { id: 'partner', icon: 'server', label: 'Partner', sub: '203.0.113.0/24', x: 84, y: 22 },
    { id: 'net', icon: 'globe', label: 'Internet', x: 84, y: 78 },
  ],
  links: [['pc', 'r1'], ['r1', 'r2'], ['r1', 'r3'], ['r2', 'partner'], ['r3', 'net']],
  table: { title: 'Router 1’s routing table', columns: ['Destination', 'Next hop', 'Added by'], empty: 'Empty' },
  steps: [
    {
      title: 'A routing table: where to next?',
      text: 'Every router keeps a table: for each destination network, which neighbour should get the packet next. A router never plans the whole journey, only the next hop. The next router does the same.',
    },
    {
      title: 'Networks it is connected to',
      text: 'Router 1 knows its own network without being told.',
      rows: [['192.168.1.0/24', 'Connected', 'Automatic']],
    },
    {
      title: 'An administrator adds a static route',
      text: 'The partner network is reached through Router 2, so someone types a route to say so.',
      rows: [['203.0.113.0/24', 'Router 2', 'Admin']],
    },
    {
      title: 'A default route catches the rest',
      text: '0.0.0.0/0 means “any address”. It is used when nothing more specific matches, and usually points toward the Internet.',
      rows: [['0.0.0.0/0', 'Router 3', 'Admin']],
    },
    {
      title: 'The most specific route wins',
      text: 'A packet for 203.0.113.10 matches both 203.0.113.0/24 and 0.0.0.0/0. The longer prefix is more specific, so it wins and the packet goes to Router 2. A packet for 198.51.100.7 matches only the default route and goes to Router 3.',
      packets: [
        { path: ['pc', 'r1', 'r2', 'partner'], kind: 'req', label: 'To partner' },
        { path: ['pc', 'r1', 'r3', 'net'], kind: 'req', label: 'To Internet', at: 3.2 },
      ],
      marks: { partner: ['Arrived', 'yes'], net: ['Arrived', 'yes'] },
      envelope: {
        title: 'Router 1 decides',
        fields: [['To 203.0.113.10', 'Matches /24 and /0, so /24 wins: Router 2'], ['To 198.51.100.7', 'Matches only /0: Router 3']],
      },
    },
    {
      title: 'But static routes do not adapt',
      text: 'If the link behind Router 2 fails, Router 1 keeps sending packets that way, because nobody told it otherwise. Static routes are simple and predictable, but a person has to fix them.',
      packets: [{ path: ['pc', 'r1', 'r2'], kind: 'req', label: 'To partner', blocked: true }],
      marks: { r2: ['Link down', 'no'] },
      envelope: { from: 'Router 1', to: 'Router 2', message: 'My route still says: go this way.' },
    },
  ],
}

const ospfScene = {
  id: 'ospf',
  label: 'OSPF (inside a company)',
  nodes: [
    { id: 'r1', icon: 'router', label: 'Router 1', x: 13, y: 50 },
    { id: 'r2', icon: 'router', label: 'Router 2', x: 50, y: 22 },
    { id: 'r3', icon: 'router', label: 'Router 3', x: 50, y: 78 },
    { id: 'r4', icon: 'router', label: 'Router 4', sub: '10.2.0.0/24', x: 87, y: 50 },
  ],
  links: [['r1', 'r2'], ['r1', 'r3'], ['r2', 'r4'], ['r3', 'r4']],
  table: { title: 'Router 1’s route to 10.2.0.0/24', columns: ['Destination', 'Next hop', 'Cost'], empty: 'Not known yet' },
  steps: [
    {
      title: 'Routers that talk to each other',
      text: 'With many routers, typing routes by hand does not scale. A routing protocol lets routers find each other and share what they know. OSPF is the most common one inside a company. The cost of a link depends on its speed.',
    },
    {
      title: 'Hello: finding neighbours',
      text: 'Each router greets the routers next to it, and keeps doing so to check they are alive.',
      packets: [
        { path: ['r1', 'r2'], kind: 'bcast', label: 'Hello' },
        { path: ['r1', 'r3'], kind: 'bcast', label: 'Hello' },
        { path: ['r4', 'r2'], kind: 'bcast', label: 'Hello' },
        { path: ['r4', 'r3'], kind: 'bcast', label: 'Hello' },
      ],
      envelope: {
        title: 'OSPF Hello',
        fields: [['Sent to', '224.0.0.5 (all OSPF routers)'], ['Carried in', 'IP protocol 89'], ['Purpose', 'Find neighbours, check they are alive']],
      },
    },
    {
      title: 'Sharing what each one knows',
      text: 'Each router announces its links and their costs. The announcements are passed along, router to router, until all of them hold the same map of the network.',
      packets: [
        { path: ['r4', 'r2', 'r1'], kind: 'data', label: 'R4 links' },
        { path: ['r4', 'r3', 'r1'], kind: 'data', label: 'R4 links' },
      ],
      marks: { r1: ['Same map', 'yes'] },
      envelope: {
        title: 'Link-state advertisement',
        fields: [['From', 'Router 4'], ['Links', 'To Router 2: cost 10. To Router 3: cost 20'], ['Network', '10.2.0.0/24']],
      },
    },
    {
      title: 'Each router picks the cheapest path',
      text: 'Using the map, every router runs a shortest-path calculation. Router 1 finds that going through Router 2 costs 20 and going through Router 3 costs 30, so it chooses Router 2.',
      packets: [{ path: ['r1', 'r2', 'r4'], kind: 'req', label: 'Traffic' }],
      rows: [['10.2.0.0/24', 'Router 2', '20']],
      marks: { r4: ['Arrived', 'yes'] },
      envelope: {
        title: 'Router 1 compares',
        fields: [['Via Router 2', '10 + 10 = 20'], ['Via Router 3', '10 + 20 = 30'], ['Chosen', 'Router 2']],
      },
    },
    {
      title: 'A link fails',
      text: 'Router 2 stops hearing Hellos from Router 4. After the dead interval (40 seconds by default, often tuned shorter) it declares that link down.',
      packets: [{ path: ['r4', 'r2'], kind: 'bcast', label: 'Hello', blocked: true }],
      marks: { r2: ['No Hello', 'no'] },
      envelope: { from: 'Router 2', to: 'Everyone', message: 'The link to Router 4 is down.' },
    },
    {
      title: 'The news spreads and the routes change',
      text: 'The change is passed to every router, and each one recalculates. Router 1 now uses Router 3, which costs 10 + 20 = 30. No person did anything.',
      packets: [
        { path: ['r2', 'r1'], kind: 'data', label: 'Link down' },
        { path: ['r4', 'r3', 'r1'], kind: 'data', label: 'Link down' },
      ],
      rows: [['10.2.0.0/24', 'Router 3', '30']],
      marks: { r1: ['New route', 'yes'] },
      envelope: {
        title: 'Router 1 recalculates',
        fields: [['Via Router 2', 'Link down'], ['Via Router 3', '10 + 20 = 30'], ['Chosen', 'Router 3']],
      },
    },
    {
      title: 'Traffic goes around the failure',
      text: 'Packets now take the longer but working path.',
      packets: [{ path: ['r1', 'r3', 'r4'], kind: 'req', label: 'Traffic' }],
      marks: { r4: ['Arrived', 'yes'] },
    },
  ],
}

const bgpScene = {
  id: 'bgp',
  label: 'BGP (between networks)',
  nodes: [
    { id: 'isp', icon: 'router', label: 'Your ISP', sub: 'AS 64496', x: 13, y: 50 },
    { id: 'transit', icon: 'router', label: 'Transit', sub: 'AS 64497', x: 50, y: 22 },
    { id: 'other', icon: 'router', label: 'Other ISP', sub: 'AS 64499', x: 50, y: 78 },
    { id: 'host', icon: 'server', label: 'Hosting', sub: 'AS 64498', x: 87, y: 22 },
  ],
  links: [['host', 'transit'], ['transit', 'isp'], ['transit', 'other'], ['other', 'isp']],
  table: { title: 'Routes your ISP has learned', columns: ['Destination', 'AS path'], empty: 'Nothing yet' },
  steps: [
    {
      title: 'A network of networks',
      text: 'The Internet is made of thousands of independent networks called autonomous systems, each with its own number. Inside each one, a protocol such as OSPF is used. BGP is how they exchange routes with each other. These AS numbers are reserved for examples.',
    },
    {
      title: 'The host announces its addresses',
      text: 'Hosting tells its neighbour which addresses it can deliver traffic to.',
      packets: [{ path: ['host', 'transit'], kind: 'req', label: 'I own it' }],
      envelope: {
        title: 'BGP announcement',
        fields: [['Prefix', '203.0.113.0/24'], ['AS path', '64498'], ['Meaning', 'Send traffic for this prefix to me']],
      },
    },
    {
      title: 'Each network passes it on',
      text: 'Transit adds its own AS number to the front of the path and tells its neighbours. Your ISP records the route.',
      packets: [
        { path: ['transit', 'isp'], kind: 'req', label: 'Route' },
        { path: ['transit', 'other'], kind: 'req', label: 'Route' },
      ],
      rows: [['203.0.113.0/24', '64497 64498']],
      envelope: { title: 'Passed on', fields: [['Prefix', '203.0.113.0/24'], ['AS path', '64497 64498']] },
    },
    {
      title: 'A longer route arrives too',
      text: 'The other ISP passes the route on as well, with its own number added. Now your ISP has two ways to reach the same addresses.',
      packets: [{ path: ['other', 'isp'], kind: 'req', label: 'Route' }],
      rows: [['203.0.113.0/24', '64499 64497 64498']],
      envelope: { title: 'Passed on again', fields: [['Prefix', '203.0.113.0/24'], ['AS path', '64499 64497 64498']] },
    },
    {
      title: 'The best path is chosen',
      text: 'BGP follows policy first, for example preferring paths through paying customers. When policy ties, it prefers the shorter AS path. Here the route through Transit crosses two networks and the other crosses three.',
      packets: [{ path: ['isp', 'transit', 'host'], kind: 'req', label: 'Traffic' }],
      marks: { host: ['Arrived', 'yes'] },
      envelope: {
        title: 'Your ISP compares',
        fields: [['Via 64497', 'Two networks in the path'], ['Via 64499', 'Three networks in the path'], ['Chosen', 'Via Transit']],
      },
    },
    {
      title: 'Trust is the weak spot',
      text: 'BGP largely trusts what neighbours announce. A mistaken or malicious announcement can pull traffic to the wrong place. Operators defend with filters and with RPKI, signed records that say which network may announce which addresses.',
      envelope: {
        title: 'A route leak or hijack',
        fields: [['Problem', 'A network announces addresses it does not own'], ['Defence', 'Filters, and RPKI validation']],
      },
    },
  ],
}

export default {
  id: 'routing',
  name: 'Routing',
  full: 'How routers choose the way: static routes, OSPF and BGP',
  icon: 'route',
  keywords: 'router ospf bgp route table gateway static',
  short: 'How routers decide where each packet goes next.',
  analogy:
    'Road signs at a junction. Each sign only says “this way for that city”, and you never see the whole map, yet following the signs hop after hop gets you there. Routing protocols are how the signs get updated when a road closes.',
  scenes: [staticScene, ospfScene, bgpScene],
  compare: {
    title: 'Static routes, OSPF and BGP',
    columns: ['', 'Static', 'OSPF', 'BGP'],
    rows: [
      ['Used for', 'Small or simple networks', 'Inside one company', 'Between companies'],
      ['Routes come from', 'Typed by hand', 'Neighbour routers', 'Neighbour networks'],
      ['Reacts to failure', 'No', 'Within seconds', 'More slowly, by policy'],
      ['Chooses by', 'Most specific match', 'Lowest total cost', 'Policy, then shortest AS path'],
      ['Carried over', 'Nothing', 'IP protocol 89', 'TCP port 179'],
    ],
  },
  remember: [
    'A router only decides the next hop, using the most specific route that matches.',
    'Static routes are typed by hand. Dynamic protocols learn and adapt.',
    'OSPF works inside a company. BGP connects the networks that make up the Internet.',
  ],
  warning:
    'Because BGP trusts announcements, a wrong one can send traffic across the world or take a service offline. Operators filter announcements and use RPKI.',
  facts: [
    ['Layer', 'Network (3)'],
    ['See the table', 'route print (Windows), ip route (Linux), netstat -rn (macOS)'],
    ['OSPF', 'IP protocol 89, multicast to 224.0.0.5'],
    ['BGP', 'TCP port 179'],
    ['Traceroute', 'Shows the routers a packet crossed (see ICMP)'],
  ],
}
