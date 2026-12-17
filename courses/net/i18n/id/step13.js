// Bahasa Indonesia: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "Tunnel VPN: packet di dalam packet",
    "summary": "Ana mengakses wiki kantor dari kafe: laptopnya membungkus setiap packet, terenkripsi, di dalam packet UDP ke server VPN kantor, yang membukanya di dalam.",
    "nodes": {
      "ana": {
        "label": "Laptop Ana",
        "sub": "IP tunnel 10.0.200.5"
      },
      "cafe": {
        "label": "Wi-Fi kafe",
        "sub": "dan internet"
      },
      "vpn": {
        "label": "Server VPN",
        "sub": "203.0.113.30"
      },
      "wiki": {
        "label": "Wiki kantor",
        "sub": "10.0.3.20"
      },
      "video": {
        "label": "video.example",
        "sub": "situs publik"
      }
    },
    "edges": {
      "a-c": "ke 10.0.3.20",
      "v-w": "packet dalam"
    },
    "groups": {
      "office": "Jaringan kantor 10.0.0.0/16"
    },
    "steps": [
      {
        "title": "Alamat privat dari kafe publik",
        "text": [
          "Ana bekerja dari kafe dan butuh wiki kantor di 10.0.3.20. Itu <b>alamat privat</b>: hanya bermakna di dalam jaringan kantor.",
          "Kalau dikirim apa adanya, packet itu tak ke mana-mana: tak ada router di internet yang membawa traffic untuk alamat 10.x."
        ],
        "flows": [
          "→ 10.0.3.20"
        ],
        "callout": "kafe: tak ada rute ke 10.0.0.0/16, dibuang"
      },
      {
        "title": "Bungkus: enkripsi, lalu masukkan ke packet UDP",
        "text": [
          "VPN di laptop, di sini WireGuard, mengambil seluruh packet, mengenkripsinya, dan menaruhnya sebagai payload packet UDP baru ke server VPN, 203.0.113.30 port 51820.",
          "Itulah <b>tunnel</b>: packet di dalam packet. Pembungkusnya makan 60 byte per packet lewat IPv4."
        ],
        "labels": {
          "a-c": "UDP 51820"
        },
        "metrics": [
          {
            "label": "Overhead",
            "value": "+60 byte"
          }
        ],
        "flows": [
          "dibungkus",
          "dibungkus"
        ],
        "callout": "luar: → 203.0.113.30 UDP · dalam: terenkripsi"
      },
      {
        "title": "Apa yang bisa dilihat kafe",
        "text": [
          "Jaringan kafe hanya melihat header luar: UDP dari Ana ke satu server. Bukan alamat wiki, bukan halamannya, bahkan bukan fakta bahwa itu wiki.",
          "Ia tetap bisa melihat <b>metadata</b>: kapan Ana mengirim, berapa banyak, dan server VPN mana yang ia pakai."
        ],
        "flows": [
          "████",
          "████"
        ],
        "callout": "kafe melihat: UDP → 203.0.113.30 · 1.480 byte · ████"
      },
      {
        "title": "Buka di dalam, balas dengan cara yang sama",
        "text": [
          "Server VPN mengecek packet itu berasal dari key Ana, mendekripsinya, dan meneruskan packet dalamnya, 10.0.200.5 → 10.0.3.20, ke jaringan kantor.",
          "Bagi wiki, Ana terlihat seperti mesin kantor biasa. Balasannya di-<b>enkapsulasi</b> lagi di jalan keluar."
        ],
        "flows": [
          "GET /wiki",
          "halaman",
          "dibungkus",
          "dibungkus"
        ]
      },
      {
        "title": "Semua memutar lewat kantor",
        "text": [
          "Dengan full tunnel, bahkan video Ana berjalan kafe → kantor → situs video → kantor → kafe. <b>Hairpin</b> itu menambah perjalanan ke kantor di kedua arah.",
          "Split tunnel hanya mengirim 10.0.0.0/16 lewat VPN dan membiarkan sisanya langsung. Lebih cepat, tapi kantor tak lagi melihat atau memfilter traffic itu."
        ],
        "takeaway": "VPN membungkus setiap packet, terenkripsi, di dalam packet lain ke satu server; orang luar hanya melihat bungkusnya.",
        "metrics": [
          {
            "label": "Langsung",
            "value": "20 ms"
          },
          {
            "label": "Lewat kantor",
            "value": "65 ms"
          }
        ],
        "flows": [
          "video",
          "video",
          "video"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ben memakai VPN full tunnel dari hotel. Apa yang masih bisa diketahui jaringan hotel?",
        "options": [
          "Situs web yang ia kunjungi",
          "Alamat server VPN dan berapa banyak data yang ia kirim",
          "Password-nya",
          "Tidak ada sama sekali"
        ],
        "why": "Header luar harus bisa dibaca agar bisa diantar, jadi alamat server VPN, waktu, dan ukurannya terlihat; packet dalamnya terenkripsi."
      },
      {
        "q": "Kenapa server VPN, bukan laptop, yang menaruh packet Ana ke jaringan kantor?",
        "options": [
          "Karena ia berada di dalam jaringan kantor, tempat alamat 10.x bisa dijangkau",
          "Karena UDP hanya bisa menempuh satu hop",
          "Karena kafe memblokir TCP",
          "Karena wiki hanya menerima packet terenkripsi"
        ],
        "why": "Alamat privat 10.x hanya bisa dijangkau dari dalam. Tunnel membawa packet ke mesin yang ada di dalam, yang membuka dan meneruskannya."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnet: VPN mesh",
    "summary": "Laptop Ana, NAS rumahnya di balik carrier-grade NAT, dan HP-nya di 4G bergabung ke satu jaringan privat: server koordinasi membagikan key, dan perangkat terhubung langsung, atau lewat relay bila terpaksa.",
    "nodes": {
      "coord": {
        "label": "Server koordinasi",
        "sub": "key dan alamat"
      },
      "laptop": {
        "label": "Laptop Ana",
        "sub": "100.64.0.1 · kafe"
      },
      "nas": {
        "label": "NAS rumah",
        "sub": "100.64.0.2 · CGNAT"
      },
      "phone": {
        "label": "HP Ana",
        "sub": "100.64.0.3 · di 4G"
      },
      "relay": {
        "label": "Relay",
        "sub": "tak bisa baca packet"
      }
    },
    "edges": {
      "c-l": "key",
      "c-n": "key",
      "l-n": "UDP langsung",
      "p-r": "terenkripsi",
      "r-n": "terenkripsi"
    },
    "steps": [
      {
        "title": "Satu server membagikan key, bukan traffic",
        "text": [
          "Ana memasang client yang sama di tiga perangkat. Masing-masing login ke <b>server koordinasi</b>, yang memberinya alamat privat seperti 100.64.0.2 dan public key perangkat lain.",
          "Hanya itu tugasnya. Ia tak pernah membawa datanya sendiri."
        ],
        "metrics": [
          {
            "label": "Perangkat",
            "value": "3"
          }
        ],
        "flows": [
          "key",
          "key",
          "key"
        ]
      },
      {
        "title": "Ketahui alamat luarmu",
        "text": [
          "NAS ada di balik dua lapis NAT: router Ana dan <b>CGNAT</b> milik provider. Tak ada orang di luar yang bisa membuka koneksi ke sana.",
          "Jadi setiap perangkat bertanya ke server STUN \"kamu melihatku di alamat apa?\" dan melaporkan endpoint itu ke server koordinasi, yang membagikannya ke yang lain."
        ],
        "labels": {
          "c-l": "endpoint",
          "c-n": "endpoint"
        },
        "flows": [
          "endpoint-ku",
          "NAS di 203.0.113.50:62001"
        ],
        "callout": "terlihat dari luar sebagai 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: keduanya mengetuk bersamaan",
        "text": [
          "Laptop dan NAS saling mengirim packet UDP ke endpoint lawannya di saat yang sama. Setiap NAT melihat packet keluar sehingga membiarkan balasan yang cocok masuk.",
          "<b>Hole punching</b> ini membuka jalur langsung. Tak ada port yang dibuka manual."
        ],
        "metrics": [
          {
            "label": "Jalur",
            "value": "langsung"
          },
          {
            "label": "Round trip",
            "value": "12 ms"
          }
        ],
        "flows": [
          "ketuk",
          "ketuk",
          "halo"
        ]
      },
      {
        "title": "Nama berfungsi, dan hanya ujungnya yang bisa membaca",
        "text": [
          "Ana membuka <code>http://nas</code>. Client me-resolve nama di dalam tailnet, jadi \"nas\" berarti 100.64.0.2 di mana pun Ana berada.",
          "Packet dienkripsi dengan WireGuard <b>dari ujung ke ujung</b>, laptop ke NAS. Server koordinasi tak pernah melihatnya, dan tak bisa membacanya kalaupun melihat."
        ],
        "labels": {
          "l-n": "WireGuard"
        },
        "flows": [
          "GET /photos",
          "foto"
        ],
        "callout": "melihat key dan endpoint, tak pernah file-mu"
      },
      {
        "title": "Saat punching gagal, pakai relay",
        "text": [
          "Jaringan 4G di HP memberi port luar yang berbeda untuk setiap tujuan baru, jadi ketukannya tak pernah bertemu dan lubangnya tak bisa dibuat.",
          "Client beralih ke <b>relay</b>. Relay meneruskan packet yang masih terenkripsi: lebih lambat, tapi selalu jalan."
        ],
        "takeaway": "Tailnet: key terpusat, jalur langsung terenkripsi menembus NAT, relay hanya bila perlu.",
        "metrics": [
          {
            "label": "Langsung",
            "value": "12 ms"
          },
          {
            "label": "Lewat relay",
            "value": "45 ms"
          }
        ],
        "flows": [
          "tersegel",
          "tersegel"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Di sebuah tailnet, Ben menyalin file 2 GB dari laptop ke NAS-nya. Lewat mana data file itu berjalan?",
        "options": [
          "Lewat server koordinasi",
          "Langsung antara kedua perangkat, atau lewat relay kalau NAT traversal gagal",
          "Lewat CGNAT provider, dalam keadaan terdekripsi",
          "Lewat server STUN"
        ],
        "why": "Server koordinasi hanya bertukar key dan endpoint. Data berjalan peer to peer, terenkripsi, dengan relay yang tak bisa membacanya sebagai cadangan."
      },
      {
        "q": "Kenapa kedua peer mengirim packet bersamaan saat hole punching?",
        "options": [
          "Untuk menggandakan bandwidth",
          "Karena setiap NAT hanya membiarkan masuk balasan untuk traffic yang keluar duluan",
          "Untuk membingungkan penyerang",
          "Karena UDP butuh three-way handshake"
        ],
        "why": "NAT membuang packet masuk yang tak diminta. Mengirim keluar duluan membuat packet dari sisi lain terlihat seperti balasan, jadi diizinkan masuk."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxy",
    "summary": "Kantor berisi 200 orang mengirim traffic web-nya lewat satu proxy yang melakukan cache, memfilter, membuat tunnel HTTPS dengan CONNECT, dan hanya bisa membaca HTTPS kalau setiap laptop memercayai CA milik kantor.",
    "nodes": {
      "staff": {
        "label": "Staf kantor",
        "sub": "200 orang"
      },
      "proxy": {
        "label": "Forward proxy",
        "sub": "bertindak untuk staf"
      },
      "news": {
        "label": "news.example",
        "sub": "HTTP biasa"
      },
      "shop": {
        "label": "shop.example",
        "sub": "HTTPS"
      },
      "games": {
        "label": "games.example",
        "sub": "diblokir kebijakan"
      },
      "ca": {
        "label": "CA kantor",
        "sub": "terpasang di semua laptop"
      },
      "git": {
        "label": "git.example",
        "sub": "SSH di port 22"
      }
    },
    "edges": {
      "s-p": "traffic web",
      "p-n": "GET",
      "p-s": "TCP tunnel",
      "p-g": "diblokir",
      "ca-p": "teken cert palsu",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Satu mesin mengambil untuk semua",
        "text": [
          "Setiap browser di kantor diatur untuk mengirim request-nya ke satu <b>forward proxy</b>. Proxy mengambil halamannya dan meneruskannya kembali.",
          "Ia bertindak untuk client: news.example melihat alamat proxy, tak pernah 200 orang di belakangnya."
        ],
        "metrics": [
          {
            "label": "Staf",
            "value": "200"
          },
          {
            "label": "Alamat dilihat situs",
            "value": "1"
          }
        ],
        "flows": [
          "GET news",
          "GET",
          "halaman",
          "halaman"
        ]
      },
      {
        "title": "Cache: download sekali, sajikan 200 kali",
        "text": [
          "Senin pagi, 200 laptop menginginkan update 80 MB yang sama. Proxy men-download-nya sekali dan menyimpan salinannya: sebuah <b>cache</b>.",
          "199 request lainnya disajikan dari kantor, cepat, tanpa menyentuh link internet."
        ],
        "subs": {
          "proxy": "cache: update.bin"
        },
        "metrics": [
          {
            "label": "Traffic internet",
            "value": "80 MB, bukan 16 GB"
          }
        ],
        "flows": [
          "80 MB, sekali",
          "dari cache"
        ]
      },
      {
        "title": "Filter: beberapa situs terlarang",
        "text": [
          "Kebijakan kantor memblokir situs game. Request ke games.example tak pernah keluar gedung; proxy sendiri yang menjawab <b>403 Forbidden</b>.",
          "Ia juga bisa mencatat siapa meminta apa, yang menjadi salah satu alasan perusahaan memasangnya."
        ],
        "subs": {
          "proxy": "filter + cache"
        },
        "flows": [
          "GET games",
          "403"
        ]
      },
      {
        "title": "HTTPS: CONNECT membuka tunnel buta",
        "text": [
          "Untuk https://shop.example, browser mengirim <code>CONNECT shop.example:443</code>. Proxy membuka koneksi TCP dan sejak itu hanya menyalin byte ke dua arah.",
          "TLS berjalan di dalam <b>tunnel</b> itu, dari ujung ke ujung. Proxy tahu nama host-nya, tapi bukan halaman, keranjang, atau password-nya."
        ],
        "flows": [
          "CONNECT :443",
          "TCP terbuka",
          "byte TLS",
          "byte TLS"
        ],
        "callout": "melihat: shop.example:443 · tidak: /cart, password"
      },
      {
        "title": "Membaca HTTPS butuh CA milik kantor",
        "text": [
          "Untuk memeriksa HTTPS, proxy harus mengakhiri TLS sendiri dan menunjukkan ke laptop sertifikat shop.example buatannya sendiri.",
          "Itu hanya berhasil karena IT memasang <b>CA kantor</b> di setiap laptop, jadi sertifikat palsunya dipercaya. App yang melakukan pinning sertifikat menolaknya."
        ],
        "subs": {
          "proxy": "membaca HTTPS"
        },
        "labels": {
          "p-s": "TLS kedua"
        },
        "flows": [
          "cert untuk shop",
          "TLS ke proxy",
          "TLS baru"
        ],
        "callout": "penerbit sertifikat: CA kantor"
      },
      {
        "title": "SOCKS: proxy untuk TCP apa pun",
        "text": [
          "Proxy HTTP memahami request web. Proxy <b>SOCKS5</b> bekerja satu tingkat lebih rendah: client menyebut host dan port, dan SOCKS meneruskan koneksi TCP apa pun ke sana.",
          "Jadi <code>git push</code> Ben lewat SSH ke git.example di port 22 bisa memakai jalan keluar yang sama."
        ],
        "takeaway": "Forward proxy bertindak untuk client: melakukan cache, filter, dan tunnel, dan hanya melihat isi HTTPS kalau kamu memercayai CA-nya.",
        "subs": {
          "proxy": "bertindak untuk staf"
        },
        "labels": {
          "s-p": "SOCKS5",
          "p-s": "TCP tunnel"
        },
        "flows": [
          "SOCKS5: git.example:22",
          "byte SSH"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Lewat proxy kantor yang memakai CONNECT (tanpa intersepsi TLS), apa yang bisa dicatat proxy saat Ana mengunjungi https://bank.example/accounts?",
        "options": [
          "URL lengkap /accounts",
          "Hanya bahwa ia terhubung ke bank.example di port 443, dan berapa banyak data yang lewat",
          "Saldo rekeningnya",
          "Tidak ada, bahkan nama host-nya pun tidak"
        ],
        "why": "CONNECT menyebut host dan port, lalu TLS menyembunyikan semua yang ada di dalam tunnel: path, header, dan isi."
      },
      {
        "q": "Proxy perusahaan membaca traffic HTTPS karyawan tanpa peringatan browser. Apa yang pasti benar?",
        "options": [
          "Proxy punya private key situs-situs itu",
          "CA milik perusahaan dipercaya di laptop-laptop itu",
          "Situs-situs itu memakai HTTP/1.1",
          "Proxy memakai SOCKS5"
        ],
        "why": "Proxy memalsukan sertifikat secara langsung; browser menerimanya hanya karena CA perusahaan dipasang sebagai tepercaya."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxy",
    "summary": "shop.example menjalankan web app, API, dan app admin di balik satu alamat publik: reverse proxy mengakhiri TLS, me-route berdasarkan host dan path, melakukan cache, membatasi laju, dan memberi tahu app siapa client sebenarnya.",
    "nodes": {
      "ana": {
        "label": "Browser Ana",
        "sub": "198.51.100.7"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "900 request/s",
        "tag": "attacker"
      },
      "rp": {
        "label": "Reverse proxy",
        "sub": "203.0.113.10"
      },
      "web": {
        "label": "Web app",
        "sub": "10.0.1.11"
      },
      "api": {
        "label": "Service API",
        "sub": "10.0.1.12"
      },
      "admin": {
        "label": "App admin",
        "sub": "10.0.1.13"
      }
    },
    "edges": {
      "a-r": "HTTPS",
      "m-r": "banjir",
      "r-w": "/",
      "r-a": "/api",
      "r-d": "admin.shop.example"
    },
    "steps": [
      {
        "title": "Satu alamat publik, banyak app",
        "text": [
          "shop.example adalah tiga app di alamat privat 10.0.1.x. Internet hanya melihat satu: 203.0.113.10, sebuah <b>reverse proxy</b>.",
          "Forward proxy bertindak untuk client; yang ini bertindak untuk server. Ana bicara dengannya dan tak pernah tahu apa yang ada di baliknya."
        ],
        "metrics": [
          {
            "label": "IP publik",
            "value": "1"
          },
          {
            "label": "App di baliknya",
            "value": "3"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TLS berakhir di proxy",
        "text": [
          "Sertifikat dan private key untuk shop.example ada di proxy. Ia menyelesaikan TLS handshake dengan Ana dan mendekripsi request-nya: ia melakukan <b>TLS termination</b>.",
          "App tak perlu lagi mengurus sertifikat masing-masing; di dalam, proxy bisa bicara HTTP biasa atau membuka koneksi TLS baru."
        ],
        "flows": [
          "TLS hello",
          "sertifikat"
        ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Route berdasarkan host dan path",
        "text": [
          "Sekarang proxy bisa membaca request-nya, jadi ia memilih app. <code>/api/cart</code> ke API, semua yang lain di bawah <code>/</code> ke web app.",
          "Request dengan <b>Host</b>: admin.shop.example ke app admin, dan hanya dari alamat kantor."
        ],
        "flows": [
          "GET /",
          "GET /api/cart",
          "Host: admin"
        ]
      },
      {
        "title": "Cache, kompres, batasi laju",
        "text": [
          "Proxy menjawab logo dari cache-nya dan meng-gzip halaman, 120 KB jadi 30 KB. Ia juga menerapkan <b>rate limit</b> 50 request per detik per alamat.",
          "Mallory mengirim 900 per detik. Melewati batas, ia mendapat <code>429 Too Many Requests</code> dan app tak pernah melihat traffic-nya."
        ],
        "metrics": [
          {
            "label": "Ukuran halaman",
            "value": "120 → 30 KB"
          },
          {
            "label": "Batas",
            "value": "50 / s per IP"
          }
        ],
        "flows": [
          "logo (cache)",
          "banjir",
          "429"
        ]
      },
      {
        "title": "Beri tahu app siapa client-nya",
        "text": [
          "Setiap request kini sampai ke API dari alamat proxy, jadi app akan mencatat proxy, bukan Ana. Proxy menambahkan <b>X-Forwarded-For</b>: 198.51.100.7 (atau header standar <code>Forwarded</code>).",
          "Kotak yang sama bisa menyebar request ke banyak salinan tiap app: lihat <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Membagi beban</a> di System Design."
        ],
        "takeaway": "Reverse proxy bertindak untuk server: satu alamat, TLS, routing, caching, dan batasan di satu tempat.",
        "flows": [
          "GET /api/cart",
          "+ X-Forwarded-For"
        ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "App di balik reverse proxy mencatat setiap pengunjung sebagai 10.0.0.2. Apa solusi yang biasa?",
        "options": [
          "Beri setiap app IP publiknya sendiri",
          "Baca alamat client dari header X-Forwarded-For (atau Forwarded) yang ditambahkan proxy",
          "Matikan TLS di proxy",
          "Pakai forward proxy sebagai gantinya"
        ],
        "why": "Koneksi TCP app datang dari proxy. Proxy mencatat alamat client asli di header yang bisa dipercaya app, selama hanya proxy yang bisa menjangkau app."
      },
      {
        "q": "Tugas mana yang cocok untuk reverse proxy, bukan forward proxy?",
        "options": [
          "Memblokir karyawan dari situs game",
          "Me-route /api ke satu service dan / ke service lain",
          "Melakukan cache update software untuk kantor",
          "Menyembunyikan situs web yang dikunjungi sebuah laptop"
        ],
        "why": "Reverse proxy berada di depan server dan memutuskan server mana yang menangani request. Yang lain adalah tugas di sisi client."
      }
    ]
  }
});
