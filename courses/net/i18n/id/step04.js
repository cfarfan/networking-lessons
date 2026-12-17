// Bahasa Indonesia: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector dan count to infinity",
    "summary": "Empat router berjajar saling memberi tahu tetangganya \"aku bisa mencapai X dalam N hop\"; saat link X putus, dua di antaranya saling memantulkan kabar basi sampai hitungannya mencapai 16.",
    "nodes": {
      "x": {
        "label": "Network X",
        "sub": "10.1.0.0/16"
      },
      "r1": {
        "label": "R1",
        "sub": "X: 1 hop (langsung)"
      },
      "r2": {
        "label": "R2",
        "sub": "X: ?"
      },
      "r3": {
        "label": "R3",
        "sub": "X: ?"
      },
      "r4": {
        "label": "R4",
        "sub": "X: ?"
      },
      "rule": {
        "label": "Split horizon",
        "sub": "jangan beri tahu tetangga soal rute yang kamu pelajari darinya"
      }
    },
    "edges": {
      "x-1": "link"
    },
    "steps": [
      {
        "title": "Setiap router hanya kenal tetangganya",
        "text": [
          "Empat router berjajar. R1 terhubung ke Network X; yang lain belum pernah mendengarnya.",
          "Dalam routing <b>distance vector</b> (RIP adalah contoh klasiknya), setiap router rutin memberi tahu tetangganya: \"Aku bisa mencapai X dalam N hop\"."
        ],
        "metrics": [
          {
            "label": "Update tiap",
            "value": "30 s (RIP)"
          }
        ]
      },
      {
        "title": "Kabar menyebar satu hop per putaran",
        "text": [
          "R1 memberi tahu R2 \"X dalam 1\". R2 menambah satu hop untuk dirinya: \"X dalam 2, lewat R1\", lalu memberi tahu R3, yang memberi tahu R4.",
          "Tak ada router yang melihat seluruh jaringan. Masing-masing memercayai <b>jarak dari tetangganya</b> dan menambah 1."
        ],
        "subs": {
          "r2": "X: 2 lewat R1",
          "r3": "X: 3 lewat R2",
          "r4": "X: 4 lewat R3"
        },
        "flows": [
          "X dalam 1",
          "X dalam 2",
          "X dalam 3"
        ]
      },
      {
        "title": "Link ke X putus",
        "text": [
          "Kabel antara R1 dan X terputus. R1 menandai X tak terjangkau.",
          "Tapi sebelum R1 sempat bilang, update rutin R2 datang: \"X dalam 2\". R1 tak tahu rute itu lewat R1 sendiri, jadi ia percaya: X dalam 3, lewat R2. Lahirlah <b>routing loop</b>."
        ],
        "subs": {
          "r1": "X: 3 lewat R2 (salah)"
        },
        "flows": [
          "X dalam 2"
        ],
        "callout": "X hilang… eh, R2 punya dalam 2!"
      },
      {
        "title": "Kabar buruk memantul naik: 3, 4, 5…",
        "text": [
          "R1 memberi tahu R2 \"X dalam 3\". Rute R2 lewat R1, jadi ia memperbarui: X dalam 4. R1 mendengar 4 lalu naik ke 5, dan seterusnya.",
          "Selama itu, packet untuk X bolak-balik antara R1 dan R2. Inilah <b>count to infinity</b>."
        ],
        "subs": {
          "r1": "X: 5 lewat R2",
          "r2": "X: 6 lewat R1",
          "r3": "X: 7 lewat R2",
          "r4": "X: 8 lewat R3"
        },
        "metrics": [
          {
            "label": "Jumlah hop",
            "value": "3 → 4 → 5 …"
          }
        ],
        "flows": [
          "X dalam 3",
          "X dalam 4",
          "X dalam 5"
        ]
      },
      {
        "title": "16 berarti \"tak terjangkau\"",
        "text": [
          "RIP menghentikan kenaikan itu dengan batas: 16 hop dihitung sebagai <b>tak terhingga</b>. Saat hitungannya mencapai 16, semua akhirnya membuang rute itu.",
          "Dengan update tiap 30 detik, sampai ke situ bisa makan beberapa menit. Itu juga sebabnya RIP hanya cocok untuk jaringan yang lebarnya di bawah 16 hop."
        ],
        "subs": {
          "r1": "X: 16 = tak terjangkau",
          "r2": "X: 16 = tak terjangkau",
          "r3": "X: 16 = tak terjangkau",
          "r4": "X: 16 = tak terjangkau"
        },
        "metrics": [
          {
            "label": "Tak hingga (RIP)",
            "value": "16"
          },
          {
            "label": "Waktu sepakat",
            "value": "menitan"
          }
        ],
        "flows": [
          "X dalam 16",
          null,
          null
        ]
      },
      {
        "title": "Split horizon menghentikan pingpong",
        "text": [
          "Solusi untuk kasus ini: <b>split horizon</b>. R2 mempelajari X dari R1, jadi ia tak pernah mengiklankan X kembali ke R1 (atau, dengan poison reverse, mengirim \"X dalam 16\").",
          "Saat link putus, R1 tak mendengar balasan apa pun, X tetap tak terjangkau, dan kabar buruk menyebar dalam satu kali jalan."
        ],
        "takeaway": "Distance vector itu sederhana tapi lambat mendengar kabar buruk; split horizon dan batas 16 membuat loop tetap pendek.",
        "subs": {
          "r1": "X: tak terjangkau",
          "r2": "X: tak terjangkau",
          "r3": "X: tak terjangkau",
          "r4": "X: tak terjangkau"
        },
        "flows": [
          "X tak terjangkau",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Dalam routing distance vector, apa yang dikirim router ke tetangganya?",
        "options": [
          "Peta setiap link di jaringan",
          "Daftar tujuannya dan berapa hop yang ia butuhkan untuk mencapai masing-masing",
          "Hanya rute yang berubah, di-flood ke setiap router",
          "Packet yang tak bisa ia antar"
        ],
        "why": "Setiap router membagikan jaraknya sendiri ke setiap tujuan (\"vector\"-nya) hanya ke tetangga langsung."
      },
      {
        "q": "R2 mempelajari rutenya ke X dari R1. Dengan split horizon, apa yang R2 katakan ke R1 soal X?",
        "options": [
          "Jarak penuhnya ke X",
          "Tidak ada (atau \"X dalam 16\" dengan poison reverse)",
          "Jarak R1 sendiri ditambah satu",
          "Bahwa X sudah pindah"
        ],
        "why": "Mengiklankan rute kembali ke router asal rute itulah yang membuat keduanya saling memantulkan kabar basi; split horizon menekannya."
      }
    ]
  },
  "link-state": {
    "title": "Link state: semua mendapat peta",
    "summary": "Lima router mem-flood biaya link-nya sendiri sampai masing-masing punya peta yang sama, lalu tiap router menjalankan Dijkstra; saat ada link putus, mereka flood ulang dan menghitung ulang dalam sekejap.",
    "nodes": {
      "a": {
        "label": "Router A",
        "sub": "tahu: B 2, C 5"
      },
      "b": {
        "label": "Router B",
        "sub": "tahu: A, C, D"
      },
      "c": {
        "label": "Router C",
        "sub": "tahu: A, B, E"
      },
      "d": {
        "label": "Router D",
        "sub": "tahu: B, E"
      },
      "e": {
        "label": "Router E",
        "sub": "tahu: C, D"
      }
    },
    "edges": {
      "ab": "2",
      "ac": "5",
      "bc": "1",
      "bd": "3",
      "de": "2",
      "ce": "6"
    },
    "steps": [
      {
        "title": "Setiap router tahu link-nya sendiri",
        "text": [
          "Lima router di jaringan satu perusahaan. Setiap link punya <b>cost</b> yang diatur admin: makin rendah berarti makin cepat atau murah.",
          "Awalnya setiap router hanya tahu link-nya sendiri. Router A tahu: B dengan cost 2, C dengan cost 5."
        ],
        "metrics": [
          {
            "label": "Router",
            "value": "5"
          },
          {
            "label": "Link",
            "value": "6"
          }
        ]
      },
      {
        "title": "Flood link-mu ke semua",
        "text": [
          "Setiap router mengemas link-nya ke dalam <b>link-state advertisement</b> (LSA) dan mengirimnya ke tetangga, yang meneruskannya tanpa diubah ke tetangga mereka.",
          "LSA A \"A–B 2, A–C 5\" sampai ke setiap router dalam hitungan milidetik."
        ],
        "flows": [
          "LSA A",
          null,
          null,
          null
        ]
      },
      {
        "title": "Semua punya peta yang sama",
        "text": [
          "Setelah LSA setiap router menyebar, kelimanya memegang <b>link-state database</b> yang sama: 5 router, 6 link, setiap cost.",
          "Tidak seperti distance vector, tak ada yang bergantung pada pendapat tetangga; masing-masing melihat gambaran utuh."
        ],
        "takeaway": "Link state: bagikan fakta tentang link-mu, biarkan semua menghitung sendiri.",
        "subs": {
          "a": "peta: 5 router, 6 link",
          "b": "peta: 5 router, 6 link",
          "c": "peta: 5 router, 6 link",
          "d": "peta: 5 router, 6 link",
          "e": "peta: 5 router, 6 link"
        }
      },
      {
        "title": "Masing-masing menjalankan Dijkstra",
        "text": [
          "Router A menjalankan <b>algoritma Dijkstra</b>: menumbuhkan jalur termurah dari dirinya ke luar. Ke E: A–B–D–E bernilai 2 + 3 + 2 = 7, lebih murah daripada A–B–C–E (9) atau A–C–E (11).",
          "A mengirim packet untuk E ke B. Setiap router menghitung pohonnya sendiri dengan cara yang sama."
        ],
        "subs": {
          "a": "ke E: lewat B · cost 7"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "cost 7"
          }
        ],
        "flows": [
          "ke E",
          null,
          null
        ]
      },
      {
        "title": "Link putus: flood lagi",
        "text": [
          "Link B–D mati. B dan D menyadarinya dalam sedetik dan mem-flood LSA baru tanpa link itu.",
          "Setiap router memperbarui petanya dan menjalankan ulang Dijkstra. Tak ada bolak-balik yang lambat: fakta datang, hitungannya diulang. Pemulihan cepat ini disebut <b>convergence</b>."
        ],
        "subs": {
          "a": "peta: 5 router, 5 link",
          "b": "peta: 5 router, 5 link",
          "c": "peta: 5 router, 5 link",
          "d": "peta: 5 router, 5 link",
          "e": "peta: 5 router, 5 link"
        },
        "flows": [
          "B–D mati",
          null,
          "B–D mati",
          null
        ]
      },
      {
        "title": "Jalur terbaik baru, dalam sekejap",
        "text": [
          "Jalur terpendek baru A ke E adalah A–B–C–E: 2 + 1 + 6 = 9. Traffic pindah begitu LSA baru tiba.",
          "Beginilah <b>OSPF</b> bekerja di dalam sebagian besar jaringan perusahaan dan ISP."
        ],
        "takeaway": "Flood fakta link, hitung jalur terpendek secara lokal, flood ulang saat ada perubahan: cepat dan bebas loop begitu petanya sama.",
        "subs": {
          "a": "ke E: lewat B · cost 9"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "cost 9"
          },
          {
            "label": "Pemulihan",
            "value": "biasanya < 1 s"
          }
        ],
        "flows": [
          "ke E",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Apa yang dikirim router link-state dalam advertisement-nya?",
        "options": [
          "Jaraknya ke setiap tujuan",
          "Cost setiap link miliknya sendiri, di-flood ke setiap router",
          "Seluruh routing table-nya, hanya ke tetangga",
          "Hanya jalur terpendek yang ia hitung"
        ],
        "why": "Setiap router hanya menggambarkan link-nya sendiri; flooding membawanya ke semua, dan masing-masing menyusun peta lengkap lalu menjalankan Dijkstra sendiri."
      },
      {
        "q": "Link: A–B 1, B–E 8, A–C 4, C–E 3. Apa jalur termurah A ke E?",
        "options": [
          "A–B–E, cost 9",
          "A–C–E, cost 7",
          "A–B–C–E",
          "Cost-nya sama"
        ],
        "why": "A–C–E = 4 + 3 = 7 mengalahkan A–B–E = 1 + 8 = 9. Dijkstra membandingkan total cost jalur, bukan hop pertama."
      }
    ]
  },
  "bgp": {
    "title": "BGP: bagaimana jaringan saling menjangkau",
    "summary": "Sebuah bank mengumumkan /24-nya lewat BGP, ISP Ana memilih jalur lewat jaringan transit, Mallory membelokkan traffic dengan /25 yang lebih spesifik, dan RPKI membuat ISP menolaknya.",
    "nodes": {
      "isp": {
        "label": "ISP Ana",
        "sub": "AS64500"
      },
      "tr": {
        "label": "Transit",
        "sub": "AS64503"
      },
      "cl": {
        "label": "Cloud",
        "sub": "AS64501"
      },
      "bank": {
        "label": "Bank",
        "sub": "AS64502 · 198.51.100.0/24"
      },
      "mal": {
        "label": "Mallory",
        "sub": "AS64511",
        "tag": "attacker"
      },
      "roa": {
        "label": "Catatan RPKI (ROA)",
        "sub": "198.51.100.0/24 · maks /24 · AS64502"
      }
    },
    "edges": {
      "b-t": "announce",
      "m-c": "announce"
    },
    "steps": [
      {
        "title": "Internet adalah jaringan dari jaringan",
        "text": [
          "Setiap ISP, cloud, dan perusahaan besar menjalankan jaringannya sendiri, sebuah <b>autonomous system</b> (AS) dengan nomor seperti AS64500. Di dalamnya, mereka bebas mengatur routing.",
          "Di antara mereka, semuanya bicara satu protokol: BGP. Di sini: ISP Ana, provider transit, cloud, dan bank."
        ],
        "metrics": [
          {
            "label": "AS di internet",
            "value": "~75.000"
          }
        ]
      },
      {
        "title": "Bank mengumumkan bloknya",
        "text": [
          "Bank memberi tahu tetangganya: \"198.51.100.0/24 bisa dicapai lewat aku\", dengan <b>AS path</b> <code>64502</code>.",
          "Transit menambahkan nomornya sendiri di depan dan meneruskannya: <code>64503 64502</code>. Cloud menambahkan nomornya dan memberi tahu ISP juga."
        ],
        "subs": {
          "isp": "AS64500 · 2 jalur ke bank"
        },
        "flows": [
          "path 64502",
          "64503 64502",
          null,
          "64501 64503 64502"
        ]
      },
      {
        "title": "ISP memilih satu jalur",
        "text": [
          "ISP punya dua rute untuk blok yang sama. BGP menerapkan <b>policy</b> lebih dulu (misalnya, utamakan jalur yang menghasilkan uang atau lebih murah), lalu AS path yang lebih pendek.",
          "Di sini policy-nya netral, jadi jalur 2 AS lewat Transit menang. Traffic Ana ke bank mengalir lewat situ."
        ],
        "takeaway": "BGP memilih jalur berdasarkan policy dulu, lalu panjang AS path, bukan kecepatan.",
        "subs": {
          "isp": "AS64500 · lewat 64503 64502"
        },
        "flows": [
          "Ana → bank",
          null
        ]
      },
      {
        "title": "Mallory mengumumkan blok yang lebih spesifik",
        "text": [
          "Jaringan Mallory, AS64511, mengumumkan <code>198.51.100.0/25</code> dengan origin AS64511: separuh dari /24 milik bank. Banyak jaringan membuang rute yang lebih panjang dari /24, tapi cloud ini tidak memfilter pelanggannya.",
          "Inilah <b>hijack</b>. Announcement keliru dari jaringan yang salah konfigurasi (route leak) menimbulkan kerusakan yang sama."
        ],
        "subs": {
          "isp": "AS64500 · punya /24 dan /25"
        },
        "flows": [
          "/25 path 64511",
          null
        ]
      },
      {
        "title": "Rute yang lebih spesifik menang",
        "text": [
          "Ana mengunjungi bank di <code>198.51.100.10</code>. Router ISP-nya memakai <b>longest-prefix match</b>: /25 mengalahkan /24, apa pun AS path-nya.",
          "Packet-nya pergi ke Mallory, yang bisa membuangnya, membacanya, atau memalsukan situsnya."
        ],
        "metrics": [
          {
            "label": "Traffic ke bank",
            "value": "dibajak"
          }
        ],
        "flows": [
          "Ana → bank?",
          null
        ]
      },
      {
        "title": "RPKI: bukti bertanda tangan siapa yang boleh mengumumkan",
        "text": [
          "Solusinya: bank menerbitkan <b>ROA</b> bertanda tangan di RPKI: \"198.51.100.0/24, panjang maks /24, origin AS64502\".",
          "ISP mengecek setiap rute terhadapnya. /25 milik Mallory punya origin yang salah dan terlalu panjang: invalid, ditolak. Traffic Ana kembali lewat Transit."
        ],
        "takeaway": "BGP memercayai announcement; RPKI membuat jaringan bisa mengecek siapa yang boleh menjadi origin sebuah prefix.",
        "subs": {
          "isp": "AS64500 · /25 ditolak (RPKI)"
        },
        "metrics": [
          {
            "label": "/25 Mallory",
            "value": "ditolak"
          }
        ],
        "flows": [
          "/25 invalid",
          "Ana → bank",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "ISP mendapat dua rute untuk prefix yang sama: AS path \"64510 64502\" dan \"64509 64507 64502\". Tanpa policy khusus, mana yang dipilih BGP?",
        "options": [
          "Yang AS-nya lebih banyak, demi redundansi",
          "AS path yang lebih pendek: 64510 64502",
          "Yang latency-nya lebih rendah, diukur oleh BGP",
          "Keduanya, traffic dibagi 50/50"
        ],
        "why": "Setelah policy (local preference), BGP memilih AS path terpendek. BGP tidak mengukur latency."
      },
      {
        "q": "Kenapa /25 milik pembajak menarik traffic dari /24 yang sah, meski AS path-nya lebih panjang?",
        "options": [
          "Router meneruskan dengan longest-prefix match, jadi /25 yang lebih spesifik menang",
          "BGP selalu memercayai announcement terbaru",
          "/24 kedaluwarsa saat /25 muncul",
          "AS path yang lebih panjang lebih diutamakan"
        ],
        "why": "Pemilihan jalur membandingkan rute untuk prefix yang sama. /25 adalah prefix lain yang lebih spesifik, dan forwarding selalu mengambil yang paling panjang cocoknya."
      }
    ]
  }
});
