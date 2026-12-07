const nodes = [
  { id: 'alice', icon: 'laptop', label: 'Alice', sub: 'client', x: 14, y: 50 },
  { id: 'as', icon: 'key', label: 'AS', sub: 'identity', x: 84, y: 20 },
  { id: 'tgs', icon: 'ticket', label: 'TGS', sub: 'tickets', x: 84, y: 50 },
  { id: 'srv', icon: 'folder', label: 'File server', sub: 'service', x: 84, y: 80 },
]
const links = [['alice', 'as'], ['alice', 'tgs'], ['alice', 'srv']]

export default {
  id: 'kerberos',
  name: 'Kerberos',
  full: 'Ticket-based authentication',
  icon: 'ticket',
  keywords: 'ticket single sign-on sso active directory authentication',
  short: 'Prove who you are without sending your password.',
  analogy:
    'An amusement park. At the entrance you show your ID once and get a wristband (the TGT). With the wristband you ask for tickets to individual rides. At the ride you only show the ticket.',
  scenes: [
    {
      id: 'tickets',
      label: 'The six messages',
      nodes,
      links,
      zones: [{ label: 'KDC', x: 69, y: 3, w: 29, h: 63, labelBottom: true }],
      table: { title: 'Alice’s ticket wallet', columns: ['Ticket', 'What it is for'], empty: 'No tickets yet' },
      steps: [
        {
          title: 'Alice wants to use the file server',
          text: 'In the middle sits the KDC, a service everyone trusts. It is made of the AS (checks identity) and the TGS (hands out tickets).',
        },
        {
          title: 'AS-REQ: “I am Alice”',
          text: 'The PC sends the user name and a proof: the current time encrypted with a key derived from the password. The password itself is never sent.',
          packets: [{ path: ['alice', 'as'], kind: 'req', label: 'AS-REQ' }],
          marks: { as: ['Checking', 'info'] },
          envelope: {
            from: 'Alice',
            to: 'AS, port 88',
            fields: [['User', 'alice@EXAMPLE.COM'], ['Proof', 'Time encrypted with Alice’s key'], ['Password', 'Not included']],
          },
        },
        {
          title: 'AS-REP: here is your wristband',
          text: 'The AS can decrypt the proof, so it really is Alice. It gives her the TGT, sealed so that only the KDC can read it, plus a session key.',
          packets: [{ path: ['as', 'alice'], kind: 'res', label: 'TGT' }],
          rows: [['TGT', 'Asking for other tickets']],
          envelope: {
            from: 'AS',
            to: 'Alice',
            fields: [['TGT', 'Encrypted with the KDC’s key'], ['Session key', 'Encrypted for Alice']],
          },
        },
        {
          title: 'TGS-REQ: “I need the file server”',
          text: 'Alice shows the TGT to the TGS and says which service she wants. The password is no longer needed.',
          packets: [{ path: ['alice', 'tgs'], kind: 'req', label: 'TGS-REQ' }],
          marks: { tgs: ['TGT is valid', 'yes'] },
          envelope: {
            from: 'Alice',
            to: 'TGS',
            fields: [['Attached', 'TGT and a fresh proof with the time'], ['Wanted service', 'cifs/fileserver.example.com']],
          },
        },
        {
          title: 'TGS-REP: the ticket for the ride',
          text: 'The TGS prepares a ticket valid only for that service, encrypted with the file server’s key.',
          packets: [{ path: ['tgs', 'alice'], kind: 'res', label: 'Ticket' }],
          rows: [['File server ticket', 'Entering the file server']],
          envelope: {
            from: 'TGS',
            to: 'Alice',
            fields: [['Service ticket', 'Readable only by the file server'], ['New session key', 'For talking to the file server']],
          },
        },
        {
          title: 'AP-REQ: showing the ticket',
          text: 'The file server opens the ticket with its own key and learns who Alice is, without having to ask the KDC.',
          packets: [{ path: ['alice', 'srv'], kind: 'req', label: 'AP-REQ' }],
          marks: { srv: ['It is Alice', 'yes'] },
          envelope: { from: 'Alice', to: 'File server', fields: [['Attached', 'Service ticket and a proof with the time']] },
        },
        {
          title: 'AP-REP: the server identifies itself too',
          text: 'If asked, the server replies by proving it is the real one (mutual authentication). Then it decides what Alice may do based on permissions.',
          packets: [{ path: ['srv', 'alice'], kind: 'res', label: 'AP-REP' }],
          marks: { alice: ['I am in', 'yes'] },
          envelope: { from: 'File server', to: 'Alice', message: 'I really am the file server. Welcome.' },
        },
      ],
    },
  ],
  remember: [
    'The password never travels across the network.',
    'The TGT lets you get more tickets without typing the password again (Single Sign-On).',
    'The ticket says who you are. The service decides what you may do.',
  ],
  warning:
    'Clocks matter: if the PC’s clock differs too much from the server’s (by default more than 5 minutes), authentication fails.',
  facts: [
    ['Port', '88, TCP or UDP'],
    ['Where you find it', 'Windows domains (Active Directory) and many Linux environments'],
    ['Typical TGT lifetime', '10 hours in Active Directory, unless changed'],
    ['KDC', 'Key Distribution Center: AS plus TGS. In Active Directory it is the domain controller'],
  ],
}
