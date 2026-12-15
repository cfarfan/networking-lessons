// Step 2: Switches
window.LESSONS.push({
  id: 'learning-switch',
  step: 2,
  title: 'A switch learns where devices are',
  summary: 'A 4-port switch starts with an empty table, learns each sender\'s MAC address and port, floods only when it does not know, and soon sends each frame to one port.',
  nodes: [
    { id: 'sw', label: 'Switch', sub: '4 ports', kind: 'infra', icon: 'network', x: 480, y: 290, w: 170 },
    { id: 'tbl', label: 'MAC table', sub: '(empty)', kind: 'data', icon: 'table', x: 480, y: 90, w: 300 },
    { id: 'ana', label: 'Ana', sub: 'a4:5e… · port 1', kind: 'user', icon: 'laptop', x: 130, y: 200, w: 170 },
    { id: 'ben', label: 'Ben', sub: 'f0:18… · port 2', kind: 'user', icon: 'laptop', x: 830, y: 200, w: 170 },
    { id: 'prn', label: 'Printer', sub: '00:1b… · port 3', kind: 'infra', icon: 'file', x: 130, y: 440, w: 170 },
    { id: 'nas', label: 'File server', sub: '3c:7d… · port 4', kind: 'data', icon: 'database', x: 830, y: 440, w: 170 },
  ],
  edges: [
    { id: 'a-s', from: 'ana', to: 'sw', label: 'port 1', both: true },
    { id: 's-b', from: 'sw', to: 'ben', label: 'port 2', both: true },
    { id: 's-p', from: 'sw', to: 'prn', label: 'port 3', both: true },
    { id: 's-n', from: 'sw', to: 'nas', label: 'port 4', both: true },
    { id: 's-t', from: 'sw', to: 'tbl', dashed: true, oneway: false },
  ],
  steps: [
    {
      title: 'A new switch knows nothing',
      text: [
        'An office plugs four devices into a 4-port <b>switch</b>. Unlike a shared link, the switch can send a frame out of just one port.',
        'To do that it needs to know which MAC address sits behind which port. Its table starts empty.',
      ],
      focus: ['sw', 'tbl', 's-t'],
      states: { tbl: 'pulse' },
      metrics: [{ label: 'Table entries', value: '0', tone: 'warn' }],
    },
    {
      title: 'Learn from the sender',
      text: [
        'Ana sends a frame to Ben. It enters on port 1, from MAC <code>a4:5e…</code>.',
        'The switch writes that down: <b>source MAC → port</b>. Now it knows where Ana is, just by watching her send.',
      ],
      focus: ['ana', 'sw', 'tbl', 'a-s', 's-t'],
      flows: [{ edge: 'a-s', label: 'to f0:18…' }, { edge: 's-t', label: 'learn', tone: 'good', delay: 1.0 }],
      states: { tbl: 'good' },
      subs: { tbl: 'a4:5e… → port 1' },
      metrics: [{ label: 'Table entries', value: '1', tone: 'info' }],
    },
    {
      title: 'Unknown destination: flood',
      text: [
        'Where is Ben\'s <code>f0:18…</code>? Not in the table yet. So the switch <b>floods</b>: it copies the frame out of every port except the one it came in on.',
        'Ben keeps it; the printer and the file server drop it.',
      ],
      focus: ['sw', 'ben', 'prn', 'nas', 's-b', 's-p', 's-n'],
      flows: [
        { edge: 's-b', label: 'copy', tone: 'good' },
        { edge: 's-p', label: 'copy', tone: 'warn' },
        { edge: 's-n', label: 'copy', tone: 'warn' },
      ],
      states: { ben: 'good', prn: 'bad', nas: 'bad' },
      metrics: [{ label: 'Copies sent', value: '3', tone: 'warn' }],
    },
    {
      title: 'The reply teaches it the other side',
      text: [
        'Ben answers. His frame enters on port 2, so the switch learns <code>f0:18…</code> → port 2.',
        'The destination, Ana, is already in the table, so this frame goes out of port 1 only: <b>forwarding</b>.',
      ],
      focus: ['ana', 'ben', 'sw', 'tbl', 'a-s', 's-b', 's-t'],
      flows: [
        { edge: 's-b', label: 'to a4:5e…', reverse: true },
        { edge: 's-t', label: 'learn', tone: 'good', delay: 0.9 },
        { edge: 'a-s', label: 'port 1 only', tone: 'good', reverse: true, delay: 1.4 },
      ],
      states: { tbl: 'good', ana: 'good' },
      subs: { tbl: 'a4:5e… → port 1 · f0:18… → port 2' },
      metrics: [{ label: 'Table entries', value: '2', tone: 'info' }, { label: 'Copies sent', value: '1', tone: 'good' }],
    },
    {
      title: 'Now frames go to one port',
      text: [
        'From here on, Ana → Ben goes in port 1 and out port 2, nowhere else. The printer and file server don\'t even see it.',
        'Each port gets <b>only its own traffic</b>, so two pairs can talk at full speed at the same time.',
      ],
      focus: ['ana', 'ben', 'sw', 'a-s', 's-b'],
      flows: [
        { edge: 'a-s', label: 'to Ben' },
        { edge: 's-b', label: 'port 2 only', tone: 'good', delay: 1.0 },
      ],
      states: { ben: 'good' },
      metrics: [{ label: 'Copies sent', value: '1 (was 3)', tone: 'good' }],
      takeaway: 'Learn the source, look up the destination, forward to one port; flood only when you don\'t know.',
    },
    {
      title: 'Entries expire',
      text: [
        'Devices move and unplug, so each entry has a timer, typically 300 seconds. A MAC that stays silent that long is <b>aged out</b>.',
        'After that, the next frame for it is flooded again and the switch relearns, a few frames later.',
      ],
      focus: ['sw', 'tbl', 'prn', 'nas', 's-t'],
      flows: [{ edge: 's-t', label: 'age out', tone: 'warn' }],
      states: { tbl: 'warn' },
      subs: { tbl: 'each entry: 300 s idle timer' },
      metrics: [{ label: 'Aging time', value: '300 s', tone: 'info' }],
      takeaway: 'A switch\'s table is a cache it fills by listening.',
    },
  ],
  quiz: [
    {
      q: 'A switch has never seen MAC 3c:7d… send anything. A frame for 3c:7d… arrives on port 1. What does the switch do?',
      options: ['Drops it', 'Sends it out every port except port 1', 'Sends it back out of port 1', 'Asks the router where 3c:7d… is'],
      answer: 1,
      why: 'An unknown destination is flooded out of all other ports. The switch will learn 3c:7d…\'s port the first time that device sends.',
    },
    {
      q: 'How does a switch learn which port Ana is on?',
      options: ['From the destination MAC of frames sent to Ana', 'From the source MAC of frames Ana sends', 'From Ana\'s IP address', 'An admin types it in'],
      answer: 1,
      why: 'Every frame carries its sender\'s MAC, and the switch knows which port it came in on: that pair goes into the table.',
    },
  ],
  readMore: [
    { title: 'Switching basics', url: 'https://book.systemsapproach.org/internetworking/switching.html' },
    { title: 'Switched Ethernet', url: 'https://book.systemsapproach.org/internetworking/ethernet.html' },
  ],
});

