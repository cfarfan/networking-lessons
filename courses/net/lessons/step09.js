// Step 9: Naming
window.LESSONS.push({
  id: 'dns-lookup',
  step: 9,
  title: 'DNS lookup, step by step',
  summary: 'Ana types shop.example: her laptop asks one resolver, which walks from the root to the TLD to the shop\'s own name server and brings back one address.',
  nodes: [
    { id: 'ana', label: 'Ana\'s laptop', sub: 'stub resolver', kind: 'user', icon: 'laptop', x: 110, y: 270, w: 180 },
    { id: 'res', label: 'Recursive resolver', sub: '198.51.100.53', kind: 'service', tag: 'ISP', icon: 'search', x: 440, y: 270, w: 200 },
    { id: 'root', label: 'Root server', sub: 'knows every TLD', kind: 'external', tag: 'DNS', icon: 'globe', x: 830, y: 90, w: 200, appear: 1 },
    { id: 'tld', label: '.example TLD', sub: 'knows who runs shop.example', kind: 'external', tag: 'DNS', icon: 'list', x: 830, y: 270, w: 200, appear: 2 },
    { id: 'auth', label: 'ns1.shop.example', sub: 'authoritative', kind: 'external', tag: 'DNS', icon: 'book', x: 830, y: 450, w: 200, appear: 3 },
  ],
  edges: [
    { id: 'a-r', from: 'ana', to: 'res', label: 'question', bend: -35 },
    { id: 'r-a', from: 'res', to: 'ana', label: 'answer', bend: -35, appear: 4 },
    { id: 'r-root', from: 'res', to: 'root', label: 'ask', bend: -30, appear: 1 },
    { id: 'root-r', from: 'root', to: 'res', label: 'referral', bend: -30, appear: 1 },
    { id: 'r-tld', from: 'res', to: 'tld', label: 'ask', bend: -30, appear: 2 },
    { id: 'tld-r', from: 'tld', to: 'res', label: 'referral', bend: -30, appear: 2 },
    { id: 'r-auth', from: 'res', to: 'auth', label: 'ask', bend: -30, appear: 3 },
    { id: 'auth-r', from: 'auth', to: 'res', label: 'answer', bend: -30, appear: 3 },
  ],
  steps: [
    {
      title: 'One question to one resolver',
      text: [
        'Ana types shop.example. Her laptop runs only a tiny <b>stub resolver</b>: it sends one question to the recursive resolver her network gave her, and waits.',
        'Nothing is cached anywhere yet.',
      ],
      focus: ['ana', 'res', 'a-r'],
      flows: [{ edge: 'a-r', label: 'shop.example A?' }],
      metrics: [{ label: 'Cache', value: 'empty', tone: 'warn' }, { label: 'Elapsed', value: '5 ms', tone: 'info' }],
    },
    {
      title: 'The root points to the TLD',
      text: [
        'The resolver starts at the top. A <b>root server</b> doesn\'t know shop.example, but it knows who runs every top-level domain.',
        'It answers with a referral: "ask the .example servers, here are their names and addresses".',
      ],
      focus: ['res', 'root', 'r-root', 'root-r'],
      flows: [
        { edge: 'r-root', label: 'shop.example?' },
        { edge: 'root-r', label: 'go to .example', tone: 'info', delay: 1.2 },
      ],
      metrics: [{ label: 'Elapsed', value: '35 ms', tone: 'info' }],
    },
    {
      title: 'The TLD points to the shop\'s server',
      text: [
        'The <b>TLD server</b> for .example doesn\'t hold the shop\'s address either. It knows which name servers the shop registered: ns1.shop.example, at 203.0.113.53.',
        'Another referral, one level down.',
      ],
      focus: ['res', 'tld', 'r-tld', 'tld-r'],
      flows: [
        { edge: 'r-tld', label: 'shop.example?' },
        { edge: 'tld-r', label: 'ask ns1', tone: 'info', delay: 1.2 },
      ],
      metrics: [{ label: 'Elapsed', value: '65 ms', tone: 'info' }],
    },
    {
      title: 'The authoritative server answers',
      text: [
        'ns1.shop.example is <b>authoritative</b>: it holds the shop\'s records itself. It returns an A record (IPv4) 203.0.113.10, and an AAAA record (IPv6) 2001:db8::10 if asked.',
        'This is the first actual answer.',
      ],
      focus: ['res', 'auth', 'r-auth', 'auth-r'],
      flows: [
        { edge: 'r-auth', label: 'shop.example A?' },
        { edge: 'auth-r', label: '203.0.113.10', tone: 'good', delay: 1.2 },
      ],
      states: { auth: 'good' },
      callout: { node: 'auth', text: 'shop.example. A 203.0.113.10', below: true },
      metrics: [{ label: 'Elapsed', value: '95 ms', tone: 'info' }],
    },
    {
      title: 'Four servers, one answer',
      text: [
        'The resolver hands Ana the address and keeps a copy. Her laptop can now open a connection to 203.0.113.10.',
        'The resolver did all the walking: that is what <b>recursive</b> means. Ana asked once.',
      ],
      focus: ['ana', 'res', 'r-a', 'a-r'],
      flows: [{ edge: 'r-a', label: '203.0.113.10', tone: 'good' }],
      states: { ana: 'good', res: 'good' },
      subs: { res: '198.51.100.53 · cached' },
      metrics: [{ label: 'Total', value: '~100 ms', tone: 'warn' }, { label: 'Servers involved', value: '4', tone: 'info' }],
      takeaway: 'Root → TLD → authoritative: each one points to the next until one knows.',
    },
  ],
  quiz: [
    {
      q: 'A resolver with an empty cache looks up api.bank.example. Which server actually returns the IP address?',
      options: ['A root server', 'The .example TLD server', 'The authoritative name server for bank.example', 'Ana\'s laptop'],
      answer: 2,
      why: 'Root and TLD servers only refer the resolver downward. The authoritative server for the zone holds the record itself.',
    },
    {
      q: 'What does a referral from a root server contain?',
      options: ['The final IP address', 'The names and addresses of the servers for the next level down', 'An error, because the root does not know the name'],
      answer: 1,
      why: 'A referral is "I don\'t know, but these servers are responsible for that part of the name". The resolver follows it.',
    },
  ],
  readMore: [
    { title: 'Infrastructure applications (DNS)', url: 'https://book.systemsapproach.org/applications/infrastructure.html' },
    { title: 'RFC 1034: DNS concepts', url: 'https://www.rfc-editor.org/rfc/rfc1034' },
  ],
});

