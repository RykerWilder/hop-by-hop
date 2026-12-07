const remote = [
  { id: 'alice', icon: 'laptop', label: 'Alice', sub: 'at a café', x: 13, y: 38 },
  { id: 'net', icon: 'globe', label: 'Internet', x: 38, y: 38 },
  { id: 'gw', icon: 'firewall', label: 'VPN gateway', sub: '203.0.113.5', x: 63, y: 38 },
  { id: 'files', icon: 'server', label: 'File server', sub: '10.10.0.5', x: 87, y: 38 },
  { id: 'spy', icon: 'intruder', label: 'Eavesdropper', x: 38, y: 80 },
]
const remoteLinks = [['alice', 'net'], ['net', 'gw'], ['gw', 'files'], ['net', 'spy']]

const offices = [
  { id: 'pc', icon: 'laptop', label: 'Office A', sub: '10.1.0.0/24', x: 13, y: 50 },
  { id: 'gwa', icon: 'firewall', label: 'Gateway A', sub: '203.0.113.1', x: 38, y: 50 },
  { id: 'gwb', icon: 'firewall', label: 'Gateway B', sub: '198.51.100.1', x: 63, y: 50 },
  { id: 'srv', icon: 'server', label: 'Office B', sub: '10.2.0.0/24', x: 87, y: 50 },
]
const officeLinks = [['pc', 'gwa'], ['gwa', 'gwb'], ['gwb', 'srv']]

