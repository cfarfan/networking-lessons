// Bahasa Indonesia: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP memberimu alamat",
    "summary": "Laptop Ana bergabung ke Wi-Fi kafe tanpa alamat; empat message DHCP (Discover, Offer, Request, Ack) memberinya IP address, mask, gateway, dan server DNS selama 24 jam.",
    "nodes": {
      "ana": {
        "label": "Laptop Ana",
        "sub": "IP: tidak ada (0.0.0.0)"
      },
      "srv": {
        "label": "Router kafe",
        "sub": "server DHCP · 192.168.50.1"
      },
      "lease": {
        "label": "Lease",
        "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 jam"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Sudah di Wi-Fi, tapi tanpa alamat",
        "text": [
          "Ana bergabung ke Wi-Fi kafe. Laptopnya sudah bisa mengirim frame, tapi belum punya IP address, gateway, maupun server DNS.",
          "Semua itu ia dapat dari <b>DHCP</b> (Dynamic Host Configuration Protocol), biasanya dijalankan oleh router kafe."
        ],
        "metrics": [
          {
            "label": "IP address",
            "value": "tidak ada"
          },
          {
            "label": "Gateway / DNS",
            "value": "tak diketahui"
          }
        ]
      },
      {
        "title": "1. Discover: \"Ada server DHCP?\"",
        "text": [
          "Laptop tak tahu harus bertanya ke siapa, jadi ia mem-broadcast <b>DHCPDISCOVER</b> dari 0.0.0.0 port 68 ke 255.255.255.255 port 67.",
          "Ia menyertakan MAC address-nya, agar jawabannya bisa menemukan jalan kembali."
        ],
        "flows": [
          "DISCOVER"
        ],
        "callout": "dari 0.0.0.0:68 ke 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Kamu boleh pakai .23\"",
        "text": [
          "Router memilih alamat kosong dari pool-nya dan mengirim <b>DHCPOFFER</b>: 192.168.50.23, mask /24, gateway 192.168.50.1, DNS 192.168.50.1, lease 24 jam."
        ],
        "metrics": [
          {
            "label": "Pool",
            "value": ".20 – .200"
          }
        ],
        "flows": [
          "OFFER .23"
        ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 jam"
      },
      {
        "title": "3. Request: \"Aku ambil\"",
        "text": [
          "Laptop menjawab dengan <b>DHCPREQUEST</b> untuk 192.168.50.23, masih berupa broadcast.",
          "Broadcast penting saat beberapa server DHCP memberi tawaran: yang tidak dipilih mendengarnya dan mengembalikan tawarannya ke pool."
        ],
        "flows": [
          "REQUEST .23"
        ]
      },
      {
        "title": "4. Ack: \"Milikmu selama 24 jam\"",
        "text": [
          "Router mencatat <b>lease</b> itu dan mengonfirmasi dengan DHCPACK.",
          "Laptop mengatur dirinya: alamat 192.168.50.23/24, default gateway .1, DNS .1. Empat message, jauh di bawah satu detik."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": {
          "ana": "IP: 192.168.50.23/24"
        },
        "metrics": [
          {
            "label": "IP address",
            "value": "192.168.50.23"
          },
          {
            "label": "Lease",
            "value": "24 jam"
          }
        ],
        "flows": [
          "catat",
          "ACK"
        ]
      },
      {
        "title": "Lease diperpanjang, atau habis",
        "text": [
          "Alamat itu <b>disewa</b>, bukan dimiliki. Setelah 12 jam (separuh lease) laptop meminta router langsung untuk memperpanjangnya: satu Request, satu Ack.",
          "Kalau Ana pergi dan tak pernah memperpanjang, lease-nya habis dan .23 kembali ke pool untuk pelanggan berikutnya."
        ],
        "takeaway": "DHCP membagikan alamat, mask, gateway, dan DNS, dengan batas waktu.",
        "subs": {
          "lease": "192.168.50.23 · diperpanjang · 24 jam lagi"
        },
        "metrics": [
          {
            "label": "Perpanjang di",
            "value": "12 jam (50%)"
          }
        ],
        "flows": [
          "REQUEST (renew)",
          "ACK"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kenapa message DHCP pertama berupa broadcast?",
        "options": [
          "Untuk menghemat baterai",
          "Laptop belum punya alamat dan tak tahu alamat server",
          "Broadcast dienkripsi",
          "Router hanya menjawab broadcast"
        ],
        "why": "Tanpa konfigurasi IP, satu-satunya cara mencapai server yang belum dikenal di link adalah mengirim ke semua."
      },
      {
        "q": "Mana yang biasanya TIDAK diberikan DHCP ke laptop?",
        "options": [
          "IP address dan mask-nya",
          "Default gateway-nya",
          "Server DNS-nya",
          "MAC address-nya"
        ],
        "why": "MAC address sudah tertanam di kartu jaringan. DHCP memberikan pengaturan level IP: alamat, mask, gateway, dan DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: banyak perangkat di balik satu alamat",
    "summary": "Lima perangkat sebuah keluarga berbagi satu alamat IPv4 publik: router rumah menulis ulang alamat dan port asal yang keluar, menyimpan tabel untuk memetakan balasan, dan membuang yang tak punya entri.",
    "nodes": {
      "ana": {
        "label": "Laptop Ana",
        "sub": "192.168.1.20"
      },
      "fam": {
        "label": "4 perangkat lain",
        "sub": "HP, TV, NAS .50"
      },
      "rtr": {
        "label": "Router rumah",
        "sub": "publik 203.0.113.7"
      },
      "tbl": {
        "label": "Tabel NAT",
        "sub": "(kosong)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "scan": {
        "label": "Orang di luar",
        "sub": "orang asing memindai"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Lima perangkat, satu alamat publik",
        "text": [
          "Sebuah keluarga punya lima perangkat online. ISP mereka memberi satu alamat IPv4 publik, 203.0.113.7.",
          "Di dalam, perangkat memakai <b>alamat privat</b> seperti 192.168.1.20. Alamat itu dipakai ulang di jutaan rumah, jadi internet tidak me-route-nya."
        ],
        "metrics": [
          {
            "label": "Perangkat",
            "value": "5"
          },
          {
            "label": "IPv4 publik",
            "value": "1"
          }
        ]
      },
      {
        "title": "Keluar: tulis ulang asalnya",
        "text": [
          "Laptop Ana mengirim dari 192.168.1.20:51000 ke toko. Router menukar asalnya dengan miliknya sendiri: 203.0.113.7:40001.",
          "Ia mencatat pasangan itu di <b>tabel NAT</b>. Inilah network address (and port) translation."
        ],
        "subs": {
          "tbl": "40001 ↔ 192.168.1.20:51000"
        },
        "flows": [
          "dari .20:51000",
          "catat",
          "dari 203.0.113.7:40001"
        ]
      },
      {
        "title": "Balasan dipetakan kembali",
        "text": [
          "Toko menjawab ke 203.0.113.7:40001; ia tak pernah melihat alamat privat Ana. Router mencari port 40001 di tabel.",
          "Router menulis ulang tujuannya kembali ke 192.168.1.20:51000 dan meneruskannya ke dalam. Bagi kedua sisi, semuanya <b>berjalan</b> saja."
        ],
        "flows": [
          "ke 203.0.113.7:40001",
          "lookup",
          "ke .20:51000"
        ]
      },
      {
        "title": "Semua berbagi alamat lewat port",
        "text": [
          "HP dan TV keluar dengan cara yang sama, setiap koneksi mendapat port publiknya sendiri: 40002, 40003, dan seterusnya.",
          "Satu alamat menyediakan sekitar 64.000 port, lebih dari cukup untuk satu rumah. Tabel menyimpan satu entri per <b>koneksi</b>."
        ],
        "subs": {
          "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311"
        },
        "metrics": [
          {
            "label": "Entri",
            "value": "3"
          },
          {
            "label": "Port per IP",
            "value": "~64.000"
          }
        ],
        "flows": [
          "Ana",
          "TV, HP",
          "semua dari 203.0.113.7"
        ]
      },
      {
        "title": "Masuk tanpa diminta: tak ada entri, dibuang",
        "text": [
          "Orang asing mengirim packet ke 203.0.113.7 port 22. Tak ada yang di dalam memulai percakapan itu, jadi tabelnya <b>tak punya entri</b>.",
          "Router tak tahu packet itu untuk perangkat mana, jadi ia membuangnya. Sebagai efek samping, NAT memblokir koneksi masuk yang baru."
        ],
        "flows": [
          "ke :22",
          "tak cocok"
        ],
        "callout": "port 22? tak ada entri → buang"
      },
      {
        "title": "Port forwarding: entri tetap",
        "text": [
          "Untuk mengakses NAS keluarga dari luar, mereka menambahkan <b>port forward</b>: apa pun yang tiba di 203.0.113.7:8080 diteruskan ke 192.168.1.50:80.",
          "Sekarang packet masuk ke port 8080 punya entri, dan bisa masuk."
        ],
        "takeaway": "NAT menulis ulang alamat saat keluar dan menyimpan tabel untuk balasan; yang masuk butuh entri yang cocok.",
        "subs": {
          "tbl": "tetap: 8080 → 192.168.1.50:80",
          "scan": "Ana, dari kantor"
        },
        "flows": [
          "ke :8080",
          "ke .50:80"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah balasan tiba di router rumah untuk 203.0.113.7:40002. Bagaimana router tahu perangkat mana yang menerimanya?",
        "options": [
          "Ia mem-broadcast-nya ke semua perangkat",
          "Ia mencari port 40002 di tabel NAT-nya",
          "Packet itu membawa alamat privat di dalamnya",
          "Ia bertanya ke ISP"
        ],
        "why": "Port publik itu ditetapkan saat perangkat mengirim packet pertamanya; tabel memetakannya kembali ke alamat dan port privat."
      },
      {
        "q": "Kenapa orang asing di internet tak bisa membuka koneksi ke laptop di balik NAT (tanpa port forwarding)?",
        "options": [
          "Alamat privat dienkripsi",
          "Router tak punya entri tabel untuk koneksi masuk yang tak dimulai siapa pun di dalam",
          "Laptop menolak semua koneksi",
          "ISP memblokir port 22 di mana-mana"
        ],
        "why": "Entri NAT dibuat oleh traffic keluar. Packet masuk yang baru tak cocok dengan apa pun, jadi router tak bisa mengantarnya."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, dan kenapa server rumahmu tak bisa diakses",
    "summary": "Port forward Ana ke kamera rumahnya tak berguna karena ISP-nya menambah NAT kedua; STUN dan hole punching tetap membuat kamera dan HP-nya terhubung langsung.",
    "nodes": {
      "cam": {
        "label": "Kamera rumah",
        "sub": "192.168.1.50"
      },
      "home": {
        "label": "Router rumah",
        "sub": "WAN 100.64.12.34"
      },
      "cg": {
        "label": "CGNAT ISP",
        "sub": "publik 203.0.113.7"
      },
      "ana": {
        "label": "HP Ana",
        "sub": "di kantor, 4G"
      },
      "stun": {
        "label": "Server STUN",
        "sub": "bilang apa yang dilihat"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Port forward yang tak berguna",
        "text": [
          "Ana memasang <b>port forward</b> di router rumahnya: port 8080 → kamera. Dari kantor, HP-nya mencoba terhubung ke alamat rumahnya.",
          "Tak ada yang menjawab. Aturan di router rumah sudah benar, jadi di mana packet-nya mati?"
        ],
        "metrics": [
          {
            "label": "Kamera terjangkau",
            "value": "tidak"
          }
        ],
        "flows": [
          "konek?"
        ]
      },
      {
        "title": "Alamat \"publik\" router-mu tidak publik",
        "text": [
          "Alamat luar router rumah adalah 100.64.12.34. Itu ada di 100.64.0.0/10, blok yang dicadangkan untuk pemakaian internal ISP.",
          "ISP kehabisan alamat IPv4, jadi ia menaruh ribuan rumah di balik NAT kedua miliknya sendiri: <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [
          {
            "label": "Rumah per IP publik",
            "value": "puluhan"
          }
        ],
        "callout": "100.64.12.34: ruang bersama, tak bisa di-route"
      },
      {
        "title": "Yang masuk mati di NAT pertama",
        "text": [
          "Packet dari HP sampai ke alamat publik CGNAT. CGNAT tak punya entri tabel untuknya, dan Ana tak bisa menambahkannya: kotak itu milik ISP.",
          "Packet dibuang satu NAT sebelum router rumahnya sempat melihatnya. Forward-nya berada <b>satu lapis terlalu dalam</b>."
        ],
        "flows": [
          "ke 203.0.113.7:8080"
        ],
        "callout": "tak ada entri → buang"
      },
      {
        "title": "Yang keluar tetap jalan, lewat kedua NAT",
        "text": [
          "Keluar tidak masalah. Saat kamera mengirim packet, setiap NAT menambah entri: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Balasan ke alamat dan port publik <b>itu</b> bisa masuk kembali. Kuncinya: mulai dari dalam."
        ],
        "subs": {
          "cg": "203.0.113.7:62001 → rumah"
        },
        "flows": [
          "dari :5000",
          "dari :41000"
        ]
      },
      {
        "title": "STUN: \"aku terlihat seperti apa dari luar?\"",
        "text": [
          "Kamera bertanya ke server <b>STUN</b> di internet: \"alamat dan port apa yang kamu lihat dariku?\" Jawabannya: 203.0.113.7:62001.",
          "HP melakukan hal yang sama lewat NAT operatornya sendiri. Server aplikasi kamera memberikan alamat dan port publik masing-masing sisi ke sisi lainnya."
        ],
        "flows": [
          "siapa aku?",
          "203.0.113.7:62001",
          "siapa aku?"
        ]
      },
      {
        "title": "Hole punching: keduanya kirim bersamaan",
        "text": [
          "Sekarang kamera dan HP saling mengirim packet ke alamat publik lawannya <b>di saat yang sama</b>. Setiap packet keluar membuka entri di NAT-nya sendiri.",
          "Jadi saat packet dari sisi lain tiba, ia cocok dan bisa masuk: koneksi langsung. Kalau NAT-nya terlalu ketat, aplikasi beralih ke relay server (TURN)."
        ],
        "takeaway": "Di balik CGNAT tak ada yang bisa masuk; kedua sisi keluar bersamaan sebagai gantinya.",
        "metrics": [
          {
            "label": "Kamera terjangkau",
            "value": "ya, langsung"
          }
        ],
        "flows": [
          "punch",
          null,
          "video",
          "punch"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Router-mu menunjukkan alamat WAN 100.72.5.9. Apa artinya?",
        "options": [
          "Kamu punya alamat IPv4 publik",
          "ISP-mu memakai CGNAT: kamu ada di balik NAT kedua",
          "Router-mu salah konfigurasi",
          "Kamu memakai IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) adalah ruang alamat bersama untuk carrier-grade NAT, jadi ISP menerjemahkan lagi sebelum ke internet."
      },
      {
        "q": "Kenapa hole punching butuh kedua sisi mengirim di waktu yang hampir sama?",
        "options": [
          "Untuk menggandakan kecepatan",
          "Packet keluar dari tiap sisi membuat entri NAT yang membiarkan packet dari sisi lain masuk",
          "Server STUN hanya menjawab berpasangan",
          "Untuk mengenkripsi koneksi"
        ],
        "why": "NAT hanya menerima packet masuk yang cocok dengan entri buatan traffic keluar, jadi tiap sisi harus mengirim dulu untuk membuka pintunya sendiri."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: kenapa, dan apa yang berubah",
    "summary": "ISP memberi rumah sebuah /56 IPv6; setiap perangkat mengatur alamat global-nya sendiri dengan SLAAC, NAT hilang, dan firewall router tetap harus memblokir traffic tak diundang.",
    "nodes": {
      "isp": {
        "label": "ISP",
        "sub": "membagikan /56"
      },
      "rtr": {
        "label": "Router rumah",
        "sub": "menunggu prefix"
      },
      "ana": {
        "label": "Laptop Ana",
        "sub": "belum ada IPv6"
      },
      "srv": {
        "label": "shop.example",
        "sub": "2001:db8:5::10"
      },
      "scan": {
        "label": "Orang asing",
        "sub": "mencoba masuk"
      }
    },
    "edges": {
      "i-r": "prefix"
    },
    "steps": [
      {
        "title": "IPv4 sudah habis",
        "text": [
          "IPv4 punya alamat 32 bit, sekitar 4,3 miliar, dan registry regional membagikan blok bebas terakhirnya antara 2011 dan 2019. NAT dan CGNAT adalah akal-akalannya.",
          "<b>IPv6</b> memakai alamat 128 bit: sekitar 3,4 × 10³⁸, cukup agar tak perlu dijatah lagi."
        ],
        "metrics": [
          {
            "label": "IPv4",
            "value": "2³² ≈ 4,3 × 10⁹"
          },
          {
            "label": "IPv6",
            "value": "2¹²⁸ ≈ 3,4 × 10³⁸"
          }
        ]
      },
      {
        "title": "ISP memberi rumah sebuah /56",
        "text": [
          "Alih-alih satu alamat, ISP mendelegasikan satu blok utuh ke router rumah: <code>2001:db8:4a00:1200::/56</code>.",
          "Router bisa memotongnya menjadi 256 <b>subnet /64</b>, satu per jaringan di rumah. Satu /64 saja punya 2⁶⁴ alamat."
        ],
        "subs": {
          "rtr": "2001:db8:4a00:1200::/56"
        },
        "metrics": [
          {
            "label": "Subnet untuk rumah",
            "value": "256 × /64"
          }
        ],
        "flows": [
          "/56"
        ]
      },
      {
        "title": "SLAAC: perangkat mengatur dirinya sendiri",
        "text": [
          "Router mengumumkan \"link ini <code>2001:db8:4a00:1201::/64</code>\" dalam router advertisement. Laptop Ana menambahkan interface ID 64 bit miliknya sendiri, biasanya acak.",
          "Itulah <b>SLAAC</b> (stateless address autoconfiguration): tak perlu server DHCP."
        ],
        "subs": {
          "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14"
        },
        "flows": [
          "prefix …:1201::/64"
        ]
      },
      {
        "title": "Setiap perangkat punya alamat global",
        "text": [
          "Alamat laptop itu <b>global</b>: toko melihat persis alamat itu, dan balasannya langsung kembali. Tanpa translasi, tanpa tabel NAT.",
          "Dua perangkat bisa terhubung langsung, tanpa trik STUN atau hole punching."
        ],
        "metrics": [
          {
            "label": "NAT",
            "value": "tidak ada"
          }
        ],
        "flows": [
          "dari …:7b14",
          "alamat sama",
          "balasan"
        ]
      },
      {
        "title": "Tapi kamu tetap butuh firewall",
        "text": [
          "Tanpa NAT, tak ada yang menghalangi orang asing mengirim ke alamat laptop. Jadi router rumah menjalankan <b>stateful firewall</b>: balasan untuk koneksi yang dimulai dari dalam diizinkan, koneksi masuk yang baru diblokir secara bawaan."
        ],
        "takeaway": "NAT tak pernah jadi fitur keamanan; firewall-lah fitur keamanannya.",
        "subs": {
          "rtr": "firewall: masuk diblokir"
        },
        "flows": [
          "ke …:7b14"
        ],
        "callout": "bukan balasan apa pun → blokir"
      },
      {
        "title": "Dual stack: keduanya sekaligus",
        "text": [
          "Peralihannya bertahap. Sebagian besar perangkat menjalankan <b>dual stack</b>: alamat IPv4 dan alamat IPv6 berdampingan.",
          "DNS mengembalikan keduanya (record A dan AAAA), dan perangkat memilih IPv6 kalau berfungsi. Saat ini sebagian besar traffic ke situs besar, hampir separuhnya, sudah lewat IPv6."
        ],
        "takeaway": "IPv6: alamat raksasa, konfigurasi mandiri, tanpa NAT; tetap pakai firewall; untuk sekarang jalankan keduanya.",
        "subs": {
          "rtr": "IPv6 /56 + NAT IPv4",
          "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20"
        },
        "flows": [
          "IPv6",
          "IPv4 (NAT)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah rumah menerima prefix IPv6 /56. Berapa subnet /64 yang bisa dibuat?",
        "options": [
          "8",
          "56",
          "256",
          "65.536"
        ],
        "why": "Dari /56 ke /64 ada 8 bit lagi: 2⁸ = 256 subnet."
      },
      {
        "q": "Dengan IPv6 tanpa NAT, apa yang mencegah orang asing terhubung ke laptopmu?",
        "options": [
          "Tidak ada; alamat IPv6 itu rahasia",
          "Stateful firewall di router, yang memblokir koneksi masuk baru secara bawaan",
          "SLAAC menolaknya",
          "Alamat IPv6 terlalu panjang untuk dipindai, jadi tak perlu perlindungan"
        ],
        "why": "Secara prinsip setiap perangkat bisa dijangkau; firewall yang hanya mengizinkan balasan untuk koneksi keluar-lah yang menjauhkan traffic tak diundang."
      }
    ]
  }
});
