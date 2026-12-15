// Step 12: Services Talking to Each Other
window.LESSONS.push({
  id: 'rpc-vs-rest',
  step: 12,
  title: 'RPC vs REST, and what the network adds',
  summary: 'A checkout service charges a card through the payments service; a lost reply and a blind retry charge the customer twice, until an idempotency key makes retries safe.',
  nodes: [
    { id: 'style', label: 'RPC: payments.Charge(881, $40)', sub: 'REST: POST /charges {order: 881}', kind: 'note', x: 470, y: 90, w: 340 },
    { id: 'checkout', label: 'Checkout service', sub: 'order 881 · $40', kind: 'service', icon: 'cart', x: 140, y: 300, w: 210 },
    { id: 'pay', label: 'Payments service', sub: 'charges cards', kind: 'service', icon: 'card', x: 800, y: 300, w: 210 },
    { id: 'db', label: 'Charges table', sub: 'empty', kind: 'data', icon: 'database', x: 800, y: 465, w: 210, appear: 1 },
  ],
  edges: [
    { id: 'c-p', from: 'checkout', to: 'pay', label: 'Charge', bend: -40 },
    { id: 'p-c', from: 'pay', to: 'checkout', label: 'result', bend: -40 },
    { id: 'p-d', from: 'pay', to: 'db', label: 'insert', appear: 1 },
  ],
  steps: [
    {
      title: 'A call that looks local',
      text: [
        'Checkout needs to charge $40 for order 881. With <b>RPC</b> (remote procedure call) the code says <code>payments.Charge(881, 40)</code>, as if the function lived in the same program.',
        'REST says the same thing as a resource: <code>POST /charges</code>. Either way, the request crosses a network.',
      ],
      focus: ['style', 'checkout', 'pay', 'c-p', 'p-c'],
      flows: [{ edge: 'c-p', label: 'Charge' }, { edge: 'p-c', label: 'ok', tone: 'good', delay: 1.0 }],
      metrics: [{ label: 'Local call', value: '~50 ns', tone: 'info' }, { label: 'Network call', value: '~2 ms', tone: 'warn' }],
    },
    {
      title: 'The reply gets lost',
      text: [
        'This time payments charges the card and saves it, but the reply is lost on the way back. After its 2 s <b>timeout</b>, checkout gives up waiting.',
        'Was the request lost, is payments slow, or did the reply vanish? From checkout\'s side the three look exactly the same.',
      ],
      focus: ['checkout', 'pay', 'db', 'c-p', 'p-d', 'p-c'],
      flows: [{ edge: 'c-p', label: 'Charge' }, { edge: 'p-d', label: '$40', tone: 'good', delay: 0.8 }, { edge: 'p-c', label: 'ok (lost)', tone: 'bad', delay: 1.5 }],
      states: { checkout: 'warn' },
      subs: { db: 'order 881: $40' },
      callout: { node: 'checkout', text: 'timeout after 2 s: charged or not?', below: true },
      metrics: [{ label: 'Timeout', value: '2 s', tone: 'warn' }],
    },
    {
      title: 'A blind retry charges twice',
      text: [
        'Checkout retries the same call. Payments has no way to know it\'s a repeat, so it charges the card again.',
        'A local function runs once; a remote one can run <b>zero, one or two times</b>. The customer now pays $80.',
      ],
      focus: ['checkout', 'pay', 'db', 'c-p', 'p-d', 'p-c'],
      flows: [{ edge: 'c-p', label: 'retry' }, { edge: 'p-d', label: '$40 again', tone: 'bad', delay: 0.8 }, { edge: 'p-c', label: 'ok', tone: 'good', delay: 1.5 }],
      states: { db: 'bad', pay: 'bad' },
      subs: { db: 'order 881: $40, $40' },
      metrics: [{ label: 'Charged', value: '$80', tone: 'bad' }],
    },
    {
      title: 'An idempotency key makes the retry safe',
      text: [
        'Now checkout makes up a unique <b>idempotency key</b>, 7f3c, once per order, and sends it with every attempt.',
        'Payments saves the key with the result. When the retry arrives with 7f3c again, it returns the saved result and charges nothing.',
      ],
      focus: ['checkout', 'pay', 'db', 'c-p', 'p-d', 'p-c'],
      flows: [{ edge: 'c-p', label: 'retry · key 7f3c' }, { edge: 'p-d', label: '7f3c seen?', tone: 'info', delay: 0.8 }, { edge: 'p-c', label: 'same result', tone: 'good', delay: 1.6 }],
      labels: { 'c-p': 'Charge + key' },
      states: { db: 'good', checkout: 'good' },
      subs: { db: '7f3c → order 881: $40' },
      metrics: [{ label: 'Charged', value: '$40', tone: 'good' }],
    },
    {
      title: 'Retry with backoff, within a budget',
      text: [
        'Retries should wait longer each time, about 100 ms, 200 ms, then 400 ms with some randomness, and stop after 3 tries. That is <b>backoff</b>.',
        'It gives a struggling service room to recover instead of hammering it.',
      ],
      focus: ['checkout', 'pay', 'c-p', 'p-c'],
      flows: [
        { edge: 'c-p', label: 'try 1', tone: 'warn' },
        { edge: 'c-p', label: 'try 2 (+200 ms)', tone: 'warn', delay: 1.0 },
        { edge: 'p-c', label: 'ok', tone: 'good', delay: 2.2 },
      ],
      states: { checkout: 'good', pay: 'good' },
      metrics: [{ label: 'Backoff', value: '100 → 200 → 400 ms', tone: 'info' }, { label: 'Max tries', value: '3', tone: 'info' }],
      takeaway: 'A remote call can time out, fail halfway or run twice: set timeouts, retry with backoff, and make retries idempotent.',
    },
  ],
  quiz: [
    {
      q: 'A call to "send shipping label" times out. What does the caller actually know?',
      options: ['The label was not sent', 'The label was sent', 'Nothing for sure: it may or may not have run', 'The network is down'],
      answer: 2,
      why: 'A timeout only says no reply came in time. The request may be lost, still running, or done with its reply lost.',
    },
    {
      q: 'Which request is safe to retry blindly without an idempotency key?',
      options: ['POST /charges (charge $40)', 'GET /orders/881', 'POST /emails (send a receipt)', 'POST /transfers ($100 to Ben)'],
      answer: 1,
      why: 'Reading an order changes nothing, so running it twice is harmless. Charges, emails and transfers repeat their effect on each run.',
    },
  ],
  readMore: [
    { title: 'Remote procedure call', url: 'https://book.systemsapproach.org/e2e/rpc.html' },
  ],
});
