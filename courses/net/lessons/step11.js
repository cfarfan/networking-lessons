// Step 11: Real-Time and Streaming
window.LESSONS.push({
  id: 'polling-sse',
  step: 11,
  title: 'When the server has news: polling, long polling, SSE',
  summary: 'A delivery-tracking page with 10,000 viewers moves from asking every 5 seconds to one open stream that the server writes into.',
  nodes: [
    { id: 'ana', label: 'Ana\'s browser', sub: 'tracking order #881', kind: 'user', icon: 'laptop', x: 140, y: 320, w: 200 },
    { id: 'server', label: 'Tracking server', sub: '10,000 viewers', kind: 'service', icon: 'server', x: 790, y: 320, w: 200 },
    { id: 'courier', label: 'Courier app', sub: 'new position each minute', kind: 'client', icon: 'car', x: 790, y: 110, w: 240 },
  ],
  edges: [
    { id: 'a-s', from: 'ana', to: 'server', label: 'GET /status', bend: -50 },
    { id: 's-a', from: 'server', to: 'ana', label: 'no change', bend: -50 },
    { id: 'c-s', from: 'courier', to: 'server', label: 'position' },
  ],
  steps: [
    {
      title: 'Polling: "anything new?" every 5 s',
      text: [
        'Ana watches her parcel. The page uses <b>polling</b>: every 5 seconds it sends a fresh request and asks for the status.',
        'The courier only moves the pin once a minute, so 11 of every 12 answers say "no change". With 10,000 viewers that is 2,000 requests a second, mostly wasted.',
      ],
      focus: ['ana', 'server', 'a-s', 's-a'],
      flows: [{ edge: 'a-s', label: 'GET' }, { edge: 's-a', label: 'no change', tone: 'warn', delay: 0.9 }],
      metrics: [{ label: 'Requests', value: '2,000 / s', tone: 'bad' }, { label: 'With news', value: '1 in 12', tone: 'warn' }],
    },
    {
      title: 'News waits for the next poll',
      text: [
        'When the courier does send a position, the server can\'t tell Ana. It must wait until her next request arrives, up to 5 s later (2.5 s on average).',
        'Polling every 1 s would cut the wait, but multiply the load by five: 10,000 requests a second. That trade-off is the <b>polling tax</b>.',
      ],
      focus: ['courier', 'server', 'ana', 'c-s', 'a-s', 's-a'],
      flows: [{ edge: 'c-s', label: 'pos' }, { edge: 'a-s', label: 'GET', delay: 1.4 }, { edge: 's-a', label: 'new pos', tone: 'good', delay: 2.3 }],
      labels: { 's-a': 'new pos' },
      states: { server: 'warn' },
      metrics: [{ label: 'Delay', value: 'up to 5 s', tone: 'warn' }, { label: 'Poll every 1 s', value: '10,000 / s', tone: 'bad' }],
    },
    {
      title: 'Long polling: hold the request open',
      text: [
        'With <b>long polling</b> the server doesn\'t answer "no change". It keeps the request open until there is news, or until a timeout such as 30 s.',
        'The moment Ana gets an answer, her page asks again. News arrives almost instantly, and requests drop to about 330 a second.',
      ],
      focus: ['ana', 'server', 'courier', 'a-s', 's-a', 'c-s'],
      flows: [{ edge: 'a-s', label: 'GET (held)' }, { edge: 'c-s', label: 'pos', delay: 1.2 }, { edge: 's-a', label: 'new pos', tone: 'good', delay: 2.1 }],
      labels: { 'a-s': 'GET, held' },
      callout: { node: 'server', text: '10,000 requests waiting · answer on news or after 30 s', below: true },
      metrics: [{ label: 'Requests', value: '~330 / s', tone: 'good' }, { label: 'Delay', value: '~0 s', tone: 'good' }],
    },
    {
      title: 'Server-Sent Events: one response that never ends',
      text: [
        'With <b>Server-Sent Events</b> (SSE) the browser sends one GET and the server answers with <code>text/event-stream</code>, then keeps writing.',
        'Each event is a few text lines with an <code>id</code> and <code>data</code>. One request per viewer, for as long as the page is open.',
      ],
      focus: ['ana', 'server', 'courier', 's-a', 'c-s'],
      flows: [
        { edge: 'c-s', label: 'pos' },
        { edge: 's-a', label: 'id: 41', tone: 'good', delay: 0.8 },
        { edge: 's-a', label: 'id: 42', tone: 'good', delay: 1.8 },
      ],
      labels: { 'a-s': 'GET, once', 's-a': 'event stream' },
      states: { server: 'good' },
      callout: { node: 'ana', text: 'id: 42 · data: {"lat":-12.05,"eta":"7 min"}', below: true },
      metrics: [{ label: 'Requests', value: '1 per viewer', tone: 'good' }, { label: 'Open streams', value: '10,000', tone: 'info' }],
    },
    {
      title: 'The connection drops: pick up where you left off',
      text: [
        'Ana\'s train enters a tunnel and the stream breaks. The browser\'s EventSource reconnects by itself a few seconds later.',
        'It sends <b>Last-Event-ID</b>: 42, so the server replays event 43, which Ana missed, then carries on.',
      ],
      focus: ['ana', 'server', 'a-s', 's-a'],
      flows: [{ edge: 'a-s', label: 'Last-Event-ID: 42', tone: 'info' }, { edge: 's-a', label: 'id: 43', tone: 'good', delay: 1.0 }],
      labels: { 'a-s': 'reconnect' },
      states: { ana: 'warn' },
      metrics: [{ label: 'Missed events', value: '0', tone: 'good' }],
      takeaway: 'Polling asks, long polling waits, SSE streams. For server-to-browser news, SSE is the simplest that\'s live.',
    },
  ],
  quiz: [
    {
      q: 'A stock page polls every 2 s for 6,000 viewers, but prices change once every 20 s. Roughly how many requests a second carry no news?',
      options: ['300', '2,700', '3,000', '6,000'],
      answer: 1,
      why: '6,000 viewers / 2 s = 3,000 requests a second. Only 1 poll in 10 sees a change, so about 2,700 a second come back empty.',
    },
    {
      q: 'An SSE stream drops after event 118. What lets the server avoid losing events 119 and 120?',
      options: ['The browser resends its last GET body', 'The browser reconnects with Last-Event-ID: 118', 'TCP retransmits the lost events after the reconnect', 'The server switches to long polling'],
      answer: 1,
      why: 'EventSource reconnects on its own and sends the last id it saw; the server replays everything after it. A new TCP connection cannot retransmit data from the old one.',
    },
  ],
  readMore: [
    { title: 'HTML standard: Server-Sent Events', url: 'https://html.spec.whatwg.org/multipage/server-sent-events.html' },
  ],
});

