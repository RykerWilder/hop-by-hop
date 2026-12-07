const nodes = [
  { id: 'mgr', icon: 'gauge', label: 'Monitoring', sub: 'manager', x: 15, y: 50 },
  { id: 'sw', icon: 'switch', label: 'Switch', sub: 'agent', x: 84, y: 18 },
  { id: 'rt', icon: 'router', label: 'Router', sub: 'agent', x: 84, y: 50 },
  { id: 'prn', icon: 'printer', label: 'Printer', sub: 'agent', x: 84, y: 80 },
]
const links = [['mgr', 'sw'], ['mgr', 'rt'], ['mgr', 'prn']]

export default {
  id: 'snmp',
  name: 'SNMP',
  full: 'Simple Network Management Protocol',
  icon: 'gauge',
  keywords: 'monitoring mib oid trap',
  short: 'A monitoring station asks devices how they are doing.',
  analogy:
    'A building manager who walks around reading the meters, and also gets a phone call when an alarm goes off.',
  scenes: [
    {
      id: 'monitor',
      label: 'Watching the network',
      nodes,
      links,
      table: { title: 'Monitoring log', columns: ['Device', 'Item', 'Value'], empty: 'No readings yet' },
      steps: [
        {
          title: 'One station, many devices',
          text: 'Each device runs a small SNMP agent. The values it can report are listed in a catalogue (MIB), and each has a numeric address (OID).',
        },
        {
          title: 'GET: “How long have you been on?”',
          text: 'The manager asks for one value by its OID and the agent replies.',
          packets: [
            { path: ['mgr', 'rt'], kind: 'req', label: 'GET' },
            { path: ['rt', 'mgr'], kind: 'res', label: 'Value', at: 1.3 },
          ],
          rows: [['Router', 'Uptime', '12 days']],
          envelope: { from: 'Manager', to: 'Router, UDP 161', fields: [['OID', '1.3.6.1.2.1.1.3.0'], ['Meaning', 'sysUpTime'], ['Answer', '12 days']] },
        },
        {
          title: 'Polling at regular intervals',
          text: 'The manager keeps asking and draws charts from the answers.',
          packets: [
            { path: ['mgr', 'sw'], kind: 'req', label: 'GET' },
            { path: ['mgr', 'prn'], kind: 'req', label: 'GET' },
            { path: ['sw', 'mgr'], kind: 'res', label: 'Port up', at: 1.3 },
            { path: ['prn', 'mgr'], kind: 'res', label: 'Toner', at: 1.3 },
          ],
          rows: [['Switch', 'Port 3', 'up'], ['Printer', 'Toner', '8%']],
          envelope: { from: 'Agents', to: 'Manager', fields: [['Switch port 3', 'up'], ['Printer toner', '8%']] },
        },
        {
          title: 'TRAP: the device calls first',
          text: 'When something important happens, the agent sends a message without waiting to be asked.',
          packets: [{ path: ['sw', 'mgr'], kind: 'req', label: 'TRAP' }],
          rows: [['Switch', 'Port 3', 'DOWN']],
          marks: { mgr: ['Alert!', 'no'] },
          envelope: { from: 'Switch', to: 'Manager, UDP 162', fields: [['Event', 'linkDown'], ['Interface', 'Port 3']] },
        },
        {
          title: 'SET: change a setting',
          text: 'SNMP can also change configuration, for example to switch a port back on. It is powerful, so access must be restricted.',
          packets: [
            { path: ['mgr', 'sw'], kind: 'req', label: 'SET' },
            { path: ['sw', 'mgr'], kind: 'res', label: 'OK', at: 1.3 },
          ],
          rows: [['Switch', 'Port 3', 'up']],
          envelope: { from: 'Manager', to: 'Switch', fields: [['OID', '1.3.6.1.2.1.2.2.1.7.3'], ['Meaning', 'Wanted state of port 3'], ['New value', 'up (1)']] },
        },
      ],
    },
  ],
  compare: {
    title: 'SNMP versions',
    columns: ['Version', 'Protection', 'Advice'],
    rows: [
      ['v1', 'A “community” word sent in clear text', 'Do not use'],
      ['v2c', 'Still a clear-text community word; adds faster bulk reading', 'Only on isolated management networks, if unavoidable'],
      ['v3', 'User authentication and encryption available', 'Use this one, with both turned on'],
    ],
  },
  remember: [
    'The manager asks, the agents answer.',
    'Traps are sent by devices without being asked.',
    'Use SNMPv3.',
  ],
  warning:
    'Default community words such as “public” and “private” are well known. Change or disable them, and never expose SNMP to the Internet.',
  facts: [
    ['Ports', 'UDP 161 (questions to agents), UDP 162 (traps to the manager)'],
    ['Vocabulary', 'MIB = catalogue of values, OID = address of one value'],
    ['Messages', 'GET, GETNEXT, GETBULK, SET, RESPONSE, TRAP, INFORM'],
    ['Monitoring tools', 'Zabbix, PRTG, LibreNMS and others'],
  ],
}
