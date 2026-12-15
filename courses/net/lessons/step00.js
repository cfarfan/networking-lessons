// Step 0: Start
window.LESSONS.push({
  id: 'packet-journey',
  step: 0,
  title: 'What happens when you open a URL',
  summary: 'Ana opens shop.example on café Wi-Fi: a DNS lookup, a TCP handshake, a TLS handshake and an HTTP request, each one a round of packets through the same few hops.',
  nodes: [
    { id: 'ana', label: 'Ana', sub: 'café Wi-Fi', kind: 'user', icon: 'laptop', x: 95, y: 340, w: 140 },
    { id: 'router', label: 'Café router', sub: 'Wi-Fi to cable', kind: 'infra', icon: 'network', x: 343, y: 340, w: 150 },
    { id: 'isp', label: 'ISP', sub: 'provider', kind: 'external', icon: 'globe', x: 591, y: 340, w: 140 },
    { id: 'dns', label: 'DNS resolver', sub: 'names → addresses', kind: 'service', icon: 'book', x: 591, y: 120, w: 180, appear: 1 },
    { id: 'shop', label: 'shop.example', sub: 'web server', kind: 'service', icon: 'server', x: 849, y: 340, w: 170 },
  ],
  edges: [
    { id: 'a-r', from: 'ana', to: 'router', label: 'Wi-Fi', both: true },
    { id: 'r-i', from: 'router', to: 'isp', label: 'cable', both: true },
    { id: 'i-s', from: 'isp', to: 'shop', label: 'internet', both: true },
    { id: 'i-d', from: 'isp', to: 'dns', label: 'lookup', both: true, appear: 1 },
  ],
  steps: [
    {
      title: 'One click, many packets',
      text: [
        'Ana sits in a café and types <code>shop.example</code>. The page arrives a fraction of a second later.',
        'Under the hood, her laptop sends small chunks of data called <b>packets</b>. Each one hops from her laptop to the café router, to the ISP, across the internet, to the shop.',
      ],
      flows: [
        { edge: 'a-r', label: 'packet', duration: 0.8 },
        { edge: 'r-i', label: 'packet', delay: 0.8, duration: 0.8 },
        { edge: 'i-s', label: 'packet', delay: 1.6, duration: 0.8 },
      ],
      metrics: [{ label: 'Hops to the shop', value: '3 links', tone: 'info' }],
    },
    {
      title: 'First: what is shop.example\'s address?',
      text: [
        'Packets carry numbers, not names. So the laptop first asks a <b>DNS resolver</b>: "What is the address of shop.example?"',
        'The resolver has it cached and answers <code>203.0.113.10</code>. One small question, one small answer: about 20 ms.',
      ],
      focus: ['ana', 'router', 'isp', 'dns', 'a-r', 'r-i', 'i-d'],
      flows: [
        { edge: 'a-r', label: 'shop.example?', duration: 0.7 },
        { edge: 'r-i', delay: 0.7, duration: 0.7 },
        { edge: 'i-d', delay: 1.4, duration: 0.7 },
        { edge: 'i-d', label: '203.0.113.10', tone: 'good', reverse: true, delay: 2.1, duration: 0.7 },
        { edge: 'r-i', tone: 'good', reverse: true, delay: 2.8, duration: 0.7 },
        { edge: 'a-r', tone: 'good', reverse: true, delay: 3.5, duration: 0.7 },
      ],
      callout: { node: 'dns', text: 'shop.example → 203.0.113.10', below: false },
      subs: { ana: 'has the address' },
      metrics: [{ label: 'DNS', value: '20 ms', tone: 'good' }, { label: 'Total so far', value: '20 ms', tone: 'info' }],
    },
    {
      title: 'Then: open a connection (TCP)',
      text: [
        'Now the laptop knows where to go. It opens a <b>TCP connection</b> with a handshake: SYN out, SYN-ACK back, then an ACK that leaves right before the next message.',
        'That costs one round trip, or <b>RTT</b>: 40 ms from the café to the shop and back.',
      ],
      focus: ['ana', 'router', 'isp', 'shop', 'a-r', 'r-i', 'i-s'],
      flows: [
        { edge: 'a-r', label: 'SYN', duration: 0.6 },
        { edge: 'r-i', delay: 0.6, duration: 0.6 },
        { edge: 'i-s', delay: 1.2, duration: 0.6 },
        { edge: 'i-s', label: 'SYN-ACK', tone: 'good', reverse: true, delay: 1.8, duration: 0.6 },
        { edge: 'r-i', tone: 'good', reverse: true, delay: 2.4, duration: 0.6 },
        { edge: 'a-r', tone: 'good', reverse: true, delay: 3.0, duration: 0.6 },
      ],
      metrics: [{ label: 'TCP handshake', value: '1 RTT · 40 ms', tone: 'info' }, { label: 'Total so far', value: '60 ms', tone: 'info' }],
    },
    {
      title: 'Then: agree on encryption (TLS)',
      text: [
        'The shop uses HTTPS, so the two sides run a <b>TLS handshake</b>: they check the shop\'s certificate and agree on keys.',
        'With TLS 1.3 that is one more round trip: another 40 ms before any page data moves.',
      ],
      focus: ['ana', 'router', 'isp', 'shop', 'a-r', 'r-i', 'i-s'],
      flows: [
        { edge: 'a-r', label: 'ClientHello', duration: 0.6 },
        { edge: 'r-i', delay: 0.6, duration: 0.6 },
        { edge: 'i-s', delay: 1.2, duration: 0.6 },
        { edge: 'i-s', label: 'ServerHello + cert', tone: 'good', reverse: true, delay: 1.8, duration: 0.6 },
        { edge: 'r-i', tone: 'good', reverse: true, delay: 2.4, duration: 0.6 },
        { edge: 'a-r', tone: 'good', reverse: true, delay: 3.0, duration: 0.6 },
      ],
      states: { shop: 'good' },
      subs: { shop: 'TLS ready' },
      metrics: [{ label: 'TLS 1.3', value: '1 RTT · 40 ms', tone: 'info' }, { label: 'Total so far', value: '100 ms', tone: 'info' }],
    },
    {
      title: 'Finally: ask for the page (HTTP)',
      text: [
        'Only now does the browser send the <b>HTTP request</b>: <code>GET /</code>. The shop builds the page and sends it back in a stream of packets.',
        'Server time plus transfer: about 120 ms.',
      ],
      focus: ['ana', 'router', 'isp', 'shop', 'a-r', 'r-i', 'i-s'],
      flows: [
        { edge: 'a-r', label: 'GET /', duration: 0.6 },
        { edge: 'r-i', delay: 0.6, duration: 0.6 },
        { edge: 'i-s', delay: 1.2, duration: 0.6 },
        { edge: 'i-s', label: '200 OK + HTML', tone: 'good', reverse: true, delay: 1.8, duration: 0.6, count: 3 },
        { edge: 'r-i', tone: 'good', reverse: true, delay: 2.4, duration: 0.6, count: 3 },
        { edge: 'a-r', tone: 'good', reverse: true, delay: 3.0, duration: 0.6, count: 3 },
      ],
      states: { ana: 'good' },
      subs: { ana: 'page loaded' },
      metrics: [{ label: 'HTTP', value: '120 ms', tone: 'info' }, { label: 'Total', value: '220 ms', tone: 'good' }],
    },
    {
      title: 'Four rounds, one chain',
      text: [
        'DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. More than half the wait is <b>round trips</b> before the page even starts.',
        'This course opens up each piece: the links, the routers, the addresses and the protocols on top.',
      ],
      flows: [
        { edge: 'a-r', label: 'packets', tone: 'good', duration: 0.8 },
        { edge: 'r-i', tone: 'good', delay: 0.8, duration: 0.8 },
        { edge: 'i-s', tone: 'good', delay: 1.6, duration: 0.8 },
      ],
      states: { ana: 'good', router: 'good', isp: 'good', dns: 'good', shop: 'good' },
      metrics: [{ label: 'Setup (DNS+TCP+TLS)', value: '100 ms', tone: 'warn' }, { label: 'Total', value: '220 ms', tone: 'good' }],
      takeaway: 'Opening a URL = DNS lookup → TCP handshake → TLS handshake → HTTP request, all as packets over the same hops.',
    },
  ],
  quiz: [
    {
      q: 'Ana\'s round trip to a far-away shop is 150 ms instead of 40 ms. Which part of the page load grows the most?',
      options: ['Only the DNS lookup', 'Everything that needs a round trip: TCP, TLS and HTTP', 'Nothing: round trips do not depend on distance', 'Only the time the server spends building the page'],
      answer: 1,
      why: 'Each handshake and the request itself cost at least one round trip, so a longer RTT is paid again on every round.',
    },
    {
      q: 'Why does the laptop talk to a DNS resolver before contacting shop.example?',
      options: ['To check the shop\'s certificate', 'To find the shop\'s IP address, because packets are addressed by number', 'To open the TCP connection faster'],
      answer: 1,
      why: 'Routers forward packets by IP address. DNS turns the name into that address first.',
    },
  ],
  readMore: [
    { title: 'Network architecture', url: 'https://book.systemsapproach.org/foundation/architecture.html' },
    { title: 'Performance: bandwidth and latency', url: 'https://book.systemsapproach.org/foundation/performance.html' },
  ],
});
