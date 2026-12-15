// Step 5: Joining a Network
window.LESSONS.push({
  id: 'dhcp',
  step: 5,
  title: 'DHCP gives you an address',
  summary: 'Ana\'s laptop joins café Wi-Fi with no address; four DHCP messages (Discover, Offer, Request, Ack) give it an IP address, mask, gateway and DNS server for 24 hours.',
  nodes: [
    { id: 'ana', label: 'Ana\'s laptop', sub: 'IP: none (0.0.0.0)', kind: 'user', icon: 'laptop', x: 140, y: 270, w: 200 },
    { id: 'srv', label: 'Café router', sub: 'DHCP server · 192.168.50.1', kind: 'infra', icon: 'route', x: 820, y: 270, w: 210 },
    { id: 'lease', label: 'Lease', sub: '192.168.50.23/24 · gw .1 · DNS .1 · 24 h', kind: 'data', icon: 'clock', x: 480, y: 460, w: 280, appear: 4 },
  ],
  edges: [
    { id: 'a-s', from: 'ana', to: 'srv', bend: -50 },
    { id: 's-a', from: 'srv', to: 'ana', bend: -50 },
    { id: 's-l', from: 'srv', to: 'lease', dashed: true, appear: 4 },
  ],
  steps: [
    {
      title: 'On the Wi-Fi, but no address',
      text: [
        'Ana joins the café Wi-Fi. Her laptop can send frames now, but it has no IP address, no gateway and no DNS server.',
        'It gets all of that from <b>DHCP</b> (Dynamic Host Configuration Protocol), usually run by the café router.',
      ],
      focus: ['ana', 'srv'],
      states: { ana: 'warn' },
      metrics: [{ label: 'IP address', value: 'none', tone: 'warn' }, { label: 'Gateway / DNS', value: 'unknown', tone: 'warn' }],
    },
    {
      title: '1. Discover: "Is there a DHCP server?"',
      text: [
        'The laptop doesn\'t know who to ask, so it broadcasts a <b>DHCPDISCOVER</b> from 0.0.0.0 port 68 to 255.255.255.255 port 67.',
        'It includes its MAC address, so the answer can find its way back.',
      ],
      focus: ['ana', 'srv', 'a-s'],
      flows: [{ edge: 'a-s', label: 'DISCOVER', tone: 'warn' }],
      callout: { node: 'ana', text: 'from 0.0.0.0:68 to 255.255.255.255:67', below: true },
    },
    {
      title: '2. Offer: "You can have .23"',
      text: [
        'The router picks a free address from its pool and sends a <b>DHCPOFFER</b>: 192.168.50.23, mask /24, gateway 192.168.50.1, DNS 192.168.50.1, lease 24 hours.',
      ],
      focus: ['ana', 'srv', 's-a'],
      flows: [{ edge: 's-a', label: 'OFFER .23', tone: 'info' }],
      callout: { node: 'srv', text: '.23 · /24 · gw .1 · DNS .1 · 24 h', below: true },
      metrics: [{ label: 'Pool', value: '.20 – .200', tone: 'info' }],
    },
    {
      title: '3. Request: "I\'ll take it"',
      text: [
        'The laptop answers with a <b>DHCPREQUEST</b> for 192.168.50.23, still as a broadcast.',
        'Broadcasting matters when several DHCP servers made offers: the ones not chosen hear it and put their offers back in the pool.',
      ],
      focus: ['ana', 'srv', 'a-s'],
      flows: [{ edge: 'a-s', label: 'REQUEST .23', tone: 'warn' }],
    },
    {
      title: '4. Ack: "It\'s yours for 24 hours"',
      text: [
        'The router records the <b>lease</b> and confirms with a <b>DHCPACK</b>.',
        'The laptop configures itself: address 192.168.50.23/24, default gateway .1, DNS .1. Four messages, well under a second.',
      ],
      focus: ['ana', 'srv', 'lease', 's-a', 's-l'],
      flows: [
        { edge: 's-l', label: 'record', tone: 'info' },
        { edge: 's-a', label: 'ACK', tone: 'good', delay: 0.6 },
      ],
      states: { ana: 'good', lease: 'good' },
      subs: { ana: 'IP: 192.168.50.23/24' },
      metrics: [{ label: 'IP address', value: '192.168.50.23', tone: 'good' }, { label: 'Lease', value: '24 h', tone: 'info' }],
      takeaway: 'DORA: Discover, Offer, Request, Ack.',
    },
    {
      title: 'Leases renew, or expire',
      text: [
        'An address is <b>leased</b>, not owned. After 12 hours (half the lease) the laptop asks the router directly to extend it: one Request, one Ack.',
        'If Ana leaves and never renews, the lease runs out and .23 goes back to the pool for the next customer.',
      ],
      focus: ['ana', 'srv', 'lease', 'a-s', 's-a'],
      flows: [
        { edge: 'a-s', label: 'REQUEST (renew)', tone: 'info' },
        { edge: 's-a', label: 'ACK', tone: 'good', delay: 1.2 },
      ],
      states: { lease: 'good' },
      subs: { lease: '192.168.50.23 · renewed · 24 h again' },
      metrics: [{ label: 'Renew at', value: '12 h (50 %)', tone: 'info' }],
      takeaway: 'DHCP hands out address, mask, gateway and DNS, on a timer.',
    },
  ],
  quiz: [
    {
      q: 'Why is the first DHCP message a broadcast?',
      options: ['To save battery', 'The laptop has no address yet and doesn\'t know the server\'s address', 'Broadcasts are encrypted', 'Routers only answer broadcasts'],
      answer: 1,
      why: 'With no IP configuration, the only way to reach an unknown server on the link is to send to everyone.',
    },
    {
      q: 'Which of these does DHCP usually NOT give a laptop?',
      options: ['Its IP address and mask', 'Its default gateway', 'Its DNS server', 'Its MAC address'],
      answer: 3,
      why: 'The MAC address is built into the network card. DHCP provides the IP-level settings: address, mask, gateway and DNS.',
    },
  ],
  readMore: [
    { title: 'RFC 2131: DHCP', url: 'https://www.rfc-editor.org/rfc/rfc2131' },
  ],
});

