// Bahasa Indonesia: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping dan traceroute",
    "summary": "Dari Lima, Ana mengecek dengan ping bahwa server di Virginia menjawab, lalu memetakan 9 hop di antaranya dengan traceroute, dan belajar bahwa * * * bukan berarti mati.",
    "nodes": {
      "ana": {
        "label": "Laptop Ana",
        "sub": "Lima"
      },
      "h1": {
        "label": "Router rumah",
        "sub": "hop 1"
      },
      "isp": {
        "label": "ISP, Lima",
        "sub": "hop 2–4"
      },
      "mia": {
        "label": "Miami",
        "sub": "hop 5–7"
      },
      "srv": {
        "label": "shop.example",
        "sub": "hop 9 · Virginia"
      }
    },
    "edges": {
      "e3": "kabel bawah laut"
    },
    "steps": [
      {
        "title": "ping: kamu ada, dan seberapa jauh?",
        "text": [
          "<code>ping shop.example</code> mengirim ICMP <b>Echo Request</b>; server membalas dengan Echo Reply. Waktu di antaranya adalah round-trip time.",
          "Empat balasan, masing-masing 118 ms, tak ada yang hilang: server bisa dijangkau. ping tak memberi tahu apa pun soal jalur di antaranya."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "118 ms"
          },
          {
            "label": "Loss",
            "value": "0%"
          }
        ],
        "flows": [
          "echo",
          "echo",
          "echo",
          "echo",
          "reply",
          "reply",
          "reply",
          "reply"
        ]
      },
      {
        "title": "TTL 1: router pertama membuka kedoknya",
        "text": [
          "Setiap packet membawa <b>TTL</b> (time to live). Setiap router menurunkannya satu dan membuang packet saat mencapai nol, sambil mengirim balik ICMP Time Exceeded.",
          "traceroute mengirim probe pertamanya dengan TTL 1. Router rumah membuangnya dan membalas, sehingga ketahuan: hop 1, 1 ms."
        ],
        "subs": {
          "h1": "hop 1 · 1 ms"
        },
        "flows": [
          "TTL 1",
          "Time Exceeded"
        ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: satu hop lebih jauh tiap kali",
        "text": [
          "Probe berikutnya keluar dengan TTL 2, lalu 3, dan seterusnya. Masing-masing mati satu router lebih jauh, dan router itu melapor balik.",
          "TTL 5 mencapai Miami. Waktunya melonjak dari 8 ms ke 85 ms: itulah <b>kabel bawah laut</b> dari Peru, ribuan kilometer fiber."
        ],
        "subs": {
          "isp": "hop 2–4 · 8 ms",
          "mia": "hop 5–7 · 85 ms"
        },
        "metrics": [
          {
            "label": "Lima",
            "value": "8 ms"
          },
          {
            "label": "Miami",
            "value": "85 ms"
          }
        ],
        "flows": [
          "TTL 5",
          "TTL 4",
          "TTL 1",
          "Time Exceeded"
        ]
      },
      {
        "title": "* * * berarti \"tak ada jawaban\", bukan \"mati\"",
        "text": [
          "Hop 7 menunjukkan <code>* * *</code>: tak satu pun dari tiga probe-nya dibalas. Banyak router membatasi laju atau mengabaikan pesan ICMP ini untuk melindungi diri.",
          "Hop 8 dan 9 menjawab, jadi jelas traffic lewat hop 7. <b>Hop yang diam</b> hanya jadi masalah kalau semua hop setelahnya juga diam."
        ],
        "flows": [
          "TTL 7",
          "TTL 8 → 9"
        ],
        "callout": "hop 7: * * *  ·  hop 8: 112 ms"
      },
      {
        "title": "Seluruh jalur, hop demi hop",
        "text": [
          "Probe dengan TTL 9 sampai ke server itu sendiri, yang menjawab. traceroute berhenti: 9 hop, 118 ms.",
          "Sekarang kamu tahu ke mana waktunya habis: 8 ms di dalam Peru, sekitar 54 ms di kabel, sisanya melintasi AS. Baca <b>traceroute</b> untuk mencari lonjakan yang tetap tinggi, bukan satu hop yang lambat."
        ],
        "takeaway": "ping: apakah hidup dan seberapa jauh? traceroute: router mana saja di antaranya, dan ke mana waktunya habis.",
        "subs": {
          "srv": "hop 9 · 118 ms"
        },
        "metrics": [
          {
            "label": "Hop",
            "value": "9"
          },
          {
            "label": "Lonjakan terbesar",
            "value": "+54 ms (kabel)"
          }
        ],
        "flows": [
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "reply"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah traceroute menunjukkan hop 4 sebagai * * *, dan hop 5 sampai 12 menjawab normal dengan waktu stabil. Apa kesimpulanmu?",
        "options": [
          "Hop 4 mati",
          "Jalurnya baik; hop 4 hanya tak membalas probe ini",
          "Packet hilang di hop 4",
          "Tujuannya tak terjangkau"
        ],
        "why": "Hop berikutnya hanya bisa menjawab kalau packet lewat hop 4. Hop 4 meneruskan traffic tapi tak mengirim balasan ICMP yang didengarkan traceroute."
      },
      {
        "q": "Bagaimana traceroute membuat setiap router di jalur memperkenalkan diri?",
        "options": [
          "Ia menanyakan nama setiap router lewat DNS",
          "Ia mengirim probe dengan TTL 1, 2, 3… sehingga setiap router bergiliran membuang satu dan membalas dengan Time Exceeded",
          "Ia membaca rute dari balasan server",
          "Ia mem-ping setiap router di internet"
        ],
        "why": "Router yang membuang packet yang TTL-nya habis mengirim balik ICMP Time Exceeded, yang mengungkap alamatnya dan round-trip time ke sana."
      }
    ]
  },
  "packet-capture": {
    "title": "Membaca packet capture",
    "summary": "Panggilan API yang seharusnya 0,2 s malah 1,6 s; capture baris demi baris menunjukkan handshake yang sehat, server yang cepat, dan tiga retransmission di link yang sering loss.",
    "nodes": {
      "app": {
        "label": "App Ana",
        "sub": "198.51.100.7"
      },
      "net": {
        "label": "Jalur jaringan",
        "sub": "round trip 35 ms"
      },
      "api": {
        "label": "api.shop.example",
        "sub": "203.0.113.20:443"
      },
      "cap": {
        "label": "tcpdump di router · port 443",
        "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Baris 1–3: handshake",
        "text": [
          "Ana merekam panggilannya yang lambat dengan tcpdump di router rumahnya, di sisi kabel dari Wi-Fi. Setiap baris adalah satu packet: timestamp, arah, dan isinya.",
          "SYN keluar, SYN-ACK kembali 35 ms kemudian, ACK keluar. Jeda itu adalah <b>round-trip time</b>: jalurnya berfungsi dan tidak lambat."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN",
          "SYN-ACK",
          "SYN-ACK"
        ]
      },
      {
        "title": "Baris 4–6: TLS, lalu data tersegel",
        "text": [
          "Berikutnya ClientHello dan ServerHello: TLS handshake, satu round trip lagi.",
          "Setelah itu, GET berjalan sebagai <b>Application Data</b>. Capture menunjukkan ukuran dan waktunya, tak pernah path atau header-nya, kecuali kamu memberi Wireshark session key-nya."
        ],
        "subs": {
          "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B"
        },
        "flows": [
          "ClientHello",
          "ClientHello",
          "ServerHello",
          "ServerHello"
        ]
      },
      {
        "title": "Baris 7: server menerima request",
        "text": [
          "Pada 0,145 s, <b>ACK</b> server untuk GET itu tiba. Itu bukti request-nya sampai ke server; jaringan tidak menghilangkannya.",
          "Server mulai mengirim jawabannya pada 0,180 s. Ia hanya butuh sekitar 50 ms untuk mengerjakannya."
        ],
        "subs": {
          "cap": "0.145 ← ACK · 0.180 ← App Data 1.380 B (response)"
        },
        "metrics": [
          {
            "label": "Waktu server",
            "value": "~50 ms"
          }
        ],
        "flows": [
          "GET (tersegel)",
          "GET (tersegel)",
          "ACK",
          "ACK"
        ]
      },
      {
        "title": "Baris 8–10: packet yang sama, tiga kali lagi",
        "text": [
          "Response-nya tak pernah sampai ke Ana: Wi-Fi membuangnya. Tanpa ACK, server menunggu lalu mengirimnya lagi, dan lagi. Wireshark menandai masing-masing sebagai <b>[TCP Retransmission]</b>.",
          "Waktu tunggunya berlipat dua, 200, 400, 800 ms: timer retransmission TCP sedang mundur. Salinan keempat akhirnya tiba pada 1,58 s."
        ],
        "subs": {
          "net": "Wi-Fi membuang packet",
          "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]"
        },
        "metrics": [
          {
            "label": "Retransmission",
            "value": "3"
          },
          {
            "label": "Waktu hilang",
            "value": "1,4 s"
          }
        ],
        "flows": [
          "data (hilang)",
          "retransmit",
          "retransmit",
          "akhirnya"
        ]
      },
      {
        "title": "Putusan: link-nya, bukan server-nya",
        "text": [
          "Dibaca bersama, baris-baris itu bercerita: handshake cepat, server cepat, response hilang tiga kali di jalan pulang.",
          "Yang perlu diperbaiki adalah Wi-Fi, bukan kodenya. <b>Packet capture</b> membuatmu bisa membuktikan layer mana yang bersalah alih-alih menebak."
        ],
        "takeaway": "Di capture, cari jedanya: RTT di handshake, waktu server setelah request, retransmission di antaranya.",
        "subs": {
          "cap": "total 1,6 s = 0,2 s kerja + 1,4 s timeout retransmission"
        },
        "metrics": [
          {
            "label": "Diharapkan",
            "value": "0,2 s"
          },
          {
            "label": "Terukur",
            "value": "1,6 s"
          }
        ],
        "flows": [
          "response",
          "response"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Di sebuah capture, server meng-ACK request 30 ms setelah dikirim, tapi byte response pertama tiba 4 s kemudian tanpa retransmission. Di mana masalahnya?",
        "options": [
          "Packet loss di jaringan",
          "Server atau yang dipanggilnya (database, service lain)",
          "TLS handshake",
          "DNS"
        ],
        "why": "ACK yang cepat menunjukkan request-nya tiba; keheningan panjang tanpa retransmission berarti server sedang sibuk bekerja, bukan packet yang hilang."
      },
      {
        "q": "Kenapa kamu tak bisa melihat URL sebuah HTTPS request di packet capture biasa?",
        "options": [
          "tcpdump membuang header HTTP",
          "URL berjalan di dalam TLS sebagai Application Data terenkripsi",
          "URL dikirim lewat UDP",
          "URL hanya ada di query DNS"
        ],
        "why": "Setelah TLS handshake, semuanya, termasuk method, path, dan header, terenkripsi. Kamu hanya melihat ukuran dan waktu, kecuali kamu memuat session key-nya."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Wawancara: \"situsnya lambat\", temukan layer-nya",
    "summary": "Ditanya kenapa shop.example lambat, kamu memecah satu request menjadi DNS, connect, TLS, tunggu server, dan download dengan curl, dan angkanya menunjuk ke backend, bukan jaringan.",
    "nodes": {
      "curl": {
        "label": "Laptopmu",
        "sub": "curl -w timings"
      },
      "dns": {
        "label": "DNS lookup",
        "sub": "nama → alamat"
      },
      "tcp": {
        "label": "TCP connect",
        "sub": "satu round trip"
      },
      "tls": {
        "label": "TLS handshake",
        "sub": "key dan sertifikat"
      },
      "ttfb": {
        "label": "Tunggu byte ke-1",
        "sub": "server bekerja"
      },
      "dl": {
        "label": "Download",
        "sub": "body tiba"
      },
      "app": {
        "label": "App server",
        "sub": "log request"
      },
      "db": {
        "label": "Database",
        "sub": "tabel orders"
      }
    },
    "edges": {
      "w-a": "lihat ke dalam",
      "a-db": "query"
    },
    "steps": [
      {
        "title": "\"Situsnya lambat.\" Ukur sebelum menebak",
        "text": [
          "Pewawancara bilang shop.example terasa lambat. Jangan menebak. Satu request melewati layer secara berurutan: nama, koneksi, enkripsi, server, transfer.",
          "Ukur waktu masing-masing. <code>curl -w</code> mencetak momen setiap fase selesai; ini waktu <b>kumulatif</b>, jadi kurangkan untuk mendapat bagian tiap layer."
        ],
        "metrics": [
          {
            "label": "Total",
            "value": "2,6 s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "Lookup nama makan 2 ms: jawabannya datang dari cache terdekat. DNS bukan masalahnya.",
          "Kalau 1–2 s, kamu akan memeriksa <b>resolver</b>: timeout, upstream yang lambat, cache yang tak ada."
        ],
        "subs": {
          "dns": "2 ms · dari cache"
        },
        "flows": [
          "2 ms"
        ]
      },
      {
        "title": "Connect 35 ms, TLS 73 ms: jaringannya baik",
        "text": [
          "Connect selesai di 37 ms, jadi TCP handshake makan 35 ms: itu satu <b>round trip</b> ke server. TLS selesai di 110 ms: dua round trip lagi, karena server ini masih menjalankan TLS 1.2 (TLS 1.3 butuh satu).",
          "Keduanya cocok dengan jalur 35 ms yang sehat. Tanpa loss, tanpa jalan memutar: jaringan bukan masalahnya."
        ],
        "subs": {
          "tcp": "35 ms = 1 RTT",
          "tls": "73 ms ≈ 2 RTT"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "35 ms",
          "73 ms"
        ]
      },
      {
        "title": "Byte pertama di 2,51 s: server menahannya",
        "text": [
          "Request keluar pada 0,110 s; byte pertama jawabannya kembali pada 2,510 s. Itu 2,4 s <b>time to first byte</b>, dikurangi satu round trip untuk perjalanannya sendiri.",
          "Selama sekitar 2,36 s tak ada apa pun di kabel. Server, atau sesuatu yang ia tunggu, sedang sibuk."
        ],
        "subs": {
          "ttfb": "2,4 s"
        },
        "metrics": [
          {
            "label": "Time to first byte",
            "value": "2,4 s"
          }
        ],
        "flows": [
          "2,4 s"
        ]
      },
      {
        "title": "Download 90 ms: transfernya baik",
        "text": [
          "Halaman 120 KB lalu tiba dalam 90 ms. Bandwidth bukan bottleneck-nya, dan CDN tak akan banyak membantu: CDN menghemat round trip, bukan 2,4 s kerja server.",
          "Rekap: 0,2 s <b>jaringan</b>, 2,4 s server. Kamu sudah menemukan layer-nya."
        ],
        "subs": {
          "dl": "90 ms · 120 KB"
        },
        "metrics": [
          {
            "label": "Jaringan",
            "value": "0,2 s"
          },
          {
            "label": "Server",
            "value": "2,4 s"
          }
        ],
        "flows": [
          "90 ms"
        ]
      },
      {
        "title": "Sekarang gali backend-nya",
        "text": [
          "Langkah berikutnya ada di dalam app: log dan trace-nya untuk request ini. Isinya menunjukkan 2,3 s habis di satu query database yang memindai setiap baris tabel orders.",
          "Sebuah index memperbaikinya. Jawabanmu di wawancara: ukur setiap layer, temukan <b>layer yang lambat</b>, lalu gali lebih dalam hanya di situ."
        ],
        "takeaway": "Situs lambat? Pecah request-nya: DNS, connect, TLS, byte pertama, download. Jeda terbesar menunjuk layer-nya.",
        "subs": {
          "db": "full scan: 2,3 s"
        },
        "flows": [
          "trace",
          "query 2,3 s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "curl melaporkan: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (detik). Di mana sebagian besar waktunya?",
        "options": [
          "Server",
          "Resolusi DNS",
          "TLS handshake",
          "Download"
        ],
        "why": "Waktunya kumulatif: DNS selesai di 0,9 s, dan setiap fase sesudahnya menambah kurang dari 0,1 s. Periksa resolver-nya."
      },
      {
        "q": "Fase TCP connect makan 1,03 s ke server yang ping-nya 30 ms. Apa yang kamu curigai?",
        "options": [
          "Database",
          "Jalur jaringan: loss atau retransmission saat handshake",
          "Cache browser",
          "DNS"
        ],
        "why": "Handshake seharusnya makan satu round trip. Tambahan satu detik cocok dengan SYN yang hilang lalu dikirim ulang setelah initial timeout TCP 1 s: masalah jaringan."
      }
    ]
  }
});
