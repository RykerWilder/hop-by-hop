const lan = [
  { id: 'alice', icon: 'laptop', label: 'Alice', sub: '192.168.1.10', x: 13, y: 28 },
  { id: 'bob', icon: 'desktop', label: 'Bob', sub: '192.168.1.11', x: 13, y: 72 },
  { id: 'sw', icon: 'switch', label: 'Switch', x: 40, y: 50 },
  { id: 'rt', icon: 'router', label: 'Router', sub: '192.168.1.1', x: 64, y: 50 },
  { id: 'web', icon: 'server', label: 'Website', sub: '203.0.113.10', x: 87, y: 50 },
]
const lanLinks = [['alice', 'sw'], ['bob', 'sw'], ['sw', 'rt'], ['rt', 'web']]

const split = [
  { id: 'rt', icon: 'router', label: 'Router', x: 13, y: 50 },
  { id: 'sales', icon: 'desktop', label: 'Sales', sub: '192.168.1.0/24', x: 80, y: 28 },
  { id: 'support', icon: 'laptop', label: 'Support', sub: '192.168.1.0/24', x: 80, y: 72 },
]
const splitLinks = [['rt', 'sales'], ['rt', 'support']]

const v6 = [
  { id: 'alice', icon: 'laptop', label: 'Alice', x: 13, y: 50 },
  { id: 'rt', icon: 'router', label: 'Router', x: 50, y: 50 },
  { id: 'web', icon: 'server', label: 'Website', x: 87, y: 50 },
]
const v6Links = [['alice', 'rt'], ['rt', 'web']]

