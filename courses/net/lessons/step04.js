// Step 4: Routing
window.LESSONS.push({
  id: 'distance-vector',
  step: 4,
  title: 'Distance vector and count to infinity',
  summary: 'Four routers in a line share "I can reach X in N hops" with their neighbors; when X\'s link fails, two of them bounce stale news back and forth until the count reaches 16.',
  nodes: [
    { id: 'x', label: 'Network X', sub: '10.1.0.0/16', kind: 'data', icon: 'building', x: 110, y: 100, w: 170 },
    { id: 'r1', label: 'R1', sub: 'X: 1 hop (direct)', kind: 'infra', icon: 'route', x: 110, y: 300, w: 170 },
    { id: 'r2', label: 'R2', sub: 'X: ?', kind: 'infra', icon: 'route', x: 360, y: 300, w: 170 },
    { id: 'r3', label: 'R3', sub: 'X: ?', kind: 'infra', icon: 'route', x: 610, y: 300, w: 170 },
    { id: 'r4', label: 'R4', sub: 'X: ?', kind: 'infra', icon: 'route', x: 850, y: 300, w: 170 },
    { id: 'rule', label: 'Split horizon', sub: 'never tell a neighbor about a route you learned from it', kind: 'note', x: 480, y: 470, w: 380, appear: 5 },
  ],
  edges: [
    { id: 'x-1', from: 'x', to: 'r1', label: 'link', hide: 2 },
    { id: '1-2', from: 'r1', to: 'r2', both: true },
    { id: '2-3', from: 'r2', to: 'r3', both: true },
    { id: '3-4', from: 'r3', to: 'r4', both: true },
  ],
  steps: [
    {
      title: 'Each router knows only its neighbors',
      text: [
        'Four routers sit in a line. R1 is wired to Network X; the others have never heard of it.',
        'In <b>distance vector</b> routing (RIP is the classic one), each router regularly tells its neighbors: "I can reach X in N hops".',
      ],
      focus: ['x', 'r1', 'x-1'],
      states: { r1: 'good' },
      metrics: [{ label: 'Update every', value: '30 s (RIP)', tone: 'info' }],
    },
    {
      title: 'The news spreads one hop per round',
      text: [
        'R1 tells R2 "X in 1". R2 adds one hop for itself: "X in 2, via R1", and tells R3, which tells R4.',
        'No router sees the whole network. Each trusts its <b>neighbor\'s distance</b> and adds 1.',
      ],
      focus: ['r1', 'r2', 'r3', 'r4', '1-2', '2-3', '3-4'],
      flows: [
        { edge: '1-2', label: 'X in 1', tone: 'good' },
        { edge: '2-3', label: 'X in 2', tone: 'good', delay: 1.1 },
        { edge: '3-4', label: 'X in 3', tone: 'good', delay: 2.2 },
      ],
      states: { r2: 'good', r3: 'good', r4: 'good' },
      subs: { r2: 'X: 2 via R1', r3: 'X: 3 via R2', r4: 'X: 4 via R3' },
    },
    {
      title: 'The link to X fails',
      text: [
        'The cable between R1 and X is cut. R1 marks X unreachable.',
        'But before R1 can say so, R2\'s regular update arrives: "X in 2". R1 has no idea that route runs through R1 itself, so it believes it: X in 3, via R2. A <b>routing loop</b> is born.',
      ],
      focus: ['r1', 'r2', '1-2'],
      flows: [{ edge: '1-2', label: 'X in 2', tone: 'bad', reverse: true }],
      states: { r1: 'bad' },
      subs: { r1: 'X: 3 via R2 (wrong)' },
      callout: { node: 'r1', text: 'X is gone… oh, R2 has it in 2!', below: true },
    },
    {
      title: 'Bad news bounces up: 3, 4, 5…',
      text: [
        'R1 tells R2 "X in 3". R2\'s route was via R1, so it updates: X in 4. R1 hears 4 and goes to 5, and so on.',
        'Packets for X ping-pong between R1 and R2 the whole time. This is <b>count to infinity</b>.',
      ],
      focus: ['r1', 'r2', 'r3', '1-2', '2-3'],
      flows: [
        { edge: '1-2', label: 'X in 3', tone: 'bad' },
        { edge: '1-2', label: 'X in 4', tone: 'bad', reverse: true, delay: 1.1 },
        { edge: '1-2', label: 'X in 5', tone: 'bad', delay: 2.2 },
      ],
      states: { r1: 'bad', r2: 'bad', r3: 'warn' },
      subs: { r1: 'X: 5 via R2', r2: 'X: 6 via R1', r3: 'X: 7 via R2', r4: 'X: 8 via R3' },
      metrics: [{ label: 'Hop count', value: '3 → 4 → 5 …', tone: 'bad' }],
    },
    {
      title: '16 means "unreachable"',
      text: [
        'RIP stops the climb with a cap: 16 hops counts as <b>infinity</b>. When the count hits 16, everyone finally drops the route.',
        'With 30-second updates, getting there can take minutes. That is also why RIP only suits networks under 16 hops across.',
      ],
      focus: ['r1', 'r2', 'r3', 'r4', '1-2', '2-3', '3-4'],
      flows: [
        { edge: '1-2', label: 'X in 16', tone: 'warn' },
        { edge: '2-3', tone: 'warn', delay: 1.1 },
        { edge: '3-4', tone: 'warn', delay: 2.2 },
      ],
      states: { r1: 'warn', r2: 'warn', r3: 'warn', r4: 'warn' },
      subs: { r1: 'X: 16 = unreachable', r2: 'X: 16 = unreachable', r3: 'X: 16 = unreachable', r4: 'X: 16 = unreachable' },
      metrics: [{ label: 'Infinity (RIP)', value: '16', tone: 'warn' }, { label: 'Time to agree', value: 'minutes', tone: 'bad' }],
    },
    {
      title: 'Split horizon stops the ping-pong',
      text: [
        'The fix for this case: <b>split horizon</b>. R2 learned X from R1, so it never advertises X back to R1 (or, with poison reverse, sends "X in 16").',
        'When the link fails, R1 hears nothing back, keeps X unreachable, and the bad news flows out in one pass.',
      ],
      focus: ['r1', 'r2', 'r3', 'r4', 'rule', '1-2', '2-3', '3-4'],
      flows: [
        { edge: '1-2', label: 'X unreachable', tone: 'good' },
        { edge: '2-3', tone: 'good', delay: 1.1 },
        { edge: '3-4', tone: 'good', delay: 2.2 },
      ],
      states: { r1: 'good', r2: 'good', r3: 'good', r4: 'good', rule: 'good' },
      subs: { r1: 'X: unreachable', r2: 'X: unreachable', r3: 'X: unreachable', r4: 'X: unreachable' },
      takeaway: 'Distance vector is simple but slow to hear bad news; split horizon and a max of 16 keep loops short.',
    },
  ],
  quiz: [
    {
      q: 'In distance vector routing, what does a router send its neighbors?',
      options: ['A map of every link in the network', 'Its list of destinations and how many hops it needs to reach each', 'Only the routes that changed, flooded to every router', 'The packets it could not deliver'],
      answer: 1,
      why: 'Each router shares its own distance to each destination (its "vector") with direct neighbors only.',
    },
    {
      q: 'R2 learned its route to X from R1. Under split horizon, what does R2 tell R1 about X?',
      options: ['Its full distance to X', 'Nothing (or "X in 16" with poison reverse)', 'R1\'s own distance plus one', 'That X moved'],
      answer: 1,
      why: 'Advertising a route back to the router you learned it from is what lets the two bounce stale news; split horizon suppresses it.',
    },
  ],
  readMore: [
    { title: 'Routing', url: 'https://book.systemsapproach.org/internetworking/routing.html' },
  ],
});

