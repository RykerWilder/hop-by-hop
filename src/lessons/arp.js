const nodes = [
  { id: 'alice', icon: 'laptop', label: 'Alice', sub: '192.168.1.10', x: 13, y: 50 },
  { id: 'sw', icon: 'switch', label: 'Switch', x: 46, y: 50 },
  { id: 'bob', icon: 'desktop', label: 'Bob', sub: '192.168.1.11', x: 85, y: 18 },
  { id: 'printer', icon: 'printer', label: 'Printer', sub: '192.168.1.12', x: 85, y: 50 },
  { id: 'router', icon: 'router', label: 'Router', sub: '192.168.1.1', x: 85, y: 80 },
]
const links = [['alice', 'sw'], ['sw', 'bob'], ['sw', 'printer'], ['sw', 'router']]
const table = { title: 'Alice’s ARP table', columns: ['IP address', 'MAC address'], empty: 'Still empty' }

const ask = (label) => ['bob', 'printer', 'router'].map((to) => ({ path: ['alice', 'sw', to], kind: 'bcast', label }))

export default {
  id: 'arp',
  name: 'ARP',
  full: 'Address Resolution Protocol',
  icon: 'desktop',
  keywords: 'mac address resolution neighbour neighbor who has',
  short: 'I know the IP address, but which network card is it?',
  analogy:
    'You need to deliver a parcel to “Bob” but you do not know which door is his. You call out in the hallway “Who is Bob?” and he answers by pointing at his door. The IP is the name, the MAC is the door.',
  scenes: [
    {
      id: 'local',
      label: 'Nearby destination',
      nodes,
      links,
      table,
      steps: [
        {
          title: 'Alice only knows Bob’s IP',
          text: 'She wants to send data to 192.168.1.11. On the local network, though, envelopes are delivered using the MAC address of the network card.',
        },
        {
          title: 'ARP request: “Who has this IP?”',
          text: 'Alice asks everyone by broadcast. Each device compares the requested IP with its own.',
          packets: ask('Who is .11?'),
          marks: { bob: ['That is me!', 'yes'], printer: ['Not me', 'no'], router: ['Not me', 'no'] },
          envelope: {
            from: '192.168.1.10, MAC AA:AA:AA:00:00:10',
            to: 'FF:FF:FF:FF:FF:FF (everyone)',
            message: 'Who has 192.168.1.11? Tell 192.168.1.10.',
          },
        },
        {
          title: 'ARP reply: “That is me”',
          text: 'Only Bob answers, directly to Alice, telling her his MAC address.',
          packets: [{ path: ['bob', 'sw', 'alice'], kind: 'res', label: 'It is me' }],
          envelope: {
            from: '192.168.1.11, MAC BB:BB:BB:00:00:11',
            to: 'MAC AA:AA:AA:00:00:10 (Alice only)',
            message: '192.168.1.11 is at BB:BB:BB:00:00:11.',
          },
          rows: [['192.168.1.11', 'BB:BB:BB:00:00:11']],
        },
        {
          title: 'Now the data can go',
          text: 'Alice has saved the IP and MAC pair in her ARP table (cache). For a while she will not need to ask again.',
          packets: [{ path: ['alice', 'sw', 'bob'], kind: 'data', label: 'Data' }],
          marks: { bob: ['Received', 'yes'] },
          envelope: {
            from: 'MAC AA:AA:AA:00:00:10',
            to: 'MAC BB:BB:BB:00:00:11',
            fields: [['Inside', 'An IP packet for 192.168.1.11']],
          },
        },
      ],
    },
    {
      id: 'internet',
      label: 'Destination on the Internet',
      nodes,
      links,
      table,
      steps: [
        {
          title: 'Alice wants to reach a distant website',
          text: 'The address 203.0.113.50 is not part of the home network. Alice knows she has to go through the router (the gateway).',
        },
        {
          title: 'She asks for the router’s MAC, not the website’s',
          text: 'ARP only works inside the local network. So Alice looks for the MAC of 192.168.1.1.',
          packets: ask('Who is .1?'),
          marks: { router: ['That is me!', 'yes'], bob: ['Not me', 'no'], printer: ['Not me', 'no'] },
          envelope: {
            from: '192.168.1.10',
            to: 'FF:FF:FF:FF:FF:FF (everyone)',
            message: 'Who has 192.168.1.1?',
          },
        },
        {
          title: 'The router replies',
          text: 'Alice saves the router’s MAC in her table.',
          packets: [{ path: ['router', 'sw', 'alice'], kind: 'res', label: 'It is me' }],
          envelope: { from: 'Router, MAC 11:22:33:00:00:01', to: 'Alice', message: '192.168.1.1 is at 11:22:33:00:00:01.' },
          rows: [['192.168.1.1', '11:22:33:00:00:01']],
        },
        {
          title: 'The envelope goes to the router, which forwards it',
          text: 'The destination MAC is the router’s, while the destination IP is still the website’s.',
          packets: [{ path: ['alice', 'sw', 'router'], kind: 'data', label: 'Data' }],
          marks: { router: ['I will send it on', 'yes'] },
          envelope: {
            from: 'Alice’s MAC, IP 192.168.1.10',
            to: 'Router MAC 11:22:33:00:00:01',
            fields: [['Destination IP', '203.0.113.50 (the website)']],
          },
        },
      ],
    },
  ],
  remember: [
    'ARP turns an IP address into a MAC address.',
    'The question is broadcast, the answer is unicast.',
    'For destinations outside the network, you look up the router’s MAC.',
  ],
  warning:
    'ARP trusts whoever answers. An attacker on the same network can lie and receive other people’s envelopes: this is called ARP spoofing.',
  facts: [
    ['Layer', 'Between data link (2) and network (3)'],
    ['Ports', 'None: it uses neither TCP nor UDP'],
    ['See your own table', 'arp -a (on Linux also ip neigh)'],
    ['In IPv6', 'Its job is done by NDP (Neighbor Discovery)'],
  ],
}
