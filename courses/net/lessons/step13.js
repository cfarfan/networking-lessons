// Step 13: Tunnels and Proxies
window.LESSONS.push({
  id: 'vpn-tunnel',
  step: 13,
  title: 'VPN tunnels: a packet inside a packet',
  summary: 'Ana reaches the office wiki from a café: her laptop wraps each packet, encrypted, inside a UDP packet to the office VPN server, which unwraps it on the inside.',
  groups: [
    { id: 'office', label: 'Office network 10.0.0.0/16', x: 560, y: 205, w: 250, h: 325 },
  ],
  nodes: [
    { id: 'ana', label: 'Ana\'s laptop', sub: 'tunnel IP 10.0.200.5', kind: 'user', icon: 'laptop', x: 125, y: 290, w: 200 },
    { id: 'cafe', label: 'Café Wi-Fi', sub: 'and the internet', kind: 'external', icon: 'globe', x: 390, y: 105, w: 190 },
    { id: 'vpn', label: 'VPN server', sub: '203.0.113.10', kind: 'infra', icon: 'lock', x: 685, y: 300, w: 200 },
    { id: 'wiki', label: 'Office wiki', sub: '10.0.3.20', kind: 'service', icon: 'book', x: 685, y: 462, w: 190 },
    { id: 'video', label: 'video.example', sub: 'public site', kind: 'external', icon: 'globe', x: 855, y: 95, w: 170, appear: 4 },
  ],
  edges: [
    { id: 'a-c', from: 'ana', to: 'cafe', label: 'to 10.0.3.20' },
    { id: 'c-v', from: 'cafe', to: 'vpn', appear: 1 },
    { id: 'v-w', from: 'vpn', to: 'wiki', label: 'inner packet', appear: 3 },
    { id: 'v-y', from: 'vpn', to: 'video', appear: 4 },
  ],
  steps: [
    {
      title: 'A private address from a public café',
      text: [
        'Ana works from a café and needs the office wiki at 10.0.3.20. That is a <b>private address</b>: it only means something inside the office network.',
        'Sent as is, the packet goes nowhere: no router on the internet carries traffic for 10.x addresses.',
      ],
      focus: ['ana', 'cafe', 'a-c', 'office'],
      flows: [{ edge: 'a-c', label: '→ 10.0.3.20', tone: 'bad' }],
      states: { cafe: 'bad' },
      callout: { node: 'ana', text: 'café: no route to 10.0.0.0/16, dropped', below: true },
    },
    {
      title: 'Wrap it: encrypt, then put it in a UDP packet',
      text: [
        'The laptop\'s VPN, WireGuard here, takes the whole packet, encrypts it, and places it as the payload of a new UDP packet to the VPN server, 203.0.113.10 port 51820.',
        'That is a <b>tunnel</b>: a packet inside a packet. The wrapping costs 60 bytes per packet over IPv4.',
      ],
      focus: ['ana', 'cafe', 'vpn', 'a-c', 'c-v'],
      flows: [{ edge: 'a-c', label: 'wrapped', tone: 'good' }, { edge: 'c-v', label: 'wrapped', tone: 'good', delay: 0.8 }],
      labels: { 'a-c': 'UDP 51820' },
      callout: { node: 'ana', text: 'outer: → 203.0.113.10 UDP · inner: encrypted', below: true },
      metrics: [{ label: 'Overhead', value: '+60 bytes', tone: 'info' }],
    },
    {
      title: 'What the café can see',
      text: [
        'The café network sees only the outer header: UDP from Ana to one server. Not the wiki\'s address, not the pages, not even that it is a wiki.',
        'It can still see <b>metadata</b>: when Ana sends, how much, and which VPN server she uses.',
      ],
      focus: ['cafe', 'a-c', 'c-v'],
      flows: [{ edge: 'a-c', label: '████', tone: 'good' }, { edge: 'c-v', label: '████', tone: 'good', delay: 0.8 }],
      states: { cafe: 'good' },
      callout: { node: 'ana', text: 'café sees: UDP → 203.0.113.10 · 1,480 bytes · ████', below: true },
    },
    {
      title: 'Unwrap inside, reply the same way back',
      text: [
        'The VPN server checks the packet came from Ana\'s key, decrypts it, and forwards the inner packet, 10.0.200.5 → 10.0.3.20, onto the office network.',
        'To the wiki, Ana looks like any office machine. Its reply is <b>encapsulated</b> again on the way out.',
      ],
      focus: ['ana', 'cafe', 'vpn', 'wiki', 'a-c', 'c-v', 'v-w', 'office'],
      flows: [
        { edge: 'v-w', label: 'GET /wiki' },
        { edge: 'v-w', label: 'page', tone: 'good', reverse: true, delay: 0.8 },
        { edge: 'c-v', label: 'wrapped', tone: 'good', reverse: true, delay: 1.5 },
        { edge: 'a-c', label: 'wrapped', tone: 'good', reverse: true, delay: 2.2 },
      ],
      states: { wiki: 'good', vpn: 'good' },
    },
    {
      title: 'Everything hairpins through the office',
      text: [
        'With a full tunnel, even Ana\'s video goes café → office → video site → office → café. That <b>hairpin</b> adds the trip to the office both ways.',
        'A split tunnel sends only 10.0.0.0/16 through the VPN and lets the rest go direct. It is faster, but the office no longer sees or filters that traffic.',
      ],
      focus: ['ana', 'cafe', 'vpn', 'video', 'a-c', 'c-v', 'v-y'],
      flows: [{ edge: 'a-c', label: 'video', tone: 'warn' }, { edge: 'c-v', label: 'video', tone: 'warn', delay: 0.7 }, { edge: 'v-y', label: 'video', tone: 'warn', delay: 1.4 }],
      states: { vpn: 'warn' },
      metrics: [{ label: 'Direct', value: '20 ms', tone: 'good' }, { label: 'Via office', value: '65 ms', tone: 'warn' }],
      takeaway: 'A VPN wraps each packet, encrypted, inside another packet to one server; outsiders see only the wrapper.',
    },
  ],
  quiz: [
    {
      q: 'Ben uses a full-tunnel VPN from a hotel. What can the hotel network still learn?',
      options: ['The websites he visits', 'The VPN server\'s address and how much data he sends', 'His passwords', 'Nothing at all'],
      answer: 1,
      why: 'The outer header must be readable to be delivered, so the VPN server\'s address, timing and sizes are visible; the inner packets are encrypted.',
    },
    {
      q: 'Why does the VPN server, not the laptop, put Ana\'s packet onto the office network?',
      options: ['Because it sits inside the office network, where 10.x addresses are reachable', 'Because UDP can only travel one hop', 'Because the café blocks TCP', 'Because the wiki only accepts encrypted packets'],
      answer: 0,
      why: 'Private 10.x addresses are only reachable from inside. The tunnel carries the packet to a machine that is inside, which unwraps and forwards it.',
    },
  ],
  readMore: [
    { title: 'WireGuard', url: 'https://www.wireguard.com/' },
  ],
});