window.LESSONS.push({
  id: 'nat',
  step: 5,
  title: 'NAT: many devices behind one address',
  summary: 'A family\'s five devices share one public IPv4 address: the home router rewrites outgoing source addresses and ports, keeps a table to map replies back, and drops what it has no entry for.',
  nodes: [
    { id: 'ana', label: 'Ana\'s laptop', sub: '192.168.1.20', kind: 'user', icon: 'laptop', x: 130, y: 140, w: 190 },
    { id: 'fam', label: '4 more devices', sub: 'phones, TV, NAS .50', kind: 'user', icon: 'users', x: 130, y: 400, w: 190 },
    { id: 'rtr', label: 'Home router', sub: 'public 203.0.113.7', kind: 'infra', icon: 'route', x: 450, y: 270, w: 200 },
    { id: 'tbl', label: 'NAT table', sub: '(empty)', kind: 'data', icon: 'table', x: 450, y: 460, w: 300, appear: 1 },
    { id: 'shop', label: 'shop.example', sub: '203.0.113.10:443', kind: 'service', icon: 'server', x: 830, y: 140, w: 190 },
    { id: 'scan', label: 'Someone outside', sub: 'a stranger scanning', kind: 'external', icon: 'search', x: 830, y: 400, w: 190, appear: 4 },
  ],
  edges: [
    { id: 'a-r', from: 'ana', to: 'rtr', both: true },
    { id: 'f-r', from: 'fam', to: 'rtr', both: true },
    { id: 'r-s', from: 'rtr', to: 'shop', both: true },
    { id: 'x-r', from: 'scan', to: 'rtr', appear: 4 },
    { id: 'r-t', from: 'rtr', to: 'tbl', dashed: true, oneway: false, appear: 1 },
  ],
  steps: [
    {
      title: 'Five devices, one public address',
      text: [
        'A family has five devices online. Their ISP gives them one public IPv4 address, 203.0.113.7.',
        'Inside, devices use <b>private addresses</b> like 192.168.1.20. Those are reused in millions of homes, so the internet won\'t route them.',
      ],
      focus: ['ana', 'fam', 'rtr'],
      states: { rtr: 'pulse' },
      metrics: [{ label: 'Devices', value: '5', tone: 'info' }, { label: 'Public IPv4', value: '1', tone: 'warn' }],
    },
    {
      title: 'Outgoing: rewrite the source',
      text: [
        'Ana\'s laptop sends from 192.168.1.20:51000 to the shop. The router swaps the source for its own: 203.0.113.7:40001.',
        'It writes the pair down in its <b>NAT table</b>. This is network address (and port) translation.',
      ],
      focus: ['ana', 'rtr', 'shop', 'tbl', 'a-r', 'r-s', 'r-t'],
      flows: [
        { edge: 'a-r', label: 'from .20:51000' },
        { edge: 'r-t', label: 'record', tone: 'info', delay: 1.0 },
        { edge: 'r-s', label: 'from 203.0.113.7:40001', delay: 1.4 },
      ],
      subs: { tbl: '40001 ↔ 192.168.1.20:51000' },
    },
    {
      title: 'Replies are mapped back',
      text: [
        'The shop answers to 203.0.113.7:40001; it never sees Ana\'s private address. The router looks up port 40001 in the table.',
        'It rewrites the destination back to 192.168.1.20:51000 and passes it in. To both sides, it just <b>works</b>.',
      ],
      focus: ['ana', 'rtr', 'shop', 'tbl', 'a-r', 'r-s', 'r-t'],
      flows: [
        { edge: 'r-s', label: 'to 203.0.113.7:40001', tone: 'good', reverse: true },
        { edge: 'r-t', label: 'lookup', tone: 'info', delay: 1.0 },
        { edge: 'a-r', label: 'to .20:51000', tone: 'good', reverse: true, delay: 1.4 },
      ],
      states: { ana: 'good', tbl: 'good' },
    },
    {
      title: 'Everyone shares the address by port',
      text: [
        'The phones and TV go out the same way, each connection getting its own public port: 40002, 40003, and so on.',
        'One address offers about 64,000 ports, plenty for a home. The table holds an entry per <b>connection</b>.',
      ],
      focus: ['ana', 'fam', 'rtr', 'shop', 'tbl', 'a-r', 'f-r', 'r-s'],
      flows: [
        { edge: 'a-r', label: 'Ana', tone: 'good' },
        { edge: 'f-r', label: 'TV, phones', tone: 'good', count: 2 },
        { edge: 'r-s', label: 'all from 203.0.113.7', tone: 'good', delay: 1.0, count: 3 },
      ],
      subs: { tbl: '40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311' },
      metrics: [{ label: 'Entries', value: '3', tone: 'info' }, { label: 'Ports per IP', value: '~64,000', tone: 'good' }],
    },
    {
      title: 'Unsolicited inbound: no entry, dropped',
      text: [
        'A stranger sends a packet to 203.0.113.7 port 22. Nobody inside started that conversation, so the table has <b>no entry</b>.',
        'The router doesn\'t know which device it is for, so it drops it. NAT blocks new inbound connections as a side effect.',
      ],
      focus: ['scan', 'rtr', 'tbl', 'x-r', 'r-t'],
      flows: [
        { edge: 'x-r', label: 'to :22', tone: 'bad' },
        { edge: 'r-t', label: 'no match', tone: 'bad', delay: 1.0 },
      ],
      states: { rtr: 'bad', scan: 'warn' },
      callout: { node: 'rtr', text: 'port 22? no entry → drop', below: false },
    },
    {
      title: 'Port forwarding: a fixed entry',
      text: [
        'To reach the family NAS from outside, they add a <b>port forward</b>: anything arriving on 203.0.113.7:8080 goes to 192.168.1.50:80.',
        'Now inbound packets to port 8080 have an entry, and get in.',
      ],
      focus: ['scan', 'rtr', 'fam', 'tbl', 'x-r', 'f-r'],
      flows: [
        { edge: 'x-r', label: 'to :8080', tone: 'good' },
        { edge: 'f-r', label: 'to .50:80', tone: 'good', reverse: true, delay: 1.1 },
      ],
      states: { fam: 'good', tbl: 'good' },
      subs: { tbl: 'fixed: 8080 → 192.168.1.50:80', scan: 'Ana, from work' },
      takeaway: 'NAT rewrites addresses on the way out and keeps a table for replies; inbound needs a matching entry.',
    },
  ],
  quiz: [
    {
      q: 'A reply arrives at the home router for 203.0.113.7:40002. How does the router know which device gets it?',
      options: ['It broadcasts it to all devices', 'It looks up port 40002 in its NAT table', 'The packet carries the private address inside', 'It asks the ISP'],
      answer: 1,
      why: 'The public port was assigned when the device sent its first packet; the table maps it back to the private address and port.',
    },
    {
      q: 'Why can\'t a stranger on the internet open a connection to a laptop behind NAT (with no port forwarding)?',
      options: ['Private addresses are encrypted', 'The router has no table entry for an inbound connection nobody inside started', 'Laptops refuse all connections', 'The ISP blocks port 22 everywhere'],
      answer: 1,
      why: 'NAT entries are created by outgoing traffic. A new inbound packet matches nothing, so the router can\'t deliver it.',
    },
  ],
  readMore: [
    { title: 'RFC 3022: Traditional NAT', url: 'https://www.rfc-editor.org/rfc/rfc3022' },
  ],
});

