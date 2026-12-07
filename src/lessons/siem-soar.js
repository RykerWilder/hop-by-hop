const siemNodes = [
  { id: 'fw', icon: 'firewall', label: 'Firewall', x: 13, y: 22 },
  { id: 'dc', icon: 'identity', label: 'Directory', sub: 'sign-ins', x: 13, y: 50 },
  { id: 'pc', icon: 'laptop', label: 'Laptop', x: 13, y: 78 },
  { id: 'siem', icon: 'logs', label: 'SIEM', x: 50, y: 50 },
  { id: 'an', icon: 'user', label: 'Analyst', x: 87, y: 50 },
]
const siemLinks = [['fw', 'siem'], ['dc', 'siem'], ['pc', 'siem'], ['siem', 'an']]

const soarNodes = [
  { id: 'siem', icon: 'logs', label: 'SIEM', x: 13, y: 50 },
  { id: 'soar', icon: 'bolt', label: 'SOAR', x: 47, y: 50 },
  { id: 'dc', icon: 'identity', label: 'Directory', x: 87, y: 22 },
  { id: 'fw', icon: 'firewall', label: 'Firewall', x: 87, y: 50 },
  { id: 'an', icon: 'user', label: 'Analyst', x: 47, y: 82 },
]
const soarLinks = [['siem', 'soar'], ['soar', 'dc'], ['soar', 'fw'], ['soar', 'an']]