window.LESSONS.push({
  id: 'tailnet',
  step: 13,
  title: 'Tailnets: mesh VPNs',
  summary: 'Ana\'s laptop, her home NAS behind carrier-grade NAT and her phone on 4G join one private network: a coordination server hands out keys, and devices connect directly, or through a relay when they must.',
  nodes: [
    { id: 'coord', label: 'Coordination server', sub: 'keys and addresses', kind: 'infra', icon: 'cloud', x: 480, y: 90, w: 240 },
    { id: 'laptop', label: 'Ana\'s laptop', sub: '100.64.0.1 · café', kind: 'user', icon: 'laptop', x: 125, y: 290, w: 210 },
    { id: 'nas', label: 'Home NAS', sub: '100.64.0.2 · CGNAT', kind: 'data', icon: 'database', x: 835, y: 290, w: 210 },
    { id: 'phone', label: 'Ana\'s phone', sub: '100.64.0.3 · on 4G', kind: 'user', icon: 'mobile', x: 125, y: 465, w: 210 },
    { id: 'relay', label: 'Relay', sub: 'can\'t read packets', kind: 'infra', icon: 'route', x: 480, y: 465, w: 210, appear: 4 },
  ],
  edges: [
    { id: 'c-l', from: 'coord', to: 'laptop', label: 'keys', dashed: true },
    { id: 'c-n', from: 'coord', to: 'nas', label: 'keys', dashed: true },
    { id: 'c-p', from: 'coord', to: 'phone', dashed: true },
    { id: 'l-n', from: 'laptop', to: 'nas', label: 'direct UDP', both: true, appear: 2 },
    { id: 'p-r', from: 'phone', to: 'relay', label: 'encrypted', appear: 4 },
    { id: 'r-n', from: 'relay', to: 'nas', label: 'encrypted', appear: 4 },
  ],
  steps: [
    {
      title: 'One server hands out keys, not traffic',
      text: [
        'Ana installs the same client on three devices. Each logs in to a <b>coordination server</b>, which gives it a private address like 100.64.0.2 and the public keys of the others.',
        'That is all it does. It never carries the data itself.',
      ],
      focus: ['coord', 'laptop', 'nas', 'phone', 'c-l', 'c-n', 'c-p'],
      flows: [
        { edge: 'c-l', label: 'keys', tone: 'info' }, { edge: 'c-n', label: 'keys', tone: 'info', delay: 0.3 }, { edge: 'c-p', label: 'keys', tone: 'info', delay: 0.6 },
      ],
      metrics: [{ label: 'Devices', value: '3', tone: 'info' }],
    },
    {
      title: 'Learn your outside address',
      text: [
        'The NAS sits behind two layers of NAT: her router and the provider\'s <b>CGNAT</b>. Nobody outside can open a connection to it.',
        'So each device asks a STUN server "what address do you see me as?" and reports that endpoint to the coordination server, which shares it with the others.',
      ],
      focus: ['coord', 'laptop', 'nas', 'c-l', 'c-n'],
      flows: [{ edge: 'c-n', label: 'my endpoint', tone: 'info', reverse: true }, { edge: 'c-l', label: 'NAS at 203.0.113.50:62001', tone: 'info', delay: 0.9 }],
      labels: { 'c-l': 'endpoints', 'c-n': 'endpoints' },
      states: { nas: 'warn' },
      callout: { node: 'nas', text: 'seen from outside as 203.0.113.50:62001', below: true },
    },
    {
      title: 'Hole punching: both knock at once',
      text: [
        'Laptop and NAS send UDP packets to each other\'s endpoint at the same moment. Each NAT sees an outgoing packet and so lets the matching reply in.',
        'This <b>hole punching</b> opens a direct path. No ports were opened by hand.',
      ],
      focus: ['laptop', 'nas', 'l-n'],
      flows: [{ edge: 'l-n', label: 'knock', tone: 'warn' }, { edge: 'l-n', label: 'knock', tone: 'warn', reverse: true }, { edge: 'l-n', label: 'hello', tone: 'good', delay: 1.3 }],
      states: { laptop: 'good', nas: 'good' },
      metrics: [{ label: 'Path', value: 'direct', tone: 'good' }, { label: 'Round trip', value: '12 ms', tone: 'good' }],
    },
    {
      title: 'Names work, and only the ends can read',
      text: [
        'Ana opens <code>http://nas</code>. The client resolves names inside the tailnet, so "nas" means 100.64.0.2 wherever she is.',
        'Packets are encrypted with WireGuard <b>end to end</b>, laptop to NAS. The coordination server never sees them, and couldn\'t read them if it did.',
      ],
      focus: ['laptop', 'nas', 'coord', 'l-n'],
      flows: [{ edge: 'l-n', label: 'GET /photos', tone: 'good' }, { edge: 'l-n', label: 'photos', tone: 'good', reverse: true, delay: 0.9 }],
      labels: { 'l-n': 'WireGuard' },
      states: { laptop: 'good', nas: 'good' },
      callout: { node: 'coord', text: 'sees keys and endpoints, never your files', below: true },
    },
    {
      title: 'When punching fails, relay',
      text: [
        'The phone\'s 4G network gives every new destination a different outside port, so the knocks never line up and the hole can\'t be punched.',
        'The client falls back to a <b>relay</b>. It forwards the still-encrypted packets: slower, but it always works.',
      ],
      focus: ['phone', 'relay', 'nas', 'p-r', 'r-n'],
      flows: [{ edge: 'p-r', label: 'sealed', tone: 'warn' }, { edge: 'r-n', label: 'sealed', tone: 'warn', delay: 0.8 }],
      states: { relay: 'warn', nas: 'good' },
      metrics: [{ label: 'Direct', value: '12 ms', tone: 'good' }, { label: 'Via relay', value: '45 ms', tone: 'warn' }],
      takeaway: 'A tailnet: central keys, direct encrypted paths through NAT, a relay only when needed.',
    },
  ],
  quiz: [
    {
      q: 'In a tailnet, Ben copies a 2 GB file from his laptop to his NAS. Where does the file\'s data pass?',
      options: ['Through the coordination server', 'Directly between the two devices, or through a relay if NAT traversal fails', 'Through the provider\'s CGNAT, decrypted', 'Through a STUN server'],
      answer: 1,
      why: 'The coordination server only exchanges keys and endpoints. Data goes peer to peer, encrypted, falling back to a relay that cannot read it.',
    },
    {
      q: 'Why do both peers send packets at the same time during hole punching?',
      options: ['To double the bandwidth', 'Because each NAT only lets in replies to traffic that went out first', 'To confuse attackers', 'Because UDP needs a three-way handshake'],
      answer: 1,
      why: 'A NAT drops unsolicited inbound packets. Sending outward first makes the other side\'s packet look like a reply, so it is let in.',
    },
  ],
  readMore: [
    { title: 'How NAT traversal works (Tailscale)', url: 'https://tailscale.com/blog/how-nat-traversal-works' },
    { title: 'RFC 8489: STUN', url: 'https://www.rfc-editor.org/rfc/rfc8489' },
  ],
});

