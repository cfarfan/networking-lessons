// Step 15: Debugging
window.LESSONS.push({
  id: 'ping-traceroute',
  step: 15,
  title: 'ping and traceroute',
  summary: 'From Lima, Ana checks that a server in Virginia answers with ping, then maps the 9 hops in between with traceroute, and learns that * * * is not an outage.',
  nodes: [
    { id: 'ana', label: 'Ana\'s laptop', sub: 'Lima', kind: 'user', icon: 'laptop', x: 115, y: 400, w: 180 },
    { id: 'h1', label: 'Home router', sub: 'hop 1', kind: 'infra', icon: 'route', x: 300, y: 190, w: 180 },
    { id: 'isp', label: 'ISP, Lima', sub: 'hops 2–4', kind: 'infra', icon: 'network', x: 485, y: 400, w: 180 },
    { id: 'mia', label: 'Miami', sub: 'hops 5–7', kind: 'infra', icon: 'network', x: 665, y: 190, w: 190 },
    { id: 'srv', label: 'shop.example', sub: 'hop 9 · Virginia', kind: 'service', icon: 'server', x: 845, y: 400, w: 190 },
  ],
  edges: [
    { id: 'e1', from: 'ana', to: 'h1' },
    { id: 'e2', from: 'h1', to: 'isp' },
    { id: 'e3', from: 'isp', to: 'mia', label: 'undersea cable' },
    { id: 'e4', from: 'mia', to: 'srv' },
  ],
  steps: [
    {
      title: 'ping: are you there, and how far?',
      text: [
        '<code>ping shop.example</code> sends an ICMP <b>Echo Request</b>; the server sends back an Echo Reply. The time between them is the round-trip time.',
        'Four replies, 118 ms each, none lost: the server is reachable. ping tells you nothing about the path in between.',
      ],
      focus: ['ana', 'srv', 'e1', 'e2', 'e3', 'e4'],
      flows: [
        { edge: 'e1', label: 'echo' }, { edge: 'e2', label: 'echo', delay: 0.3 }, { edge: 'e3', label: 'echo', delay: 0.6 }, { edge: 'e4', label: 'echo', delay: 0.9 },
        { edge: 'e4', label: 'reply', tone: 'good', reverse: true, delay: 1.4 }, { edge: 'e3', label: 'reply', tone: 'good', reverse: true, delay: 1.7 },
        { edge: 'e2', label: 'reply', tone: 'good', reverse: true, delay: 2.0 }, { edge: 'e1', label: 'reply', tone: 'good', reverse: true, delay: 2.3 },
      ],
      states: { srv: 'good' },
      metrics: [{ label: 'RTT', value: '118 ms', tone: 'info' }, { label: 'Loss', value: '0%', tone: 'good' }],
    },
    {
      title: 'TTL 1: the first router gives itself away',
      text: [
        'Every packet carries a <b>TTL</b> (time to live). Each router lowers it by one and drops the packet when it reaches zero, sending back an ICMP Time Exceeded.',
        'traceroute sends its first probe with TTL 1. The home router drops it and replies, revealing itself: hop 1, 1 ms.',
      ],
      focus: ['ana', 'h1', 'e1'],
      flows: [{ edge: 'e1', label: 'TTL 1' }, { edge: 'e1', label: 'Time Exceeded', tone: 'warn', reverse: true, delay: 0.9 }],
      subs: { h1: 'hop 1 · 1 ms' },
      states: { h1: 'pulse' },
      callout: { node: 'ana', text: '1  192.168.1.1  1.0 ms', below: false },
    },
    {
      title: 'TTL 2, 3, 4, 5…: one hop further each time',
      text: [
        'Next probes go out with TTL 2, then 3, and so on. Each one dies one router further along, and that router reports back.',
        'TTL 5 reaches Miami. The time jumps from 8 ms to 85 ms: that is the <b>undersea cable</b> from Peru, thousands of kilometers of fiber.',
      ],
      focus: ['ana', 'h1', 'isp', 'mia', 'e1', 'e2', 'e3'],
      flows: [
        { edge: 'e1', label: 'TTL 5' }, { edge: 'e2', label: 'TTL 4', delay: 0.4 }, { edge: 'e3', label: 'TTL 1', delay: 0.8 },
        { edge: 'e3', label: 'Time Exceeded', tone: 'warn', reverse: true, delay: 1.4 },
      ],
      subs: { isp: 'hops 2–4 · 8 ms', mia: 'hops 5–7 · 85 ms' },
      states: { mia: 'pulse' },
      metrics: [{ label: 'Lima', value: '8 ms', tone: 'good' }, { label: 'Miami', value: '85 ms', tone: 'info' }],
    },
    {
      title: '* * * means "no answer", not "down"',
      text: [
        'Hop 7 shows <code>* * *</code>: none of its three probes got a reply. Many routers rate-limit or ignore these ICMP messages to protect themselves.',
        'Hops 8 and 9 do answer, so traffic clearly passes through hop 7. A <b>silent hop</b> is only a problem if every hop after it is silent too.',
      ],
      focus: ['mia', 'srv', 'e3', 'e4'],
      flows: [{ edge: 'e3', label: 'TTL 7' }, { edge: 'e4', label: 'TTL 8 → 9', tone: 'good', delay: 0.8 }],
      states: { mia: 'warn' },
      callout: { node: 'srv', text: 'hop 7: * * *  ·  hop 8: 112 ms', below: false },
    },
    {
      title: 'The whole path, hop by hop',
      text: [
        'The probe with TTL 9 reaches the server itself, which answers. traceroute stops: 9 hops, 118 ms.',
        'Now you know where time goes: 8 ms inside Peru, about 54 ms on the cable, the rest across the US. Read a <b>traceroute</b> for jumps that stay high, not for single slow hops.',
      ],
      focus: ['ana', 'h1', 'isp', 'mia', 'srv', 'e1', 'e2', 'e3', 'e4'],
      flows: [
        { edge: 'e1', label: 'TTL 9' }, { edge: 'e2', label: 'TTL 9', delay: 0.3 }, { edge: 'e3', label: 'TTL 9', delay: 0.6 }, { edge: 'e4', label: 'TTL 9', delay: 0.9 },
        { edge: 'e4', label: 'reply', tone: 'good', reverse: true, delay: 1.4 },
      ],
      subs: { srv: 'hop 9 · 118 ms' },
      states: { srv: 'good', h1: 'good', isp: 'good' },
      metrics: [{ label: 'Hops', value: '9', tone: 'info' }, { label: 'Biggest jump', value: '+54 ms (cable)', tone: 'info' }],
      takeaway: 'ping: is it up and how far? traceroute: which routers are in between, and where the time goes.',
    },
  ],
  quiz: [
    {
      q: 'A traceroute shows hop 4 as * * *, and hops 5 to 12 answer normally with steady times. What do you conclude?',
      options: ['Hop 4 is down', 'The path is fine; hop 4 just doesn\'t reply to these probes', 'Packets are being lost at hop 4', 'The destination is unreachable'],
      answer: 1,
      why: 'Later hops can only answer if packets pass through hop 4. It forwards traffic but doesn\'t send the ICMP replies traceroute listens for.',
    },
    {
      q: 'How does traceroute make each router on the path identify itself?',
      options: ['It asks each router for its name with DNS', 'It sends probes with TTL 1, 2, 3… so each router in turn drops one and replies with Time Exceeded', 'It reads the route from the server\'s reply', 'It pings every router on the internet'],
      answer: 1,
      why: 'A router that drops a packet whose TTL ran out sends ICMP Time Exceeded back, which reveals its address and the round-trip time to it.',
    },
  ],
  readMore: [
    { title: 'Performance: bandwidth and latency', url: 'https://book.systemsapproach.org/foundation/performance.html' },
  ],
});

