const edrScene = {
  id: 'edr',
  label: 'EDR',
  nodes: [
    { id: 'bad', icon: 'intruder', label: 'Attacker', x: 13, y: 28 },
    { id: 'pc', icon: 'laptop', label: 'Laptop', sub: 'EDR agent', x: 47, y: 28 },
    { id: 'srv', icon: 'server', label: 'Server', sub: 'EDR agent', x: 47, y: 76 },
    { id: 'edr', icon: 'shield', label: 'EDR console', x: 85, y: 28 },
    { id: 'analyst', icon: 'user', label: 'Analyst', x: 85, y: 76 },
  ],
  links: [['bad', 'pc'], ['pc', 'edr'], ['srv', 'edr'], ['edr', 'analyst']],
  steps: [
    {
      title: 'An agent on every endpoint',
      text: 'An endpoint is a laptop, desktop or server. A small EDR program, the agent, runs on each one and reports to a central console.',
    },
    {
      title: 'The agents record what happens',
      text: 'They keep sending activity data: programs started, files changed, network connections. This history helps to spot attacks and to investigate them later.',
      packets: [
        { path: ['pc', 'edr'], kind: 'data', label: 'Activity' },
        { path: ['srv', 'edr'], kind: 'data', label: 'Activity' },
      ],
      envelope: {
        from: 'Agents on the laptop and server',
        to: 'EDR console',
        fields: [['Programs', 'What started, and who started it'], ['Files', 'Created or changed'], ['Network', 'Where it connected']],
      },
    },
    {
      title: 'A booby-trapped attachment arrives',
      text: 'The attacker sends an email with a document that looks like an invoice. The user opens it.',
      packets: [{ path: ['bad', 'pc'], kind: 'data', label: 'Invoice' }],
      envelope: { from: 'Attacker', to: 'User of the laptop', fields: [['Attachment', 'invoice.docm']], message: 'Please check the attached invoice.' },
    },
    {
      title: 'The document behaves strangely',
      text: 'A text document should not start a command shell and then connect to an unknown address. The EDR judges the behaviour, so it can catch a file it has never seen before.',
      marks: { pc: ['Suspicious!', 'info'] },
      envelope: {
        title: 'What the agent sees',
        fields: [['First', 'winword.exe opens the document'], ['Then', 'it launches powershell.exe'], ['Then', 'which connects to an unknown address']],
      },
    },
    {
      title: 'Alert',
      text: 'The console raises an alert with the whole chain of events and shows it to the security analyst.',
      packets: [
        { path: ['pc', 'edr'], kind: 'req', label: 'Alert' },
        { path: ['edr', 'analyst'], kind: 'req', label: 'Alert', at: 1.3 },
      ],
      envelope: { from: 'Agent on the laptop', to: 'EDR console, then the analyst', message: 'Word started PowerShell. Please look at this.' },
    },
    {
      title: 'Response: isolate the laptop',
      text: 'An automatic rule or the analyst orders a response. The agent stops the process, quarantines the file and cuts the laptop off from the network, except for the link to the console.',
      packets: [{ path: ['edr', 'pc'], kind: 'res', label: 'Isolate' }],
      marks: { pc: ['Isolated', 'yes'] },
      set: { pc: 'isolated' },
      envelope: {
        from: 'EDR console',
        to: 'Agent on the laptop',
        fields: [['Process', 'Stop it'], ['File', 'Quarantine it'], ['Network', 'Isolate the device']],
      },
    },
    {
      title: 'The attacker is cut off',
      text: 'Commands from the attacker no longer reach the laptop, and the infection cannot spread from it to other machines.',
      packets: [{ path: ['bad', 'pc'], kind: 'req', label: 'Command', blocked: true }],
      marks: { pc: ['Cut off', 'no'] },
      envelope: { from: 'Attacker', to: 'Isolated laptop', message: 'This message never gets through.' },
    },
    {
      title: 'The limit of EDR',
      text: 'EDR sees what happens on endpoints. On its own it may not know that the same email sits in other inboxes, or that a stolen password is being used on a cloud service. XDR aims to close that gap.',
    },
  ],
}

