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
      callout: { node: 'rcv', text: '3 duplicate ACKs → resend now, skip the timeout', below: true },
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
