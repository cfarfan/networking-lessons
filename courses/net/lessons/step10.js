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
