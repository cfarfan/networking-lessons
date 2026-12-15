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
    { id: 'shop', label: 'shop.example', sub: '198.51.100.10:443', kind: 'service', icon: 'server', x: 830, y: 140, w: 190 },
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
