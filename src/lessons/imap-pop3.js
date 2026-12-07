const nodes = [
  { id: 'srv', icon: 'mail', label: 'Mail server', sub: '1 new mail', x: 50, y: 22 },
  { id: 'pc', icon: 'laptop', label: 'Laptop', x: 15, y: 74 },
  { id: 'phone', icon: 'phone', label: 'Phone', x: 85, y: 74 },
]
const links = [['pc', 'srv'], ['phone', 'srv']]

const talk = (from, ask, reply) => [
  { path: [from, 'srv'], kind: 'req', label: ask },
  { path: ['srv', from], kind: 'res', label: reply, at: 1.3 },
]

export default {
  id: 'imap-pop3',
  name: 'IMAP vs POP3',
  full: 'Internet Message Access Protocol vs Post Office Protocol version 3',
  icon: 'inbox',
  keywords: 'email mail inbox receive incoming',
  short: 'Two ways of reading mail: keep it in sync, or download it.',
  analogy:
    'POP3 is collecting your letters from the post office and taking them home: they are no longer at the counter. IMAP is a mailbox you look into from anywhere: letters stay there, and what you do shows from every window.',
  scenes: [
    {
      id: 'imap',
      label: 'IMAP',
      nodes,
      links,
      steps: [
        {
          title: 'One mailbox, two devices',
          text: 'A new message is waiting on the server. Alice reads mail on both a laptop and a phone.',
        },
        {
          title: 'The laptop looks into the mailbox',
          text: 'It logs in, opens the inbox and fetches the message. The original stays on the server.',
          packets: talk('pc', 'Fetch', 'Email'),
          set: { pc: 'has a view' },
          envelope: {
            lines: [
              ['C', 'a1 LOGIN alice ********'],
              ['S', 'a1 OK'],
              ['C', 'a2 SELECT INBOX'],
              ['S', '* 1 EXISTS'],
              ['S', 'a2 OK'],
              ['C', 'a3 FETCH 1 BODY[]'],
              ['S', '* 1 FETCH (BODY[] …)'],
              ['S', 'a3 OK'],
            ],
          },
        },
        {
          title: 'The server remembers it was read',
          text: 'The “read” flag is stored on the server, not just on the laptop.',
          packets: talk('pc', 'Seen', 'OK'),
          set: { srv: '1 mail, read' },
          envelope: { lines: [['C', 'a4 STORE 1 +FLAGS (\\Seen)'], ['S', 'a4 OK']] },
        },
        {
          title: 'The phone sees the same thing',
          text: 'When the phone connects, the message is there and already marked as read.',
          packets: talk('phone', 'Sync', 'Read mail'),
          set: { phone: 'in sync' },
          marks: { phone: ['Already read', 'yes'] },
          envelope: { from: 'Mail server', to: 'Phone', message: 'One message in the inbox, already read.' },
        },
        {
          title: 'Folders sync as well',
          text: 'Alice files the message in “Work” on the phone. The laptop learns about it too.',
          packets: [
            { path: ['phone', 'srv'], kind: 'req', label: 'Move' },
            { path: ['srv', 'pc'], kind: 'res', label: 'Update', at: 1.3 },
          ],
          set: { srv: 'moved to Work' },
          envelope: { from: 'Phone', to: 'Mail server', message: 'Move message 1 to the Work folder.' },
        },
      ],
    },
    {
      id: 'pop3',
      label: 'POP3',
      nodes,
      links,
      steps: [
        {
          title: 'Same devices, with POP3',
          text: 'POP3 was designed to collect mail and keep it on one computer.',
        },
        {
          title: 'The laptop asks what is there',
          text: 'It logs in and asks how many messages are waiting.',
          packets: talk('pc', 'STAT', '+OK 1'),
          envelope: {
            lines: [
              ['S', '+OK POP3 ready'],
              ['C', 'USER alice'],
              ['S', '+OK'],
              ['C', 'PASS ********'],
              ['S', '+OK'],
              ['C', 'STAT'],
              ['S', '+OK 1 1200'],
            ],
          },
        },
        {
          title: 'It downloads the message',
          text: 'The whole message is copied to the laptop.',
          packets: talk('pc', 'RETR', 'Email'),
          set: { pc: 'has the mail' },
          envelope: { lines: [['C', 'RETR 1'], ['S', '+OK'], ['S', '(the whole message)'], ['S', '.']] },
        },
        {
          title: 'Then it may delete it',
          text: 'In the classic setup the server copy is removed. Many mail apps can be told to leave a copy.',
          packets: talk('pc', 'DELE', '+OK'),
          set: { srv: 'empty' },
          envelope: { lines: [['C', 'DELE 1'], ['S', '+OK'], ['C', 'QUIT'], ['S', '+OK']] },
        },
        {
          title: 'The phone finds nothing',
          text: 'The message now exists only on the laptop.',
          packets: talk('phone', 'STAT', '+OK 0'),
          marks: { phone: ['No mail', 'no'] },
          envelope: { lines: [['C', 'STAT'], ['S', '+OK 0 0']] },
        },
      ],
    },
  ],
  compare: {
    title: 'IMAP and POP3 compared',
    columns: ['', 'IMAP', 'POP3'],
    rows: [
      ['Where mail lives', 'On the server', 'Downloaded to the device'],
      ['Several devices', 'Stay in sync', 'Each may see different things'],
      ['Folders and read state', 'Synced', 'Local to the device'],
      ['Reading offline', 'Only what the app has cached', 'Everything already downloaded'],
      ['Ports (encrypted / plain)', '993 / 143', '995 / 110'],
    ],
  },
  remember: [
    'Both are for receiving mail. Sending is the job of SMTP.',
    'IMAP suits people with several devices.',
    'POP3 is simple, but mail can end up on one device only.',
  ],
  warning:
    'With POP3 set to delete after download, losing that computer can mean losing the mail. Keep backups and use the encrypted ports.',
  facts: [
    ['IMAP port', '993 with TLS, 143 plain or with STARTTLS'],
    ['POP3 port', '995 with TLS, 110 plain or with STARTTLS'],
    ['Transport', 'TCP'],
    ['Related', 'SMTP sends the mail that these two let you read'],
  ],
}