export default {
  id: 'vpn',
  name: 'VPN',
  full: 'Virtual Private Network: IPsec, WireGuard and OpenVPN',
  icon: 'tunnel',
  keywords: 'ipsec wireguard openvpn tunnel remote access',
  short: 'An encrypted tunnel across an untrusted network.',
  analogy:
    'An armoured van running between two buildings. Your ordinary letters travel inside it, and anyone watching the road sees only a van going from one gate to the other.',
  scenes: [
    {
      id: 'remote',
      label: 'Remote access',
      nodes: remote,
      links: remoteLinks,
      zones: [{ label: 'Company network', x: 52, y: 2, w: 46, h: 76 }],
      steps: [
        {
          title: 'Reaching the office from a café',
          text: 'Alice needs a file from the company server. Its address, 10.10.0.5, is private and the company does not expose it to the Internet.',
        },
        {
          title: 'Without a VPN the door is closed',
          text: 'The request is dropped at the company border: private servers cannot be reached from outside.',
          packets: [{ path: ['alice', 'net', 'gw'], kind: 'req', label: 'Open file', blocked: true }],
          marks: { gw: ['Not allowed', 'no'] },
          envelope: { from: 'Alice, from the café', to: '10.10.0.5', message: 'There is no route to a private address from the Internet.' },
        },
        {
          title: 'Sign in to the gateway',
          text: 'Alice connects to the VPN gateway, which is reachable from the Internet, and proves who she is. Good setups ask for a second factor too.',
          packets: [{ path: ['alice', 'net', 'gw'], kind: 'req', label: 'Hello' }],
          marks: { gw: ['Verified', 'yes'] },
          envelope: {
            title: 'Sign-in to the gateway',
            fields: [['User', 'alice'], ['Proof', 'Password and one-time code'], ['Protocol', 'IPsec, WireGuard or OpenVPN']],
          },
        },
        {
          title: 'The tunnel is built',
          text: 'Both sides agree on encryption keys. Alice’s laptop gets a second, virtual network card with an address inside the company network.',
          packets: [{ path: ['gw', 'net', 'alice'], kind: 'res', label: 'Keys' }],
          set: { alice: '10.10.0.50' },
          marks: { alice: ['Tunnel up', 'yes'] },
          envelope: {
            title: 'What the laptop now has',
            fields: [['Real network card', 'The café Wi-Fi'], ['Virtual network card', '10.10.0.50, inside the company']],
          },
        },
        {
          title: 'Packets travel wrapped',
          text: 'Each packet meant for 10.10.0.5 is encrypted and placed inside a new packet addressed to the gateway. Everyone on the way sees only traffic to the gateway and cannot read the inside.',
          packets: [
            { path: ['alice', 'net', 'gw'], kind: 'data', label: 'Wrapped' },
            { path: ['net', 'spy'], kind: 'data', label: '9f#x', at: 1 },
          ],
          marks: { spy: ['Gibberish', 'info'] },
          envelope: {
            title: 'A packet inside a packet',
            fields: [['Outer, visible', 'Alice → gateway 203.0.113.5'], ['Inner, encrypted', '10.10.0.50 → 10.10.0.5']],
          },
        },
        {
          title: 'The gateway unwraps it',
          text: 'The gateway decrypts the packet and delivers the original to the server. The reply is wrapped again on the way back, so the café sees only noise in both directions.',
          packets: [
            { path: ['gw', 'files'], kind: 'req', label: 'Plain' },
            { path: ['files', 'gw'], kind: 'res', label: 'Reply', at: 1.3 },
            { path: ['gw', 'net', 'alice'], kind: 'data', label: 'Wrapped', at: 2.3 },
            { path: ['net', 'spy'], kind: 'data', label: 'k2$Lm', at: 3.3 },
          ],
          marks: { alice: ['File opened', 'yes'], spy: ['Gibberish', 'info'] },
          envelope: {
            title: 'Inside the company',
            fields: [['Plain packets', '10.10.0.50 → 10.10.0.5'], ['Back to Alice', 'Wrapped again']],
          },
        },
        {
          title: 'Everything, or only company traffic?',
          text: 'With a full tunnel all of Alice’s traffic goes through the company, which allows central filtering but is slower. With a split tunnel only traffic for company addresses does, and the rest goes straight out.',
          envelope: {
            title: 'Two ways to set it up',
            fields: [['Full tunnel', 'Everything goes through the VPN'], ['Split tunnel', 'Only company addresses do']],
          },
        },
      ],
    },
    {
      id: 'site',
      label: 'Between two offices',
      nodes: offices,
      links: officeLinks,
      zones: [
        { label: 'Office A', x: 2, y: 2, w: 46, h: 96 },
        { label: 'Office B', x: 52, y: 2, w: 46, h: 96 },
      ],
      steps: [
        {
          title: 'Two offices, one network',
          text: 'A company has offices in two cities. Computers in A must reach servers in B as if they were next door, but the Internet lies in between.',
        },
        {
          title: 'The gateways agree on a tunnel',
          text: 'The two gateways identify each other with certificates or a shared key, and agree on encryption keys. With IPsec this negotiation is called IKE.',
          packets: [
            { path: ['gwa', 'gwb'], kind: 'req', label: 'IKE' },
            { path: ['gwb', 'gwa'], kind: 'res', label: 'IKE', at: 1.3 },
          ],
          marks: { gwa: ['Tunnel up', 'yes'] },
          envelope: {
            title: 'Negotiation',
            fields: [['Identity', 'Certificates or a shared key'], ['Agreed', 'Cipher and keys'], ['Ports', 'UDP 500 and 4500']],
          },
        },
        {
          title: 'A PC sends a normal packet',
          text: 'The PC does nothing special. It sends a packet to 10.2.0.10, and its gateway knows that this network is reached through the tunnel.',
          packets: [{ path: ['pc', 'gwa'], kind: 'req', label: 'To 10.2.0.10' }],
          envelope: { from: '10.1.0.20', to: '10.2.0.10', fields: [['Route', 'Through the tunnel to Gateway B']] },
        },
        {
          title: 'Gateway A encrypts and wraps it',
          text: 'The whole packet is encrypted and put inside a new one that travels from Gateway A to Gateway B. Anyone on the Internet sees only traffic between the two gateways.',
          packets: [{ path: ['gwa', 'gwb'], kind: 'data', label: 'Encrypted' }],
          envelope: {
            title: 'What crosses the Internet',
            fields: [['Outer packet', '203.0.113.1 → 198.51.100.1'], ['Inside', 'The original, encrypted'], ['Protocol', 'ESP with IPsec']],
          },
        },
        {
          title: 'Gateway B unwraps and delivers',
          text: 'Gateway B decrypts the packet, checks that it was not altered and delivers the original to the server.',
          packets: [{ path: ['gwb', 'srv'], kind: 'req', label: 'To 10.2.0.10' }],
          marks: { srv: ['Got it', 'yes'] },
          envelope: { from: '10.1.0.20', to: '10.2.0.10', fields: [['Checked', 'Not modified, from a known gateway']] },
        },
      ],
    },
  ],
  compare: {
    title: 'IPsec, WireGuard and OpenVPN',
    columns: ['', 'IPsec (IKEv2)', 'WireGuard', 'OpenVPN'],
    rows: [
      ['Ports', 'UDP 500 and 4500, plus ESP', 'One UDP port, 51820 by default', 'UDP or TCP, 1194 by default'],
      ['Signs in with', 'Certificates, keys or passwords', 'A key pair per device', 'Certificates or passwords'],
      ['Known for', 'Built into most systems and routers', 'Small, fast, simple', 'Flexible, can use TCP 443'],
      ['Often used for', 'Site to site, phones', 'Modern remote access', 'Remote access'],
    ],
  },
  remember: [
    'A VPN builds an encrypted tunnel across a network you do not trust.',
    'Packets travel wrapped inside other packets.',
    'Remote access joins one person to a network. Site to site joins two networks.',
  ],
  warning:
    'A VPN protects the trip to the gateway and nothing more. It does not make you anonymous: a commercial VPN service sees your traffic instead of the café. VPN gateways face the Internet, so keep them updated and require multi-factor sign-in.',
  facts: [
    ['Idea', 'A packet carried inside another packet, called a tunnel'],
    ['Two shapes', 'Remote access (one person) and site to site (two networks)'],
    ['Related', 'SSH and RDP often run inside a VPN'],
    ['Cost', 'The extra wrapping makes packets a little bigger, so the usable packet size is slightly lower'],
  ],
}
