// Bahasa Indonesia: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Switch mempelajari letak perangkat",
    "summary": "Switch 4 port mulai dengan tabel kosong, mempelajari MAC address dan port tiap pengirim, melakukan flood hanya saat belum tahu, dan segera mengirim setiap frame ke satu port saja.",
    "nodes": {
      "sw": {
        "label": "Switch",
        "sub": "4 port"
      },
      "tbl": {
        "label": "Tabel MAC",
        "sub": "(kosong)"
      },
      "ana": {
        "label": "Ana",
        "sub": "a4:5e… · port 1"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18… · port 2"
      },
      "prn": {
        "label": "Printer",
        "sub": "00:1b… · port 3"
      },
      "nas": {
        "label": "File server",
        "sub": "3c:7d… · port 4"
      }
    },
    "edges": {
      "a-s": "port 1",
      "s-b": "port 2",
      "s-p": "port 3",
      "s-n": "port 4"
    },
    "steps": [
      {
        "title": "Switch baru belum tahu apa-apa",
        "text": [
          "Sebuah kantor mencolokkan empat perangkat ke <b>switch</b> 4 port. Tidak seperti link bersama, switch bisa mengirim frame lewat satu port saja.",
          "Untuk itu ia harus tahu MAC address mana yang ada di balik port mana. Tabelnya mulai kosong."
        ],
        "metrics": [
          {
            "label": "Entri tabel",
            "value": "0"
          }
        ]
      },
      {
        "title": "Belajar dari pengirim",
        "text": [
          "Ana mengirim frame ke Ben. Frame masuk di port 1, dari MAC <code>a4:5e…</code>.",
          "Switch mencatatnya: <b>MAC asal → port</b>. Sekarang ia tahu di mana Ana, cukup dengan melihat Ana mengirim."
        ],
        "subs": {
          "tbl": "a4:5e… → port 1"
        },
        "metrics": [
          {
            "label": "Entri tabel",
            "value": "1"
          }
        ],
        "flows": [
          "ke f0:18…",
          "catat"
        ]
      },
      {
        "title": "Tujuan tak dikenal: flood",
        "text": [
          "Di mana <code>f0:18…</code> milik Ben? Belum ada di tabel. Jadi switch melakukan <b>flood</b>: menyalin frame ke setiap port kecuali port asalnya.",
          "Ben menyimpannya; printer dan file server membuangnya."
        ],
        "metrics": [
          {
            "label": "Salinan dikirim",
            "value": "3"
          }
        ],
        "flows": [
          "salinan",
          "salinan",
          "salinan"
        ]
      },
      {
        "title": "Balasan mengajarkan sisi lainnya",
        "text": [
          "Ben menjawab. Frame-nya masuk di port 2, jadi switch mencatat <code>f0:18…</code> → port 2.",
          "Tujuannya, Ana, sudah ada di tabel, jadi frame ini keluar hanya lewat port 1: inilah <b>forwarding</b>."
        ],
        "subs": {
          "tbl": "a4:5e… → port 1 · f0:18… → port 2"
        },
        "metrics": [
          {
            "label": "Entri tabel",
            "value": "2"
          },
          {
            "label": "Salinan dikirim",
            "value": "1"
          }
        ],
        "flows": [
          "ke a4:5e…",
          "catat",
          "hanya port 1"
        ]
      },
      {
        "title": "Kini frame menuju satu port",
        "text": [
          "Mulai sekarang, Ana → Ben masuk di port 1 dan keluar di port 2, tidak ke mana-mana lagi. Printer dan file server bahkan tak melihatnya.",
          "Setiap port hanya menerima <b>traffic miliknya</b>, jadi dua pasangan bisa bicara dengan kecepatan penuh secara bersamaan."
        ],
        "takeaway": "Catat asalnya, cari tujuannya, teruskan ke satu port; flood hanya saat belum tahu.",
        "metrics": [
          {
            "label": "Salinan dikirim",
            "value": "1 (tadinya 3)"
          }
        ],
        "flows": [
          "ke Ben",
          "hanya port 2"
        ]
      },
      {
        "title": "Entri kedaluwarsa",
        "text": [
          "Perangkat berpindah dan dicabut, jadi setiap entri punya timer, biasanya 300 detik. MAC yang diam selama itu akan <b>dihapus (aged out)</b>.",
          "Setelah itu, frame berikutnya untuknya di-flood lagi dan switch belajar ulang beberapa frame kemudian."
        ],
        "takeaway": "Tabel switch adalah cache yang ia isi dengan mendengarkan.",
        "subs": {
          "tbl": "tiap entri: timer idle 300 s"
        },
        "metrics": [
          {
            "label": "Aging time",
            "value": "300 s"
          }
        ],
        "flows": [
          "kedaluwarsa"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Switch belum pernah melihat MAC 3c:7d… mengirim apa pun. Frame untuk 3c:7d… tiba di port 1. Apa yang dilakukan switch?",
        "options": [
          "Membuangnya",
          "Mengirimnya ke setiap port kecuali port 1",
          "Mengirimnya kembali lewat port 1",
          "Bertanya ke router di mana 3c:7d…"
        ],
        "why": "Tujuan yang tak dikenal di-flood ke semua port lain. Switch akan mencatat port 3c:7d… saat perangkat itu mengirim untuk pertama kali."
      },
      {
        "q": "Bagaimana switch tahu Ana ada di port mana?",
        "options": [
          "Dari MAC tujuan frame yang dikirim ke Ana",
          "Dari MAC asal frame yang dikirim Ana",
          "Dari IP address Ana",
          "Admin mengetiknya"
        ],
        "why": "Setiap frame membawa MAC pengirimnya, dan switch tahu frame itu masuk dari port mana: pasangan itulah yang masuk ke tabel."
      }
    ]
  },
  "vlans": {
    "title": "VLAN: satu switch, jaringan terpisah",
    "summary": "Kantor kecil membelah satu switch menjadi VLAN staf dan VLAN tamu, jadi broadcast tamu tetap di luar dan Mallory hanya bisa mencapai file server lewat router.",
    "nodes": {
      "sw": {
        "label": "Switch kantor",
        "sub": "port 1–5"
      },
      "ana": {
        "label": "Ana",
        "sub": "staf · port 1"
      },
      "files": {
        "label": "File server",
        "sub": "staf · port 2"
      },
      "phone": {
        "label": "HP tamu",
        "sub": "tamu · port 3"
      },
      "mal": {
        "label": "Mallory",
        "sub": "tamu · port 4",
        "tag": "attacker"
      },
      "rtr": {
        "label": "Router",
        "sub": "aturan antar VLAN"
      }
    },
    "edges": {
      "s-r": "trunk · port 5"
    },
    "groups": {
      "g10": "VLAN 10 · staf",
      "g20": "VLAN 20 · tamu"
    },
    "steps": [
      {
        "title": "Staf dan tamu di satu switch",
        "text": [
          "Kantor kecil punya satu switch. Laptop staf dan file server terhubung ke situ, begitu juga Wi-Fi tamu.",
          "Sebagai satu jaringan, setiap broadcast tamu sampai ke mesin staf, dan Mallory, seorang tamu, bisa mengirim frame langsung ke file server. Satu switch berarti satu <b>broadcast domain</b>."
        ],
        "metrics": [
          {
            "label": "Jaringan",
            "value": "1"
          }
        ],
        "flows": [
          "ke file server",
          null
        ]
      },
      {
        "title": "Masukkan tiap port ke VLAN",
        "text": [
          "Admin menetapkan port ke <b>VLAN</b> (virtual LAN): port 1–2 ke VLAN 10 untuk staf, port 3–4 ke VLAN 20 untuk tamu.",
          "Switch kini bertingkah seperti dua switch terpisah. Frame dari port VLAN 20 hanya bisa keluar lewat port VLAN 20."
        ],
        "subs": {
          "sw": "VLAN 10: 1–2 · VLAN 20: 3–4"
        },
        "metrics": [
          {
            "label": "Jaringan",
            "value": "2"
          }
        ],
        "flows": [
          "ke file server"
        ],
        "callout": "port 2 itu VLAN 10: bukan untukmu"
      },
      {
        "title": "Broadcast tetap di dalam",
        "text": [
          "HP tamu mengirim broadcast. Switch hanya mem-flood-nya ke port VLAN 20 yang lain, milik Mallory.",
          "Ana dan file server tak pernah melihatnya. Setiap VLAN adalah <b>broadcast domain</b> tersendiri."
        ],
        "takeaway": "VLAN membelah satu switch fisik menjadi beberapa jaringan terpisah.",
        "flows": [
          "broadcast",
          null
        ]
      },
      {
        "title": "Trunk membawa frame bertag",
        "text": [
          "Untuk keluar dari VLAN-nya, frame harus lewat router. Satu kabel ke router membawa kedua VLAN: itulah <b>trunk</b>.",
          "Di trunk, setiap frame diberi tag 802.1Q 4 byte berisi nomor VLAN-nya (12 bit, jadi sampai 4.094 VLAN)."
        ],
        "metrics": [
          {
            "label": "Ukuran tag",
            "value": "4 B"
          },
          {
            "label": "ID VLAN",
            "value": "1–4094"
          }
        ],
        "flows": [
          "frame",
          "tag 10"
        ],
        "callout": "tag 802.1Q: VLAN 10"
      },
      {
        "title": "Router memutuskan siapa boleh lewat",
        "text": [
          "Mallory mencoba lagi. Frame-nya sampai di router dengan tag 20. Router punya aturan: tamu boleh ke internet, tidak ke VLAN 10.",
          "Router membuang packet-nya. Menyeberang VLAN kini adalah <b>keputusan routing</b> dengan aturan, bukan kebetulan."
        ],
        "takeaway": "VLAN sama: switch yang mengantar. VLAN beda: hanya lewat router, sesuai aturannya.",
        "subs": {
          "rtr": "tamu → staf: ditolak"
        },
        "metrics": [
          {
            "label": "Mallory → file",
            "value": "diblokir"
          }
        ],
        "flows": [
          "ke file server",
          "tag 20"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Di satu switch tanpa trunk, port 1–2 adalah VLAN 10 dan port 3–4 adalah VLAN 20. Perangkat di port 3 mengirim broadcast. Port mana yang menerimanya?",
        "options": [
          "1, 2, dan 4",
          "Hanya 4",
          "Tidak ada",
          "Semuanya, karena broadcast pergi ke mana-mana"
        ],
        "why": "Broadcast hanya di-flood di dalam VLAN-nya sendiri. (Kalau ada trunk yang juga membawa VLAN 20, router akan menerima salinan bertag juga.)"
      },
      {
        "q": "Kenapa link trunk menambahkan tag 802.1Q ke setiap frame?",
        "options": [
          "Untuk mengenkripsi frame",
          "Agar ujung lainnya tahu frame itu milik VLAN mana",
          "Agar frame muat di MTU",
          "Untuk mengganti MAC address"
        ],
        "why": "Satu kabel membawa beberapa VLAN; ID VLAN 12 bit di tag memberi tahu penerima setiap frame ada di jaringan mana."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: kenapa loop melumpuhkan jaringan",
    "summary": "Tiga switch yang dikabel membentuk segitiga menjebak satu broadcast dalam loop tanpa akhir; spanning tree memblokir satu port untuk memutus loop dan membukanya lagi saat ada link putus.",
    "nodes": {
      "s1": {
        "label": "Switch 1",
        "sub": "ID 4096"
      },
      "s2": {
        "label": "Switch 2",
        "sub": "ID 8192"
      },
      "s3": {
        "label": "Switch 3",
        "sub": "ID 32768"
      },
      "ana": {
        "label": "Ana",
        "sub": "di switch 2"
      },
      "ben": {
        "label": "Ben",
        "sub": "di switch 3"
      }
    },
    "edges": {
      "2-1": "kabel A",
      "1-3": "kabel B",
      "3-2": "kabel cadangan"
    },
    "steps": [
      {
        "title": "Kabel cadangan membentuk segitiga",
        "text": [
          "Sebuah kantor menghubungkan tiga switch. Supaya tahan kalau kabel putus, seseorang menambah kabel ketiga antara switch 2 dan 3.",
          "Kini ada dua jalur antara dua switch mana pun: sebuah <b>loop</b>."
        ],
        "metrics": [
          {
            "label": "Jalur antar switch",
            "value": "2"
          }
        ]
      },
      {
        "title": "Satu broadcast berputar terus",
        "text": [
          "Ana mengirim satu broadcast. Switch 2 mem-flood-nya ke switch 1 dan 3. Masing-masing mem-flood-nya ke yang lain, yang mem-flood-nya kembali ke switch 2.",
          "Frame Ethernet tak punya penghitung hop, jadi tak ada yang pernah mematikannya: inilah <b>broadcast loop</b>."
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Broadcast storm",
        "text": [
          "Setiap putaran membuat lebih banyak salinan, dan setiap salinan di-flood lagi. Dalam sedetik link-nya penuh: inilah <b>broadcast storm</b>.",
          "Switch melihat MAC Ana datang dari port yang berbeda-beda dan terus menulis ulang tabelnya. Traffic Ben tak bisa lewat."
        ],
        "metrics": [
          {
            "label": "Pemakaian link",
            "value": "100%"
          },
          {
            "label": "Frame hilang",
            "value": "sebagian besar"
          }
        ],
        "flows": [
          "salinan",
          null,
          null
        ]
      },
      {
        "title": "Spanning tree memblokir satu port",
        "text": [
          "Dengan <b>spanning tree protocol</b>, switch bertukar pesan kecil (BPDU) dan memilih root: ID terendah, yaitu switch 1.",
          "Setiap switch menyimpan jalur terbaiknya ke root. Di kabel cadangan, port switch 3 kalah dan diblokir: tak ada frame data yang lewat. Loop-nya hilang."
        ],
        "takeaway": "Spanning tree mengubah loop menjadi pohon dengan mematikan port secukupnya.",
        "subs": {
          "s1": "ID 4096 · root",
          "s3": "ID 32768 · 1 port diblokir"
        },
        "labels": {
          "3-2": "diblokir"
        },
        "callout": "ID terendah menang: aku root"
      },
      {
        "title": "Tiap broadcast melewati tiap link sekali",
        "text": [
          "Broadcast Ana kini berjalan switch 2 → switch 1 → switch 3 → Ben, lalu berhenti. Tak ada yang kembali.",
          "Kabel cadangan menganggur, menjadi jalur <b>standby</b>."
        ],
        "metrics": [
          {
            "label": "Salinan per broadcast",
            "value": "1 per link"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Kabel putus: cadangan dibuka",
        "text": [
          "Kabel A terputus. Switch menyadari BPDU yang hilang, menghitung ulang pohonnya, dan switch 3 <b>membuka blokir</b> port-nya.",
          "Rapid spanning tree melakukannya dalam sekitar satu detik; protokol aslinya butuh 30–50 detik."
        ],
        "takeaway": "Kabel cadangan hanya aman dengan spanning tree: satu jalur dipakai, sisanya standby.",
        "subs": {
          "s3": "ID 32768 · semua forwarding"
        },
        "labels": {
          "3-2": "kini forwarding"
        },
        "metrics": [
          {
            "label": "Pulih (RSTP)",
            "value": "~1 s"
          },
          {
            "label": "STP klasik",
            "value": "30–50 s"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kenapa broadcast bisa berputar selamanya di loop switch, sementara IP packet di routing loop akhirnya mati?",
        "options": [
          "Switch lebih cepat daripada router",
          "Frame Ethernet tak punya TTL atau penghitung hop; IP packet punya",
          "Broadcast lebih besar",
          "Router membuang semua broadcast"
        ],
        "why": "Setiap router menurunkan TTL IP packet dan membuangnya saat 0. Switch meneruskan frame tanpa mengubahnya, jadi frame yang berputar tak pernah kedaluwarsa."
      },
      {
        "q": "Empat switch dikabel membentuk cincin (empat kabel). Dengan spanning tree berjalan, berapa kabel yang biasanya membawa data?",
        "options": [
          "4",
          "3",
          "2",
          "1"
        ],
        "why": "Pohon yang menghubungkan 4 switch punya 3 link. Spanning tree memblokir satu port untuk memutus kabel keempat, yang menunggu sebagai cadangan."
      }
    ]
  }
});
