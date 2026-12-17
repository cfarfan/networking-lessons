// Bahasa Indonesia: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frame dan MAC address",
    "summary": "Tiga perangkat berbagi satu link: setiap frame sampai ke semuanya, dan masing-masing hanya menyimpan frame untuk MAC address-nya sendiri (atau untuk alamat broadcast).",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "a4:5e:60:01:02:03"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18:98:0b:0c:0d"
      },
      "prn": {
        "label": "Printer",
        "sub": "00:1b:a9:44:55:66"
      },
      "seg": {
        "label": "Link bersama",
        "sub": "satu segmen"
      },
      "fmt": {
        "label": "Frame header",
        "sub": "MAC tujuan · MAC asal · type"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Tiga tetangga di satu link",
        "text": [
          "Laptop Ana, laptop Ben, dan sebuah printer berbagi satu link: satu channel Wi-Fi, atau hub Ethernet lama. Apa pun yang dikirim salah satunya, diterima semuanya.",
          "Setiap kartu jaringan punya nama hardware 48 bit, yaitu <b>MAC address</b>, ditulis sebagai enam pasang heksadesimal."
        ],
        "metrics": [
          {
            "label": "Ukuran MAC",
            "value": "48 bit"
          },
          {
            "label": "Jumlah MAC",
            "value": "≈ 281 triliun"
          }
        ]
      },
      {
        "title": "Frame menyebut untuk siapa",
        "text": [
          "Ana mengirim pesan ke Ben. Kartunya memasukkan pesan itu ke <b>frame</b> yang header-nya diawali MAC tujuan (milik Ben), lalu MAC asal (miliknya).",
          "IP address tidak dipakai di sini: di satu link, MAC-lah namanya."
        ],
        "flows": [
          "ke f0:18:98…"
        ],
        "callout": "ke f0:18:98:0b:0c:0d · dari a4:5e:60:01:02:03"
      },
      {
        "title": "Semua mendengar, hanya Ben yang menyimpan",
        "text": [
          "Frame itu sampai ke Ben dan ke printer. Setiap kartu membandingkan MAC tujuan dengan miliknya sendiri.",
          "Punya Ben cocok, jadi kartunya meneruskan frame ke atas. Punya printer tidak, jadi printer diam-diam <b>membuang</b> frame itu."
        ],
        "takeaway": "Di link bersama, semua menerima setiap frame; MAC yang menentukan siapa yang menyimpannya.",
        "subs": {
          "prn": "bukan punyaku · dibuang"
        },
        "flows": [
          "cocok",
          "bukan punyaku"
        ]
      },
      {
        "title": "Ben menjawab",
        "text": [
          "Ben membalas dengan kedua alamat ditukar: ke MAC Ana, dari MAC-nya. Printer membuang yang ini juga.",
          "Link hanya menghubungkan <b>tetangga</b>: untuk mencapai apa pun di luar link ini, frame dikirim ke router, dan itu dibahas nanti."
        ],
        "subs": {
          "prn": "00:1b:a9:44:55:66"
        },
        "flows": [
          "ke a4:5e:60…",
          null
        ],
        "callout": "ke a4:5e:60:01:02:03 · dari f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: frame untuk semua",
        "text": [
          "Kadang Ana tidak tahu harus bertanya ke siapa, jadi ia mengirim ke MAC <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code>.",
          "Setiap kartu di link menyimpan frame itu. Mencari MAC router (ARP) dan mendapatkan alamat (DHCP) sama-sama dimulai dengan cara ini."
        ],
        "takeaway": "MAC unicast: satu kartu yang menyimpan. Broadcast ff:ff:ff:ff:ff:ff: semua kartu menyimpan.",
        "subs": {
          "prn": "broadcast · disimpan"
        },
        "flows": [
          "ke ff:ff:ff:ff:ff:ff",
          null,
          null
        ],
        "callout": "ke ff:ff:ff:ff:ff:ff · dari a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Di channel Wi-Fi bersama, frame untuk MAC Ben sampai ke printer. Apa yang dilakukan kartu printer?",
        "options": [
          "Meneruskannya ke Ben",
          "Membandingkan MAC tujuan, melihat itu bukan miliknya, lalu membuangnya",
          "Membalas dengan frame error",
          "Menyimpannya, karena setiap perangkat menyimpan setiap frame"
        ],
        "why": "Setiap kartu di link bersama menerima setiap frame, tapi hanya meneruskan ke atas frame untuk MAC-nya sendiri atau untuk broadcast."
      },
      {
        "q": "MAC tujuan mana yang membuat setiap perangkat di link menyimpan frame?",
        "options": [
          "00:00:00:00:00:00",
          "MAC milik pengirim sendiri",
          "ff:ff:ff:ff:ff:ff"
        ],
        "why": "Semua bit 1, ff:ff:ff:ff:ff:ff, adalah alamat broadcast: setiap kartu di link menerimanya."
      }
    ]
  },
  "error-detection": {
    "title": "Menangkap bit error",
    "summary": "Noise membalik satu bit di frame Ana; CRC-32 di ujung frame tak lagi cocok, jadi kartu Ben membuangnya dan TCP mengirimnya lagi.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "mengirim 1.500 B"
      },
      "wire": {
        "label": "Kabel",
        "sub": "membawa bit"
      },
      "ben": {
        "label": "Ben",
        "sub": "mengecek tiap frame"
      },
      "noise": {
        "label": "Noise",
        "sub": "motor di dekatnya"
      },
      "tcp": {
        "label": "TCP",
        "sub": "transport Ana"
      },
      "par": {
        "label": "Parity bit (mainan)",
        "sub": "1011 0010 → 4 angka 1 → parity 0"
      }
    },
    "edges": {
      "a-w": "frame",
      "w-b": "frame",
      "n-w": "balik 1 bit",
      "t-a": "kirim ulang"
    },
    "steps": [
      {
        "title": "Bit bisa tiba dalam keadaan salah",
        "text": [
          "Ana mengirim frame 1.500 byte ke Ben: 12.000 bit berupa tegangan listrik atau gelombang radio. Interferensi bisa mengubah 1 menjadi 0 di jalan.",
          "Penerima butuh cara murah untuk menyadarinya: <b>error detection</b>."
        ],
        "metrics": [
          {
            "label": "Frame",
            "value": "12.000 bit"
          }
        ],
        "flows": [
          "frame",
          null
        ]
      },
      {
        "title": "Pengirim menambahkan CRC",
        "text": [
          "Sebelum mengirim, kartu Ana memproses seluruh frame dengan rumus tetap, yaitu <b>CRC-32</b>, dan menempelkan hasil 4 byte-nya sebagai field terakhir frame (FCS).",
          "Kartu Ben akan menjalankan rumus yang sama pada apa yang ia terima."
        ],
        "metrics": [
          {
            "label": "Field cek",
            "value": "4 B"
          },
          {
            "label": "Overhead",
            "value": "0,3%"
          }
        ],
        "flows": [
          "data + CRC"
        ],
        "callout": "CRC-32 = 8f3a21c4 (contoh)"
      },
      {
        "title": "Noise membalik satu bit",
        "text": [
          "Di tengah kabel, semburan <b>noise</b> listrik membalik bit ke-6.341 dari 1 menjadi 0.",
          "Tak ada apa pun di kabel yang bisa tahu. Frame itu tetap terlihat seperti frame biasa."
        ],
        "flows": [
          "frame",
          "zap",
          "rusak"
        ]
      },
      {
        "title": "Cek gagal: buang",
        "text": [
          "Kartu Ben menghitung CRC frame yang diterimanya: <code>1b07e95d</code>, bukan <code>8f3a21c4</code>. Tidak cocok.",
          "Kartu tidak mencoba memperbaikinya; ia hanya <b>membuang</b> frame itu. Ethernet tidak mengirim keluhan balik."
        ],
        "takeaway": "Link mendeteksi error dan membuang frame-nya; link tidak memperbaikinya.",
        "subs": {
          "ben": "CRC tak cocok · dibuang"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "dibuang"
          }
        ],
        "flows": [
          "rusak"
        ],
        "callout": "dapat 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Layer yang lebih atas mengirimnya lagi",
        "text": [
          "TCP Ana tak pernah menerima acknowledgment untuk data itu. Setelah timeout, ia <b>mengirim ulang</b> dalam frame baru dengan CRC baru.",
          "Salinan ini tiba dengan bersih dan lolos cek."
        ],
        "subs": {
          "ben": "CRC ok · disimpan"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "terkirim"
          }
        ],
        "flows": [
          "kirim ulang",
          "frame",
          "CRC ok"
        ]
      },
      {
        "title": "Kenapa tidak satu parity bit saja?",
        "text": [
          "Cek paling sederhana adalah <b>parity bit</b>: hitung jumlah angka 1. Balik dua bit, misalnya 0→1 dan 1→0, dan jumlahnya tetap empat, jadi parity bilang \"aman\".",
          "CRC-32 menangkap setiap burst error sampai 32 bit, dan hampir semua error lainnya."
        ],
        "takeaway": "CRC itu murah, menangkap error yang umum, dan hanya makan 4 byte per frame.",
        "subs": {
          "par": "1011 0010 → 1101 0010: tetap 4 angka 1 → lolos!"
        },
        "metrics": [
          {
            "label": "Parity",
            "value": "lolos 2 flip"
          },
          {
            "label": "CRC-32",
            "value": "menangkapnya"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kartu Ethernet Ben menerima frame yang CRC-nya tidak cocok. Apa yang terjadi berikutnya di layer link?",
        "options": [
          "Kartu membalik bit sampai CRC-nya cocok",
          "Kartu membuang frame itu; layer yang lebih atas (seperti TCP) harus menyadarinya dan mengirim ulang",
          "Kartu meminta kartu Ana mengirim ulang frame itu",
          "Kartu meneruskan frame ke atas dengan peringatan"
        ],
        "why": "Ethernet hanya mendeteksi error: frame yang rusak dibuang. Pemulihannya diserahkan ke protokol di atasnya, seperti TCP."
      },
      {
        "q": "Noise membalik tepat dua bit dalam satu byte. Cek mana yang pasti menyadarinya?",
        "options": [
          "Even-parity bit",
          "CRC-32",
          "Tidak keduanya"
        ],
        "why": "Dua flip membuat jumlah angka 1 tetap genap atau ganjil seperti sebelumnya, jadi parity melewatkannya. CRC-32 mendeteksi semua burst sampai 32 bit."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: bergiliran di udara",
    "summary": "Kafe penuh laptop berbagi satu channel Wi-Fi: setiap radio mendengarkan, menunggu backoff acak, dan mengharapkan ACK, dan makin banyak laptop yang bicara, makin sedikit jatah masing-masing.",
    "nodes": {
      "ap": {
        "label": "Access point kafe",
        "sub": "satu channel"
      },
      "ana": {
        "label": "Ana",
        "sub": "ingin mengirim"
      },
      "ben": {
        "label": "Ben",
        "sub": "ingin mengirim"
      },
      "crowd": {
        "label": "18 laptop lagi",
        "sub": "semua di satu channel"
      },
      "wall": {
        "label": "Dinding tebal",
        "sub": "Ana dan Ben tak saling dengar"
      }
    },
    "edges": {
      "a-ap": "frame",
      "ap-a": "ACK",
      "b-ap": "frame",
      "c-ap": "frame"
    },
    "steps": [
      {
        "title": "Satu channel, satu pembicara sekaligus",
        "text": [
          "Dua puluh laptop di kafe berbagi satu channel Wi-Fi. Kalau dua mengirim bersamaan, sinyalnya bertumpuk di access point dan kedua frame jadi sampah: itulah <b>collision</b>.",
          "Jadi radio-radio itu harus bergiliran."
        ],
        "metrics": [
          {
            "label": "Laptop",
            "value": "20"
          },
          {
            "label": "Channel",
            "value": "1 bersama"
          }
        ],
        "flows": [
          "frame",
          "frame"
        ],
        "callout": "dua sinyal sekaligus → sampah"
      },
      {
        "title": "Dengarkan sebelum bicara",
        "text": [
          "Sinyal radio sendiri jauh lebih keras daripada sinyal orang lain, jadi ia tak bisa mendengar collision saat sedang mengirim. Karena itu Wi-Fi berusaha menghindarinya.",
          "Aturan pertama: <b>carrier sense</b>. Ben sedang mengirim, jadi Ana mendengar channel sibuk dan menunggu."
        ],
        "subs": {
          "ana": "channel sibuk · menunggu",
          "ben": "mengirim"
        },
        "flows": [
          "frame Ben"
        ]
      },
      {
        "title": "Lalu tunggu backoff acak",
        "text": [
          "Saat channel sepi, semua yang menunggu akan langsung masuk bersamaan. Jadi masing-masing memilih <b>backoff acak</b>: sejumlah slot 9 µs untuk dihitung mundur.",
          "Ana dapat 3 slot, Ben dapat 7. Hitungan Ana selesai duluan, jadi ia mengirim; Ben mendengarnya dan menjeda hitungannya."
        ],
        "subs": {
          "ana": "backoff 3 slot · kirim",
          "ben": "backoff 7 slot · jeda"
        },
        "metrics": [
          {
            "label": "Ana",
            "value": "3 × 9 µs"
          },
          {
            "label": "Ben",
            "value": "7 × 9 µs"
          }
        ],
        "flows": [
          "frame Ana"
        ]
      },
      {
        "title": "ACK memastikan frame sampai",
        "text": [
          "Karena tak ada yang bisa mendengar collision, access point menjawab setiap frame yang baik dengan <b>ACK</b> pendek.",
          "Tanpa ACK artinya \"mungkin bertabrakan\": Ana mengirim lagi setelah menunggu acak lebih lama (jendela backoff berlipat dua, 15 → 31 → 63 slot)."
        ],
        "takeaway": "CSMA/CA: dengarkan, tunggu backoff acak, kirim, harapkan ACK.",
        "subs": {
          "ana": "dapat ACK · selesai"
        },
        "flows": [
          "frame",
          "ACK"
        ]
      },
      {
        "title": "Masalah hidden node",
        "text": [
          "Ana dan Ben duduk di sisi berlawanan dari dinding tebal. Keduanya mendengar access point, tapi tidak saling mendengar.",
          "Masing-masing merasa channel sepi lalu mengirim; frame-nya bertabrakan di access point. Inilah <b>masalah hidden node</b>. Pertukaran RTS/CTS opsional meminta access point memesan udara lebih dulu."
        ],
        "subs": {
          "ana": "dengar sepi · kirim",
          "ben": "dengar sepi · kirim"
        },
        "flows": [
          "frame",
          "frame"
        ],
        "callout": "collision: tak ada ACK untuk keduanya"
      },
      {
        "title": "Makin banyak pembicara, makin kecil jatahnya",
        "text": [
          "Saat 20 laptop sibuk semua, makin banyak waktu udara habis untuk backoff, collision, dan retry. Link yang tertulis 300 Mbit/s mungkin hanya memberi ~150 Mbit/s total, jadi sekitar 7 Mbit/s per laptop (angka kasar).",
          "Udara itu <b>dibagi</b>: setiap pembicara baru memperlambat yang lain."
        ],
        "takeaway": "Kecepatan Wi-Fi adalah waktu udara bersama: makin banyak radio bicara, makin kecil jatah masing-masing.",
        "subs": {
          "ana": "menunggu giliran",
          "ben": "menunggu giliran"
        },
        "metrics": [
          {
            "label": "Rate link",
            "value": "300 Mbit/s"
          },
          {
            "label": "Total nyata",
            "value": "~150 Mbit/s"
          },
          {
            "label": "Per laptop",
            "value": "~7 Mbit/s"
          }
        ],
        "flows": [
          "frame",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Kenapa Wi-Fi butuh ACK untuk setiap frame, sementara Ethernet kabel klasik tidak?",
        "options": [
          "Frame radio tidak punya CRC",
          "Radio yang sedang mengirim tak bisa mendengar collision, jadi butuh konfirmasi dari penerima",
          "ACK membuat Wi-Fi lebih cepat",
          "Ethernet kabel tak pernah error"
        ],
        "why": "Sinyal radio sendiri menenggelamkan sinyal lain saat ia mengirim, jadi ia tak bisa mendeteksi collision. ACK (atau ketiadaannya) adalah cara ia tahu."
      },
      {
        "q": "Dua laptop sama-sama menunggu channel yang sibuk. Kenapa masing-masing menghitung mundur sejumlah slot acak sebelum mengirim?",
        "options": [
          "Agar keduanya tidak mulai tepat saat channel menjadi sepi",
          "Untuk menghemat baterai",
          "Agar access point bisa memilih channel"
        ],
        "why": "Tanpa backoff acak, setiap radio yang menunggu akan mengirim di saat yang sama dan bertabrakan. Waktu tunggu acak yang berbeda menyebar mereka."
      }
    ]
  }
});
