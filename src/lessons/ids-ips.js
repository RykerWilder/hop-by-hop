const idsNodes = [
  { id: 'vis', icon: 'laptop', label: 'Visitor', x: 13, y: 24 },
  { id: 'bad', icon: 'intruder', label: 'Attacker', x: 13, y: 76 },
  { id: 'sw', icon: 'switch', label: 'Switch', x: 47, y: 50 },
  { id: 'web', icon: 'server', label: 'Web server', x: 87, y: 28 },
  { id: 'ids', icon: 'eye', label: 'IDS', sub: 'sees a copy', x: 87, y: 74 },
]
const idsLinks = [['vis', 'sw'], ['bad', 'sw'], ['sw', 'web'], ['sw', 'ids']]

const ipsNodes = [
  { id: 'vis', icon: 'laptop', label: 'Visitor', x: 13, y: 24 },
  { id: 'bad', icon: 'intruder', label: 'Attacker', x: 13, y: 76 },
  { id: 'ips', icon: 'eye', label: 'IPS', sub: 'in the path', x: 50, y: 50 },
  { id: 'web', icon: 'server', label: 'Web server', x: 87, y: 50 },
]
const ipsLinks = [['vis', 'ips'], ['bad', 'ips'], ['ips', 'web']]

export default {
  id: 'ids-ips',
  name: 'IDS vs IPS',
  full: 'Intrusion Detection System vs Intrusion Prevention System',
  icon: 'eye',
  keywords: 'intrusion snort suricata signature anomaly nids hids inline mirror span tap alert attack',
  short: 'One sounds the alarm, the other also stops the attack.',
  analogy:
    'An IDS is a security camera with an alarm: it sees the burglar and calls you, but the burglar is already inside. An IPS is a guard standing in the doorway: he sees the same burglar and stops him before he gets in.',
  scenes: [
    {
      id: 'ids',
      label: 'IDS: watching a copy',
      nodes: idsNodes,
      links: idsLinks,
      steps: [
        {
          title: 'A normal visit',
          text: 'A visitor asks the web server for a page. The switch passes it on, and also sends a copy of every packet to the IDS through a mirror port (also called SPAN). The IDS is beside the road, not on it.',
          packets: [
            { path: ['vis', 'sw', 'web'], kind: 'req', label: 'Page' },
            { path: ['sw', 'ids'], kind: 'data', label: 'Copy', at: 1 },
          ],
        },
        {
          title: 'It compares the copy with what it knows',
          text: 'The IDS checks the copies against a long list of signatures, which are patterns of known attacks, and against what normal traffic looks like on this network. This request matches nothing bad.',
          marks: { ids: ['Looks normal', 'yes'] },
          envelope: {
            title: 'What the IDS checks',
            fields: [['Signatures', 'Patterns of known attacks'], ['Behaviour', 'Is this unusual here?'], ['This request', 'Normal']],
          },
        },
        {
          title: 'The attacker sends something nasty',
          text: 'The attacker sends a request built to trick the website’s database (an attack called SQL injection). The packet goes on to the server as usual, because the IDS has only a copy.',
          packets: [
            { path: ['bad', 'sw', 'web'], kind: 'req', label: 'Exploit' },
            { path: ['sw', 'ids'], kind: 'data', label: 'Copy', at: 1 },
          ],
          envelope: {
            from: 'Attacker',
            to: 'Web server, port 80',
            fields: [['Request', 'GET /login?user=\' OR \'1\'=\'1'], ['Aim', 'Make the site reveal data']],
          },
        },
        {
          title: 'The IDS recognises it',
          text: 'The copy matches a signature, so the IDS raises an alert. It records what it saw and tells an administrator, usually through a SIEM.',
          marks: { ids: ['Attack!', 'no'] },
          envelope: {
            title: 'Alert',
            fields: [['Signature', 'SQL injection attempt'], ['From', '198.51.100.7'], ['To', 'Web server, port 80']],
          },
        },
        {
          title: 'But the packet already arrived',
          text: 'The IDS can only watch a copy, so it cannot stop the packet. The server may already have processed it. An IDS tells you quickly, but it does not protect.',
          marks: { web: ['Reached it', 'no'] },
        },
        {
          title: 'Why use a watcher at all?',
          text: 'An IDS never blocks anything by mistake, and if it fails the network keeps working. That makes it a safe way to learn what is happening and to tune the rules before blocking anything.',
        },
      ],
    },
    {
      id: 'ips',
      label: 'IPS: standing in the way',
      nodes: ipsNodes,
      links: ipsLinks,
      steps: [
        {
          title: 'The IPS sits in the path',
          text: 'An IPS is placed inline: all traffic to the server goes through it, like a checkpoint. It detects attacks in the same way as an IDS, but it can also act.',
        },
        {
          title: 'Normal traffic passes',
          text: 'The visitor’s request is checked, found harmless and forwarded. The answer comes back the same way.',
          packets: [
            { path: ['vis', 'ips', 'web'], kind: 'req', label: 'Page' },
            { path: ['web', 'ips', 'vis'], kind: 'res', label: 'Page', at: 2.2 },
          ],
          marks: { ips: ['Clean', 'yes'] },
        },
        {
          title: 'An attack is stopped',
          text: 'The IPS recognises the attack in the packet and drops it before it reaches the server. It can also block the attacker’s address for a while.',
          packets: [{ path: ['bad', 'ips'], kind: 'req', label: 'Exploit', blocked: true }],
          marks: { ips: ['Blocked', 'no'] },
          envelope: {
            from: 'Attacker',
            to: 'Web server, port 80',
            fields: [['Signature', 'SQL injection attempt'], ['Action', 'Drop the packet'], ['Also', 'Block 198.51.100.7 for 10 minutes']],
          },
        },
        {
          title: 'The server never sees it',
          text: 'Nothing reached the server, so no harm was done. The IPS logs the event for the analysts, often into a SIEM.',
          marks: { web: ['Untouched', 'yes'] },
        },
        {
          title: 'The price of standing in the way',
          text: 'Everything passes through the IPS, so it adds a little delay, and a faulty IPS can cut the network. A wrong rule is worse: a harmless visitor gets blocked. That is why many networks first run in detection mode and switch to blocking after tuning.',
          envelope: {
            title: 'Two risks',
            fields: [['False positive', 'A harmless request is blocked'], ['If it fails', 'Fail open: traffic passes. Fail closed: traffic stops']],
          },
        },
      ],
    },
  ],
  compare: {
    title: 'IDS and IPS compared',
    columns: ['', 'IDS', 'IPS'],
    rows: [
      ['Where it sits', 'Beside the traffic, sees a copy', 'In the path, sees the real traffic'],
      ['What it does', 'Detects and alerts', 'Detects and blocks'],
      ['If it fails', 'The network keeps working, you lose visibility', 'It can cut traffic, depending on the setup'],
      ['A wrong call', 'A false alarm', 'A legitimate user is blocked'],
      ['Think of it as', 'A security camera', 'A guard at the door'],
    ],
  },
  remember: [
    'An IDS watches a copy of the traffic and raises alerts.',
    'An IPS sits in the path and can block.',
    'Both look for known attack patterns (signatures) and for unusual behaviour.',
  ],
  warning:
    'Neither can read encrypted traffic by itself, and most traffic is now HTTPS. They work best where traffic is already decrypted, and together with other tools such as a WAF, EDR and a SIEM.',
  facts: [
    ['Examples', 'Snort and Suricata are well-known open source engines'],
    ['Mirror port', 'Also called SPAN: the switch copies traffic to a monitoring port'],
    ['NIDS and HIDS', 'Network-based ones watch traffic. Host-based ones run on a computer and watch its files and logs'],
    ['Often built in', 'Many next-generation firewalls include an IPS function'],
  ],
}
