// Networking steps. Topic order and reading lists follow Computer Networks: A Systems Approach
// by Larry Peterson and Bruce Davie (https://github.com/SystemsApproach/book, https://book.systemsapproach.org),
// Copyright Elsevier 2012, licensed CC BY 4.0. Step titles and intros here are original; reading lists link to the
// book's pages and to the RFCs and project docs for topics the book does not cover. Lessons in lessons/ are original.
window.ROADMAP = {
 "source": "https://github.com/SystemsApproach/book",
 "steps": [
  {
   "id": "step-0",
   "number": 0,
   "title": "Start",
   "phase": "Start",
   "intro": [
    "A network moves small packets between programs. Every trip, even opening one web page, uses the same few ideas stacked in layers.",
    "• Each layer solves one problem and adds its own header.",
    "• The course goes bottom up: links, switches, IP, routing, transport, then the apps on top."
   ],
   "links": [
    {
     "title": "Network architecture",
     "url": "https://book.systemsapproach.org/foundation/architecture.html",
     "video": false
    },
    {
     "title": "Performance: bandwidth and latency",
     "url": "https://book.systemsapproach.org/foundation/performance.html",
     "video": false
    }
   ]
  },
  {
   "id": "step-1",
   "number": 1,
   "title": "Links",
   "phase": "Links and LANs",
   "intro": [
    "A link joins two neighbors: a cable or the air. It must mark where each frame starts and ends, and notice when bits arrive damaged.",
    "• Devices on a link are named by MAC addresses.",
    "• Wi-Fi shares the air, so devices take turns."
   ],
   "links": [
    {
     "title": "Framing",
     "url": "https://book.systemsapproach.org/direct/framing.html",
     "video": false
    },
    {
     "title": "Error detection",
     "url": "https://book.systemsapproach.org/direct/error.html",
     "video": false
    },
    {
     "title": "Ethernet",
     "url": "https://book.systemsapproach.org/direct/ethernet.html",
     "video": false
    },
    {
     "title": "Wireless",
     "url": "https://book.systemsapproach.org/direct/wireless.html",
     "video": false
    }
   ]
  },
  {
   "id": "step-2",
   "number": 2,
   "title": "Switches",
   "phase": "Links and LANs",
   "intro": [
    "A switch connects many links into one local network and forwards each frame only where it needs to go.",
    "• It learns where devices are by watching traffic.",
    "• VLANs split one switch into separate networks; spanning tree stops loops."
   ],
   "links": [
    {
     "title": "Switching basics",
     "url": "https://book.systemsapproach.org/internetworking/switching.html",
     "video": false
    },
    {
     "title": "Switched Ethernet",
     "url": "https://book.systemsapproach.org/internetworking/ethernet.html",
     "video": false
    }
   ]
  },
  {
   "id": "step-3",
   "number": 3,
   "title": "IP",
   "phase": "Internetworking",
   "intro": [
    "IP joins different networks into one internet. Every device gets an address, and every router decides the next hop from a table.",
    "• Addresses come in blocks (subnets) written like 192.168.1.0/24.",
    "• ARP finds the MAC address behind an IP address on the local link."
   ],
   "links": [
    {
     "title": "Internet (IP)",
     "url": "https://book.systemsapproach.org/internetworking/basic-ip.html",
     "video": false
    }
   ]
  },
  {
   "id": "step-4",
   "number": 4,
   "title": "Routing",
   "phase": "Internetworking",
   "intro": [
    "Routers build their tables by talking to each other. Inside one network they find shortest paths; between networks, BGP decides by policy.",
    "• Distance vector shares routes with neighbors; link state shares the whole map.",
    "• A wrong BGP announcement can pull other networks' traffic to the wrong place."
   ],
   "links": [
    {
     "title": "Routing",
     "url": "https://book.systemsapproach.org/internetworking/routing.html",
     "video": false
    },
    {
     "title": "Global internet and BGP",
     "url": "https://book.systemsapproach.org/scaling/global.html",
     "video": false
    },
    {
     "title": "RFC 4271: BGP-4",
     "url": "https://www.rfc-editor.org/rfc/rfc4271",
     "video": false
    }
   ]
  },
  {
   "id": "step-5",
   "number": 5,
   "title": "Joining a Network",
   "phase": "Internetworking",
   "intro": [
    "A new device needs an address, a router and a DNS server. DHCP hands them out, and NAT lets a whole home share one public address.",
    "• Many ISPs add a second NAT (CGNAT), so you can't be reached from outside.",
    "• IPv6 has enough addresses to make NAT unnecessary."
   ],
   "links": [
    {
     "title": "RFC 2131: DHCP",
     "url": "https://www.rfc-editor.org/rfc/rfc2131",
     "video": false
    },
    {
     "title": "RFC 3022: Traditional NAT",
     "url": "https://www.rfc-editor.org/rfc/rfc3022",
     "video": false
    },
    {
     "title": "RFC 6598: Shared address space for CGNAT",
     "url": "https://www.rfc-editor.org/rfc/rfc6598",
     "video": false
    },
    {
     "title": "IPv6",
     "url": "https://book.systemsapproach.org/scaling/ipv6.html",
     "video": false
    },
    {
     "title": "RFC 8200: IPv6",
     "url": "https://www.rfc-editor.org/rfc/rfc8200",
     "video": false
    }
   ]
  },
  {
   "id": "step-6",
   "number": 6,
   "title": "Transport",
   "phase": "End to End",
   "intro": [
    "IP delivers packets between machines; transport protocols deliver them between programs, using ports.",
    "• UDP sends and forgets: fast, but nothing is guaranteed.",
    "• TCP opens a connection first, then delivers every byte in order."
   ],
   "links": [
    {
     "title": "UDP",
     "url": "https://book.systemsapproach.org/e2e/udp.html",
     "video": false
    },
    {
     "title": "TCP",
     "url": "https://book.systemsapproach.org/e2e/tcp.html",
     "video": false
    },
    {
     "title": "RFC 9293: TCP",
     "url": "https://www.rfc-editor.org/rfc/rfc9293",
     "video": false
    }
   ]
  },
  {
   "id": "step-7",
   "number": 7,
   "title": "Reliable Delivery",
   "phase": "End to End",
   "intro": [
    "Packets get lost and reordered. TCP numbers every byte, waits for acknowledgments and resends what goes missing.",
    "• A sliding window keeps many packets in flight.",
    "• Flow control stops a fast sender from flooding a slow receiver."
   ],
   "links": [
    {
     "title": "Reliable transmission",
     "url": "https://book.systemsapproach.org/direct/reliable.html",
     "video": false
    },
    {
     "title": "TCP",
     "url": "https://book.systemsapproach.org/e2e/tcp.html",
     "video": false
    }
   ]
  },
  {
   "id": "step-8",
   "number": 8,
   "title": "Congestion",
   "phase": "End to End",
   "intro": [
    "When too many senders share a link, queues fill and packets drop. TCP senders slow down on their own to keep the network usable.",
    "• Slow start, then add a little and halve on loss (AIMD).",
    "• Big queues add delay without adding speed (bufferbloat)."
   ],
   "links": [
    {
     "title": "TCP congestion control",
     "url": "https://book.systemsapproach.org/congestion/tcpcc.html",
     "video": false
    },
    {
     "title": "Queuing disciplines",
     "url": "https://book.systemsapproach.org/congestion/queuing.html",
     "video": false
    },
    {
     "title": "Congestion avoidance",
     "url": "https://book.systemsapproach.org/congestion/avoidance.html",
     "video": false
    },
    {
     "title": "RFC 9438: CUBIC",
     "url": "https://www.rfc-editor.org/rfc/rfc9438",
     "video": false
    }
   ]
  },
  {
   "id": "step-9",
   "number": 9,
   "title": "Naming",
   "phase": "Applications",
   "intro": [
    "People use names; packets need addresses. DNS turns one into the other through a chain of servers, and caches the answers.",
    "• Every answer carries a TTL: how long it may be cached.",
    "• Forged answers are possible; DNSSEC signs them."
   ],
   "links": [
    {
     "title": "Infrastructure applications (DNS)",
     "url": "https://book.systemsapproach.org/applications/infrastructure.html",
     "video": false
    },
    {
     "title": "RFC 1034: DNS concepts",
     "url": "https://www.rfc-editor.org/rfc/rfc1034",
     "video": false
    },
    {
     "title": "RFC 4033: DNSSEC",
     "url": "https://www.rfc-editor.org/rfc/rfc4033",
     "video": false
    }
   ]
  },
  {
   "id": "step-10",
   "number": 10,
   "title": "The Web",
   "phase": "Applications",
   "intro": [
    "HTTP is a request and a response. Its versions differ in how many requests share a connection and what one lost packet can block.",
    "• HTTP/1.1: text requests, one at a time per connection.",
    "• HTTP/2: many streams on one TCP connection.",
    "• HTTP/3: streams on QUIC, over UDP."
   ],
   "links": [
    {
     "title": "Traditional applications (HTTP)",
     "url": "https://book.systemsapproach.org/applications/traditional.html",
     "video": false
    },
    {
     "title": "RFC 9110: HTTP semantics",
     "url": "https://www.rfc-editor.org/rfc/rfc9110",
     "video": false
    },
    {
     "title": "RFC 9113: HTTP/2",
     "url": "https://www.rfc-editor.org/rfc/rfc9113",
     "video": false
    },
    {
     "title": "RFC 9000: QUIC",
     "url": "https://www.rfc-editor.org/rfc/rfc9000",
     "video": false
    },
    {
     "title": "RFC 9114: HTTP/3",
     "url": "https://www.rfc-editor.org/rfc/rfc9114",
     "video": false
    }
   ]
  },
  {
   "id": "step-11",
   "number": 11,
   "title": "Real-Time and Streaming",
   "phase": "Applications",
   "intro": [
    "Plain HTTP answers once. Chats, live dashboards and AI token streams need the server to keep sending.",
    "• Polling, long polling and Server-Sent Events push news down HTTP.",
    "• WebSockets give both sides a two-way channel.",
    "• A slow reader must slow the writer down (backpressure)."
   ],
   "links": [
    {
     "title": "HTML standard: Server-Sent Events",
     "url": "https://html.spec.whatwg.org/multipage/server-sent-events.html",
     "video": false
    },
    {
     "title": "RFC 6455: The WebSocket protocol",
     "url": "https://www.rfc-editor.org/rfc/rfc6455",
     "video": false
    },
    {
     "title": "RFC 9113: HTTP/2",
     "url": "https://www.rfc-editor.org/rfc/rfc9113",
     "video": false
    }
   ]
  },
  {
   "id": "step-12",
   "number": 12,
   "title": "Services Talking to Each Other",
   "phase": "Applications",
   "intro": [
    "Services call each other over the network as if calling a function. The network can fail halfway, so timeouts and retries are part of every call.",
    "• gRPC sends typed Protobuf messages over HTTP/2.",
    "• Schemas evolve safely when field numbers are never reused."
   ],
   "links": [
    {
     "title": "Remote procedure call",
     "url": "https://book.systemsapproach.org/e2e/rpc.html",
     "video": false
    },
    {
     "title": "gRPC – introduction",
     "url": "https://grpc.io/docs/what-is-grpc/introduction/",
     "video": false
    },
    {
     "title": "Protocol Buffers – proto3 guide",
     "url": "https://protobuf.dev/programming-guides/proto3/",
     "video": false
    },
    {
     "title": "Apache Thrift – IDL",
     "url": "https://thrift.apache.org/docs/idl",
     "video": false
    }
   ]
  },
  {
   "id": "step-13",
   "number": 13,
   "title": "Tunnels and Proxies",
   "phase": "Operate",
   "intro": [
    "Between you and the other end there is often a middlebox: a tunnel that wraps your packets, or a proxy that speaks on someone's behalf.",
    "• A VPN puts packets inside packets; a tailnet connects devices directly.",
    "• A forward proxy acts for the client; a reverse proxy acts for the server."
   ],
   "links": [
    {
     "title": "WireGuard",
     "url": "https://www.wireguard.com/",
     "video": false
    },
    {
     "title": "How NAT traversal works (Tailscale)",
     "url": "https://tailscale.com/blog/how-nat-traversal-works",
     "video": false
    },
    {
     "title": "RFC 8489: STUN",
     "url": "https://www.rfc-editor.org/rfc/rfc8489",
     "video": false
    },
    {
     "title": "RFC 1928: SOCKS v5",
     "url": "https://www.rfc-editor.org/rfc/rfc1928",
     "video": false
    },
    {
     "title": "RFC 7239: Forwarded HTTP extension",
     "url": "https://www.rfc-editor.org/rfc/rfc7239",
     "video": false
    }
   ]
  },
  {
   "id": "step-14",
   "number": 14,
   "title": "Network Security",
   "phase": "Operate",
   "intro": [
    "Networks are open by default. Firewalls decide which connections may start, and floods try to exhaust what a server can handle.",
    "• A stateful firewall lets replies in only for connections you started.",
    "• SYN floods and amplification overwhelm with cheap requests."
   ],
   "links": [
    {
     "title": "Systems: firewalls and more",
     "url": "https://book.systemsapproach.org/security/systems.html",
     "video": false
    },
    {
     "title": "RFC 4987: SYN flooding attacks",
     "url": "https://www.rfc-editor.org/rfc/rfc4987",
     "video": false
    }
   ]
  },
  {
   "id": "step-15",
   "number": 15,
   "title": "Debugging",
   "phase": "Operate",
   "intro": [
    "When something is slow or broken, find the layer first: name, route, connection, or application.",
    "• ping and traceroute show reachability and each hop.",
    "• A packet capture shows exactly what was sent."
   ],
   "links": [
    {
     "title": "Network architecture",
     "url": "https://book.systemsapproach.org/foundation/architecture.html",
     "video": false
    },
    {
     "title": "Performance: bandwidth and latency",
     "url": "https://book.systemsapproach.org/foundation/performance.html",
     "video": false
    }
   ]
  }
 ]
};