window.LESSONS.push({
  id: 'dns-ttl',
  step: 9,
  title: 'Caching and TTLs',
  summary: 'shop.example moves to a new server: with a one-day TTL some visitors keep going to the old address for a day; lowering the TTL to 300 s first makes the switch take minutes.',
  nodes: [
    { id: 'ana', label: 'Ana', sub: 'asks first', kind: 'user', icon: 'laptop', x: 120, y: 110, w: 170 },
    { id: 'ben', label: 'Ben', sub: 'an hour later', kind: 'user', icon: 'mobile', x: 120, y: 430, w: 170 },
    { id: 'res', label: 'Resolver cache', sub: 'empty', kind: 'data', tag: 'resolver', icon: 'database', x: 430, y: 300, w: 260 },
    { id: 'auth', label: 'ns1.shop.example', sub: 'A 203.0.113.10 · TTL 86,400', kind: 'external', tag: 'DNS', icon: 'book', x: 790, y: 100, w: 260 },
    { id: 'old', label: 'Old server', sub: '203.0.113.10', kind: 'external', tag: 'server', icon: 'server', x: 810, y: 290, w: 200, appear: 2 },
    { id: 'new', label: 'New server', sub: '198.51.100.20', kind: 'external', tag: 'server', icon: 'server', x: 810, y: 450, w: 200, appear: 2 },
  ],
  edges: [
    { id: 'ana-r', from: 'ana', to: 'res', label: 'lookup', both: true },
    { id: 'ben-r', from: 'ben', to: 'res', label: 'lookup', both: true, appear: 1 },
    { id: 'r-auth', from: 'res', to: 'auth', label: 'ask', both: true },
    { id: 'ana-old', from: 'ana', to: 'old', label: 'HTTPS', bend: -40, appear: 2 },
    { id: 'ben-new', from: 'ben', to: 'new', label: 'HTTPS', appear: 3 },
  ],
  steps: [
    {
      title: 'Every answer comes with a TTL',
      text: [
        'Ana looks up shop.example. The authoritative server answers 203.0.113.10 with a <b>TTL</b> (time to live) of 86,400 seconds: one day.',
        'The TTL tells every resolver how long it may reuse that answer without asking again.',
      ],
      focus: ['ana', 'res', 'auth', 'ana-r', 'r-auth'],
      flows: [
        { edge: 'ana-r', label: 'shop.example?' },
        { edge: 'r-auth', label: 'ask', delay: 0.6 },
        { edge: 'r-auth', label: 'A + TTL', tone: 'good', reverse: true, delay: 1.4 },
      ],
      subs: { res: 'A 203.0.113.10 · 86,400 s left' },
      metrics: [{ label: 'TTL', value: '86,400 s = 1 day', tone: 'info' }],
    },
    {
      title: 'A cache hit: no trip upstream',
      text: [
        'An hour later Ben asks the same resolver. It still has the answer, with 82,800 s left, and replies in about 2 ms.',
        'This <b>cache hit</b> never reaches the authoritative server. Caching is why DNS can answer billions of lookups a day.',
      ],
      focus: ['ben', 'res', 'ben-r'],
      flows: [
        { edge: 'ben-r', label: 'shop.example?' },
        { edge: 'ben-r', label: 'from cache', tone: 'good', reverse: true, delay: 1.0 },
      ],
      subs: { res: 'A 203.0.113.10 · 82,800 s left' },
      states: { res: 'good' },
      metrics: [{ label: 'Answer time', value: '2 ms', tone: 'good' }, { label: 'Upstream queries', value: '0', tone: 'good' }],
    },
    {
      title: 'The shop moves; the cache doesn\'t know',
      text: [
        'The shop moves to a new server, 198.51.100.20, and updates its record. The resolver still holds the old answer for up to 23 more hours and keeps handing it out.',
        'This slow spread is what people call <b>DNS propagation</b>: it is really caches expiring.',
      ],
      focus: ['ana', 'res', 'old', 'auth', 'ana-old', 'ana-r'],
      flows: [
        { edge: 'ana-r', label: 'old IP', tone: 'warn', reverse: true },
        { edge: 'ana-old', label: 'to old IP', tone: 'bad', delay: 1.0 },
      ],
      subs: { auth: 'A 198.51.100.20 · TTL 86,400', res: 'A 203.0.113.10 (stale)' },
      states: { old: 'bad', res: 'warn' },
      metrics: [{ label: 'Stale for up to', value: '24 h', tone: 'bad' }],
    },
    {
      title: 'The fix: lower the TTL first',
      text: [
        'Do it in order. A day before the move, set the TTL to 300 s and <b>wait out the old TTL</b> so every cache holds the short one.',
        'Then switch the address. Any cache is at most 5 minutes behind, and Ben lands on the new server.',
      ],
      focus: ['ben', 'res', 'auth', 'new', 'ben-r', 'r-auth', 'ben-new'],
      flows: [
        { edge: 'r-auth', label: 'refresh', reverse: true, tone: 'good' },
        { edge: 'ben-r', label: 'new IP', tone: 'good', reverse: true, delay: 0.8 },
        { edge: 'ben-new', label: 'to new IP', tone: 'good', delay: 1.6 },
      ],
      subs: { auth: 'A 198.51.100.20 · TTL 300', res: 'A 198.51.100.20 · 300 s left' },
      states: { new: 'good', res: 'good' },
      metrics: [{ label: 'TTL', value: '300 s', tone: 'good' }, { label: 'Stale for up to', value: '5 min', tone: 'good' }],
    },
    {
      title: 'Short TTLs cost queries',
      text: [
        'With 300 s, each busy resolver asks again every 5 minutes: up to 288 times a day instead of once, and some visitors wait for a fresh lookup.',
        'So the usual plan is a <b>temporary</b> low TTL around a change, then back up to hours.',
      ],
      focus: ['res', 'auth', 'r-auth'],
      flows: [{ edge: 'r-auth', label: 'every 5 min', tone: 'warn', count: 3 }],
      states: { auth: 'warn' },
      metrics: [{ label: 'TTL 86,400', value: '1 query/day', tone: 'good' }, { label: 'TTL 300', value: '288 queries/day', tone: 'warn' }],
      takeaway: 'A change takes up to the old TTL to reach everyone. Lower it before you move.',
    },
  ],
  quiz: [
    {
      q: 'A record has TTL 3,600 s. You change the IP at 10:00. A resolver cached the old answer at 09:50. Until when can it still return the old IP?',
      options: ['10:00', '10:50', '11:00', 'Forever, until restarted'],
      answer: 1,
      why: 'The cached copy lives one TTL from when it was fetched: 09:50 + 1 hour = 10:50.',
    },
    {
      q: 'You lower a TTL from 1 day to 300 s and move the server 10 minutes later. Why do some users still reach the old server for hours?',
      options: ['TTLs are ignored by browsers', 'Caches that fetched the record before the change still hold the old 1-day TTL', '300 s is too short to be valid'],
      answer: 1,
      why: 'The new short TTL only applies once a cache refetches. You must wait out the old TTL before the low one is everywhere.',
    },
  ],
  readMore: [
    { title: 'Infrastructure applications (DNS)', url: 'https://book.systemsapproach.org/applications/infrastructure.html' },
    { title: 'RFC 1034: DNS concepts', url: 'https://www.rfc-editor.org/rfc/rfc1034' },
  ],
});

