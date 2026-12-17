// Bahasa Indonesia: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: request dan response",
    "summary": "Browser Ana meminta /products ke shop.example: request line dan header keluar, status code, header, dan body kembali, dan satu balasan lambat menahan yang berikutnya.",
    "nodes": {
      "br": {
        "label": "Browser Ana",
        "sub": "shop.example"
      },
      "srv": {
        "label": "shop.example",
        "sub": "web server · :443"
      },
      "codes": {
        "label": "Status code",
        "sub": "2xx ok · 3xx cari di tempat lain · 4xx error client · 5xx error server"
      }
    },
    "edges": {
      "req": "request",
      "res": "response"
    },
    "steps": [
      {
        "title": "Request: satu baris teks dan header",
        "text": [
          "HTTP/1.1 berupa teks biasa. Browser mengirim <b>request line</b> (method, path, versi), lalu header seperti Host, lalu satu baris kosong.",
          "GET tak punya body; POST akan membawanya setelah baris kosong itu."
        ],
        "metrics": [
          {
            "label": "Method",
            "value": "GET"
          }
        ],
        "flows": [
          "GET /products"
        ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "Response: status, header, body",
        "text": [
          "Server menjawab dengan status line, header, satu baris kosong, lalu <b>body</b>: di sini 18.240 byte HTML.",
          "Content-Type menyebut apa isi body-nya; Content-Length menyebut di mana ia berakhir."
        ],
        "metrics": [
          {
            "label": "Status",
            "value": "200 OK"
          },
          {
            "label": "Body",
            "value": "18.240 B"
          }
        ],
        "flows": [
          "200 OK"
        ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Status code menceritakan semuanya",
        "text": [
          "<b>Status code</b> tiga digit adalah hal pertama yang dibaca client. 301 Moved Permanently datang dengan header Location untuk diikuti; 404 Not Found berarti path itu tak ada; 503 Service Unavailable berarti coba lagi nanti."
        ],
        "metrics": [
          {
            "label": "301",
            "value": "pindah"
          },
          {
            "label": "404",
            "value": "tak ditemukan"
          },
          {
            "label": "503",
            "value": "tak tersedia"
          }
        ],
        "flows": [
          "301",
          "404",
          "503"
        ]
      },
      {
        "title": "Keep-alive: pakai ulang koneksi",
        "text": [
          "Membuka koneksi TCP makan satu round trip, jadi HTTP/1.1 membiarkannya terbuka secara bawaan: <b>persistent connection</b>.",
          "Request berikutnya, GET /logo.png, keluar di koneksi yang sama tanpa handshake baru."
        ],
        "subs": {
          "br": "1 koneksi, dipakai ulang"
        },
        "metrics": [
          {
            "label": "Handshake dihemat",
            "value": "1 RTT tiap kali"
          }
        ],
        "flows": [
          "GET /logo.png",
          "200 OK"
        ]
      },
      {
        "title": "Satu balasan lambat menghalangi antrean",
        "text": [
          "Meski browser mengirim kedua request beruntun (<em>pipelining</em>), HTTP/1.1 harus menjawab berurutan. /products butuh 800 ms untuk disusun, jadi logo menunggu di belakangnya, padahal sudah siap.",
          "Itulah <b>head-of-line blocking</b>."
        ],
        "subs": {
          "srv": "menyusun /products…"
        },
        "metrics": [
          {
            "label": "Delay logo",
            "value": "+800 ms"
          }
        ],
        "flows": [
          "/products",
          "/logo.png",
          "products (800 ms)",
          "logo menunggu"
        ],
        "callout": "logo siap, tapi tertahan di belakang /products"
      },
      {
        "title": "Akal-akalannya: enam koneksi",
        "text": [
          "Browser mengakalinya dengan membuka sampai sekitar <b>enam koneksi</b> per host dan menyebar request di antaranya.",
          "Itu membantu, tapi tiap koneksi butuh handshake-nya sendiri dan congestion window-nya sendiri."
        ],
        "takeaway": "HTTP/1.1: satu request sekaligus per koneksi, jadi browser membuka beberapa.",
        "subs": {
          "br": "sampai 6 koneksi",
          "srv": "web server · :443"
        },
        "labels": {
          "req": "6 koneksi"
        },
        "flows": [
          "konek 1",
          "konek 2",
          "konek 3",
          "balasan"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Client meminta /old-page dan mendapat \"301 Moved Permanently\" dengan \"Location: /new-page\". Apa yang harus dilakukan?",
        "options": [
          "Menampilkan halaman error",
          "Meminta /new-page sebagai gantinya",
          "Mencoba /old-page lagi nanti",
          "Menutup koneksi"
        ],
        "why": "Kode 3xx berarti \"cari di tempat lain\"; header Location menyebut di mana. Browser mengikutinya otomatis."
      },
      {
        "q": "Dua request keluar di koneksi HTTP/1.1 yang sama. Yang pertama butuh 2 s di server, yang kedua 10 ms. Kapan response kedua bisa tiba?",
        "options": [
          "Setelah sekitar 10 ms",
          "Hanya setelah response pertama terkirim",
          "Tidak pernah; HTTP/1.1 hanya mengizinkan satu request per koneksi"
        ],
        "why": "Response di satu koneksi HTTP/1.1 kembali sesuai urutan request, jadi yang cepat menunggu di belakang yang lambat."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Menghitung round trip saat memuat halaman",
    "summary": "Memuat shop.example dari nol dengan RTT 100 ms menghabiskan 400 ms untuk DNS, TCP, TLS, dan request HTML sebelum konten apa pun tiba; CDN edge yang dekat memangkas perjalanan TCP, TLS, dan HTML dari 300 ms ke 30 ms.",
    "nodes": {
      "ana": {
        "label": "Browser Ana",
        "sub": "dingin: tanpa cache"
      },
      "dns": {
        "label": "DNS resolver",
        "sub": "shop.example?",
        "tag": "DNS"
      },
      "orig": {
        "label": "Origin server",
        "sub": "RTT 100 ms",
        "tag": "server"
      },
      "cdn": {
        "label": "CDN edge",
        "sub": "RTT 10 ms",
        "tag": "CDN"
      }
    },
    "edges": {
      "a-d": "lookup",
      "a-o": "ke origin",
      "o-a": "kembali",
      "a-c": "semuanya"
    },
    "steps": [
      {
        "title": "Memuat halaman dari nol",
        "text": [
          "Ana membuka shop.example untuk pertama kali hari ini. Tak ada yang di-cache: tak ada alamat, koneksi, maupun key.",
          "Agar hitungannya terlihat, anggap setiap <b>round trip</b> 100 ms (mainan: server-nya jauh)."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Berlalu",
            "value": "0 ms"
          }
        ]
      },
      {
        "title": "Round trip 1: DNS",
        "text": [
          "Pertama namanya: satu <b>DNS lookup</b> untuk tahu shop.example ada di 203.0.113.10.",
          "Belum ada satu byte pun dari halaman yang bergerak."
        ],
        "subs": {
          "dns": "→ 203.0.113.10"
        },
        "metrics": [
          {
            "label": "Round trip",
            "value": "1"
          },
          {
            "label": "Berlalu",
            "value": "100 ms"
          }
        ],
        "flows": [
          "A?",
          "203.0.113.10"
        ]
      },
      {
        "title": "Round trip 2: TCP handshake",
        "text": [
          "Berikutnya, <b>TCP handshake</b>: SYN keluar, SYN-ACK kembali. ACK Ana bisa ikut dengan message berikutnya, jadi biayanya satu round trip."
        ],
        "labels": {
          "a-o": "SYN",
          "o-a": "SYN-ACK"
        },
        "metrics": [
          {
            "label": "Round trip",
            "value": "2"
          },
          {
            "label": "Berlalu",
            "value": "200 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN-ACK"
        ]
      },
      {
        "title": "Round trip 3: TLS 1.3",
        "text": [
          "HTTPS butuh key. Handshake <b>TLS 1.3</b> makan satu round trip: ClientHello keluar, ServerHello dan sertifikat kembali. (TLS 1.2 butuh dua.)"
        ],
        "subs": {
          "ana": "TLS siap"
        },
        "labels": {
          "a-o": "ClientHello",
          "o-a": "ServerHello"
        },
        "metrics": [
          {
            "label": "Round trip",
            "value": "3"
          },
          {
            "label": "Berlalu",
            "value": "300 ms"
          }
        ],
        "flows": [
          "ClientHello",
          "ServerHello + cert"
        ]
      },
      {
        "title": "Round trip 4: HTML, dan masih ada lagi",
        "text": [
          "Baru sekarang GET / keluar. Byte HTML pertama tiba di 400 ms: itulah <b>time to first byte</b>.",
          "HTML lalu menyebut CSS, script, dan gambar, yang makan minimal satu round trip lagi, jadi konten muncul setelah 500 ms atau lebih."
        ],
        "labels": {
          "a-o": "GET",
          "o-a": "HTML"
        },
        "metrics": [
          {
            "label": "Byte HTML pertama",
            "value": "400 ms"
          },
          {
            "label": "Halaman bergaya",
            "value": "500+ ms"
          }
        ],
        "flows": [
          "GET /",
          "HTML",
          "CSS, JS…"
        ]
      },
      {
        "title": "Perjalanan lebih pendek: CDN edge",
        "text": [
          "<b>CDN</b> menjalankan server di dekat user. Perjalanan TCP, TLS, dan HTML Ana kini menuju edge berjarak 10 ms: 30 ms alih-alih 300, dan CSS serta gambar yang di-cache datang dari tempat yang sama.",
          "Round trip yang lebih sedikit dan lebih pendek mengalahkan pipa yang lebih gemuk."
        ],
        "takeaway": "Hitung round trip-nya dulu: DNS, TCP, TLS, HTML. Masing-masing makan satu RTT penuh.",
        "metrics": [
          {
            "label": "Origin",
            "value": "400 ms"
          },
          {
            "label": "CDN edge",
            "value": "~130 ms"
          }
        ],
        "flows": [
          "TCP",
          "TLS",
          "HTML"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Memuat HTTPS dari nol (TLS 1.3) lewat jalur RTT 60 ms, dengan DNS juga 60 ms. Kapan byte HTML pertama tiba, tanpa menghitung waktu server?",
        "options": [
          "60 ms",
          "180 ms",
          "240 ms",
          "360 ms"
        ],
        "why": "Empat round trip: DNS, TCP, TLS 1.3, dan request HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Perubahan mana yang paling memangkas waktu muat dari nol untuk user yang jauh dari origin?",
        "options": [
          "Menggandakan bandwidth server",
          "Menyajikan dari CDN edge di dekat user",
          "Mengompres HTML sebesar 10%"
        ],
        "why": "Handshake dan request makan round trip. Edge yang dekat membuat masing-masing singkat; bandwidth hampir tak berpengaruh untuk halaman kecil."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: banyak request di satu koneksi",
    "summary": "Halaman produk butuh 40 gambar kecil: HTTP/2 mengirim ke-40 request sekaligus sebagai stream di satu koneksi TCP, mengompres header yang berulang, tapi menahan semua stream saat satu packet TCP hilang.",
    "nodes": {
      "br": {
        "label": "Browser Ana",
        "sub": "butuh 40 gambar"
      },
      "srv": {
        "label": "shop.example",
        "sub": "server HTTP/2"
      },
      "hp": {
        "label": "Tabel HPACK",
        "sub": "user-agent, cookie, accept… (disimpan sekali)"
      }
    },
    "edges": {
      "req": "6 koneksi",
      "res": "gambar"
    },
    "steps": [
      {
        "title": "HTTP/1.1: 40 gambar, 7 putaran",
        "text": [
          "Halaman produk memuat 40 gambar kecil. Lewat HTTP/1.1, browser bisa punya 6 request di perjalanan, satu per koneksi, jadi butuh 7 putaran.",
          "Dengan RTT 100 ms itu sekitar 700 ms yang sebagian besar <b>menunggu</b> (mainan: gambar mungil, tanpa waktu server)."
        ],
        "metrics": [
          {
            "label": "Putaran",
            "value": "7"
          },
          {
            "label": "Waktu",
            "value": "~700 ms"
          }
        ],
        "flows": [
          "6 request",
          "6 gambar"
        ]
      },
      {
        "title": "Satu koneksi, banyak stream",
        "text": [
          "HTTP/2 memakai satu koneksi TCP dan memberi setiap request <b>stream</b>-nya sendiri, bernomor 1, 3, 5… (angka ganjil untuk client).",
          "Ke-40 request keluar sekaligus, tanpa menunggu balasan apa pun."
        ],
        "subs": {
          "br": "40 stream terbuka"
        },
        "labels": {
          "req": "1 koneksi"
        },
        "metrics": [
          {
            "label": "Koneksi",
            "value": "1"
          },
          {
            "label": "Request di jalan",
            "value": "40"
          }
        ],
        "flows": [
          "stream 1",
          "stream 3",
          "stream 5",
          "… stream 79"
        ]
      },
      {
        "title": "Frame biner, diselang-seling",
        "text": [
          "Semuanya berjalan sebagai <b>frame</b> biner: HEADERS dan DATA, masing-masing ditandai nomor stream-nya. Server menyelang-nyeling frame dari banyak gambar di koneksi yang sama.",
          "Ke-40 gambar tiba dalam sekitar satu round trip plus waktu transfer."
        ],
        "subs": {
          "br": "40 gambar dimuat"
        },
        "metrics": [
          {
            "label": "Waktu",
            "value": "~100 ms + transfer"
          }
        ],
        "flows": [
          "DATA s1",
          "DATA s7",
          "DATA s3",
          "DATA s5"
        ]
      },
      {
        "title": "HPACK: kirim header berulang sekali saja",
        "text": [
          "Setiap request mengulang header yang sama: user-agent, cookie, accept. Itu bisa 700 byte, dikali 40.",
          "<b>HPACK</b> menyimpan tabel di kedua ujung: header yang sudah pernah terlihat dikirim sebagai indeks pendek, jadi kebanyakan request menyusut jadi beberapa puluh byte."
        ],
        "metrics": [
          {
            "label": "Request pertama",
            "value": "~700 B"
          },
          {
            "label": "Berikutnya",
            "value": "~30 B"
          }
        ],
        "flows": [
          "700 B (pertama)",
          "~30 B"
        ]
      },
      {
        "title": "Satu packet hilang menahan semua stream",
        "text": [
          "Masalahnya: di bawah HTTP/2 tetap ada satu aliran byte TCP. Kalau satu packet gambar 4 (stream 7) hilang, TCP menahan setiap byte setelahnya sampai kiriman ulang tiba.",
          "Frame untuk gambar lain yang sudah tiba tertahan tak terantar: <b>head-of-line blocking</b> TCP."
        ],
        "takeaway": "HTTP/2 memperbaiki head-of-line blocking di HTTP, bukan di TCP di bawahnya.",
        "subs": {
          "br": "menunggu 1 kiriman ulang"
        },
        "metrics": [
          {
            "label": "Stream tertahan",
            "value": "semua"
          },
          {
            "label": "Tunggu ekstra",
            "value": "≥ 1 RTT"
          }
        ],
        "flows": [
          "s7 hilang",
          "s9 ditahan",
          "s11 ditahan"
        ],
        "callout": "TCP: byte setelah celah menunggu"
      }
    ],
    "quiz": [
      {
        "q": "Kenapa HTTP/2 bisa mengirim 40 request sekaligus di satu koneksi sementara HTTP/1.1 tidak?",
        "options": [
          "HTTP/2 memakai UDP",
          "Setiap request adalah stream terpisah yang frame-nya membawa stream ID, jadi balasannya bisa diselang-seling",
          "Server HTTP/2 lebih cepat"
        ],
        "why": "Stream ID membuat kedua sisi bisa mencampur frame dari banyak request di satu koneksi dan tetap memilahnya."
      },
      {
        "q": "Di link seluler yang sering loss, HTTP/2 kadang lebih buruk daripada HTTP/1.1 dengan 6 koneksi. Kenapa?",
        "options": [
          "HPACK rusak saat ada loss",
          "Satu packet hilang menahan semua stream di satu-satunya koneksi TCP; dengan 6 koneksi hanya satu yang tertahan",
          "HTTP/2 mematikan retransmission"
        ],
        "why": "TCP mengantar byte secara berurutan. Dengan semuanya di satu koneksi, satu loss menahan setiap stream."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 dan QUIC",
    "summary": "HP Ana memuat shop.example lewat QUIC: satu round trip untuk terhubung (nol saat resume), packet hilang hanya menunda stream-nya sendiri, dan koneksi bertahan saat pindah dari Wi-Fi kafe ke 4G.",
    "nodes": {
      "ph": {
        "label": "HP Ana",
        "sub": "HTTP/3"
      },
      "wifi": {
        "label": "Wi-Fi kafe",
        "sub": "HP di 192.0.2.44",
        "tag": "network"
      },
      "lte": {
        "label": "Jaringan 4G",
        "sub": "HP di 198.51.100.77",
        "tag": "network"
      },
      "srv": {
        "label": "shop.example",
        "sub": "QUIC · UDP 443"
      }
    },
    "edges": {
      "p-w": "UDP",
      "w-s": "UDP",
      "p-l": "UDP",
      "l-s": "UDP"
    },
    "steps": [
      {
        "title": "QUIC: transport yang dibangun ulang di atas UDP",
        "text": [
          "<b>QUIC</b> berjalan di UDP port 443 dan mengerjakan tugas transport sendiri: pengiriman andal, stream, dan congestion control, semuanya terenkripsi. HTTP/3 adalah HTTP di atasnya.",
          "Dibangun di atas UDP membuatnya bisa dirilis di app dan browser tanpa mengubah setiap router dan kernel."
        ],
        "metrics": [
          {
            "label": "Berjalan di",
            "value": "UDP 443"
          },
          {
            "label": "Terenkripsi",
            "value": "selalu"
          }
        ],
        "flows": [
          "QUIC",
          "QUIC"
        ]
      },
      {
        "title": "Satu handshake, bukan dua",
        "text": [
          "TCP + TLS 1.3 butuh dua round trip sebelum request: satu untuk TCP, satu untuk TLS. QUIC membawa message TLS 1.3 di dalam handshake-nya sendiri, jadi koneksi dan key cukup <b>satu round trip</b>."
        ],
        "metrics": [
          {
            "label": "TCP + TLS 1.3",
            "value": "2 RTT"
          },
          {
            "label": "QUIC",
            "value": "1 RTT"
          }
        ],
        "flows": [
          "Initial + ClientHello",
          "Initial + ClientHello",
          "ServerHello"
        ]
      },
      {
        "title": "0-RTT saat berkunjung lagi",
        "text": [
          "Ana berkunjung kemarin, jadi HP-nya menyimpan resumption ticket. Ia mengirim GET di packet pertamanya: <b>0-RTT</b>.",
          "Masalahnya: penyerang bisa me-replay data awal itu, jadi server hanya menerimanya untuk request yang aman seperti GET."
        ],
        "subs": {
          "ph": "resume · 0-RTT"
        },
        "metrics": [
          {
            "label": "Tunggu sebelum request",
            "value": "0 RTT"
          }
        ],
        "flows": [
          "hello + GET",
          "hello + GET",
          "halaman"
        ]
      },
      {
        "title": "Loss hanya menahan stream-nya sendiri",
        "text": [
          "Halaman mengambil CSS di stream 0, script di stream 4, dan gambar di stream 8. Satu packet gambar hilang.",
          "QUIC memberi nomor dan mengirim ulang per stream, jadi stream 0 dan 4 langsung terantar: setiap stream <b>independen</b>. Hanya gambar yang menunggu."
        ],
        "subs": {
          "ph": "CSS ✓ JS ✓ gambar…"
        },
        "metrics": [
          {
            "label": "Stream tertahan",
            "value": "1 dari 3"
          }
        ],
        "flows": [
          "stream 0",
          "stream 4",
          "stream 8 hilang",
          "CSS, JS ✓"
        ]
      },
      {
        "title": "Keluar dari kafe: koneksi bertahan",
        "text": [
          "Ana berjalan keluar; HP-nya pindah ke 4G dan mendapat IP address baru. Koneksi TCP, yang terikat pada alamat dan port lama, akan putus.",
          "Packet QUIC membawa <b>connection ID</b>, jadi setelah pengecekan singkat atas jalur baru, server melanjutkan di koneksi yang sama."
        ],
        "takeaway": "QUIC: setup 1-RTT, pemulihan loss per stream, koneksi yang bertahan saat pindah jaringan.",
        "subs": {
          "wifi": "di luar jangkauan",
          "ph": "koneksi yang sama"
        },
        "metrics": [
          {
            "label": "IP baru",
            "value": "198.51.100.77"
          },
          {
            "label": "Reconnect",
            "value": "tidak ada"
          }
        ],
        "flows": [
          "conn ID 7f3a",
          "conn ID 7f3a"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Di jalur RTT 100 ms, berapa lama sebelum HTTP request pertama bisa dikirim di koneksi yang benar-benar baru?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Keduanya: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP butuh satu round trip dan TLS 1.3 satu lagi. QUIC menggabungkannya jadi satu. 0-RTT hanya berlaku saat melanjutkan sesi sebelumnya."
      },
      {
        "q": "Kenapa koneksi QUIC bertahan saat pindah dari Wi-Fi ke 4G sementara koneksi TCP tidak?",
        "options": [
          "Packet QUIC membawa connection ID alih-alih bergantung pada tuple IP/port",
          "Jaringan 4G meneruskan IP lama",
          "QUIC terhubung ulang begitu cepat sehingga tak ada yang sadar"
        ],
        "why": "TCP mengenali koneksi dari alamat dan port, yang berubah. QUIC menemukan koneksi lewat ID-nya dan memvalidasi jalur baru."
      }
    ]
  }
});