export default {
  id: 'ip-addressing',
  name: 'IP and subnets',
  full: 'IP addresses, subnet masks and IPv6',
  icon: 'subnet',
  keywords: 'ipv4 ipv6 subnet mask cidr netmask gateway address',
  short: 'What an IP address is, and how a mask splits networks.',
  analogy:
    'An IP address is like a postal address: the network part is the street and the device part is the house number. The subnet mask shows where the street name ends. For a different street, you hand the letter to the post office, which here is the default gateway.',
  scenes: [
    {
      id: 'local-or-far',
      label: 'Local or far away?',
      nodes: lan,
      links: lanLinks,
      zones: [{ label: 'Your network 192.168.1.0/24', x: 2, y: 2, w: 70, h: 96 }],
      steps: [
        {
          title: 'Every device has three settings',
          text: 'To use a network, a device needs an IP address, a subnet mask and a default gateway. They usually arrive automatically from DHCP.',
          envelope: {
            title: 'Alice’s settings',
            fields: [['IP address', '192.168.1.10'], ['Subnet mask', '255.255.255.0'], ['Default gateway', '192.168.1.1']],
          },
        },
        {
          title: 'The mask splits the address',
          text: 'The mask says how much of the address names the network and how much names the device. 255.255.255.0 is also written /24: the first 24 bits, which are the first three numbers, name the network.',
          envelope: {
            title: 'Reading 192.168.1.10/24',
            fields: [['Network part', '192.168.1'], ['Device part', '10'], ['Network address', '192.168.1.0']],
          },
        },
        {
          title: 'Bob is on the same network',
          text: 'Alice applies her mask to Bob’s address. The network part matches her own, so Bob is local. She sends straight to him through the switch, without any router.',
          packets: [{ path: ['alice', 'sw', 'bob'], kind: 'req', label: 'Direct' }],
          marks: { bob: ['Same network', 'yes'] },
          envelope: {
            title: 'Alice’s check',
            fields: [['Bob’s network', '192.168.1.0'], ['Her network', '192.168.1.0'], ['Decision', 'Deliver directly']],
          },
        },
        {
          title: 'The website is somewhere else',
          text: 'Applying the mask to 203.0.113.10 gives network 203.0.113.0, which is not hers. Alice does not know the way, so she hands the packet to her default gateway.',
          packets: [{ path: ['alice', 'sw', 'rt'], kind: 'req', label: 'To gateway' }],
          marks: { alice: ['Different network', 'info'] },
          envelope: {
            title: 'Alice’s check',
            fields: [['Website’s network', '203.0.113.0'], ['Her network', '192.168.1.0'], ['Decision', 'Send to 192.168.1.1']],
          },
        },
        {
          title: 'The router takes over',
          text: 'The router passes the packet along toward the website, hop after hop (see Routing). Alice’s address is private, so it also swaps it for a public one on the way out (see NAT, PAT, CGNAT).',
          packets: [{ path: ['rt', 'web'], kind: 'req', label: 'Forward' }],
          marks: { web: ['Arrived', 'yes'] },
          envelope: {
            title: 'The packet’s addresses',
            fields: [['Source', '192.168.1.10 (private)'], ['Destination', '203.0.113.10']],
          },
        },
      ],
    },
    {
      id: 'subnets',
      label: 'Splitting a network',
      nodes: split,
      links: splitLinks,
      table: { title: 'The two subnets', columns: ['Subnet', 'Usable devices', 'Broadcast'], empty: 'Not split yet' },
      steps: [
        {
          title: 'One big network',
          text: 'Right now Sales and Support share a single network, 192.168.1.0/24: up to 254 devices that all hear each other’s broadcasts. It works, but it is hard to manage and to protect.',
        },
        {
          title: 'A longer mask makes two halves',
          text: 'Changing the mask from /24 to /25 moves one bit from the device part to the network part. That cuts the network into two halves, each with its own range of addresses.',
          set: { sales: '192.168.1.0/25', support: '192.168.1.128/25' },
          envelope: {
            title: 'The new mask',
            fields: [['Before', '255.255.255.0 (/24)'], ['After', '255.255.255.128 (/25)'], ['Router addresses', '192.168.1.1 and .129']],
          },
        },
        {
          title: 'The lower half: Sales',
          text: 'It covers .0 to .127. The first address (.0) names the network itself and the last (.127) is its broadcast address, which leaves 126 for devices.',
          rows: [['192.168.1.0/25', '.1 to .126', '.127']],
          marks: { sales: ['126 devices', 'info'] },
        },
        {
          title: 'The upper half: Support',
          text: 'It covers .128 to .255, with .128 as the network address and .255 as the broadcast address. That is 126 devices again.',
          rows: [['192.168.1.128/25', '.129 to .254', '.255']],
          marks: { support: ['126 devices', 'info'] },
        },
        {
          title: 'Now they talk through the router',
          text: 'Each subnet is its own broadcast domain. For Sales to reach Support, packets must go through the router, which is also a good place for a firewall to decide what is allowed.',
          packets: [{ path: ['sales', 'rt', 'support'], kind: 'req', label: 'Via router' }],
          marks: { support: ['Arrived', 'yes'] },
          envelope: {
            from: 'A Sales PC, 192.168.1.5',
            to: 'A Support PC, 192.168.1.140',
            fields: [['Same network?', 'No'], ['Path', 'Through the router']],
          },
        },
      ],
    },
    {
      id: 'ipv6',
      label: 'IPv6',
      nodes: v6,
      links: v6Links,
      steps: [
        {
          title: 'IPv4 is running out',
          text: 'IPv4 has about 4.3 billion addresses, not enough for every phone, laptop and sensor. That is one reason NAT exists. IPv6 addresses are 128 bits long: a number with 39 digits, enough for every device to have its own public address.',
        },
        {
          title: 'How an IPv6 address looks',
          text: 'Eight groups of hexadecimal digits. Leading zeros can be dropped, and one run of zero groups can be replaced by two colons. The first half names the network (a /64 is typical) and the second half names the device.',
          envelope: {
            title: 'One address, two ways to write it',
            fields: [['Full', '2001:0db8:0001:0000:0000:0000:0000:0010'], ['Short', '2001:db8:1::10']],
          },
        },
        {
          title: 'The router announces the network',
          text: 'Alice asks whether any router is around, and the router answers with the network prefix. No DHCP server is needed for this. The method is called SLAAC.',
          packets: [
            { path: ['alice', 'rt'], kind: 'req', label: 'Router?' },
            { path: ['rt', 'alice'], kind: 'res', label: 'Prefix', at: 1.3 },
          ],
          envelope: {
            title: 'Router Advertisement',
            fields: [['Carried by', 'ICMPv6 type 134'], ['Prefix', '2001:db8:1::/64'], ['Gateway', 'The router itself']],
          },
        },
        {
          title: 'Alice builds her own address',
          text: 'She adds a device part of her own, usually random these days for privacy, and checks that nobody else on the network already uses the same address.',
          marks: { alice: ['Own address', 'yes'] },
          envelope: {
            title: 'Alice’s new address',
            fields: [['Prefix', '2001:db8:1::'], ['Device part', 'a3f1:9c22:5b7e:40d1'], ['Result', '2001:db8:1:0:a3f1:9c22:5b7e:40d1']],
          },
        },
        {
          title: 'Packets need no NAT',
          text: 'Every device can have a public address, so packets travel from end to end without translation. A firewall still decides what is allowed in.',
          packets: [{ path: ['alice', 'rt', 'web'], kind: 'req', label: 'IPv6' }],
          marks: { web: ['Direct', 'yes'] },
          envelope: {
            from: 'Alice, 2001:db8:1:0:a3f1:…',
            to: 'Website, 2001:db8:2::10',
            message: 'No address translation on the way.',
          },
        },
        {
          title: 'No broadcast, no ARP',
          text: 'IPv6 has no broadcast. Neighbours find each other with ICMPv6 messages sent to a small multicast group, which only interested devices listen to.',
          packets: [
            { path: ['alice', 'rt'], kind: 'req', label: 'Who is it?' },
            { path: ['rt', 'alice'], kind: 'res', label: 'Me', at: 1.3 },
          ],
          envelope: {
            title: 'Neighbor Discovery',
            fields: [['Replaces', 'ARP and broadcasts'], ['Messages', 'ICMPv6 types 135 and 136'], ['Sent to', 'A small multicast group']],
          },
        },
      ],
    },
  ],
  compare: [
    {
      title: 'Common subnet sizes',
      columns: ['Prefix', 'Mask', 'Total', 'Usable'],
      rows: [
        ['/24', '255.255.255.0', '256', '254'],
        ['/25', '255.255.255.128', '128', '126'],
        ['/26', '255.255.255.192', '64', '62'],
        ['/27', '255.255.255.224', '32', '30'],
        ['/30', '255.255.255.252', '4', '2'],
      ],
    },
    {
      title: 'IPv4 and IPv6 compared',
      columns: ['', 'IPv4', 'IPv6'],
      rows: [
        ['Address size', '32 bits', '128 bits'],
        ['Written as', '192.168.1.10', '2001:db8:1::10'],
        ['Typical network', '/24, 254 devices', '/64, practically unlimited'],
        ['NAT needed', 'Usually', 'Normally not'],
        ['Finding neighbours', 'ARP and broadcast', 'Neighbor Discovery'],
        ['Getting an address', 'DHCP', 'SLAAC or DHCPv6'],
      ],
    },
  ],
  remember: [
    'An IP address has a network part and a device part. The mask shows where the split is.',
    'Same network: deliver directly. Different network: hand it to the default gateway.',
    'Usable devices in a subnet = addresses minus 2 (the network and broadcast addresses).',
  ],
  warning:
    'An address starting with 169.254 usually means the device asked for an address and DHCP never answered. Two devices with the same address on one network cause strange, intermittent problems.',
  facts: [
    ['Private ranges', '10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16'],
    ['Special addresses', '127.0.0.1 is the device itself. 169.254.0.0/16 is self-assigned when DHCP fails'],
    ['See yours', 'ipconfig (Windows), ip addr (Linux)'],
    ['In this site’s examples', '203.0.113.0/24 and 198.51.100.0/24 are reserved for documentation, and 2001:db8::/32 for IPv6'],
  ],
}