window.LESSONS.push({
  id: 'forward-proxy',
  step: 13,
  title: 'Forward proxies',
  summary: 'An office of 200 people sends its web traffic through one proxy that caches, filters, tunnels HTTPS with CONNECT, and can only read HTTPS if every laptop trusts the office\'s own CA.',
  nodes: [
    { id: 'staff', label: 'Office staff', sub: '200 people', kind: 'user', icon: 'users', x: 105, y: 290, w: 170 },
    { id: 'proxy', label: 'Forward proxy', sub: 'acts for the staff', kind: 'infra', icon: 'shield', x: 470, y: 290, w: 200 },
    { id: 'news', label: 'news.example', sub: 'plain HTTP', kind: 'external', icon: 'globe', x: 820, y: 105, w: 200 },
    { id: 'shop', label: 'shop.example', sub: 'HTTPS', kind: 'external', icon: 'lock', x: 820, y: 290, w: 200 },
    { id: 'games', label: 'games.example', sub: 'blocked by policy', kind: 'external', icon: 'globe', x: 820, y: 470, w: 200, appear: 2, hide: 5 },
    { id: 'ca', label: 'Office CA', sub: 'installed on all laptops', kind: 'data', icon: 'key', x: 470, y: 470, w: 230, appear: 4, hide: 5 },
    { id: 'git', label: 'git.example', sub: 'SSH on port 22', kind: 'external', icon: 'terminal', x: 820, y: 470, w: 200, appear: 5 },
  ],
  edges: [
    { id: 's-p', from: 'staff', to: 'proxy', label: 'web traffic' },
    { id: 'p-n', from: 'proxy', to: 'news', label: 'GET' },
    { id: 'p-s', from: 'proxy', to: 'shop', label: 'TCP tunnel', appear: 3 },
    { id: 'p-g', from: 'proxy', to: 'games', label: 'blocked', dashed: true, appear: 2 },
    { id: 'ca-p', from: 'ca', to: 'proxy', label: 'signs fake certs', dashed: true, appear: 4 },
    { id: 'p-t', from: 'proxy', to: 'git', label: 'SOCKS5', appear: 5 },
  ],
  steps: [
    {
      title: 'One machine fetches for everyone',
      text: [
        'Every browser in the office is set to send its requests to one <b>forward proxy</b>. The proxy fetches the page and passes it back.',
        'It acts for the clients: news.example sees the proxy\'s address, never the 200 people behind it.',
      ],
      focus: ['staff', 'proxy', 'news', 's-p', 'p-n'],
      flows: [
        { edge: 's-p', label: 'GET news' }, { edge: 'p-n', label: 'GET', delay: 0.7 },
        { edge: 'p-n', label: 'page', tone: 'good', reverse: true, delay: 1.4 }, { edge: 's-p', label: 'page', tone: 'good', reverse: true, delay: 2.0 },
      ],
      metrics: [{ label: 'Staff', value: '200', tone: 'info' }, { label: 'Address seen by sites', value: '1', tone: 'info' }],
    },
    {
      title: 'Cache: download once, serve 200 times',
      text: [
        'Monday morning all 200 laptops want the same 80 MB update. The proxy downloads it once and keeps a copy: a <b>cache</b>.',
        'The other 199 requests are served from the office, fast, without touching the internet link.',
      ],
      focus: ['staff', 'proxy', 'news', 's-p', 'p-n'],
      flows: [
        { edge: 'p-n', label: '80 MB, once', reverse: true },
        { edge: 's-p', label: 'from cache', tone: 'good', reverse: true, delay: 0.8, count: 3 },
      ],
      states: { proxy: 'good' },
      subs: { proxy: 'cache: update.bin' },
      metrics: [{ label: 'Internet traffic', value: '80 MB, not 16 GB', tone: 'good' }],
    },
    {
      title: 'Filter: some sites are off limits',
      text: [
        'Office policy blocks gaming sites. A request for games.example never leaves the building; the proxy answers <b>403 Forbidden</b> itself.',
        'It can log who asked for what, too, which is part of why companies run one.',
      ],
      focus: ['staff', 'proxy', 'games', 's-p', 'p-g'],
      flows: [{ edge: 's-p', label: 'GET games' }, { edge: 's-p', label: '403', tone: 'bad', reverse: true, delay: 1.0 }],
      states: { games: 'bad' },
      subs: { proxy: 'filter + cache' },
    },
    {
      title: 'HTTPS: CONNECT opens a blind tunnel',
      text: [
        'For https://shop.example the browser sends <code>CONNECT shop.example:443</code>. The proxy opens a TCP connection and from then on just copies bytes both ways.',
        'TLS runs inside that <b>tunnel</b>, end to end. The proxy knows the host name, but not the pages, the cart or the password.',
      ],
      focus: ['staff', 'proxy', 'shop', 's-p', 'p-s'],
      flows: [
        { edge: 's-p', label: 'CONNECT :443' }, { edge: 'p-s', label: 'TCP open', delay: 0.7 },
        { edge: 's-p', label: 'TLS bytes', tone: 'good', delay: 1.5 }, { edge: 'p-s', label: 'TLS bytes', tone: 'good', delay: 2.1 },
      ],
      states: { shop: 'good' },
      callout: { node: 'proxy', text: 'sees: shop.example:443 · not: /cart, passwords', below: true },
    },
    {
      title: 'Reading HTTPS takes the office\'s own CA',
      text: [
        'To inspect HTTPS, the proxy must end TLS itself and show the laptop a certificate for shop.example that it made up.',
        'That only works because IT installed an <b>office CA</b> on every laptop, so the fake is trusted. Apps that pin their certificates refuse it.',
      ],
      focus: ['proxy', 'ca', 'staff', 'shop', 'ca-p', 's-p', 'p-s'],
      flows: [
        { edge: 'ca-p', label: 'cert for shop', tone: 'warn' },
        { edge: 's-p', label: 'TLS to proxy', tone: 'warn', delay: 0.8 },
        { edge: 'p-s', label: 'new TLS', tone: 'warn', delay: 1.5 },
      ],
      labels: { 'p-s': 'second TLS' },
      states: { proxy: 'warn' },
      subs: { proxy: 'reads HTTPS' },
      callout: { node: 'staff', text: 'certificate issuer: Office CA', below: true },
    },
    {
      title: 'SOCKS: a proxy for any TCP',
      text: [
        'HTTP proxies understand web requests. A <b>SOCKS5</b> proxy works one level lower: the client names a host and port, and SOCKS relays any TCP connection there.',
        'So Ben\'s <code>git push</code> over SSH to git.example on port 22 can use the same exit.',
      ],
      focus: ['staff', 'proxy', 'git', 's-p', 'p-t'],
      flows: [{ edge: 's-p', label: 'SOCKS5: git.example:22' }, { edge: 'p-t', label: 'SSH bytes', tone: 'good', delay: 0.9 }],
      labels: { 's-p': 'SOCKS5', 'p-s': 'TCP tunnel' },
      states: { git: 'good' },
      subs: { proxy: 'acts for the staff' },
      takeaway: 'A forward proxy acts for clients: it caches, filters and tunnels, and only sees inside HTTPS if you trust its CA.',
    },
  ],
  quiz: [
    {
      q: 'Through an office proxy using CONNECT (no TLS interception), what can the proxy log when Ana visits https://bank.example/accounts?',
      options: ['The full URL /accounts', 'Only that she connected to bank.example on port 443, and how much data moved', 'Her account balance', 'Nothing, not even the host name'],
      answer: 1,
      why: 'CONNECT names the host and port, then TLS hides everything inside the tunnel: path, headers and content.',
    },
    {
      q: 'A company proxy reads employees\' HTTPS traffic without browser warnings. What must be true?',
      options: ['The proxy has the sites\' private keys', 'The company\'s own CA is trusted on the laptops', 'The sites use HTTP/1.1', 'The proxy uses SOCKS5'],
      answer: 1,
      why: 'The proxy forges certificates on the fly; browsers accept them only because the company CA was installed as trusted.',
    },
  ],
  readMore: [
    { title: 'RFC 1928: SOCKS v5', url: 'https://www.rfc-editor.org/rfc/rfc1928' },
  ],
});

