// Bahasa Indonesia: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Apa yang terjadi saat kamu membuka URL",
    "summary": "Ana membuka shop.example lewat Wi-Fi kafe: DNS lookup, TCP handshake, TLS handshake, dan HTTP request, masing-masing satu putaran packet lewat beberapa hop yang sama.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "Wi-Fi kafe"
      },
      "router": {
        "label": "Router kafe",
        "sub": "Wi-Fi ke kabel"
      },
      "isp": {
        "label": "ISP",
        "sub": "provider"
      },
      "dns": {
        "label": "DNS resolver",
        "sub": "nama → alamat"
      },
      "shop": {
        "label": "shop.example",
        "sub": "web server"
      }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "kabel",
      "i-s": "internet",
      "i-d": "lookup"
    },
    "steps": [
      {
        "title": "Satu klik, banyak packet",
        "text": [
          "Ana duduk di kafe dan mengetik <code>shop.example</code>. Halamannya muncul sepersekian detik kemudian.",
          "Di balik layar, laptopnya mengirim potongan data kecil yang disebut <b>packet</b>. Setiap packet melompat dari laptop ke router kafe, ke ISP, menyeberangi internet, sampai ke toko."
        ],
        "metrics": [
          {
            "label": "Hop ke toko",
            "value": "3 link"
          }
        ],
        "flows": [
          "packet",
          "packet",
          "packet"
        ]
      },
      {
        "title": "Pertama: apa alamat shop.example?",
        "text": [
          "Packet membawa angka, bukan nama. Jadi laptop bertanya dulu ke <b>DNS resolver</b>: \"Apa alamat shop.example?\"",
          "Resolver menyimpannya di cache dan menjawab <code>203.0.113.10</code>. Satu pertanyaan kecil, satu jawaban kecil: sekitar 20 ms."
        ],
        "subs": {
          "ana": "punya alamatnya"
        },
        "metrics": [
          {
            "label": "DNS",
            "value": "20 ms"
          },
          {
            "label": "Total sejauh ini",
            "value": "20 ms"
          }
        ],
        "flows": [
          "shop.example?",
          null,
          null,
          "203.0.113.10",
          null,
          null
        ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Lalu: buka koneksi (TCP)",
        "text": [
          "Sekarang laptop tahu harus ke mana. Ia membuka <b>koneksi TCP</b> dengan handshake: SYN keluar, SYN-ACK kembali, lalu ACK yang berangkat tepat sebelum message berikutnya.",
          "Itu makan satu round trip, atau RTT: 40 ms dari kafe ke toko dan kembali."
        ],
        "metrics": [
          {
            "label": "TCP handshake",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Total sejauh ini",
            "value": "60 ms"
          }
        ],
        "flows": [
          "SYN",
          null,
          null,
          "SYN-ACK",
          null,
          null
        ]
      },
      {
        "title": "Lalu: sepakati enkripsi (TLS)",
        "text": [
          "Toko memakai HTTPS, jadi kedua sisi menjalankan <b>TLS handshake</b>: mereka memeriksa sertifikat toko dan menyepakati key.",
          "Dengan TLS 1.3 itu satu round trip lagi: 40 ms lagi sebelum data halaman mana pun bergerak."
        ],
        "subs": {
          "shop": "TLS siap"
        },
        "metrics": [
          {
            "label": "TLS 1.3",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Total sejauh ini",
            "value": "100 ms"
          }
        ],
        "flows": [
          "ClientHello",
          null,
          null,
          "ServerHello + cert",
          null,
          null
        ]
      },
      {
        "title": "Terakhir: minta halamannya (HTTP)",
        "text": [
          "Baru sekarang browser mengirim <b>HTTP request</b>: <code>GET /</code>. Toko menyusun halamannya dan mengirimnya kembali dalam aliran packet.",
          "Waktu server plus transfer: sekitar 120 ms."
        ],
        "subs": {
          "ana": "halaman dimuat"
        },
        "metrics": [
          {
            "label": "HTTP",
            "value": "120 ms"
          },
          {
            "label": "Total",
            "value": "220 ms"
          }
        ],
        "flows": [
          "GET /",
          null,
          null,
          "200 OK + HTML",
          null,
          null
        ]
      },
      {
        "title": "Empat putaran, satu rantai",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Hampir separuh waktu tunggu, 100 dari 220 ms, adalah <b>round trip</b> sebelum halaman mulai dimuat.",
          "Kursus ini membedah setiap bagiannya: link, router, alamat, dan protokol di atasnya."
        ],
        "takeaway": "Membuka URL = DNS lookup → TCP handshake → TLS handshake → HTTP request, semuanya berupa packet lewat hop yang sama.",
        "metrics": [
          {
            "label": "Setup (DNS+TCP+TLS)",
            "value": "100 ms"
          },
          {
            "label": "Total",
            "value": "220 ms"
          }
        ],
        "flows": [
          "packet",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Round trip Ana ke toko yang jauh 150 ms, bukan 40 ms. Bagian mana dari pemuatan halaman yang paling bertambah?",
        "options": [
          "Hanya DNS lookup",
          "Semua yang butuh round trip: TCP, TLS, dan HTTP",
          "Tidak ada: round trip tidak bergantung pada jarak",
          "Hanya waktu server menyusun halaman"
        ],
        "why": "Setiap handshake dan request itu sendiri makan minimal satu round trip, jadi RTT yang lebih panjang dibayar lagi di setiap putaran."
      },
      {
        "q": "Kenapa laptop bertanya ke DNS resolver sebelum menghubungi shop.example?",
        "options": [
          "Untuk memeriksa sertifikat toko",
          "Untuk mencari IP address toko, karena packet dialamatkan dengan angka",
          "Agar koneksi TCP terbuka lebih cepat"
        ],
        "why": "Router meneruskan packet berdasarkan IP address. DNS mengubah nama menjadi alamat itu lebih dulu."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Layer: setiap layer menambahkan header-nya sendiri",
    "summary": "HTTP request Ana dibungkus TCP header, IP header, dan sebuah frame; setiap router hanya mengganti frame terluarnya.",
    "nodes": {
      "app": {
        "label": "Aplikasi",
        "sub": "browser · HTTP"
      },
      "tcp": {
        "label": "Transport",
        "sub": "TCP · port"
      },
      "ip": {
        "label": "Network",
        "sub": "IP · alamat"
      },
      "link": {
        "label": "Link",
        "sub": "Wi-Fi / Ethernet"
      },
      "hana": {
        "label": "Ana",
        "sub": "laptop"
      },
      "r1": {
        "label": "Router A",
        "sub": "Wi-Fi → fiber"
      },
      "r2": {
        "label": "Router B",
        "sub": "next hop"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      },
      "eth": {
        "label": "Frame hdr",
        "sub": "14 B",
        "tag": "link"
      },
      "iph": {
        "label": "IP hdr",
        "sub": "20 B",
        "tag": "network"
      },
      "tcph": {
        "label": "TCP hdr",
        "sub": "20 B",
        "tag": "transport"
      },
      "data": {
        "label": "GET /",
        "sub": "HTTP · 400 B",
        "tag": "data"
      },
      "fcs": {
        "label": "FCS",
        "sub": "4 B",
        "tag": "link"
      }
    },
    "edges": {
      "app-data": "menulis",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "fiber",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Browser menulis request",
        "text": [
          "Browser Ana ingin halaman depan toko. Ia menulis HTTP request 400 byte: <code>GET /</code> plus beberapa header.",
          "Browser hanya peduli pada teks ini. Mengantarnya ke tujuan adalah tugas <b>layer</b> di bawahnya."
        ],
        "metrics": [
          {
            "label": "Ukuran",
            "value": "400 B"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TCP menambahkan port",
        "text": [
          "Layer transport memasang <b>TCP header</b> 20 byte di depan: source port 51000, destination port 443, plus sequence number agar data yang hilang bisa dikirim ulang.",
          "TCP tidak membaca teks HTTP-nya. Ia hanya membungkusnya."
        ],
        "metrics": [
          {
            "label": "Ukuran",
            "value": "420 B"
          }
        ],
        "flows": [
          "data",
          "+20 B"
        ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP menambahkan alamat",
        "text": [
          "Layer network menambahkan <b>IP header</b> 20 byte: siapa pengirimnya, ke mana tujuannya (203.0.113.10), dan penghitung hop (TTL).",
          "Header + isi kini menjadi IP packet. Router membaca header ini untuk memilih next hop."
        ],
        "metrics": [
          {
            "label": "Ukuran",
            "value": "440 B"
          }
        ],
        "flows": [
          "segment",
          "+20 B"
        ],
        "callout": "ke 203.0.113.10 · TTL 64"
      },
      {
        "title": "Link membungkusnya dalam frame",
        "text": [
          "Terakhir, layer link memasukkan packet ke dalam <b>frame</b>: header berisi hardware address perangkat berikutnya di depan, checksum 4 byte (FCS) di belakang.",
          "Di sini dengan ukuran Ethernet: 14 + 4 byte. Inilah yang benar-benar dikirim lewat udara atau kabel."
        ],
        "takeaway": "Setiap layer membungkus apa yang ia terima dari atas dan tak pernah melihat isinya.",
        "metrics": [
          {
            "label": "Di kabel",
            "value": "458 B"
          },
          {
            "label": "Header",
            "value": "58 B"
          }
        ],
        "flows": [
          "packet",
          "+18 B"
        ]
      },
      {
        "title": "Setiap router hanya mengganti frame",
        "text": [
          "Frame hanya hidup di satu link. Router A melepas frame Wi-Fi, membaca IP header, lalu memasukkan packet yang sama ke frame baru untuk fiber.",
          "IP header dan TCP header ikut sampai tujuan; hanya TTL yang berkurang satu di setiap router. Inilah <b>enkapsulasi</b>."
        ],
        "subs": {
          "eth": "baru tiap link",
          "iph": "TTL 64 → 63"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "diganti"
          },
          {
            "label": "IP packet",
            "value": "tetap"
          }
        ],
        "flows": [
          "frame Wi-Fi",
          "frame baru"
        ]
      },
      {
        "title": "Batas 1.500 byte",
        "text": [
          "Ethernet membawa paling banyak 1.500 byte packet per frame: itulah <b>MTU</b>. IP header dan TCP header memakai 40 di antaranya.",
          "Jadi satu packet ukuran penuh memuat paling banyak 1.460 byte data halaman. Foto 1 MB butuh sekitar 700 packet."
        ],
        "takeaway": "Data di dalam TCP di dalam IP di dalam frame; router menulis ulang frame, packet berjalan dari ujung ke ujung.",
        "subs": {
          "data": "hingga 1.460 B"
        },
        "metrics": [
          {
            "label": "MTU",
            "value": "1.500 B"
          },
          {
            "label": "Data maks",
            "value": "1.460 B"
          },
          {
            "label": "Biaya header",
            "value": "2,7%"
          }
        ],
        "flows": [
          "packet penuh",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah packet melewati 6 router antara Ana dan toko. Berapa kali IP address tujuannya ditulis ulang?",
        "options": [
          "6 kali, sekali per router",
          "Tidak pernah; hanya frame (link header) yang diganti di setiap hop",
          "Dua kali: di router pertama dan terakhir",
          "Hanya saat link berganti dari Wi-Fi ke fiber"
        ],
        "why": "Router melepas dan membangun ulang frame layer link, tapi IP tujuan tetap sama dari ujung ke ujung (hanya TTL yang berubah). NAT adalah pengecualiannya, dibahas nanti."
      },
      {
        "q": "Dengan MTU 1.500 byte, berapa banyak data TCP yang muat di satu packet dengan IP header dan TCP header masing-masing 20 byte?",
        "options": [
          "1.500 byte",
          "1.480 byte",
          "1.460 byte",
          "1.442 byte"
        ],
        "why": "MTU menghitung IP packet: 1.500 − 20 (IP) − 20 (TCP) = 1.460 byte. Ethernet header dan FCS berada di luar MTU."
      }
    ]
  }
});
