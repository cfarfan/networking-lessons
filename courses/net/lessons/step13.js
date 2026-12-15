// Step 13: Tunnels and Proxies
window.LESSONS.push({
  id: 'vpn-tunnel',
  step: 13,
  title: 'VPN tunnels: a packet inside a packet',
  summary: 'Ana reaches the office wiki from a café: her laptop wraps each packet, encrypted, inside a UDP packet to the office VPN server, which unwraps it on the inside.',
  groups: [
    { id: 'office', label: 'Office network 10.0.0.0/16', x: 560, y: 205, w: 250, h: 325 },
  ],
  nodes: [
    { id: 'ana', label: 'Ana\'s laptop', sub: 'tunnel IP 10.0.200.5', kind: 'user', icon: 'laptop', x: 125, y: 290, w: 200 },
    { id: 'cafe', label: 'Café Wi-Fi', sub: 'and the internet', kind: 'external', icon: 'globe', x: 390, y: 105, w: 190 },
    { id: 'vpn', label: 'VPN server', sub: '203.0.113.10', kind: 'infra', icon: 'lock', x: 685, y: 300, w: 200 },
    { id: 'wiki', label: 'Office wiki', sub: '10.0.3.20', kind: 'service', icon: 'book', x: 685, y: 462, w: 190 },
    { id: 'video', label: 'video.example', sub: 'public site', kind: 'external', icon: 'globe', x: 855, y: 95, w: 170, appear: 4 },
  ],
  edges: [
    { id: 'a-c', from: 'ana', to: 'cafe', label: 'to 10.0.3.20' },
    { id: 'c-v', from: 'cafe', to: 'vpn', appear: 1 },
    { id: 'v-w', from: 'vpn', to: 'wiki', label: 'inner packet', appear: 3 },
    { id: 'v-y', from: 'vpn', to: 'video', appear: 4 },
  ],
  steps: [
    {
      title: 'A private address from a public café',
      text: [
        'Ana works from a café and needs the office wiki at 10.0.3.20. That is a <b>private address</b>: it only means something inside the office network.',
        'Sent as is, the packet goes nowhere: no router on the internet carries traffic for 10.x addresses.',
      ],
      focus: ['ana', 'cafe', 'a-c', 'office'],
      flows: [{ edge: 'a-c', label: '→ 10.0.3.20', tone: 'bad' }],
      states: { cafe: 'bad' },
      callout: { node: 'ana', text: 'café: no route to 10.0.0.0/16, dropped', below: true },
    },
    {
      title: 'Wrap it: encrypt, then put it in a UDP packet',
      text: [
        'The laptop\'s VPN, WireGuard here, takes the whole packet, encrypts it, and places it as the payload of a new UDP packet to the VPN server, 203.0.113.10 port 51820.',
        'That is a <b>tunnel</b>: a packet inside a packet. The wrapping costs 60 bytes per packet over IPv4.',
      ],
      focus: ['ana', 'cafe', 'vpn', 'a-c', 'c-v'],
      flows: [{ edge: 'a-c', label: 'wrapped', tone: 'good' }, { edge: 'c-v', label: 'wrapped', tone: 'good', delay: 0.8 }],
      labels: { 'a-c': 'UDP 51820' },
      callout: { node: 'ana', text: 'outer: → 203.0.113.10 UDP · inner: encrypted', below: true },
      metrics: [{ label: 'Overhead', value: '+60 bytes', tone: 'info' }],
    },
    {
      title: 'What the café can see',
      text: [
        'The café network sees only the outer header: UDP from Ana to one server. Not the wiki\'s address, not the pages, not even that it is a wiki.',
        'It can still see <b>metadata</b>: when Ana sends, how much, and which VPN server she uses.',
      ],
      focus: ['cafe', 'a-c', 'c-v'],
      flows: [{ edge: 'a-c', label: '████', tone: 'good' }, { edge: 'c-v', label: '████', tone: 'good', delay: 0.8 }],
      states: { cafe: 'good' },
      callout: { node: 'ana', text: 'café sees: UDP → 203.0.113.10 · 1,480 bytes · ████', below: true },
    },
    {
      title: 'Unwrap inside, reply the same way back',
      text: [
        'The VPN server checks the packet came from Ana\'s key, decrypts it, and forwards the inner packet, 10.0.200.5 → 10.0.3.20, onto the office network.',
        'To the wiki, Ana looks like any office machine. Its reply is <b>encapsulated</b> again on the way out.',
      ],
      focus: ['ana', 'cafe', 'vpn', 'wiki', 'a-c', 'c-v', 'v-w', 'office'],
      flows: [
        { edge: 'v-w', label: 'GET /wiki' },
        { edge: 'v-w', label: 'page', tone: 'good', reverse: true, delay: 0.8 },
        { edge: 'c-v', label: 'wrapped', tone: 'good', reverse: true, delay: 1.5 },
        { edge: 'a-c', label: 'wrapped', tone: 'good', reverse: true, delay: 2.2 },
      ],
      states: { wiki: 'good', vpn: 'good' },
    },
    {
      title: 'Everything hairpins through the office',
      text: [
        'With a full tunnel, even Ana\'s video goes café → office → video site → office → café. That <b>hairpin</b> adds the trip to the office both ways.',
        'A split tunnel sends only 10.0.0.0/16 through the VPN and lets the rest go direct. It is faster, but the office no longer sees or filters that traffic.',
      ],
      focus: ['ana', 'cafe', 'vpn', 'video', 'a-c', 'c-v', 'v-y'],
      flows: [{ edge: 'a-c', label: 'video', tone: 'warn' }, { edge: 'c-v', label: 'video', tone: 'warn', delay: 0.7 }, { edge: 'v-y', label: 'video', tone: 'warn', delay: 1.4 }],
      states: { vpn: 'warn' },
      metrics: [{ label: 'Direct', value: '20 ms', tone: 'good' }, { label: 'Via office', value: '65 ms', tone: 'warn' }],
      takeaway: 'A VPN wraps each packet, encrypted, inside another packet to one server; outsiders see only the wrapper.',
    },
  ],
  quiz: [
    {
      q: 'Ben uses a full-tunnel VPN from a hotel. What can the hotel network still learn?',
      options: ['The websites he visits', 'The VPN server\'s address and how much data he sends', 'His passwords', 'Nothing at all'],
      answer: 1,
      why: 'The outer header must be readable to be delivered, so the VPN server\'s address, timing and sizes are visible; the inner packets are encrypted.',
    },
    {
      q: 'Why does the VPN server, not the laptop, put Ana\'s packet onto the office network?',
      options: ['Because it sits inside the office network, where 10.x addresses are reachable', 'Because UDP can only travel one hop', 'Because the café blocks TCP', 'Because the wiki only accepts encrypted packets'],
      answer: 0,
      why: 'Private 10.x addresses are only reachable from inside. The tunnel carries the packet to a machine that is inside, which unwraps and forwards it.',
    },
  ],
  readMore: [
    { title: 'WireGuard', url: 'https://www.wireguard.com/' },
  ],
});
