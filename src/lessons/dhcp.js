const nodes = [
  { id: 'pc', icon: 'laptop', label: 'New PC', sub: 'IP: none', x: 13, y: 53 },
  { id: 'sw', icon: 'switch', label: 'Switch', x: 49, y: 53 },
  { id: 'other', icon: 'desktop', label: 'Other PC', sub: '192.168.1.11', x: 49, y: 18 },
  { id: 'srv', icon: 'router', label: 'DHCP server', sub: '192.168.1.1', x: 85, y: 53 },
]
const links = [['pc', 'sw'], ['sw', 'other'], ['sw', 'srv']]

const toEveryone = (label) => [
  { path: ['pc', 'sw', 'srv'], kind: 'bcast', label },
  { path: ['pc', 'sw', 'other'], kind: 'bcast', label },
]

export default {
  id: 'dhcp',
  name: 'DHCP',
  full: 'Dynamic Host Configuration Protocol',
  icon: 'laptop',
  keywords: 'ip address lease automatic assign router configuration',
  short: 'A device gets its IP address automatically.',
  analogy:
    'It works like a hotel reception: you arrive without a room, you ask, and you are given a room number for a certain time. Here the room number is the IP address.',
  scenes: [
    {
      id: 'dora',
      label: 'The four steps',
      nodes,
      links,
      steps: [
        {
          title: 'A PC joins the network',
          text: 'It has no IP address, does not know where the router is and has no DNS server. Without these it cannot browse. At home, the DHCP server is almost always inside the router.',
        },
        {
          title: 'Discover: “Is there a DHCP server?”',
          text: 'The PC does not know who to ask, so it shouts to everyone with a broadcast. The other PC receives the envelope and ignores it.',
          packets: toEveryone('DISCOVER'),
          marks: { srv: ['I got this', 'yes'], other: ['Not for me', 'no'] },
          envelope: {
            from: '0.0.0.0, UDP port 68 (no IP yet)',
            to: '255.255.255.255, UDP port 67 (everyone)',
            fields: [['My MAC', 'AA:AA:AA:00:00:20']],
            message: 'I need an address. Is there a DHCP server?',
          },
        },
        {
          title: 'Offer: “You can have this one”',
          text: 'The server picks a free address and offers it. The PC is not using it yet: it is only an offer.',
          packets: [{ path: ['srv', 'sw', 'pc'], kind: 'res', label: 'OFFER' }],
          envelope: {
            from: '192.168.1.1, port 67',
            to: 'The new PC, identified by its MAC (broadcast or direct)',
            fields: [['Offered address', '192.168.1.20'], ['Duration', '24 hours']],
            message: 'You can have 192.168.1.20.',
          },
        },
        {
          title: 'Request: “I will take it”',
          text: 'The PC accepts, again by broadcast. That way any other DHCP server knows its offer was turned down.',
          packets: toEveryone('REQUEST'),
          marks: { srv: ['Picked me', 'yes'], other: ['Not for me', 'no'] },
          envelope: {
            from: '0.0.0.0, port 68',
            to: '255.255.255.255, port 67',
            fields: [['Chosen server', '192.168.1.1'], ['Requested address', '192.168.1.20']],
            message: 'I accept the offer from 192.168.1.1.',
          },
        },
        {
          title: 'ACK: “Confirmed”',
          text: 'The server records the assignment and sends the full configuration. The PC can now use the network.',
          packets: [{ path: ['srv', 'sw', 'pc'], kind: 'res', label: 'ACK' }],
          set: { pc: '192.168.1.20' },
          marks: { pc: ['I am online!', 'yes'] },
          envelope: {
            from: '192.168.1.1',
            to: 'The new PC',
            fields: [
              ['IP address', '192.168.1.20'],
              ['Subnet mask', '255.255.255.0'],
              ['Gateway (router)', '192.168.1.1'],
              ['DNS server', '192.168.1.1'],
              ['Lease time', '24 hours'],
            ],
          },
        },
        {
          title: 'Halfway through: renewal',
          text: 'The address is only rented. After about half of the lease time, the PC asks the server directly to extend it, and the server confirms.',
          packets: [
            { path: ['pc', 'sw', 'srv'], kind: 'req', label: 'REQUEST' },
            { path: ['srv', 'sw', 'pc'], kind: 'res', label: 'ACK', at: 2.4 },
          ],
          envelope: {
            from: '192.168.1.20',
            to: '192.168.1.1 (this time unicast)',
            message: 'May I keep my address?',
          },
        },
      ],
    },
  ],
  remember: [
    'The order is DORA: Discover, Offer, Request, Acknowledge.',
    'Besides the IP you also get the subnet mask, gateway and DNS server.',
    'The address expires (lease) and has to be renewed.',
  ],
  warning:
    'If a PC ends up with an address starting with 169.254, it usually means no DHCP server answered and the PC gave itself an address.',
  facts: [
    ['Ports', 'UDP 67 (server) and UDP 68 (client)'],
    ['Layer', 'Application'],
    ['Where it runs', 'In your home router, or on a dedicated server in companies'],
    ['Across networks', 'Needs a “DHCP relay”, because broadcasts do not cross routers'],
  ],
}
