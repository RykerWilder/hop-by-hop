const nodes = [
  { id: 'alice', icon: 'laptop', label: 'Alice', sub: 'sender', x: 14, y: 25 },
  { id: 'srvA', icon: 'mail', label: 'Mail server', sub: 'example.com', x: 50, y: 25 },
  { id: 'dns', icon: 'dns', label: 'DNS', sub: 'directory', x: 86, y: 25 },
  { id: 'srvB', icon: 'mail', label: 'Mail server', sub: 'example.org', x: 86, y: 76 },
  { id: 'bob', icon: 'phone', label: 'Bob', sub: 'recipient', x: 50, y: 76 },
]
const links = [['alice', 'srvA'], ['srvA', 'dns'], ['srvA', 'srvB'], ['srvB', 'bob']]

export default {
  id: 'smtp',
  name: 'SMTP',
  full: 'Simple Mail Transfer Protocol',
  icon: 'mail',
  keywords: 'email mail send outgoing server',
  short: 'The postman that carries email from server to server.',
  analogy:
    'You drop a letter at your local post office. It finds the recipient’s post office and delivers it there. The recipient then goes to pick it up from their mailbox.',
  scenes: [
    {
      id: 'journey',
      label: 'The journey of an email',
      nodes,
      links,
      zones: [
        { label: 'Alice’s mail', x: 2, y: 4, w: 62, h: 44 },
        { label: 'Bob’s mail', x: 36, y: 55, w: 62, h: 42 },
      ],
      steps: [
        {
          title: 'Alice writes to Bob',
          text: 'From alice@example.com to bob@example.org. SMTP takes care of sending. Reading mail is a different job, done by other protocols.',
        },
        {
          title: 'The mail app introduces itself',
          text: 'It connects to Alice’s server on port 587, turns on encryption (STARTTLS) and proves who she is.',
          packets: [
            { path: ['alice', 'srvA'], kind: 'req', label: 'EHLO' },
            { path: ['srvA', 'alice'], kind: 'res', label: '250 OK', at: 1.3 },
          ],
          envelope: {
            lines: [
              ['C', 'EHLO alice-pc'],
              ['S', '250-smtp.example.com'],
              ['S', '250 STARTTLS'],
              ['C', 'STARTTLS'],
              ['S', '220 Ready to start TLS'],
              ['C', 'EHLO alice-pc'],
              ['S', '250 AUTH PLAIN'],
              ['C', 'AUTH PLAIN ********'],
              ['S', '235 Authentication successful'],
            ],
          },
        },
        {
          title: 'Handing over the letter',
          text: 'SMTP is a plain text conversation: who I am, who it is for, then the content. A single dot alone on a line ends the message.',
          packets: [{ path: ['alice', 'srvA'], kind: 'data', label: 'Email' }],
          marks: { srvA: ['Queued', 'yes'] },
          envelope: {
            lines: [
              ['C', 'MAIL FROM:<alice@example.com>'],
              ['S', '250 OK'],
              ['C', 'RCPT TO:<bob@example.org>'],
              ['S', '250 OK'],
              ['C', 'DATA'],
              ['S', '354 Start mail input'],
              ['C', 'Subject: Hi'],
              ['C', ''],
              ['C', 'See you at 6pm?'],
              ['C', '.'],
              ['S', '250 OK: queued'],
            ],
          },
        },
        {
          title: 'Where does example.org live?',
          text: 'Alice’s server asks DNS for the MX record, the name of the server that receives mail for that domain. Then it looks up that server’s IP address.',
          packets: [
            { path: ['srvA', 'dns'], kind: 'req', label: 'MX?' },
            { path: ['dns', 'srvA'], kind: 'res', label: 'Here', at: 1.3 },
          ],
          envelope: {
            from: 'Server of example.com',
            to: 'DNS',
            fields: [['Question', 'MX of example.org'], ['Answer', 'mx.example.org']],
          },
        },
        {
          title: 'From server to server',
          text: 'Alice’s server contacts Bob’s on port 25 and repeats the MAIL FROM, RCPT TO, DATA conversation. If the other server cannot be reached, it tries again later.',
          packets: [
            { path: ['srvA', 'srvB'], kind: 'data', label: 'Email' },
            { path: ['srvB', 'srvA'], kind: 'res', label: '250 OK', at: 1.3 },
          ],
          envelope: {
            lines: [
              ['C', 'EHLO smtp.example.com'],
              ['S', '250 mx.example.org'],
              ['C', 'MAIL FROM:<alice@example.com>'],
              ['S', '250 OK'],
              ['C', 'RCPT TO:<bob@example.org>'],
              ['S', '250 OK'],
              ['C', 'DATA'],
              ['S', '354 Start mail input'],
              ['C', '(message text)'],
              ['C', '.'],
              ['S', '250 OK'],
            ],
          },
        },
        {
          title: 'Bob picks up his mail with IMAP',
          text: 'SMTP’s job is over. Bob’s phone reads the mailbox with IMAP (port 993) or with the older POP3.',
          packets: [
            { path: ['bob', 'srvB'], kind: 'req', label: 'IMAP?' },
            { path: ['srvB', 'bob'], kind: 'res', label: 'Email', at: 1.3 },
          ],
          marks: { bob: ['Read!', 'yes'] },
          envelope: { from: 'Bob’s phone', to: 'Server of example.org', message: 'Any new messages?' },
        },
      ],
    },
  ],
  remember: [
    'SMTP sends and relays. IMAP and POP3 are for reading.',
    'The right server is found through the DNS MX record.',
    'Replies are numbers: 250 is fine, 4xx means try again, 5xx is a permanent error.',
  ],
  warning:
    'SMTP on its own does not check that the sender is really who they claim to be. That is why SPF, DKIM and DMARC exist, and why suspicious emails deserve caution.',
  facts: [
    ['Port 25', 'Between mail servers'],
    ['Port 587', 'From your mail app to the server, with STARTTLS'],
    ['Port 465', 'From your mail app to the server, encrypted from the start'],
    ['Transport', 'TCP, application layer'],
  ],
}
