// Step 1: Links
window.LESSONS.push({
  id: 'frames-mac',
  step: 1,
  title: 'Frames and MAC addresses',
  summary: 'Three devices share one link: every frame reaches all of them, and each keeps only frames addressed to its own MAC address (or to the broadcast address).',
  nodes: [
    { id: 'ana', label: 'Ana', sub: 'a4:5e:60:01:02:03', kind: 'user', icon: 'laptop', x: 130, y: 110, w: 190 },
    { id: 'ben', label: 'Ben', sub: 'f0:18:98:0b:0c:0d', kind: 'user', icon: 'laptop', x: 820, y: 110, w: 190 },
    { id: 'prn', label: 'Printer', sub: '00:1b:a9:44:55:66', kind: 'infra', icon: 'file', x: 820, y: 440, w: 190 },
    { id: 'seg', label: 'Shared link', sub: 'one segment', kind: 'infra', icon: 'network', x: 470, y: 280, w: 190 },
    { id: 'fmt', label: 'Frame header', sub: 'to MAC · from MAC · type', kind: 'note', x: 150, y: 440, w: 230, appear: 1 },
  ],
  edges: [
    { id: 'a-s', from: 'ana', to: 'seg', both: true },
    { id: 's-b', from: 'seg', to: 'ben', both: true },
    { id: 's-p', from: 'seg', to: 'prn', both: true },
  ],
  steps: [
    {
      title: 'Three neighbors on one link',
      text: [
        'Ana\'s laptop, Ben\'s laptop and a printer share one link: one Wi-Fi channel, or an old Ethernet hub. Anything one of them sends, all of them receive.',
        'Each network card has a 48-bit hardware name, its <b>MAC address</b>, written as six hex pairs.',
      ],
      states: { ana: 'pulse', ben: 'pulse', prn: 'pulse' },
      metrics: [{ label: 'MAC size', value: '48 bits', tone: 'info' }, { label: 'Possible MACs', value: '≈ 281 trillion', tone: 'info' }],
    },
    {
      title: 'A frame names who it is for',
      text: [
        'Ana sends Ben a message. Her card puts it in a <b>frame</b> whose header starts with the destination MAC (Ben\'s), then the source MAC (hers).',
        'IP addresses are not used here: on one link, MACs are the names.',
      ],
      focus: ['ana', 'seg', 'a-s', 'fmt'],
      flows: [{ edge: 'a-s', label: 'to f0:18:98…' }],
      callout: { node: 'fmt', text: 'to f0:18:98:0b:0c:0d · from a4:5e:60:01:02:03', below: false },
    },
    {
      title: 'Everyone hears it, only Ben keeps it',
      text: [
        'The frame reaches both Ben and the printer. Each card compares the destination MAC with its own.',
        'Ben\'s matches, so his card passes the frame up. The printer\'s does not, so it <b>drops</b> the frame silently.',
      ],
      focus: ['seg', 'ben', 'prn', 's-b', 's-p'],
      flows: [
        { edge: 's-b', label: 'match', tone: 'good' },
        { edge: 's-p', label: 'not mine', tone: 'bad' },
      ],
      states: { ben: 'good', prn: 'bad' },
      subs: { prn: 'not mine · dropped' },
      takeaway: 'On a shared link everyone receives every frame; the MAC decides who keeps it.',
    },
    {
      title: 'Ben answers',
      text: [
        'Ben replies with the two addresses swapped: to Ana\'s MAC, from his. The printer drops this one too.',
        'A link only joins <b>neighbors</b>: to reach anything off this link, frames go to a router, and that comes later.',
      ],
      focus: ['ana', 'ben', 'seg', 'a-s', 's-b'],
      flows: [
        { edge: 's-b', label: 'to a4:5e:60…', tone: 'good', reverse: true },
        { edge: 'a-s', tone: 'good', reverse: true, delay: 1.0 },
      ],
      states: { ana: 'good' },
      subs: { prn: '00:1b:a9:44:55:66' },
      callout: { node: 'fmt', text: 'to a4:5e:60:01:02:03 · from f0:18:98:0b:0c:0d', below: false },
    },
    {
      title: 'Broadcast: a frame for everyone',
      text: [
        'Sometimes Ana does not know who to ask, so she sends to the <b>broadcast</b> MAC <code>ff:ff:ff:ff:ff:ff</code>.',
        'Every card on the link keeps that frame. Finding the router\'s MAC (ARP) and getting an address (DHCP) both start this way.',
      ],
      focus: ['ana', 'ben', 'prn', 'seg', 'a-s', 's-b', 's-p'],
      flows: [
        { edge: 'a-s', label: 'to ff:ff:ff:ff:ff:ff', tone: 'warn' },
        { edge: 's-b', tone: 'good', delay: 1.0 },
        { edge: 's-p', tone: 'good', delay: 1.0 },
      ],
      states: { ben: 'good', prn: 'good' },
      subs: { prn: 'broadcast · kept' },
      callout: { node: 'fmt', text: 'to ff:ff:ff:ff:ff:ff · from a4:5e:60:01:02:03', below: false },
      takeaway: 'Unicast MAC: one card keeps it. Broadcast ff:ff:ff:ff:ff:ff: every card keeps it.',
    },
  ],
  quiz: [
    {
      q: 'On a shared Wi-Fi channel, a frame to Ben\'s MAC reaches the printer. What does the printer\'s card do?',
      options: ['Forwards it to Ben', 'Compares the destination MAC, sees it is not its own, and drops it', 'Replies with an error frame', 'Keeps it, because every device keeps every frame'],
      answer: 1,
      why: 'Every card on a shared link receives every frame, but it only passes up frames for its own MAC or for broadcast.',
    },
    {
      q: 'Which destination MAC makes every device on the link keep the frame?',
      options: ['00:00:00:00:00:00', 'The sender\'s own MAC', 'ff:ff:ff:ff:ff:ff'],
      answer: 2,
      why: 'All ones, ff:ff:ff:ff:ff:ff, is the broadcast address: every card on the link accepts it.',
    },
  ],
  readMore: [
    { title: 'Framing', url: 'https://book.systemsapproach.org/direct/framing.html' },
    { title: 'Ethernet', url: 'https://book.systemsapproach.org/direct/ethernet.html' },
  ],
});

