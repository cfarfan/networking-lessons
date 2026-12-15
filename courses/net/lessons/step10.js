// Step 10: The Web
window.LESSONS.push({
  id: 'http-basics',
  step: 10,
  title: 'HTTP/1.1: request and response',
  summary: 'Ana\'s browser asks shop.example for /products: a request line and headers go out, a status code, headers and a body come back, and one slow reply holds up the next.',
  nodes: [
    { id: 'br', label: 'Ana\'s browser', sub: 'shop.example', kind: 'user', icon: 'laptop', x: 130, y: 200, w: 190 },
    { id: 'srv', label: 'shop.example', sub: 'web server · :443', kind: 'external', tag: 'server', icon: 'server', x: 820, y: 200, w: 200 },
    { id: 'codes', label: 'Status codes', sub: '2xx ok · 3xx look elsewhere · 4xx client error · 5xx server error', kind: 'note', x: 480, y: 450, w: 440, appear: 2 },
  ],
  edges: [
    { id: 'req', from: 'br', to: 'srv', label: 'request', bend: -70 },
    { id: 'res', from: 'srv', to: 'br', label: 'response', bend: -70 },
  ],
  steps: [
    {
      title: 'The request: a line of text and headers',
      text: [
        'HTTP/1.1 is plain text. The browser sends a <b>request line</b> (method, path, version), then headers such as Host, then an empty line.',
        'A GET has no body; a POST would carry one after the empty line.',
      ],
      focus: ['br', 'srv', 'req'],
      flows: [{ edge: 'req', label: 'GET /products' }],
      callout: { node: 'br', text: 'GET /products HTTP/1.1 · Host: shop.example', below: true },
      metrics: [{ label: 'Method', value: 'GET', tone: 'info' }],
    },
    {
      title: 'The response: status, headers, body',
      text: [
        'The server answers with a status line, headers, an empty line and the <b>body</b>: here 18,240 bytes of HTML.',
        'Content-Type says what the body is; Content-Length says where it ends.',
      ],
      focus: ['br', 'srv', 'res'],
      flows: [{ edge: 'res', label: '200 OK', tone: 'good' }],
      states: { br: 'good' },
      callout: { node: 'srv', text: 'HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240', below: true },
      metrics: [{ label: 'Status', value: '200 OK', tone: 'good' }, { label: 'Body', value: '18,240 B', tone: 'info' }],
    },
    {
      title: 'Status codes tell the story',
      text: [
        'The three-digit <b>status code</b> is the first thing a client reads. 301 Moved Permanently comes with a Location header to follow; 404 Not Found means no such path; 503 Service Unavailable means try later.',
      ],
      focus: ['codes', 'res', 'br', 'srv'],
      flows: [
        { edge: 'res', label: '301', tone: 'info' },
        { edge: 'res', label: '404', tone: 'warn', delay: 0.6 },
        { edge: 'res', label: '503', tone: 'bad', delay: 1.2 },
      ],
      states: { codes: 'pulse' },
      metrics: [{ label: '301', value: 'moved', tone: 'info' }, { label: '404', value: 'not found', tone: 'warn' }, { label: '503', value: 'unavailable', tone: 'bad' }],
    },
    {
      title: 'Keep-alive: reuse the connection',
      text: [
        'Opening a TCP connection costs a round trip, so HTTP/1.1 keeps it open by default: a <b>persistent connection</b>.',
        'The next request, GET /logo.png, goes out on the same connection with no new handshake.',
      ],
      focus: ['br', 'srv', 'req', 'res'],
      flows: [
        { edge: 'req', label: 'GET /logo.png' },
        { edge: 'res', label: '200 OK', tone: 'good', delay: 1.6 },
      ],
      subs: { br: '1 connection, reused' },
      metrics: [{ label: 'Handshakes saved', value: '1 RTT each', tone: 'good' }],
    },
    {
      title: 'One slow reply blocks the line',
      text: [
        'Even if the browser sends both requests back to back (<em>pipelining</em>), HTTP/1.1 must answer in order. /products takes 800 ms to build, so the logo waits behind it, even though it is ready.',
        'That is <b>head-of-line blocking</b>.',
      ],
      focus: ['br', 'srv', 'req', 'res'],
      flows: [
        { edge: 'req', label: '/products' },
        { edge: 'req', label: '/logo.png', delay: 0.4 },
        { edge: 'res', label: 'products (800 ms)', tone: 'warn', delay: 1.2, duration: 3 },
        { edge: 'res', label: 'logo waits', tone: 'bad', delay: 2.4, duration: 3 },
      ],
      states: { srv: 'warn' },
      subs: { srv: 'building /products…' },
      callout: { node: 'srv', text: 'logo ready, but stuck behind /products', below: true },
      metrics: [{ label: 'Logo delay', value: '+800 ms', tone: 'bad' }],
    },
    {
      title: 'The workaround: six connections',
      text: [
        'Browsers work around it by opening up to about <b>six connections</b> per host and spreading requests across them.',
        'It helps, but each connection needs its own handshake and its own congestion window.',
      ],
      focus: ['br', 'srv', 'req', 'res'],
      flows: [
        { edge: 'req', label: 'conn 1' },
        { edge: 'req', label: 'conn 2', tone: 'info', delay: 0.2 },
        { edge: 'req', label: 'conn 3', tone: 'info', delay: 0.4 },
        { edge: 'res', label: 'replies', tone: 'good', delay: 1.6, count: 3 },
      ],
      states: { br: 'good', srv: 'good' },
      subs: { br: 'up to 6 connections', srv: 'web server · :443' },
      labels: { req: '6 connections' },
      takeaway: 'HTTP/1.1: one request at a time per connection, so browsers open several.',
    },
  ],
  quiz: [
    {
      q: 'A client requests /old-page and gets "301 Moved Permanently" with "Location: /new-page". What should it do?',
      options: ['Show an error page', 'Request /new-page instead', 'Retry /old-page later', 'Close the connection'],
      answer: 1,
      why: '3xx codes mean "look elsewhere"; the Location header says where. Browsers follow it automatically.',
    },
    {
      q: 'Two requests go out on the same HTTP/1.1 connection. The first needs 2 s on the server, the second 10 ms. When can the second response arrive?',
      options: ['After about 10 ms', 'Only after the first response has been sent', 'Never; HTTP/1.1 allows one request per connection'],
      answer: 1,
      why: 'Responses on one HTTP/1.1 connection come back in request order, so the quick one waits behind the slow one.',
    },
  ],
  readMore: [
    { title: 'Traditional applications (HTTP)', url: 'https://book.systemsapproach.org/applications/traditional.html' },
    { title: 'RFC 9110: HTTP semantics', url: 'https://www.rfc-editor.org/rfc/rfc9110' },
  ],
});

