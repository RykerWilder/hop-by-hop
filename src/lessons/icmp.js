const nodes = [
  { id: 'pc', icon: 'laptop', label: 'Your PC', x: 13, y: 50 },
  { id: 'r1', icon: 'router', label: 'Router 1', x: 38, y: 50 },
  { id: 'r2', icon: 'router', label: 'Router 2', x: 62, y: 50 },
  { id: 'srv', icon: 'server', label: 'Server', x: 87, y: 50 },
]
const links = [['pc', 'r1'], ['r1', 'r2'], ['r2', 'srv']]
const all = ['pc', 'r1', 'r2', 'srv']
const back = ['srv', 'r2', 'r1', 'pc']

export default {
  id: 'icmp',
  name: 'ICMP',
  full: 'Internet Control Message Protocol',
  icon: 'ping',
  keywords: 'ping traceroute tracert ttl echo unreachable',
  short: 'The messages behind ping and traceroute.',
  analogy:
    'The postal service’s own notices: “yes, someone is here”, “no road to that address”, “your parcel expired on the way”. They report on delivery and do not carry your content.',
  scenes: [
    {
      id: 'ping',
      label: 'Ping',
      nodes,
      links,
      steps: [
        {
          title: 'Is that server reachable?',
          text: 'Ping sends a small test message and waits for an answer.',
        },
        {
          title: 'Echo Request',
          text: 'Your PC sends “are you there?” through the routers to the server.',
          packets: [{ path: all, kind: 'req', label: 'Echo?' }],
          envelope: { from: '192.168.1.10', to: '203.0.113.10', fields: [['ICMP type', '8 (Echo Request)'], ['Sequence', '1']] },
        },
        {
          title: 'Echo Reply',
          text: 'The server answers. The time for the round trip tells you how far away it is, in network terms.',
          packets: [{ path: back, kind: 'res', label: 'Echo!' }],
          marks: { pc: ['Reachable', 'yes'] },
          envelope: { from: '203.0.113.10', to: '192.168.1.10', fields: [['ICMP type', '0 (Echo Reply)'], ['Round trip', '24 ms']] },
        },
        {
          title: 'When nothing comes back',
          text: 'A firewall may silently drop the request, so ping times out. That does not prove the server is switched off.',
          packets: [{ path: ['pc', 'r1', 'r2'], kind: 'req', label: 'Echo?', blocked: true }],
          marks: { r2: ['Dropped', 'no'] },
          envelope: { from: 'Your PC', to: 'Server', message: 'Request timed out.' },
        },
        {
          title: 'Destination Unreachable',
          text: 'If a router has no way to the destination, it can say so with an error message.',
          packets: [
            { path: ['pc', 'r1'], kind: 'req', label: 'Echo?' },
            { path: ['r1', 'pc'], kind: 'res', label: 'No route', at: 1.3 },
          ],
          marks: { pc: ['No way there', 'no'] },
          envelope: { from: 'Router 1', to: 'Your PC', fields: [['ICMP type', '3 (Destination Unreachable)']] },
        },
      ],
    },
    {
      id: 'traceroute',
      label: 'Traceroute',
      nodes,
      links,
      table: { title: 'The route discovered so far', columns: ['Hop', 'Who answered', 'Time'], empty: 'Nothing yet' },
      steps: [
        {
          title: 'Which road do packets take?',
          text: 'Every IP packet has a counter called TTL. Each router lowers it by one. At zero, the router discards the packet and reports it.',
        },
        {
          title: 'TTL 1 dies at the first router',
          text: 'The PC deliberately sends a packet that can only make one hop. Router 1 reveals itself with its error message.',
          packets: [
            { path: ['pc', 'r1'], kind: 'req', label: 'TTL 1' },
            { path: ['r1', 'pc'], kind: 'res', label: 'Expired', at: 1.3 },
          ],
          rows: [['1', '192.168.1.1', '2 ms']],
          envelope: { from: 'Router 1', to: 'Your PC', fields: [['ICMP type', '11 (Time Exceeded)']] },
        },
        {
          title: 'TTL 2 reaches the second router',
          text: 'One more hop allowed, one more router discovered.',
          packets: [
            { path: ['pc', 'r1', 'r2'], kind: 'req', label: 'TTL 2' },
            { path: ['r2', 'r1', 'pc'], kind: 'res', label: 'Expired', at: 2.3 },
          ],
          rows: [['2', '198.51.100.1', '11 ms']],
          envelope: { from: 'Router 2', to: 'Your PC', fields: [['ICMP type', '11 (Time Exceeded)']] },
        },
        {
          title: 'TTL 3 arrives at the destination',
          text: 'The server answers, so the whole route is now known.',
          packets: [
            { path: all, kind: 'req', label: 'TTL 3' },
            { path: back, kind: 'res', label: 'Here', at: 3.3 },
          ],
          rows: [['3', '203.0.113.10', '24 ms']],
          marks: { pc: ['Route found', 'yes'] },
          envelope: { from: 'Server', to: 'Your PC', message: 'You have reached me.' },
        },
      ],
    },
  ],
  remember: [
    'ICMP reports problems and tests whether something answers.',
    'Ping measures the round-trip time.',
    'Traceroute reveals the routers along the way by playing with the TTL.',
  ],
  warning:
    'A missing ping reply does not mean a host is down, since many firewalls block it. Blocking all ICMP, however, can break things such as the discovery of the maximum packet size.',
  facts: [
    ['Layer', 'Network (3), carried inside IP'],
    ['Ports', 'None'],
    ['Commands', 'ping, tracert (Windows), traceroute (Linux and macOS)'],
    ['A difference', 'Windows tracert sends ICMP echoes; traceroute on Linux sends UDP by default. Both rely on ICMP replies'],
    ['IPv6', 'Uses ICMPv6, which also handles neighbour discovery'],
  ],
}
