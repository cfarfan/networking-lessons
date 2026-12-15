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
