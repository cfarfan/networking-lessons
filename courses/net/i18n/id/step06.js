// Bahasa Indonesia: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Port dan socket",
    "summary": "Laptop Ana menjalankan browser, game, dan aplikasi mail sekaligus: IP address mengantar packet ke laptop, nomor port mengantar masing-masing ke program yang tepat.",
    "nodes": {
      "web": {
        "label": "Browser",
        "sub": "shop.example"
      },
      "game": {
        "label": "Game",
        "sub": "match live"
      },
      "mail": {
        "label": "App mail",
        "sub": "cek inbox"
      },
      "os": {
        "label": "Network stack OS",
        "sub": "satu IP address",
        "tag": "kernel"
      },
      "shop": {
        "label": "Web server",
        "sub": "203.0.113.10",
        "tag": "server"
      },
      "gsrv": {
        "label": "Server game",
        "sub": "198.51.100.7",
        "tag": "server"
      },
      "msrv": {
        "label": "Server mail",
        "sub": "203.0.113.25",
        "tag": "server"
      }
    },
    "edges": {
      "o-s": "TCP",
      "o-g": "UDP",
      "o-m": "TCP"
    },
    "groups": {
      "lap": "Laptop Ana · 192.0.2.10"
    },
    "steps": [
      {
        "title": "Tiga program, satu alamat",
        "text": [
          "Laptop Ana punya satu IP address, 192.0.2.10. Saat ini browser, game, dan aplikasi mail semuanya bicara ke internet bersamaan.",
          "IP mengantar setiap packet ke laptop. Tapi <b>program</b> mana yang harus menerima masing-masing?"
        ],
        "metrics": [
          {
            "label": "IP address",
            "value": "1"
          },
          {
            "label": "Program online",
            "value": "3"
          }
        ],
        "flows": [
          "packet",
          "packet",
          "packet"
        ]
      },
      {
        "title": "Server menunggu di well-known port",
        "text": [
          "<b>Port</b> adalah angka 16 bit (0–65535) yang menamai satu program di sebuah mesin. Server mendengarkan di nomor yang sudah disepakati.",
          "HTTPS memakai 443 dan mail IMAP aman memakai 993. Server game ini memilih 27015 begitu saja."
        ],
        "subs": {
          "shop": "203.0.113.10 :443",
          "gsrv": "198.51.100.7 :27015",
          "msrv": "203.0.113.25 :993"
        },
        "labels": {
          "o-s": "TCP :443",
          "o-g": "UDP :27015",
          "o-m": "TCP :993"
        },
        "metrics": [
          {
            "label": "Ukuran port",
            "value": "16 bit"
          },
          {
            "label": "HTTPS",
            "value": ":443"
          }
        ]
      },
      {
        "title": "Setiap app dapat port sementara",
        "text": [
          "Saat sebuah app membuka koneksi, OS memberinya <b>ephemeral port</b> yang kosong dari rentang tinggi (49152–65535 menurut aturan IANA).",
          "Browser dapat 51000, game 51001, aplikasi mail 51002. Setiap packet yang dikirim Ana membawa angka itu sebagai source port-nya."
        ],
        "subs": {
          "web": "port 51000",
          "game": "port 51001",
          "mail": "port 51002"
        },
        "flows": [
          ":51000",
          ":51001",
          ":51002"
        ]
      },
      {
        "title": "Port memilih programnya",
        "text": [
          "Balasan dari server mail tiba dengan alamat 192.0.2.10, port 51002. OS membaca port-nya dan menyerahkan data hanya ke aplikasi mail.",
          "Memilah packet masuk ke program berdasarkan port disebut <b>demultiplexing</b>."
        ],
        "takeaway": "IP menemukan mesinnya; port menemukan programnya.",
        "flows": [
          "ke :51002",
          "mail baru"
        ],
        "callout": "dst port 51002 → App mail"
      },
      {
        "title": "Socket dan 5-tuple-nya",
        "text": [
          "Ujung percakapan di sisi program adalah <b>socket</b>. OS membedakan socket dengan lima nilai: source IP, source port, destination IP, destination port, dan protokol.",
          "Buka tab browser kedua ke toko yang sama dan hanya source port-nya yang beda (51003), dan itu sudah cukup."
        ],
        "takeaway": "Ubah salah satu dari lima nilai itu dan jadilah koneksi yang berbeda.",
        "subs": {
          "web": "port 51000, 51003"
        },
        "metrics": [
          {
            "label": "Nilai per koneksi",
            "value": "5"
          }
        ],
        "flows": [
          "tab 1",
          "tab 2",
          ":51000",
          ":51003"
        ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Laptop Ben menjalankan dua video call ke server yang sama, keduanya lewat UDP ke port 3478. Bagaimana OS-nya membedakan kedua call itu?",
        "options": [
          "Dari destination port",
          "Dari source port yang diberikan ke tiap call",
          "Dari IP address server",
          "Tidak bisa: hanya satu call per server yang jalan"
        ],
        "why": "Destination IP, destination port, dan protokolnya sama, jadi source port-lah yang membuat kedua 5-tuple berbeda."
      },
      {
        "q": "Sebuah packet sampai di 192.0.2.10 dengan destination port 993. Apa yang menentukan program mana yang membacanya?",
        "options": [
          "Router sebelum laptop",
          "IP address-nya",
          "OS, yang mencari socket yang terikat ke port 993 (dan sisa 5-tuple-nya)"
        ],
        "why": "Router hanya memakai IP address. Begitu packet ada di mesin, OS mencocokkan port (dan nilai tuple lainnya) dengan socket."
      }
    ]
  },
  "udp": {
    "title": "UDP: kirim dan berharap",
    "summary": "Panggilan suara dan game Ana dikirim lewat UDP: tanpa handshake, tanpa kirim ulang, tanpa urutan, dan packet yang hilang dilewati saja karena packet yang telat pun tak ada gunanya.",
    "nodes": {
      "ana": {
        "label": "HP Ana",
        "sub": "panggilan suara"
      },
      "net": {
        "label": "Internet",
        "sub": "best effort"
      },
      "ben": {
        "label": "HP Ben",
        "sub": "memutar audio"
      },
      "hdr": {
        "label": "UDP header · 8 byte",
        "sub": "src port · dst port · length · checksum"
      },
      "game": {
        "label": "Server game",
        "sub": "30 update / s",
        "tag": "server"
      }
    },
    "edges": {
      "a-n": "UDP",
      "n-b": "UDP",
      "g-a": "posisi"
    },
    "steps": [
      {
        "title": "Tanpa handshake: langsung kirim",
        "text": [
          "Ana menelepon Ben. HP-nya mengubah setiap 20 ms suara menjadi satu <b>datagram</b> dan langsung mengirimnya lewat UDP.",
          "Tak ada setup dan tak ada koneksi: packet pertama sudah membawa suara."
        ],
        "metrics": [
          {
            "label": "Packet",
            "value": "50 / s"
          },
          {
            "label": "Waktu setup",
            "value": "0 ms"
          }
        ],
        "flows": [
          "#1",
          "#1"
        ]
      },
      {
        "title": "Header yang mungil",
        "text": [
          "<b>UDP header</b> hanya 8 byte: source port, destination port, length, dan checksum, masing-masing 2 byte.",
          "Header TCP minimal 20 byte. UDP menambahkan port dan checksum ke IP, dan tidak ada yang lain."
        ],
        "metrics": [
          {
            "label": "UDP header",
            "value": "8 byte"
          },
          {
            "label": "TCP header",
            "value": "≥ 20 byte"
          }
        ],
        "flows": [
          "8 B + suara"
        ]
      },
      {
        "title": "2% packet tak pernah sampai",
        "text": [
          "Jaringan bersifat <b>best effort</b>: packet bisa dibuang. Di panggilan ini 2% hilang, satu dari lima puluh packet.",
          "UDP tak menyadarinya dan tak mengirim ulang. App Ben menyembunyikan setiap celah 20 ms dengan menghaluskannya."
        ],
        "subs": {
          "ben": "celah: 20 ms dilewati"
        },
        "metrics": [
          {
            "label": "Loss",
            "value": "2%"
          },
          {
            "label": "Kirim ulang",
            "value": "0"
          }
        ],
        "flows": [
          "#7",
          "#8 hilang",
          "#7"
        ]
      },
      {
        "title": "Telat berarti tak berguna",
        "text": [
          "Kenapa tidak dikirim ulang? HP Ben memutar suara dengan buffer hanya sekitar 60 ms. Kirim ulang butuh satu round trip plus timeout, jadi akan tiba setelah momennya lewat.",
          "Untuk audio live, packet yang tiba <b>terlalu telat</b> sama buruknya dengan yang hilang."
        ],
        "takeaway": "Saat data lama tak ada nilainya, kirim ulang hanya menambah delay.",
        "flows": [
          "#8 lagi?"
        ],
        "callout": "#8 harusnya 100 ms lalu: buang"
      },
      {
        "title": "Tanpa urutan juga: app yang memutuskan",
        "text": [
          "UDP menyerahkan datagram ke app sesuai urutan kedatangannya. Server game mengirim 30 update posisi per detik; kalau update 41 hilang, update 42 menggantikannya 33 ms kemudian.",
          "App yang peduli menambahkan <b>sequence number</b> sendiri dan mengabaikan apa pun yang lebih lama dari yang sudah ia punya."
        ],
        "subs": {
          "ana": "panggilan suara + game"
        },
        "metrics": [
          {
            "label": "Update tiap",
            "value": "33 ms"
          }
        ],
        "flows": [
          "pos 41",
          "pos 42"
        ]
      },
      {
        "title": "Di mana UDP unggul",
        "text": [
          "UDP cocok untuk pertanyaan singkat dan data live: query <b>DNS</b> adalah satu datagram keluar dan satu kembali, dan app tinggal bertanya lagi kalau timeout. Suara, video call, dan game memakainya karena yang segar lebih baik daripada yang lengkap."
        ],
        "takeaway": "UDP: port dan checksum. Urutan, kirim ulang, dan pengaturan laju diserahkan ke app.",
        "flows": [
          "suara",
          "suara",
          "pos 43"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Siaran olahraga live lewat UDP kehilangan frame 900. Penonton kini sedang menonton frame 960. Apa yang harus dilakukan player?",
        "options": [
          "Meminta server mengirim ulang frame 900",
          "Berhenti sampai frame 900 tiba",
          "Melewatinya dan terus memutar frame terbaru",
          "Beralih ke UDP header yang lebih besar"
        ],
        "why": "Frame 900 sudah lewat. Untuk data live, melewati celah lebih murah daripada menunggu kiriman ulang."
      },
      {
        "q": "Seberapa besar UDP header?",
        "options": [
          "8 byte",
          "20 byte",
          "40 byte"
        ],
        "why": "Empat field 2 byte: source port, destination port, length, checksum. TCP butuh minimal 20 byte."
      }
    ]
  },
  "tcp-handshake": {
    "title": "Three-way handshake TCP",
    "summary": "Laptop Ana di Lima membuka koneksi TCP ke server di Virginia, berjarak 120 ms: tiga segment, satu round trip, sebelum satu byte data pun.",
    "nodes": {
      "ana": {
        "label": "Laptop Ana",
        "sub": "Lima"
      },
      "srv": {
        "label": "shop.example",
        "sub": "Virginia · :443"
      },
      "tl": {
        "label": "Timeline",
        "sub": "t = 0 ms"
      }
    },
    "edges": {
      "a-s": "ke server",
      "s-a": "ke Ana"
    },
    "steps": [
      {
        "title": "Lima ke Virginia: round trip 120 ms",
        "text": [
          "Ana ingin halaman dari server di Virginia. Packet butuh sekitar 60 ms sekali jalan, jadi satu <b>round trip time</b> (RTT) adalah 120 ms.",
          "TCP tak akan mengirim data sampai kedua sisi sepakat bahwa koneksi sudah ada."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "120 ms"
          },
          {
            "label": "Sekali jalan",
            "value": "60 ms"
          }
        ]
      },
      {
        "title": "SYN: \"ayo bicara, aku mulai di 8152\"",
        "text": [
          "Laptop Ana mengirim segment <b>SYN</b>. Isinya initial sequence number Ana, nilai acak 32 bit; di sini contoh mainan 8152.",
          "Angka awal yang acak mencegah segment nyasar dari koneksi lama, atau penyerang buta, bisa masuk."
        ],
        "subs": {
          "tl": "t = 60 ms: SYN tiba"
        },
        "labels": {
          "a-s": "SYN"
        },
        "flows": [
          "SYN seq=8152"
        ],
        "callout": "SYN, seq = 8152 (mainan; aslinya acak)"
      },
      {
        "title": "SYN-ACK: \"diterima, aku mulai di 30117\"",
        "text": [
          "Server menjawab dengan satu segment <b>SYN-ACK</b>: angka awal acaknya sendiri (mainan 30117) dan ack = 8153, artinya \"SYN-mu sudah kuterima, kirim byte 8153 berikutnya\".",
          "Ia sampai ke Ana 120 ms setelah Ana mulai."
        ],
        "subs": {
          "tl": "t = 120 ms: SYN-ACK tiba"
        },
        "labels": {
          "s-a": "SYN-ACK"
        },
        "flows": [
          "SYN-ACK"
        ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, dan data langsung di belakangnya",
        "text": [
          "Ana mengirim <b>ACK</b> terakhir (ack = 30118) dan bisa menyertakan request-nya dalam kiriman yang sama. Handshake makan satu RTT penuh sebelum data apa pun bergerak.",
          "Request tiba di 180 ms; byte balasan pertama sampai ke Ana di 240 ms."
        ],
        "takeaway": "Koneksi TCP baru makan satu round trip sebelum ada data.",
        "subs": {
          "tl": "t = 240 ms: byte balasan pertama"
        },
        "labels": {
          "a-s": "ACK + request",
          "s-a": "data"
        },
        "metrics": [
          {
            "label": "Handshake",
            "value": "120 ms"
          },
          {
            "label": "Byte balasan pertama",
            "value": "240 ms"
          }
        ],
        "flows": [
          "ACK + GET",
          "halaman"
        ]
      },
      {
        "title": "Menutup: satu FIN per arah",
        "text": [
          "Saat Ana selesai, tiap sisi mengirim <b>FIN</b> (\"tak ada data lagi dariku\") dan sisi lain membalas ACK: sampai empat segment, sering tiga kalau ACK ikut bersama FIN.",
          "Sisi yang menutup duluan menunggu sebentar di TIME-WAIT agar segment nyasar yang telat mati dengan sendirinya."
        ],
        "takeaway": "Buka: SYN, SYN-ACK, ACK. Tutup: satu FIN dan satu ACK di tiap arah.",
        "subs": {
          "tl": "tertutup · Ana di TIME-WAIT"
        },
        "labels": {
          "a-s": "FIN",
          "s-a": "ACK, FIN"
        },
        "flows": [
          "FIN",
          "ACK + FIN"
        ]
      }
    ],
    "quiz": [
      {
        "q": "HP di Madrid membuka koneksi TCP baru ke server berjarak 80 ms (round trip) dan mengirim request tepat setelah handshake. Paling cepat kapan byte balasan pertama tiba?",
        "options": [
          "80 ms",
          "160 ms",
          "240 ms",
          "40 ms"
        ],
        "why": "Satu RTT untuk SYN/SYN-ACK, lalu satu RTT untuk request dan balasan: 2 × 80 ms = 160 ms (tanpa menghitung waktu server)."
      },
      {
        "q": "Kenapa tiap sisi memilih initial sequence number acak, bukan mulai dari 0?",
        "options": [
          "Untuk mengompres header",
          "Agar segment dari koneksi lama atau penyerang buta kecil kemungkinannya cocok dengan koneksi baru",
          "Agar handshake lebih cepat"
        ],
        "why": "Segment hanya diterima kalau sequence number-nya jatuh di window yang diharapkan. Titik awal acak membuat segment lama atau palsu hampir selalu meleset."
      }
    ]
  }
});
