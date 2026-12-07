const nodes = [
  { id: 'web', icon: 'laptop', label: 'Browser', x: 13, y: 38 },
  { id: 'wifi', icon: 'wifi', label: 'Public Wi-Fi', x: 50, y: 38 },
  { id: 'srv', icon: 'server', label: 'Web server', x: 87, y: 38 },
  { id: 'spy', icon: 'intruder', label: 'Eavesdropper', x: 50, y: 78 },
]
const links = [['web', 'wifi'], ['wifi', 'srv'], ['wifi', 'spy']]
const up = ['web', 'wifi', 'srv']
const down = ['srv', 'wifi', 'web']
const copy = (label) => ({ path: ['wifi', 'spy'], kind: 'data', label, at: 1 })

export default {
  id: 'http-https',
  name: 'HTTP vs HTTPS',
  full: 'HyperText Transfer Protocol, in the clear or protected by TLS',
  icon: 'lock',
  keywords: 'web browser website padlock port 80 443 secure',
  short: 'How web pages travel, readable or encrypted.',
  analogy:
    'HTTP is a postcard: whoever handles it can read it, or even change it. HTTPS is the same message in a sealed envelope that shows if it was tampered with, sent to someone whose identity has been checked.',
  scenes: [
    {
      id: 'http',
      label: 'HTTP',
      nodes,
      links,
      steps: [
        {
          title: 'A site without encryption',
          text: 'You are on a public Wi-Fi and someone on the same network is listening.',
        },
        {
          title: 'The browser asks for a page',
          text: 'HTTP is a simple text conversation: a method, a path and some headers.',
          packets: [{ path: up, kind: 'req', label: 'GET' }],
          envelope: { lines: [['C', 'GET /login HTTP/1.1'], ['C', 'Host: example.com']] },
        },
        {
          title: 'You send your password',
          text: 'It travels exactly as you typed it. Anyone who can capture the traffic can read it.',
          packets: [{ path: up, kind: 'req', label: 'POST' }, copy('Copy')],
          marks: { spy: ['I can read it', 'no'] },
          envelope: {
            lines: [
              ['C', 'POST /login HTTP/1.1'],
              ['C', 'Host: example.com'],
              ['C', ''],
              ['C', 'user=alice&password=sunshine123'],
            ],
          },
        },
        {
          title: 'The reply is readable too',
          text: 'The page and the session cookie can be seen, and an attacker in the middle could even change them.',
          packets: [{ path: down, kind: 'res', label: '200 OK' }, copy('Copy')],
          marks: { spy: ['Cookie stolen', 'no'] },
          envelope: { lines: [['S', 'HTTP/1.1 200 OK'], ['S', 'Set-Cookie: session=8f3a91'], ['S', ''], ['S', 'Welcome, Alice!']] },
        },
      ],
    },
    {
      id: 'https',
      label: 'HTTPS',
      nodes,
      links,
      steps: [
        {
          title: 'The same site over HTTPS',
          text: 'First the TCP connection opens, then TLS sets up the protection. Only after that does HTTP start. (HTTP/3 does both in one go, using QUIC.)',
        },
        {
          title: 'Client Hello',
          text: 'The browser lists what it supports and sends its public part of a key exchange.',
          packets: [{ path: up, kind: 'req', label: 'Hello' }],
          envelope: { from: 'Browser', to: 'Server, port 443', fields: [['TLS versions', '1.3, 1.2'], ['Site wanted', 'example.com'], ['Key share', 'Public value']] },
        },
        {
          title: 'The server shows its certificate',
          text: 'The certificate links the domain name to a public key, and is signed by an authority the browser trusts.',
          packets: [{ path: down, kind: 'res', label: 'Cert' }],
          envelope: {
            from: 'Server',
            to: 'Browser',
            fields: [['Certificate for', 'example.com'], ['Signed by', 'A trusted authority'], ['Also sent', 'Its key share and a signature']],
          },
        },
        {
          title: 'Check and agree on keys',
          text: 'The browser verifies the certificate. Both sides then work out the same secret keys, which never cross the network.',
          marks: { web: ['Certificate OK', 'yes'] },
        },
        {
          title: 'Now everything is encrypted',
          text: 'The eavesdropper still captures the traffic, but sees only scrambled bytes.',
          packets: [{ path: up, kind: 'data', label: 'x7#q9' }, copy('x7#q9')],
          marks: { spy: ['Gibberish', 'info'] },
          envelope: { title: 'What travels on the network', fields: [['Readable by the server', 'POST /login …'], ['Seen by others', '9f 2c e1 7a 04 bd …']] },
        },
        {
          title: 'The reply is protected too',
          text: 'Nobody in the middle can read it or change it unnoticed.',
          packets: [{ path: down, kind: 'data', label: 'k2$Lm' }, copy('k2$Lm')],
          marks: { web: ['Page is safe', 'yes'] },
          envelope: { title: 'What travels on the network', fields: [['Readable by the browser', '200 OK, Welcome Alice'], ['Seen by others', '5d a8 11 c3 6e …']] },
        },
      ],
    },
  ],
  compare: {
    title: 'HTTP and HTTPS compared',
    columns: ['', 'HTTP', 'HTTPS'],
    rows: [
      ['Port', '80', '443'],
      ['Encrypted', 'No', 'Yes, with TLS'],
      ['Server identity checked', 'No', 'Yes, with a certificate'],
      ['Changes on the way', 'Can go unnoticed', 'Are detected'],
      ['What others can still see', 'Everything', 'IP addresses and usually the site name, not pages or data'],
    ],
  },
  remember: [
    'HTTPS is HTTP protected by TLS.',
    'The certificate shows you reached the domain you asked for.',
    'Never send passwords over plain HTTP.',
  ],
  warning:
    'A fraudulent site can use HTTPS too. Encryption protects the journey, not the intentions of whoever is at the other end.',
  facts: [
    ['Common methods', 'GET, POST, PUT, DELETE'],
    ['Status codes', '200 OK, 301 moved, 404 not found, 500 server error'],
    ['HTTP/3', 'Runs over QUIC, on UDP 443, and is always encrypted'],
    ['SSL', 'The old name often used for TLS. Real SSL is obsolete'],
  ],
}