export default {
  id: 'siem-soar',
  name: 'SIEM vs SOAR',
  full: 'Security Information and Event Management vs Security Orchestration, Automation and Response',
  icon: 'logs',
  keywords: 'log logs correlation alert incident playbook automation soc splunk sentinel qradar',
  short: 'Collecting clues from everywhere, or acting on them automatically.',
  analogy:
    'The SIEM is a control room that reads the reports from every door, camera and guard, and notices when they add up to something. The SOAR is the checklist that runs by itself when the control room raises an alarm: lock the door, call the guard, write the report.',
  scenes: [
    {
      id: 'siem',
      label: 'SIEM: spotting a pattern',
      nodes: siemNodes,
      links: siemLinks,
      table: { title: 'Events the SIEM has received', columns: ['Time', 'From', 'Event'], empty: 'No logs yet' },
      steps: [
        {
          title: 'Every system keeps a log',
          text: 'Firewalls, servers, laptops and sign-in systems each write a diary of what happens: a log. Alone, each diary is a small piece, and nobody can read thousands of them one by one.',
        },
        {
          title: 'The SIEM collects them all',
          text: 'Agents and standard log messages send everything to one place, where it can be searched and kept for months or years.',
          packets: [
            { path: ['fw', 'siem'], kind: 'data', label: 'Logs' },
            { path: ['dc', 'siem'], kind: 'data', label: 'Logs' },
            { path: ['pc', 'siem'], kind: 'data', label: 'Logs' },
          ],
          rows: [
            ['09:00', 'Directory', 'alice signed in'],
            ['09:01', 'Firewall', 'Web traffic allowed'],
            ['09:02', 'Laptop', 'Update installed'],
          ],
          envelope: {
            from: 'Firewall, directory, laptop',
            to: 'SIEM',
            fields: [['Sent as', 'Log lines, by agent or syslog'], ['Kept', 'Searchable history']],
          },
        },
        {
          title: 'It puts them in the same format',
          text: 'Each system writes in its own style. The SIEM turns every log into the same fields (time, user, address, action) so events from different places can be compared.',
          marks: { siem: ['Same format', 'info'] },
          envelope: {
            title: 'One event, tidy fields',
            fields: [['Time', '09:00:12'], ['User', 'alice'], ['Action', 'Sign-in, success'], ['Source', 'Directory']],
          },
        },
        {
          title: 'Odd events start to pile up',
          text: 'Later, the directory logs many failed sign-ins for alice, and the firewall shows traffic from the same address. Each one alone could be a typing mistake.',
          packets: [
            { path: ['dc', 'siem'], kind: 'data', label: 'Failed x40' },
            { path: ['fw', 'siem'], kind: 'data', label: 'Same IP' },
          ],
          rows: [
            ['14:02', 'Directory', 'alice: 40 failed sign-ins'],
            ['14:02', 'Firewall', 'Traffic from 198.51.100.7'],
          ],
        },
        {
          title: 'Then a sign-in succeeds',
          text: 'Two minutes later someone signs in as alice from that same address.',
          packets: [{ path: ['dc', 'siem'], kind: 'data', label: 'Success' }],
          rows: [['14:04', 'Directory', 'alice in from 198.51.100.7']],
        },
        {
          title: 'A correlation rule matches',
          text: 'A correlation rule links events that belong together. Many failures followed by a success from one address looks like a password that was guessed. Seen together, harmless events become a clue.',
          marks: { siem: ['Rule matched', 'info'] },
          envelope: {
            title: 'The rule',
            fields: [['If', '10 or more failed sign-ins, then a success'], ['Same', 'User and source address'], ['Within', '5 minutes']],
          },
        },
        {
          title: 'An alert for the analyst',
          text: 'The SIEM raises an alert and shows the events behind it, so the analyst can start investigating straight away.',
          packets: [{ path: ['siem', 'an'], kind: 'req', label: 'Alert' }],
          marks: { an: ['Alert', 'info'] },
          envelope: {
            from: 'SIEM',
            to: 'Analyst',
            fields: [['Alert', 'Possible account takeover: alice'], ['Severity', 'High'], ['Evidence', '3 events, 14:02 to 14:04']],
          },
        },
        {
          title: 'What the SIEM does not do',
          text: 'The SIEM detects and tells. Someone still has to read the alert and take action, perhaps at three in the morning. That gap is where a SOAR helps.',
        },
      ],
    },
    {
      id: 'soar',
      label: 'SOAR: reacting',
      nodes: soarNodes,
      links: soarLinks,
      zones: [{ label: 'Systems it controls', x: 68, y: 2, w: 30, h: 66 }],
      steps: [
        {
          title: 'The alert reaches the SOAR',
          text: 'A SOAR receives alerts, usually from the SIEM. For each kind of alert it has a playbook: a list of steps written once and run the same way every time.',
          packets: [{ path: ['siem', 'soar'], kind: 'req', label: 'Alert' }],
          envelope: { from: 'SIEM', to: 'SOAR', message: 'Possible account takeover: alice, from 198.51.100.7.' },
        },
        {
          title: 'The playbook starts',
          text: 'Orchestration means connecting different tools, so one playbook can give orders to the firewall, the directory and more.',
          marks: { soar: ['Playbook', 'info'] },
          envelope: {
            title: 'Playbook: suspected account takeover',
            fields: [['1', 'Block the address on the firewall'], ['2', 'Sign alice out of everything'], ['3', 'Ask an analyst to confirm']],
          },
        },
        {
          title: 'Step 1: block the address',
          text: 'The SOAR sends the firewall a new rule. It takes seconds and needs nobody awake.',
          packets: [{ path: ['soar', 'fw'], kind: 'res', label: 'Block' }],
          marks: { fw: ['Blocked', 'yes'] },
          envelope: { from: 'SOAR', to: 'Firewall', fields: [['Rule', 'Deny 198.51.100.7'], ['For', '24 hours']] },
        },
        {
          title: 'Step 2: sign the user out',
          text: 'The SOAR tells the directory to end alice’s open sessions and to ask for a new password at the next sign-in.',
          packets: [{ path: ['soar', 'dc'], kind: 'res', label: 'Reset' }],
          marks: { dc: ['Signed out', 'yes'] },
          envelope: { from: 'SOAR', to: 'Directory', fields: [['Sessions', 'Ended'], ['Password', 'Must be changed']] },
        },
        {
          title: 'Step 3: a person decides',
          text: 'Some actions are risky, such as disabling many accounts at once. A playbook can pause and ask a person to approve, with all the facts in front of them.',
          packets: [{ path: ['soar', 'an'], kind: 'req', label: 'Approve?' }],
          marks: { an: ['Reviewing', 'info'] },
          envelope: {
            from: 'SOAR',
            to: 'Analyst',
            fields: [['Done', 'Address blocked, user signed out'], ['Question', 'Is this really an attack?']],
          },
        },
        {
          title: 'The case is closed with a record',
          text: 'The analyst confirms. The SOAR writes down every action and when it happened, ready for the report. Response took seconds instead of hours.',
          packets: [{ path: ['an', 'soar'], kind: 'res', label: 'Confirmed' }],
          marks: { soar: ['Case closed', 'yes'] },
          envelope: { from: 'Analyst', to: 'SOAR', message: 'Confirmed. Close the case and keep the record.' },
        },
      ],
    },
  ],
  compare: {
    title: 'SIEM and SOAR compared',
    columns: ['', 'SIEM', 'SOAR'],
    rows: [
      ['Main job', 'Collect logs, search them, raise alerts', 'Run response steps automatically'],
      ['Gets', 'Logs from many systems', 'Alerts and cases, often from a SIEM'],
      ['Produces', 'Alerts and a searchable history', 'Actions, tickets and a record of them'],
      ['Example', 'Many failed sign-ins, then a success', 'Block the address, sign the user out'],
    ],
  },
  remember: [
    'A SIEM gathers logs from many systems and spots patterns that no single log shows.',
    'A SOAR runs the response steps for you, following playbooks.',
    'The SIEM says something is wrong. The SOAR does something about it.',
  ],
  warning:
    'A SIEM is only as good as the logs sent to it and the rules written for it. If it raises too many false alerts, people stop reading them. Automate only steps you have tested, and keep a person in charge of risky actions.',
  facts: [
    ['Also used for', 'Keeping logs for audits and compliance'],
    ['How logs arrive', 'Agents, syslog or cloud services'],
    ['Examples', 'SIEM: Microsoft Sentinel, Splunk, Elastic Security. SOAR: Cortex XSOAR, Splunk SOAR'],
    ['Related', 'XDR also connects signals from many places (see EDR vs XDR)'],
  ],
}