window.LESSONS.push({
  id: 'error-detection',
  step: 1,
  title: 'Catching bit errors',
  summary: 'Noise flips a bit in Ana\'s frame; the CRC-32 at the end of the frame no longer matches, so Ben\'s card drops it and TCP sends it again.',
  nodes: [
    { id: 'ana', label: 'Ana', sub: 'sends 1,500 B', kind: 'user', icon: 'laptop', x: 120, y: 250, w: 160 },
    { id: 'wire', label: 'Cable', sub: 'carries bits', kind: 'infra', icon: 'wave', x: 450, y: 250, w: 160 },
    { id: 'ben', label: 'Ben', sub: 'checks every frame', kind: 'user', icon: 'laptop', x: 810, y: 250, w: 180 },
    { id: 'noise', label: 'Noise', sub: 'a motor nearby', kind: 'external', icon: 'zap', x: 450, y: 80, w: 160, appear: 2 },
    { id: 'tcp', label: 'TCP', sub: 'Ana\'s transport', kind: 'service', icon: 'layers', x: 120, y: 440, w: 160, appear: 4 },
    { id: 'par', label: 'Parity bit (toy)', sub: '1011 0010 → 4 ones → parity 0', kind: 'note', x: 600, y: 445, w: 300, appear: 5 },
  ],
  edges: [
    { id: 'a-w', from: 'ana', to: 'wire', label: 'frame' },
    { id: 'w-b', from: 'wire', to: 'ben', label: 'frame' },
    { id: 'n-w', from: 'noise', to: 'wire', label: 'flips 1 bit', dashed: true, appear: 2 },
    { id: 't-a', from: 'tcp', to: 'ana', label: 'resend', appear: 4 },
  ],
  steps: [
    {
      title: 'Bits can arrive wrong',
      text: [
        'Ana sends Ben a 1,500-byte frame: 12,000 bits as voltages or radio waves. Interference can turn a 1 into a 0 on the way.',
        'The receiver needs a cheap way to notice: <b>error detection</b>.',
      ],
      focus: ['ana', 'wire', 'ben', 'a-w', 'w-b'],
      flows: [{ edge: 'a-w', label: 'frame' }, { edge: 'w-b', delay: 1.0 }],
      metrics: [{ label: 'Frame', value: '12,000 bits', tone: 'info' }],
    },
    {
      title: 'The sender adds a CRC',
      text: [
        'Before sending, Ana\'s card runs the whole frame through a fixed formula, a <b>CRC-32</b>, and appends the 4-byte result as the frame\'s last field (the FCS).',
        'Ben\'s card will run the same formula on what it receives.',
      ],
      focus: ['ana', 'a-w'],
      flows: [{ edge: 'a-w', label: 'data + CRC' }],
      states: { ana: 'pulse' },
      callout: { node: 'ana', text: 'CRC-32 = 8f3a21c4 (example)', below: true },
      metrics: [{ label: 'Check field', value: '4 B', tone: 'info' }, { label: 'Overhead', value: '0.3 %', tone: 'good' }],
    },
    {
      title: 'Noise flips one bit',
      text: [
        'Halfway along the cable, a burst of electrical <b>noise</b> flips bit 6,341 from 1 to 0.',
        'Nothing on the cable can tell. The frame still looks like a normal frame.',
      ],
      focus: ['wire', 'noise', 'n-w', 'a-w', 'w-b'],
      flows: [
        { edge: 'a-w', label: 'frame' },
        { edge: 'n-w', label: 'zap', tone: 'bad', delay: 0.6 },
        { edge: 'w-b', label: 'damaged', tone: 'warn', delay: 1.4 },
      ],
      states: { wire: 'warn' },
    },
    {
      title: 'The check fails: drop it',
      text: [
        'Ben\'s card computes the CRC on the frame it got: <code>1b07e95d</code>, not <code>8f3a21c4</code>. Mismatch.',
        'The card does not try to repair it; it just <b>drops</b> the frame. Ethernet sends no complaint back.',
      ],
      focus: ['ben', 'w-b'],
      flows: [{ edge: 'w-b', label: 'damaged', tone: 'bad' }],
      states: { ben: 'bad' },
      subs: { ben: 'CRC mismatch · dropped' },
      callout: { node: 'ben', text: 'got 1b07e95d ≠ 8f3a21c4', below: true },
      metrics: [{ label: 'Frame', value: 'dropped', tone: 'bad' }],
      takeaway: 'Links detect errors and throw the frame away; they do not fix it.',
    },
    {
      title: 'A higher layer sends it again',
      text: [
        'Ana\'s TCP never gets an acknowledgment for that data. After a timeout it <b>resends</b>, in a brand-new frame with a fresh CRC.',
        'This copy arrives clean and passes the check.',
      ],
      focus: ['tcp', 'ana', 'wire', 'ben', 't-a', 'a-w', 'w-b'],
      flows: [
        { edge: 't-a', label: 'resend', tone: 'warn' },
        { edge: 'a-w', label: 'frame', delay: 0.8 },
        { edge: 'w-b', label: 'CRC ok', tone: 'good', delay: 1.6 },
      ],
      states: { ben: 'good' },
      subs: { ben: 'CRC ok · kept' },
      metrics: [{ label: 'Frame', value: 'delivered', tone: 'good' }],
    },
    {
      title: 'Why not a single parity bit?',
      text: [
        'The simplest check is a <b>parity bit</b>: count the 1s. Flip two bits, say a 0→1 and a 1→0, and the count is still four, so parity says "fine".',
        'A CRC-32 catches every error burst up to 32 bits long, and almost all others.',
      ],
      focus: ['par', 'ben'],
      states: { par: 'bad', ben: 'good' },
      subs: { par: '1101 0010 → still 4 ones → passes!' },
      metrics: [{ label: 'Parity', value: 'misses 2 flips', tone: 'bad' }, { label: 'CRC-32', value: 'catches them', tone: 'good' }],
      takeaway: 'A CRC is cheap, catches the common errors, and costs only 4 bytes per frame.',
    },
  ],
  quiz: [
    {
      q: 'Ben\'s Ethernet card gets a frame whose CRC does not match. What happens next at the link layer?',
      options: ['It flips bits until the CRC matches', 'It drops the frame; a higher layer (like TCP) has to notice and resend', 'It asks Ana\'s card to resend that frame', 'It passes the frame up with a warning'],
      answer: 1,
      why: 'Ethernet only detects errors: a bad frame is discarded. Recovery is left to protocols above, such as TCP.',
    },
    {
      q: 'Noise flips exactly two bits in one byte. Which check is guaranteed to notice?',
      options: ['An even-parity bit', 'A CRC-32', 'Neither'],
      answer: 1,
      why: 'Two flips keep the number of 1s even or odd as before, so parity misses them. CRC-32 detects all bursts up to 32 bits.',
    },
  ],
  readMore: [
    { title: 'Error detection', url: 'https://book.systemsapproach.org/direct/error.html' },
  ],
});
