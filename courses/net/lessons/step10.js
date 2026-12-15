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
        'On one connection responses come back strictly in order. If /products takes 800 ms to build, the logo behind it waits too, even though it is ready.',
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
  summary: 'A cold load of shop.example at 100 ms RTT spends 400 ms on DNS, TCP, TLS and the HTML request before any content arrives; a nearby CDN edge cuts that to tens of milliseconds.',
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
