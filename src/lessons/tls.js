const issue = {
  id: 'issue',
  label: 'Getting a certificate',
  nodes: [
    { id: 'srv', icon: 'server', label: 'Your server', sub: 'example.com', x: 13, y: 50 },
    { id: 'ca', icon: 'identity', label: 'CA', sub: 'issuer', x: 87, y: 50 },
  ],
  links: [['srv', 'ca']],
  steps: [
    {
      title: 'Anyone can claim to be example.com',
      text: 'Encryption alone does not tell you who is at the other end. A certificate ties a domain name to a public key, and a certificate authority (CA) vouches for it. This is how a site owner gets one.',
    },
    {
      title: 'Make a pair of keys',
      text: 'The server creates two linked keys. The private key stays on the server and is never shared. The public key will go into the certificate.',
      set: { srv: 'has keys' },
      marks: { srv: ['Keys ready', 'yes'] },
      envelope: { title: 'Two keys', fields: [['Private key', 'Secret, never leaves the server'], ['Public key', 'Can be shown to anyone']] },
    },
    {
      title: 'Send a signing request',
      text: 'The server asks the CA for a certificate, sending its public key and the name it wants. This is called a certificate signing request (CSR).',
      packets: [{ path: ['srv', 'ca'], kind: 'req', label: 'CSR' }],
      envelope: {
        title: 'Certificate signing request',
        fields: [['Name wanted', 'example.com'], ['Public key', 'Included'], ['Private key', 'Not included']],
      },
    },
    {
      title: 'The CA sets a challenge',
      text: 'Anyone can ask for a certificate for any name, so the CA asks for proof of control: publish a value it chooses, either as a file on the website or as a DNS record.',
      packets: [{ path: ['ca', 'srv'], kind: 'res', label: 'Prove it' }],
      envelope: {
        title: 'The challenge',
        fields: [['Option 1', 'A file on the website, under /.well-known/acme-challenge/'], ['Option 2', 'A TXT record in the DNS zone']],
      },
    },
    {
      title: 'The CA checks the proof',
      text: 'The CA looks for the value from its own side. Only someone who controls the domain could have put it there.',
      packets: [
        { path: ['ca', 'srv'], kind: 'req', label: 'Look' },
        { path: ['srv', 'ca'], kind: 'res', label: 'Value', at: 1.3 },
      ],
      marks: { ca: ['Control proven', 'yes'] },
      envelope: { from: 'The server', to: 'The CA', message: 'Here is the value you asked for, published on example.com.' },
    },
    {
      title: 'The CA signs the certificate',
      text: 'The CA adds its digital signature to the name, the public key and the dates. Anyone who trusts the CA can now verify this certificate.',
      packets: [{ path: ['ca', 'srv'], kind: 'res', label: 'Certificate' }],
      marks: { srv: ['Installed', 'yes'] },
      envelope: {
        title: 'The certificate',
        fields: [['Subject', 'example.com'], ['Public key', 'The server’s'], ['Valid', 'Up to 200 days'], ['Signed by', 'The CA']],
      },
    },
    {
      title: 'Certificates expire, so renewal is automatic',
      text: 'Lifetimes keep shrinking: 200 days at most since March 2026, 100 from March 2027 and 47 from March 2029. Tools that speak the ACME protocol, such as the one behind Let’s Encrypt, renew certificates automatically.',
    },
  ],
}

