const nodes = [
  { id: 'client', icon: 'laptop', label: 'Client', x: 13, y: 50 },
  { id: 'net', icon: 'globe', label: 'Network', x: 50, y: 50 },
  { id: 'srv', icon: 'server', label: 'Server', x: 87, y: 50 },
]
const links = [['client', 'net'], ['net', 'srv']]
const up = ['client', 'net', 'srv']
const down = ['srv', 'net', 'client']

export default {
  id: 'tcp-udp',
  name: 'TCP vs UDP',
  full: 'Transmission Control Protocol vs User Datagram Protocol',
  icon: 'transport',
  keywords: 'transport layer handshake syn ack reliable port packet loss',
  short: 'Careful delivery with receipts, or fast delivery without them.',
  analogy:
    'TCP is registered mail: both sides agree first, parcels are numbered, receipts come back and lost ones are sent again. UDP is a flyer dropped in a letterbox: quick and light, and nobody checks that it arrived.',
  scenes: [
    {
      id: 'tcp',
      label: 'TCP (reliable)',
      nodes,
      links,
      steps: [
        {
          title: 'A file that must arrive complete',
          text: 'The client wants a file with nothing missing and in the right order. This is a job for TCP.',
        },
        {
          title: 'SYN: “Can we talk?”',
          text: 'Before any data, the client asks to open a connection and says which number it will start counting from.',
          packets: [{ path: up, kind: 'req', label: 'SYN' }],
          envelope: { from: 'Client, port 51000', to: 'Server, port 443', fields: [['Flag', 'SYN'], ['Sequence number', '1000']] },
        },
        {
          title: 'SYN-ACK: “Yes, I hear you”',
          text: 'The server accepts, confirms the client’s number and announces its own.',
          packets: [{ path: down, kind: 'res', label: 'SYN-ACK' }],
          envelope: { from: 'Server', to: 'Client', fields: [['Flags', 'SYN, ACK'], ['Sequence number', '5000'], ['Acknowledges', '1001']] },
        },
        {
          title: 'ACK: the connection is open',
          text: 'The client confirms too. These three messages are called the three-way handshake.',
          packets: [{ path: up, kind: 'req', label: 'ACK' }],
          marks: { srv: ['Connected', 'yes'] },
          envelope: { from: 'Client', to: 'Server', fields: [['Flag', 'ACK'], ['Acknowledges', '5001']] },
        },
        {
          title: 'Data travels in numbered pieces',
          text: 'The server sends three pieces. The second one is lost along the way.',
          packets: [
            { path: down, kind: 'data', label: 'Part 1' },
            { path: ['srv', 'net'], kind: 'data', label: 'Part 2', at: 0.5, blocked: true },
            { path: down, kind: 'data', label: 'Part 3', at: 1 },
          ],
          marks: { net: ['Part 2 lost', 'no'] },
          envelope: { from: 'Server', to: 'Client', fields: [['Each piece has', 'A sequence number'], ['So the client can', 'Reorder and spot gaps']] },
        },
        {
          title: 'The client reports the gap',
          text: 'It keeps confirming only up to part 1, even though part 3 arrived. That tells the server something is missing.',
          packets: [{ path: up, kind: 'req', label: 'ACK 1' }],
          marks: { srv: ['Part 2 missing', 'info'] },
          envelope: { from: 'Client', to: 'Server', message: 'I have everything up to part 1. Still waiting for what comes next.' },
        },
        {
          title: 'The server sends it again',
          text: 'Only the missing piece is repeated. The client puts everything in order and the application receives the complete file.',
          packets: [{ path: down, kind: 'data', label: 'Part 2' }],
          marks: { client: ['Complete', 'yes'] },
          envelope: { from: 'Server', to: 'Client', message: 'Here is part 2 again.' },
        },
        {
          title: 'FIN: closing politely',
          text: 'When finished, each side sends FIN and the other confirms it. The diagram shows this in a shortened form.',
          packets: [
            { path: up, kind: 'req', label: 'FIN' },
            { path: down, kind: 'res', label: 'FIN-ACK', at: 2.3 },
          ],
          envelope: { from: 'Either side', to: 'The other', message: 'I have nothing more to send.' },
        },
      ],
    },
    {
      id: 'udp',
      label: 'UDP (fast)',
      nodes,
      links,
      steps: [
        {
          title: 'A live call',
          text: 'In a voice or video call, a picture that arrives late is useless. Speed matters more than perfection.',
        },
        {
          title: 'No handshake: just send',
          text: 'UDP does not open a connection. The server sends the frames one after another.',
          packets: [
            { path: down, kind: 'data', label: 'Frame 1' },
            { path: down, kind: 'data', label: 'Frame 2', at: 0.5 },
            { path: down, kind: 'data', label: 'Frame 3', at: 1 },
          ],
          envelope: {
            from: 'Server',
            to: 'Client',
            fields: [['Header', 'Source port, destination port, length, checksum'], ['Not included', 'Sequence number, acknowledgement']],
          },
        },
        {
          title: 'One is lost, and nobody resends it',
          text: 'Frame 5 disappears. UDP does nothing about it: you notice a tiny glitch and the call goes on.',
          packets: [
            { path: down, kind: 'data', label: 'Frame 4' },
            { path: ['srv', 'net'], kind: 'data', label: 'Frame 5', at: 0.5, blocked: true },
            { path: down, kind: 'data', label: 'Frame 6', at: 1 },
          ],
          marks: { net: ['Frame 5 lost', 'no'] },
          envelope: { from: 'Server', to: 'Client', message: 'No receipt expected, no second attempt.' },
        },
        {
          title: 'The stream carries on',
          text: 'If an application needs numbering or retries on top of UDP, it has to add them itself.',
          packets: [
            { path: down, kind: 'data', label: 'Frame 7' },
            { path: down, kind: 'data', label: 'Frame 8', at: 0.5 },
          ],
          marks: { client: ['Still talking', 'yes'] },
          envelope: { from: 'Server', to: 'Client', message: 'Next frames, right on time.' },
        },
      ],
    },
  ],
  compare: {
    title: 'TCP and UDP compared',
    columns: ['', 'TCP', 'UDP'],
    rows: [
      ['Connection', 'Opened with a three-way handshake', 'None'],
      ['Delivery', 'Confirmed; lost data is sent again', 'Not guaranteed'],
      ['Order', 'Preserved', 'Not guaranteed'],
      ['Header size', '20 bytes or more', '8 bytes'],
      ['Typical uses', 'Web (HTTP/1.1 and 2), email, SSH, file transfer', 'DNS lookups, DHCP, calls, games, HTTP/3'],
    ],
  },
  remember: [
    'TCP favours reliability, UDP favours speed and simplicity.',
    'The application chooses which one to use.',
    'Both use port numbers to reach the right program.',
  ],
  warning:
    'UDP is not “worse”. Protocols such as QUIC, used by HTTP/3, build reliability and encryption on top of it.',
  facts: [
    ['Layer', 'Transport (4)'],
    ['Handshake', 'SYN, SYN-ACK, ACK (TCP only)'],
    ['Ports', '0 to 65535, counted separately for TCP and UDP'],
    ['See your connections', 'netstat -an (on Linux also ss -tunap)'],
  ],
}
