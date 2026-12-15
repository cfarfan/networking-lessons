// Step 8: Congestion
window.LESSONS.push({
  id: 'slow-start-aimd',
  step: 8,
  title: 'Slow start and AIMD',
  summary: 'Ten senders share one 100 Mbit/s link and nobody is told their share: each one probes with slow start, then adds a little and halves on loss.',
  nodes: [
    { id: 'you', label: 'Your upload', sub: 'RTT 50 ms', kind: 'user', icon: 'laptop', x: 120, y: 110, w: 200 },
    { id: 'others', label: '9 other senders', sub: 'same link', kind: 'user', icon: 'users', x: 120, y: 370, w: 200 },
    { id: 'rtr', label: 'Bottleneck', sub: '100 Mbit/s · queue empty', kind: 'infra', tag: 'router', icon: 'route', x: 510, y: 240, w: 210 },
    { id: 'srv', label: 'Server', sub: '203.0.113.80', kind: 'external', tag: 'server', icon: 'server', x: 840, y: 240, w: 170 },
    { id: 'cwnd', label: 'Your cwnd', sub: '10 segments', kind: 'metric', icon: 'gauge', x: 510, y: 450, w: 210 },
    { id: 'rule', label: 'window = min(cwnd, rwnd)', sub: 'rwnd: what the receiver allows', kind: 'note', x: 820, y: 450, w: 210, appear: 5 },
  ],
  edges: [
    { id: 'y-r', from: 'you', to: 'rtr', label: 'your data' },
    { id: 'o-r', from: 'others', to: 'rtr', label: 'their data' },
    { id: 'r-s', from: 'rtr', to: 'srv', label: '100 Mbit/s' },
  ],
  steps: [
    {
      title: 'Ten senders, one link, no referee',
      text: [
        'You and 9 others upload through one 100 Mbit/s link. A fair share is 10 Mbit/s each, but nobody tells you that.',
        'Each TCP sender keeps a <b>congestion window</b> (cwnd): its own guess of how much data it may have in flight.',
      ],
      focus: ['you', 'others', 'rtr', 'srv', 'y-r', 'o-r', 'r-s'],
      flows: [
        { edge: 'y-r', label: 'you' },
        { edge: 'o-r', label: 'others', tone: 'info', count: 3 },
        { edge: 'r-s', label: 'mix', delay: 1.4, count: 2 },
      ],
      metrics: [{ label: 'Link', value: '100 Mbit/s', tone: 'info' }, { label: 'Fair share', value: '10 Mbit/s', tone: 'info' }],
    },
    {
      title: 'Slow start: double every round trip',
      text: [
        'A new connection starts with a small cwnd, typically 10 segments, then doubles it every RTT: 10, 20, 40, 80.',
        'This <b>slow start</b> is only slow at the very start; it grows exponentially and finds the limit in a few round trips.',
      ],
      focus: ['you', 'rtr', 'cwnd', 'y-r'],
      flows: [{ edge: 'y-r', label: 'cwnd ×2', count: 4 }],
      subs: { cwnd: '10 → 20 → 40 → 80' },
      states: { cwnd: 'pulse' },
      metrics: [{ label: 'After 3 RTTs', value: '80 segments', tone: 'warn' }, { label: 'Time', value: '150 ms', tone: 'info' }],
    },
    {
      title: 'The queue overflows: halve',
      text: [
        'At 80 segments (about 19 Mbit/s) you plus the others exceed the link. The router\'s queue fills and drops your packet.',
        'TCP reads the loss as congestion and cuts cwnd in half, to 40: <b>multiplicative decrease</b>. (Reno halves; CUBIC, Linux\'s default, cuts to 70%.)',
      ],
      focus: ['you', 'rtr', 'cwnd', 'y-r'],
      flows: [
        { edge: 'y-r', label: 'segment', count: 2 },
        { edge: 'y-r', label: 'dropped', tone: 'bad', delay: 0.9 },
      ],
      subs: { rtr: '100 Mbit/s · queue full', cwnd: '80 → 40' },
      states: { rtr: 'bad', cwnd: 'warn' },
      metrics: [{ label: 'Loss', value: '1 packet', tone: 'bad' }, { label: 'cwnd', value: '40', tone: 'warn' }],
    },
    {
      title: 'Then grow by one per round trip',
      text: [
        'After a loss TCP probes gently: <b>additive increase</b>, one extra segment per RTT. 40, 41, 42…',
        'Reaching 60 takes 20 round trips, a full second, instead of a single doubling.',
      ],
      focus: ['you', 'rtr', 'srv', 'cwnd', 'y-r', 'r-s'],
      flows: [
        { edge: 'y-r', label: '+1', tone: 'good', count: 2 },
        { edge: 'r-s', label: 'data', tone: 'good', delay: 1.2, count: 2 },
      ],
      subs: { rtr: '100 Mbit/s · queue short', cwnd: '40 → 41 → … → 60' },
      states: { cwnd: 'good' },
      metrics: [{ label: 'Growth', value: '+1 / RTT', tone: 'good' }, { label: '40 → 60', value: '1 s', tone: 'info' }],
    },
    {
      title: 'The sawtooth shares the link',
      text: [
        'Up by one, halve on loss, repeat: cwnd draws a sawtooth between about 30 and 60 segments, which averages close to 10 Mbit/s at 50 ms RTT.',
        'All ten senders follow this <b>AIMD</b> rule, so their shares drift toward equal without any coordination.',
      ],
      focus: ['you', 'others', 'rtr', 'srv', 'cwnd', 'y-r', 'o-r', 'r-s'],
      flows: [
        { edge: 'y-r', label: '≈10 Mbit/s', tone: 'good' },
        { edge: 'o-r', label: '≈10 each', tone: 'good', delay: 0.3, count: 3 },
        { edge: 'r-s', label: '100 Mbit/s', tone: 'good', delay: 1.4, count: 2 },
      ],
      subs: { cwnd: 'sawtooth 30 ↔ 60', rtr: '100 Mbit/s · shared' },
      states: { rtr: 'good', cwnd: 'good' },
      metrics: [{ label: 'Your share', value: '≈10 Mbit/s', tone: 'good' }, { label: 'Link use', value: 'high', tone: 'good' }],
      takeaway: 'AIMD: add 1 per RTT, halve on loss. Many senders settle near a fair share.',
    },
    {
      title: 'Two limits, the smaller wins',
      text: [
        'cwnd protects the network; the receiver\'s rwnd protects the receiver. TCP sends no more than the smaller: the <b>effective window</b>.',
        'If the server only advertises 30 segments, your window is 30 even when cwnd is 60.',
      ],
      focus: ['cwnd', 'rule', 'srv'],
      subs: { cwnd: 'cwnd 60, rwnd 30 → 30' },
      states: { rule: 'pulse' },
      callout: { node: 'srv', text: 'rwnd = 30 segments', below: true },
      takeaway: 'Window = min(cwnd, rwnd): the network and the receiver both get a vote.',
    },
  ],
  quiz: [
    {
      q: 'A sender\'s cwnd is 64 segments when it detects a loss with duplicate ACKs. Using classic AIMD, what is cwnd one RTT after the cut?',
      options: ['33', '1', '65', '128'],
      answer: 0,
      why: 'Multiplicative decrease halves it to 32, then additive increase adds one segment per RTT: 33.',
    },
    {
      q: 'Why is it called "slow" start when it doubles every round trip?',
      options: ['Because it really is slower than AIMD', 'It is slow compared with sending a whole window at once, which early TCP did', 'Because it waits a second before each doubling'],
      answer: 1,
      why: 'Before slow start, senders blasted a full window immediately and caused collapse. Starting small is "slow" by comparison, even though growth is exponential.',
    },
  ],
  readMore: [
    { title: 'TCP congestion control', url: 'https://book.systemsapproach.org/congestion/tcpcc.html' },
    { title: 'RFC 9438: CUBIC', url: 'https://www.rfc-editor.org/rfc/rfc9438' },
  ],
});