window.LESSONS.push({
  id: 'page-load-rtts',
  step: 10,
  title: 'Counting round trips in a page load',
  summary: 'A cold load of shop.example at 100 ms RTT spends 400 ms on DNS, TCP, TLS and the HTML request before any content arrives; a nearby CDN edge cuts the TCP, TLS and HTML trips from 300 ms to 30 ms.',
  nodes: [
    { id: 'ana', label: 'Ana\'s browser', sub: 'cold: no cache', kind: 'user', icon: 'laptop', x: 130, y: 270, w: 190 },
    { id: 'dns', label: 'DNS resolver', sub: 'shop.example?', kind: 'service', tag: 'DNS', icon: 'search', x: 480, y: 90, w: 190 },
    { id: 'orig', label: 'Origin server', sub: 'RTT 100 ms', kind: 'external', tag: 'server', icon: 'server', x: 820, y: 270, w: 200 },
    { id: 'cdn', label: 'CDN edge', sub: 'RTT 10 ms', kind: 'external', tag: 'CDN', icon: 'cloud', x: 480, y: 450, w: 200, appear: 5 },
  ],
  edges: [
    { id: 'a-d', from: 'ana', to: 'dns', label: 'lookup', both: true },
    { id: 'a-o', from: 'ana', to: 'orig', label: 'to origin', bend: -40 },
    { id: 'o-a', from: 'orig', to: 'ana', label: 'back', bend: -40 },
    { id: 'a-c', from: 'ana', to: 'cdn', label: 'all of it', both: true, appear: 5 },
  ],
  steps: [
    {
      title: 'A cold page load',
      text: [
        'Ana opens shop.example for the first time today. Nothing is cached: no address, no connection, no keys.',
        'To keep the math visible, count every <b>round trip</b> as 100 ms (toy: the server is far away).',
      ],
      focus: ['ana', 'dns', 'orig'],
      states: { ana: 'pulse' },
      metrics: [{ label: 'RTT', value: '100 ms', tone: 'info' }, { label: 'Elapsed', value: '0 ms', tone: 'info' }],
    },
    {
      title: 'Round trip 1: DNS',
      text: [
        'First the name: one <b>DNS lookup</b> to learn shop.example is at 203.0.113.10.',
        'Not a single byte of the page has moved yet.',
      ],
      focus: ['ana', 'dns', 'a-d'],
      flows: [
        { edge: 'a-d', label: 'A?' },
        { edge: 'a-d', label: '203.0.113.10', tone: 'good', reverse: true, delay: 1.0 },
      ],
      subs: { dns: '→ 203.0.113.10' },
      metrics: [{ label: 'Round trips', value: '1', tone: 'info' }, { label: 'Elapsed', value: '100 ms', tone: 'warn' }],
    },
    {
      title: 'Round trip 2: TCP handshake',
      text: [
        'Next, a <b>TCP handshake</b>: SYN out, SYN-ACK back. Ana\'s ACK can travel with the next message, so it costs one round trip.',
      ],
      focus: ['ana', 'orig', 'a-o', 'o-a'],
      flows: [
        { edge: 'a-o', label: 'SYN' },
        { edge: 'o-a', label: 'SYN-ACK', tone: 'info', delay: 1.6 },
      ],
      labels: { 'a-o': 'SYN', 'o-a': 'SYN-ACK' },
      metrics: [{ label: 'Round trips', value: '2', tone: 'info' }, { label: 'Elapsed', value: '200 ms', tone: 'warn' }],
    },
    {
      title: 'Round trip 3: TLS 1.3',
      text: [
        'HTTPS needs keys. A <b>TLS 1.3</b> handshake takes one round trip: ClientHello out, ServerHello and certificate back. (TLS 1.2 needed two.)',
      ],
      focus: ['ana', 'orig', 'a-o', 'o-a'],
      flows: [
        { edge: 'a-o', label: 'ClientHello' },
        { edge: 'o-a', label: 'ServerHello + cert', tone: 'info', delay: 1.6 },
      ],
      labels: { 'a-o': 'ClientHello', 'o-a': 'ServerHello' },
      states: { ana: 'good' },
      subs: { ana: 'TLS ready' },
      metrics: [{ label: 'Round trips', value: '3', tone: 'info' }, { label: 'Elapsed', value: '300 ms', tone: 'warn' }],
    },
    {
      title: 'Round trip 4: the HTML, and more to come',
      text: [
        'Only now does GET / go out. The first byte of HTML arrives at 400 ms: the <b>time to first byte</b>.',
        'The HTML then names CSS, scripts and images, which cost at least one more round trip, so content appears after 500 ms or more.',
      ],
      focus: ['ana', 'orig', 'a-o', 'o-a'],
      flows: [
        { edge: 'a-o', label: 'GET /' },
        { edge: 'o-a', label: 'HTML', tone: 'good', delay: 1.6 },
        { edge: 'a-o', label: 'CSS, JS…', tone: 'warn', delay: 3.2 },
      ],
      labels: { 'a-o': 'GET', 'o-a': 'HTML' },
      states: { orig: 'warn' },
      metrics: [{ label: 'First HTML byte', value: '400 ms', tone: 'bad' }, { label: 'Styled page', value: '500+ ms', tone: 'bad' }],
    },
    {
      title: 'Shorter trips: a CDN edge',
      text: [
        'A <b>CDN</b> runs servers close to users. Ana\'s TCP, TLS and HTML trips now go to an edge 10 ms away: 30 ms instead of 300, and cached CSS and images come from the same place.',
        'Fewer, shorter round trips beat a fatter pipe.',
      ],
      focus: ['ana', 'cdn', 'dns', 'a-c', 'a-d'],
      flows: [
        { edge: 'a-c', label: 'TCP' },
        { edge: 'a-c', label: 'TLS', delay: 0.4 },
        { edge: 'a-c', label: 'HTML', tone: 'good', delay: 0.8 },
      ],
      states: { ana: 'good', cdn: 'good' },
      metrics: [{ label: 'Origin', value: '400 ms', tone: 'bad' }, { label: 'CDN edge', value: '~130 ms', tone: 'good' }],
      takeaway: 'Count the round trips first: DNS, TCP, TLS, HTML. Each costs a full RTT.',
    },
  ],
  quiz: [
    {
      q: 'A cold HTTPS load (TLS 1.3) over a 60 ms RTT path, with DNS also taking 60 ms. When does the first HTML byte arrive, ignoring server time?',
      options: ['60 ms', '180 ms', '240 ms', '360 ms'],
      answer: 2,
      why: 'Four round trips: DNS, TCP, TLS 1.3 and the HTML request. 4 × 60 ms = 240 ms.',
    },
    {
      q: 'Which change cuts a cold load the most for users far from the origin?',
      options: ['Doubling the server\'s bandwidth', 'Serving from a CDN edge near the users', 'Compressing the HTML by 10%'],
      answer: 1,
      why: 'The handshakes and requests cost round trips. A nearby edge makes each one short; bandwidth barely matters for a small page.',
    },
  ],
  readMore: [
    { title: 'Traditional applications (HTTP)', url: 'https://book.systemsapproach.org/applications/traditional.html' },
  ],
});