window.LESSONS.push({
  id: 'packet-capture',
  step: 15,
  title: 'Reading a packet capture',
  summary: 'An API call that should take 0.2 s takes 1.6 s; a capture line by line shows a healthy handshake, a fast server, and three retransmissions on a lossy link.',
  nodes: [
    { id: 'app', label: 'Ana\'s app', sub: '198.51.100.7', kind: 'user', icon: 'laptop', x: 105, y: 160, w: 170 },
    { id: 'net', label: 'Network path', sub: '35 ms round trip', kind: 'infra', icon: 'network', x: 480, y: 160, w: 180 },
    { id: 'api', label: 'api.shop.example', sub: '203.0.113.20:443', kind: 'service', icon: 'server', x: 850, y: 160, w: 200 },
    { id: 'cap', label: 'tcpdump on the router · port 443', sub: '0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK', kind: 'note', x: 480, y: 380, w: 640 },
  ],
  edges: [
    { id: 'a-n', from: 'app', to: 'net' },
    { id: 'n-s', from: 'net', to: 'api' },
  ],
  steps: [
    {
      title: 'Lines 1–3: the handshake',
      text: [
        'Ana captures her slow call with tcpdump on her home router, on the wired side of the Wi-Fi. Each line is one packet: a timestamp, a direction, and what it carried.',
        'SYN out, SYN-ACK back 35 ms later, ACK out. That gap is the <b>round-trip time</b>: the path works and isn\'t slow.',
      ],
      focus: ['app', 'net', 'api', 'cap', 'a-n', 'n-s'],
      flows: [
        { edge: 'a-n', label: 'SYN' }, { edge: 'n-s', label: 'SYN', delay: 0.4 },
        { edge: 'n-s', label: 'SYN-ACK', tone: 'good', reverse: true, delay: 1.0 }, { edge: 'a-n', label: 'SYN-ACK', tone: 'good', reverse: true, delay: 1.4 },
      ],
      metrics: [{ label: 'RTT', value: '35 ms', tone: 'good' }],
    },
    {
      title: 'Lines 4–6: TLS, then sealed data',
      text: [
        'Next come ClientHello and ServerHello: the TLS handshake, one more round trip.',
        'After that, the GET travels as <b>Application Data</b>. The capture shows its size and timing, never its path or headers, unless you give Wireshark the session keys.',
      ],
      focus: ['app', 'net', 'api', 'cap', 'a-n', 'n-s'],
      flows: [
        { edge: 'a-n', label: 'ClientHello' }, { edge: 'n-s', label: 'ClientHello', delay: 0.4 },
        { edge: 'n-s', label: 'ServerHello', tone: 'good', reverse: true, delay: 1.0 }, { edge: 'a-n', label: 'ServerHello', tone: 'good', reverse: true, delay: 1.4 },
      ],
      subs: { cap: '0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B' },
    },
    {
      title: 'Line 7: the server got the request',
      text: [
        'At 0.145 s the server\'s <b>ACK</b> for the GET arrives. That is proof the request reached the server; the network didn\'t lose it.',
        'The server starts sending its answer at 0.180 s. It took only about 50 ms to work it out.',
      ],
      focus: ['app', 'net', 'api', 'cap', 'a-n', 'n-s'],
      flows: [
        { edge: 'a-n', label: 'GET (sealed)' }, { edge: 'n-s', label: 'GET (sealed)', delay: 0.4 },
        { edge: 'n-s', label: 'ACK', tone: 'good', reverse: true, delay: 1.0 }, { edge: 'a-n', label: 'ACK', tone: 'good', reverse: true, delay: 1.4 },
      ],
      states: { api: 'good' },
      subs: { cap: '0.145 ← ACK · 0.180 ← App Data 1,380 B (response)' },
      metrics: [{ label: 'Server time', value: '~50 ms', tone: 'good' }],
    },
    {
      title: 'Lines 8–10: the same packet, three more times',
      text: [
        'The response never reaches Ana: the Wi-Fi drops it. With no ACK, the server waits and sends it again, then again. Wireshark flags each as <b>[TCP Retransmission]</b>.',
        'The waits double, 200, 400, 800 ms: TCP\'s retransmission timer backing off. The fourth copy finally arrives at 1.58 s.',
      ],
      focus: ['net', 'api', 'cap', 'n-s', 'a-n'],
      flows: [
        { edge: 'n-s', label: 'data (lost)', tone: 'bad', reverse: true },
        { edge: 'n-s', label: 'retransmit', tone: 'bad', reverse: true, delay: 0.7 },
        { edge: 'n-s', label: 'retransmit', tone: 'bad', reverse: true, delay: 1.4 },
        { edge: 'a-n', label: 'finally', tone: 'good', reverse: true, delay: 2.2 },
      ],
      states: { net: 'bad' },
      subs: { net: 'Wi-Fi dropping packets', cap: '0.380 · 0.780 · 1.580 ← [TCP Retransmission]' },
      metrics: [{ label: 'Retransmissions', value: '3', tone: 'bad' }, { label: 'Time lost', value: '1.4 s', tone: 'bad' }],
    },
    {
      title: 'Verdict: the link, not the server',
      text: [
        'Read together, the lines tell the story: fast handshake, fast server, a response lost three times on the way back.',
        'The fix is the Wi-Fi, not the code. A <b>packet capture</b> lets you prove which layer is guilty instead of guessing.',
      ],
      focus: ['app', 'net', 'api', 'cap', 'a-n', 'n-s'],
      flows: [{ edge: 'n-s', label: 'response', tone: 'good', reverse: true }, { edge: 'a-n', label: 'response', tone: 'good', reverse: true, delay: 0.5 }],
      states: { net: 'bad', api: 'good', app: 'good' },
      subs: { cap: 'total 1.6 s = 0.2 s of work + 1.4 s of retransmission timeouts' },
      metrics: [{ label: 'Expected', value: '0.2 s', tone: 'good' }, { label: 'Measured', value: '1.6 s', tone: 'bad' }],
      takeaway: 'In a capture, look for the gaps: RTT on the handshake, server time after the request, retransmissions in between.',
    },
  ],
  quiz: [
    {
      q: 'In a capture, the server ACKs the request 30 ms after it was sent, but the first response byte arrives 4 s later with no retransmissions. Where is the problem?',
      options: ['Packet loss on the network', 'The server or what it calls (database, other services)', 'The TLS handshake', 'DNS'],
      answer: 1,
      why: 'The quick ACK shows the request arrived; the long silence with no retransmissions means the server was busy working, not that packets were lost.',
    },
    {
      q: 'Why can\'t you see the URL of an HTTPS request in a plain packet capture?',
      options: ['tcpdump drops HTTP headers', 'It travels inside TLS as encrypted Application Data', 'URLs are sent over UDP', 'The URL is only in the DNS query'],
      answer: 1,
      why: 'After the TLS handshake everything, including method, path and headers, is encrypted. You see sizes and timing only, unless you load the session keys.',
    },
  ],
  readMore: [
    { title: 'Network architecture', url: 'https://book.systemsapproach.org/foundation/architecture.html' },
  ],
});

