// Step 14: Network Security
window.LESSONS.push({
  id: 'stateful-firewall',
  step: 14,
  title: 'Firewalls that track connections',
  summary: 'A home router lets in replies to connections Ana started, drops a stranger\'s scan of port 22, and opens SSH only to one trusted address.',
  groups: [
    { id: 'home', label: 'Home network', x: 15, y: 175, w: 205, h: 350 },
  ],
  nodes: [
    { id: 'laptop', label: 'Ana\'s laptop', sub: '192.168.1.20', kind: 'user', icon: 'laptop', x: 117, y: 270, w: 170 },
    { id: 'nas', label: 'Home NAS', sub: 'SSH on port 22', kind: 'data', icon: 'database', x: 117, y: 445, w: 170, appear: 4 },
    { id: 'fw', label: 'Home router', sub: 'out: allow · in: deny', kind: 'infra', icon: 'shield', tag: 'firewall', x: 480, y: 250, w: 220 },
    { id: 'table', label: 'Connection table', sub: '(empty)', kind: 'data', icon: 'table', x: 480, y: 465, w: 260, appear: 1 },
    { id: 'shop', label: 'shop.example', sub: '203.0.113.80:443', kind: 'external', icon: 'globe', x: 830, y: 100, w: 200 },
    { id: 'office', label: 'Ana at work', sub: '192.0.2.10', kind: 'user', icon: 'building', x: 830, y: 280, w: 200, appear: 4 },
    { id: 'mallory', label: 'Mallory', sub: '198.51.100.66', kind: 'user', tag: 'attacker', icon: 'mask', x: 830, y: 460, w: 200, appear: 3 },
  ],
  edges: [
    { id: 'l-f', from: 'laptop', to: 'fw', label: 'out' },
    { id: 'f-s', from: 'fw', to: 'shop', label: 'TCP :443' },
    { id: 'f-t', from: 'fw', to: 'table', label: 'record', dashed: true, appear: 1 },
    { id: 'm-f', from: 'mallory', to: 'fw', label: 'SYN :22', appear: 3 },
    { id: 'o-f', from: 'office', to: 'fw', label: 'SSH :22', appear: 4 },
    { id: 'f-n', from: 'fw', to: 'nas', label: 'allowed', appear: 4 },
  ],
  steps: [
    {
      title: 'Start from "deny"',
      text: [
        'Ana\'s home router is also a firewall. Its policy fits in one line: anything from inside may go out, nothing from outside may come in.',
        'That second half is <b>default deny</b>: a packet is dropped unless some rule allows it.',
      ],
      focus: ['laptop', 'fw', 'l-f', 'home'],
      flows: [{ edge: 'l-f', label: 'SYN' }],
      metrics: [{ label: 'Outbound', value: 'allow', tone: 'good' }, { label: 'Inbound', value: 'deny', tone: 'bad' }],
    },
    {
      title: 'Going out writes down the connection',
      text: [
        'Ana opens shop.example. As her SYN leaves, the firewall records the connection in its <b>connection table</b>: her address and port, the site\'s address and port, the protocol, the state.',
      ],
      focus: ['laptop', 'fw', 'shop', 'table', 'l-f', 'f-s', 'f-t'],
      flows: [{ edge: 'l-f', label: 'SYN' }, { edge: 'f-s', label: 'SYN', delay: 0.6 }, { edge: 'f-t', label: 'new entry', tone: 'info', delay: 0.6 }],
      subs: { table: '.20:51515 ↔ 203.0.113.80:443 TCP' },
    },
    {
      title: 'Replies match an entry, so they get in',
      text: [
        'The site\'s SYN-ACK and every packet after it arrive from outside. Inbound is denied by default, but these match the entry exactly, so they pass.',
        'That is what makes the firewall <b>stateful</b>: it decides using what it remembers, not only the packet in front of it.',
      ],
      focus: ['laptop', 'fw', 'shop', 'table', 'l-f', 'f-s', 'f-t'],
      flows: [{ edge: 'f-s', label: 'SYN-ACK', tone: 'good', reverse: true }, { edge: 'f-t', label: 'match', tone: 'good', reverse: true, delay: 0.6 }, { edge: 'l-f', label: 'SYN-ACK', tone: 'good', reverse: true, delay: 1.1 }],
      states: { laptop: 'good', table: 'good' },
      subs: { table: '.20:51515 ↔ 203.0.113.80:443 ESTABLISHED' },
    },
    {
      title: 'A scan finds nothing',
      text: [
        'Mallory scans the internet for SSH and sends a SYN to Ana\'s public address on port 22. No entry matches: nobody inside started this.',
        'No rule allows it either, so the firewall <b>drops</b> it without a reply. To Mallory, the address looks empty.',
      ],
      focus: ['mallory', 'fw', 'table', 'm-f', 'f-t'],
      flows: [{ edge: 'm-f', label: 'SYN :22', tone: 'bad' }, { edge: 'f-t', label: 'no match', tone: 'bad', delay: 0.7 }],
      states: { mallory: 'bad', fw: 'good' },
      callout: { node: 'mallory', text: '→ :22 · no entry, no rule: dropped', below: false },
      metrics: [{ label: 'Scan result', value: 'no answer', tone: 'good' }],
    },
    {
      title: 'Open one door, for one address',
      text: [
        'Ana wants SSH to her NAS from work. She adds a <b>rule</b> by port and address: allow TCP 22 from 192.0.2.10 only, forwarded to the NAS.',
        'Her office gets through. Mallory, from any other address, is still dropped.',
      ],
      focus: ['office', 'fw', 'nas', 'mallory', 'o-f', 'f-n', 'm-f'],
      flows: [{ edge: 'o-f', label: 'SSH', tone: 'good' }, { edge: 'f-n', label: 'SSH', tone: 'good', delay: 0.7 }, { edge: 'm-f', label: 'SYN :22', tone: 'bad', delay: 0.3 }],
      subs: { fw: 'allow tcp/22 from 192.0.2.10' },
      states: { nas: 'good', office: 'good', mallory: 'bad' },
      takeaway: 'A stateful firewall lets in replies to what you started, plus only what a rule names. Everything else is dropped.',
    },
  ],
  quiz: [
    {
      q: 'Ben\'s laptop behind a stateful firewall streams music over UDP. Why do the music packets get in, even though inbound is denied?',
      options: ['UDP is never filtered', 'The firewall recorded his outgoing UDP flow and lets in packets that match it', 'The music server is on an allow list by default', 'The firewall only filters TCP port 22'],
      answer: 1,
      why: 'Stateful firewalls track UDP flows too: an outgoing packet creates an entry, and replies from that address and port match it until it times out.',
    },
    {
      q: 'A rule allows TCP 443 from anywhere to a web server, and default deny covers the rest. Which inbound packet is dropped?',
      options: ['A SYN to port 443 from 198.51.100.5', 'A SYN to port 3306 (MySQL) from 198.51.100.5', 'A reply to a connection the web server started', 'A SYN to port 443 from 203.0.113.9'],
      answer: 1,
      why: 'Port 3306 matches no rule and no existing connection, so default deny drops it.',
    },
  ],
  readMore: [
    { title: 'Systems: firewalls and more', url: 'https://book.systemsapproach.org/security/systems.html' },
  ],
});
