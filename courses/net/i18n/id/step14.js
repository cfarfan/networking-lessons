// Bahasa Indonesia: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewall yang melacak koneksi",
    "summary": "Router rumah mengizinkan balasan untuk koneksi yang dimulai Ana, membuang pemindaian port 22 oleh orang asing, dan membuka SSH hanya untuk satu alamat tepercaya.",
    "nodes": {
      "laptop": {
        "label": "Laptop Ana",
        "sub": "192.168.1.20"
      },
      "nas": {
        "label": "NAS rumah",
        "sub": "SSH di port 22"
      },
      "fw": {
        "label": "Router rumah",
        "sub": "keluar: izinkan · masuk: tolak",
        "tag": "firewall"
      },
      "table": {
        "label": "Tabel koneksi",
        "sub": "(kosong)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "office": {
        "label": "Ana di kantor",
        "sub": "192.0.2.10"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "198.51.100.66",
        "tag": "attacker"
      }
    },
    "edges": {
      "l-f": "keluar",
      "f-s": "TCP :443",
      "f-t": "catat",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "diizinkan"
    },
    "groups": {
      "home": "Jaringan rumah"
    },
    "steps": [
      {
        "title": "Mulai dari \"tolak\"",
        "text": [
          "Router rumah Ana juga sebuah firewall. Kebijakannya muat dalam satu baris: apa pun dari dalam boleh keluar, tak ada dari luar yang boleh masuk.",
          "Paruh kedua itu adalah <b>default deny</b>: packet dibuang kecuali ada aturan yang mengizinkannya."
        ],
        "metrics": [
          {
            "label": "Keluar",
            "value": "izinkan"
          },
          {
            "label": "Masuk",
            "value": "tolak"
          }
        ],
        "flows": [
          "SYN"
        ]
      },
      {
        "title": "Keluar berarti koneksinya dicatat",
        "text": [
          "Ana membuka shop.example. Saat SYN-nya keluar, firewall mencatat koneksi itu di <b>tabel koneksi</b>: alamat dan port Ana, alamat dan port situs, protokol, dan state-nya."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 TCP"
        },
        "flows": [
          "SYN",
          "SYN",
          "entri baru"
        ]
      },
      {
        "title": "Balasan cocok dengan entri, jadi boleh masuk",
        "text": [
          "SYN-ACK dari situs dan setiap packet setelahnya tiba dari luar. Masuk ditolak secara bawaan, tapi packet ini persis cocok dengan entri, jadi lolos.",
          "Itulah yang membuat firewall bersifat <b>stateful</b>: ia memutuskan berdasarkan apa yang ia ingat, bukan hanya packet di depannya."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED"
        },
        "flows": [
          "SYN-ACK",
          "cocok",
          "SYN-ACK"
        ]
      },
      {
        "title": "Pemindaian tak menemukan apa-apa",
        "text": [
          "Mallory memindai internet mencari SSH dan mengirim SYN ke alamat publik Ana di port 22. Tak ada entri yang cocok: tak ada yang di dalam memulainya.",
          "Tak ada aturan yang mengizinkannya juga, jadi firewall <b>membuangnya</b> tanpa balasan. Bagi Mallory, alamat itu terlihat kosong."
        ],
        "metrics": [
          {
            "label": "Hasil scan",
            "value": "tak ada jawaban"
          }
        ],
        "flows": [
          "SYN :22",
          "tak cocok"
        ],
        "callout": "→ :22 · tak ada entri, tak ada aturan: dibuang"
      },
      {
        "title": "Buka satu pintu, untuk satu alamat",
        "text": [
          "Ana ingin SSH ke NAS-nya dari kantor. Ia menambahkan <b>aturan</b> berdasarkan port dan alamat: izinkan TCP 22 hanya dari 192.0.2.10, diteruskan ke NAS.",
          "Kantornya bisa masuk. Mallory, dari alamat lain mana pun, tetap dibuang."
        ],
        "takeaway": "Stateful firewall mengizinkan balasan untuk yang kamu mulai, plus hanya yang disebut aturan. Sisanya dibuang.",
        "subs": {
          "fw": "allow tcp/22 from 192.0.2.10"
        },
        "flows": [
          "SSH",
          "SSH",
          "SYN :22"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Laptop Ben di balik stateful firewall memutar musik streaming lewat UDP. Kenapa packet musiknya bisa masuk, padahal masuk ditolak?",
        "options": [
          "UDP tak pernah difilter",
          "Firewall mencatat aliran UDP keluarnya dan mengizinkan packet yang cocok dengannya",
          "Server musik ada di allow list secara bawaan",
          "Firewall hanya memfilter TCP port 22"
        ],
        "why": "Stateful firewall juga melacak aliran UDP: packet keluar membuat entri, dan balasan dari alamat dan port itu cocok dengannya sampai timeout."
      },
      {
        "q": "Sebuah aturan mengizinkan TCP 443 dari mana saja ke web server, dan default deny mencakup sisanya. Packet masuk mana yang dibuang?",
        "options": [
          "SYN ke port 443 dari 198.51.100.5",
          "SYN ke port 3306 (MySQL) dari 198.51.100.5",
          "Balasan untuk koneksi yang dimulai web server",
          "SYN ke port 443 dari 203.0.113.9"
        ],
        "why": "Port 3306 tak cocok dengan aturan maupun koneksi yang ada, jadi default deny membuangnya."
      }
    ]
  },
  "dos-floods": {
    "title": "Serangan banjir denial-of-service",
    "summary": "Server game tumbang dua kali: SYN flood memenuhi tabel koneksi setengah terbukanya sampai SYN cookie memperbaikinya, lalu serangan DNS amplification memenuhi link-nya sampai scrubbing di hulu menyerapnya.",
    "nodes": {
      "players": {
        "label": "Pemain",
        "sub": "5.000 online"
      },
      "bots": {
        "label": "Botnet",
        "sub": "20.000 host",
        "tag": "attacker"
      },
      "server": {
        "label": "Server game",
        "sub": "203.0.113.40"
      },
      "table": {
        "label": "Tabel half-open",
        "sub": "12 / 1.024 slot"
      },
      "dns": {
        "label": "Open DNS resolver",
        "sub": "menjawab siapa saja"
      },
      "scrub": {
        "label": "Jaringan scrubbing",
        "sub": "anycast, banyak situs"
      }
    },
    "edges": {
      "p-s": "main",
      "b-s": "SYN flood",
      "s-t": "half-open",
      "b-d": "query mungil",
      "d-s": "jawaban raksasa",
      "d-x": "jawaban raksasa",
      "p-x": "main",
      "x-s": "hanya yang bersih"
    },
    "steps": [
      {
        "title": "Malam yang biasa",
        "text": [
          "Server game menampung 5.000 pemain. Masing-masing login lewat TCP, jadi setiap koneksi baru dimulai dengan SYN, SYN-ACK, ACK seperti biasa.",
          "Di antara SYN-ACK dan ACK terakhir, server menyimpan catatan tentang koneksi yang <b>half-open</b>. Ia punya ruang untuk 1.024 catatan."
        ],
        "metrics": [
          {
            "label": "Pemain",
            "value": "5.000"
          },
          {
            "label": "Half-open",
            "value": "12 / 1.024"
          },
          {
            "label": "Link",
            "value": "10 Gbit/s"
          }
        ],
        "flows": [
          "SYN",
          "catat"
        ]
      },
      {
        "title": "SYN flood: isi tabel dengan hantu",
        "text": [
          "Botnet Mallory mengirim 100.000 SYN per detik dari alamat palsu. Server menjawab masing-masing dan menunggu ACK yang tak pernah datang.",
          "Dalam sepersekian detik, ke-1.024 slot penuh. SYN dari pemain asli tak dapat tempat dan dibuang. Itulah <b>SYN flood</b>."
        ],
        "subs": {
          "table": "1.024 / 1.024 slot"
        },
        "metrics": [
          {
            "label": "Banjir",
            "value": "100.000 SYN/s"
          },
          {
            "label": "Half-open",
            "value": "1.024 / 1.024"
          }
        ],
        "flows": [
          "SYN (palsu)",
          "penuh",
          "SYN"
        ]
      },
      {
        "title": "SYN cookie: tak mengingat apa pun",
        "text": [
          "Dengan <b>SYN cookie</b>, server sama sekali tak menyimpan catatan. Ia mengemas detail koneksi, ditandatangani dengan sebuah rahasia, ke dalam sequence number SYN-ACK-nya.",
          "ACK dari pemain asli membawa angka itu kembali, jadi server bisa membangun ulang koneksinya saat itu. SYN palsu tak membebaninya untuk diingat."
        ],
        "subs": {
          "table": "0 disimpan · state ada di cookie"
        },
        "metrics": [
          {
            "label": "Half-open disimpan",
            "value": "0"
          },
          {
            "label": "Pemain",
            "value": "sedang login"
          }
        ],
        "flows": [
          "SYN (palsu)",
          "ACK + cookie"
        ]
      },
      {
        "title": "Amplification: pinjam bandwidth orang lain",
        "text": [
          "Berikutnya Mallory mengirim query DNS kecil, sekitar 60 byte, ke open resolver, dengan alamat asal dipalsukan menjadi alamat server game.",
          "Setiap resolver mengirim jawaban 3.000 byte ke server: kira-kira 50× lebih besar. Itulah <b>amplification</b>. Server memcached yang disalahgunakan pernah mencapai puluhan ribu ×."
        ],
        "subs": {
          "server": "link 100% penuh"
        },
        "metrics": [
          {
            "label": "Mallory kirim",
            "value": "1 Gbit/s"
          },
          {
            "label": "Yang tiba",
            "value": "~50 Gbit/s"
          }
        ],
        "flows": [
          "60 B, dari .40",
          "3 KB"
        ]
      },
      {
        "title": "Serap di hulu",
        "text": [
          "Link sudah penuh sebelum server melihat satu packet pun, jadi pertahanannya harus di hulu. <b>Jaringan scrubbing</b> mengumumkan alamat server lewat anycast dari banyak situs.",
          "Setiap situs menampung sepotong banjir, membuang jawaban DNS yang tak pernah diminta, dan hanya meneruskan traffic game yang bersih."
        ],
        "takeaway": "Banjir menghabiskan tabel atau link. Jangan simpan state untuk orang asing (SYN cookie) dan serap volumenya di hulu.",
        "subs": {
          "server": "link terpakai 3%"
        },
        "metrics": [
          {
            "label": "Diserap",
            "value": "50 Gbit/s"
          },
          {
            "label": "Sampai ke server",
            "value": "0,3 Gbit/s"
          }
        ],
        "flows": [
          "3 KB",
          "main",
          "bersih"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kenapa serangan amplification perlu memalsukan alamat asal?",
        "options": [
          "Untuk menyembunyikan botnet dari antivirus",
          "Agar balasan besarnya menuju korban, bukan kembali ke penyerang",
          "Karena DNS menolak alamat asli",
          "Agar packet-nya lebih kecil"
        ],
        "why": "UDP tak punya handshake, jadi resolver menjawab ke alamat asal apa pun yang diklaim query. Memalsukan alamat korban mengirim jawaban yang diperbesar ke sana."
      },
      {
        "q": "Server yang terkena SYN flood masih punya banyak CPU dan bandwidth, tapi user baru tak bisa terhubung. Apa yang penuh?",
        "options": [
          "Disk",
          "Tabel koneksi half-open",
          "Cache DNS",
          "Cache sesi TLS"
        ],
        "why": "Setiap SYN palsu memesan satu slot selama server menunggu ACK yang tak pernah datang. SYN cookie menghindari penyimpanan slot itu sama sekali."
      }
    ]
  }
});
