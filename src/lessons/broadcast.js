const nodes = [
  { id: 'alice', icon: 'laptop', label: 'Alice', sub: '192.168.1.10', x: 13, y: 50 },
  { id: 'sw', icon: 'switch', label: 'Switch', x: 38, y: 50 },
  { id: 'bob', icon: 'desktop', label: 'Bob', sub: '192.168.1.11', x: 38, y: 18 },
  { id: 'printer', icon: 'printer', label: 'Printer', sub: '192.168.1.12', x: 38, y: 80 },
  { id: 'router', icon: 'router', label: 'Router', sub: '192.168.1.1', x: 63, y: 50 },
  { id: 'far', icon: 'desktop', label: 'Other net', sub: '10.0.0.5', x: 87, y: 50 },
]
const links = [['alice', 'sw'], ['sw', 'bob'], ['sw', 'printer'], ['sw', 'router'], ['router', 'far']]
const zones = [{ label: 'Local network', x: 2, y: 2, w: 69, h: 96 }]

export default {
  id: 'broadcast',
  name: 'Broadcast',
  full: 'One message sent to every device on the local network',
  icon: 'switch',
  keywords: 'multicast unicast everyone',
  short: 'Talk to every device on the network in one go.',
  analogy:
    'It is like a supermarket loudspeaker: you speak once and everyone inside the shop hears you. Outside, in the street, nobody does.',
  scenes: [
    {
      id: 'broadcast',
      label: 'Broadcast (to all)',
      nodes,
      links,
      zones,
      steps: [
        {
          title: 'Alice needs to talk to everyone',
          text: 'Alice is looking for something but does not know which device can answer. The solution is to ask the whole local network at once.',
        },
        {
          title: 'Alice sends a single message',
          text: 'As the recipient she writes a special address that means “everyone”: FF:FF:FF:FF:FF:FF.',
          packets: [{ path: ['alice', 'sw'], kind: 'bcast', label: 'To all' }],
          envelope: {
            from: 'Alice (AA:AA:AA:00:00:10)',
            to: 'FF:FF:FF:FF:FF:FF (everyone)',
            fields: [['Destination IP', '255.255.255.255']],
            message: 'Can anyone help me?',
          },
        },
        {
          title: 'The switch copies it to every port',
          text: 'The switch sees the “everyone” address and sends a copy to every connected device except the sender. Each one receives it and reads it.',
          packets: [
            { path: ['sw', 'bob'], kind: 'bcast', label: 'Copy' },
            { path: ['sw', 'printer'], kind: 'bcast', label: 'Copy' },
            { path: ['sw', 'router'], kind: 'bcast', label: 'Copy' },
          ],
          marks: { bob: ['Got it', 'info'], printer: ['Got it', 'info'], router: ['Got it', 'info'] },
          envelope: {
            from: 'Alice (AA:AA:AA:00:00:10)',
            to: 'FF:FF:FF:FF:FF:FF (everyone)',
            message: 'The very same envelope, copied for everyone.',
          },
        },
        {
          title: 'The router acts as a wall',
          text: 'The router receives the broadcast but does not forward it to other networks. The area it reaches is called the broadcast domain, and it ends at the router.',
          packets: [{ path: ['sw', 'router'], kind: 'bcast', label: 'Copy', blocked: true }],
          marks: { router: ['I stop it', 'no'], far: ['Silence', 'no'] },
          envelope: {
            from: 'Alice',
            to: 'Everyone, but only on the local network',
            message: 'The router does not let the envelope out.',
          },
        },
      ],
    },
    {
      id: 'unicast',
      label: 'Unicast (to one)',
      nodes,
      links,
      zones,
      steps: [
        {
          title: 'One sender, one recipient',
          text: 'This is the most common way. Alice wants to talk only to Bob and knows his address.',
        },
        {
          title: 'The envelope goes to Bob only',
          text: 'The switch knows which port Bob is on and delivers the envelope only there. The others never see it.',
          packets: [{ path: ['alice', 'sw', 'bob'], kind: 'req', label: 'Hi' }],
          marks: { bob: ['For me', 'yes'] },
          envelope: { from: 'Alice (AA:AA:AA:00:00:10)', to: 'Bob (BB:BB:BB:00:00:11)', message: 'Hi Bob!' },
        },
        {
          title: 'Bob replies',
          text: 'The answer takes the same path back, still one to one.',
          packets: [{ path: ['bob', 'sw', 'alice'], kind: 'res', label: 'Hello' }],
          envelope: { from: 'Bob (BB:BB:BB:00:00:11)', to: 'Alice (AA:AA:AA:00:00:10)', message: 'Hi Alice!' },
        },
      ],
    },
    {
      id: 'multicast',
      label: 'Multicast (to a group)',
      nodes,
      links,
      zones,
      steps: [
        {
          title: 'Only those who joined',
          text: 'Bob and the printer ask to be part of group 239.1.1.1. In this example the router does not join.',
          packets: [
            { path: ['bob', 'sw'], kind: 'req', label: 'Join' },
            { path: ['printer', 'sw'], kind: 'req', label: 'Join' },
          ],
          envelope: { from: 'Bob and the printer', to: 'The network (IGMP protocol)', message: 'I want to receive group 239.1.1.1.' },
        },
        {
          title: 'Sent once, received by the group only',
          text: 'Alice sends once to the group address. The switch copies it only towards members. This happens if the switch can listen to join messages (IGMP snooping); otherwise it sends it to everyone.',
          packets: [
            { path: ['alice', 'sw', 'bob'], kind: 'data', label: 'Group' },
            { path: ['alice', 'sw', 'printer'], kind: 'data', label: 'Group' },
          ],
          marks: { bob: ['I joined', 'yes'], printer: ['I joined', 'yes'], router: ['Not a member', 'no'] },
          envelope: { from: 'Alice', to: '239.1.1.1 (group)', message: 'Example: a live video for several screens.' },
        },
      ],
    },
  ],
  remember: [
    'Unicast is one to one, multicast is one to a group, broadcast is one to all.',
    'A broadcast stays inside the local network (or VLAN): routers do not forward it.',
    'DHCP and ARP use it when they do not yet know who to talk to.',
  ],
  warning:
    'Too many broadcasts slow a network down, because every device has to read them. That is why large networks are split into smaller parts.',
  facts: [
    ['MAC address for “everyone”', 'FF:FF:FF:FF:FF:FF'],
    ['IPv4 address for “everyone”', '255.255.255.255, or the last one in the subnet (e.g. 192.168.1.255 in a /24)'],
    ['Where it stops', 'At the router'],
    ['In IPv6', 'There is no broadcast: multicast is used instead'],
  ],
}
