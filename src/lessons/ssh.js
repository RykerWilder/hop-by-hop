const nodes = [
  { id: 'pc', icon: 'laptop', label: 'Alice’s PC', x: 13, y: 38 },
  { id: 'net', icon: 'globe', label: 'Internet', x: 50, y: 38 },
  { id: 'srv', icon: 'server', label: 'Linux server', x: 87, y: 38 },
  { id: 'spy', icon: 'intruder', label: 'Eavesdropper', x: 50, y: 78 },
]
const links = [['pc', 'net'], ['net', 'srv'], ['net', 'spy']]
const up = ['pc', 'net', 'srv']
const down = ['srv', 'net', 'pc']
const copy = { path: ['net', 'spy'], kind: 'data', label: '9f#x', at: 1 }

export default {
  id: 'ssh',
  name: 'SSH',
  full: 'Secure Shell',
  icon: 'terminal',
  keywords: 'secure shell terminal remote login key command line',
  short: 'Control a remote computer from the command line, securely.',
  analogy:
    'A private, armoured phone line to a distant computer. First you check you called the right number, then you prove who you are, and only then you give orders.',
  scenes: [
    {
      id: 'session',
      label: 'A session with a key',
      nodes,
      links,
      steps: [
        {
          title: 'A server far away',
          text: 'Alice wants to manage it and types: ssh alice@server.example.com',
        },
        {
          title: 'Connect and agree on encryption',
          text: 'The two sides swap versions, choose algorithms and start a key exchange that gives them shared secret keys.',
          packets: [
            { path: up, kind: 'req', label: 'Hello' },
            { path: down, kind: 'res', label: 'Hello', at: 2.3 },
          ],
          envelope: { from: 'Both sides', to: 'Each other', fields: [['Version', 'SSH-2.0'], ['Agree on', 'Key exchange, cipher, integrity check']] },
        },
        {
          title: 'The server proves its identity',
          text: 'As part of that exchange the server signs with its host key. The first time, SSH shows its fingerprint and asks if you trust it; later it checks that it has not changed.',
          packets: [{ path: down, kind: 'res', label: 'Host key' }],
          marks: { pc: ['Trusted', 'yes'] },
          envelope: { from: 'Server', to: 'Alice’s PC', fields: [['Host key', 'ed25519'], ['Fingerprint', 'SHA256:Xr4t…9Qm']] },
        },
        {
          title: 'Alice proves who she is',
          text: 'Her PC signs a challenge with the private key. The server checks it with the public key it already holds. The private key never leaves the PC.',
          packets: [{ path: up, kind: 'req', label: 'Signature' }],
          marks: { srv: ['Welcome', 'yes'] },
          envelope: { from: 'Alice’s PC', to: 'Server', fields: [['Method', 'publickey'], ['Sent', 'A signature'], ['Not sent', 'The private key']] },
        },
        {
          title: 'Commands travel encrypted',
          text: 'Someone listening can capture the traffic but cannot read it.',
          packets: [{ path: up, kind: 'data', label: 'Command' }, copy],
          marks: { spy: ['Gibberish', 'info'] },
          envelope: { title: 'What travels on the network', fields: [['Alice typed', 'uptime'], ['Others see', '9f 2c e1 7a …']] },
        },
        {
          title: 'The output comes back',
          text: 'It looks as if you were sitting in front of the server.',
          packets: [{ path: down, kind: 'data', label: 'Output' }, copy],
          marks: { pc: ['I see it', 'yes'] },
          envelope: { lines: [['C', 'uptime'], ['S', '10:42 up 12 days, 1 user']] },
        },
        {
          title: 'The same protection does more',
          text: 'SSH can also copy files (SFTP, SCP) and carry other connections inside an encrypted tunnel.',
        },
      ],
    },
  ],
  remember: [
    'SSH encrypts everything, unlike the old Telnet.',
    'The host key protects you from talking to an impostor.',
    'Logging in with keys is safer than with passwords.',
  ],
  warning:
    'Servers open to the Internet receive constant password guessing. Prefer keys, never share your private key, and if a host key suddenly changes, find out why before connecting.',
  facts: [
    ['Port', 'TCP 22'],
    ['Create a key', 'ssh-keygen -t ed25519'],
    ['Where keys go', 'The private key stays with you; the public key goes in ~/.ssh/authorized_keys on the server'],
    ['Available on', 'Linux, macOS and Windows'],
  ],
}
