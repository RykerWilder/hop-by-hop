const nodes = [
  { id: 'pc', icon: 'laptop', label: 'Laptop', x: 13, y: 50 },
  { id: 'ap', icon: 'wifi', label: 'Access point', x: 38, y: 50 },
  { id: 'rad', icon: 'server', label: 'RADIUS', sub: 'server', x: 63, y: 50 },
  { id: 'dir', icon: 'tree', label: 'Directory', sub: 'accounts', x: 87, y: 50 },
]
const links = [['pc', 'ap'], ['ap', 'rad'], ['rad', 'dir']]

export default {
  id: 'radius',
  name: 'RADIUS',
  full: 'Remote Authentication Dial-In User Service',
  icon: 'wifi',
  keywords: 'wifi wi-fi 802.1x aaa authentication enterprise',
  short: 'One server decides who may join the Wi-Fi or the VPN.',
  analogy:
    'A doorman who does not keep the guest list himself. For every visitor he calls reception, which checks the name, says yes or no, and notes when they came and went.',
  scenes: [
    {
      id: 'wifi',
      label: 'Joining a company Wi-Fi',
      nodes,
      links,
      steps: [
        {
          title: 'Everyone has their own sign-in',
          text: 'Instead of one shared Wi-Fi password, a company network can ask for each person’s account. This uses a standard called 802.1X together with RADIUS.',
        },
        {
          title: 'The laptop asks to join',
          text: 'Until it is approved, the access point only lets authentication messages through.',
          packets: [{ path: ['pc', 'ap'], kind: 'req', label: 'Let me in' }],
          envelope: { from: 'Laptop', to: 'Access point (802.1X)', fields: [['Identity', 'alice'], ['Method', 'EAP']] },
        },
        {
          title: 'Access-Request',
          text: 'The access point passes the request to the RADIUS server. Here the access point is the RADIUS client.',
          packets: [{ path: ['ap', 'rad'], kind: 'req', label: 'Request' }],
          envelope: {
            from: 'Access point',
            to: 'RADIUS server, UDP 1812',
            fields: [['User', 'alice'], ['Sent by', 'AP, 3rd floor'], ['Protected with', 'A secret shared by AP and server']],
          },
        },
        {
          title: 'Access-Challenge: prove it',
          text: 'The server asks for proof and the laptop answers. With real EAP methods this takes several round trips.',
          packets: [
            { path: ['rad', 'ap', 'pc'], kind: 'res', label: 'Challenge' },
            { path: ['pc', 'ap', 'rad'], kind: 'req', label: 'Proof', at: 2.3 },
          ],
          envelope: { from: 'RADIUS server and laptop', to: 'Each other, through the AP', message: 'Prove you are Alice. Here is my proof.' },
        },
        {
          title: 'The account is checked',
          text: 'The RADIUS server often relies on a directory such as Active Directory to check the account.',
          packets: [
            { path: ['rad', 'dir'], kind: 'req', label: 'Valid?' },
            { path: ['dir', 'rad'], kind: 'res', label: 'Yes', at: 1.3 },
          ],
          envelope: { from: 'RADIUS server', to: 'Directory', fields: [['Account', 'alice'], ['Group', 'staff']] },
        },
        {
          title: 'Access-Accept',
          text: 'The access point opens the way. The server can also say which VLAN the user belongs to.',
          packets: [
            { path: ['rad', 'ap'], kind: 'res', label: 'Accept' },
            { path: ['ap', 'pc'], kind: 'res', label: 'Welcome', at: 1.2 },
          ],
          marks: { pc: ['Connected', 'yes'] },
          envelope: { from: 'RADIUS server', to: 'Access point', fields: [['Result', 'Access-Accept'], ['VLAN', '20 (staff)']] },
        },
        {
          title: 'Accounting',
          text: 'The access point records when the session starts and, later, when it ends.',
          packets: [
            { path: ['ap', 'rad'], kind: 'data', label: 'Start' },
            { path: ['rad', 'ap'], kind: 'res', label: 'Noted', at: 1.3 },
          ],
          envelope: { from: 'Access point', to: 'RADIUS server, UDP 1813', fields: [['Record', 'Accounting-Request (Start)'], ['Contains', 'User, time, session ID']] },
        },
        {
          title: 'And with a wrong password?',
          text: 'The server answers Access-Reject and the laptop stays outside.',
          packets: [
            { path: ['rad', 'ap'], kind: 'res', label: 'Reject' },
            { path: ['ap', 'pc'], kind: 'res', label: 'No entry', at: 1.2, blocked: true },
          ],
          marks: { pc: ['Rejected', 'no'] },
          envelope: { from: 'RADIUS server', to: 'Access point', fields: [['Result', 'Access-Reject']] },
        },
      ],
    },
  ],
  remember: [
    'RADIUS handles AAA: Authentication, Authorization and Accounting.',
    'The device asking RADIUS is the access point, switch or VPN, not the laptop.',
    'It is used for company Wi-Fi, VPNs and wired 802.1X.',
  ],
  warning:
    'Classic RADIUS over UDP relies on old MD5-based protection, and the 2024 BlastRADIUS attack showed replies could be forged. Keep devices updated, require the Message-Authenticator attribute and prefer RADIUS over TLS.',
  facts: [
    ['Ports', 'UDP 1812 (authentication), 1813 (accounting)'],
    ['More secure transport', 'RADIUS over TLS (RadSec), TCP 2083'],
    ['Software', 'FreeRADIUS, Microsoft NPS and others'],
    ['A cousin', 'TACACS+, often used to control who administers network devices'],
  ],
}