window.LESSONS.push({
  id: 'vlans',
  step: 2,
  title: 'VLANs: one switch, separate networks',
  summary: 'A small office splits one switch into a staff VLAN and a guest VLAN, so guest broadcasts stay out and Mallory can only reach the file server through a router.',
  groups: [
    { id: 'g10', label: 'VLAN 10 · staff', x: 25, y: 120, w: 260, h: 390, appear: 1 },
    { id: 'g20', label: 'VLAN 20 · guests', x: 675, y: 120, w: 260, h: 390, appear: 1 },
  ],
  nodes: [
    { id: 'sw', label: 'Office switch', sub: 'ports 1–5', kind: 'infra', icon: 'network', x: 480, y: 330, w: 190 },
    { id: 'ana', label: 'Ana', sub: 'staff · port 1', kind: 'user', icon: 'laptop', x: 155, y: 210, w: 170 },
    { id: 'files', label: 'File server', sub: 'staff · port 2', kind: 'data', icon: 'database', x: 155, y: 430, w: 170 },
    { id: 'phone', label: 'Guest phone', sub: 'guest · port 3', kind: 'user', icon: 'mobile', x: 805, y: 210, w: 170 },
    { id: 'mal', label: 'Mallory', sub: 'guest · port 4', kind: 'user', tag: 'attacker', icon: 'mask', x: 805, y: 430, w: 170 },
    { id: 'rtr', label: 'Router', sub: 'rules between VLANs', kind: 'infra', icon: 'route', x: 480, y: 90, w: 200, appear: 3 },
  ],
  edges: [
    { id: 'a-s', from: 'ana', to: 'sw', both: true },
    { id: 'f-s', from: 'files', to: 'sw', both: true },
    { id: 'p-s', from: 'phone', to: 'sw', both: true },
    { id: 'm-s', from: 'mal', to: 'sw', both: true },
    { id: 's-r', from: 'sw', to: 'rtr', label: 'trunk · port 5', both: true, appear: 3 },
  ],
  steps: [
    {
      title: 'Staff and guests on one switch',
      text: [
        'A small office has one switch. Staff laptops and the file server are on it, and so is the guest Wi-Fi.',
        'As one network, every guest broadcast reaches staff machines, and Mallory, a guest, can send frames straight to the file server. One switch means one <b>broadcast domain</b>.',
      ],
      flows: [
        { edge: 'm-s', label: 'to file server', tone: 'bad' },
        { edge: 'f-s', tone: 'bad', reverse: true, delay: 1.0 },
      ],
      states: { files: 'bad', mal: 'warn' },
      metrics: [{ label: 'Networks', value: '1', tone: 'bad' }],
    },
    {
      title: 'Put each port in a VLAN',
      text: [
        'The admin assigns ports to a <b>VLAN</b> (virtual LAN): ports 1–2 to VLAN 10 for staff, ports 3–4 to VLAN 20 for guests.',
        'The switch now behaves like two separate switches. A frame from a VLAN 20 port only ever leaves through VLAN 20 ports.',
      ],
      focus: ['sw', 'g10', 'g20', 'mal', 'files', 'm-s'],
      flows: [{ edge: 'm-s', label: 'to file server', tone: 'bad' }],
      states: { sw: 'good', files: 'good' },
      subs: { sw: 'VLAN 10: 1–2 · VLAN 20: 3–4' },
      callout: { node: 'sw', text: 'port 2 is VLAN 10: not for you', below: true },
      metrics: [{ label: 'Networks', value: '2', tone: 'good' }],
    },
    {
      title: 'Broadcasts stay inside',
      text: [
        'The guest phone sends a broadcast. The switch floods it only to the other VLAN 20 port, Mallory\'s.',
        'Ana and the file server never see it. Each VLAN is its own <b>broadcast domain</b>.',
      ],
      focus: ['sw', 'phone', 'mal', 'g20', 'p-s', 'm-s'],
      flows: [
        { edge: 'p-s', label: 'broadcast', tone: 'warn' },
        { edge: 'm-s', tone: 'warn', reverse: true, delay: 1.0 },
      ],
      states: { ana: 'good', files: 'good' },
      takeaway: 'A VLAN splits one physical switch into separate networks.',
    },
    {
      title: 'A trunk carries tagged frames',
      text: [
        'To leave its VLAN, a frame must go through a router. One cable to the router carries both VLANs: a <b>trunk</b>.',
        'On a trunk each frame gets a 4-byte <b>802.1Q</b> tag with its VLAN number (12 bits, so up to 4,094 VLANs).',
      ],
      focus: ['sw', 'rtr', 'ana', 'a-s', 's-r'],
      flows: [
        { edge: 'a-s', label: 'frame' },
        { edge: 's-r', label: 'tag 10', delay: 1.0 },
      ],
      callout: { node: 'rtr', text: '802.1Q tag: VLAN 10', below: false },
      metrics: [{ label: 'Tag size', value: '4 B', tone: 'info' }, { label: 'VLAN IDs', value: '1–4094', tone: 'info' }],
    },
    {
      title: 'The router decides who may cross',
      text: [
        'Mallory tries again. Her frame reaches the router tagged 20. The router has a rule: guests may reach the internet, not VLAN 10.',
        'It drops her packet. Crossing VLANs is now a <b>routing decision</b> with rules, not an accident.',
      ],
      focus: ['sw', 'rtr', 'mal', 'm-s', 's-r'],
      flows: [
        { edge: 'm-s', label: 'to file server', tone: 'warn' },
        { edge: 's-r', label: 'tag 20', tone: 'bad', delay: 1.0 },
      ],
      states: { rtr: 'bad', files: 'good' },
      subs: { rtr: 'guests → staff: denied' },
      metrics: [{ label: 'Mallory → files', value: 'blocked', tone: 'good' }],
      takeaway: 'Same VLAN: the switch delivers. Different VLAN: only through a router, under its rules.',
    },
  ],
  quiz: [
    {
      q: 'Ports 1–2 are VLAN 10 and ports 3–4 are VLAN 20 on one switch with no trunk. A device on port 3 sends a broadcast. Which ports get it?',
      options: ['1, 2 and 4', 'Only 4', 'None', 'All of them, because broadcasts go everywhere'],
      answer: 1,
      why: 'A broadcast is flooded only inside its own VLAN. (If a trunk also carried VLAN 20, the router would get a tagged copy too.)',
    },
    {
      q: 'Why does a trunk link add an 802.1Q tag to each frame?',
      options: ['To encrypt the frame', 'So the other end knows which VLAN the frame belongs to', 'To make the frame fit the MTU', 'To replace the MAC addresses'],
      answer: 1,
      why: 'One cable carries several VLANs; the 12-bit VLAN ID in the tag tells the receiver which network each frame is in.',
    },
  ],
  readMore: [
    { title: 'Switched Ethernet', url: 'https://book.systemsapproach.org/internetworking/ethernet.html' },
  ],
});

