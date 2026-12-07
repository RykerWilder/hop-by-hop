import tcpUdp from './tcp-udp.js'
import dns from './dns.js'
import dhcp from './dhcp.js'
import arp from './arp.js'
import icmp from './icmp.js'
import httpHttps from './http-https.js'
import tls from './tls.js'
import smtp from './smtp.js'
import imapPop3 from './imap-pop3.js'
import ssh from './ssh.js'
import rdp from './rdp.js'
import vpn from './vpn.js'
import smb from './smb.js'
import kerberos from './kerberos.js'
import ldap from './ldap.js'
import radius from './radius.js'
import ntp from './ntp.js'
import snmp from './snmp.js'
import ipAddressing from './ip-addressing.js'
import nat from './nat.js'
import ethernetSwitching from './ethernet-switching.js'
import broadcast from './broadcast.js'
import routing from './routing.js'
import firewall from './firewall.js'
import edrXdr from './edr-xdr.js'
import siemSoar from './siem-soar.js'
import idsIps from './ids-ips.js'
import proxy from './proxy.js'

// Menu and home page follow these categories and groups, in this order.
// To add a topic: create a file next to this one and put it in the right group.
export const categories = [
  {
    id: 'protocols',
    title: 'Protocols',
    description: 'Agreed rules that devices follow to talk to each other.',
    groups: [
      { title: 'Foundations', lessons: [tcpUdp, dns, dhcp, arp, icmp] },
      { title: 'Web and email', lessons: [httpHttps, tls, smtp, imapPop3] },
      { title: 'Remote access and files', lessons: [ssh, rdp, vpn, smb] },
      { title: 'Identity and access', lessons: [kerberos, ldap, radius] },
      { title: 'Management', lessons: [ntp, snmp] },
    ],
  },
  {
    id: 'concepts',
    title: 'Network concepts',
    description: 'The ideas that protocols build on: addresses, switching and routing.',
    groups: [
      { title: 'The basics', lessons: [ipAddressing, ethernetSwitching, broadcast] },
      { title: 'Crossing networks', lessons: [routing, nat] },
    ],
  },
  {
    id: 'tools',
    title: 'Security tools',
    description: 'Devices and software that protect networks and computers.',
    groups: [
      { title: 'Filtering traffic', lessons: [firewall, idsIps, proxy] },
      { title: 'Detecting and responding', lessons: [edrXdr, siemSoar] },
    ],
  },
]

// A suggested order for beginners: each topic builds on the ones before it.
const pathIds = [
  'ip-addressing',
  'ethernet-switching',
  'broadcast',
  'arp',
  'dhcp',
  'dns',
  'tcp-udp',
  'icmp',
  'routing',
  'nat',
  'http-https',
  'tls',
  'firewall',
]

export const lessons = categories.flatMap((c) =>
  c.groups.flatMap((g) =>
    g.lessons.map((lesson) => {
      const at = pathIds.indexOf(lesson.id)
      return { ...lesson, category: c.title, categoryId: c.id, group: g.title, path: at === -1 ? undefined : at + 1 }
    }),
  ),
)

export const startPath = pathIds.map((id) => {
  const lesson = lessons.find((l) => l.id === id)
  if (!lesson) throw new Error(`startPath: unknown topic "${id}"`)
  return lesson
})
