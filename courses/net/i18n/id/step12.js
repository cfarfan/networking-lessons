// Bahasa Indonesia: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs REST, dan apa yang ditambahkan jaringan",
    "summary": "Service checkout menagih kartu lewat service payments; balasan yang hilang dan retry buta membuat pelanggan ditagih dua kali, sampai idempotency key membuat retry aman.",
    "nodes": {
      "style": {
        "label": "RPC: payments.Charge(881, 40)",
        "sub": "REST: POST /charges {order: 881}"
      },
      "checkout": {
        "label": "Service checkout",
        "sub": "pesanan 881 · $40"
      },
      "pay": {
        "label": "Service payments",
        "sub": "menagih kartu"
      },
      "db": {
        "label": "Tabel charges",
        "sub": "kosong"
      }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "hasil",
      "p-d": "insert"
    },
    "steps": [
      {
        "title": "Panggilan yang terlihat lokal",
        "text": [
          "Checkout perlu menagih $40 untuk pesanan 881. Dengan <b>RPC</b> (remote procedure call), kodenya berbunyi <code>payments.Charge(881, 40)</code>, seolah fungsi itu ada di program yang sama.",
          "REST menyatakan hal yang sama sebagai resource: <code>POST /charges</code>. Bagaimanapun, request-nya menyeberangi jaringan."
        ],
        "metrics": [
          {
            "label": "Panggilan lokal",
            "value": "~50 ns"
          },
          {
            "label": "Panggilan jaringan",
            "value": "~2 ms"
          }
        ],
        "flows": [
          "Charge",
          "ok"
        ]
      },
      {
        "title": "Balasannya hilang",
        "text": [
          "Kali ini payments menagih kartu dan menyimpannya, tapi balasannya hilang di jalan pulang. Setelah <b>timeout</b> 2 s, checkout berhenti menunggu.",
          "Apakah request-nya hilang, payments lambat, atau balasannya lenyap? Dari sisi checkout, ketiganya terlihat persis sama."
        ],
        "subs": {
          "db": "pesanan 881: $40"
        },
        "metrics": [
          {
            "label": "Timeout",
            "value": "2 s"
          }
        ],
        "flows": [
          "Charge",
          "$40",
          "ok (hilang)"
        ],
        "callout": "timeout setelah 2 s: sudah ditagih atau belum?"
      },
      {
        "title": "Retry buta menagih dua kali",
        "text": [
          "Checkout mengulang panggilan yang sama. Payments tak punya cara untuk tahu itu ulangan, jadi ia menagih kartu lagi.",
          "Fungsi lokal berjalan sekali; fungsi remote bisa berjalan <b>nol, satu, atau dua kali</b>. Pelanggan kini membayar $80."
        ],
        "subs": {
          "db": "pesanan 881: $40, $40"
        },
        "metrics": [
          {
            "label": "Ditagih",
            "value": "$80"
          }
        ],
        "flows": [
          "retry",
          "$40 lagi",
          "ok"
        ]
      },
      {
        "title": "Idempotency key membuat retry aman",
        "text": [
          "Sekarang checkout membuat <b>idempotency key</b> unik, 7f3c, sekali per pesanan, dan mengirimnya di setiap percobaan.",
          "Payments menyimpan key itu bersama hasilnya. Saat retry tiba dengan 7f3c lagi, ia mengembalikan hasil yang tersimpan dan tak menagih apa pun."
        ],
        "subs": {
          "db": "7f3c → pesanan 881: $40"
        },
        "labels": {
          "c-p": "Charge + key"
        },
        "metrics": [
          {
            "label": "Ditagih",
            "value": "$40"
          }
        ],
        "flows": [
          "retry · key 7f3c",
          "7f3c pernah?",
          "hasil sama"
        ]
      },
      {
        "title": "Retry dengan backoff, dalam batas",
        "text": [
          "Retry sebaiknya menunggu makin lama setiap kali, sekitar 100 ms, 200 ms, lalu 400 ms dengan sedikit keacakan, dan berhenti setelah 3 retry. Itulah <b>backoff</b>.",
          "Itu memberi service yang sedang kesulitan ruang untuk pulih alih-alih terus digempur."
        ],
        "takeaway": "Panggilan remote bisa timeout, gagal di tengah, atau berjalan dua kali: pasang timeout, retry dengan backoff, dan buat retry idempotent.",
        "metrics": [
          {
            "label": "Backoff",
            "value": "100 → 200 → 400 ms"
          },
          {
            "label": "Retry maks",
            "value": "3"
          }
        ],
        "flows": [
          "coba 1",
          "coba 2 (+100 ms)",
          "ok"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Panggilan \"kirim label pengiriman\" timeout. Apa yang sebenarnya diketahui pemanggil?",
        "options": [
          "Label-nya tidak terkirim",
          "Label-nya terkirim",
          "Tak ada yang pasti: bisa sudah berjalan, bisa belum",
          "Jaringannya mati"
        ],
        "why": "Timeout hanya berarti tak ada balasan tepat waktu. Request-nya bisa hilang, masih berjalan, atau sudah selesai dengan balasan yang hilang."
      },
      {
        "q": "Request mana yang aman di-retry buta tanpa idempotency key?",
        "options": [
          "POST /charges (tagih $40)",
          "GET /orders/881",
          "POST /emails (kirim struk)",
          "POST /transfers ($100 ke Ben)"
        ],
        "why": "Membaca pesanan tak mengubah apa pun, jadi menjalankannya dua kali tak berbahaya. Tagihan, email, dan transfer mengulang efeknya setiap kali dijalankan."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Service order memanggil inventory, yang memanggil pricing: satu kontrak .proto, kode yang di-generate, message biner ringkas lewat HTTP/2, dan deadline 300 ms yang ikut bersama panggilan.",
    "nodes": {
      "proto": {
        "label": "inventory.proto",
        "sub": "service Inventory { rpc Reserve }",
        "tag": "contract"
      },
      "order": {
        "label": "Service order",
        "sub": "ditulis dalam Go"
      },
      "inv": {
        "label": "Inventory",
        "sub": "ditulis dalam Java"
      },
      "price": {
        "label": "Pricing",
        "sub": "ditulis dalam Python"
      },
      "shapes": {
        "label": "unary · server stream",
        "sub": "client stream · bidi stream"
      },
      "browser": {
        "label": "Browser Ana",
        "sub": "shop.example"
      },
      "proxy": {
        "label": "Proxy gRPC-Web",
        "sub": "penerjemah untuk browser"
      }
    },
    "edges": {
      "pr-o": "client stub",
      "pr-i": "kode server",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Mulai dari kontraknya",
        "text": [
          "Tim-tim menulis satu <b>file .proto</b>: service Inventory, method <code>Reserve</code>-nya, dan field persis untuk request dan balasannya.",
          "Sebuah compiler, <code>protoc</code>, men-generate client stub dalam Go dan kerangka server dalam Java. Tak ada yang menulis kode jaringan dengan tangan."
        ],
        "metrics": [
          {
            "label": "Bahasa",
            "value": "Go, Java, Python"
          }
        ],
        "flows": [
          "generate",
          "generate"
        ]
      },
      {
        "title": "Panggilan unary: biner lewat HTTP/2",
        "text": [
          "Order memanggil <code>Reserve(sku \"A-42\", qty 2)</code>. Request-nya di-encode sebagai <b>Protobuf</b>: 8 byte, sementara JSON yang sama akan 22.",
          "Ia berjalan sebagai satu stream di koneksi HTTP/2 yang berumur panjang, jadi ratusan panggilan berbagi koneksi itu sekaligus."
        ],
        "metrics": [
          {
            "label": "Protobuf",
            "value": "8 byte"
          },
          {
            "label": "JSON",
            "value": "22 byte"
          }
        ],
        "flows": [
          "Reserve",
          "balasan"
        ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 byte)"
      },
      {
        "title": "Empat bentuk panggilan",
        "text": [
          "Tidak setiap panggilan berupa satu request, satu balasan. Pricing menawarkan <code>WatchPrice</code>, sebuah <b>server stream</b>: satu request, lalu message baru setiap kali harga berubah.",
          "gRPC juga punya client stream (banyak message naik, satu balasan) dan stream dua arah, semuanya di koneksi HTTP/2 yang sama."
        ],
        "labels": {
          "i-p": "WatchPrice"
        },
        "flows": [
          "WatchPrice",
          "$19.90",
          "$18.50"
        ]
      },
      {
        "title": "Deadline ikut bersama panggilan",
        "text": [
          "Order memberi seluruh rantai <b>deadline</b> 300 ms. Inventory menghabiskan 120 ms, lalu memanggil pricing dengan sisa 180 ms saja.",
          "Pricing sedang lambat hari ini. Di 300 ms, setiap hop mendapat DEADLINE_EXCEEDED dan berhenti mengerjakan jawaban yang tak lagi ditunggu siapa pun."
        ],
        "subs": {
          "price": "lambat: 250 ms"
        },
        "labels": {
          "i-p": "GetPrice"
        },
        "metrics": [
          {
            "label": "Deadline",
            "value": "300 ms"
          },
          {
            "label": "Sisa untuk pricing",
            "value": "180 ms"
          }
        ],
        "flows": [
          "300 ms",
          "sisa 180 ms",
          "DEADLINE_EXCEEDED",
          "DEADLINE_EXCEEDED"
        ]
      },
      {
        "title": "Browser butuh penerjemah",
        "text": [
          "Kode browser tak bisa mengendalikan frame dan trailer HTTP/2 seperti yang dibutuhkan gRPC. Jadi browser Ana bicara <b>gRPC-Web</b> ke sebuah proxy, yang mengubahnya jadi gRPC asli.",
          "gRPC-Web tak punya client stream maupun stream dua arah; untuk saluran dua arah di browser, WebSocket tetap pilihan yang biasa."
        ],
        "takeaway": "gRPC: kontrak .proto, kode yang di-generate, message biner di HTTP/2, deadline yang menjalar.",
        "flows": [
          "gRPC-Web",
          "gRPC",
          "balasan"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah gateway memanggil service A dengan deadline 500 ms. A bekerja 350 ms, lalu memanggil B. Berapa lama B boleh berjalan sebelum deadline terlewati?",
        "options": [
          "500 ms",
          "Sekitar 150 ms",
          "350 ms",
          "Tak terbatas: B punya deadline sendiri"
        ],
        "why": "Deadline adalah titik waktu yang dipakai bersama oleh seluruh rantai. Hanya sisa 150 ms yang tersedia saat B dipanggil."
      },
      {
        "q": "Kenapa halaman web memakai gRPC-Web lewat proxy alih-alih memanggil server gRPC langsung?",
        "options": [
          "Browser tak bisa mengirim data biner",
          "API browser tak memberi kendali HTTP/2 tingkat rendah (frame, trailer) yang dibutuhkan gRPC",
          "gRPC hanya jalan lewat UDP",
          "Protobuf tak bisa di-parse di JavaScript"
        ],
        "why": "fetch dan XHR menyembunyikan framing dan trailer HTTP/2. Proxy menjembatani format yang ramah browser ke gRPC asli."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schema yang berkembang: Protobuf vs Thrift",
    "summary": "Selama rolling deploy, v1 dan v2 dari dua service bertukar message pesanan; field bernomor membuat kode lama dan baru bisa saling membaca, sampai ada yang memakai ulang sebuah nomor.",
    "nodes": {
      "schema": {
        "label": "order.proto",
        "sub": "id = 1 · qty = 2",
        "tag": "schema"
      },
      "cart": {
        "label": "Service cart",
        "sub": "v1"
      },
      "ship": {
        "label": "Shipping",
        "sub": "v1"
      },
      "cartOld": {
        "label": "Service cart",
        "sub": "v1, instance lama"
      },
      "shipNew": {
        "label": "Shipping",
        "sub": "v2, baru di-deploy"
      },
      "thrift": {
        "label": "Thrift: 1: string id",
        "sub": "encoding dan transport dipilih terpisah"
      }
    },
    "edges": {
      "c-s": "Message order",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "Kabel membawa nomor, bukan nama",
        "text": [
          "Cart mengirim pesanan ke Shipping. Schema-nya, ditulis dalam <b>IDL</b> (interface definition language), memberi nomor ke setiap field: id = 1, qty = 2.",
          "Nomor-nomor itu, bukan namanya, yang dikirim bersama setiap nilai. Detail kecil itulah yang membuat schema bisa berubah dengan aman."
        ],
        "flows": [
          "1:\"881\" 2:3"
        ],
        "callout": "field 1 = id \"881\", field 2 = qty 3"
      },
      {
        "title": "Penulis baru, pembaca lama: lewati yang tak dikenal",
        "text": [
          "Rolling deploy sampai ke Cart duluan. v2 menambahkan <code>gift_note = 3</code> dan mengirimnya.",
          "Shipping masih v1 dan belum pernah mendengar field 3. Setiap field membawa tipe dan panjangnya, jadi v1 tinggal melewatinya: <b>unknown field</b>, bukan error."
        ],
        "subs": {
          "schema": "id = 1 · qty = 2 · gift_note = 3",
          "cart": "v2"
        },
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "jalan"
          }
        ],
        "flows": [
          "1 · 2 · 3:\"Happy b-day\""
        ],
        "callout": "field 3? tak dikenal: lewati 13 byte-nya"
      },
      {
        "title": "Penulis lama, pembaca baru: pakai default",
        "text": [
          "Sementara itu, instance Cart yang belum diperbarui mengirim pesanan v1 ke Shipping v2 yang baru.",
          "Field 3 tak ada, jadi v2 membaca nilai <b>default</b>-nya, gift note kosong. Kedua arah berjalan, jadi kedua versi bisa berjalan berdampingan selama deploy."
        ],
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "jalan"
          },
          {
            "label": "v1 → v2",
            "value": "jalan"
          }
        ],
        "flows": [
          "1 · 2"
        ],
        "callout": "gift_note tak ada → \"\""
      },
      {
        "title": "Jangan pernah pakai ulang nomor",
        "text": [
          "Belakangan seseorang menghapus qty dan memberikan nomor 2 ke field teks baru, coupon. Shipping lama masih mengira field 2 adalah qty.",
          "Kini \"SAVE10\" tiba di tempat yang seharusnya angka: parse gagal atau datanya diam-diam salah. Solusinya <code>reserved 2;</code> dan nomor baru, <b>coupon = 4</b>."
        ],
        "subs": {
          "schema": "id = 1 · coupon = 2 (dipakai ulang!)"
        },
        "metrics": [
          {
            "label": "Nomor dipakai ulang",
            "value": "rusak"
          }
        ],
        "flows": [
          "2:\"SAVE10\""
        ],
        "callout": "field 2 harusnya qty: tipe salah"
      },
      {
        "title": "Thrift: aturan sama, pengaturan lebih banyak",
        "text": [
          "Apache Thrift memakai ide yang sama: <code>1: string id</code>, <code>2: i32 qty</code>. Tambah field sesukamu, jangan pernah ubah nomor atau pakai ulang.",
          "Bedanya: Thrift membiarkanmu memilih <b>encoding</b> (binary, compact, JSON) dan transport secara terpisah. Protobuf punya satu format biner, biasanya dibawa oleh gRPC."
        ],
        "takeaway": "Field bernomor membuat kode lama dan baru bisa bicara: tambah field, jangan pernah pakai ulang atau ubah nomornya.",
        "subs": {
          "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4"
        },
        "labels": {
          "c-s": "Thrift compact"
        },
        "flows": [
          "compact"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Field 5 \"discount\" tak dibutuhkan lagi. Apa perubahan schema yang aman?",
        "options": [
          "Hapus dan berikan nomor 5 ke field baru berikutnya",
          "Hapus dan tandai 5 sebagai reserved",
          "Ubah nomor field setelahnya untuk menutup celah",
          "Ganti namanya dan tetap pakai nomor 5 untuk arti baru"
        ],
        "why": "Kode lama yang masih berjalan bisa mengirim atau mengharapkan field 5. Menandainya reserved mencegah siapa pun memberi arti baru pada nomor itu."
      },
      {
        "q": "Service v1 menerima message dengan field 9, yang ditambahkan di v2. Apa yang terjadi?",
        "options": [
          "Parse gagal dengan error",
          "v1 melewati field 9 dan membaca sisanya",
          "v1 membaca field 9 sebagai field terakhir yang ia kenal",
          "Pengirim diminta mengirim ulang dalam format v1"
        ],
        "why": "Setiap field membawa nomor dan wire type-nya, jadi pembaca tahu seberapa panjang field yang tak dikenal dan melewatinya."
      }
    ]
  }
});