window.LESSONS.push({
  id: 'cgnat',
  step: 5,
  title: 'CGNAT, and why you can\'t reach your home server',
  summary: 'Ana\'s port forward to her home camera does nothing because her ISP adds a second NAT; STUN and hole punching still let the camera and her phone connect directly.',
  nodes: [
    { id: 'cam', label: 'Home camera', sub: '192.168.1.50', kind: 'infra', icon: 'eye', x: 110, y: 330, w: 170 },
    { id: 'home', label: 'Home router', sub: 'WAN 100.64.12.34', kind: 'infra', icon: 'route', x: 345, y: 330, w: 180 },
    { id: 'cg', label: 'ISP CGNAT', sub: 'public 203.0.113.7', kind: 'external', icon: 'building', x: 600, y: 330, w: 180 },
    { id: 'ana', label: 'Ana\'s phone', sub: 'at work, 4G', kind: 'user', icon: 'mobile', x: 850, y: 330, w: 160 },
    { id: 'stun', label: 'STUN server', sub: 'says what it sees', kind: 'service', icon: 'search', x: 725, y: 110, w: 190, appear: 4 },
  ],
  edges: [
    { id: 'c-h', from: 'cam', to: 'home', both: true },
    { id: 'h-g', from: 'home', to: 'cg', both: true },
    { id: 'g-a', from: 'cg', to: 'ana', both: true },
    { id: 'g-s', from: 'cg', to: 'stun', both: true, appear: 4 },
    { id: 'a-s', from: 'ana', to: 'stun', both: true, appear: 4 },
  ],
  steps: [
    {
      title: 'The port forward that does nothing',
      text: [
        'Ana set up a <b>port forward</b> on her home router: port 8080 → the camera. From work, her phone tries to connect to her home\'s address.',
        'Nothing answers. The home router\'s rule is correct, so where does the packet die?',
      ],
      focus: ['cam', 'home', 'cg', 'ana', 'g-a'],
      flows: [{ edge: 'g-a', label: 'connect?', tone: 'warn', reverse: true }],
      states: { ana: 'warn' },
      metrics: [{ label: 'Camera reachable', value: 'no', tone: 'bad' }],
    },
    {
      title: 'Your router\'s "public" address isn\'t public',
      text: [
        'The home router\'s outside address is 100.64.12.34. That is in <b>100.64.0.0/10</b>, a block reserved for ISPs\' internal use.',
        'The ISP is out of IPv4 addresses, so it puts thousands of homes behind a second NAT of its own: <b>carrier-grade NAT</b> (CGNAT).',
      ],
      focus: ['home', 'cg', 'h-g'],
      states: { cg: 'warn' },
      callout: { node: 'home', text: '100.64.12.34: shared space, not routable', below: true },
      metrics: [{ label: 'Homes per public IP', value: 'dozens', tone: 'warn' }],
    },
    {
      title: 'Inbound dies at the first NAT',
      text: [
        'The phone\'s packet reaches the CGNAT\'s public address. It has no table entry for it, and Ana can\'t add one: the ISP owns that box.',
        'The packet is dropped one NAT before her home router ever sees it. Her forward sits <b>a layer too deep</b>.',
      ],
      focus: ['cg', 'ana', 'home', 'g-a'],
      flows: [{ edge: 'g-a', label: 'to 203.0.113.7:8080', tone: 'bad', reverse: true }],
      states: { cg: 'bad' },
      callout: { node: 'cg', text: 'no entry → drop', below: true },
    },
    {
      title: 'Outbound still works, through both NATs',
      text: [
        'Going out is fine. When the camera sends a packet, each NAT adds an entry: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.',
        'Replies to <b>that</b> public address and port come back in. The trick is to start from the inside.',
      ],
      focus: ['cam', 'home', 'cg', 'c-h', 'h-g'],
      flows: [
        { edge: 'c-h', label: 'from :5000', tone: 'good' },
        { edge: 'h-g', label: 'from :41000', tone: 'good', delay: 1.0 },
      ],
      subs: { cg: '203.0.113.7:62001 → home' },
      states: { cam: 'good' },
    },
    {
      title: 'STUN: "what do I look like from outside?"',
      text: [
        'The camera asks a <b>STUN</b> server on the internet: "what address and port do you see me as?" Answer: 203.0.113.7:62001.',
        'The phone does the same through its own carrier\'s NAT. The camera app\'s server passes each side the other\'s public address and port.',
      ],
      focus: ['cg', 'stun', 'ana', 'g-s', 'a-s'],
      flows: [
        { edge: 'g-s', label: 'who am I?', tone: 'info' },
        { edge: 'g-s', label: '203.0.113.7:62001', tone: 'good', reverse: true, delay: 1.0 },
        { edge: 'a-s', label: 'who am I?', tone: 'info', delay: 0.4 },
      ],
      states: { stun: 'good' },
    },
    {
      title: 'Hole punching: both send at once',
      text: [
        'Now camera and phone send packets to each other\'s public address <b>at the same moment</b>. Each outgoing packet opens an entry in its own NAT.',
        'So when the other side\'s packet arrives, it matches and gets in: a direct connection. If the NATs are too strict, apps fall back to a relay server (TURN).',
      ],
      focus: ['cam', 'home', 'cg', 'ana', 'c-h', 'h-g', 'g-a'],
      flows: [
        { edge: 'c-h', label: 'punch', tone: 'good' },
        { edge: 'h-g', tone: 'good', delay: 0.8 },
        { edge: 'g-a', label: 'video', tone: 'good', delay: 1.6 },
        { edge: 'g-a', label: 'punch', tone: 'good', reverse: true },
      ],
      states: { cam: 'good', ana: 'good', cg: 'good' },
      metrics: [{ label: 'Camera reachable', value: 'yes, direct', tone: 'good' }],
      takeaway: 'Behind CGNAT nothing can dial in; both sides dial out at once instead.',
    },
  ],
  quiz: [
    {
      q: 'Your router shows its WAN address as 100.72.5.9. What does that tell you?',
      options: ['You have a public IPv4 address', 'Your ISP uses CGNAT: you are behind a second NAT', 'Your router is misconfigured', 'You are on IPv6'],
      answer: 1,
      why: '100.64.0.0/10 (100.64.0.0–100.127.255.255) is shared address space for carrier-grade NAT, so the ISP is translating again before the internet.',
    },
    {
      q: 'Why does hole punching need both sides to send at about the same time?',
      options: ['To double the speed', 'Each side\'s outgoing packet creates the NAT entry that lets the other side\'s packet in', 'STUN servers only answer pairs', 'To encrypt the connection'],
      answer: 1,
      why: 'NATs only accept inbound packets that match an entry made by outbound traffic, so each side must send first to open its own door.',
    },
  ],
  readMore: [
    { title: 'RFC 6598: Shared address space for CGNAT', url: 'https://www.rfc-editor.org/rfc/rfc6598' },
    { title: 'RFC 3022: Traditional NAT', url: 'https://www.rfc-editor.org/rfc/rfc3022' },
  ],
});

