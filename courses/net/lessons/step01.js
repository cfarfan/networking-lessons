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