window.LESSONS.push({
  id: 'websockets',
  step: 11,
  title: 'WebSockets',
  summary: 'A team chat app keeps 50,000 two-way connections open: one HTTP upgrade, then frames both ways, pings to stay alive, and careful reconnects when a server is replaced.',
  nodes: [
    { id: 'ben', label: 'Ben\'s laptop', sub: 'chat tab open', kind: 'user', icon: 'laptop', x: 115, y: 110, w: 180 },
    { id: 'ana', label: 'Ana\'s phone', sub: 'same channel', kind: 'user', icon: 'mobile', x: 115, y: 450, w: 180 },
    { id: 'lb', label: 'Load balancer', sub: 'one socket, one server', kind: 'infra', icon: 'split', x: 470, y: 280, w: 200 },
    { id: 'ws1', label: 'Chat server A', sub: '25,000 open sockets', kind: 'service', icon: 'server', x: 830, y: 110, w: 210 },
    { id: 'ws2', label: 'Chat server A\'', sub: 'new version, empty', kind: 'service', icon: 'server', x: 830, y: 450, w: 210, appear: 3 },
  ],
  edges: [
    { id: 'b-l', from: 'ben', to: 'lb', label: 'GET + Upgrade' },
    { id: 'a-l', from: 'ana', to: 'lb', label: 'socket' },
    { id: 'l-1', from: 'lb', to: 'ws1', label: 'same socket' },
    { id: 'l-2', from: 'lb', to: 'ws2', label: 'reconnect', appear: 3 },
  ],
  steps: [
    {
      title: 'It starts as an HTTP request',
      text: [
        'Ben opens the chat. His browser sends an ordinary GET with <code>Upgrade: websocket</code>, asking to change protocols on this connection.',
        'The server agrees with <b>101 Switching Protocols</b>. From now on the TCP connection is no longer HTTP: it carries WebSocket frames.',
      ],
      focus: ['ben', 'lb', 'ws1', 'b-l', 'l-1'],
      flows: [
        { edge: 'b-l', label: 'Upgrade' }, { edge: 'l-1', label: 'Upgrade', delay: 0.7 },
        { edge: 'l-1', label: '101', tone: 'good', reverse: true, delay: 1.5 }, { edge: 'b-l', label: '101', tone: 'good', reverse: true, delay: 2.2 },
      ],
      callout: { node: 'ws1', text: 'HTTP/1.1 101 Switching Protocols', below: true },
      metrics: [{ label: 'Open sockets', value: '50,000', tone: 'info' }, { label: 'Per server', value: '25,000', tone: 'info' }],
    },
    {
      title: 'Now both sides can talk any time',
      text: [
        'Ben types "deploy done?". It travels as one small <b>frame</b>, with only 2–14 bytes of header, no new request.',
        'The server pushes it straight down Ana\'s open socket. Neither side has to ask first: the channel is two-way.',
      ],
      focus: ['ben', 'ana', 'lb', 'ws1', 'b-l', 'a-l', 'l-1'],
      flows: [
        { edge: 'b-l', label: 'frame' }, { edge: 'l-1', label: 'frame', delay: 0.6 },
        { edge: 'l-1', label: 'push', tone: 'good', reverse: true, delay: 1.3 }, { edge: 'a-l', label: 'push', tone: 'good', reverse: true, delay: 1.9 },
      ],
      labels: { 'b-l': 'frames' },
      states: { ana: 'good' },
      callout: { node: 'ana', text: 'Ben: deploy done?', below: true },
    },
    {
      title: 'Quiet sockets get cut, so ping',
      text: [
        'Ana reads but says nothing for minutes. NAT boxes and proxies drop connections that look idle, often after about 60 s, and neither end is told.',
        'So the server sends a <b>ping</b> frame every 30 s and the phone answers with a pong. The traffic keeps the path open and proves the peer is alive.',
      ],
      focus: ['ana', 'lb', 'ws1', 'a-l', 'l-1'],
      flows: [
        { edge: 'l-1', label: 'ping', tone: 'info', reverse: true }, { edge: 'a-l', label: 'ping', tone: 'info', reverse: true, delay: 0.6 },
        { edge: 'a-l', label: 'pong', tone: 'good', delay: 1.4 }, { edge: 'l-1', label: 'pong', tone: 'good', delay: 2.0 },
      ],
      metrics: [{ label: 'Ping every', value: '30 s', tone: 'good' }, { label: 'Idle cut-off', value: '~60 s', tone: 'warn' }],
    },
    {
      title: 'Each socket is pinned to one server',
      text: [
        'Time to deploy server A. Its 25,000 sockets live on that machine; the load balancer can\'t move them to another one.',
        'So A <b>drains</b>: it stops taking new sockets and sends each client a Close frame (code 1001, "going away"). A new copy, A\', is ready.',
      ],
      focus: ['ws1', 'ws2', 'lb', 'l-1', 'b-l', 'a-l'],
      flows: [
        { edge: 'l-1', label: 'Close 1001', tone: 'warn', reverse: true },
        { edge: 'b-l', label: 'Close', tone: 'warn', reverse: true, delay: 0.7 },
        { edge: 'a-l', label: 'Close', tone: 'warn', reverse: true, delay: 0.7 },
      ],
      states: { ws1: 'warn' },
      subs: { ws1: 'draining' },
      metrics: [{ label: 'Clients to move', value: '25,000', tone: 'warn' }],
    },
    {
      title: 'Reconnect with backoff and jitter',
      text: [
        'If 25,000 clients reconnect in the same second, A\' is flooded. Each client waits a random 0–5 s before reconnecting, and doubles that limit after each failure: 10 s, 20 s…',
        'That is <b>exponential backoff with jitter</b>. The reconnects spread out and A\' fills smoothly.',
      ],
      focus: ['ben', 'ana', 'lb', 'ws2', 'b-l', 'a-l', 'l-2'],
      flows: [
        { edge: 'a-l', label: 'retry +0.4 s', tone: 'good' }, { edge: 'b-l', label: 'retry +1.7 s', tone: 'good', delay: 1.0 },
        { edge: 'l-2', label: 'Upgrade', tone: 'good', delay: 0.7, count: 2 },
      ],
      labels: { 'a-l': 'reconnect', 'b-l': 'reconnect' },
      states: { ws2: 'good' },
      subs: { ws2: '25,000 open sockets', ws1: 'empty, safe to stop' },
      metrics: [{ label: 'All at once', value: '25,000 / s', tone: 'bad' }, { label: 'With jitter', value: '~5,000 / s', tone: 'good' }],
      takeaway: 'Long-lived sockets need keepalives, graceful drains and jittered reconnects.',
    },
  ],
  quiz: [
    {
      q: 'A WebSocket chat works in the office but phones on mobile data silently stop getting messages after a minute of quiet. What is the most likely fix?',
      options: ['Switch the server to HTTP/2', 'Send ping/pong frames every 20–30 s', 'Use a bigger TCP window', 'Open a new socket for every message'],
      answer: 1,
      why: 'A middlebox dropped the idle connection without telling either side. Regular pings keep it active and reveal dead peers quickly.',
    },
    {
      q: 'Why do clients add random jitter to their reconnect delay?',
      options: ['To make the WebSocket handshake more secure', 'So thousands of clients cut off at the same moment do not all reconnect in the same instant', 'Because browsers block reconnecting sooner than 5 s', 'To keep the connection pinned to the old server'],
      answer: 1,
      why: 'Clients disconnected together would retry together. Randomness spreads the herd over time, so the new server isn\'t knocked over.',
    },
  ],
  readMore: [
    { title: 'RFC 6455: The WebSocket protocol', url: 'https://www.rfc-editor.org/rfc/rfc6455' },
  ],
});

