const nodes = [
  { id: 'alice', icon: 'laptop', label: 'Alice', sub: 'port 1', x: 13, y: 50 },
  { id: 'sw', icon: 'switch', label: 'Switch', sub: '4 ports', x: 50, y: 50 },
  { id: 'bob', icon: 'desktop', label: 'Bob', sub: 'port 2', x: 87, y: 50 },
  { id: 'prn', icon: 'printer', label: 'Printer', sub: 'port 3', x: 50, y: 18 },
  { id: 'nas', icon: 'server', label: 'Server', sub: 'port 4', x: 50, y: 82 },
]
const links = [['alice', 'sw'], ['sw', 'bob'], ['sw', 'prn'], ['sw', 'nas']]

const ALICE = 'AA:AA:AA:00:00:10'
const BOB = 'BB:BB:BB:00:00:11'
const everyone = 'FF:FF:FF:FF:FF:FF'

const fanOut = (kind, label, ...ids) => ids.map((id) => ({ path: ['sw', id], kind, label, at: 1 }))

export default {
  id: 'ethernet-switching',
  name: 'Ethernet and switches',
  full: 'Ethernet frames, MAC addresses and switching',
  icon: 'ethernet',
  keywords: 'mac address switch frame lan vlan layer 2',
  short: 'How a switch learns where each device is.',
  analogy:
    'A clerk in a building who notes which door each sender came from. When a letter arrives for someone he has noted, he carries it to that door only. For an unknown name, he calls out at every door.',
  scenes: [
    {
      id: 'learning',
      label: 'A switch learns',
      nodes,
      links,
      table: { title: 'The switch’s MAC table', columns: ['MAC address', 'Port'], empty: 'Empty: it knows nothing yet' },
      steps: [
        {
          title: 'Every network card has a MAC address',
          text: 'A MAC address is a 48-bit hardware address, written as six pairs of hexadecimal digits. On a local network, data travels in Ethernet frames addressed with MAC addresses. The switch starts with an empty table and learns as it goes.',
          envelope: {
            title: 'An Ethernet frame',
            fields: [
              ['Destination MAC', 'Who it is for'],
              ['Source MAC', 'Who sent it'],
              ['Type', 'What is inside: IPv4, IPv6, ARP…'],
              ['Data', 'Up to 1500 bytes'],
              ['Check', 'Spots damaged frames'],
            ],
          },
        },
        {
          title: 'Alice sends a frame to Bob',
          text: 'The frame arrives on port 1, so the switch writes down that Alice’s address lives behind port 1. It always learns from the sender’s address.',
          packets: [{ path: ['alice', 'sw'], kind: 'data', label: 'Frame' }],
          rows: [[ALICE, '1']],
          envelope: { title: 'The frame Alice sends', fields: [['To', BOB], ['From', ALICE], ['Type', 'IPv4']] },
        },
        {
          title: 'Bob is unknown, so it floods',
          text: 'The switch has never seen Bob’s address, so it sends the frame out of every other port. Bob recognises his address and accepts it. The others discard it.',
          packets: [{ path: ['alice', 'sw'], kind: 'data', label: 'Frame' }, ...fanOut('data', 'Frame', 'bob', 'prn', 'nas')],
          marks: { bob: ['For me', 'yes'], prn: ['Not for me', 'info'], nas: ['Not for me', 'info'] },
          envelope: { title: 'The switch decides', fields: [['Destination', BOB], ['In the table?', 'No'], ['Action', 'Send out of all other ports']] },
        },
        {
          title: 'Bob replies and is learned',
          text: 'The reply comes in on port 2, so Bob’s address is recorded. Alice’s address is already known, so the reply goes to port 1 only.',
          packets: [{ path: ['bob', 'sw', 'alice'], kind: 'res', label: 'Reply' }],
          rows: [[BOB, '2']],
          marks: { alice: ['Got it', 'yes'] },
          envelope: { title: 'The reply', fields: [['To', ALICE], ['From', BOB], ['Action', 'Send to port 1 only']] },
        },
        {
          title: 'Now frames go only where needed',
          text: 'Both addresses are in the table, so the switch sends the frame out of port 2 and nowhere else. The printer and the server never see the conversation.',
          packets: [{ path: ['alice', 'sw', 'bob'], kind: 'data', label: 'Frame' }],
          marks: { bob: ['For me', 'yes'], prn: ['Hears nothing', 'info'], nas: ['Hears nothing', 'info'] },
          envelope: { title: 'The switch decides', fields: [['Destination', BOB], ['In the table?', 'Yes, port 2'], ['Action', 'Send to port 2 only']] },
        },
        {
          title: 'A broadcast still goes to all',
          text: 'The special address FF:FF:FF:FF:FF:FF means everyone, so the switch copies the frame to every port. This is how ARP asks “who has this IP address?”.',
          packets: [{ path: ['alice', 'sw'], kind: 'bcast', label: 'To all' }, ...fanOut('bcast', 'Copy', 'bob', 'prn', 'nas')],
          marks: { bob: ['Got it', 'info'], prn: ['Got it', 'info'], nas: ['Got it', 'info'] },
          envelope: { title: 'A broadcast frame', fields: [['To', everyone], ['From', ALICE], ['Carries', 'ARP: who has 192.168.1.11?']] },
        },
        {
          title: 'Old entries are forgotten',
          text: 'If a device stays silent for a while (often 5 minutes), the switch removes its entry. When the device speaks again it is learned again, so moving a cable to another port fixes itself.',
        },
      ],
    },
  ],
  compare: {
    title: 'Hub, switch and router',
    columns: ['', 'Hub', 'Switch', 'Router'],
    rows: [
      ['Looks at', 'Nothing', 'MAC address', 'IP address'],
      ['Sends traffic to', 'Every port', 'The right port', 'The right network'],
      ['Connects', 'Devices in one network', 'Devices in one network', 'Different networks'],
      ['Today', 'Obsolete', 'Common', 'Common'],
    ],
  },
  remember: [
    'A switch learns where devices are from the source address of each frame.',
    'Unknown destination or broadcast: it floods. Known destination: it uses one port.',
    'Switches work inside one network. Routers connect networks.',
  ],
  warning:
    'Two switches linked in a loop, without protection such as Spanning Tree, can make broadcasts circle forever and bring the network down. An attacker can also flood a switch with fake addresses so that it behaves like a hub.',
  facts: [
    ['MAC address', '48 bits, for example 00:1A:2B:3C:4D:5E. The first half identifies the manufacturer'],
    ['Layer', 'Data link (2)'],
    ['Frame size', 'Up to 1500 bytes of data (the MTU)'],
    ['See yours', 'ipconfig /all (Windows), ip link (Linux)'],
    ['VLANs', 'Let one switch act as several separate networks'],
  ],
}
