// Step 7: Reliable Delivery
window.LESSONS.push({
  id: 'retransmission',
  step: 7,
  title: 'Lost packets and retransmission',
  summary: 'Ana\'s laptop sends five segments and the third is dropped: the receiver keeps asking for 3, a timer fires, and one resend fills the gap.',
  groups: [
    { id: 'sbuf', label: 'Sender: copies kept until ACKed', x: 40, y: 330, w: 370, h: 130 },
    { id: 'rbuf', label: 'Receiver: what has arrived', x: 550, y: 330, w: 370, h: 130 },
  ],
  nodes: [
    { id: 'snd', label: 'Ana\'s laptop', sub: 'uploading a file', kind: 'user', icon: 'laptop', x: 140, y: 120, w: 190 },
    { id: 'rcv', label: 'Server', sub: '198.51.100.20', kind: 'external', tag: 'server', icon: 'server', x: 820, y: 120, w: 190 },
    { id: 's1', label: '1', kind: 'cell', x: 85, y: 410, w: 56 },
    { id: 's2', label: '2', kind: 'cell', x: 155, y: 410, w: 56 },
    { id: 's3', label: '3', kind: 'cell', x: 225, y: 410, w: 56 },
    { id: 's4', label: '4', kind: 'cell', x: 295, y: 410, w: 56 },
    { id: 's5', label: '5', kind: 'cell', x: 365, y: 410, w: 56 },
    { id: 'r1', label: '1', kind: 'cell', x: 595, y: 410, w: 56, appear: 1 },
    { id: 'r2', label: '2', kind: 'cell', x: 665, y: 410, w: 56, appear: 1 },
    { id: 'r3', label: '3', kind: 'cell', x: 735, y: 410, w: 56, appear: 4 },
    { id: 'r4', label: '4', kind: 'cell', x: 805, y: 410, w: 56, appear: 1 },
    { id: 'r5', label: '5', kind: 'cell', x: 875, y: 410, w: 56, appear: 1 },
  ],
  edges: [
    { id: 'data', from: 'snd', to: 'rcv', label: 'segments', bend: -60 },
    { id: 'ack', from: 'rcv', to: 'snd', label: 'ACKs', bend: -60, appear: 2 },
  ],
  steps: [
    {
      title: 'Send, keep a copy, wait for the ACK',
      text: [
        'Ana uploads a file as five segments (toy-sized). TCP keeps a copy of each one until the receiver confirms it with an <b>acknowledgment</b> (ACK).',
        'In our toy numbering, "ACK n" means "I have everything before n; send n next".',
      ],
      focus: ['snd', 'rcv', 'data', 'sbuf', 's1', 's2', 's3', 's4', 's5'],
      flows: [{ edge: 'data', label: '1–5', count: 5 }],
      states: { s1: 'warn', s2: 'warn', s3: 'warn', s4: 'warn', s5: 'warn' },
      metrics: [{ label: 'Sent', value: '5 segments', tone: 'info' }, { label: 'RTT', value: '100 ms', tone: 'info' }],
    },
    {
      title: 'Segment 3 is dropped',
      text: [
        'A busy router on the way drops segment 3. Segments 1, 2, 4 and 5 arrive.',
        'The receiver now has a <b>gap</b>: it can\'t hand 4 and 5 to the app before 3, so it holds them.',
      ],
      focus: ['data', 'rbuf', 'r1', 'r2', 'r4', 'r5', 's3'],
      flows: [
        { edge: 'data', label: '1', tone: 'good' },
        { edge: 'data', label: '2', tone: 'good', delay: 0.35 },
        { edge: 'data', label: '3 lost', tone: 'bad', delay: 0.7 },
        { edge: 'data', label: '4', tone: 'good', delay: 1.05 },
        { edge: 'data', label: '5', tone: 'good', delay: 1.4 },
      ],
      states: { r1: 'good', r2: 'good', r4: 'warn', r5: 'warn', s3: 'bad' },
      metrics: [{ label: 'Missing', value: 'segment 3', tone: 'bad' }],
    },
    {
      title: 'The receiver keeps asking for 3',
      text: [
        'After 1 and 2 the receiver replies ACK 2, then ACK 3. When 4 and 5 arrive it can only repeat ACK 3: two <b>duplicate ACKs</b>.',
        'The sender can now drop its copies of 1 and 2. It still holds 3, 4 and 5.',
      ],
      focus: ['ack', 'snd', 'rcv', 's1', 's2', 's3', 's4', 's5'],
      flows: [
        { edge: 'ack', label: 'ACK 2', tone: 'good' },
        { edge: 'ack', label: 'ACK 3', tone: 'good', delay: 0.35 },
        { edge: 'ack', label: 'ACK 3 (dup)', tone: 'warn', delay: 0.7 },
        { edge: 'ack', label: 'ACK 3 (dup)', tone: 'warn', delay: 1.05 },
      ],
      states: { s1: 'good', s2: 'good', s3: 'warn', s4: 'warn', s5: 'warn', r1: 'good', r2: 'good', r4: 'warn', r5: 'warn' },
      callout: { node: 'snd', text: 'ACK 3, ACK 3, ACK 3… where is 3?', below: true },
    },
    {
      title: 'The timer runs out',
      text: [
        'Each sent segment starts a <b>retransmission timeout</b> (RTO). TCP sets it from the measured RTT plus a margin for its jitter; here a toy 300 ms for a 100 ms RTT.',
        'No ACK past 3 arrives in time, so the timer fires.',
      ],
      focus: ['snd', 's3'],
      states: { snd: 'pulse', s3: 'bad', s1: 'good', s2: 'good', s4: 'warn', s5: 'warn' },
      subs: { snd: 'timer for 3 expired' },
      metrics: [{ label: 'Measured RTT', value: '100 ms', tone: 'info' }, { label: 'RTO (toy)', value: '300 ms', tone: 'warn' }],
    },
    {
      title: 'Resend 3; one ACK covers all',
      text: [
        'The sender resends segment 3 from its copy. The receiver fills the gap, hands 1 to 5 to the app, and answers ACK 6.',
        'That single <b>cumulative ACK</b> confirms 3, 4 and 5 at once.',
      ],
      focus: ['snd', 'rcv', 'data', 'ack', 's3', 'r3', 'rbuf', 'sbuf'],
      flows: [
        { edge: 'data', label: '3 again', tone: 'good' },
        { edge: 'ack', label: 'ACK 6', tone: 'good', delay: 1.4 },
      ],
      labels: { data: 'resend 3' },
      subs: { snd: 'all 5 confirmed' },
      states: { s1: 'good', s2: 'good', s3: 'good', s4: 'good', s5: 'good', r1: 'good', r2: 'good', r3: 'good', r4: 'good', r5: 'good' },
      metrics: [{ label: 'Delivered', value: '5 of 5', tone: 'good' }, { label: 'Resends', value: '1', tone: 'info' }],
    },
    {
      title: 'Faster: three duplicates, resend now',
      text: [
        'In a longer transfer, segments 6 and 7 would follow and bring two more ACK 3s. After <b>three duplicate ACKs</b> TCP resends at once without waiting for the timer: fast retransmit.',
        'With only five segments there were just two duplicates, so the timer had to do it.',
      ],
      focus: ['snd', 'rcv', 'ack', 'data'],
      flows: [
        { edge: 'ack', label: 'dup ACK 3', tone: 'warn', count: 3 },
        { edge: 'data', label: 'resend 3', tone: 'good', delay: 1.6 },
      ],
      states: { snd: 'good' },
      callout: { node: 'snd', text: '3 duplicate ACKs → resend now, skip the timeout', below: true },
      takeaway: 'Keep copies, wait for ACKs, resend on timeout or on 3 duplicate ACKs.',
    },
  ],
  quiz: [
    {
      q: 'A sender sends segments 1–10 and segment 4 is lost. Everything else arrives. What does the receiver send back after segment 7 arrives (toy "ACK n = send n next")?',
      options: ['ACK 8', 'ACK 4', 'ACK 7', 'Nothing until 4 arrives'],
      answer: 1,
      why: 'ACKs are cumulative: the receiver can only confirm up to the first gap, so every segment after the loss triggers another ACK 4.',
    },
    {
      q: 'Why does TCP base its retransmission timeout on the measured RTT instead of a fixed 1 second?',
      options: ['A fixed value is too slow on short paths and resends too early on long ones', 'The RFC forbids round numbers', 'So the receiver can tell the sender how long to wait'],
      answer: 0,
      why: 'Paths range from 1 ms to hundreds of ms. A timeout tracking the real RTT reacts fast without firing while ACKs are still on their way.',
    },
  ],
  readMore: [
    { title: 'Reliable transmission', url: 'https://book.systemsapproach.org/direct/reliable.html' },
    { title: 'TCP', url: 'https://book.systemsapproach.org/e2e/tcp.html' },
  ],
});