window.LESSONS.push({
  id: 'streaming-backpressure',
  step: 11,
  title: 'Streaming a response, and backpressure',
  summary: 'A server streams a 4 GB file to a phone that reads 2 MB/s; without backpressure its memory climbs to 2 GB, with it memory stays flat.',
  nodes: [
    { id: 'file', label: 'Backup file', sub: '4 GB · disk 500 MB/s', kind: 'data', icon: 'file', x: 130, y: 120, w: 210 },
    { id: 'app', label: 'Download server', sub: 'memory: 50 MB', kind: 'service', icon: 'server', x: 480, y: 120, w: 210 },
    { id: 'buf', label: 'Socket buffer', sub: 'kernel · ~4 MB', kind: 'data', icon: 'memory', x: 480, y: 420, w: 200 },
    { id: 'ana', label: 'Ana\'s phone', sub: 'reads 2 MB/s on 4G', kind: 'user', icon: 'mobile', x: 855, y: 420, w: 190 },
  ],
  edges: [
    { id: 'f-a', from: 'file', to: 'app', label: 'read 64 KB' },
    { id: 'a-b', from: 'app', to: 'buf', label: 'write', bend: 45 },
    { id: 'b-p', from: 'buf', to: 'ana', label: 'data', bend: -30 },
    { id: 'p-b', from: 'ana', to: 'buf', label: 'ACKs', bend: -30, dashed: true, appear: 1 },
    { id: 'b-a', from: 'buf', to: 'app', label: 'full: wait', bend: 45, dashed: true, appear: 3 },
  ],
  steps: [
    {
      title: 'Send the body piece by piece',
      text: [
        'Ana downloads a 4 GB backup. The server never loads it whole: it reads 64 KB, writes it to the socket, reads the next piece. That is <b>streaming</b>.',
        'HTTP/1.1 uses chunked transfer when the size isn\'t known yet (an AI model\'s tokens); HTTP/2 sends DATA frames. Same idea.',
      ],
      focus: ['file', 'app', 'buf', 'ana', 'f-a', 'a-b', 'b-p'],
      flows: [{ edge: 'f-a', label: 'chunk' }, { edge: 'a-b', label: 'chunk', delay: 0.6 }, { edge: 'b-p', label: 'chunk', delay: 1.2 }],
      metrics: [{ label: 'File', value: '4 GB', tone: 'info' }, { label: 'Server memory', value: '50 MB', tone: 'good' }],
    },
    {
      title: 'The reader is 250× slower',
      text: [
        'The disk gives 500 MB/s; Ana\'s phone on 4G takes 2 MB/s. TCP\'s <b>receive window</b> tells the server how much more the phone can accept.',
        'Soon the window is full and the kernel\'s socket buffer, a few MB, is full too. Data can only leave as fast as Ana reads.',
      ],
      focus: ['buf', 'ana', 'b-p', 'p-b'],
      flows: [{ edge: 'b-p', label: 'segment' }, { edge: 'p-b', label: 'window: 0', tone: 'warn', delay: 1.0 }],
      states: { buf: 'warn', ana: 'warn' },
      subs: { buf: 'kernel · 4 MB, full' },
      metrics: [{ label: 'Disk', value: '500 MB/s', tone: 'info' }, { label: 'Phone', value: '2 MB/s', tone: 'warn' }],
    },
    {
      title: 'Ignore it, and memory explodes',
      text: [
        'A naive server keeps reading the file anyway and puts every chunk it can\'t send in an <b>unbounded queue</b> in its own memory.',
        'Four seconds later 2 GB is waiting in RAM. Ten slow downloads like Ana\'s and the process runs out of memory and is killed.',
      ],
      focus: ['file', 'app', 'f-a', 'a-b'],
      flows: [
        { edge: 'f-a', label: 'chunk', tone: 'bad', count: 3 },
        { edge: 'a-b', label: 'blocked', tone: 'warn', delay: 0.8 },
      ],
      states: { app: 'bad', buf: 'warn' },
      subs: { app: 'memory: 2 GB queued' },
      metrics: [{ label: 'Server memory', value: '2 GB', tone: 'bad' }, { label: '10 such users', value: 'out of memory', tone: 'bad' }],
      callout: { node: 'app', text: 'queue: 32,000 chunks and growing', below: false },
    },
    {
      title: 'Backpressure: the full buffer says "wait"',
      text: [
        'The fix is <b>backpressure</b>. When the socket buffer is full, a write blocks or returns "not now" (in Node, <code>write()</code> returns false).',
        'The server listens: it stops reading the file until the buffer drains. Nothing piles up in its memory.',
      ],
      focus: ['app', 'buf', 'b-a', 'a-b', 'file'],
      flows: [{ edge: 'b-a', label: 'pause', tone: 'warn' }],
      states: { app: 'good', buf: 'warn' },
      subs: { app: 'memory: 50 MB, paused' },
      metrics: [{ label: 'Server memory', value: '50 MB', tone: 'good' }],
    },
    {
      title: 'The slowest reader sets the pace',
      text: [
        'Ana\'s phone reads, ACKs open the window, the buffer drains and the server reads the next 64 KB. The whole chain runs at 2 MB/s, <b>end to end</b>.',
        'The same chain covers an AI token stream: a slow client slows the server\'s writes instead of filling its memory.',
      ],
      focus: ['file', 'app', 'buf', 'ana', 'f-a', 'a-b', 'b-p', 'p-b', 'b-a'],
      flows: [
        { edge: 'p-b', label: 'window open', tone: 'good' },
        { edge: 'b-a', label: 'drained', tone: 'good', delay: 0.6 },
        { edge: 'f-a', label: 'chunk', tone: 'good', delay: 1.2 },
        { edge: 'a-b', label: 'chunk', tone: 'good', delay: 1.8 },
      ],
      labels: { 'b-a': 'drained: go' },
      states: { app: 'good', buf: 'good', ana: 'good' },
      subs: { app: 'memory: 50 MB, flat', buf: 'kernel · ~4 MB' },
      metrics: [{ label: 'Server memory', value: '50 MB, flat', tone: 'good' }, { label: 'Speed', value: '2 MB/s end to end', tone: 'info' }],
      takeaway: 'Never buffer without a limit: when the reader is slow, pause the writer.',
    },
  ],
  quiz: [
    {
      q: 'A proxy reads from a fast backend and writes to slow clients. Its memory grows until it crashes. What is missing?',
      options: ['A larger TCP initial window', 'Backpressure: stop reading from the backend while the client socket is full', 'Chunked transfer encoding', 'More worker threads'],
      answer: 1,
      why: 'The proxy keeps accepting data it can\'t pass on. Pausing the read side when the write side is full keeps memory bounded.',
    },
  ],
  readMore: [
    { title: 'RFC 9113: HTTP/2', url: 'https://www.rfc-editor.org/rfc/rfc9113' },
  ],
});
