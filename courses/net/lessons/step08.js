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

window.LESSONS.push({
  id: 'bufferbloat',
  step: 8,
  title: 'Bufferbloat: when big queues hurt',
  summary: 'A photo upload fills an oversized home-router buffer: the upload gets no faster, but every packet waits 600 ms and the video call falls apart, until AQM keeps the queue short.',
  nodes: [
    { id: 'lap', label: 'Laptop', sub: 'uploads 2 GB of photos', kind: 'user', icon: 'laptop', x: 120, y: 110, w: 210, appear: 1 },
    { id: 'ph', label: 'Ana\'s phone', sub: 'video call', kind: 'user', icon: 'mobile', x: 120, y: 400, w: 210 },
    { id: 'rtr', label: 'Home router', sub: 'queue: empty', kind: 'infra', tag: 'router', icon: 'queue', x: 480, y: 260, w: 220 },
    { id: 'net', label: 'Internet', sub: 'cloud · call peer', kind: 'external', icon: 'globe', x: 840, y: 260, w: 180 },
    { id: 'aqm', label: 'AQM: CoDel', sub: 'drop if packets wait > 5 ms', kind: 'note', x: 480, y: 460, w: 240, appear: 4 },
  ],
  edges: [
    { id: 'l-r', from: 'lap', to: 'rtr', label: 'photos', appear: 1 },
    { id: 'p-r', from: 'ph', to: 'rtr', label: 'call' },
    { id: 'r-n', from: 'rtr', to: 'net', label: 'uplink 10 Mbit/s' },
  ],
  steps: [
    {
      title: 'A quiet network: 20 ms',
      text: [
        'Ana is on a video call over her home connection, which uploads at 10 Mbit/s. Packets go straight through the router\'s <b>queue</b> because it is empty.',
        'Round trip time: 20 ms. The call is smooth.',
      ],
      focus: ['ph', 'rtr', 'net', 'p-r', 'r-n'],
      flows: [
        { edge: 'p-r', label: 'video', tone: 'good' },
        { edge: 'r-n', label: 'video', tone: 'good', delay: 0.8 },
      ],
      states: { ph: 'good' },
      metrics: [{ label: 'RTT', value: '20 ms', tone: 'good' }, { label: 'Uplink', value: '10 Mbit/s', tone: 'info' }],
    },
    {
      title: 'An upload fills the link',
      text: [
        'Someone starts uploading 2 GB of photos. TCP grows its window until it has more data in flight than the uplink can carry.',
        'The extra waits in the router: a <b>standing queue</b> forms.',
      ],
      focus: ['lap', 'rtr', 'net', 'l-r', 'r-n'],
      flows: [
        { edge: 'l-r', label: 'photos', count: 4 },
        { edge: 'r-n', label: 'photos', delay: 1, count: 2 },
      ],
      subs: { rtr: 'queue: growing' },
      states: { rtr: 'warn' },
      metrics: [{ label: 'Upload', value: '10 Mbit/s', tone: 'good' }],
    },
    {
      title: 'A huge buffer: 600 ms of waiting',
      text: [
        'This router can buffer about 725 KB. At 10 Mbit/s that takes 580 ms to drain, and TCP only backs off when the buffer is full and a packet drops.',
        'So the queue stays full: RTT jumps from 20 ms to 600 ms. That is <b>bufferbloat</b>.',
      ],
      focus: ['lap', 'rtr', 'net', 'l-r', 'r-n'],
      flows: [
        { edge: 'l-r', label: 'photos', count: 4 },
        { edge: 'r-n', label: 'photos', delay: 1, count: 2 },
      ],
      subs: { rtr: 'queue: 725 KB = 580 ms' },
      states: { rtr: 'bad' },
      metrics: [{ label: 'RTT', value: '600 ms', tone: 'bad' }, { label: 'Upload', value: '10 Mbit/s', tone: 'good' }],
    },
    {
      title: 'The call waits behind the photos',
      text: [
        'Ana\'s video packets join the same queue, behind 580 ms of photos. Her voice reaches the other side over half a second late and the picture freezes.',
        'The upload got <b>no faster</b>; the big buffer only added delay for everyone.',
      ],
      focus: ['ph', 'lap', 'rtr', 'net', 'p-r', 'l-r', 'r-n'],
      flows: [
        { edge: 'l-r', label: 'photos', count: 3 },
        { edge: 'p-r', label: 'video', tone: 'bad', delay: 0.5 },
        { edge: 'r-n', label: 'video (late)', tone: 'bad', delay: 2.0 },
      ],
      states: { ph: 'bad', rtr: 'bad' },
      subs: { ph: 'video call · frozen' },
      callout: { node: 'ph', text: '"Can you hear me? …hello?"', below: true },
      metrics: [{ label: 'Call delay', value: '+580 ms', tone: 'bad' }],
    },
    {
      title: 'AQM: drop early, keep the queue short',
      text: [
        '<b>Active queue management</b> drops (or marks) packets before the buffer is full. CoDel acts once packets have waited over 5 ms for longer than 100 ms.',
        'The upload backs off a little, the queue stays a few ms deep, and the call is smooth again at full upload speed.',
      ],
      focus: ['ph', 'lap', 'rtr', 'net', 'aqm', 'p-r', 'l-r', 'r-n'],
      flows: [
        { edge: 'l-r', label: 'photos', tone: 'good', count: 2 },
        { edge: 'p-r', label: 'video', tone: 'good', delay: 0.4 },
        { edge: 'r-n', label: 'mixed', tone: 'good', delay: 1.2, count: 2 },
      ],
      subs: { rtr: 'queue: ~5 ms', ph: 'video call · smooth' },
      states: { ph: 'good', rtr: 'good', aqm: 'pulse' },
      metrics: [{ label: 'RTT', value: '~25 ms', tone: 'good' }, { label: 'Upload', value: '10 Mbit/s', tone: 'good' }],
      takeaway: 'A full queue adds delay, not speed. Keep queues short and drop early.',
    },
  ],
  quiz: [
    {
      q: 'An uplink of 20 Mbit/s sits behind a router that holds 2.5 MB of queued data. Roughly how much delay does a full queue add?',
      options: ['About 1 second', 'About 125 ms', 'About 10 ms', 'None, the link is fast'],
      answer: 0,
      why: '2.5 MB = 20 Mbit; at 20 Mbit/s that takes 1 s to drain. Every packet in line waits that long.',
    },
    {
      q: 'Why does a bigger router buffer not make the upload faster?',
      options: ['The link rate caps throughput; extra buffer only holds packets longer', 'Bigger buffers drop more packets', 'TCP ignores buffers'],
      answer: 0,
      why: 'Once the link is busy all the time, throughput equals the link rate. A deeper queue only lengthens the wait.',
    },
  ],
  readMore: [
    { title: 'Queuing disciplines', url: 'https://book.systemsapproach.org/congestion/queuing.html' },
    { title: 'Congestion avoidance', url: 'https://book.systemsapproach.org/congestion/avoidance.html' },
  ],
});

