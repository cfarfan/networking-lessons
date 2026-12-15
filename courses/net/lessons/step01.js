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
      subs: { par: '1011 0010 → 1101 0010: still 4 ones → passes!' },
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

window.LESSONS.push({
  id: 'wifi-taking-turns',
  step: 1,
  title: 'Wi-Fi: taking turns on the air',
  summary: 'A café full of laptops shares one Wi-Fi channel: each radio listens, waits a random backoff, and expects an ACK, and the more laptops talk, the less each gets.',
  nodes: [
    { id: 'ap', label: 'Café access point', sub: 'one channel', kind: 'infra', icon: 'network', x: 480, y: 100, w: 210 },
    { id: 'ana', label: 'Ana', sub: 'wants to send', kind: 'user', icon: 'laptop', x: 130, y: 330, w: 160 },
    { id: 'ben', label: 'Ben', sub: 'wants to send', kind: 'user', icon: 'laptop', x: 830, y: 330, w: 160 },
    { id: 'crowd', label: '18 more laptops', sub: 'all on one channel', kind: 'user', icon: 'users', x: 480, y: 450, w: 210, appear: 5 },
    { id: 'wall', label: 'Thick wall', sub: 'Ana and Ben can\'t hear each other', kind: 'note', x: 480, y: 300, w: 270, appear: 4, hide: 5 },
  ],
  edges: [
    { id: 'a-ap', from: 'ana', to: 'ap', label: 'frame', bend: -25 },
    { id: 'ap-a', from: 'ap', to: 'ana', label: 'ACK', bend: -25, appear: 3, hide: 4 },
    { id: 'b-ap', from: 'ben', to: 'ap', label: 'frame', bend: 25 },
    { id: 'c-ap', from: 'crowd', to: 'ap', label: 'frames', appear: 5 },
  ],
  steps: [
    {
      title: 'One channel, one talker at a time',
      text: [
        'Twenty laptops in a café share one Wi-Fi channel. If two send at once, the signals overlap at the access point and both frames are garbage: a <b>collision</b>.',
        'So the radios must take turns.',
      ],
      focus: ['ap', 'ana', 'ben', 'a-ap', 'b-ap'],
      flows: [
        { edge: 'a-ap', label: 'frame', tone: 'warn' },
        { edge: 'b-ap', label: 'frame', tone: 'warn' },
      ],
      states: { ap: 'bad' },
      callout: { node: 'ap', text: 'two signals at once → garbage', below: true },
      metrics: [{ label: 'Laptops', value: '20', tone: 'info' }, { label: 'Channels', value: '1 shared', tone: 'warn' }],
    },
    {
      title: 'Listen before talking',
      text: [
        'A radio\'s own signal is far louder than anyone else\'s, so it cannot hear a collision while sending. Wi-Fi tries to avoid one instead.',
        'First rule: <b>carrier sense</b>. Ben is sending, so Ana hears a busy channel and waits.',
      ],
      focus: ['ap', 'ana', 'ben', 'b-ap'],
      flows: [{ edge: 'b-ap', label: 'Ben\'s frame' }],
      states: { ana: 'warn' },
      subs: { ana: 'channel busy · waits', ben: 'sending' },
    },
    {
      title: 'Then wait a random backoff',
      text: [
        'When the channel goes quiet, everyone who was waiting would jump in together. So each picks a <b>random backoff</b>: a number of 9 µs slots to count down.',
        'Ana draws 3 slots, Ben draws 7. Ana\'s countdown ends first, so she sends; Ben hears her and pauses his.',
      ],
      focus: ['ap', 'ana', 'ben', 'a-ap'],
      flows: [{ edge: 'a-ap', label: 'Ana\'s frame', delay: 0.4 }],
      states: { ben: 'warn' },
      subs: { ana: 'backoff 3 slots · sends', ben: 'backoff 7 slots · paused' },
      metrics: [{ label: 'Ana', value: '3 × 9 µs', tone: 'good' }, { label: 'Ben', value: '7 × 9 µs', tone: 'warn' }],
    },
    {
      title: 'An ACK confirms it arrived',
      text: [
        'Since nobody can hear collisions, the access point answers each good frame with a short <b>ACK</b>.',
        'No ACK means "probably collided": Ana sends again after a longer random wait (the backoff window doubles, 15 → 31 → 63 slots).',
      ],
      focus: ['ap', 'ana', 'a-ap', 'ap-a'],
      flows: [
        { edge: 'a-ap', label: 'frame' },
        { edge: 'ap-a', label: 'ACK', tone: 'good', delay: 1.0 },
      ],
      states: { ana: 'good', ap: 'good' },
      subs: { ana: 'got ACK · done' },
      takeaway: 'CSMA/CA: listen, wait a random backoff, send, expect an ACK.',
    },
    {
      title: 'The hidden-node problem',
      text: [
        'Ana and Ben sit on opposite sides of a thick wall. Both hear the access point, but not each other.',
        'Each senses a quiet channel and sends; the frames collide at the access point. This is the <b>hidden-node problem</b>. An optional RTS/CTS exchange asks the access point to reserve the air first.',
      ],
      focus: ['ap', 'ana', 'ben', 'wall', 'a-ap', 'b-ap'],
      flows: [
        { edge: 'a-ap', label: 'frame', tone: 'bad' },
        { edge: 'b-ap', label: 'frame', tone: 'bad' },
      ],
      states: { ap: 'bad', ana: 'warn', ben: 'warn' },
      subs: { ana: 'hears quiet · sends', ben: 'hears quiet · sends' },
      callout: { node: 'ap', text: 'collision: no ACK to either', below: false },
    },
    {
      title: 'More talkers, less for each',
      text: [
        'With all 20 laptops busy, more air goes to backoff, collisions and retries. A link rated 300 Mbit/s may deliver ~150 Mbit/s in total, so about 7 Mbit/s each (rough figures).',
        'The air is <b>shared</b>: every new talker slows the others.',
      ],
      focus: ['ap', 'ana', 'ben', 'crowd', 'a-ap', 'b-ap', 'c-ap'],
      flows: [
        { edge: 'c-ap', label: 'frames', tone: 'warn', count: 3 },
        { edge: 'a-ap', tone: 'warn', delay: 0.5 },
        { edge: 'b-ap', tone: 'warn', delay: 0.9 },
      ],
      states: { ap: 'warn' },
      subs: { ana: 'waiting its turn', ben: 'waiting its turn' },
      metrics: [{ label: 'Link rate', value: '300 Mbit/s', tone: 'info' }, { label: 'Real total', value: '~150 Mbit/s', tone: 'warn' }, { label: 'Per laptop', value: '~7 Mbit/s', tone: 'bad' }],
      takeaway: 'Wi-Fi speed is shared airtime: the more radios talk, the smaller each one\'s share.',
    },
  ],
  quiz: [
    {
      q: 'Why does Wi-Fi need an ACK for every frame, while classic wired Ethernet did not?',
      options: ['Radio frames have no CRC', 'A sending radio cannot hear a collision, so it needs the receiver to confirm', 'ACKs make Wi-Fi faster', 'Wired Ethernet never has errors'],
      answer: 1,
      why: 'A radio\'s own signal drowns out others while it transmits, so it cannot detect collisions. The ACK (or its absence) is how it learns.',
    },
    {
      q: 'Two laptops both waited for a busy channel. Why do they each count down a random number of slots before sending?',
      options: ['So they don\'t both start the moment the channel goes quiet', 'To save battery', 'To let the access point choose a channel'],
      answer: 0,
      why: 'Without random backoff, every waiting radio would transmit at the same instant and collide. Different random waits spread them out.',
    },
  ],
  readMore: [
    { title: 'Wireless', url: 'https://book.systemsapproach.org/direct/wireless.html' },
  ],
});