window.LESSONS.push({
  id: 'sliding-window',
  step: 7,
  title: 'Sliding windows',
  summary: 'Sending one segment per round trip leaves a 100 Mbit/s link almost idle; a window of segments in flight fixes it, and window ÷ RTT sets the speed limit.',
  groups: [
    { id: 'w1', label: 'window = 4', x: 160, y: 345, w: 320, h: 95, appear: 2, hide: 3 },
    { id: 'w2', label: 'window = 4, slid by 2', x: 320, y: 345, w: 320, h: 95, appear: 3, hide: 4 },
  ],
  nodes: [
    { id: 'snd', label: 'Sender', sub: 'big file', kind: 'external', tag: 'server', icon: 'server', x: 150, y: 120, w: 180 },
    { id: 'rcv', label: 'Receiver', sub: 'Ana\'s laptop', kind: 'user', icon: 'laptop', x: 810, y: 120, w: 180 },
    { id: 'c1', label: '1', kind: 'cell', x: 200, y: 400, w: 56 },
    { id: 'c2', label: '2', kind: 'cell', x: 280, y: 400, w: 56 },
    { id: 'c3', label: '3', kind: 'cell', x: 360, y: 400, w: 56 },
    { id: 'c4', label: '4', kind: 'cell', x: 440, y: 400, w: 56 },
    { id: 'c5', label: '5', kind: 'cell', x: 520, y: 400, w: 56 },
    { id: 'c6', label: '6', kind: 'cell', x: 600, y: 400, w: 56 },
    { id: 'c7', label: '7', kind: 'cell', x: 680, y: 400, w: 56 },
    { id: 'c8', label: '8', kind: 'cell', x: 760, y: 400, w: 56 },
  ],
  edges: [
    { id: 'data', from: 'snd', to: 'rcv', label: 'link 100 Mbit/s', bend: -60 },
    { id: 'ack', from: 'rcv', to: 'snd', label: 'ACKs', bend: -60 },
  ],
  steps: [
    {
      title: 'Stop-and-wait: one segment per round trip',
      text: [
        'The simplest reliable sender sends one segment (1,460 bytes), then waits for its ACK before the next. That is <b>stop-and-wait</b>.',
        'With a 100 ms RTT it moves 1,460 bytes every 100 ms: about 0.12 Mbit/s.',
      ],
      focus: ['snd', 'rcv', 'data', 'ack', 'c1'],
      flows: [
        { edge: 'data', label: '1', once: true },
        { edge: 'ack', label: 'ACK', tone: 'good', delay: 1.6, once: true },
      ],
      states: { c1: 'warn' },
      metrics: [{ label: 'RTT', value: '100 ms', tone: 'info' }, { label: 'Throughput', value: '0.12 Mbit/s', tone: 'bad' }],
    },
    {
      title: 'The link is idle 99.9% of the time',
      text: [
        'Putting 1,460 bytes on a 100 Mbit/s link takes about 0.12 ms. Then the link sits <b>idle</b> for the rest of the 100 ms round trip.',
        'The bottleneck is not the link. It is the waiting.',
      ],
      focus: ['data', 'snd', 'rcv'],
      flows: [{ edge: 'data', label: '2', once: true }],
      states: { c1: 'good', c2: 'warn', snd: 'warn' },
      subs: { snd: 'waiting for ACK…' },
      metrics: [{ label: 'Link busy', value: '0.1%', tone: 'bad' }, { label: 'Link idle', value: '99.9%', tone: 'bad' }],
    },
    {
      title: 'A window: many segments in flight',
      text: [
        'A <b>sliding window</b> lets the sender have several unacknowledged segments in flight. With a window of 4 (toy), segments 1–4 leave back to back.',
        'The sender only waits when all 4 are out and none is ACKed yet.',
      ],
      focus: ['snd', 'rcv', 'data', 'w1', 'c1', 'c2', 'c3', 'c4'],
      flows: [{ edge: 'data', label: '1–4', count: 4 }],
      states: { c1: 'warn', c2: 'warn', c3: 'warn', c4: 'warn' },
      subs: { snd: '4 in flight' },
      metrics: [{ label: 'In flight', value: '4 segments', tone: 'good' }],
    },
    {
      title: 'Each ACK slides the window',
      text: [
        'ACKs for 1 and 2 come back, so the window <b>slides</b> forward by two: segments 5 and 6 may leave right away.',
        'The window always covers the oldest unACKed segment plus the next few.',
      ],
      focus: ['snd', 'rcv', 'ack', 'data', 'w2', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6'],
      flows: [
        { edge: 'ack', label: 'ACK 1, 2', tone: 'good' },
        { edge: 'data', label: '5, 6', count: 2, delay: 1.4 },
      ],
      states: { c1: 'good', c2: 'good', c3: 'warn', c4: 'warn', c5: 'warn', c6: 'warn' },
      subs: { snd: '3–6 in flight' },
    },
    {
      title: 'Speed limit: window ÷ RTT',
      text: [
        'At most one window is sent per round trip, so <b>throughput ≤ window ÷ RTT</b>. A classic 64 KB window over 100 ms gives 640 KB/s, about 5 Mbit/s.',
        'That is the cap even on a 100 Mbit/s link.',
      ],
      focus: ['snd', 'rcv', 'data', 'ack'],
      flows: [
        { edge: 'data', label: '64 KB', count: 3 },
        { edge: 'ack', label: 'ACKs', tone: 'good', delay: 1.6, count: 3 },
      ],
      states: { c1: 'good', c2: 'good', c3: 'good', c4: 'good', c5: 'good', c6: 'good', c7: 'good', c8: 'good', snd: 'warn' },
      subs: { snd: 'window 64 KB' },
      metrics: [{ label: 'Window', value: '64 KB', tone: 'info' }, { label: 'Throughput', value: '~5 Mbit/s', tone: 'warn' }],
      takeaway: 'Throughput ≤ window ÷ RTT, whatever the link speed.',
    },
    {
      title: 'Filling the link needs a bigger window',
      text: [
        'To fill 100 Mbit/s at 100 ms RTT, 1.25 MB must be in flight. TCP\'s window field is 16 bits (max 64 KB), so the <b>window scale</b> option multiplies it, up to about 1 GB.',
        'Modern systems turn it on by default.',
      ],
      focus: ['snd', 'rcv', 'data', 'ack'],
      flows: [
        { edge: 'data', label: '1.25 MB', tone: 'good', count: 5 },
        { edge: 'ack', label: 'ACKs', tone: 'good', delay: 1.6, count: 3 },
      ],
      states: { snd: 'good', rcv: 'good' },
      subs: { snd: 'window 1.25 MB' },
      metrics: [{ label: 'Window', value: '1.25 MB', tone: 'good' }, { label: 'Throughput', value: '100 Mbit/s', tone: 'good' }],
      takeaway: 'Window ≥ link speed × RTT, or the link waits.',
    },
  ],
  quiz: [
    {
      q: 'A transfer uses a 32 KB window over a path with 200 ms RTT. Roughly what is its top speed?',
      options: ['160 KB/s (about 1.3 Mbit/s)', '32 KB/s', '6.4 MB/s', 'Whatever the link speed is'],
      answer: 0,
      why: 'One window per round trip: 32 KB ÷ 0.2 s = 160 KB/s, no matter how fast the link is.',
    },
    {
      q: 'What makes stop-and-wait slow on a long path?',
      options: ['Segments are too large', 'The sender idles for a full RTT after every segment', 'ACKs are bigger than data'],
      answer: 1,
      why: 'Sending takes a fraction of a millisecond; the rest of each round trip is spent waiting. A window fills that wait with more segments.',
    },
  ],
  readMore: [
    { title: 'Reliable transmission', url: 'https://book.systemsapproach.org/direct/reliable.html' },
    { title: 'TCP', url: 'https://book.systemsapproach.org/e2e/tcp.html' },
  ],
});

window.LESSONS.push({
  id: 'flow-control',
  step: 7,
  title: 'Flow control: don\'t flood the receiver',
  summary: 'A fast server sends a big download to a slow phone app: the phone advertises how much buffer it has free, and at zero the server stops and probes.',
  groups: [
    { id: 'ph', label: 'Ana\'s phone', x: 380, y: 150, w: 560, h: 260 },
  ],
  nodes: [
    { id: 'srv', label: 'Server', sub: 'can send 50 MB/s', kind: 'external', tag: 'server', icon: 'server', x: 120, y: 280, w: 180 },
    { id: 'buf', label: 'Receive buffer', sub: '0 of 64 KB used', kind: 'data', tag: 'TCP', icon: 'layers', x: 530, y: 280, w: 200 },
    { id: 'app', label: 'Podcast app', sub: 'reads slowly', kind: 'app', icon: 'speaker', x: 810, y: 280, w: 180 },
    { id: 'probe', label: 'Window probe', sub: '1 byte: "still zero?"', kind: 'note', x: 230, y: 470, w: 220, appear: 4 },
  ],
  edges: [
    { id: 'data', from: 'srv', to: 'buf', label: 'data', bend: -50 },
    { id: 'ack', from: 'buf', to: 'srv', label: 'ACK', bend: -50 },
    { id: 'read', from: 'buf', to: 'app', label: 'app reads' },
  ],
  steps: [
    {
      title: 'Fast sender, slow reader',
      text: [
        'A server sends Ana\'s phone a 200 MB podcast. Arriving data waits in the phone\'s <b>receive buffer</b> until the app reads it.',
        'The app is busy and reads only 16 KB at a time. The buffer holds 64 KB.',
      ],
      focus: ['srv', 'buf', 'app', 'data', 'read'],
      flows: [
        { edge: 'data', label: 'data', count: 4 },
        { edge: 'read', label: '16 KB', tone: 'info', delay: 1.6 },
      ],
      metrics: [{ label: 'Buffer', value: '64 KB', tone: 'info' }, { label: 'Free', value: '64 KB', tone: 'good' }],
    },
    {
      title: 'Every ACK says how much room is left',
      text: [
        'Each ACK carries the <b>receive window</b> (rwnd): the free space in the buffer. The sender never has more unACKed data in flight than that.',
        'Data piles up: 40 KB used, so rwnd = 24 KB.',
      ],
      focus: ['srv', 'buf', 'ack', 'data'],
      flows: [
        { edge: 'data', label: 'data', count: 2 },
        { edge: 'ack', label: 'rwnd 24 KB', tone: 'warn', delay: 1.2 },
      ],
      subs: { buf: '40 of 64 KB used' },
      labels: { ack: 'ACK, rwnd' },
      states: { buf: 'warn' },
      metrics: [{ label: 'Free', value: '24 KB', tone: 'warn' }],
    },
    {
      title: 'Buffer full: rwnd = 0',
      text: [
        'The buffer fills. The phone ACKs with rwnd = 0, a <b>zero window</b>: "stop, I have no room".',
        'The server pauses. Nothing is lost; the bytes simply wait at the sender.',
      ],
      focus: ['srv', 'buf', 'ack'],
      flows: [{ edge: 'ack', label: 'rwnd 0', tone: 'bad' }],
      subs: { buf: '64 of 64 KB used', srv: 'paused' },
      states: { buf: 'bad', srv: 'warn' },
      metrics: [{ label: 'Free', value: '0 KB', tone: 'bad' }, { label: 'Sending', value: 'paused', tone: 'warn' }],
    },
    {
      title: 'The app reads; the window reopens',
      text: [
        'The app reads 16 KB. The phone sends a <b>window update</b>: rwnd = 16 KB.',
        'The server sends exactly 16 KB more, no faster than the app drains the buffer.',
      ],
      focus: ['buf', 'app', 'srv', 'read', 'ack', 'data'],
      flows: [
        { edge: 'read', label: '16 KB', tone: 'info' },
        { edge: 'ack', label: 'rwnd 16 KB', tone: 'good', delay: 1.0 },
        { edge: 'data', label: '16 KB', delay: 2.4 },
      ],
      subs: { buf: '48 → 64 of 64 KB', srv: 'sends 16 KB' },
      states: { buf: 'warn', srv: 'good' },
      metrics: [{ label: 'Free', value: '16 KB → 0', tone: 'warn' }],
    },
    {
      title: 'If the update is lost: probe',
      text: [
        'If that window update got lost, both sides could wait forever. So while rwnd is 0, the sender keeps a timer and sends a tiny <b>window probe</b>; the reply carries the current rwnd.',
        'Probes repeat with growing gaps until the window opens.',
      ],
      focus: ['srv', 'buf', 'data', 'ack', 'probe'],
      flows: [
        { edge: 'data', label: 'probe', tone: 'warn' },
        { edge: 'ack', label: 'rwnd 32 KB', tone: 'good', delay: 1.4 },
      ],
      subs: { buf: '32 of 64 KB used', srv: 'probing' },
      states: { probe: 'pulse', srv: 'good' },
      takeaway: 'Flow control: the receiver sets the pace by advertising its free buffer.',
    },
  ],
  quiz: [
    {
      q: 'A receiver advertises rwnd = 8 KB. The sender has 1 MB queued and a fast link. How much new data may it have in flight?',
      options: ['1 MB', '8 KB', '64 KB', 'Nothing until rwnd is 0'],
      answer: 1,
      why: 'The sender limits unacknowledged data to the receiver\'s advertised window, whatever it has queued.',
    },
    {
      q: 'Why does a sender keep probing when rwnd is 0?',
      options: ['To measure the RTT', 'Because the update that reopens the window might be lost, and nothing else would trigger a reply', 'To keep the receive buffer warm'],
      answer: 1,
      why: 'A window update is a plain ACK with no data, so nobody resends it if it is lost. Probes make the receiver repeat its current window.',
    },
  ],
  readMore: [
    { title: 'TCP', url: 'https://book.systemsapproach.org/e2e/tcp.html' },
  ],
});
