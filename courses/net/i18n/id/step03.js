// Bahasa Indonesia: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Alamat dan subnet",
    "summary": "Laptop Ana di 192.168.1.20/24 membagi setiap alamat menjadi bagian network dan bagian host, lalu memakainya untuk memutuskan: antar langsung, atau serahkan packet ke router.",
    "nodes": {
      "o1": {
        "label": "192",
        "sub": "8 bit"
      },
      "o2": {
        "label": "168",
        "sub": "8 bit"
      },
      "o3": {
        "label": "1",
        "sub": "8 bit"
      },
      "o4": {
        "label": "20",
        "sub": "8 bit"
      },
      "mask": {
        "label": "/24 = mask 255.255.255.0",
        "sub": "24 bit pertama: network"
      },
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "tv": {
        "label": "Smart TV",
        "sub": "192.168.1.30"
      },
      "rtr": {
        "label": "Router rumah",
        "sub": "192.168.1.1 · gateway"
      },
      "srv": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      }
    },
    "edges": {
      "a-t": "langsung",
      "a-r": "ke gateway",
      "r-s": "internet"
    },
    "groups": {
      "home": "Jaringan rumah 192.168.1.0/24"
    },
    "steps": [
      {
        "title": "Alamat IPv4 itu 32 bit",
        "text": [
          "Laptop Ana punya alamat <code>192.168.1.20</code>. Itu satu angka 32 bit, ditulis sebagai empat potong 8 bit (0–255) dengan titik.",
          "Hasilnya sekitar 4,3 miliar kemungkinan <b>alamat IPv4</b>."
        ],
        "metrics": [
          {
            "label": "Bit",
            "value": "32"
          },
          {
            "label": "Alamat",
            "value": "≈ 4,3 miliar"
          }
        ]
      },
      {
        "title": "/24: bagian network dan bagian host",
        "text": [
          "Alamat itu datang dengan <b>prefix length</b>: <code>/24</code>. 24 bit pertama (<code>192.168.1</code>) menamai jaringannya; 8 bit terakhir (<code>20</code>) menamai perangkat di dalamnya.",
          "Pembagian yang sama kadang ditulis sebagai mask, 255.255.255.0."
        ],
        "subs": {
          "o1": "network",
          "o2": "network",
          "o3": "network",
          "o4": "host"
        }
      },
      {
        "title": "Satu /24 = 256 alamat",
        "text": [
          "Dengan 8 bit host ada 2⁸ = 256 alamat, <code>.0</code> sampai <code>.255</code>. Blok itu adalah sebuah <b>subnet</b>.",
          "<code>.0</code> menamai jaringannya sendiri dan <code>.255</code> adalah broadcast subnet itu, jadi tersisa 254 untuk perangkat."
        ],
        "subs": {
          "o4": ".0 – .255"
        },
        "metrics": [
          {
            "label": "Alamat",
            "value": "256"
          },
          {
            "label": "Host terpakai",
            "value": "254"
          }
        ]
      },
      {
        "title": "Subnet sama: antar langsung",
        "text": [
          "Ana mengirim video ke TV di <code>192.168.1.30</code>. Laptopnya membandingkan 24 bit pertama: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Subnet-nya sama, jadi itu <b>tetangga</b>: packet langsung lewat link lokal, tanpa router."
        ],
        "subs": {
          "o1": "vs 192",
          "o2": "vs 168",
          "o3": "vs 1",
          "o4": "vs 30"
        },
        "flows": [
          "ke .30"
        ],
        "callout": "192.168.1 = 192.168.1 → lokal"
      },
      {
        "title": "Subnet lain: kirim ke gateway",
        "text": [
          "Sekarang Ana membuka shop.example di <code>203.0.113.10</code>. 24 bit pertamanya berbeda, jadi tujuannya tidak di link-nya.",
          "Laptopnya menyerahkan packet ke <b>default gateway</b>, yaitu router di <code>192.168.1.1</code>, yang meneruskannya ke arah internet."
        ],
        "takeaway": "Bandingkan bit network: subnet sama → kirim langsung; beda → kirim ke default gateway.",
        "subs": {
          "o1": "vs 203",
          "o2": "vs 0",
          "o3": "vs 113",
          "o4": "vs 10"
        },
        "flows": [
          "ke 203.0.113.10",
          null
        ],
        "callout": "203.0.113 ≠ 192.168.1 → gateway"
      }
    ],
    "quiz": [
      {
        "q": "Sebuah laptop punya alamat 10.20.30.40/24. Alamat mana yang ada di subnet yang sama?",
        "options": [
          "10.20.31.40",
          "10.20.30.200",
          "10.21.30.40",
          "10.20.40.30"
        ],
        "why": "Dengan /24, tiga angka pertama harus cocok: 10.20.30.x. Hanya 10.20.30.200 yang cocok."
      },
      {
        "q": "Berapa perangkat yang bisa mendapat alamat di subnet /24?",
        "options": [
          "256",
          "255",
          "254",
          "24"
        ],
        "why": "8 bit host memberi 256 alamat, dikurangi alamat network (.0) dan broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: dari IP address ke MAC address",
    "summary": "Laptop Ana tahu IP address router tapi butuh MAC address-nya; ARP bertanya ke seluruh link, menyimpan jawabannya di cache, dan bisa ditipu oleh Mallory.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "sw": {
        "label": "Switch rumah",
        "sub": "satu link"
      },
      "rtr": {
        "label": "Router",
        "sub": "192.168.1.1 · 58:ef:68:00:00:01"
      },
      "mal": {
        "label": "Mallory",
        "sub": "192.168.1.66 · 02:66:66:66:66:66",
        "tag": "attacker"
      },
      "cache": {
        "label": "ARP cache Ana",
        "sub": "(kosong)"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Ada IP address, tapi tanpa MAC",
        "text": [
          "Laptop Ana ingin mengirim packet ke internet, jadi packet-nya menuju gateway <code>192.168.1.1</code>.",
          "Tapi di link, frame dialamatkan dengan MAC. Laptop butuh <b>MAC address</b> router, dan cache-nya kosong."
        ],
        "callout": "next hop 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"Siapa punya 192.168.1.1?\"",
        "text": [
          "Laptop mem-broadcast <b>ARP request</b> ke <code>ff:ff:ff:ff:ff:ff</code>: \"Siapa punya 192.168.1.1? Beri tahu 192.168.1.20.\"",
          "Setiap perangkat di link menerimanya, termasuk Mallory."
        ],
        "flows": [
          "siapa punya .1?",
          null,
          null
        ]
      },
      {
        "title": "Pemiliknya menjawab",
        "text": [
          "Hanya router yang memiliki <code>192.168.1.1</code>, jadi hanya router yang membalas, langsung ke Ana: <b>ARP reply</b> berbunyi \"192.168.1.1 ada di 58:ef:68:00:00:01\".",
          "Mallory mengabaikan request itu."
        ],
        "flows": [
          ".1 ada di 58:ef…",
          null
        ]
      },
      {
        "title": "Simpan di cache, lalu kirim",
        "text": [
          "Laptop menyimpan pasangan itu di <b>ARP cache</b>, biasanya selama beberapa menit, jadi tak perlu bertanya sebelum setiap packet.",
          "Sekarang setiap packet ke internet masuk ke frame yang dialamatkan ke MAC router."
        ],
        "takeaway": "ARP: broadcast pertanyaannya, simpan jawaban unicast-nya di cache.",
        "subs": {
          "cache": "192.168.1.1 → 58:ef:68:00:00:01"
        },
        "flows": [
          "simpan",
          "frame ke 58:ef…",
          null
        ]
      },
      {
        "title": "ARP percaya pada siapa saja",
        "text": [
          "ARP tak punya bukti siapa yang bicara. Mallory mengirim Ana balasan yang tak diminta: \"192.168.1.1 ada di 02:66:66:66:66:66\", dan mengulanginya setiap beberapa detik.",
          "Laptop Ana menimpa cache-nya. Inilah <b>ARP spoofing</b>."
        ],
        "subs": {
          "cache": "192.168.1.1 → 02:66:66:66:66:66"
        },
        "flows": [
          ".1 ada di 02:66…",
          null,
          "timpa"
        ]
      },
      {
        "title": "Mallory di tengah",
        "text": [
          "Frame Ana kini menuju Mallory, yang membacanya lalu meneruskannya ke router asli, jadi tak ada yang tampak rusak: inilah <b>man-in-the-middle</b>.",
          "Pertahanannya: switch yang mencocokkan ARP reply dengan catatan DHCP, dan enkripsi (HTTPS, VPN) sehingga apa yang Mallory lihat tak bisa dibaca."
        ],
        "takeaway": "ARP memercayai setiap jawaban di link, jadi siapa pun di link itu bisa membelokkan traffic-mu.",
        "metrics": [
          {
            "label": "Ana menyadari",
            "value": "tidak ada"
          }
        ],
        "flows": [
          "ke 02:66…",
          null,
          "diteruskan"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Laptop Ana mengirim packet ke shop.example di 203.0.113.10. MAC address siapa yang ia cari lewat ARP?",
        "options": [
          "Milik 203.0.113.10",
          "Milik default gateway",
          "Milik server DNS",
          "Miliknya sendiri"
        ],
        "why": "203.0.113.10 tidak ada di subnet-nya, jadi frame menuju next hop, yaitu gateway. ARP hanya mencari alamat di link lokal."
      },
      {
        "q": "Kenapa Mallory bisa meracuni ARP cache Ana?",
        "options": [
          "ARP reply dienkripsi dengan key yang lemah",
          "ARP tak punya autentikasi: host menerima balasan dari siapa pun di link",
          "Mallory mengendalikan server DNS",
          "Router meneruskan ARP ke internet"
        ],
        "why": "ARP dirancang untuk link yang tepercaya. Perangkat mana pun bisa mengklaim IP address apa pun, dan kebanyakan host memperbarui cache-nya saat diberi tahu."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-prefix match",
    "summary": "Router ISP menyimpan tiga rute yang tumpang tindih; untuk setiap packet ia memilih rute paling spesifik yang cocok, dan menurunkan TTL packet satu angka.",
    "nodes": {
      "in": {
        "label": "Pelanggan",
        "sub": "packet datang"
      },
      "rtr": {
        "label": "Router ISP",
        "sub": "lookup tiap packet"
      },
      "up": {
        "label": "Upstream",
        "sub": "sisa internet"
      },
      "ca": {
        "label": "Core A",
        "sub": "semua 10.x"
      },
      "br": {
        "label": "Cabang B",
        "sub": "satu kantor"
      },
      "r0": {
        "label": "0.0.0.0/0 → Upstream",
        "sub": "default route"
      },
      "r8": {
        "label": "10.0.0.0/8 → Core A",
        "sub": "8 bit harus cocok"
      },
      "r24": {
        "label": "10.1.2.0/24 → Cabang B",
        "sub": "24 bit harus cocok"
      }
    },
    "edges": {
      "i-r": "packet"
    },
    "steps": [
      {
        "title": "Tabel dengan rute tumpang tindih",
        "text": [
          "Router ISP punya <b>forwarding table</b>: blok alamat dan ke mana mengirimnya. Tiga rute ini tumpang tindih: 10.1.2.0/24 ada di dalam 10.0.0.0/8, dan /0 mencakup semuanya.",
          "Jadi satu alamat bisa cocok dengan beberapa baris. Mana yang menang?"
        ],
        "metrics": [
          {
            "label": "Rute",
            "value": "3"
          }
        ]
      },
      {
        "title": "Packet 1: hanya default yang cocok",
        "text": [
          "Packet untuk <code>198.51.100.7</code> datang. Ia tidak di 10.x, jadi hanya <code>0.0.0.0/0</code> yang cocok: <b>default route</b>, \"semua yang lain\".",
          "Packet dikirim ke Upstream. Router juga menurunkan TTL-nya dari 64 ke 63."
        ],
        "metrics": [
          {
            "label": "Cocok",
            "value": "/0"
          }
        ],
        "flows": [
          "198.51.100.7",
          "TTL 63"
        ]
      },
      {
        "title": "Packet 2: /8 mengalahkan /0",
        "text": [
          "Berikutnya, <code>10.9.8.7</code>. Dua baris cocok: /0 dan 10.0.0.0/8. Router mengambil yang prefix-nya lebih panjang, /8, karena lebih banyak memberi tahu di mana alamat ini berada.",
          "Aturan itu disebut <b>longest-prefix match</b>."
        ],
        "metrics": [
          {
            "label": "Cocok",
            "value": "/0, /8"
          },
          {
            "label": "Dipilih",
            "value": "/8"
          }
        ],
        "flows": [
          "10.9.8.7",
          "TTL 63"
        ]
      },
      {
        "title": "Packet 3: yang paling spesifik menang",
        "text": [
          "Terakhir, <code>10.1.2.50</code>. Ketiga baris cocok. /24 adalah yang <b>paling spesifik</b>: 24 bit sama dengan alamatnya.",
          "Packet pergi ke Cabang B, meski /8 juga \"bisa\". Begitulah satu kantor bisa dipotong dari blok yang lebih besar."
        ],
        "takeaway": "Dari semua rute yang cocok, pakai yang prefix-nya paling panjang.",
        "metrics": [
          {
            "label": "Cocok",
            "value": "/0, /8, /24"
          },
          {
            "label": "Dipilih",
            "value": "/24"
          }
        ],
        "flows": [
          "10.1.2.50",
          "TTL 63"
        ]
      },
      {
        "title": "TTL: penghitung hop",
        "text": [
          "Setiap router menurunkan <b>TTL</b> satu angka. Packet yang datang dengan TTL 1 akan mencapai 0, jadi router membuangnya dan mengirim pesan ICMP \"time exceeded\" ke pengirim.",
          "Itu mematikan packet yang terjebak di routing loop. Traceroute sengaja memakainya untuk mendaftar setiap hop."
        ],
        "takeaway": "Di setiap hop: lookup longest-prefix, TTL − 1, teruskan (atau buang di 0).",
        "subs": {
          "rtr": "TTL 1 → 0: buang"
        },
        "metrics": [
          {
            "label": "Datang dengan",
            "value": "TTL 1"
          },
          {
            "label": "Hasil",
            "value": "dibuang"
          }
        ],
        "flows": [
          "TTL 1",
          "time exceeded"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Rute: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Ke mana packet untuk 172.16.9.1 pergi?",
        "options": [
          "X",
          "Y",
          "Z",
          "Dibuang"
        ],
        "why": "172.16.9.1 tidak ada di 172.16.5.0/24, tapi ada di 172.16.0.0/12. Dari dua yang cocok (/0 dan /12), /12 lebih panjang."
      },
      {
        "q": "Sebuah packet berangkat dengan TTL 3. Ia masuk routing loop. Apa yang terjadi?",
        "options": [
          "Ia berputar selamanya",
          "Setelah 3 router TTL-nya mencapai 0; router itu membuangnya dan mengirim ICMP time exceeded",
          "TCP pengirim menghentikannya",
          "Router pertama membuangnya"
        ],
        "why": "Setiap router mengurangi 1; router yang membuatnya 0 membuangnya, jadi loop tak bisa membuat packet tetap hidup."
      }
    ]
  }
});
