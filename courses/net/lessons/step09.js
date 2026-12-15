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
      metrics: [{ label: 'Total', value: '~100 ms', tone: 'warn' }, { label: 'Servers asked', value: '4', tone: 'info' }],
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
