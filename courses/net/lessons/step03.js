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