window.LESSONS.push({
  id: 'reverse-proxy',
  step: 13,
  title: 'Reverse proxies',
  summary: 'shop.example runs a web app, an API and an admin app behind one public address: a reverse proxy ends TLS, routes by host and path, caches, rate-limits and tells the apps who the client really is.',
  nodes: [
    { id: 'ana', label: 'Ana\'s browser', sub: '198.51.100.7', kind: 'user', icon: 'laptop', x: 100, y: 280, w: 170 },
    { id: 'mallory', label: 'Mallory', sub: '900 requests/s', kind: 'user', tag: 'attacker', icon: 'mask', x: 100, y: 460, w: 170, appear: 3, hide: 4 },
    { id: 'rp', label: 'Reverse proxy', sub: '203.0.113.10', kind: 'infra', icon: 'shield', x: 470, y: 280, w: 200 },
    { id: 'web', label: 'Web app', sub: '10.0.1.11', kind: 'service', icon: 'server', x: 830, y: 100, w: 190 },
    { id: 'api', label: 'API service', sub: '10.0.1.12', kind: 'service', icon: 'api', x: 830, y: 280, w: 190 },
    { id: 'admin', label: 'Admin app', sub: '10.0.1.13', kind: 'service', icon: 'wrench', x: 830, y: 460, w: 190 },
  ],
  edges: [
    { id: 'a-r', from: 'ana', to: 'rp', label: 'HTTPS' },
    { id: 'm-r', from: 'mallory', to: 'rp', label: 'flood', appear: 3 },
    { id: 'r-w', from: 'rp', to: 'web', label: '/', appear: 2 },
    { id: 'r-a', from: 'rp', to: 'api', label: '/api', appear: 2 },
    { id: 'r-d', from: 'rp', to: 'admin', label: 'admin.shop.example', appear: 2 },
  ],
  steps: [
    {
      title: 'One public address, many apps',
      text: [
        'shop.example is three apps on private 10.0.1.x addresses. The internet sees only one: 203.0.113.10, a <b>reverse proxy</b>.',
        'A forward proxy acts for clients; this one acts for the servers. Ana talks to it and never learns what is behind it.',
      ],
      focus: ['ana', 'rp', 'a-r'],
      flows: [{ edge: 'a-r', label: 'GET /' }],
      metrics: [{ label: 'Public IPs', value: '1', tone: 'good' }, { label: 'Apps behind it', value: '3', tone: 'info' }],
    },
    {
      title: 'TLS ends at the proxy',
      text: [
        'The certificate and private key for shop.example live on the proxy. It completes the TLS handshake with Ana and decrypts the request: it <b>terminates TLS</b>.',
        'The apps no longer each manage certificates; inside, the proxy can speak plain HTTP or open a new TLS connection.',
      ],
      focus: ['ana', 'rp', 'a-r'],
      flows: [{ edge: 'a-r', label: 'TLS hello' }, { edge: 'a-r', label: 'certificate', tone: 'good', reverse: true, delay: 0.8 }],
      states: { rp: 'good' },
      callout: { node: 'rp', text: 'cert: shop.example, *.shop.example', below: true },
    },
    {
      title: 'Route by host and path',
      text: [
        'Now the proxy can read the request, so it picks the app. <code>/api/cart</code> goes to the API, everything else under <code>/</code> to the web app.',
        'Requests with <b>Host</b>: admin.shop.example go to the admin app, and only from office addresses.',
      ],
      focus: ['rp', 'web', 'api', 'admin', 'r-w', 'r-a', 'r-d'],
      flows: [{ edge: 'r-w', label: 'GET /' }, { edge: 'r-a', label: 'GET /api/cart', delay: 0.5 }, { edge: 'r-d', label: 'Host: admin', tone: 'info', delay: 1.0 }],
      states: { web: 'good', api: 'good', admin: 'good' },
    },
    {
      title: 'Cache, compress, rate-limit',
      text: [
        'The proxy answers the logo from its cache and gzips pages, 120 KB down to 30 KB. And it enforces a <b>rate limit</b> of 50 requests a second per address.',
        'Mallory sends 900 a second. Past the limit she gets <code>429 Too Many Requests</code> and the apps never see her traffic.',
      ],
      focus: ['mallory', 'rp', 'm-r', 'ana', 'a-r'],
      flows: [
        { edge: 'a-r', label: 'logo (cache)', tone: 'good', reverse: true },
        { edge: 'm-r', label: 'flood', tone: 'bad', count: 3 },
        { edge: 'm-r', label: '429', tone: 'bad', reverse: true, delay: 1.2 },
      ],
      states: { mallory: 'bad', rp: 'good' },
      metrics: [{ label: 'Page size', value: '120 → 30 KB', tone: 'good' }, { label: 'Limit', value: '50 / s per IP', tone: 'info' }],
    },
    {
      title: 'Tell the app who the client is',
      text: [
        'Every request now reaches the API from the proxy\'s address, so the app would log the proxy, not Ana. The proxy adds <b>X-Forwarded-For</b>: 198.51.100.7 (or the standard <code>Forwarded</code> header).',
        'The same box can spread requests across many copies of each app: see <a href="https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1">Spreading the load</a> in System Design.',
      ],
      focus: ['ana', 'rp', 'api', 'a-r', 'r-a'],
      flows: [{ edge: 'a-r', label: 'GET /api/cart' }, { edge: 'r-a', label: '+ X-Forwarded-For', tone: 'info', delay: 0.8 }],
      states: { api: 'good' },
      callout: { node: 'api', text: 'X-Forwarded-For: 198.51.100.7', below: true },
      takeaway: 'A reverse proxy acts for servers: one address, TLS, routing, caching and limits in one place.',
    },
  ],
  quiz: [
    {
      q: 'An app behind a reverse proxy logs every visitor as 10.0.0.2. What is the usual fix?',
      options: ['Give each app its own public IP', 'Read the client address from the X-Forwarded-For (or Forwarded) header the proxy adds', 'Turn off TLS on the proxy', 'Use a forward proxy instead'],
      answer: 1,
      why: 'The app\'s TCP connection comes from the proxy. The proxy records the real client address in a header the app can trust, as long as only the proxy can reach the app.',
    },
    {
      q: 'Which job fits a reverse proxy, not a forward proxy?',
      options: ['Blocking employees from gaming sites', 'Routing /api to one service and / to another', 'Caching software updates for an office', 'Hiding which websites a laptop visits'],
      answer: 1,
      why: 'A reverse proxy sits in front of servers and decides which of them handles a request. The others are client-side jobs.',
    },
  ],
  readMore: [
    { title: 'RFC 7239: Forwarded HTTP extension', url: 'https://www.rfc-editor.org/rfc/rfc7239' },
  ],
});
