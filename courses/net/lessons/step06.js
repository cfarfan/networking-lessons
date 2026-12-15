// Step 6: Transport
window.LESSONS.push({
  id: 'ports-sockets',
  step: 6,
  title: 'Ports and sockets',
  summary: 'Ana\'s laptop runs a browser, a game and a mail app at once: the IP address gets packets to the laptop, the port number gets each one to the right program.',
  groups: [
    { id: 'lap', label: 'Ana\'s laptop · 192.0.2.10', x: 20, y: 20, w: 490, h: 500 },
  ],
  nodes: [
    { id: 'web', label: 'Browser', sub: 'shop.example', kind: 'app', icon: 'globe', x: 130, y: 110, w: 170 },
    { id: 'game', label: 'Game', sub: 'live match', kind: 'app', icon: 'dice', x: 130, y: 270, w: 170 },
    { id: 'mail', label: 'Mail app', sub: 'checks inbox', kind: 'app', icon: 'mail', x: 130, y: 430, w: 170 },
    { id: 'os', label: 'OS network stack', sub: 'one IP address', kind: 'service', tag: 'kernel', icon: 'chip', x: 390, y: 270, w: 190 },
    { id: 'shop', label: 'Web server', sub: '203.0.113.5', kind: 'external', tag: 'server', icon: 'server', x: 810, y: 100, w: 190 },
    { id: 'gsrv', label: 'Game server', sub: '198.51.100.7', kind: 'external', tag: 'server', icon: 'server', x: 810, y: 270, w: 190 },
    { id: 'msrv', label: 'Mail server', sub: '203.0.113.25', kind: 'external', tag: 'server', icon: 'mail', x: 810, y: 440, w: 190 },
  ],
  edges: [
    { id: 'w-o', from: 'web', to: 'os', oneway: false },
    { id: 'g-o', from: 'game', to: 'os', oneway: false },
    { id: 'm-o', from: 'mail', to: 'os', oneway: false },
    { id: 'o-s', from: 'os', to: 'shop', label: 'TCP', oneway: false },
    { id: 'o-g', from: 'os', to: 'gsrv', label: 'UDP', oneway: false },
    { id: 'o-m', from: 'os', to: 'msrv', label: 'TCP', oneway: false },
  ],
  steps: [
    {
      title: 'Three programs, one address',
      text: [
        'Ana\'s laptop has one IP address, 192.0.2.10. Right now a browser, a game and a mail app all talk to the internet at once.',
        'IP gets every packet to the laptop. But which program should get each one?',
      ],
      focus: ['os', 'shop', 'gsrv', 'msrv', 'o-s', 'o-g', 'o-m'],
      flows: [
        { edge: 'o-s', label: 'packet', reverse: true },
        { edge: 'o-g', label: 'packet', reverse: true, delay: 0.4 },
        { edge: 'o-m', label: 'packet', reverse: true, delay: 0.8 },
      ],
      states: { os: 'pulse' },
      metrics: [{ label: 'IP addresses', value: '1', tone: 'info' }, { label: 'Programs online', value: '3', tone: 'warn' }],
    },
    {
      title: 'Servers wait on well-known ports',
      text: [
        'A <b>port</b> is a 16-bit number (0–65535) that names one program on a machine. Servers listen on agreed numbers.',
        'HTTPS uses 443 and secure IMAP mail uses 993. This game\'s server simply picked 27015.',
      ],
      focus: ['shop', 'gsrv', 'msrv', 'o-s', 'o-g', 'o-m'],
      subs: { shop: '203.0.113.5 :443', gsrv: '198.51.100.7 :27015', msrv: '203.0.113.25 :993' },
      labels: { 'o-s': 'TCP :443', 'o-g': 'UDP :27015', 'o-m': 'TCP :993' },
      metrics: [{ label: 'Port size', value: '16 bits', tone: 'info' }, { label: 'HTTPS', value: ':443', tone: 'info' }],
    },
    {
      title: 'Each app gets a temporary port',
      text: [
        'When an app opens a connection, the OS hands it a free <b>ephemeral port</b> from a high range (49152–65535 by the IANA rule).',
        'The browser gets 51000, the game 51001, the mail app 51002. Every packet Ana sends carries that number as its source port.',
      ],
      focus: ['web', 'game', 'mail', 'os', 'w-o', 'g-o', 'm-o'],
      flows: [
        { edge: 'w-o', label: ':51000' },
        { edge: 'g-o', label: ':51001', delay: 0.4 },
        { edge: 'm-o', label: ':51002', delay: 0.8 },
      ],
      subs: { web: 'port 51000', game: 'port 51001', mail: 'port 51002' },
    },
    {
      title: 'The port picks the program',
      text: [
        'A reply from the mail server arrives addressed to 192.0.2.10, port 51002. The OS reads the port and hands the data to the mail app only.',
        'Sorting incoming packets to programs by port is called <b>demultiplexing</b>.',
      ],
      focus: ['os', 'mail', 'msrv', 'o-m', 'm-o'],
      flows: [
        { edge: 'o-m', label: 'to :51002', reverse: true, tone: 'info' },
        { edge: 'm-o', label: 'new mail', reverse: true, tone: 'good', delay: 1.2 },
      ],
      states: { mail: 'good' },
      callout: { node: 'os', text: 'dst port 51002 → Mail app', below: true },
      takeaway: 'IP finds the machine; the port finds the program.',
    },
    {
      title: 'A socket and its 5-tuple',
      text: [
        'The program\'s end of a conversation is a <b>socket</b>. The OS tells sockets apart by five values: source IP, source port, destination IP, destination port and protocol.',
        'Open a second browser tab to the same shop and only the source port differs (51003), which is enough.',
      ],
      focus: ['web', 'os', 'shop', 'w-o', 'o-s'],
      flows: [
        { edge: 'w-o', label: 'tab 1' },
        { edge: 'w-o', label: 'tab 2', tone: 'info', delay: 0.6 },
        { edge: 'o-s', label: ':51000', delay: 1.4 },
        { edge: 'o-s', label: ':51003', tone: 'info', delay: 2.0 },
      ],
      subs: { web: 'ports 51000, 51003' },
      callout: { node: 'shop', text: 'TCP 192.0.2.10:51003 → 203.0.113.5:443', below: true },
      states: { web: 'good', os: 'good', shop: 'good' },
      metrics: [{ label: 'Values per connection', value: '5', tone: 'good' }],
      takeaway: 'Change any one of the five values and it is a different connection.',
    },
  ],
  quiz: [
    {
      q: 'Ben\'s laptop runs two video calls to the same server, both over UDP to port 3478. How does his OS keep the two calls apart?',
      options: ['By the destination port', 'By the source port each call was given', 'By the server\'s IP address', 'It can\'t: only one call per server works'],
      answer: 1,
      why: 'Destination IP, destination port and protocol are the same, so the source port is what makes the two 5-tuples different.',
    },
    {
      q: 'A packet reaches 192.0.2.10 with destination port 993. What decides which program reads it?',
      options: ['The router before the laptop', 'The IP address', 'The OS, which looks up the socket bound to port 993 (and the rest of the 5-tuple)'],
      answer: 2,
      why: 'Routers only use the IP address. Once the packet is on the machine, the OS matches the port (and the other tuple values) to a socket.',
    },
  ],
  readMore: [
    { title: 'UDP', url: 'https://book.systemsapproach.org/e2e/udp.html' },
    { title: 'TCP', url: 'https://book.systemsapproach.org/e2e/tcp.html' },
  ],
});