window.LESSONS.push({
  id: 'bandwidth-delay',
  step: 8,
  title: 'Bandwidth × delay: why a fast link can feel slow',
  summary: 'A 1 Gbit/s link with a 150 ms round trip needs 18.75 MB in flight to stay busy; a 64 KB window uses 0.35% of it, and small transfers are ruled by round trips, not bandwidth.',
  nodes: [
    { id: 'a', label: 'Data center A', sub: '198.51.100.0/24', kind: 'external', tag: 'server', icon: 'server', x: 140, y: 140, w: 200 },
    { id: 'b', label: 'Data center B', sub: '203.0.113.0/24', kind: 'external', tag: 'server', icon: 'server', x: 820, y: 140, w: 200 },
    { id: 'fl', label: 'Data in flight', sub: 'needed: ?', kind: 'metric', icon: 'gauge', x: 150, y: 330, w: 230 },
    { id: 'ana', label: 'Ana', sub: 'loads a 50 KB page', kind: 'user', icon: 'laptop', x: 430, y: 460, w: 200, appear: 3 },
    { id: 'near', label: 'Nearby server', sub: 'same page · 15 ms RTT', kind: 'external', tag: 'server', icon: 'server', x: 820, y: 460, w: 200, appear: 4 },
  ],
  edges: [
    { id: 'a-b', from: 'a', to: 'b', label: '1 Gbit/s', bend: -50 },
    { id: 'b-a', from: 'b', to: 'a', label: 'ACKs', bend: -50 },
    { id: 'ana-b', from: 'ana', to: 'b', label: 'page', both: true, appear: 3, hide: 4 },
    { id: 'ana-n', from: 'ana', to: 'near', label: 'page', both: true, appear: 4 },
  ],
  steps: [
    {
      title: 'A fast, long pipe',
      text: [
        'Two data centers an ocean apart: 1 Gbit/s between them and a 150 ms round trip. Picture the link as a pipe: bandwidth is its width, delay its length.',
        'The data that fits inside is the <b>bandwidth-delay product</b> (BDP).',
      ],
      focus: ['a', 'b', 'a-b', 'b-a'],
      flows: [
        { edge: 'a-b', label: 'data', count: 4 },
        { edge: 'b-a', label: 'ACK', tone: 'good', delay: 1.6, count: 2 },
      ],
      metrics: [{ label: 'Bandwidth', value: '1 Gbit/s', tone: 'info' }, { label: 'RTT', value: '150 ms', tone: 'info' }],
    },
    {
      title: '18.75 MB must be in flight',
      text: [
        'To keep the pipe full, the sender needs a whole round trip of data out before the first ACK returns: 1 Gbit/s × 0.15 s = 150 Mbit = <b>18.75 MB</b>.',
        'Any smaller window leaves the pipe partly empty.',
      ],
      focus: ['a', 'b', 'fl', 'a-b'],
      flows: [{ edge: 'a-b', label: '18.75 MB', tone: 'good', count: 6 }],
      subs: { fl: 'needed: 18.75 MB' },
      states: { fl: 'pulse' },
      metrics: [{ label: 'BDP', value: '18.75 MB', tone: 'info' }],
      takeaway: 'BDP = bandwidth × RTT: the bytes that must be unacknowledged at once.',
    },
    {
      title: 'A 64 KB window: 0.35% of the link',
      text: [
        'With an old-style 64 KB window the sender stalls after 64 KB and waits 150 ms for ACKs. 64 KB ÷ 0.15 s ≈ 3.5 Mbit/s.',
        'This is a <b>long fat network</b>: it needs window scaling and big socket buffers, or the gigabit sits idle.',
      ],
      focus: ['a', 'b', 'fl', 'a-b', 'b-a'],
      flows: [
        { edge: 'a-b', label: '64 KB', tone: 'warn' },
        { edge: 'b-a', label: 'ACK', tone: 'good', delay: 1.6 },
      ],
      subs: { fl: '64 KB of 18.75 MB' },
      states: { fl: 'bad', a: 'warn' },
      metrics: [{ label: 'Throughput', value: '3.5 Mbit/s', tone: 'bad' }, { label: 'Link used', value: '0.35%', tone: 'bad' }],
    },
    {
      title: 'Small transfers: latency wins',
      text: [
        'Ana loads a 50 KB page from data center B, also 150 ms away. Sending 50 KB at 1 Gbit/s takes 0.4 ms, but the TCP handshake and the request cost two round trips: 300 ms.',
        'Small transfers are <b>latency-bound</b>.',
      ],
      focus: ['ana', 'b', 'ana-b'],
      flows: [
        { edge: 'ana-b', label: 'SYN…', tone: 'warn' },
        { edge: 'ana-b', label: 'GET', tone: 'warn', delay: 1.0 },
      ],
      subs: { ana: '50 KB · 300 ms' },
      states: { ana: 'warn' },
      metrics: [{ label: 'Transmit 50 KB', value: '0.4 ms', tone: 'good' }, { label: 'Round trips', value: '300 ms', tone: 'bad' }],
    },
    {
      title: 'Faster link or shorter trip?',
      text: [
        'Upgrade to 10 Gbit/s and Ana saves about 0.36 ms. Serve the page from 15 ms away instead and she saves about 270 ms.',
        'Big transfers need a window at least as big as the BDP; small ones need <b>fewer, shorter</b> round trips.',
      ],
      focus: ['ana', 'near', 'b', 'a', 'fl', 'ana-n', 'a-b'],
      flows: [
        { edge: 'ana-n', label: '30 ms', tone: 'good' },
        { edge: 'a-b', label: '18.75 MB', tone: 'good', count: 6 },
      ],
      subs: { fl: 'window ≥ 18.75 MB', ana: '50 KB · 30 ms' },
      states: { ana: 'good', near: 'good', fl: 'good', a: 'good' },
      metrics: [{ label: '10× bandwidth', value: '−0.36 ms', tone: 'warn' }, { label: '10× closer', value: '−270 ms', tone: 'good' }],
      takeaway: 'Bulk data is limited by window ÷ RTT; small requests by the number of round trips.',
    },
  ],
  quiz: [
    {
      q: 'A 100 Mbit/s path has an 80 ms RTT. What is its bandwidth-delay product?',
      options: ['1 MB', '8 MB', '100 KB', '12.5 MB'],
      answer: 0,
      why: '100 Mbit/s × 0.08 s = 8 Mbit = 1 MB. That much must be in flight to keep the path busy.',
    },
    {
      q: 'A 20 KB API response takes 400 ms to arrive over a 1 Gbit/s link with 200 ms RTT. What would help most?',
      options: ['A 10 Gbit/s link', 'A bigger TCP window', 'Reusing an open connection or a server closer to the client'],
      answer: 2,
      why: 'The 20 KB itself takes microseconds to send. The time is two round trips; removing one or shortening it is the only big win.',
    },
  ],
  readMore: [
    { title: 'TCP congestion control', url: 'https://book.systemsapproach.org/congestion/tcpcc.html' },
  ],
});
