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
    { id: 'shop', label: 'shop.example', sub: '203.0.113.10:443', kind: 'external', icon: 'globe', x: 830, y: 100, w: 200 },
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
      subs: { table: '.20:51515 ↔ 203.0.113.10:443 TCP' },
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
      subs: { table: '.20:51515 ↔ 203.0.113.10:443 ESTABLISHED' },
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

window.LESSONS.push({
  id: 'dos-floods',
  step: 14,
  title: 'Denial-of-service floods',
  summary: 'A game server is knocked over twice: a SYN flood fills its half-open connection table until SYN cookies fix it, then a DNS amplification attack fills its link until upstream scrubbing absorbs it.',
  nodes: [
    { id: 'players', label: 'Players', sub: '5,000 online', kind: 'user', icon: 'users', x: 115, y: 110, w: 190 },
    { id: 'bots', label: 'Botnet', sub: '20,000 hosts', kind: 'user', tag: 'attacker', icon: 'mask', x: 115, y: 330, w: 210 },
    { id: 'server', label: 'Game server', sub: '203.0.113.40', kind: 'service', icon: 'server', x: 815, y: 220, w: 240 },
    { id: 'table', label: 'Half-open table', sub: '12 / 1,024 slots', kind: 'data', icon: 'table', x: 815, y: 440, w: 220, hide: 3 },
    { id: 'dns', label: 'Open DNS resolvers', sub: 'answer anyone', kind: 'external', icon: 'globe', x: 470, y: 455, w: 220, appear: 3 },
    { id: 'scrub', label: 'Scrubbing network', sub: 'anycast, many sites', kind: 'infra', icon: 'filter', x: 470, y: 220, w: 220, appear: 4 },
  ],
  edges: [
    { id: 'p-s', from: 'players', to: 'server', label: 'play', hide: 4 },
    { id: 'b-s', from: 'bots', to: 'server', label: 'SYN flood', hide: 3 },
    { id: 's-t', from: 'server', to: 'table', label: 'half-open', dashed: true, hide: 3 },
    { id: 'b-d', from: 'bots', to: 'dns', label: 'tiny queries', appear: 3 },
    { id: 'd-s', from: 'dns', to: 'server', label: 'huge answers', appear: 3, hide: 4 },
    { id: 'd-x', from: 'dns', to: 'scrub', label: 'huge answers', appear: 4 },
    { id: 'p-x', from: 'players', to: 'scrub', label: 'play', appear: 4 },
    { id: 'x-s', from: 'scrub', to: 'server', label: 'clean only', appear: 4 },
  ],
  steps: [
    {
      title: 'A normal evening',
      text: [
        'A game server hosts 5,000 players. Each one logs in over TCP, so every new connection begins with the usual SYN, SYN-ACK, ACK.',
        'Between the SYN-ACK and the final ACK, the server keeps a note about the <b>half-open</b> connection. It has room for 1,024 of them.',
      ],
      focus: ['players', 'server', 'table', 'p-s', 's-t'],
      flows: [{ edge: 'p-s', label: 'SYN', tone: 'good' }, { edge: 's-t', label: 'note', tone: 'info', delay: 0.7 }],
      metrics: [{ label: 'Players', value: '5,000', tone: 'good' }, { label: 'Half-open', value: '12 / 1,024', tone: 'good' }, { label: 'Link', value: '10 Gbit/s', tone: 'info' }],
    },
    {
      title: 'SYN flood: fill the table with ghosts',
      text: [
        'Mallory\'s botnet sends 100,000 SYNs a second from fake addresses. The server answers each and waits for an ACK that never comes.',
        'Within a fraction of a second all 1,024 slots are full. Real players\' SYNs find no room and are dropped. That is a <b>SYN flood</b>.',
      ],
      focus: ['bots', 'server', 'table', 'players', 'b-s', 's-t', 'p-s'],
      flows: [
        { edge: 'b-s', label: 'SYN (spoofed)', tone: 'bad', count: 3 },
        { edge: 's-t', label: 'full', tone: 'bad', delay: 0.6 },
        { edge: 'p-s', label: 'SYN', tone: 'bad', delay: 1.0 },
      ],
      states: { table: 'bad', bots: 'bad', players: 'warn' },
      subs: { table: '1,024 / 1,024 slots' },
      metrics: [{ label: 'Flood', value: '100,000 SYN/s', tone: 'bad' }, { label: 'Half-open', value: '1,024 / 1,024', tone: 'bad' }],
    },
    {
      title: 'SYN cookies: remember nothing',
      text: [
        'With <b>SYN cookies</b> the server keeps no note at all. It packs the connection\'s details, signed with a secret, into the sequence number of its SYN-ACK.',
        'A real player\'s ACK brings that number back, so the server can rebuild the connection then. Fake SYNs cost it nothing to remember.',
      ],
      focus: ['bots', 'server', 'players', 'table', 'b-s', 'p-s'],
      flows: [
        { edge: 'b-s', label: 'SYN (spoofed)', tone: 'bad', count: 2 },
        { edge: 'p-s', label: 'ACK + cookie', tone: 'good', delay: 0.8 },
      ],
      states: { server: 'good', players: 'good', table: 'good' },
      subs: { table: '0 stored · state in the cookie' },
      metrics: [{ label: 'Half-open stored', value: '0', tone: 'good' }, { label: 'Players', value: 'logging in', tone: 'good' }],
    },
    {
      title: 'Amplification: borrow someone else\'s bandwidth',
      text: [
        'Next Mallory sends small DNS queries, about 60 bytes, to open resolvers, with the source address forged as the game server\'s.',
        'Each resolver sends a 3,000-byte answer to the server: roughly 50× more. That is <b>amplification</b>. Abused memcached servers have reached tens of thousands ×.',
      ],
      focus: ['bots', 'dns', 'server', 'b-d', 'd-s'],
      flows: [
        { edge: 'b-d', label: '60 B, from .40', tone: 'warn' },
        { edge: 'd-s', label: '3 KB', tone: 'bad', delay: 0.7, count: 3 },
      ],
      states: { server: 'bad', dns: 'warn' },
      subs: { server: 'link 100% full' },
      metrics: [{ label: 'Mallory sends', value: '1 Gbit/s', tone: 'warn' }, { label: 'Arrives', value: '~50 Gbit/s', tone: 'bad' }],
    },
    {
      title: 'Absorb it upstream',
      text: [
        'The link is full before the server sees a single packet, so the defense must sit upstream. A <b>scrubbing network</b> announces the server\'s address by anycast from many sites.',
        'Each site takes a slice of the flood, drops DNS answers nobody asked for, and forwards only clean game traffic.',
      ],
      focus: ['players', 'scrub', 'server', 'dns', 'p-x', 'x-s', 'd-x'],
      flows: [
        { edge: 'd-x', label: '3 KB', tone: 'bad', count: 2 },
        { edge: 'p-x', label: 'play', tone: 'good', delay: 0.4 },
        { edge: 'x-s', label: 'clean', tone: 'good', delay: 1.0 },
      ],
      states: { scrub: 'good', server: 'good', players: 'good' },
      subs: { server: 'link 3% used' },
      metrics: [{ label: 'Absorbed', value: '50 Gbit/s', tone: 'good' }, { label: 'Reaches server', value: '0.3 Gbit/s', tone: 'good' }],
      takeaway: 'Floods exhaust a table or a link. Keep no state for strangers (SYN cookies) and absorb volume upstream.',
    },
  ],
  quiz: [
    {
      q: 'Why do amplification attacks need to spoof the source address?',
      options: ['To hide the botnet from antivirus', 'So the big replies go to the victim instead of back to the attacker', 'Because DNS rejects real addresses', 'To make the packets smaller'],
      answer: 1,
      why: 'UDP has no handshake, so a resolver answers whatever source address the query claims. Forging the victim\'s address sends the amplified answers there.',
    },
    {
      q: 'A server under SYN flood has plenty of CPU and bandwidth left, but new users can\'t connect. What is full?',
      options: ['The disk', 'The table of half-open connections', 'The DNS cache', 'The TLS session cache'],
      answer: 1,
      why: 'Each spoofed SYN reserves a slot while the server waits for an ACK that never comes. SYN cookies avoid storing those slots at all.',
    },
  ],
  readMore: [
    { title: 'RFC 4987: SYN flooding attacks', url: 'https://www.rfc-editor.org/rfc/rfc4987' },
  ],
});