const check = {
  id: 'check',
  label: 'Checking a certificate',
  nodes: [
    { id: 'browser', icon: 'laptop', label: 'Browser', x: 13, y: 40 },
    { id: 'site', icon: 'server', label: 'example.com', x: 87, y: 40 },
    { id: 'store', icon: 'shield', label: 'Trust store', sub: 'trusted CAs', x: 13, y: 80 },
  ],
  links: [['browser', 'site'], ['browser', 'store']],
  steps: [
    {
      title: 'The server shows its certificate',
      text: 'It sends its own certificate and the certificate of the intermediate CA that signed it. The browser must now decide whether to believe it.',
      packets: [{ path: ['site', 'browser'], kind: 'res', label: 'Cert' }],
      envelope: {
        title: 'The chain it sends',
        fields: [['example.com', 'Signed by Intermediate CA'], ['Intermediate CA', 'Signed by Root CA'], ['Root CA', 'Already in the browser']],
      },
    },
    {
      title: 'Check 1: the name',
      text: 'The browser compares the address you typed with the names listed in the certificate.',
      marks: { browser: ['Name matches', 'yes'] },
      envelope: { title: 'The comparison', fields: [['You typed', 'example.com'], ['Certificate says', 'example.com, www.example.com']] },
    },
    {
      title: 'Check 2: the dates',
      text: 'A certificate is only valid between two dates, and the browser compares them with today’s date.',
      marks: { browser: ['Dates OK', 'yes'] },
      envelope: { title: 'The dates', fields: [['Not before', '1 March'], ['Not after', '17 September'], ['Today', '12 June']] },
    },
    {
      title: 'Check 3: follow the signatures',
      text: 'Each certificate is signed by the next one up. The last one must be a root CA that the browser or operating system already trusts.',
      packets: [
        { path: ['browser', 'store'], kind: 'req', label: 'Known root?' },
        { path: ['store', 'browser'], kind: 'res', label: 'Yes', at: 1.3 },
      ],
      marks: { browser: ['Chain trusted', 'yes'] },
      envelope: { from: 'Browser', to: 'Its trust store', message: 'Do I trust the Root CA at the top of this chain?' },
    },
    {
      title: 'Proof of the private key',
      text: 'A certificate is public, so anyone could copy it. The server therefore signs part of the handshake with its private key. Only the real owner can do that, and the browser checks it with the public key from the certificate.',
      packets: [{ path: ['site', 'browser'], kind: 'res', label: 'Signature' }],
      marks: { browser: ['Padlock', 'yes'] },
      envelope: { title: 'The signature', fields: [['Made with', 'The private key, which stays on the server'], ['Checked with', 'The public key in the certificate']] },
    },
    {
      title: 'When a check fails',
      text: 'If any check fails, the browser shows a warning instead of the page, and the connection is not used until you decide otherwise.',
      packets: [{ path: ['site', 'browser'], kind: 'res', label: 'Cert', blocked: true }],
      marks: { browser: ['Warning page', 'no'] },
      envelope: {
        title: 'Typical reasons',
        fields: [['Expired', 'The dates have passed'], ['Wrong name', 'It is for another site'], ['Unknown issuer', 'Signed by a CA nobody trusts']],
      },
    },
  ],
}