window.LESSONS.push({
  id: 'http2',
  step: 10,
  title: 'HTTP/2: many requests on one connection',
  summary: 'A product page needs 40 small images: HTTP/2 sends all 40 requests at once as streams on one TCP connection, compresses repeated headers, but stalls every stream when one TCP packet is lost.',
  nodes: [
    { id: 'br', label: 'Ana\'s browser', sub: 'needs 40 images', kind: 'user', icon: 'laptop', x: 130, y: 200, w: 190 },
    { id: 'srv', label: 'shop.example', sub: 'HTTP/2 server', kind: 'external', tag: 'server', icon: 'server', x: 820, y: 200, w: 200 },
    { id: 'hp', label: 'HPACK table', sub: 'user-agent, cookie, accept… (stored once)', kind: 'note', x: 480, y: 450, w: 300, appear: 3 },
  ],
  edges: [
    { id: 'req', from: 'br', to: 'srv', label: '6 connections', bend: -70 },
    { id: 'res', from: 'srv', to: 'br', label: 'images', bend: -70 },
  ],
  steps: [
    {
      title: 'HTTP/1.1: 40 images, 7 rounds',
      text: [
        'A product page lists 40 small images. Over HTTP/1.1 the browser can have 6 requests in flight, one per connection, so it needs 7 rounds.',
        'At 100 ms RTT that is about 700 ms of mostly <b>waiting</b> (toy: tiny images, no server time).',
      ],
      focus: ['br', 'srv', 'req', 'res'],
      flows: [
        { edge: 'req', label: '6 requests', count: 3 },
        { edge: 'res', label: '6 images', tone: 'warn', delay: 1.6, count: 3 },
      ],
      metrics: [{ label: 'Rounds', value: '7', tone: 'bad' }, { label: 'Time', value: '~700 ms', tone: 'bad' }],
    },
    {
      title: 'One connection, many streams',
      text: [
        'HTTP/2 uses one TCP connection and gives each request its own <b>stream</b>, numbered 1, 3, 5… (odd numbers for the client).',
        'All 40 requests go out at once, without waiting for any reply.',
      ],
      focus: ['br', 'srv', 'req'],
      flows: [
        { edge: 'req', label: 'stream 1' },
        { edge: 'req', label: 'stream 3', delay: 0.5 },
        { edge: 'req', label: 'stream 5', delay: 1.0 },
        { edge: 'req', label: '… stream 79', delay: 1.5 },
      ],
      labels: { req: '1 connection' },
      subs: { br: '40 streams open' },
      metrics: [{ label: 'Connections', value: '1', tone: 'good' }, { label: 'Requests in flight', value: '40', tone: 'good' }],
    },
    {
      title: 'Binary frames, interleaved',
      text: [
        'Everything travels as binary <b>frames</b>: HEADERS and DATA, each tagged with its stream number. The server interleaves frames from many images on the same connection.',
        'All 40 arrive in about one round trip plus transfer time.',
      ],
      focus: ['br', 'srv', 'res', 'req'],
      flows: [
        { edge: 'res', label: 'DATA s1', tone: 'good' },
        { edge: 'res', label: 'DATA s7', tone: 'good', delay: 0.3 },
        { edge: 'res', label: 'DATA s3', tone: 'good', delay: 0.6 },
        { edge: 'res', label: 'DATA s5', tone: 'good', delay: 0.9 },
      ],
      states: { br: 'good' },
      subs: { br: '40 images loaded' },
      metrics: [{ label: 'Time', value: '~100 ms + transfer', tone: 'good' }],
    },
    {
      title: 'HPACK: send repeated headers once',
      text: [
        'Each request repeats the same headers: user-agent, cookies, accept. That can be 700 bytes, 40 times over.',
        '<b>HPACK</b> keeps a table on both ends: a header seen before is sent as a short index, so most requests shrink to a few dozen bytes.',
      ],
      focus: ['hp', 'req', 'br', 'srv'],
      flows: [
        { edge: 'req', label: '700 B (first)', tone: 'warn' },
        { edge: 'req', label: '~30 B', tone: 'good', delay: 0.6, count: 3 },
      ],
      states: { hp: 'pulse' },
      metrics: [{ label: 'First request', value: '~700 B', tone: 'warn' }, { label: 'Later ones', value: '~30 B', tone: 'good' }],
    },
    {
      title: 'One lost packet stalls every stream',
      text: [
        'The catch: under HTTP/2 there is still one TCP byte stream. If one packet of image 4 (stream 7) is lost, TCP holds back every byte after it until the resend arrives.',
        'Frames for other images that already arrived sit undelivered: TCP <b>head-of-line blocking</b>.',
      ],
      focus: ['br', 'srv', 'res'],
      flows: [
        { edge: 'res', label: 's7 lost', tone: 'bad' },
        { edge: 'res', label: 's9 held', tone: 'warn', delay: 0.4 },
        { edge: 'res', label: 's11 held', tone: 'warn', delay: 0.8 },
      ],
      states: { br: 'bad' },
      subs: { br: 'waiting for 1 resend' },
      callout: { node: 'br', text: 'TCP: bytes after the gap wait', below: true },
      metrics: [{ label: 'Streams blocked', value: 'all', tone: 'bad' }, { label: 'Extra wait', value: '≥ 1 RTT', tone: 'bad' }],
      takeaway: 'HTTP/2 fixed head-of-line blocking in HTTP, not in TCP underneath.',
    },
  ],
  quiz: [
    {
      q: 'Why can HTTP/2 send 40 requests at once on one connection while HTTP/1.1 cannot?',
      options: ['HTTP/2 uses UDP', 'Each request is a separate stream whose frames carry a stream ID, so replies can interleave', 'HTTP/2 servers are faster'],
      answer: 1,
      why: 'Stream IDs let both sides mix frames from many requests on one connection and still sort them out.',
    },
    {
      q: 'On a lossy mobile link, HTTP/2 sometimes does worse than HTTP/1.1 with 6 connections. Why?',
      options: ['HPACK breaks on loss', 'One lost packet blocks all streams on the single TCP connection; with 6 connections it blocks only one', 'HTTP/2 disables retransmission'],
      answer: 1,
      why: 'TCP delivers bytes in order. With everything on one connection, a single loss stalls every stream.',
    },
  ],
  readMore: [
    { title: 'RFC 9113: HTTP/2', url: 'https://www.rfc-editor.org/rfc/rfc9113' },
    { title: 'Traditional applications (HTTP)', url: 'https://book.systemsapproach.org/applications/traditional.html' },
  ],
});

