# Hop by Hop

How networks talk. A React and Tailwind CSS app that explains networking topics, one hop at a time, with step-by-step animations.

It looks like a late-90s desktop: grey windows with raised edges and gradient title bars, a taskbar along the bottom,
and a green phosphor screen where the envelopes travel.

- **Protocols**
  - Foundations: TCP vs UDP, DNS, DHCP, ARP, ICMP
  - Web and email: HTTP vs HTTPS, TLS and certificates, SMTP, IMAP vs POP3
  - Remote access and files: SSH, RDP, VPN, SMB
  - Identity and access: Kerberos, LDAP, RADIUS
  - Management: NTP, SNMP
- **Network concepts**
  - The basics: IP and subnets, Ethernet and switches, Broadcast
  - Crossing networks: Routing, NAT/PAT/CGNAT
- **Security tools**
  - Filtering traffic: Firewall vs WAF, IDS vs IPS, Proxy vs reverse proxy
  - Detecting and responding: EDR vs XDR, SIEM vs SOAR

## Finding things

- **Search** (top of the menu, next to the Topics button on phones). Press `/` or Ctrl/Cmd+K from anywhere.
  It looks through every title, step, table, key point and quick fact. A result opens the exact step,
  table or section it found. Words must all be present (`port 443`), the start of a word is enough (`cert`),
  and `wifi` finds `Wi-Fi`.
- **Menu**: groups open and close; the one you are reading is always open.
- **Start here**: a 13-step beginner path on the home page, repeated in the header of each lesson it contains.

## The taskbar

- **Hop!** (bottom left) goes back to the home page. The **×** of the main window closes a topic and does the same.
- **Animations**: switches the movement off and on (it starts off if your system asks for reduced motion).
  With it off, the ticker on the home page stands still too.
- **Sun / moon**: light "Classic" colours or dark "Midnight" colours. They follow your system until you press it.

## Run it

You need Node 20.19 or later (or 22.12 or later).

```bash
npm install
npm run dev      # development, usually at http://localhost:5173
npm run build    # production build in dist/
```

`preview.html` is the same app already compiled, fonts included: double-click to open it, nothing to install,
no Internet needed. It does not update when you edit the sources.

## Structure

```
src/
  lessons/      one file per topic, content only; index.js defines categories, groups and the beginner path
  search.js     the search index and the matching rules
  components/   animated scene, controls, envelope, tables, pages, menu, search box, Window (title bar and frame)
  hooks/        the animation "stopwatch"
  index.css     colours (Classic and Midnight), raised and sunken edges, windows, buttons, the CRT screen
```

### The look

- Colours live in `src/index.css` as variables. `--bevel-hi`, `--bevel-lite`, `--bevel-shade` and `--bevel-dark`
  draw every raised or sunken edge, `--title-a` and `--title-b` the title bars.
- Ready-made classes: `window`, `btn98` (add `btn98-default` for the main button), `field` (sunken white box),
  `check98`, `select98` (wraps a `<select>`), `groupbox` with `groupbox-title`, `tab98`, `lcd`, `crt`.
- The animation screen (`crt`) sets its own colours, so it is a green phosphor monitor in both schemes.
- Fonts are installed with npm (`@fontsource`), so nothing is loaded from the Internet:
  Tiny5 (pixel titles), VT323 (terminal), Courier Prime (data). Body text uses Verdana or Tahoma, the screen fonts of the time.

## Add a topic

1. Copy a simple file, for example `src/lessons/smb.js`, and rename it (e.g. `ftp.js`).
2. Change `id`, texts, devices (`nodes`), cables (`links`) and steps (`steps`).
3. Import it in `src/lessons/index.js` and put it in the right category and group.
4. Add `keywords` to the file: other words people may type (`wifi`, `ping`, `ssl`).
   Optionally add its `id` to `pathIds` in `index.js` to put it on the beginner path.

Menu, home page, search and animations update on their own.

### What a step looks like

```js
{
  title: 'Step title',
  text: 'Plain explanation.',
  packets: [
    { path: ['pc', 'sw', 'srv'], kind: 'req', label: 'HELLO' },
    { path: ['srv', 'sw', 'pc'], kind: 'res', label: 'OK', at: 2.4 },
  ],
  marks: { srv: ['Got it', 'yes'] },              // speech bubbles: yes, no, info
  envelope: { from: '…', to: '…', message: '…' }, // the "opened envelope"
  set: { pc: '192.168.1.20' },                    // text under a device
  rows: [['column 1', 'column 2']],               // rows added to the table
}
```

- `path`: the devices the envelope goes through, matching the `id`s in `nodes`.
- `kind`: `req`, `res`, `bcast`, `data`. With `blocked: true` the envelope turns red on arrival.
- `at`: when it leaves, measured in "hops" (1 = the time of one cable).
- `compare` can be one table or a list of tables.
- Device `x` and `y` are percentages of the scene. To look good on phones too,
  keep `x` between 13 and 87, `y` between 18 and 82, and at most four columns.