const keys = {
  id: 'keys',
  label: 'Agreeing on a key',
  nodes: [
    { id: 'browser', icon: 'laptop', label: 'Browser', x: 13, y: 40 },
    { id: 'net', icon: 'globe', label: 'Internet', x: 50, y: 40 },
    { id: 'site', icon: 'server', label: 'Server', x: 87, y: 40 },
    { id: 'spy', icon: 'intruder', label: 'Eavesdropper', x: 50, y: 80 },
  ],
  links: [['browser', 'net'], ['net', 'site'], ['net', 'spy']],
  steps: [
    {
      title: 'Two strangers, one shared secret',
      text: 'Browser and server need the same secret key, but everything they send can be seen. The trick: each side makes a private number and shares only a public value made from it. Combining the other side’s public value with your own private number gives both the same result.',
    },
    {
      title: 'Each side picks a private number',
      text: 'These numbers are never sent anywhere.',
      marks: { browser: ['My secret', 'info'], site: ['My secret', 'info'] },
      envelope: { title: 'Kept to themselves', fields: [['Browser', 'Private number a'], ['Server', 'Private number b']] },
    },
    {
      title: 'They swap public values',
      text: 'These travel in the open, so the eavesdropper sees them too. They are safe to share, because working back from them to the private numbers is practically impossible.',
      packets: [
        { path: ['browser', 'net', 'site'], kind: 'req', label: 'Public A' },
        { path: ['net', 'spy'], kind: 'data', label: 'Public A', at: 1 },
        { path: ['site', 'net', 'browser'], kind: 'res', label: 'Public B', at: 2.3 },
        { path: ['net', 'spy'], kind: 'data', label: 'Public B', at: 3.3 },
      ],
      marks: { spy: ['I see both', 'info'] },
      envelope: { title: 'Sent in the open', fields: [['From the browser', 'Public value A'], ['From the server', 'Public value B']] },
    },
    {
      title: 'Both compute the same key',
      text: 'Each side combines its own private number with the other’s public value. The two calculations give the same result. The eavesdropper has only the public values and cannot get there.',
      marks: { browser: ['Same key', 'yes'], site: ['Same key', 'yes'], spy: ['Cannot compute it', 'no'] },
      envelope: {
        title: 'The result',
        fields: [['Browser', 'Private a with public B'], ['Server', 'Private b with public A'], ['Result', 'The same shared secret']],
      },
    },
    {
      title: 'Fresh keys every time',
      text: 'Both sides discard these numbers after the session. Even if someone records today’s traffic and steals the server’s private key years later, they still cannot decrypt it. This is called forward secrecy, and TLS 1.3 is built around it.',
    },
    {
      title: 'Then the real data is encrypted',
      text: 'From here on, everything is encrypted with the shared secret, which never crossed the network.',
      packets: [
        { path: ['browser', 'net', 'site'], kind: 'data', label: 'x7#q9' },
        { path: ['net', 'spy'], kind: 'data', label: 'x7#q9', at: 1 },
      ],
      marks: { spy: ['Gibberish', 'info'] },
      envelope: {
        title: 'Protected traffic',
        fields: [['Key', 'The shared secret, never sent'], ['Cipher', 'AES-GCM or ChaCha20-Poly1305'], ['Others see', 'Scrambled bytes']],
      },
    },
  ],
}

export default {
  id: 'tls',
  name: 'TLS and certificates',
  full: 'Transport Layer Security: certificates and the chain of trust',
  icon: 'certificate',
  keywords: 'ssl certificate padlock ca x509 pki handshake encryption chain of trust',
  short: 'How your browser knows who it is talking to.',
  analogy:
    'A passport. It is issued by an authority the border guard trusts, and carries your name, a photo and an expiry date. The guard checks the name, the dates and the stamp, and then that you are the person in the photo. Here, the “photo” is proof that the server holds the private key.',
  scenes: [issue, check, keys],
  compare: {
    title: 'Certificate warnings, decoded',
    columns: ['Warning', 'Meaning', 'Common cause'],
    rows: [
      ['Expired', 'The dates have passed', 'Renewal failed or was forgotten'],
      ['Name mismatch', 'The certificate is for another name', 'Wrong address, or a misconfigured server'],
      ['Unknown issuer', 'Not signed by a trusted CA', 'A self-signed certificate, or a missing intermediate'],
      ['Revoked', 'The CA has withdrawn it', 'The private key was stolen, or a mistake in issuing'],
    ],
  },
  remember: [
    'A certificate ties a name to a public key, and a CA signs it.',
    'The browser checks the name, the dates and the chain up to a trusted root.',
    'The private key never leaves the server. Session keys are agreed on the fly.',
  ],
  warning:
    'A padlock means “encrypted, and this really is that domain”, not “safe”: scam sites get certificates too. Never install an unknown root certificate, because whoever controls it can impersonate any site to you.',
  facts: [
    ['Versions', 'TLS 1.3 is current and 1.2 is still common. SSL and TLS 1.0 and 1.1 are retired'],
    ['Used by', 'HTTPS (443), email (993, 995, 465), LDAPS (636), DNS over TLS (853) and more'],
    ['Look at one', 'Click the padlock in your browser, or run openssl s_client -connect example.com:443'],
    ['Lifetime', 'Public certificates: 200 days at most now, 100 from 2027, 47 from 2029'],
    ['Free CA', 'Let’s Encrypt, which uses the ACME protocol'],
  ],
}
