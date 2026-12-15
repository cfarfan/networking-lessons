// Step 12: Services Talking to Each Other
window.LESSONS.push({
  id: 'rpc-vs-rest',
  step: 12,
  title: 'RPC vs REST, and what the network adds',
  summary: 'A checkout service charges a card through the payments service; a lost reply and a blind retry charge the customer twice, until an idempotency key makes retries safe.',
  nodes: [
    { id: 'style', label: 'RPC: payments.Charge(881, 40)', sub: 'REST: POST /charges {order: 881}', kind: 'note', x: 470, y: 90, w: 340 },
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
        'Retries should wait longer each time, about 100 ms, 200 ms, then 400 ms with some randomness, and stop after 3 retries. That is <b>backoff</b>.',
        'It gives a struggling service room to recover instead of hammering it.',
      ],
      focus: ['checkout', 'pay', 'c-p', 'p-c'],
      flows: [
        { edge: 'c-p', label: 'try 1', tone: 'warn' },
        { edge: 'c-p', label: 'try 2 (+100 ms)', tone: 'warn', delay: 1.0 },
        { edge: 'p-c', label: 'ok', tone: 'good', delay: 2.2 },
      ],
      states: { checkout: 'good', pay: 'good' },
      metrics: [{ label: 'Backoff', value: '100 → 200 → 400 ms', tone: 'info' }, { label: 'Max retries', value: '3', tone: 'info' }],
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

window.LESSONS.push({
  id: 'grpc',
  step: 12,
  title: 'gRPC',
  summary: 'An order service calls inventory, which calls pricing: one .proto contract, generated code, compact binary messages over HTTP/2, and a 300 ms deadline that travels with the call.',
  nodes: [
    { id: 'proto', label: 'inventory.proto', sub: 'service Inventory { rpc Reserve }', kind: 'data', icon: 'file', tag: 'contract', x: 480, y: 85, w: 320 },
    { id: 'order', label: 'Order service', sub: 'written in Go', kind: 'service', icon: 'cart', x: 105, y: 270, w: 170 },
    { id: 'inv', label: 'Inventory', sub: 'written in Java', kind: 'service', icon: 'box', x: 480, y: 270, w: 170 },
    { id: 'price', label: 'Pricing', sub: 'written in Python', kind: 'service', icon: 'tag', x: 855, y: 270, w: 170 },
    { id: 'shapes', label: 'unary · server stream', sub: 'client stream · bidi stream', kind: 'note', x: 835, y: 455, w: 230, appear: 2 },
    { id: 'browser', label: 'Ana\'s browser', sub: 'shop.example', kind: 'user', icon: 'laptop', x: 115, y: 455, w: 190, appear: 4 },
    { id: 'proxy', label: 'gRPC-Web proxy', sub: 'translates for browsers', kind: 'infra', icon: 'split', x: 480, y: 455, w: 210, appear: 4 },
  ],
  edges: [
    { id: 'pr-o', from: 'proto', to: 'order', label: 'client stub', dashed: true },
    { id: 'pr-i', from: 'proto', to: 'inv', label: 'server code', dashed: true },
    { id: 'o-i', from: 'order', to: 'inv', label: 'Reserve', appear: 1 },
    { id: 'i-p', from: 'inv', to: 'price', label: 'GetPrice', appear: 2 },
    { id: 'b-x', from: 'browser', to: 'proxy', label: 'gRPC-Web', appear: 4 },
    { id: 'x-i', from: 'proxy', to: 'inv', label: 'gRPC', appear: 4 },
  ],
  steps: [
    {
      title: 'Start from the contract',
      text: [
        'The teams write one <b>.proto file</b>: the Inventory service, its <code>Reserve</code> method, and the exact fields of its request and reply.',
        'A compiler, <code>protoc</code>, generates a client stub in Go and a server skeleton in Java. Nobody hand-writes the networking code.',
      ],
      focus: ['proto', 'order', 'inv', 'pr-o', 'pr-i'],
      flows: [{ edge: 'pr-o', label: 'generate', tone: 'info' }, { edge: 'pr-i', label: 'generate', tone: 'info', delay: 0.4 }],
      metrics: [{ label: 'Languages', value: 'Go, Java, Python', tone: 'info' }],
    },
    {
      title: 'A unary call: binary over HTTP/2',
      text: [
        'Order calls <code>Reserve(sku "A-42", qty 2)</code>. The request is encoded as <b>Protobuf</b>: 8 bytes, where the same JSON would be 22.',
        'It travels as one stream on a long-lived HTTP/2 connection, so hundreds of calls share that connection at once.',
      ],
      focus: ['order', 'inv', 'o-i'],
      flows: [{ edge: 'o-i', label: 'Reserve' }, { edge: 'o-i', label: 'reply', tone: 'good', reverse: true, delay: 1.0 }],
      callout: { node: 'inv', text: '0a 04 41 2d 34 32 10 02 (8 bytes)', below: true },
      metrics: [{ label: 'Protobuf', value: '8 bytes', tone: 'good' }, { label: 'JSON', value: '22 bytes', tone: 'warn' }],
    },
    {
      title: 'Four shapes of call',
      text: [
        'Not every call is one request, one reply. Pricing offers <code>WatchPrice</code>, a <b>server stream</b>: one request, then a new message on each price change.',
        'gRPC also has client streams (many messages up, one reply) and bidirectional streams, all on the same HTTP/2 connection.',
      ],
      focus: ['inv', 'price', 'shapes', 'i-p'],
      flows: [
        { edge: 'i-p', label: 'WatchPrice' },
        { edge: 'i-p', label: '$19.90', tone: 'good', reverse: true, delay: 0.9 },
        { edge: 'i-p', label: '$18.50', tone: 'good', reverse: true, delay: 1.7 },
      ],
      labels: { 'i-p': 'WatchPrice' },
    },
    {
      title: 'The deadline travels with the call',
      text: [
        'Order gives the whole chain a <b>deadline</b> of 300 ms. Inventory spends 120 ms, then calls pricing with only the 180 ms that remain.',
        'Pricing is slow today. At 300 ms every hop gets DEADLINE_EXCEEDED and stops working on an answer nobody is waiting for.',
      ],
      focus: ['order', 'inv', 'price', 'o-i', 'i-p'],
      flows: [
        { edge: 'o-i', label: '300 ms' },
        { edge: 'i-p', label: '180 ms left', tone: 'warn', delay: 0.8 },
        { edge: 'i-p', label: 'DEADLINE_EXCEEDED', tone: 'bad', reverse: true, delay: 1.8 },
        { edge: 'o-i', label: 'DEADLINE_EXCEEDED', tone: 'bad', reverse: true, delay: 2.4 },
      ],
      labels: { 'i-p': 'GetPrice' },
      states: { price: 'bad', order: 'warn' },
      subs: { price: 'slow: 250 ms' },
      metrics: [{ label: 'Deadline', value: '300 ms', tone: 'info' }, { label: 'Left for pricing', value: '180 ms', tone: 'warn' }],
    },
    {
      title: 'Browsers need a translator',
      text: [
        'Browser code can\'t control HTTP/2 frames and trailers the way gRPC needs. So Ana\'s browser speaks <b>gRPC-Web</b> to a proxy, which turns it into real gRPC.',
        'gRPC-Web has no client or two-way streams; for a two-way browser channel, WebSockets remain the usual choice.',
      ],
      focus: ['browser', 'proxy', 'inv', 'b-x', 'x-i'],
      flows: [{ edge: 'b-x', label: 'gRPC-Web' }, { edge: 'x-i', label: 'gRPC', delay: 0.7 }, { edge: 'x-i', label: 'reply', tone: 'good', reverse: true, delay: 1.4 }],
      states: { proxy: 'good' },
      takeaway: 'gRPC: a .proto contract, generated code, binary messages on HTTP/2, deadlines that propagate.',
    },
  ],
  quiz: [
    {
      q: 'A gateway calls service A with a 500 ms deadline. A works for 350 ms, then calls B. How long can B take before the deadline is exceeded?',
      options: ['500 ms', 'About 150 ms', '350 ms', 'Unlimited: B has its own deadline'],
      answer: 1,
      why: 'The deadline is a point in time shared by the whole chain. Only the remaining 150 ms is left when B is called.',
    },
    {
      q: 'Why does a web page use gRPC-Web through a proxy instead of calling a gRPC server directly?',
      options: ['Browsers cannot send binary data', 'Browser APIs do not give the low-level HTTP/2 control (frames, trailers) gRPC needs', 'gRPC only works over UDP', 'Protobuf cannot be parsed in JavaScript'],
      answer: 1,
      why: 'fetch and XHR hide HTTP/2 framing and trailers. The proxy bridges a browser-friendly format to native gRPC.',
    },
  ],
  readMore: [
    { title: 'gRPC – introduction', url: 'https://grpc.io/docs/what-is-grpc/introduction/' },
  ],
});

window.LESSONS.push({
  id: 'protobuf-thrift',
  step: 12,
  title: 'Schemas that evolve: Protobuf vs Thrift',
  summary: 'During a rolling deploy, v1 and v2 of two services exchange order messages; numbered fields let old and new code read each other, until someone reuses a number.',
  nodes: [
    { id: 'schema', label: 'order.proto', sub: 'id = 1 · qty = 2', kind: 'data', icon: 'file', tag: 'schema', x: 480, y: 85, w: 380 },
    { id: 'cart', label: 'Cart service', sub: 'v1', kind: 'service', icon: 'cart', x: 125, y: 290, w: 190 },
    { id: 'ship', label: 'Shipping', sub: 'v1', kind: 'service', icon: 'box', x: 835, y: 290, w: 190 },
    { id: 'cartOld', label: 'Cart service', sub: 'v1, old instance', kind: 'service', icon: 'cart', x: 125, y: 460, w: 190, appear: 2, hide: 4 },
    { id: 'shipNew', label: 'Shipping', sub: 'v2, just deployed', kind: 'service', icon: 'box', x: 835, y: 460, w: 190, appear: 2, hide: 4 },
    { id: 'thrift', label: 'Thrift: 1: string id', sub: 'pick encoding and transport apart', kind: 'note', x: 480, y: 460, w: 340, appear: 4 },
  ],
  edges: [
    { id: 'c-s', from: 'cart', to: 'ship', label: 'Order message' },
    { id: 'o-n', from: 'cartOld', to: 'shipNew', label: 'Order (v1)', appear: 2 },
  ],
  steps: [
    {
      title: 'The wire carries numbers, not names',
      text: [
        'Cart sends Shipping an order. Its schema, written in an <b>IDL</b> (interface definition language), gives each field a number: id = 1, qty = 2.',
        'Those numbers, not the names, go on the wire with each value. That small detail is what lets a schema change safely.',
      ],
      focus: ['schema', 'cart', 'ship', 'c-s'],
      flows: [{ edge: 'c-s', label: '1:"881" 2:3' }],
      states: { ship: 'good' },
      callout: { node: 'ship', text: 'field 1 = id "881", field 2 = qty 3', below: true },
    },
    {
      title: 'New writer, old reader: skip what you don\'t know',
      text: [
        'The rolling deploy reaches Cart first. v2 adds <code>gift_note = 3</code> and sends it.',
        'Shipping is still v1 and has never heard of field 3. Each field carries its type and length, so v1 simply skips it: an <b>unknown field</b>, not an error.',
      ],
      focus: ['schema', 'cart', 'ship', 'c-s'],
      flows: [{ edge: 'c-s', label: '1 · 2 · 3:"Happy b-day"' }],
      subs: { schema: 'id = 1 · qty = 2 · gift_note = 3', cart: 'v2' },
      states: { ship: 'good', cart: 'good' },
      callout: { node: 'ship', text: 'field 3? unknown: skip its 13 bytes', below: true },
      metrics: [{ label: 'v2 → v1', value: 'works', tone: 'good' }],
    },
    {
      title: 'Old writer, new reader: use the default',
      text: [
        'Meanwhile a Cart instance not yet updated sends a v1 order to the new Shipping v2.',
        'Field 3 is missing, so v2 reads the <b>default</b>, an empty gift note. Both directions work, so the two versions can run side by side for the whole deploy.',
      ],
      focus: ['cartOld', 'shipNew', 'o-n'],
      flows: [{ edge: 'o-n', label: '1 · 2' }],
      states: { shipNew: 'good' },
      callout: { node: 'shipNew', text: 'gift_note missing → ""', below: true },
      metrics: [{ label: 'v2 → v1', value: 'works', tone: 'good' }, { label: 'v1 → v2', value: 'works', tone: 'good' }],
    },
    {
      title: 'Never reuse a number',
      text: [
        'Later someone deletes qty and gives its number 2 to a new text field, coupon. Old Shipping still thinks field 2 is qty.',
        'Now "SAVE10" arrives where a number belongs: the parse fails or the data is silently wrong. The fix is <code>reserved 2;</code> and a fresh number, <b>coupon = 4</b>.',
      ],
      focus: ['schema', 'cart', 'ship', 'c-s'],
      flows: [{ edge: 'c-s', label: '2:"SAVE10"', tone: 'bad' }],
      subs: { schema: 'id = 1 · coupon = 2 (reused!)' },
      states: { ship: 'bad', schema: 'bad' },
      callout: { node: 'ship', text: 'field 2 should be qty: wrong type', below: true },
      metrics: [{ label: 'Reused number', value: 'broken', tone: 'bad' }],
    },
    {
      title: 'Thrift: same rules, more knobs',
      text: [
        'Apache Thrift uses the same idea: <code>1: string id</code>, <code>2: i32 qty</code>. Add fields freely, never renumber or reuse.',
        'The difference: Thrift lets you choose the <b>encoding</b> (binary, compact, JSON) and the transport separately. Protobuf has one binary format, usually carried by gRPC.',
      ],
      focus: ['thrift', 'schema', 'cart', 'ship', 'c-s'],
      flows: [{ edge: 'c-s', label: 'compact', tone: 'good' }],
      subs: { schema: 'id = 1 · reserved 2 · gift_note = 3 · coupon = 4' },
      labels: { 'c-s': 'Thrift compact' },
      states: { ship: 'good', schema: 'good' },
      takeaway: 'Numbered fields let old and new code talk: add fields, never reuse or renumber them.',
    },
  ],
  quiz: [
    {
      q: 'Field 5 "discount" is no longer needed. What is the safe change to the schema?',
      options: ['Delete it and give number 5 to the next new field', 'Delete it and mark 5 as reserved', 'Renumber the later fields to close the gap', 'Rename it and keep using number 5 for a new meaning'],
      answer: 1,
      why: 'Old code still in service may send or expect field 5. Reserving it stops anyone giving the number a new meaning.',
    },
    {
      q: 'A v1 service receives a message with field 9, added in v2. What happens?',
      options: ['Parsing fails with an error', 'v1 skips field 9 and reads the rest', 'v1 reads field 9 as its last known field', 'The sender is asked to resend in v1 format'],
      answer: 1,
      why: 'Each field carries its number and wire type, so a reader knows how long an unknown field is and skips over it.',
    },
  ],
  readMore: [
    { title: 'Protocol Buffers – proto3 guide', url: 'https://protobuf.dev/programming-guides/proto3/' },
    { title: 'Apache Thrift – IDL', url: 'https://thrift.apache.org/docs/idl' },
  ],
});
