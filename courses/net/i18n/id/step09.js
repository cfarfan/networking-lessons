// Bahasa Indonesia: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "DNS lookup, langkah demi langkah",
    "summary": "Ana mengetik shop.example: laptopnya bertanya ke satu resolver, yang berjalan dari root ke TLD ke name server milik toko dan membawa pulang satu alamat.",
    "nodes": {
      "ana": {
        "label": "Laptop Ana",
        "sub": "stub resolver"
      },
      "res": {
        "label": "Recursive resolver",
        "sub": "198.51.100.53",
        "tag": "ISP"
      },
      "root": {
        "label": "Root server",
        "sub": "kenal semua TLD",
        "tag": "DNS"
      },
      "tld": {
        "label": "TLD .example",
        "sub": "tahu pengelola shop.example",
        "tag": "DNS"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "authoritative",
        "tag": "DNS"
      }
    },
    "edges": {
      "a-r": "pertanyaan",
      "r-a": "jawaban",
      "r-root": "tanya",
      "root-r": "referral",
      "r-tld": "tanya",
      "tld-r": "referral",
      "r-auth": "tanya",
      "auth-r": "jawaban"
    },
    "steps": [
      {
        "title": "Satu pertanyaan ke satu resolver",
        "text": [
          "Ana mengetik shop.example. Laptopnya hanya menjalankan <b>stub resolver</b> mungil: ia mengirim satu pertanyaan ke recursive resolver yang diberikan jaringannya, lalu menunggu.",
          "Belum ada apa pun di cache mana pun."
        ],
        "metrics": [
          {
            "label": "Cache",
            "value": "kosong"
          },
          {
            "label": "Berlalu",
            "value": "5 ms"
          }
        ],
        "flows": [
          "shop.example A?"
        ]
      },
      {
        "title": "Root menunjuk ke TLD",
        "text": [
          "Resolver mulai dari puncak. <b>Root server</b> tak tahu shop.example, tapi tahu siapa pengelola setiap top-level domain.",
          "Ia menjawab dengan referral: \"tanya server .example, ini nama dan alamatnya\"."
        ],
        "metrics": [
          {
            "label": "Berlalu",
            "value": "35 ms"
          }
        ],
        "flows": [
          "shop.example?",
          "ke .example"
        ]
      },
      {
        "title": "TLD menunjuk ke server toko",
        "text": [
          "<b>TLD server</b> untuk .example juga tak menyimpan alamat toko. Ia tahu name server mana yang didaftarkan toko: ns1.shop.example, di 203.0.113.53.",
          "Satu referral lagi, satu tingkat ke bawah."
        ],
        "metrics": [
          {
            "label": "Berlalu",
            "value": "65 ms"
          }
        ],
        "flows": [
          "shop.example?",
          "tanya ns1"
        ]
      },
      {
        "title": "Server authoritative menjawab",
        "text": [
          "ns1.shop.example bersifat <b>authoritative</b>: ia menyimpan record toko itu sendiri. Ia mengembalikan record A (IPv4) 203.0.113.10, dan record AAAA (IPv6) 2001:db8::10 kalau ditanya.",
          "Inilah jawaban sungguhan yang pertama."
        ],
        "metrics": [
          {
            "label": "Berlalu",
            "value": "95 ms"
          }
        ],
        "flows": [
          "shop.example A?",
          "203.0.113.10"
        ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Empat server, satu jawaban",
        "text": [
          "Resolver memberikan alamat itu ke Ana dan menyimpan salinannya. Laptopnya kini bisa membuka koneksi ke 203.0.113.10.",
          "Resolver yang melakukan semua perjalanan: itulah arti <b>recursive</b>. Ana cukup bertanya sekali."
        ],
        "takeaway": "Root → TLD → authoritative: masing-masing menunjuk ke berikutnya sampai ada yang tahu.",
        "subs": {
          "res": "198.51.100.53 · di-cache"
        },
        "metrics": [
          {
            "label": "Total",
            "value": "~100 ms"
          },
          {
            "label": "Server terlibat",
            "value": "4"
          }
        ],
        "flows": [
          "203.0.113.10"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Resolver dengan cache kosong mencari api.bank.example. Server mana yang sebenarnya mengembalikan IP address-nya?",
        "options": [
          "Root server",
          "TLD server .example",
          "Authoritative name server untuk bank.example",
          "Laptop Ana"
        ],
        "why": "Root dan TLD server hanya merujuk resolver ke bawah. Server authoritative untuk zone itulah yang menyimpan record-nya sendiri."
      },
      {
        "q": "Apa isi referral dari root server?",
        "options": [
          "IP address final",
          "Nama dan alamat server untuk tingkat berikutnya di bawah",
          "Error, karena root tak tahu nama itu"
        ],
        "why": "Referral berarti \"aku tak tahu, tapi server-server ini bertanggung jawab atas bagian nama itu\". Resolver mengikutinya."
      }
    ]
  },
  "dns-ttl": {
    "title": "Caching dan TTL",
    "summary": "shop.example pindah ke server baru: dengan TTL satu hari, sebagian pengunjung tetap ke alamat lama selama sehari; menurunkan TTL ke 300 s lebih dulu membuat peralihannya hanya beberapa menit.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "bertanya duluan"
      },
      "ben": {
        "label": "Ben",
        "sub": "sejam kemudian"
      },
      "res": {
        "label": "Cache resolver",
        "sub": "kosong",
        "tag": "resolver"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "A 203.0.113.10 · TTL 86.400",
        "tag": "DNS"
      },
      "old": {
        "label": "Server lama",
        "sub": "203.0.113.10",
        "tag": "server"
      },
      "new": {
        "label": "Server baru",
        "sub": "198.51.100.20",
        "tag": "server"
      }
    },
    "edges": {
      "ana-r": "lookup",
      "ben-r": "lookup",
      "r-auth": "tanya",
      "ana-old": "HTTPS",
      "ben-new": "HTTPS"
    },
    "steps": [
      {
        "title": "Setiap jawaban datang dengan TTL",
        "text": [
          "Ana mencari shop.example. Server authoritative menjawab 203.0.113.10 dengan <b>TTL</b> (time to live) 86.400 detik: satu hari.",
          "TTL memberi tahu setiap resolver berapa lama ia boleh memakai ulang jawaban itu tanpa bertanya lagi."
        ],
        "subs": {
          "res": "A 203.0.113.10 · sisa 86.400 s"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "86.400 s = 1 hari"
          }
        ],
        "flows": [
          "shop.example?",
          "tanya",
          "A + TTL"
        ]
      },
      {
        "title": "Cache hit: tak perlu ke atas",
        "text": [
          "Sejam kemudian Ben bertanya ke resolver yang sama. Resolver masih punya jawabannya, dengan sisa 82.800 s, dan membalas dalam sekitar 2 ms.",
          "<b>Cache hit</b> ini tak pernah sampai ke server authoritative. Caching-lah alasan DNS bisa menjawab miliaran lookup sehari."
        ],
        "subs": {
          "res": "A 203.0.113.10 · sisa 82.800 s"
        },
        "metrics": [
          {
            "label": "Waktu jawab",
            "value": "2 ms"
          },
          {
            "label": "Query ke atas",
            "value": "0"
          }
        ],
        "flows": [
          "shop.example?",
          "dari cache"
        ]
      },
      {
        "title": "Toko pindah; cache tak tahu",
        "text": [
          "Toko pindah ke server baru, 198.51.100.20, dan memperbarui record-nya. Resolver masih memegang jawaban lama sampai 23 jam lagi dan terus membagikannya.",
          "Penyebaran lambat inilah yang orang sebut <b>DNS propagation</b>: sebenarnya ini cache yang kedaluwarsa."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 86.400",
          "res": "A 203.0.113.10 (basi)"
        },
        "metrics": [
          {
            "label": "Basi hingga",
            "value": "24 jam"
          }
        ],
        "flows": [
          "IP lama",
          "ke IP lama"
        ]
      },
      {
        "title": "Solusinya: turunkan TTL dulu",
        "text": [
          "Lakukan berurutan. Sehari sebelum pindah, set TTL ke 300 s dan <b>tunggu TTL lama habis</b> agar setiap cache memegang yang pendek.",
          "Lalu ganti alamatnya. Cache mana pun paling banyak tertinggal 5 menit, dan Ben sampai di server baru."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 300",
          "res": "A 198.51.100.20 · sisa 300 s"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "300 s"
          },
          {
            "label": "Basi hingga",
            "value": "5 menit"
          }
        ],
        "flows": [
          "refresh",
          "IP baru",
          "ke IP baru"
        ]
      },
      {
        "title": "TTL pendek makan query",
        "text": [
          "Dengan 300 s, setiap resolver sibuk bertanya lagi tiap 5 menit: sampai 288 kali sehari alih-alih sekali, dan sebagian pengunjung menunggu lookup baru.",
          "Jadi rencana biasanya adalah TTL rendah <b>sementara</b> di sekitar perubahan, lalu naikkan lagi ke hitungan jam."
        ],
        "takeaway": "Perubahan butuh waktu hingga TTL lama untuk sampai ke semua orang. Turunkan sebelum pindah.",
        "metrics": [
          {
            "label": "TTL 86.400",
            "value": "1 query/hari"
          },
          {
            "label": "TTL 300",
            "value": "288 query/hari"
          }
        ],
        "flows": [
          "tiap 5 menit"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah record punya TTL 3.600 s. Kamu mengganti IP pukul 10:00. Sebuah resolver menyimpan jawaban lama pukul 09:50. Sampai kapan ia masih bisa mengembalikan IP lama?",
        "options": [
          "10:00",
          "10:50",
          "11:00",
          "Selamanya, sampai di-restart"
        ],
        "why": "Salinan di cache hidup selama satu TTL sejak diambil: 09:50 + 1 jam = 10:50."
      },
      {
        "q": "Kamu menurunkan TTL dari 1 hari ke 300 s dan memindahkan server 10 menit kemudian. Kenapa sebagian user masih ke server lama selama berjam-jam?",
        "options": [
          "Browser mengabaikan TTL",
          "Cache yang mengambil record sebelum perubahan masih memegang TTL lama 1 hari",
          "300 s terlalu pendek untuk dianggap valid"
        ],
        "why": "TTL pendek yang baru hanya berlaku setelah cache mengambil ulang. Kamu harus menunggu TTL lama habis sebelum yang rendah ada di mana-mana."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing dan DNSSEC",
    "summary": "Mallory di Wi-Fi kafe memalsukan jawaban DNS untuk shop.example; DNSSEC membuat resolver bisa menolak record palsu, dan DNS over HTTPS melindungi hop dari laptop Ana.",
    "nodes": {
      "ana": {
        "label": "Laptop Ana",
        "sub": "Wi-Fi kafe"
      },
      "wifi": {
        "label": "Wi-Fi kafe",
        "sub": "bersama, terbuka",
        "tag": "network"
      },
      "res": {
        "label": "Resolver",
        "sub": "198.51.100.53",
        "tag": "DNS"
      },
      "auth": {
        "label": "DNS shop.example",
        "sub": "asli: 203.0.113.10",
        "tag": "DNS"
      },
      "mal": {
        "label": "Mallory",
        "sub": "Wi-Fi kafe yang sama",
        "tag": "attacker"
      },
      "chain": {
        "label": "Rantai DNSSEC",
        "sub": "root → .example → shop"
      }
    },
    "edges": {
      "a-w": "query",
      "w-r": "query",
      "r-auth": "query",
      "m-a": "jawaban palsu",
      "m-r": "jawaban palsu",
      "c-r": "verifikasi"
    },
    "steps": [
      {
        "title": "Query DNS biasa, terbuka",
        "text": [
          "Ana ada di Wi-Fi kafe dan mencari shop.example. DNS klasik adalah satu packet UDP tak terenkripsi di tiap arah.",
          "Laptopnya memilih <b>transaction ID</b> acak 16 bit dan source port acak, lalu menerima balasan pertama yang cocok dengan keduanya."
        ],
        "metrics": [
          {
            "label": "Terenkripsi",
            "value": "tidak"
          },
          {
            "label": "Transaction ID",
            "value": "16 bit"
          }
        ],
        "flows": [
          "id 0x5c21",
          "id 0x5c21",
          "A?"
        ]
      },
      {
        "title": "Mallory menjawab duluan",
        "text": [
          "Mallory, di Wi-Fi yang sama, melihat query itu, termasuk ID-nya. Ia langsung membalas shop.example = 192.0.2.66, server miliknya, dan mengalahkan jawaban asli dengan selisih puluhan milidetik.",
          "Laptop Ana menerimanya. Itulah <b>DNS spoofing</b>."
        ],
        "subs": {
          "ana": "shop.example = 192.0.2.66 ✗"
        },
        "flows": [
          "id 0x5c21",
          "192.0.2.66"
        ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Meracuni seluruh cache",
        "text": [
          "Mallory juga bisa membidik resolver: membanjirinya dengan jawaban palsu, menebak ID dan port, saat resolver menunggu jawaban asli. Sekali kena, jawaban palsu itu tinggal di cache-nya selama TTL penuh.",
          "<b>Cache poisoning</b> itu menyesatkan semua orang yang memakai resolver tersebut."
        ],
        "subs": {
          "res": "di-cache: 192.0.2.66 ✗"
        },
        "metrics": [
          {
            "label": "Tebakan",
            "value": "ribuan"
          },
          {
            "label": "Korban",
            "value": "semua user"
          }
        ],
        "flows": [
          "tebak"
        ]
      },
      {
        "title": "DNSSEC: record bertanda tangan",
        "text": [
          "Dengan <b>DNSSEC</b>, toko menandatangani record-nya. Zone .example menjamin key milik toko, dan root menjamin .example.",
          "Resolver yang memvalidasi mengecek rantai itu sampai ke root key yang ia percayai. Record Mallory tak punya tanda tangan valid, jadi dibuang."
        ],
        "takeaway": "DNSSEC membuktikan jawaban itu asli. DNSSEC tidak menyembunyikannya.",
        "subs": {
          "res": "memvalidasi · 203.0.113.10 ✓"
        },
        "flows": [
          "palsu",
          "cek sig"
        ],
        "callout": "tak ada tanda tangan valid → ditolak"
      },
      {
        "title": "Hop di kafe: DNS over HTTPS",
        "text": [
          "Resolver kini memvalidasi, tapi hop dari laptop Ana masih UDP biasa. <b>DNS over HTTPS</b> memasukkan query-nya ke dalam koneksi TLS ke resolver.",
          "Mallory tak bisa membaca maupun memalsukannya, dan kafe tak bisa melihat nama apa saja yang dicari Ana."
        ],
        "takeaway": "DNSSEC: apakah jawabannya asli? DoH: bisakah jaringan melihat atau mengubahnya? Dua masalah berbeda.",
        "subs": {
          "ana": "shop.example = 203.0.113.10 ✓",
          "wifi": "hanya melihat TLS"
        },
        "labels": {
          "a-w": "HTTPS :443",
          "w-r": "HTTPS :443"
        },
        "flows": [
          "terenkripsi",
          "terenkripsi",
          "palsu ✗"
        ],
        "callout": "tak bisa baca atau palsukan TLS"
      }
    ],
    "quiz": [
      {
        "q": "Sebuah perusahaan memasang DNSSEC di zone-nya. Apa yang dicegahnya?",
        "options": [
          "Wi-Fi kafe melihat nama yang dicari karyawan",
          "Resolver yang memvalidasi menerima record palsu untuk zone itu",
          "Semua situs phishing",
          "DNS lookup yang lambat"
        ],
        "why": "DNSSEC menambahkan tanda tangan yang dicek resolver yang memvalidasi. DNSSEC tidak mengenkripsi query; itu tugas DoH atau DoT."
      },
      {
        "q": "Kenapa transaction ID acak + source port acak membuat cache poisoning off-path lebih sulit?",
        "options": [
          "Penyerang harus menebak kedua nilai agar cocok dengan query asli",
          "Itu mengenkripsi jawabannya",
          "Itu memperpendek TTL"
        ],
        "why": "Balasan palsu hanya dihitung kalau cocok dengan ID dan port query. Mengacak keduanya melipatgandakan jumlah tebakan yang dibutuhkan."
      }
    ]
  }
});
