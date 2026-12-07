const chainScene = {
  id: 'chain',
  label: 'Where time comes from',
  nodes: [
    { id: 'ref', icon: 'clock', label: 'Atomic / GPS', sub: 'stratum 0', x: 15, y: 25 },
    { id: 's1', icon: 'server', label: 'Time server', sub: 'stratum 1', x: 50, y: 25 },
    { id: 's2', icon: 'server', label: 'Office server', sub: 'stratum 2', x: 85, y: 25 },
    { id: 'pc', icon: 'laptop', label: 'Your PC', sub: 'stratum 3', x: 85, y: 76 },
  ],
  links: [['ref', 's1'], ['s1', 's2'], ['s2', 'pc']],
  steps: [
    {
      title: 'Why the time matters',
      text: 'Logs, certificates and sign-ins all depend on clocks. NTP spreads accurate time in levels called strata.',
    },
    {
      title: 'Stratum 0: the source',
      text: 'A very precise clock, such as an atomic clock or a GPS receiver, feeds a server directly. That server is stratum 1.',
      packets: [{ path: ['ref', 's1'], kind: 'data', label: 'Time' }],
      envelope: { from: 'Reference clock', to: 'Stratum 1 server', message: 'Here is the exact time.' },
    },
    {
      title: 'The next level asks',
      text: 'A stratum 2 server gets the time from stratum 1 servers over the network.',
      packets: [
        { path: ['s2', 's1'], kind: 'req', label: 'Time?' },
        { path: ['s1', 's2'], kind: 'res', label: 'Time', at: 1.3 },
      ],
      envelope: { from: 'Office server', to: 'Time server, UDP 123', message: 'What time is it?' },
    },
    {
      title: 'Your PC asks nearby',
      text: 'Many computers ask one local server, which saves traffic and keeps them in agreement.',
      packets: [
        { path: ['pc', 's2'], kind: 'req', label: 'Time?' },
        { path: ['s2', 'pc'], kind: 'res', label: 'Time', at: 1.3 },
      ],
      marks: { pc: ['In sync', 'yes'] },
      envelope: { from: 'Office server', to: 'Your PC', fields: [['Stratum of the answer', '2']] },
    },
  ],
}

const measureScene = {
  id: 'measure',
  label: 'Allowing for the delay',
  nodes: [
    { id: 'pc', icon: 'laptop', label: 'Your PC', sub: '10:00:00', x: 15, y: 40 },
    { id: 'srv', icon: 'server', label: 'NTP server', sub: '10:00:05', x: 85, y: 40 },
  ],
  links: [['pc', 'srv']],
  table: { title: 'The four timestamps', columns: ['Moment', 'Clock', 'Reading'], empty: 'None yet' },
  steps: [
    {
      title: 'The PC is 5 seconds slow',
      text: 'It cannot simply copy the server’s time, because the answer takes a while to arrive. NTP measures that delay.',
    },
    {
      title: 'The request travels',
      text: 'The PC notes when it sends (T1). The server notes when it receives (T2).',
      packets: [{ path: ['pc', 'srv'], kind: 'req', label: 'T1' }],
      rows: [['T1: sent', 'PC', '10:00:00.000'], ['T2: received', 'Server', '10:00:05.020']],
      envelope: { from: 'Your PC', to: 'NTP server', fields: [['T1', '10:00:00.000']] },
    },
    {
      title: 'The reply travels back',
      text: 'The server notes when it replies (T3). The PC notes when the reply arrives (T4).',
      packets: [{ path: ['srv', 'pc'], kind: 'res', label: 'T3' }],
      rows: [['T3: replied', 'Server', '10:00:05.025'], ['T4: arrived', 'PC', '10:00:00.045']],
      envelope: { from: 'NTP server', to: 'Your PC', fields: [['T1', '10:00:00.000'], ['T2', '10:00:05.020'], ['T3', '10:00:05.025']] },
    },
    {
      title: 'A small calculation',
      text: 'From the four readings the PC gets the network delay and how far off its own clock is.',
      envelope: {
        title: 'The calculation',
        fields: [
          ['Delay = (T4 − T1) − (T3 − T2)', '45 − 5 = 40 ms'],
          ['Offset = ((T2 − T1) + (T3 − T4)) ÷ 2', '(5.020 + 4.980) ÷ 2 = 5 s'],
        ],
      },
    },
    {
      title: 'The clock is corrected',
      text: 'Small errors are fixed gradually, by running the clock a bit faster or slower. Large ones may be corrected in one jump.',
      set: { pc: '10:00:05' },
      marks: { pc: ['Corrected', 'yes'] },
    },
  ],
}

export default {
  id: 'ntp',
  name: 'NTP',
  full: 'Network Time Protocol',
  icon: 'clock',
  keywords: 'time clock sync synchronise synchronize',
  short: 'Keeps the clocks of all devices in agreement.',
  analogy:
    'Setting your watch by the station announcement, while allowing for how long the sound took to reach you.',
  scenes: [chainScene, measureScene],
  remember: [
    'NTP synchronises clocks over UDP port 123.',
    'The stratum says how many steps you are from the reference clock.',
    'It compensates for the time messages spend travelling.',
  ],
  warning:
    'Wrong clocks break things: Kerberos sign-ins fail, certificates look expired and logs from different machines no longer line up.',
  facts: [
    ['Port', 'UDP 123'],
    ['Public servers', 'pool.ntp.org'],
    ['Check on Windows', 'w32tm /query /status'],
    ['Check on Linux', 'timedatectl (or chronyc tracking)'],
    ['Secure variant', 'NTS (Network Time Security)'],
  ],
}