window.LESSONS.push({
  id: 'dns-spoofing',
  step: 9,
  title: 'DNS spoofing and DNSSEC',
  summary: 'Mallory on café Wi-Fi forges a DNS answer for shop.example; DNSSEC lets a resolver reject forged records, and DNS over HTTPS protects the hop from Ana\'s laptop.',
  nodes: [
    { id: 'ana', label: 'Ana\'s laptop', sub: 'café Wi-Fi', kind: 'user', icon: 'laptop', x: 110, y: 260, w: 180 },
    { id: 'wifi', label: 'Café Wi-Fi', sub: 'shared, open', kind: 'infra', tag: 'network', icon: 'network', x: 375, y: 260, w: 160 },
    { id: 'res', label: 'Resolver', sub: '198.51.100.53', kind: 'service', tag: 'DNS', icon: 'search', x: 650, y: 260, w: 190 },
    { id: 'auth', label: 'shop.example DNS', sub: 'real: 203.0.113.10', kind: 'external', tag: 'DNS', icon: 'book', x: 830, y: 90, w: 210 },
    { id: 'mal', label: 'Mallory', sub: 'same café Wi-Fi', kind: 'user', tag: 'attacker', icon: 'mask', x: 375, y: 450, w: 180, appear: 1 },
    { id: 'chain', label: 'DNSSEC chain', sub: 'root → .example → shop', kind: 'note', x: 820, y: 450, w: 220, appear: 3 },
  ],
  edges: [
    { id: 'a-w', from: 'ana', to: 'wifi', label: 'query' },
    { id: 'w-r', from: 'wifi', to: 'res', label: 'query' },
    { id: 'r-auth', from: 'res', to: 'auth', label: 'query' },
    { id: 'm-a', from: 'mal', to: 'ana', label: 'forged answer', appear: 1 },
    { id: 'm-r', from: 'mal', to: 'res', label: 'forged answers', appear: 2 },
    { id: 'c-r', from: 'chain', to: 'res', label: 'verify', dashed: true, appear: 3 },
  ],
  steps: [
    {
      title: 'A plain DNS query, in the open',
      text: [
        'Ana is on café Wi-Fi and looks up shop.example. Classic DNS is one unencrypted UDP packet each way.',
        'Her laptop picks a random 16-bit <b>transaction ID</b> and source port, and accepts the first reply that matches them.',
      ],
      focus: ['ana', 'wifi', 'res', 'auth', 'a-w', 'w-r', 'r-auth'],
      flows: [
        { edge: 'a-w', label: 'id 0x5c21' },
        { edge: 'w-r', label: 'id 0x5c21', delay: 0.7 },
        { edge: 'r-auth', label: 'A?', delay: 1.4 },
      ],
      metrics: [{ label: 'Encrypted', value: 'no', tone: 'warn' }, { label: 'Transaction ID', value: '16 bits', tone: 'info' }],
    },
    {
      title: 'Mallory answers first',
      text: [
        'Mallory, on the same Wi-Fi, sees the query, ID included. She replies at once with shop.example = 192.0.2.66, her own server, and beats the real answer by tens of milliseconds.',
        'Ana\'s laptop accepts it. That is <b>DNS spoofing</b>.',
      ],
      focus: ['mal', 'ana', 'm-a', 'a-w'],
      flows: [
        { edge: 'a-w', label: 'id 0x5c21' },
        { edge: 'm-a', label: '192.0.2.66', tone: 'bad', delay: 0.6 },
      ],
      states: { ana: 'bad', mal: 'warn' },
      subs: { ana: 'shop.example = 192.0.2.66 ✗' },
      callout: { node: 'mal', text: 'id 0x5c21: shop.example A 192.0.2.66', below: true },
    },
    {
      title: 'Poisoning a whole cache',
      text: [
        'Mallory can also aim at the resolver: send it a flood of forged answers, guessing ID and port, while it waits for the real one. One hit and the fake sits in its cache for the full TTL.',
        'That <b>cache poisoning</b> misleads everyone who uses the resolver.',
      ],
      focus: ['mal', 'res', 'm-r', 'r-auth'],
      flows: [{ edge: 'm-r', label: 'guess', tone: 'bad', count: 4 }],
      states: { res: 'bad' },
      subs: { res: 'cached: 192.0.2.66 ✗' },
      metrics: [{ label: 'Guesses', value: 'thousands', tone: 'bad' }, { label: 'Victims', value: 'all users', tone: 'bad' }],
    },
    {
      title: 'DNSSEC: signed records',
      text: [
        'With <b>DNSSEC</b> the shop signs its records. The .example zone vouches for the shop\'s key, and the root vouches for .example.',
        'A validating resolver checks that chain up to the root key it trusts. Mallory\'s record has no valid signature, so it is thrown away.',
      ],
      focus: ['chain', 'res', 'auth', 'c-r', 'r-auth', 'm-r', 'mal'],
      flows: [
        { edge: 'm-r', label: 'forged', tone: 'bad' },
        { edge: 'c-r', label: 'check sig', tone: 'good', delay: 0.6 },
      ],
      states: { res: 'good', chain: 'pulse' },
      subs: { res: 'validates · 203.0.113.10 ✓' },
      callout: { node: 'res', text: 'no valid signature → rejected', below: true },
      takeaway: 'DNSSEC proves an answer is genuine. It does not hide it.',
    },
    {
      title: 'The café hop: DNS over HTTPS',
      text: [
        'The resolver now validates, but the hop from Ana\'s laptop is still plain UDP. <b>DNS over HTTPS</b> puts her queries inside a TLS connection to the resolver.',
        'Mallory can neither read nor forge them, and the café can\'t see which names Ana looks up.',
      ],
      focus: ['ana', 'wifi', 'res', 'mal', 'a-w', 'w-r', 'm-a'],
      flows: [
        { edge: 'a-w', label: 'encrypted', tone: 'good' },
        { edge: 'w-r', label: 'encrypted', tone: 'good', delay: 0.7 },
        { edge: 'm-a', label: 'forged ✗', tone: 'bad', delay: 0.3 },
      ],
      labels: { 'a-w': 'HTTPS :443', 'w-r': 'HTTPS :443' },
      states: { ana: 'good', res: 'good', mal: 'warn' },
      subs: { ana: 'shop.example = 203.0.113.10 ✓', wifi: 'sees only TLS' },
      callout: { node: 'mal', text: 'can\'t read or forge TLS', below: true },
      takeaway: 'DNSSEC: is the answer genuine? DoH: can the network see or change it? Different problems.',
    },
  ],
  quiz: [
    {
      q: 'A company deploys DNSSEC on its zone. What does that stop?',
      options: ['Café Wi-Fi from seeing which names employees look up', 'Validating resolvers from accepting forged records for that zone', 'All phishing sites', 'Slow DNS lookups'],
      answer: 1,
      why: 'DNSSEC adds signatures that validating resolvers check. It does not encrypt queries; that is what DoH or DoT are for.',
    },
    {
      q: 'Why does random transaction ID + random source port make off-path cache poisoning harder?',
      options: ['The attacker must guess both values to match the real query', 'It encrypts the answer', 'It shortens the TTL'],
      answer: 0,
      why: 'A forged reply only counts if it matches the query\'s ID and port. Randomizing both multiplies the guesses needed.',
    },
  ],
  readMore: [
    { title: 'RFC 4033: DNSSEC', url: 'https://www.rfc-editor.org/rfc/rfc4033' },
    { title: 'Infrastructure applications (DNS)', url: 'https://book.systemsapproach.org/applications/infrastructure.html' },
  ],
});