const xdrScene = {
  id: 'xdr',
  label: 'XDR',
  nodes: [
    { id: 'mail', icon: 'mail', label: 'Email', x: 15, y: 20 },
    { id: 'pc', icon: 'laptop', label: 'Laptop', sub: 'EDR agent', x: 15, y: 70 },
    { id: 'net', icon: 'firewall', label: 'Network', x: 85, y: 20 },
    { id: 'idp', icon: 'identity', label: 'Identity', x: 85, y: 70 },
    { id: 'xdr', icon: 'radar', label: 'XDR', x: 50, y: 45 },
    { id: 'analyst', icon: 'user', label: 'Analyst', x: 50, y: 82 },
  ],
  links: [['mail', 'xdr'], ['pc', 'xdr'], ['net', 'xdr'], ['idp', 'xdr'], ['xdr', 'analyst']],
  steps: [
    {
      title: 'Many sensors, one place',
      text: 'XDR collects signals from several security layers: email, endpoints, network, user accounts and often cloud services. Then it connects them.',
    },
    {
      title: 'Clue 1: email',
      text: 'The email protection reports an unusual attachment delivered to several colleagues.',
      packets: [{ path: ['mail', 'xdr'], kind: 'data', label: 'Phishing?' }],
      envelope: { from: 'Email security', to: 'XDR', fields: [['Attachment', 'invoice.docm'], ['Delivered to', '12 mailboxes']] },
    },
    {
      title: 'Clue 2: laptop',
      text: 'The endpoint agent reports that a document started PowerShell.',
      packets: [{ path: ['pc', 'xdr'], kind: 'data', label: 'Process' }],
      envelope: { from: 'Endpoint agent', to: 'XDR', fields: [['Chain', 'winword.exe → powershell.exe']] },
    },
    {
      title: 'Clue 3: network',
      text: 'The network side reports a connection from that laptop to an unknown server.',
      packets: [{ path: ['net', 'xdr'], kind: 'data', label: 'Traffic' }],
      envelope: { from: 'Firewall or network sensor', to: 'XDR', fields: [['Source', 'The laptop'], ['Destination', '203.0.113.99']] },
    },
    {
      title: 'Clue 4: identity',
      text: 'The login system reports that the same user just signed in to a cloud service from another country.',
      packets: [{ path: ['idp', 'xdr'], kind: 'data', label: 'Login' }],
      envelope: { from: 'Identity service', to: 'XDR', fields: [['Account', 'alice@example.com'], ['Sign-in', 'Unusual country']] },
    },
    {
      title: 'Four clues, one incident',
      text: 'Instead of four separate alerts in four tools, the analyst sees one story: phishing email, infected laptop, stolen credentials.',
      packets: [{ path: ['xdr', 'analyst'], kind: 'req', label: 'Incident' }],
      set: { xdr: '1 incident' },
      marks: { analyst: ['Now I see it', 'yes'] },
      envelope: {
        from: 'XDR',
        to: 'Analyst',
        fields: [['1', 'Email with attachment'], ['2', 'Strange process'], ['3', 'Unknown connection'], ['4', 'Suspicious sign-in']],
      },
    },
    {
      title: 'Respond everywhere at once',
      text: 'From one place, automatically or with the analyst’s approval, actions go out to each connected system. What is possible depends on the product and its integrations.',
      packets: [
        { path: ['xdr', 'mail'], kind: 'res', label: 'Delete' },
        { path: ['xdr', 'pc'], kind: 'res', label: 'Isolate' },
        { path: ['xdr', 'net'], kind: 'res', label: 'Block' },
        { path: ['xdr', 'idp'], kind: 'res', label: 'Lock' },
      ],
      marks: {
        mail: ['Mail removed', 'yes'],
        pc: ['Isolated', 'yes'],
        net: ['IP blocked', 'yes'],
        idp: ['Account locked', 'yes'],
      },
      envelope: {
        from: 'XDR',
        to: 'All connected systems',
        fields: [['Email', 'Delete the message everywhere'], ['Laptop', 'Isolate'], ['Network', 'Block the unknown server'], ['Identity', 'End sessions, reset password']],
      },
    },
  ],
}

export default {
  id: 'edr-xdr',
  name: 'EDR vs XDR',
  full: 'Endpoint Detection and Response vs Extended Detection and Response',
  icon: 'shield',
  keywords: 'antivirus endpoint detection response security soc',
  short: 'Watching single devices, or connecting clues from everywhere.',
  analogy:
    'EDR is a guard inside each room, who notices everything that happens there. XDR is the control room that follows all the guards and cameras together and connects the dots.',
  scenes: [edrScene, xdrScene],
  compare: {
    title: 'EDR and XDR compared',
    columns: ['', 'EDR', 'XDR'],
    rows: [
      ['What it watches', 'Endpoints: laptops, desktops, servers', 'Endpoints plus email, network, identity, cloud and more'],
      ['What you see', 'The story of what happened on a device', 'Related signals joined into one incident'],
      ['Typical response', 'Isolate a device, stop a process, quarantine a file', 'The same, plus actions on mail, accounts and network'],
      ['Good fit', 'Strong protection and investigation on devices', 'Several security layers and a team that needs the full picture'],
    ],
  },
  remember: [
    'EDR looks deeply at endpoints.',
    'XDR looks widely, and endpoint data is usually one of its main sources.',
    'Both detect and respond. The main difference is how much they can see.',
  ],
  warning:
    'Vendors do not all mean the same thing by “XDR”. Some mostly connect their own products, others also accept data from third parties. Check which sources a product really covers.',
  facts: [
    ['Compared with antivirus', 'Antivirus focuses on blocking malicious files. EDR also records behaviour, so attacks can be detected and investigated'],
    ['MDR', 'Managed Detection and Response: a service where outside specialists run detection and response for you'],
    ['SIEM', 'Collects logs from many systems for search, alerting and compliance. It is often used alongside XDR'],
  ],
}
