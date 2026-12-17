// Bahasa Indonesia: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Packet hilang dan retransmission",
    "summary": "Laptop Ana mengirim lima segment dan yang ketiga dibuang: penerima terus meminta 3, sebuah timer habis, dan satu kiriman ulang menambal celahnya.",
    "nodes": {
      "snd": {
        "label": "Laptop Ana",
        "sub": "meng-upload file"
      },
      "rcv": {
        "label": "Server",
        "sub": "198.51.100.20",
        "tag": "server"
      },
      "s1": {
        "label": "1"
      },
      "s2": {
        "label": "2"
      },
      "s3": {
        "label": "3"
      },
      "s4": {
        "label": "4"
      },
      "s5": {
        "label": "5"
      },
      "r1": {
        "label": "1"
      },
      "r2": {
        "label": "2"
      },
      "r3": {
        "label": "3"
      },
      "r4": {
        "label": "4"
      },
      "r5": {
        "label": "5"
      }
    },
    "edges": {
      "data": "segment",
      "ack": "ACK"
    },
    "groups": {
      "sbuf": "Pengirim: salinan disimpan sampai di-ACK",
      "rbuf": "Penerima: apa yang sudah tiba"
    },
    "steps": [
      {
        "title": "Kirim, simpan salinan, tunggu ACK",
        "text": [
          "Ana meng-upload file sebagai lima segment (ukuran mainan). TCP menyimpan salinan masing-masing sampai penerima mengonfirmasinya dengan <b>acknowledgment</b> (ACK).",
          "Dalam penomoran mainan kita, \"ACK n\" berarti \"aku sudah punya semua sebelum n; kirim n berikutnya\"."
        ],
        "metrics": [
          {
            "label": "Terkirim",
            "value": "5 segment"
          },
          {
            "label": "RTT",
            "value": "100 ms"
          }
        ],
        "flows": [
          "1–5"
        ]
      },
      {
        "title": "Segment 3 dibuang",
        "text": [
          "Router sibuk di tengah jalan membuang segment 3. Segment 1, 2, 4, dan 5 tiba.",
          "Penerima kini punya <b>celah</b>: ia tak bisa menyerahkan 4 dan 5 ke app sebelum 3, jadi ia menahannya."
        ],
        "metrics": [
          {
            "label": "Hilang",
            "value": "segment 3"
          }
        ],
        "flows": [
          "1",
          "2",
          "3 hilang",
          "4",
          "5"
        ]
      },
      {
        "title": "Penerima terus meminta 3",
        "text": [
          "Setelah 1 dan 2, penerima membalas ACK 2, lalu ACK 3. Saat 4 dan 5 tiba, ia hanya bisa mengulang ACK 3: dua <b>duplicate ACK</b>.",
          "Pengirim kini bisa membuang salinan 1 dan 2. Ia masih menyimpan 3, 4, dan 5."
        ],
        "flows": [
          "ACK 2",
          "ACK 3",
          "ACK 3 (dup)",
          "ACK 3 (dup)"
        ],
        "callout": "ACK 3, ACK 3, ACK 3… mana 3?"
      },
      {
        "title": "Timer habis",
        "text": [
          "Setiap segment yang dikirim memulai <b>retransmission timeout</b> (RTO). TCP mengaturnya dari RTT yang diukur plus margin untuk jitter-nya; di sini mainan 300 ms untuk RTT 100 ms.",
          "Tak ada ACK melewati 3 yang tiba tepat waktu, jadi timer-nya habis."
        ],
        "subs": {
          "snd": "timer untuk 3 habis"
        },
        "metrics": [
          {
            "label": "RTT terukur",
            "value": "100 ms"
          },
          {
            "label": "RTO (mainan)",
            "value": "300 ms"
          }
        ]
      },
      {
        "title": "Kirim ulang 3; satu ACK mencakup semua",
        "text": [
          "Pengirim mengirim ulang segment 3 dari salinannya. Penerima menambal celahnya, menyerahkan 1 sampai 5 ke app, dan menjawab ACK 6.",
          "Satu <b>cumulative ACK</b> itu mengonfirmasi 3, 4, dan 5 sekaligus."
        ],
        "subs": {
          "snd": "kelimanya terkonfirmasi"
        },
        "labels": {
          "data": "kirim ulang 3"
        },
        "metrics": [
          {
            "label": "Terkirim",
            "value": "5 dari 5"
          },
          {
            "label": "Kirim ulang",
            "value": "1"
          }
        ],
        "flows": [
          "3 lagi",
          "ACK 6"
        ]
      },
      {
        "title": "Lebih cepat: tiga duplikat, kirim ulang sekarang",
        "text": [
          "Dalam transfer yang lebih panjang, segment 6 dan 7 akan menyusul dan membawa dua ACK 3 lagi. Setelah <b>tiga duplicate ACK</b>, TCP langsung mengirim ulang tanpa menunggu timer: fast retransmit.",
          "Dengan hanya lima segment, duplikatnya cuma dua, jadi timer yang harus melakukannya."
        ],
        "takeaway": "Simpan salinan, tunggu ACK, kirim ulang saat timeout atau setelah 3 duplicate ACK.",
        "flows": [
          "dup ACK 3",
          "kirim ulang 3"
        ],
        "callout": "3 duplicate ACK → kirim ulang sekarang, tanpa timeout"
      }
    ],
    "quiz": [
      {
        "q": "Pengirim mengirim segment 1–10 dan segment 4 hilang. Sisanya tiba. Apa yang dikirim balik penerima setelah segment 7 tiba (mainan \"ACK n = kirim n berikutnya\")?",
        "options": [
          "ACK 8",
          "ACK 4",
          "ACK 7",
          "Tidak ada sampai 4 tiba"
        ],
        "why": "ACK bersifat kumulatif: penerima hanya bisa mengonfirmasi sampai celah pertama, jadi setiap segment setelah yang hilang memicu ACK 4 lagi."
      },
      {
        "q": "Kenapa TCP mendasarkan retransmission timeout-nya pada RTT yang diukur, bukan 1 detik tetap?",
        "options": [
          "Nilai tetap terlalu lambat di jalur pendek dan mengirim ulang terlalu cepat di jalur panjang",
          "RFC melarang angka bulat",
          "Agar penerima bisa memberi tahu pengirim berapa lama menunggu"
        ],
        "why": "Jalur berkisar dari 1 ms sampai ratusan ms. Timeout yang mengikuti RTT nyata bereaksi cepat tanpa terpicu saat ACK masih di jalan."
      }
    ]
  },
  "sliding-window": {
    "title": "Sliding window",
    "summary": "Mengirim satu segment per round trip membuat link 100 Mbit/s hampir menganggur; window berisi segment yang sedang di perjalanan memperbaikinya, dan window ÷ RTT menentukan batas kecepatannya.",
    "nodes": {
      "snd": {
        "label": "Pengirim",
        "sub": "file besar",
        "tag": "server"
      },
      "rcv": {
        "label": "Penerima",
        "sub": "laptop Ana"
      },
      "c1": {
        "label": "1"
      },
      "c2": {
        "label": "2"
      },
      "c3": {
        "label": "3"
      },
      "c4": {
        "label": "4"
      },
      "c5": {
        "label": "5"
      },
      "c6": {
        "label": "6"
      },
      "c7": {
        "label": "7"
      },
      "c8": {
        "label": "8"
      }
    },
    "edges": {
      "data": "link 100 Mbit/s",
      "ack": "ACK"
    },
    "groups": {
      "w1": "window = 4",
      "w2": "window = 4, geser 2"
    },
    "steps": [
      {
        "title": "Stop-and-wait: satu segment per round trip",
        "text": [
          "Pengirim andal yang paling sederhana mengirim satu segment (1.460 byte), lalu menunggu ACK-nya sebelum yang berikutnya. Itulah <b>stop-and-wait</b>.",
          "Dengan RTT 100 ms, ia memindahkan 1.460 byte setiap 100 ms: sekitar 0,12 Mbit/s."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Throughput",
            "value": "0,12 Mbit/s"
          }
        ],
        "flows": [
          "1",
          "ACK"
        ]
      },
      {
        "title": "Link menganggur 99,9% waktu",
        "text": [
          "Menaruh 1.460 byte di link 100 Mbit/s makan sekitar 0,12 ms. Lalu link itu <b>menganggur</b> sepanjang sisa round trip 100 ms.",
          "Bottleneck-nya bukan link. Melainkan menunggu."
        ],
        "subs": {
          "snd": "menunggu ACK…"
        },
        "metrics": [
          {
            "label": "Link sibuk",
            "value": "0,1%"
          },
          {
            "label": "Link idle",
            "value": "99,9%"
          }
        ],
        "flows": [
          "2"
        ]
      },
      {
        "title": "Window: banyak segment di perjalanan",
        "text": [
          "<b>Sliding window</b> membuat pengirim boleh punya beberapa segment yang belum di-ACK di perjalanan. Dengan window 4 (mainan), segment 1–4 berangkat beruntun.",
          "Pengirim hanya menunggu kalau keempatnya sudah keluar dan belum ada yang di-ACK."
        ],
        "subs": {
          "snd": "4 di perjalanan"
        },
        "metrics": [
          {
            "label": "Di perjalanan",
            "value": "4 segment"
          }
        ],
        "flows": [
          "1–4"
        ]
      },
      {
        "title": "Setiap ACK menggeser window",
        "text": [
          "ACK untuk 1 dan 2 kembali, jadi window <b>bergeser</b> maju dua: segment 5 dan 6 boleh langsung berangkat.",
          "Window selalu mencakup segment tertua yang belum di-ACK plus beberapa berikutnya."
        ],
        "subs": {
          "snd": "3–6 di perjalanan"
        },
        "flows": [
          "ACK 1, 2",
          "5, 6"
        ]
      },
      {
        "title": "Batas kecepatan: window ÷ RTT",
        "text": [
          "Paling banyak satu window dikirim per round trip, jadi <b>throughput ≤ window ÷ RTT</b>. Window klasik 64 KB dengan RTT 100 ms memberi 640 KB/s, sekitar 5 Mbit/s.",
          "Itulah batasnya, bahkan di link 100 Mbit/s."
        ],
        "takeaway": "Throughput ≤ window ÷ RTT, berapa pun kecepatan link-nya.",
        "subs": {
          "snd": "window 64 KB"
        },
        "metrics": [
          {
            "label": "Window",
            "value": "64 KB"
          },
          {
            "label": "Throughput",
            "value": "~5 Mbit/s"
          }
        ],
        "flows": [
          "64 KB",
          "ACK"
        ]
      },
      {
        "title": "Mengisi link butuh window lebih besar",
        "text": [
          "Untuk mengisi 100 Mbit/s dengan RTT 100 ms, 1,25 MB harus ada di perjalanan. Field window TCP hanya 16 bit (maks 64 KB), jadi opsi <b>window scale</b> mengalikannya, sampai sekitar 1 GB.",
          "Sistem modern menyalakannya secara bawaan."
        ],
        "takeaway": "Window ≥ kecepatan link × RTT, atau link-nya menunggu.",
        "subs": {
          "snd": "window 1,25 MB"
        },
        "metrics": [
          {
            "label": "Window",
            "value": "1,25 MB"
          },
          {
            "label": "Throughput",
            "value": "100 Mbit/s"
          }
        ],
        "flows": [
          "1,25 MB",
          "ACK"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah transfer memakai window 32 KB di jalur dengan RTT 200 ms. Kira-kira berapa kecepatan maksimalnya?",
        "options": [
          "160 KB/s (sekitar 1,3 Mbit/s)",
          "32 KB/s",
          "6,4 MB/s",
          "Sebesar kecepatan link-nya"
        ],
        "why": "Satu window per round trip: 32 KB ÷ 0,2 s = 160 KB/s, secepat apa pun link-nya."
      },
      {
        "q": "Apa yang membuat stop-and-wait lambat di jalur panjang?",
        "options": [
          "Segment-nya terlalu besar",
          "Pengirim menganggur satu RTT penuh setelah setiap segment",
          "ACK lebih besar daripada data"
        ],
        "why": "Mengirim hanya makan sepersekian milidetik; sisa tiap round trip habis untuk menunggu. Window mengisi waktu tunggu itu dengan lebih banyak segment."
      }
    ]
  },
  "flow-control": {
    "title": "Flow control: jangan banjiri penerima",
    "summary": "Server cepat mengirim download besar ke app HP yang lambat: HP mengiklankan berapa buffer yang masih kosong, dan saat nol server berhenti lalu mengirim probe.",
    "nodes": {
      "srv": {
        "label": "Server",
        "sub": "bisa kirim 50 MB/s",
        "tag": "server"
      },
      "buf": {
        "label": "Receive buffer",
        "sub": "0 dari 64 KB terpakai",
        "tag": "TCP"
      },
      "app": {
        "label": "App podcast",
        "sub": "membaca lambat"
      },
      "probe": {
        "label": "Window probe",
        "sub": "1 byte: \"masih nol?\""
      }
    },
    "edges": {
      "data": "data",
      "ack": "ACK",
      "read": "app membaca"
    },
    "groups": {
      "ph": "HP Ana"
    },
    "steps": [
      {
        "title": "Pengirim cepat, pembaca lambat",
        "text": [
          "Server mengirim podcast 200 MB ke HP Ana. Data yang tiba menunggu di <b>receive buffer</b> HP sampai app membacanya.",
          "App-nya sibuk dan hanya membaca 16 KB sekali baca. Buffer-nya muat 64 KB."
        ],
        "metrics": [
          {
            "label": "Buffer",
            "value": "64 KB"
          },
          {
            "label": "Kosong",
            "value": "64 KB"
          }
        ],
        "flows": [
          "data",
          "16 KB"
        ]
      },
      {
        "title": "Setiap ACK menyebut sisa ruang",
        "text": [
          "Setiap ACK membawa <b>receive window</b> (rwnd): ruang kosong di buffer. Pengirim tak pernah punya data belum di-ACK di perjalanan lebih dari itu.",
          "Data menumpuk: 40 KB terpakai, jadi rwnd = 24 KB."
        ],
        "subs": {
          "buf": "40 dari 64 KB terpakai"
        },
        "labels": {
          "ack": "ACK, rwnd"
        },
        "metrics": [
          {
            "label": "Kosong",
            "value": "24 KB"
          }
        ],
        "flows": [
          "data",
          "rwnd 24 KB"
        ]
      },
      {
        "title": "Buffer penuh: rwnd = 0",
        "text": [
          "Buffer-nya penuh. HP membalas ACK dengan rwnd = 0, sebuah <b>zero window</b>: \"berhenti, aku tak punya ruang\".",
          "Server berhenti sejenak. Tak ada yang hilang; byte-nya hanya menunggu di pengirim."
        ],
        "subs": {
          "buf": "64 dari 64 KB terpakai",
          "srv": "berhenti"
        },
        "metrics": [
          {
            "label": "Kosong",
            "value": "0 KB"
          },
          {
            "label": "Pengiriman",
            "value": "berhenti"
          }
        ],
        "flows": [
          "rwnd 0"
        ]
      },
      {
        "title": "App membaca; window terbuka lagi",
        "text": [
          "App membaca 16 KB. HP mengirim <b>window update</b>: rwnd = 16 KB.",
          "Server mengirim tepat 16 KB lagi, tak lebih cepat daripada app mengosongkan buffer."
        ],
        "subs": {
          "buf": "48 → 64 dari 64 KB",
          "srv": "kirim 16 KB"
        },
        "metrics": [
          {
            "label": "Kosong",
            "value": "16 KB → 0"
          }
        ],
        "flows": [
          "16 KB",
          "rwnd 16 KB",
          "16 KB"
        ]
      },
      {
        "title": "Kalau update-nya hilang: probe",
        "text": [
          "Kalau window update itu hilang, kedua sisi bisa menunggu selamanya. Jadi selama rwnd 0, pengirim menjalankan timer dan mengirim <b>window probe</b> mungil; balasannya membawa rwnd terkini.",
          "Probe diulang dengan jeda yang makin panjang sampai window terbuka."
        ],
        "takeaway": "Flow control: penerima mengatur laju dengan mengiklankan buffer kosongnya.",
        "subs": {
          "buf": "32 dari 64 KB terpakai",
          "srv": "mengirim probe"
        },
        "flows": [
          "probe",
          "rwnd 32 KB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Penerima mengiklankan rwnd = 8 KB. Pengirim punya antrean 1 MB dan link cepat. Berapa banyak data baru yang boleh ada di perjalanan?",
        "options": [
          "1 MB",
          "8 KB",
          "64 KB",
          "Tidak ada sampai rwnd 0"
        ],
        "why": "Pengirim membatasi data yang belum di-ACK sesuai window yang diiklankan penerima, berapa pun antreannya."
      },
      {
        "q": "Kenapa pengirim terus mengirim probe saat rwnd 0?",
        "options": [
          "Untuk mengukur RTT",
          "Karena update yang membuka window bisa hilang, dan tak ada hal lain yang memicu balasan",
          "Agar receive buffer tetap hangat"
        ],
        "why": "Window update adalah ACK biasa tanpa data, jadi tak ada yang mengirimnya ulang kalau hilang. Probe membuat penerima mengulang window terkininya."
      }
    ]
  }
});
