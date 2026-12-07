const nodes = [
  { id: 'user', icon: 'user', label: 'Alice', x: 13, y: 50 },
  { id: 'app', icon: 'desktop', label: 'Intranet app', x: 50, y: 50 },
  { id: 'dir', icon: 'tree', label: 'Directory', sub: 'LDAP', x: 87, y: 50 },
]
const links = [['user', 'app'], ['app', 'dir']]

const talk = (ask, reply) => [
  { path: ['app', 'dir'], kind: 'req', label: ask },
  { path: ['dir', 'app'], kind: 'res', label: reply, at: 1.3 },
]

export default {
  id: 'ldap',
  name: 'LDAP',
  full: 'Lightweight Directory Access Protocol',
  icon: 'tree',
  keywords: 'directory active directory openldap user group search',
  short: 'Ask the company directory about users and groups.',
  analogy:
    'The company phone directory arranged as a tree: company, then departments, then people. Applications look people up there instead of each keeping its own list.',
  scenes: [
    {
      id: 'login',
      label: 'Signing in to an app',
      nodes,
      links,
      table: {
        title: 'A small directory tree',
        columns: ['What', 'Name in the tree (DN)'],
        initialRows: [
          ['Company', 'dc=example,dc=com'],
          ['People folder', 'ou=People,dc=example,dc=com'],
          ['Alice', 'uid=alice,ou=People,…'],
          ['Sales group', 'cn=sales,ou=Groups,…'],
        ],
      },
      steps: [
        {
          title: 'One directory for many applications',
          text: 'User names, passwords and groups are kept in one place. Each entry has a unique name that describes its position in the tree.',
        },
        {
          title: 'Alice signs in to an app',
          text: 'The app does not keep its own passwords. It will ask the directory.',
          packets: [{ path: ['user', 'app'], kind: 'req', label: 'Login' }],
          envelope: { from: 'Alice', to: 'Intranet app (over HTTPS)', fields: [['User', 'alice'], ['Password', '********']] },
        },
        {
          title: 'Bind: the app identifies itself',
          text: '“Bind” is LDAP’s word for signing in. The app uses its own service account.',
          packets: talk('Bind', 'OK'),
          envelope: { from: 'Intranet app', to: 'Directory, port 636', fields: [['Operation', 'bind'], ['As', 'cn=intranet,ou=Apps,…']] },
        },
        {
          title: 'Search: find Alice',
          text: 'The app asks for the entry whose user ID is alice.',
          packets: talk('Search', 'Found'),
          activeRow: 2,
          envelope: {
            from: 'Intranet app',
            to: 'Directory',
            fields: [['Start from', 'ou=People,dc=example,dc=com'], ['Filter', '(uid=alice)'], ['Result', 'uid=alice,ou=People,…']],
          },
        },
        {
          title: 'Bind as Alice: check the password',
          text: 'The app tries to bind with Alice’s entry and the password she typed. If the directory accepts, the password is right.',
          packets: talk('Bind', 'OK'),
          activeRow: 2,
          marks: { app: ['Password OK', 'yes'] },
          envelope: { from: 'Intranet app', to: 'Directory', fields: [['Operation', 'bind'], ['As', 'uid=alice,ou=People,…'], ['Password', '******** (inside TLS)']] },
        },
        {
          title: 'Groups decide what she can do',
          text: 'The app asks which groups Alice belongs to.',
          packets: talk('Search', 'Sales'),
          activeRow: 3,
          envelope: { from: 'Intranet app', to: 'Directory', fields: [['Filter', '(member=uid=alice,…)'], ['Result', 'cn=sales']] },
        },
        {
          title: 'Welcome',
          text: 'Alice gets in, with the rights of the sales group.',
          packets: [{ path: ['app', 'user'], kind: 'res', label: 'Welcome' }],
          marks: { user: ['I am in', 'yes'] },
          envelope: { from: 'Intranet app', to: 'Alice', message: 'Hello Alice, here is the sales area.' },
        },
      ],
    },
  ],
  remember: [
    'LDAP is the protocol used to query and change a directory.',
    'Entries form a tree, and each one has a distinguished name (DN).',
    'Active Directory speaks LDAP, and uses Kerberos for domain sign-in.',
  ],
  warning:
    'Plain LDAP on port 389 sends data, including passwords in a simple bind, in clear text. Use LDAPS or StartTLS.',
  facts: [
    ['Ports', '389 (LDAP, can switch to TLS with StartTLS), 636 (LDAPS)'],
    ['Transport', 'TCP'],
    ['Letters in a DN', 'dc = domain part, ou = organisational unit, cn = common name, uid = user ID'],
    ['Software', 'Active Directory, OpenLDAP and others'],
  ],
}