window.LESSONS.push({
  id: 'spanning-tree',
  step: 2,
  title: 'Spanning tree: why a loop melts a network',
  summary: 'Three switches cabled in a triangle trap one broadcast in an endless loop; spanning tree blocks one port to break the loop and opens it again when a link fails.',
  nodes: [
    { id: 's1', label: 'Switch 1', sub: 'ID 4096', kind: 'infra', icon: 'network', x: 480, y: 110, w: 180 },
    { id: 's2', label: 'Switch 2', sub: 'ID 8192', kind: 'infra', icon: 'network', x: 220, y: 400, w: 180 },
    { id: 's3', label: 'Switch 3', sub: 'ID 32768', kind: 'infra', icon: 'network', x: 740, y: 400, w: 180 },
    { id: 'ana', label: 'Ana', sub: 'on switch 2', kind: 'user', icon: 'laptop', x: 110, y: 160, w: 150 },
    { id: 'ben', label: 'Ben', sub: 'on switch 3', kind: 'user', icon: 'laptop', x: 850, y: 160, w: 150 },
  ],
  edges: [
    { id: 'a-2', from: 'ana', to: 's2' },
    { id: '3-b', from: 's3', to: 'ben' },
    { id: '2-1', from: 's2', to: 's1', label: 'cable A', oneway: false, hide: 5 },
    { id: '1-3', from: 's1', to: 's3', label: 'cable B', oneway: false },
    { id: '3-2', from: 's3', to: 's2', label: 'backup cable', oneway: false },
  ],
  steps: [
    {
      title: 'A backup cable makes a triangle',
      text: [
        'An office links three switches. To survive a cable failure, someone adds a third cable between switches 2 and 3.',
        'Now there are two paths between any two switches: a <b>loop</b>.',
      ],
      focus: ['s1', 's2', 's3', '2-1', '1-3', '3-2'],
      states: { s1: 'pulse', s2: 'pulse', s3: 'pulse' },
      metrics: [{ label: 'Paths between switches', value: '2', tone: 'warn' }],
    },
    {
      title: 'One broadcast goes round and round',
      text: [
        'Ana sends one broadcast. Switch 2 floods it to switches 1 and 3. Each floods it on to the other, which floods it back to switch 2.',
        'Ethernet frames have no hop counter, so nothing ever kills them: a <b>broadcast loop</b>.',
      ],
      focus: ['ana', 's1', 's2', 's3', 'a-2', '2-1', '1-3', '3-2'],
      flows: [
        { edge: 'a-2', label: 'broadcast', duration: 0.8 },
        { edge: '2-1', tone: 'bad', delay: 0.8, duration: 0.9 },
        { edge: '1-3', tone: 'bad', delay: 1.7, duration: 0.9 },
        { edge: '3-2', tone: 'bad', delay: 2.6, duration: 0.9 },
      ],
      states: { s2: 'warn' },
    },
    {
      title: 'Broadcast storm',
      text: [
        'Every lap makes more copies, and each copy is flooded again. Within a second the links are full: a <b>broadcast storm</b>.',
        'Switches see Ana\'s MAC arrive on different ports and keep rewriting their tables. Ben\'s traffic can\'t get through.',
      ],
      focus: ['s1', 's2', 's3', 'ben', '2-1', '1-3', '3-2', '3-b'],
      flows: [
        { edge: '2-1', label: 'copies', tone: 'bad', count: 3, duration: 0.9 },
        { edge: '1-3', tone: 'bad', count: 3, duration: 0.9, delay: 0.3 },
        { edge: '3-2', tone: 'bad', count: 3, duration: 0.9, delay: 0.6 },
      ],
      states: { s1: 'bad', s2: 'bad', s3: 'bad', ben: 'bad' },
      metrics: [{ label: 'Link use', value: '100 %', tone: 'bad' }, { label: 'Frames lost', value: 'most', tone: 'bad' }],
    },
    {
      title: 'Spanning tree blocks one port',
      text: [
        'With the <b>spanning tree protocol</b>, switches exchange small messages (BPDUs) and elect a root: the lowest ID, switch 1.',
        'Each switch keeps its best path to the root. On the backup cable, switch 3\'s port loses and is <b>blocked</b>: no data frames pass. The loop is gone.',
      ],
      focus: ['s1', 's2', 's3', '2-1', '1-3'],
      states: { s1: 'good', s3: 'warn' },
      subs: { s1: 'ID 4096 · root', s3: 'ID 32768 · 1 port blocked' },
      labels: { '3-2': 'blocked' },
      callout: { node: 's1', text: 'lowest ID wins: I am root', below: true },
      takeaway: 'Spanning tree turns a loop into a tree by switching off just enough ports.',
    },
    {
      title: 'Each broadcast crosses every link once',
      text: [
        'Ana\'s broadcast now goes switch 2 → switch 1 → switch 3 → Ben, and stops. Nothing comes back.',
        'The backup cable sits idle, a <b>standby</b> path.',
      ],
      focus: ['ana', 'ben', 's1', 's2', 's3', 'a-2', '2-1', '1-3', '3-b'],
      flows: [
        { edge: 'a-2', label: 'broadcast', tone: 'good', duration: 0.8 },
        { edge: '2-1', tone: 'good', delay: 0.8, duration: 0.9 },
        { edge: '1-3', tone: 'good', delay: 1.7, duration: 0.9 },
        { edge: '3-b', tone: 'good', delay: 2.6, duration: 0.8 },
      ],
      states: { s1: 'good', s2: 'good', s3: 'good', ben: 'good' },
      metrics: [{ label: 'Copies per broadcast', value: '1 per link', tone: 'good' }],
    },
    {
      title: 'A cable fails: the backup opens',
      text: [
        'Cable A is cut. The switches notice the missing BPDUs, recompute the tree, and switch 3 <b>unblocks</b> its port.',
        'Rapid spanning tree does this in about a second; the original protocol took 30–50 seconds.',
      ],
      focus: ['ana', 'ben', 's1', 's2', 's3', 'a-2', '3-2', '1-3', '3-b'],
      flows: [
        { edge: 'a-2', label: 'broadcast', tone: 'good', duration: 0.8 },
        { edge: '3-2', tone: 'good', reverse: true, delay: 0.8, duration: 0.9 },
        { edge: '3-b', tone: 'good', delay: 1.7, duration: 0.8 },
        { edge: '1-3', tone: 'good', reverse: true, delay: 1.7, duration: 0.9 },
      ],
      states: { s1: 'good', s2: 'good', s3: 'good', ben: 'good' },
      subs: { s3: 'ID 32768 · all forwarding' },
      labels: { '3-2': 'now forwarding' },
      metrics: [{ label: 'Recovery (RSTP)', value: '~1 s', tone: 'good' }, { label: 'Classic STP', value: '30–50 s', tone: 'warn' }],
      takeaway: 'Redundant cables are safe only with spanning tree: one path in use, the others on standby.',
    },
  ],
  quiz: [
    {
      q: 'Why can a broadcast circle a switch loop forever, while an IP packet in a routing loop eventually dies?',
      options: ['Switches are faster than routers', 'Ethernet frames have no TTL or hop counter; IP packets do', 'Broadcasts are bigger', 'Routers drop all broadcasts'],
      answer: 1,
      why: 'Each router lowers an IP packet\'s TTL and drops it at 0. A switch forwards frames unchanged, so a looping frame never expires.',
    },
    {
      q: 'Four switches are wired in a ring (four cables). With spanning tree running, how many cables carry data normally?',
      options: ['4', '3', '2', '1'],
      answer: 1,
      why: 'A tree joining 4 switches has 3 links. Spanning tree blocks one port to cut the fourth cable, which waits as a backup.',
    },
  ],
  readMore: [
    { title: 'Switching basics', url: 'https://book.systemsapproach.org/internetworking/switching.html' },
    { title: 'Switched Ethernet', url: 'https://book.systemsapproach.org/internetworking/ethernet.html' },
  ],
});
