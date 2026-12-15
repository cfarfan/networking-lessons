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
      title: 'Wi-Fi drops: reconnect where you left off',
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
