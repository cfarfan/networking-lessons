// Bahasa Indonesia: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start dan AIMD",
    "summary": "Sepuluh pengirim berbagi satu link 100 Mbit/s dan tak ada yang diberi tahu jatahnya: masing-masing menjajal dengan slow start, lalu menambah sedikit dan membagi dua saat loss.",
    "nodes": {
      "you": {
        "label": "Upload-mu",
        "sub": "RTT 50 ms"
      },
      "others": {
        "label": "9 pengirim lain",
        "sub": "link yang sama"
      },
      "rtr": {
        "label": "Bottleneck",
        "sub": "100 Mbit/s · antrean kosong",
        "tag": "router"
      },
      "srv": {
        "label": "Server",
        "sub": "203.0.113.80",
        "tag": "server"
      },
      "cwnd": {
        "label": "cwnd-mu",
        "sub": "10 segment"
      },
      "rule": {
        "label": "window = min(cwnd, rwnd)",
        "sub": "rwnd: yang diizinkan penerima"
      }
    },
    "edges": {
      "y-r": "datamu",
      "o-r": "data mereka",
      "r-s": "100 Mbit/s"
    },
    "steps": [
      {
        "title": "Sepuluh pengirim, satu link, tanpa wasit",
        "text": [
          "Kamu dan 9 orang lain meng-upload lewat satu link 100 Mbit/s. Jatah adilnya 10 Mbit/s masing-masing, tapi tak ada yang memberitahumu.",
          "Setiap pengirim TCP menyimpan <b>congestion window</b> (cwnd): tebakannya sendiri soal berapa banyak data yang boleh ada di perjalanan."
        ],
        "metrics": [
          {
            "label": "Link",
            "value": "100 Mbit/s"
          },
          {
            "label": "Jatah adil",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "kamu",
          "lainnya",
          "campur"
        ]
      },
      {
        "title": "Slow start: dua kali lipat tiap round trip",
        "text": [
          "Koneksi baru mulai dengan cwnd kecil, biasanya 10 segment, lalu menggandakannya setiap RTT: 10, 20, 40, 80.",
          "<b>Slow start</b> ini hanya lambat di awal sekali; ia tumbuh eksponensial dan menemukan batasnya dalam beberapa round trip."
        ],
        "subs": {
          "cwnd": "10 → 20 → 40 → 80"
        },
        "metrics": [
          {
            "label": "Setelah 3 RTT",
            "value": "80 segment"
          },
          {
            "label": "Waktu",
            "value": "150 ms"
          }
        ],
        "flows": [
          "cwnd ×2"
        ]
      },
      {
        "title": "Antrean meluap: bagi dua",
        "text": [
          "Di 80 segment (sekitar 19 Mbit/s), kamu plus yang lain melebihi kapasitas link. Antrean router penuh dan packet-mu dibuang.",
          "TCP membaca loss itu sebagai kemacetan dan memotong cwnd jadi separuh, 40: <b>multiplicative decrease</b>. (Reno membagi dua; CUBIC, bawaan Linux, memotong ke 70%.)"
        ],
        "subs": {
          "rtr": "100 Mbit/s · antrean penuh",
          "cwnd": "80 → 40"
        },
        "metrics": [
          {
            "label": "Loss",
            "value": "1 packet"
          },
          {
            "label": "cwnd",
            "value": "40"
          }
        ],
        "flows": [
          "segment",
          "dibuang"
        ]
      },
      {
        "title": "Lalu tumbuh satu per round trip",
        "text": [
          "Setelah loss, TCP menjajal dengan hati-hati: <b>additive increase</b>, satu segment tambahan per RTT. 40, 41, 42…",
          "Mencapai 60 butuh 20 round trip, satu detik penuh, bukan sekali menggandakan."
        ],
        "subs": {
          "rtr": "100 Mbit/s · antrean pendek",
          "cwnd": "40 → 41 → … → 60"
        },
        "metrics": [
          {
            "label": "Pertumbuhan",
            "value": "+1 / RTT"
          },
          {
            "label": "40 → 60",
            "value": "1 s"
          }
        ],
        "flows": [
          "+1",
          "data"
        ]
      },
      {
        "title": "Gigi gergaji membagi link",
        "text": [
          "Naik satu, bagi dua saat loss, ulangi: cwnd menggambar gigi gergaji antara sekitar 30 dan 60 segment, yang rata-ratanya mendekati 10 Mbit/s pada RTT 50 ms.",
          "Kesepuluh pengirim mengikuti aturan <b>AIMD</b> ini, jadi jatah mereka bergerak menuju sama rata tanpa koordinasi apa pun."
        ],
        "takeaway": "AIMD: tambah 1 per RTT, bagi dua saat loss. Banyak pengirim akhirnya mendekati jatah yang adil.",
        "subs": {
          "cwnd": "gigi gergaji 30 ↔ 60",
          "rtr": "100 Mbit/s · dibagi"
        },
        "metrics": [
          {
            "label": "Jatahmu",
            "value": "≈10 Mbit/s"
          },
          {
            "label": "Pemakaian link",
            "value": "tinggi"
          }
        ],
        "flows": [
          "≈10 Mbit/s",
          "≈10 masing²",
          "100 Mbit/s"
        ]
      },
      {
        "title": "Dua batas, yang lebih kecil menang",
        "text": [
          "cwnd melindungi jaringan; rwnd penerima melindungi penerima. TCP tak mengirim lebih dari yang lebih kecil: itulah <b>effective window</b>.",
          "Kalau server hanya mengiklankan 30 segment, window-mu 30 meski cwnd 60."
        ],
        "takeaway": "Window = min(cwnd, rwnd): jaringan dan penerima sama-sama punya suara.",
        "subs": {
          "cwnd": "cwnd 60, rwnd 30 → 30"
        },
        "callout": "rwnd = 30 segment"
      }
    ],
    "quiz": [
      {
        "q": "cwnd sebuah pengirim 64 segment saat ia mendeteksi loss lewat duplicate ACK. Dengan AIMD klasik, berapa cwnd satu RTT setelah dipotong?",
        "options": [
          "33",
          "1",
          "65",
          "128"
        ],
        "why": "Multiplicative decrease membaginya dua menjadi 32, lalu additive increase menambah satu segment per RTT: 33."
      },
      {
        "q": "Kenapa disebut \"slow\" start padahal menggandakan setiap round trip?",
        "options": [
          "Karena memang lebih lambat daripada AIMD",
          "Lambat dibanding mengirim satu window penuh sekaligus, seperti yang dilakukan TCP awal",
          "Karena menunggu satu detik sebelum tiap penggandaan"
        ],
        "why": "Sebelum slow start, pengirim langsung menembakkan window penuh dan menyebabkan kolaps. Mulai dari kecil terhitung \"lambat\" sebagai perbandingan, meski pertumbuhannya eksponensial."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: saat antrean besar merugikan",
    "summary": "Upload foto mengisi buffer router rumah yang kebesaran: upload-nya tak jadi lebih cepat, tapi setiap packet menunggu 600 ms dan video call berantakan, sampai AQM menjaga antrean tetap pendek.",
    "nodes": {
      "lap": {
        "label": "Laptop",
        "sub": "upload foto 2 GB"
      },
      "ph": {
        "label": "HP Ana",
        "sub": "video call"
      },
      "rtr": {
        "label": "Router rumah",
        "sub": "antrean: kosong",
        "tag": "router"
      },
      "net": {
        "label": "Internet",
        "sub": "cloud · lawan bicara"
      },
      "aqm": {
        "label": "AQM: CoDel",
        "sub": "buang jika menunggu > 5 ms"
      }
    },
    "edges": {
      "l-r": "foto",
      "p-r": "call",
      "r-n": "uplink 10 Mbit/s"
    },
    "steps": [
      {
        "title": "Jaringan sepi: 20 ms",
        "text": [
          "Ana sedang video call lewat koneksi rumahnya, yang upload-nya 10 Mbit/s. Packet langsung lewat <b>antrean</b> router karena kosong.",
          "Round trip time: 20 ms. Call-nya lancar."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "20 ms"
          },
          {
            "label": "Uplink",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "video",
          "video"
        ]
      },
      {
        "title": "Upload memenuhi link",
        "text": [
          "Seseorang mulai meng-upload 2 GB foto. TCP memperbesar window-nya sampai data di perjalanan lebih banyak daripada yang bisa dibawa uplink.",
          "Kelebihannya menunggu di router: terbentuk <b>standing queue</b>."
        ],
        "subs": {
          "rtr": "antrean: bertambah"
        },
        "metrics": [
          {
            "label": "Upload",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "foto",
          "foto"
        ]
      },
      {
        "title": "Buffer raksasa: 600 ms menunggu",
        "text": [
          "Router ini bisa menampung sekitar 725 KB. Pada 10 Mbit/s, mengosongkannya butuh 580 ms, dan TCP baru mundur saat buffer penuh dan ada packet yang dibuang.",
          "Jadi antreannya tetap penuh: RTT melonjak dari 20 ms ke 600 ms. Itulah <b>bufferbloat</b>."
        ],
        "subs": {
          "rtr": "antrean: 725 KB = 580 ms"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "600 ms"
          },
          {
            "label": "Upload",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "foto",
          "foto"
        ]
      },
      {
        "title": "Call menunggu di belakang foto",
        "text": [
          "Packet video Ana masuk antrean yang sama, di belakang 580 ms foto. Suaranya sampai ke seberang telat lebih dari setengah detik dan gambarnya membeku.",
          "Upload-nya <b>tak jadi lebih cepat</b>; buffer besar itu hanya menambah delay untuk semua."
        ],
        "subs": {
          "ph": "video call · membeku"
        },
        "metrics": [
          {
            "label": "Delay call",
            "value": "+580 ms"
          }
        ],
        "flows": [
          "foto",
          "video",
          "video (telat)"
        ],
        "callout": "\"Kedengaran? …halo?\""
      },
      {
        "title": "AQM: buang lebih awal, jaga antrean pendek",
        "text": [
          "<b>Active queue management</b> membuang (atau menandai) packet sebelum buffer penuh. CoDel bertindak begitu packet sudah menunggu lebih dari 5 ms selama lebih dari 100 ms.",
          "Upload-nya sedikit mundur, antrean tetap sedalam beberapa ms, dan call-nya lancar lagi dengan kecepatan upload penuh."
        ],
        "takeaway": "Antrean penuh menambah delay, bukan kecepatan. Jaga antrean tetap pendek dan buang lebih awal.",
        "subs": {
          "rtr": "antrean: ~5 ms",
          "ph": "video call · lancar"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "~25 ms"
          },
          {
            "label": "Upload",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "foto",
          "video",
          "campur"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uplink 20 Mbit/s ada di balik router yang menampung 2,5 MB data antre. Kira-kira berapa delay yang ditambahkan antrean penuh?",
        "options": [
          "Sekitar 1 detik",
          "Sekitar 125 ms",
          "Sekitar 10 ms",
          "Tidak ada, link-nya cepat"
        ],
        "why": "2,5 MB = 20 Mbit; pada 20 Mbit/s, mengosongkannya butuh 1 s. Setiap packet di antrean menunggu selama itu."
      },
      {
        "q": "Kenapa buffer router yang lebih besar tidak membuat upload lebih cepat?",
        "options": [
          "Rate link membatasi throughput; buffer tambahan hanya menahan packet lebih lama",
          "Buffer lebih besar membuang lebih banyak packet",
          "TCP mengabaikan buffer"
        ],
        "why": "Begitu link sibuk terus-menerus, throughput sama dengan rate link. Antrean yang lebih dalam hanya memperpanjang waktu tunggu."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Bandwidth × delay: kenapa link cepat bisa terasa lambat",
    "summary": "Link 1 Gbit/s dengan round trip 150 ms butuh 18,75 MB di perjalanan agar tetap sibuk; window 64 KB hanya memakai 0,35%-nya, dan transfer kecil dikuasai round trip, bukan bandwidth.",
    "nodes": {
      "a": {
        "label": "Data center A",
        "sub": "198.51.100.0/24",
        "tag": "server"
      },
      "b": {
        "label": "Data center B",
        "sub": "203.0.113.0/24",
        "tag": "server"
      },
      "fl": {
        "label": "Data di perjalanan",
        "sub": "dibutuhkan: ?"
      },
      "ana": {
        "label": "Ana",
        "sub": "memuat halaman 50 KB"
      },
      "near": {
        "label": "Server dekat",
        "sub": "halaman sama · RTT 15 ms",
        "tag": "server"
      }
    },
    "edges": {
      "a-b": "1 Gbit/s",
      "b-a": "ACK",
      "ana-b": "halaman",
      "ana-n": "halaman"
    },
    "steps": [
      {
        "title": "Pipa yang cepat dan panjang",
        "text": [
          "Dua data center dipisahkan samudra: 1 Gbit/s di antaranya dan round trip 150 ms. Bayangkan link sebagai pipa: bandwidth adalah lebarnya, delay adalah panjangnya.",
          "Data yang muat di dalamnya disebut <b>bandwidth-delay product</b> (BDP)."
        ],
        "metrics": [
          {
            "label": "Bandwidth",
            "value": "1 Gbit/s"
          },
          {
            "label": "RTT",
            "value": "150 ms"
          }
        ],
        "flows": [
          "data",
          "ACK"
        ]
      },
      {
        "title": "18,75 MB harus di perjalanan",
        "text": [
          "Agar pipa tetap penuh, pengirim butuh data satu round trip penuh di luar sebelum ACK pertama kembali: 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Window yang lebih kecil membuat pipa sebagian kosong."
        ],
        "takeaway": "BDP = bandwidth × RTT: byte yang harus belum di-ACK sekaligus.",
        "subs": {
          "fl": "dibutuhkan: 18,75 MB"
        },
        "metrics": [
          {
            "label": "BDP",
            "value": "18,75 MB"
          }
        ],
        "flows": [
          "18,75 MB"
        ]
      },
      {
        "title": "Window 64 KB: 0,35% link",
        "text": [
          "Dengan window gaya lama 64 KB, pengirim tertahan setelah 64 KB dan menunggu ACK 150 ms. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "Inilah <b>long fat network</b>: ia butuh window scaling dan socket buffer besar, atau gigabit-nya menganggur."
        ],
        "subs": {
          "fl": "64 KB dari 18,75 MB"
        },
        "metrics": [
          {
            "label": "Throughput",
            "value": "3,5 Mbit/s"
          },
          {
            "label": "Link terpakai",
            "value": "0,35%"
          }
        ],
        "flows": [
          "64 KB",
          "ACK"
        ]
      },
      {
        "title": "Transfer kecil: latency menang",
        "text": [
          "Ana memuat halaman 50 KB dari data center B, juga berjarak 150 ms. Mengirim 50 KB pada 1 Gbit/s makan 0,4 ms, tapi TCP handshake dan request makan dua round trip: 300 ms.",
          "Transfer kecil itu <b>latency-bound</b>."
        ],
        "subs": {
          "ana": "50 KB · 300 ms"
        },
        "metrics": [
          {
            "label": "Kirim 50 KB",
            "value": "0,4 ms"
          },
          {
            "label": "Round trip",
            "value": "300 ms"
          }
        ],
        "flows": [
          "SYN…",
          "GET"
        ]
      },
      {
        "title": "Link lebih cepat atau jalan lebih pendek?",
        "text": [
          "Upgrade ke 10 Gbit/s dan Ana menghemat sekitar 0,36 ms. Sajikan halaman dari jarak 15 ms dan ia menghemat sekitar 270 ms.",
          "Transfer besar butuh window minimal sebesar BDP; yang kecil butuh round trip yang <b>lebih sedikit dan lebih pendek</b>."
        ],
        "takeaway": "Data besar dibatasi window ÷ RTT; request kecil dibatasi jumlah round trip.",
        "subs": {
          "fl": "window ≥ 18,75 MB",
          "ana": "50 KB · 30 ms"
        },
        "metrics": [
          {
            "label": "10× bandwidth",
            "value": "−0,36 ms"
          },
          {
            "label": "10× lebih dekat",
            "value": "−270 ms"
          }
        ],
        "flows": [
          "30 ms",
          "18,75 MB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Jalur 100 Mbit/s punya RTT 80 ms. Berapa bandwidth-delay product-nya?",
        "options": [
          "1 MB",
          "8 MB",
          "100 KB",
          "12,5 MB"
        ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. Sebanyak itu yang harus di perjalanan agar jalur tetap sibuk."
      },
      {
        "q": "Response API 20 KB butuh 400 ms untuk tiba lewat link 1 Gbit/s dengan RTT 200 ms. Apa yang paling membantu?",
        "options": [
          "Link 10 Gbit/s",
          "TCP window yang lebih besar",
          "Memakai ulang koneksi yang sudah terbuka atau server yang lebih dekat ke client"
        ],
        "why": "20 KB itu sendiri hanya butuh mikrodetik untuk dikirim. Waktunya habis di dua round trip; menghapus satu atau memperpendeknya adalah satu-satunya keuntungan besar."
      }
    ]
  }
});
