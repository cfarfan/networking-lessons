// Step 3: IP
window.LESSONS.push({
  id: 'ip-subnets',
  step: 3,
  title: 'Addresses and subnets',
  summary: 'Ana\'s laptop at 192.168.1.20/24 splits each address into a network part and a host part, and uses it to decide: deliver directly, or hand the packet to the router.',
  groups: [
    { id: 'home', label: 'Home network 192.168.1.0/24', x: 25, y: 210, w: 620, h: 310, appear: 2 },
  ],
  nodes: [
    { id: 'o1', label: '192', sub: '8 bits', kind: 'cell', x: 300, y: 95, w: 90 },
    { id: 'o2', label: '168', sub: '8 bits', kind: 'cell', x: 410, y: 95, w: 90 },
    { id: 'o3', label: '1', sub: '8 bits', kind: 'cell', x: 520, y: 95, w: 90 },
    { id: 'o4', label: '20', sub: '8 bits', kind: 'cell', x: 630, y: 95, w: 90 },
    { id: 'mask', label: '/24 = mask 255.255.255.0', sub: 'first 24 bits: network', kind: 'note', x: 840, y: 95, w: 190, appear: 1 },
    { id: 'ana', label: 'Ana', sub: '192.168.1.20', kind: 'user', icon: 'laptop', x: 140, y: 300, w: 170 },
    { id: 'tv', label: 'Smart TV', sub: '192.168.1.30', kind: 'infra', icon: 'eye', x: 140, y: 450, w: 170 },
    { id: 'rtr', label: 'Home router', sub: '192.168.1.1 · gateway', kind: 'infra', icon: 'route', x: 500, y: 370, w: 200 },
    { id: 'srv', label: 'shop.example', sub: '203.0.113.10', kind: 'service', icon: 'server', x: 830, y: 370, w: 180 },
  ],
  edges: [
    { id: 'a-t', from: 'ana', to: 'tv', label: 'direct', appear: 3 },
    { id: 'a-r', from: 'ana', to: 'rtr', label: 'to gateway', appear: 4 },
    { id: 'r-s', from: 'rtr', to: 'srv', label: 'internet', appear: 4 },
  ],
  steps: [
    {
      title: 'An IPv4 address is 32 bits',
      text: [
        'Ana\'s laptop has the address <code>192.168.1.20</code>. It is one 32-bit number, written as four 8-bit pieces (0–255) with dots.',
        'That gives about 4.3 billion possible <b>IPv4 addresses</b>.',
      ],
      focus: ['o1', 'o2', 'o3', 'o4', 'ana'],
      states: { o1: 'pulse', o2: 'pulse', o3: 'pulse', o4: 'pulse' },
      metrics: [{ label: 'Bits', value: '32', tone: 'info' }, { label: 'Addresses', value: '≈ 4.3 billion', tone: 'info' }],
    },
    {
      title: '/24: the network part and the host part',
      text: [
        'The address comes with a <b>prefix length</b>: <code>/24</code>. The first 24 bits (<code>192.168.1</code>) name the network; the last 8 bits (<code>20</code>) name the device on it.',
        'The same split is sometimes written as a mask, 255.255.255.0.',
      ],
      focus: ['o1', 'o2', 'o3', 'o4', 'mask'],
      states: { o1: 'good', o2: 'good', o3: 'good', o4: 'warn' },
      subs: { o1: 'network', o2: 'network', o3: 'network', o4: 'host' },
    },
    {
      title: 'One /24 = 256 addresses',
      text: [
        'With 8 host bits there are 2⁸ = 256 addresses, <code>.0</code> to <code>.255</code>. That block is a <b>subnet</b>.',
        '<code>.0</code> names the network itself and <code>.255</code> is the subnet\'s broadcast, so 254 are left for devices.',
      ],
      focus: ['home', 'ana', 'tv', 'rtr', 'o4'],
      subs: { o4: '.0 – .255' },
      metrics: [{ label: 'Addresses', value: '256', tone: 'info' }, { label: 'Usable hosts', value: '254', tone: 'good' }],
    },
    {
      title: 'Same subnet: deliver directly',
      text: [
        'Ana casts a video to the TV at <code>192.168.1.30</code>. Her laptop compares the first 24 bits: <code>192.168.1</code> = <code>192.168.1</code>.',
        'Same subnet, so it is a <b>neighbor</b>: the packet goes straight over the local link, no router involved.',
      ],
      focus: ['ana', 'tv', 'a-t', 'o1', 'o2', 'o3'],
      flows: [{ edge: 'a-t', label: 'to .30', tone: 'good' }],
      states: { tv: 'good', o1: 'good', o2: 'good', o3: 'good' },
      subs: { o1: 'vs 192', o2: 'vs 168', o3: 'vs 1', o4: 'vs 30' },
      callout: { node: 'tv', text: '192.168.1 = 192.168.1 → local', below: false },
    },
    {
      title: 'Other subnet: send it to the gateway',
      text: [
        'Now Ana opens shop.example at <code>203.0.113.10</code>. The first 24 bits differ, so it is not on her link.',
        'Her laptop hands the packet to its <b>default gateway</b>, the router at <code>192.168.1.1</code>, which forwards it toward the internet.',
      ],
      focus: ['ana', 'rtr', 'srv', 'a-r', 'r-s', 'o1', 'o2', 'o3'],
      flows: [
        { edge: 'a-r', label: 'to 203.0.113.10', tone: 'warn' },
        { edge: 'r-s', tone: 'good', delay: 1.2 },
      ],
      states: { o1: 'bad', o2: 'bad', o3: 'bad', srv: 'good' },
      subs: { o1: 'vs 203', o2: 'vs 0', o3: 'vs 113', o4: 'vs 10' },
      callout: { node: 'rtr', text: '203.0.113 ≠ 192.168.1 → gateway', below: false },
      takeaway: 'Compare the network bits: same subnet → send directly; different → send to the default gateway.',
    },
  ],
  quiz: [
    {
      q: 'A laptop is 10.20.30.40/24. Which address is on the same subnet?',
      options: ['10.20.31.40', '10.20.30.200', '10.21.30.40', '10.20.40.30'],
      answer: 1,
      why: 'With /24 the first three numbers must match: 10.20.30.x. Only 10.20.30.200 does.',
    },
    {
      q: 'How many devices can get an address in a /24 subnet?',
      options: ['256', '255', '254', '24'],
      answer: 2,
      why: '8 host bits give 256 addresses, minus the network address (.0) and the broadcast (.255): 254.',
    },
  ],
  readMore: [
    { title: 'Internet (IP)', url: 'https://book.systemsapproach.org/internetworking/basic-ip.html' },
  ],
});