window.LESSONS.push({
  id: 'slow-site-interview',
  step: 15,
  title: 'Interview: "the site is slow", find the layer',
  summary: 'Asked why shop.example is slow, you split one request into DNS, connect, TLS, server wait and download with curl, and the numbers point at the backend, not the network.',
  nodes: [
    { id: 'curl', label: 'Your laptop', sub: 'curl -w timings', kind: 'user', icon: 'terminal', x: 120, y: 265, w: 190 },
    { id: 'dns', label: 'DNS lookup', sub: 'name → address', kind: 'service', icon: 'search', x: 520, y: 75, w: 240 },
    { id: 'tcp', label: 'TCP connect', sub: 'one round trip', kind: 'service', icon: 'plug', x: 520, y: 170, w: 240 },
    { id: 'tls', label: 'TLS handshake', sub: 'keys and certificate', kind: 'service', icon: 'lock', x: 520, y: 265, w: 240 },
    { id: 'ttfb', label: 'Wait for 1st byte', sub: 'server works', kind: 'service', icon: 'clock', x: 520, y: 360, w: 240 },
    { id: 'dl', label: 'Download', sub: 'body arrives', kind: 'service', icon: 'down', x: 520, y: 455, w: 240 },
    { id: 'app', label: 'App server', sub: 'request log', kind: 'service', icon: 'server', x: 840, y: 265, w: 190, appear: 5 },
    { id: 'db', label: 'Database', sub: 'orders table', kind: 'data', icon: 'database', x: 840, y: 440, w: 190, appear: 5 },
  ],
  edges: [
    { id: 'c-d', from: 'curl', to: 'dns' },
    { id: 'c-t', from: 'curl', to: 'tcp' },
    { id: 'c-s', from: 'curl', to: 'tls' },
    { id: 'c-w', from: 'curl', to: 'ttfb' },
    { id: 'c-l', from: 'curl', to: 'dl' },
    { id: 'w-a', from: 'ttfb', to: 'app', label: 'look inside', appear: 5 },
    { id: 'a-db', from: 'app', to: 'db', label: 'query', appear: 5 },
  ],
  steps: [
    {
      title: '"The site is slow." Measure before guessing',
      text: [
        'The interviewer says shop.example feels slow. Don\'t guess. One request passes through layers in order: name, connection, encryption, server, transfer.',
        'Time each one. <code>curl -w</code> prints the moment each phase ended; these are <b>cumulative</b> times, so subtract to get each layer\'s share.',
      ],
      focus: ['curl', 'dns', 'tcp', 'tls', 'ttfb', 'dl'],
      flows: [
        { edge: 'c-d', label: '1' }, { edge: 'c-t', label: '2', delay: 0.4 }, { edge: 'c-s', label: '3', delay: 0.8 },
        { edge: 'c-w', label: '4', delay: 1.2 }, { edge: 'c-l', label: '5', delay: 1.6 },
      ],
      callout: { node: 'curl', text: 'dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600', below: false },
      metrics: [{ label: 'Total', value: '2.6 s', tone: 'bad' }],
    },
    {
      title: 'DNS: 2 ms',
      text: [
        'The name lookup took 2 ms: the answer came from a nearby cache. DNS is not the problem.',
        'Had it been 1–2 s, you would look at the <b>resolver</b>: timeouts, a slow upstream, a missing cache.',
      ],
      focus: ['curl', 'dns', 'c-d'],
      flows: [{ edge: 'c-d', label: '2 ms', tone: 'good' }],
      states: { dns: 'good' },
      subs: { dns: '2 ms · cached' },
    },
    {
      title: 'Connect 35 ms, TLS 73 ms: the network is fine',
      text: [
        'Connect ended at 37 ms, so the TCP handshake took 35 ms: that is one <b>round trip</b> to the server. TLS ended at 110 ms: two more round trips, as this server still runs TLS 1.2 (TLS 1.3 needs one).',
        'Both match a healthy 35 ms path. No loss, no detour: the network is not the problem.',
      ],
      focus: ['curl', 'tcp', 'tls', 'c-t', 'c-s'],
      flows: [{ edge: 'c-t', label: '35 ms', tone: 'good' }, { edge: 'c-s', label: '73 ms', tone: 'good', delay: 0.6 }],
      states: { dns: 'good', tcp: 'good', tls: 'good' },
      subs: { tcp: '35 ms = 1 RTT', tls: '73 ms ≈ 2 RTT' },
      metrics: [{ label: 'RTT', value: '35 ms', tone: 'good' }],
    },
    {
      title: 'First byte at 2.51 s: the server sat on it',
      text: [
        'The request went out at 0.110 s; the first byte of the answer came back at 2.510 s. That is 2.4 s of <b>time to first byte</b>, minus one round trip for the trip itself.',
        'For about 2.36 s nothing was on the wire. The server, or something it waits for, was busy.',
      ],
      focus: ['curl', 'ttfb', 'c-w'],
      flows: [{ edge: 'c-w', label: '2.4 s', tone: 'bad' }],
      states: { dns: 'good', tcp: 'good', tls: 'good', ttfb: 'bad' },
      subs: { ttfb: '2.4 s' },
      metrics: [{ label: 'Time to first byte', value: '2.4 s', tone: 'bad' }],
    },
    {
      title: 'Download 90 ms: transfer is fine',
      text: [
        'The 120 KB page then arrived in 90 ms. Bandwidth isn\'t the bottleneck, and a CDN wouldn\'t help much: it saves round trips, not 2.4 s of server work.',
        'Tally: 0.2 s of <b>network</b>, 2.4 s of server. You have found the layer.',
      ],
      focus: ['curl', 'dl', 'c-l', 'ttfb'],
      flows: [{ edge: 'c-l', label: '90 ms', tone: 'good' }],
      states: { dns: 'good', tcp: 'good', tls: 'good', ttfb: 'bad', dl: 'good' },
      subs: { dl: '90 ms · 120 KB' },
      metrics: [{ label: 'Network', value: '0.2 s', tone: 'good' }, { label: 'Server', value: '2.4 s', tone: 'bad' }],
    },
    {
      title: 'Now dig into the backend',
      text: [
        'The next step is inside the app: its logs and traces for this request. They show 2.3 s spent in one database query that scans every row of the orders table.',
        'An index fixes it. Your answer in the interview: measure each layer, find the <b>slow layer</b>, then go deeper only there.',
      ],
      focus: ['ttfb', 'app', 'db', 'w-a', 'a-db'],
      flows: [{ edge: 'w-a', label: 'trace', tone: 'info' }, { edge: 'a-db', label: 'query 2.3 s', tone: 'bad', delay: 0.7 }],
      states: { dns: 'good', tcp: 'good', tls: 'good', ttfb: 'bad', dl: 'good', db: 'bad' },
      subs: { db: 'full scan: 2.3 s' },
      takeaway: 'Slow site? Split the request: DNS, connect, TLS, first byte, download. The biggest gap names the layer.',
    },
  ],
  quiz: [
    {
      q: 'curl reports: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (seconds). Where is most of the time?',
      options: ['The server', 'DNS resolution', 'The TLS handshake', 'The download'],
      answer: 1,
      why: 'The times are cumulative: DNS ended at 0.9 s, and every later phase added under 0.1 s. Look at the resolver.',
    },
    {
      q: 'The TCP connect phase takes 1.03 s to a server that pings at 30 ms. What do you suspect?',
      options: ['The database', 'The network path: loss or retransmissions on the handshake', 'The browser cache', 'DNS'],
      answer: 1,
      why: 'A handshake should cost one round trip. An extra second matches a lost SYN resent after TCP\'s 1 s initial timeout: a network problem.',
    },
  ],
  readMore: [
    { title: 'Performance: bandwidth and latency', url: 'https://book.systemsapproach.org/foundation/performance.html' },
  ],
});
