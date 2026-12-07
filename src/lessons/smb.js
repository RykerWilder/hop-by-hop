const nodes = [
  { id: 'alice', icon: 'laptop', label: 'Alice’s PC', x: 14, y: 30 },
  { id: 'bob', icon: 'desktop', label: 'Bob’s PC', x: 14, y: 76 },
  { id: 'srv', icon: 'folder', label: 'File server', sub: 'FILESERVER', x: 84, y: 51 },
]
const links = [['alice', 'srv'], ['bob', 'srv']]

const talk = (ask, reply) => [
  { path: ['alice', 'srv'], kind: 'req', label: ask },
  { path: ['srv', 'alice'], kind: 'res', label: reply, at: 1.3 },
]

export default {
  id: 'smb',
  name: 'SMB',
  full: 'Server Message Block',
  icon: 'folder',
  keywords: 'file share cifs windows folder printer network drive',
  short: 'Use files and printers on another computer as if they were yours.',
  analogy:
    'An archive with a keeper. You introduce yourself, show your ID, ask to enter a room, take a folder, read it and put it back. The keeper checks every request.',
  scenes: [
    {
      id: 'file',
      label: 'Opening a shared file',
      nodes,
      links,
      steps: [
        {
          title: 'The file is on another computer',
          text: 'Alice opens \\\\FILESERVER\\Projects in her file explorer. Behind the scenes, an SMB conversation starts on port 445.',
        },
        {
          title: 'Negotiate: which version do we speak?',
          text: 'The PC lists the SMB versions it knows and the server picks the best one they share.',
          packets: talk('Versions?', 'SMB 3.1.1'),
          envelope: {
            from: 'Alice’s PC',
            to: 'FILESERVER, TCP port 445',
            fields: [['The PC offers', '2.0.2, 2.1, 3.0, 3.0.2, 3.1.1'], ['The server picks', '3.1.1']],
          },
        },
        {
          title: 'Session Setup: who are you?',
          text: 'Alice authenticates. In a company domain she usually does it with Kerberos, otherwise with NTLM.',
          packets: talk('I am Alice', 'OK'),
          marks: { srv: ['Identified', 'yes'] },
          envelope: { from: 'Alice’s PC', to: 'FILESERVER', message: 'Here is the proof that I am Alice.' },
        },
        {
          title: 'Tree Connect: open the share',
          text: 'She asks to enter the shared folder. The server checks whether Alice has permission.',
          packets: talk('Projects?', 'Come in'),
          envelope: { from: 'Alice’s PC', to: 'FILESERVER', fields: [['Path', '\\\\FILESERVER\\Projects']] },
        },
        {
          title: 'Create: open the file',
          text: 'In SMB the command that opens a file is called Create, even when the file already exists. The server replies with an ID to use in later requests.',
          packets: talk('Open', 'File #7'),
          set: { srv: 'budget open' },
          envelope: {
            from: 'Alice’s PC',
            to: 'FILESERVER',
            fields: [['File', 'budget.xlsx'], ['Access', 'Read and write'], ['Reply', 'File ID #7']],
          },
        },
        {
          title: 'Read: the data arrives in chunks',
          text: 'The PC only asks for the parts it needs. The file stays on the server.',
          packets: [
            { path: ['alice', 'srv'], kind: 'req', label: 'Read #7' },
            { path: ['srv', 'alice'], kind: 'data', label: 'Chunk 1', at: 1.2 },
            { path: ['srv', 'alice'], kind: 'data', label: 'Chunk 2', at: 1.7 },
          ],
          envelope: { from: 'Alice’s PC', to: 'FILESERVER', message: 'Give me the first 64 KB of file #7.' },
        },
        {
          title: 'Meanwhile Bob tries to open it',
          text: 'The server knows the file is in use. If Alice’s program locked it for writing, Bob can at most read it. This way you do not overwrite each other.',
          packets: [
            { path: ['bob', 'srv'], kind: 'req', label: 'Open' },
            { path: ['srv', 'bob'], kind: 'res', label: 'In use', at: 1.3 },
          ],
          marks: { bob: ['Read only', 'info'] },
          envelope: { from: 'FILESERVER', to: 'Bob’s PC', message: 'The file is locked for writing.' },
        },
        {
          title: 'Write and Close: save and finish',
          text: 'Alice saves her changes straight to the server and closes the file, which becomes available to others again.',
          packets: [
            { path: ['alice', 'srv'], kind: 'data', label: 'Write' },
            { path: ['alice', 'srv'], kind: 'req', label: 'Close', at: 1.2 },
            { path: ['srv', 'alice'], kind: 'res', label: 'Done', at: 2.4 },
          ],
          set: { srv: 'budget free' },
          envelope: { from: 'Alice’s PC', to: 'FILESERVER', message: 'Save this data into file #7, then close it.' },
        },
      ],
    },
  ],
  remember: [
    'It is used to share files and printers, mainly on the local network.',
    'The sequence is: negotiate, authenticate, connect to the folder, open, read or write, close.',
    'It comes from the Windows world. Linux and macOS use it through Samba or built-in support.',
  ],
  warning:
    'Never expose port 445 to the Internet, and disable SMB1, the old insecure version exploited by the WannaCry ransomware in 2017.',
  facts: [
    ['Port', 'TCP 445 (in the past also 139, over NetBIOS)'],
    ['Versions', 'Avoid SMB1. Use SMB 2 or SMB 3; version 3 adds encryption'],
    ['Path on Windows', '\\\\server\\folder'],
    ['Path on Mac and Linux', 'smb://server/folder'],
  ],
}