window.LESSONS.push({
  id: 'link-state',
  step: 4,
  title: 'Link state: everyone gets the map',
  summary: 'Five routers flood the costs of their own links until each has the same map, then each runs Dijkstra; when a link fails they re-flood and recompute within moments.',
  nodes: [
    { id: 'a', label: 'Router A', sub: 'knows: B 2, C 5', kind: 'infra', icon: 'route', x: 120, y: 280, w: 170 },
    { id: 'b', label: 'Router B', sub: 'knows: A, C, D', kind: 'infra', icon: 'route', x: 370, y: 100, w: 170 },
    { id: 'c', label: 'Router C', sub: 'knows: A, B, E', kind: 'infra', icon: 'route', x: 370, y: 450, w: 170 },
    { id: 'd', label: 'Router D', sub: 'knows: B, E', kind: 'infra', icon: 'route', x: 640, y: 100, w: 170 },
    { id: 'e', label: 'Router E', sub: 'knows: C, D', kind: 'infra', icon: 'route', x: 850, y: 280, w: 170 },
  ],
  edges: [
    { id: 'ab', from: 'a', to: 'b', label: '2', oneway: false },
    { id: 'ac', from: 'a', to: 'c', label: '5', oneway: false },
    { id: 'bc', from: 'b', to: 'c', label: '1', oneway: false },
    { id: 'bd', from: 'b', to: 'd', label: '3', oneway: false, hide: 4 },
    { id: 'de', from: 'd', to: 'e', label: '2', oneway: false },
    { id: 'ce', from: 'c', to: 'e', label: '6', oneway: false },
  ],
  steps: [
    {
      title: 'Each router knows its own links',
      text: [
        'Five routers in one company network. Each link has a <b>cost</b>, set by the admin: lower means faster or cheaper.',
        'At first, each router only knows its own links. Router A knows: B at cost 2, C at cost 5.',
      ],
      focus: ['a', 'b', 'c', 'ab', 'ac'],
      states: { a: 'pulse' },
      metrics: [{ label: 'Routers', value: '5', tone: 'info' }, { label: 'Links', value: '6', tone: 'info' }],
    },
    {
      title: 'Flood your links to everyone',
      text: [
        'Each router packs its links into a <b>link-state advertisement</b> (LSA) and sends it to its neighbors, who pass it on unchanged to theirs.',
        'A\'s LSA "A–B 2, A–C 5" reaches every router within milliseconds.',
      ],
      focus: ['a', 'b', 'c', 'd', 'e', 'ab', 'ac', 'bd', 'ce'],
      flows: [
        { edge: 'ab', label: 'A\'s LSA', tone: 'info' },
        { edge: 'ac', tone: 'info' },
        { edge: 'bd', tone: 'info', delay: 1.2 },
        { edge: 'ce', tone: 'info', delay: 1.2 },
      ],
      states: { b: 'pulse', c: 'pulse', d: 'pulse', e: 'pulse' },
    },
    {
      title: 'Everyone has the same map',
      text: [
        'Once every router\'s LSA has spread, all five hold the same <b>link-state database</b>: 5 routers, 6 links, every cost.',
        'Unlike distance vector, nobody relies on a neighbor\'s opinion; each sees the whole picture.',
      ],
      states: { a: 'good', b: 'good', c: 'good', d: 'good', e: 'good' },
      subs: { a: 'map: 5 routers, 6 links', b: 'map: 5 routers, 6 links', c: 'map: 5 routers, 6 links', d: 'map: 5 routers, 6 links', e: 'map: 5 routers, 6 links' },
      takeaway: 'Link state: share facts about your links, and let everyone compute.',
    },
    {
      title: 'Each runs Dijkstra on the map',
      text: [
        'Router A runs <b>Dijkstra\'s algorithm</b>: grow the cheapest paths outward from itself. To reach E: A–B–D–E costs 2 + 3 + 2 = 7, cheaper than A–B–C–E (9) or A–C–E (11).',
        'A sends packets for E to B. Each router computes its own tree the same way.',
      ],
      focus: ['a', 'b', 'd', 'e', 'ab', 'bd', 'de'],
      flows: [
        { edge: 'ab', label: 'to E', tone: 'good' },
        { edge: 'bd', tone: 'good', delay: 1.1 },
        { edge: 'de', tone: 'good', delay: 2.2 },
      ],
      states: { e: 'good' },
      subs: { a: 'to E: via B · cost 7' },
      metrics: [{ label: 'A → E', value: 'cost 7', tone: 'good' }],
    },
    {
      title: 'A link fails: flood again',
      text: [
        'The B–D link goes down. B and D notice within a second and flood new LSAs without that link.',
        'Every router updates its map and reruns Dijkstra. There is no slow back-and-forth: the facts arrive and the math is redone. This fast recovery is called <b>convergence</b>.',
      ],
      focus: ['a', 'b', 'c', 'd', 'e', 'ab', 'bc', 'de', 'ce'],
      flows: [
        { edge: 'ab', label: 'B–D down', tone: 'warn', reverse: true },
        { edge: 'bc', tone: 'warn' },
        { edge: 'de', label: 'B–D down', tone: 'warn' },
        { edge: 'ce', tone: 'warn', reverse: true, delay: 1.1 },
      ],
      states: { b: 'warn', d: 'warn' },
      subs: { a: 'map: 5 routers, 5 links', b: 'map: 5 routers, 5 links', c: 'map: 5 routers, 5 links', d: 'map: 5 routers, 5 links', e: 'map: 5 routers, 5 links' },
    },
    {
      title: 'A new best path, in moments',
      text: [
        'A\'s new shortest path to E is A–B–C–E: 2 + 1 + 6 = 9. Traffic shifts over as soon as the new LSAs land.',
        'This is how <b>OSPF</b> works inside most company and ISP networks.',
      ],
      focus: ['a', 'b', 'c', 'e', 'ab', 'bc', 'ce'],
      flows: [
        { edge: 'ab', label: 'to E', tone: 'good' },
        { edge: 'bc', tone: 'good', delay: 1.1 },
        { edge: 'ce', tone: 'good', delay: 2.2 },
      ],
      states: { a: 'good', e: 'good' },
      subs: { a: 'to E: via B · cost 9' },
      metrics: [{ label: 'A → E', value: 'cost 9', tone: 'good' }, { label: 'Recovery', value: '< 1 s typical', tone: 'good' }],
      takeaway: 'Flood link facts, compute shortest paths locally, reflood on change: fast and loop-free once maps agree.',
    },
  ],
  quiz: [
    {
      q: 'What does a link-state router send in its advertisements?',
      options: ['Its distance to every destination', 'The cost of each of its own links, flooded to every router', 'Its full routing table, to neighbors only', 'Only the shortest path it computed'],
      answer: 1,
      why: 'Each router describes just its own links; flooding gets that to everyone, and each builds the full map and runs Dijkstra itself.',
    },
    {
      q: 'Links: A–B 1, B–E 8, A–C 4, C–E 3. What is A\'s cheapest path to E?',
      options: ['A–B–E, cost 9', 'A–C–E, cost 7', 'A–B–C–E', 'They cost the same'],
      answer: 1,
      why: 'A–C–E = 4 + 3 = 7 beats A–B–E = 1 + 8 = 9. Dijkstra compares total path cost, not the first hop.',
    },
  ],
  readMore: [
    { title: 'Routing', url: 'https://book.systemsapproach.org/internetworking/routing.html' },
  ],
});
