const sessionScene = {
  id: 'session',
  label: 'How a session works',
  nodes: [
    { id: 'pc', icon: 'laptop', label: 'Your laptop', x: 15, y: 50 },
    { id: 'office', icon: 'remote', label: 'Office PC', x: 85, y: 50 },
  ],
  links: [['pc', 'office']],
  steps: [
    {
      title: 'Using a computer that is elsewhere',
      text: 'You are on your laptop and want to work on the Windows PC in the office as if you were sitting there.',
    },
    {
      title: 'Connect and secure the line',
      text: 'The client contacts the office PC, normally on port 3389, and an encrypted channel is set up.',
      packets: [
        { path: ['pc', 'office'], kind: 'req', label: 'Connect' },
        { path: ['office', 'pc'], kind: 'res', label: 'TLS', at: 1.3 },
      ],
      envelope: { from: 'Your laptop', to: 'Office PC, port 3389', fields: [['Protection', 'TLS encryption']] },
    },
    {
      title: 'Sign in before the desktop appears',
      text: 'With Network Level Authentication (NLA), your identity is checked before a full session is created.',
      packets: [{ path: ['pc', 'office'], kind: 'req', label: 'Login' }],
      marks: { office: ['Verified', 'yes'] },
      envelope: { from: 'Your laptop', to: 'Office PC', fields: [['User', 'alice'], ['Check', 'NLA, before the session starts']] },
    },
    {
      title: 'The screen comes to you',
      text: 'The office PC does all the work and sends you the picture, mostly just the parts that change.',
      packets: [
        { path: ['office', 'pc'], kind: 'data', label: 'Screen' },
        { path: ['office', 'pc'], kind: 'data', label: 'Update', at: 0.5 },
      ],
      envelope: { from: 'Office PC', to: 'Your laptop', message: 'Here is what the screen looks like now.' },
    },
    {
      title: 'Your keyboard and mouse go there',
      text: 'Every click and key press is sent to the office PC, which reacts and sends back the new picture.',
      packets: [
        { path: ['pc', 'office'], kind: 'req', label: 'Click' },
        { path: ['office', 'pc'], kind: 'data', label: 'Update', at: 1.3 },
      ],
      envelope: { from: 'Your laptop', to: 'Office PC', fields: [['Mouse', 'Left click at 420, 310'], ['Keyboard', 'Keys pressed']] },
    },
    {
      title: 'Extras and goodbye',
      text: 'Clipboard, printers and drives can be shared with the session. Disconnecting leaves your programs running; signing out closes them.',
    },
  ],
}

const safeScene = {
  id: 'safe',
  label: 'Safe access from outside',
  nodes: [
    { id: 'bad', icon: 'intruder', label: 'Attacker', x: 13, y: 22 },
    { id: 'you', icon: 'laptop', label: 'You', x: 13, y: 74 },
    { id: 'gw', icon: 'firewall', label: 'VPN gateway', x: 50, y: 50 },
    { id: 'office', icon: 'remote', label: 'Office PC', x: 87, y: 50 },
  ],
  links: [['bad', 'gw'], ['you', 'gw'], ['gw', 'office']],
  steps: [
    {
      title: 'Do not leave the door on the street',
      text: 'A port 3389 open to the whole Internet is found and attacked quickly. Keep it closed and come in through a VPN or a Remote Desktop Gateway.',
    },
    {
      title: 'An attacker tries RDP directly',
      text: 'The firewall does not expose the office PC, so the attempt stops at the border.',
      packets: [{ path: ['bad', 'gw'], kind: 'req', label: 'RDP', blocked: true }],
      marks: { gw: ['Port closed', 'no'] },
      envelope: { from: 'Attacker', to: 'Company address, port 3389', message: 'Let me try some passwords.' },
    },
    {
      title: 'You open the VPN first',
      text: 'You sign in to the VPN, ideally with a second factor such as an app on your phone.',
      packets: [
        { path: ['you', 'gw'], kind: 'req', label: 'VPN login' },
        { path: ['gw', 'you'], kind: 'res', label: 'Tunnel', at: 1.3 },
      ],
      marks: { gw: ['Verified', 'yes'] },
      envelope: { from: 'You', to: 'VPN gateway', fields: [['Factor 1', 'Password'], ['Factor 2', 'Code or phone approval']] },
    },
    {
      title: 'RDP travels inside the tunnel',
      text: 'Now you reach the office PC as if you were on the company network.',
      packets: [{ path: ['you', 'gw', 'office'], kind: 'data', label: 'RDP' }],
      marks: { office: ['Connected', 'yes'] },
      envelope: { from: 'You, inside the VPN', to: 'Office PC', message: 'Open my desktop.' },
    },
  ],
}

export default {
  id: 'rdp',
  name: 'RDP',
  full: 'Remote Desktop Protocol',
  icon: 'remote',
  keywords: 'remote desktop windows screen',
  short: 'See and use another computer’s screen from far away.',
  analogy:
    'A very long cable for monitor, keyboard and mouse. The computer stays where it is; pictures come to you and your clicks go to it.',
  scenes: [sessionScene, safeScene],
  remember: [
    'RDP gives you a graphical desktop; SSH is mainly for the command line.',
    'NLA checks who you are before the session starts.',
    'From outside, go through a VPN or a gateway.',
  ],
  warning:
    'Exposed RDP is a common way in for ransomware. Do not publish port 3389 directly, and use strong passwords and multi-factor authentication.',
  facts: [
    ['Port', '3389, TCP and UDP'],
    ['Created by', 'Microsoft'],
    ['Who can be controlled', 'Windows Pro, Enterprise, Education and Server. Home editions cannot host a session'],
    ['Who can connect', 'Clients exist for Windows, macOS, Linux, Android and iOS'],
  ],
}