window.LESSONS.push({
  id: 'http3-quic',
  step: 10,
  title: 'HTTP/3 and QUIC',
  summary: 'Ana\'s phone loads shop.example over QUIC: one round trip to connect (zero on resume), a lost packet only delays its own stream, and the connection survives the switch from café Wi-Fi to 4G.',
  nodes: [
    { id: 'ph', label: 'Ana\'s phone', sub: 'HTTP/3', kind: 'user', icon: 'mobile', x: 120, y: 270, w: 180 },
    { id: 'wifi', label: 'Café Wi-Fi', sub: 'phone is 192.0.2.44', kind: 'infra', tag: 'network', icon: 'network', x: 450, y: 110, w: 240 },
    { id: 'lte', label: '4G network', sub: 'phone is 198.51.100.77', kind: 'infra', tag: 'network', icon: 'wave', x: 450, y: 440, w: 240, appear: 4 },
    { id: 'srv', label: 'shop.example', sub: 'QUIC · UDP 443', kind: 'external', tag: 'server', icon: 'server', x: 820, y: 270, w: 190 },
  ],
  edges: [
    { id: 'p-w', from: 'ph', to: 'wifi', label: 'UDP' },
    { id: 'w-s', from: 'wifi', to: 'srv', label: 'UDP' },
    { id: 'p-l', from: 'ph', to: 'lte', label: 'UDP', appear: 4 },
    { id: 'l-s', from: 'lte', to: 'srv', label: 'UDP', appear: 4 },
  ],
  steps: [
    {
      title: 'QUIC: transport rebuilt on UDP',
      text: [
        '<b>QUIC</b> runs over UDP port 443 and does the transport work itself: reliable delivery, streams and congestion control, all encrypted. HTTP/3 is HTTP on top of it.',
        'Building it on UDP let it ship in apps and browsers without changing every router and kernel.',
      ],
      focus: ['ph', 'wifi', 'srv', 'p-w', 'w-s'],
      flows: [
        { edge: 'p-w', label: 'QUIC' },
        { edge: 'w-s', label: 'QUIC', delay: 0.8 },
      ],
      metrics: [{ label: 'Runs on', value: 'UDP 443', tone: 'info' }, { label: 'Encrypted', value: 'always', tone: 'good' }],
    },
    {
      title: 'One handshake instead of two',
      text: [
        'TCP + TLS 1.3 needs two round trips before a request: one for TCP, one for TLS. QUIC carries the TLS 1.3 messages inside its own handshake, so connection and keys take <b>one round trip</b>.',
      ],
      focus: ['ph', 'wifi', 'srv', 'p-w', 'w-s'],
      flows: [
        { edge: 'p-w', label: 'Initial + ClientHello' },
        { edge: 'w-s', label: 'Initial + ClientHello', delay: 0.8 },
        { edge: 'w-s', label: 'ServerHello', tone: 'good', reverse: true, delay: 1.8 },
      ],
      states: { srv: 'good' },
      metrics: [{ label: 'TCP + TLS 1.3', value: '2 RTT', tone: 'warn' }, { label: 'QUIC', value: '1 RTT', tone: 'good' }],
    },
    {
      title: '0-RTT on a return visit',
      text: [
        'Ana visited yesterday, so her phone kept a resumption ticket. It sends the GET in its very first packet: <b>0-RTT</b>.',
        'The catch: an attacker could replay that early data, so servers only accept it for safe requests like GET.',
      ],
      focus: ['ph', 'wifi', 'srv', 'p-w', 'w-s'],
      flows: [
        { edge: 'p-w', label: 'hello + GET' },
        { edge: 'w-s', label: 'hello + GET', delay: 0.8 },
        { edge: 'w-s', label: 'page', tone: 'good', reverse: true, delay: 1.8 },
      ],
      states: { ph: 'good' },
      subs: { ph: 'resumed · 0-RTT' },
      metrics: [{ label: 'Wait before request', value: '0 RTT', tone: 'good' }],
    },
    {
      title: 'A loss only stalls its own stream',
      text: [
        'The page fetches CSS on stream 0, a script on stream 4 and an image on stream 8. One packet of the image is lost.',
        'QUIC numbers and resends per stream, so streams 0 and 4 are delivered at once: each stream is <b>independent</b>. Only the image waits.',
      ],
      focus: ['ph', 'wifi', 'srv', 'p-w', 'w-s'],
      flows: [
        { edge: 'w-s', label: 'stream 0', tone: 'good', reverse: true },
        { edge: 'w-s', label: 'stream 4', tone: 'good', reverse: true, delay: 0.4 },
        { edge: 'w-s', label: 'stream 8 lost', tone: 'bad', reverse: true, delay: 0.8 },
        { edge: 'p-w', label: 'CSS, JS ✓', tone: 'good', reverse: true, delay: 1.4 },
      ],
      states: { ph: 'good' },
      subs: { ph: 'CSS ✓ JS ✓ image…' },
      metrics: [{ label: 'Streams blocked', value: '1 of 3', tone: 'good' }],
    },
    {
      title: 'Leaving the café: the connection survives',
      text: [
        'Ana walks out; her phone switches to 4G and gets a new IP address. A TCP connection, tied to the old address and port, would break.',
        'QUIC packets carry a <b>connection ID</b>, so after a quick check of the new path the server keeps going on the same connection.',
      ],
      focus: ['ph', 'lte', 'srv', 'p-l', 'l-s', 'wifi'],
      flows: [
        { edge: 'p-l', label: 'conn ID 7f3a', tone: 'good' },
        { edge: 'l-s', label: 'conn ID 7f3a', tone: 'good', delay: 0.8 },
      ],
      states: { wifi: 'bad', ph: 'good', srv: 'good' },
      subs: { wifi: 'out of range', ph: 'same connection' },
      metrics: [{ label: 'New IP', value: '198.51.100.77', tone: 'info' }, { label: 'Reconnect', value: 'none', tone: 'good' }],
      takeaway: 'QUIC: 1-RTT setup, per-stream loss recovery, connections that survive a network switch.',
    },
  ],
  quiz: [
    {
      q: 'Over a 100 ms RTT path, how long before the first HTTP request can be sent on a brand-new connection?',
      options: ['TCP + TLS 1.3: 100 ms; QUIC: 0 ms', 'TCP + TLS 1.3: 200 ms; QUIC: 100 ms', 'Both: 200 ms', 'TCP + TLS 1.3: 300 ms; QUIC: 200 ms'],
      answer: 1,
      why: 'TCP needs one round trip and TLS 1.3 another. QUIC combines them into one. 0-RTT only applies when resuming an earlier session.',
    },
    {
      q: 'Why does a QUIC connection survive a switch from Wi-Fi to 4G while a TCP connection does not?',
      options: ['QUIC packets carry a connection ID instead of relying on the IP/port tuple', 'The 4G network forwards the old IP', 'QUIC reconnects so fast nobody notices'],
      answer: 0,
      why: 'TCP identifies a connection by addresses and ports, which change. QUIC finds the connection by its ID and validates the new path.',
    },
  ],
  readMore: [
    { title: 'RFC 9000: QUIC', url: 'https://www.rfc-editor.org/rfc/rfc9000' },
    { title: 'RFC 9114: HTTP/3', url: 'https://www.rfc-editor.org/rfc/rfc9114' },
  ],
});