window.LESSONS.push({
  id: 'ipv6',
  step: 5,
  title: 'IPv6: why, and what changes',
  summary: 'An ISP gives a home a /56 of IPv6; each device configures its own global address with SLAAC, NAT disappears, and the router\'s firewall still has to block uninvited traffic.',
  nodes: [
    { id: 'isp', label: 'ISP', sub: 'hands out /56s', kind: 'external', icon: 'globe', x: 120, y: 100, w: 170 },
    { id: 'rtr', label: 'Home router', sub: 'waiting for a prefix', kind: 'infra', icon: 'route', x: 420, y: 100, w: 220 },
    { id: 'ana', label: 'Ana\'s laptop', sub: 'no IPv6 yet', kind: 'user', icon: 'laptop', x: 420, y: 420, w: 320 },
    { id: 'srv', label: 'shop.example', sub: '2001:db8:5::10', kind: 'service', icon: 'server', x: 830, y: 100, w: 190, appear: 3 },
    { id: 'scan', label: 'Stranger', sub: 'tries to connect in', kind: 'external', icon: 'search', x: 830, y: 420, w: 190, appear: 4 },
  ],
  edges: [
    { id: 'i-r', from: 'isp', to: 'rtr', label: 'prefix', appear: 1 },
    { id: 'r-a', from: 'rtr', to: 'ana', both: true },
    { id: 'r-s', from: 'rtr', to: 'srv', both: true, appear: 3 },
    { id: 'x-r', from: 'scan', to: 'rtr', appear: 4 },
  ],
  steps: [
    {
      title: 'IPv4 ran out',
      text: [
        'IPv4 has 32-bit addresses, about 4.3 billion, and the regional registries handed out their last free blocks between 2011 and 2019. NAT and CGNAT are the workarounds.',
        '<b>IPv6</b> uses 128-bit addresses: about 3.4 × 10³⁸, enough to never ration again.',
      ],
      focus: ['rtr', 'ana'],
      states: { rtr: 'pulse' },
      metrics: [{ label: 'IPv4', value: '2³² ≈ 4.3 × 10⁹', tone: 'bad' }, { label: 'IPv6', value: '2¹²⁸ ≈ 3.4 × 10³⁸', tone: 'good' }],
    },
    {
      title: 'The ISP gives the home a /56',
      text: [
        'Instead of one address, the ISP delegates a whole block to the home router: <code>2001:db8:4a00:1200::/56</code>.',
        'The router can cut it into 256 <b>/64 subnets</b>, one per network in the house. Each /64 alone has 2⁶⁴ addresses.',
      ],
      focus: ['isp', 'rtr', 'i-r'],
      flows: [{ edge: 'i-r', label: '/56', tone: 'good' }],
      states: { rtr: 'good' },
      subs: { rtr: '2001:db8:4a00:1200::/56' },
      metrics: [{ label: 'Subnets for the home', value: '256 × /64', tone: 'good' }],
    },
    {
      title: 'SLAAC: devices configure themselves',
      text: [
        'The router announces "this link is <code>2001:db8:4a00:1201::/64</code>" in a <b>router advertisement</b>. Ana\'s laptop adds its own 64-bit interface ID, usually random.',
        'That is <b>SLAAC</b> (stateless address autoconfiguration): no DHCP server needed.',
      ],
      focus: ['rtr', 'ana', 'r-a'],
      flows: [
        { edge: 'r-a', label: 'prefix …:1201::/64', tone: 'info' },
      ],
      states: { ana: 'good' },
      subs: { ana: '2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14' },
    },
    {
      title: 'Every device is globally addressable',
      text: [
        'The laptop\'s address is <b>global</b>: the shop sees exactly that address, and replies come straight back. No translation, no NAT table.',
        'Two devices can connect directly, without STUN or hole-punching tricks.',
      ],
      focus: ['ana', 'rtr', 'srv', 'r-a', 'r-s'],
      flows: [
        { edge: 'r-a', label: 'from …:7b14', reverse: true },
        { edge: 'r-s', label: 'same address', delay: 1.0 },
        { edge: 'r-s', label: 'reply', tone: 'good', reverse: true, delay: 2.0 },
      ],
      states: { srv: 'good' },
      metrics: [{ label: 'NAT', value: 'none', tone: 'good' }],
    },
    {
      title: 'But you still need a firewall',
      text: [
        'Without NAT, nothing blocks a stranger from sending to the laptop\'s address. So home routers run a <b>stateful firewall</b>: replies to connections started inside are allowed, new inbound connections are blocked by default.',
      ],
      focus: ['scan', 'rtr', 'ana', 'x-r'],
      flows: [{ edge: 'x-r', label: 'to …:7b14', tone: 'bad' }],
      states: { rtr: 'bad', ana: 'good' },
      subs: { rtr: 'firewall: inbound blocked' },
      callout: { node: 'rtr', text: 'not a reply to anything → block', below: true },
      takeaway: 'NAT was never a security feature; the firewall is.',
    },
    {
      title: 'Dual stack: both at once',
      text: [
        'The switch is gradual. Most devices run <b>dual stack</b>: an IPv4 address and an IPv6 address side by side.',
        'DNS returns both (A and AAAA records), and the device prefers IPv6 when it works. Today a large share of traffic to big sites, close to half, already goes over IPv6.',
      ],
      focus: ['ana', 'rtr', 'srv', 'r-a', 'r-s'],
      flows: [
        { edge: 'r-s', label: 'IPv6', tone: 'good' },
        { edge: 'r-s', label: 'IPv4 (NAT)', tone: 'warn', delay: 0.8 },
      ],
      states: { ana: 'good', srv: 'good' },
      subs: { rtr: 'IPv6 /56 + IPv4 NAT', ana: '2001:db8:4a00:1201:…:7b14 + 192.168.1.20' },
      takeaway: 'IPv6: huge addresses, self-configuration, no NAT; keep the firewall; run both for now.',
    },
  ],
  quiz: [
    {
      q: 'A home receives a /56 IPv6 prefix. How many /64 subnets can it make?',
      options: ['8', '56', '256', '65,536'],
      answer: 2,
      why: 'From /56 to /64 there are 8 more bits: 2⁸ = 256 subnets.',
    },
    {
      q: 'With IPv6 and no NAT, what stops strangers from connecting to your laptop?',
      options: ['Nothing; IPv6 addresses are secret', 'The router\'s stateful firewall, which blocks new inbound connections by default', 'SLAAC rejects them', 'IPv6 addresses are too long to scan, so no protection is needed'],
      answer: 1,
      why: 'Every device is reachable in principle; a firewall that only allows replies to outbound connections is what keeps uninvited traffic out.',
    },
  ],
  readMore: [
    { title: 'IPv6', url: 'https://book.systemsapproach.org/scaling/ipv6.html' },
    { title: 'RFC 8200: IPv6', url: 'https://www.rfc-editor.org/rfc/rfc8200' },
  ],
});