window.LESSONS.push({
  id: 'arp',
  step: 3,
  title: 'ARP: from an IP address to a MAC address',
  summary: 'Ana\'s laptop knows the router\'s IP address but needs its MAC address; ARP asks the whole link, caches the answer, and can be fooled by Mallory.',
  nodes: [
    { id: 'ana', label: 'Ana', sub: '192.168.1.20', kind: 'user', icon: 'laptop', x: 130, y: 130, w: 170 },
    { id: 'sw', label: 'Home switch', sub: 'one link', kind: 'infra', icon: 'network', x: 480, y: 280, w: 170 },
    { id: 'rtr', label: 'Router', sub: '192.168.1.1 · 58:ef:68:00:00:01', kind: 'infra', icon: 'route', x: 820, y: 130, w: 210 },
    { id: 'mal', label: 'Mallory', sub: '192.168.1.66 · 02:66:66:66:66:66', kind: 'user', tag: 'attacker', icon: 'mask', x: 820, y: 430, w: 210 },
    { id: 'cache', label: 'Ana\'s ARP cache', sub: '(empty)', kind: 'data', icon: 'table', x: 150, y: 430, w: 230 },
  ],
  edges: [
    { id: 'a-s', from: 'ana', to: 'sw', both: true },
    { id: 's-r', from: 'sw', to: 'rtr', both: true },
    { id: 's-m', from: 'sw', to: 'mal', both: true },
    { id: 'a-c', from: 'ana', to: 'cache', dashed: true, oneway: false },
  ],
  steps: [
    {
      title: 'An IP address, but no MAC',
      text: [
        'Ana\'s laptop wants to send a packet to the internet, so it goes to the gateway <code>192.168.1.1</code>.',
        'But on the link, frames are addressed by MAC. The laptop needs the router\'s MAC address, and its cache is empty.',
      ],
      focus: ['ana', 'cache', 'rtr', 'a-c'],
      states: { cache: 'warn' },
      callout: { node: 'ana', text: 'next hop 192.168.1.1, MAC = ?', below: true },
    },
    {
      title: '"Who has 192.168.1.1?"',
      text: [
        'The laptop broadcasts an <b>ARP request</b> to <code>ff:ff:ff:ff:ff:ff</code>: "Who has 192.168.1.1? Tell 192.168.1.20."',
        'Every device on the link receives it, Mallory included.',
      ],
      focus: ['ana', 'sw', 'rtr', 'mal', 'a-s', 's-r', 's-m'],
      flows: [
        { edge: 'a-s', label: 'who has .1?', tone: 'warn' },
        { edge: 's-r', tone: 'warn', delay: 1.0 },
        { edge: 's-m', tone: 'warn', delay: 1.0 },
      ],
    },
    {
      title: 'The owner answers',
      text: [
        'Only the router owns <code>192.168.1.1</code>, so only it replies, straight to Ana: an <b>ARP reply</b> saying "192.168.1.1 is at 58:ef:68:00:00:01".',
        'Mallory ignores the request.',
      ],
      focus: ['ana', 'sw', 'rtr', 'a-s', 's-r'],
      flows: [
        { edge: 's-r', label: '.1 is at 58:ef…', tone: 'good', reverse: true },
        { edge: 'a-s', tone: 'good', reverse: true, delay: 1.0 },
      ],
      states: { rtr: 'good' },
    },
    {
      title: 'Cache it, then send',
      text: [
        'The laptop stores the pair in its <b>ARP cache</b>, typically for a few minutes, so it does not ask before every packet.',
        'Now each packet for the internet goes in a frame addressed to the router\'s MAC.',
      ],
      focus: ['ana', 'cache', 'sw', 'rtr', 'a-c', 'a-s', 's-r'],
      flows: [
        { edge: 'a-c', label: 'store', tone: 'good' },
        { edge: 'a-s', label: 'frame to 58:ef…', delay: 0.8 },
        { edge: 's-r', delay: 1.8 },
      ],
      states: { cache: 'good' },
      subs: { cache: '192.168.1.1 → 58:ef:68:00:00:01' },
      takeaway: 'ARP: broadcast the question, cache the unicast answer.',
    },
    {
      title: 'ARP believes anyone',
      text: [
        'ARP has no proof of who is speaking. Mallory sends Ana an unrequested reply: "192.168.1.1 is at 02:66:66:66:66:66", and repeats it every few seconds.',
        'Ana\'s laptop overwrites its cache. This is <b>ARP spoofing</b>.',
      ],
      focus: ['mal', 'sw', 'ana', 'cache', 's-m', 'a-s', 'a-c'],
      flows: [
        { edge: 's-m', label: '.1 is at 02:66…', tone: 'bad', reverse: true },
        { edge: 'a-s', tone: 'bad', reverse: true, delay: 1.0 },
        { edge: 'a-c', label: 'overwrite', tone: 'bad', delay: 1.8 },
      ],
      states: { cache: 'bad', mal: 'warn' },
      subs: { cache: '192.168.1.1 → 02:66:66:66:66:66' },
    },
    {
      title: 'Mallory in the middle',
      text: [
        'Ana\'s frames now go to Mallory, who reads them and passes them on to the real router, so nothing looks broken: a <b>man-in-the-middle</b>.',
        'Defenses: switches that check ARP replies against DHCP records, and encryption (HTTPS, VPN) so what she sees is unreadable.',
      ],
      focus: ['ana', 'sw', 'mal', 'rtr', 'a-s', 's-m', 's-r'],
      flows: [
        { edge: 'a-s', label: 'to 02:66…', tone: 'bad' },
        { edge: 's-m', tone: 'bad', delay: 1.0 },
        { edge: 's-r', label: 'relayed', tone: 'warn', delay: 2.0 },
      ],
      states: { mal: 'bad', cache: 'bad' },
      metrics: [{ label: 'Ana notices', value: 'nothing', tone: 'bad' }],
      takeaway: 'ARP trusts every answer on the link, so anyone on it can redirect your traffic.',
    },
  ],
  quiz: [
    {
      q: 'Ana\'s laptop sends a packet to 8.8.8.8. Whose MAC address does it ARP for?',
      options: ['8.8.8.8\'s', 'The default gateway\'s', 'The DNS server\'s', 'Its own'],
      answer: 1,
      why: '8.8.8.8 is not on her subnet, so the frame goes to the next hop, the gateway. ARP only resolves addresses on the local link.',
    },
    {
      q: 'Why can Mallory poison Ana\'s ARP cache?',
      options: ['ARP replies are encrypted with a weak key', 'ARP has no authentication: hosts accept replies from anyone on the link', 'Mallory controls the DNS server', 'The router forwards ARP to the internet'],
      answer: 1,
      why: 'ARP was designed for trusted links. Any device can claim any IP address, and most hosts update their cache when told.',
    },
  ],
  readMore: [
    { title: 'Internet (IP)', url: 'https://book.systemsapproach.org/internetworking/basic-ip.html' },
  ],
});
