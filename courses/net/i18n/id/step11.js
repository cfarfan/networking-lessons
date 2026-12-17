// Bahasa Indonesia: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Saat server punya kabar: polling, long polling, SSE",
    "summary": "Halaman pelacakan paket dengan 10.000 penonton beralih dari bertanya tiap 5 detik ke satu stream terbuka yang ditulisi server.",
    "nodes": {
      "ana": {
        "label": "Browser Ana",
        "sub": "melacak pesanan #881"
      },
      "server": {
        "label": "Server pelacakan",
        "sub": "10.000 penonton"
      },
      "courier": {
        "label": "App kurir",
        "sub": "posisi baru tiap menit"
      }
    },
    "edges": {
      "a-s": "GET /status",
      "s-a": "tak berubah",
      "c-s": "posisi"
    },
    "steps": [
      {
        "title": "Polling: \"ada yang baru?\" tiap 5 s",
        "text": [
          "Ana memantau paketnya. Halamannya memakai <b>polling</b>: setiap 5 detik ia mengirim request baru dan menanyakan statusnya.",
          "Kurir hanya menggeser pin sekali semenit, jadi 11 dari setiap 12 jawaban berbunyi \"tak berubah\". Dengan 10.000 penonton, itu 2.000 request per detik, sebagian besar sia-sia."
        ],
        "metrics": [
          {
            "label": "Request",
            "value": "2.000 / s"
          },
          {
            "label": "Ada kabar",
            "value": "1 dari 12"
          }
        ],
        "flows": [
          "GET",
          "tak berubah"
        ]
      },
      {
        "title": "Kabar menunggu poll berikutnya",
        "text": [
          "Saat kurir mengirim posisi, server tak bisa memberi tahu Ana. Ia harus menunggu request Ana berikutnya, sampai 5 s kemudian (rata-rata 2,5 s).",
          "Polling tiap 1 s akan memangkas waktu tunggu, tapi melipatgandakan beban lima kali: 10.000 request per detik. Tarik-ulur itulah <b>pajak polling</b>."
        ],
        "labels": {
          "s-a": "posisi baru"
        },
        "metrics": [
          {
            "label": "Delay",
            "value": "hingga 5 s"
          },
          {
            "label": "Poll tiap 1 s",
            "value": "10.000 / s"
          }
        ],
        "flows": [
          "posisi",
          "GET",
          "posisi baru"
        ]
      },
      {
        "title": "Long polling: tahan request tetap terbuka",
        "text": [
          "Dengan <b>long polling</b>, server tidak menjawab \"tak berubah\". Ia menahan request terbuka sampai ada kabar, atau sampai timeout seperti 30 s.",
          "Begitu Ana mendapat jawaban, halamannya bertanya lagi. Kabar tiba hampir seketika, dan request turun ke sekitar 330 per detik."
        ],
        "labels": {
          "a-s": "GET, ditahan"
        },
        "metrics": [
          {
            "label": "Request",
            "value": "~330 / s"
          },
          {
            "label": "Delay",
            "value": "~0 s"
          }
        ],
        "flows": [
          "GET (ditahan)",
          "posisi",
          "posisi baru"
        ],
        "callout": "10.000 request menunggu · dijawab saat ada kabar atau setelah 30 s"
      },
      {
        "title": "Server-Sent Events: satu response tanpa akhir",
        "text": [
          "Dengan <b>Server-Sent Events</b> (SSE), browser mengirim satu GET dan server menjawab dengan <code>text/event-stream</code>, lalu terus menulis.",
          "Setiap event adalah beberapa baris teks dengan <code>id</code> dan <code>data</code>. Satu request per penonton, selama halamannya terbuka."
        ],
        "labels": {
          "a-s": "GET, sekali",
          "s-a": "event stream"
        },
        "metrics": [
          {
            "label": "Request",
            "value": "1 per penonton"
          },
          {
            "label": "Stream terbuka",
            "value": "10.000"
          }
        ],
        "flows": [
          "posisi",
          "id: 41",
          "id: 42"
        ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "Koneksi putus: lanjutkan dari terakhir",
        "text": [
          "Kereta Ana masuk terowongan dan stream-nya putus. EventSource di browser terhubung ulang sendiri beberapa detik kemudian.",
          "Ia mengirim <b>Last-Event-ID</b>: 42, jadi server memutar ulang event 43 yang terlewat oleh Ana, lalu melanjutkan."
        ],
        "takeaway": "Polling bertanya, long polling menunggu, SSE mengalirkan. Untuk kabar dari server ke browser, SSE adalah cara live yang paling sederhana.",
        "labels": {
          "a-s": "reconnect"
        },
        "metrics": [
          {
            "label": "Event terlewat",
            "value": "0"
          }
        ],
        "flows": [
          "Last-Event-ID: 42",
          "id: 43"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Halaman saham melakukan polling tiap 2 s untuk 6.000 penonton, tapi harga hanya berubah sekali tiap 20 s. Kira-kira berapa request per detik yang tak membawa kabar?",
        "options": [
          "300",
          "2.700",
          "3.000",
          "6.000"
        ],
        "why": "6.000 penonton / 2 s = 3.000 request per detik. Hanya 1 dari 10 poll yang melihat perubahan, jadi sekitar 2.700 per detik kembali kosong."
      },
      {
        "q": "Sebuah stream SSE putus setelah event 118. Apa yang membuat server tak kehilangan event 119 dan 120?",
        "options": [
          "Browser mengirim ulang body GET terakhirnya",
          "Browser terhubung ulang dengan Last-Event-ID: 118",
          "TCP mengirim ulang event yang hilang setelah reconnect",
          "Server beralih ke long polling"
        ],
        "why": "EventSource terhubung ulang sendiri dan mengirim id terakhir yang ia lihat; server memutar ulang semua setelahnya. Koneksi TCP baru tak bisa mengirim ulang data dari koneksi lama."
      }
    ]
  },
  "websockets": {
    "title": "WebSocket",
    "summary": "App chat tim menjaga 50.000 koneksi dua arah tetap terbuka: satu HTTP upgrade, lalu frame ke dua arah, ping agar tetap hidup, dan reconnect yang hati-hati saat server diganti.",
    "nodes": {
      "ben": {
        "label": "Laptop Ben",
        "sub": "tab chat terbuka"
      },
      "ana": {
        "label": "HP Ana",
        "sub": "channel yang sama"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "satu socket, satu server"
      },
      "ws1": {
        "label": "Server chat A",
        "sub": "25.000 socket terbuka"
      },
      "ws2": {
        "label": "Server chat A'",
        "sub": "versi baru, kosong"
      }
    },
    "edges": {
      "b-l": "GET + Upgrade",
      "a-l": "socket",
      "l-1": "socket sama",
      "l-2": "reconnect"
    },
    "steps": [
      {
        "title": "Dimulai sebagai HTTP request",
        "text": [
          "Ben membuka chat. Browser-nya mengirim GET biasa dengan <code>Upgrade: websocket</code>, meminta ganti protokol di koneksi ini.",
          "Server setuju dengan <b>101 Switching Protocols</b>. Mulai sekarang koneksi TCP itu bukan HTTP lagi: ia membawa frame WebSocket."
        ],
        "metrics": [
          {
            "label": "Socket terbuka",
            "value": "50.000"
          },
          {
            "label": "Per server",
            "value": "25.000"
          }
        ],
        "flows": [
          "Upgrade",
          "Upgrade",
          "101",
          "101"
        ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Kini kedua sisi bisa bicara kapan saja",
        "text": [
          "Ben mengetik \"deploy beres?\". Pesan itu berjalan sebagai satu <b>frame</b> kecil, dengan header hanya 2–14 byte, tanpa request baru.",
          "Server langsung mendorongnya lewat socket Ana yang terbuka. Tak ada sisi yang harus bertanya dulu: saluran ini dua arah."
        ],
        "labels": {
          "b-l": "frame"
        },
        "flows": [
          "frame",
          "frame",
          "push",
          "push"
        ],
        "callout": "Ben: deploy beres?"
      },
      {
        "title": "Socket yang sepi diputus, jadi kirim ping",
        "text": [
          "Ana membaca tapi diam selama beberapa menit. Kotak NAT dan proxy memutus koneksi yang terlihat idle, sering setelah sekitar 60 s, dan tak ada ujung yang diberi tahu.",
          "Jadi server mengirim frame <b>ping</b> tiap 30 s dan HP menjawab dengan pong. Traffic itu menjaga jalur tetap terbuka dan membuktikan lawannya masih hidup."
        ],
        "metrics": [
          {
            "label": "Ping tiap",
            "value": "30 s"
          },
          {
            "label": "Batas idle",
            "value": "~60 s"
          }
        ],
        "flows": [
          "ping",
          "ping",
          "pong",
          "pong"
        ]
      },
      {
        "title": "Setiap socket terikat ke satu server",
        "text": [
          "Waktunya deploy server A. 25.000 socket-nya hidup di mesin itu; load balancer tak bisa memindahkannya ke mesin lain.",
          "Jadi A melakukan <b>drain</b>: berhenti menerima socket baru dan mengirim frame Close ke tiap client (kode 1001, \"going away\"). Salinan baru, A', sudah siap."
        ],
        "subs": {
          "ws1": "draining"
        },
        "metrics": [
          {
            "label": "Client dipindah",
            "value": "25.000"
          }
        ],
        "flows": [
          "Close 1001",
          "Close",
          "Close"
        ]
      },
      {
        "title": "Reconnect dengan backoff dan jitter",
        "text": [
          "Kalau 25.000 client terhubung ulang di detik yang sama, A' kebanjiran. Setiap client menunggu acak 0–5 s sebelum terhubung ulang, dan menggandakan batas itu setelah tiap kegagalan: 10 s, 20 s…",
          "Itulah <b>exponential backoff dengan jitter</b>. Reconnect-nya menyebar dan A' terisi dengan mulus."
        ],
        "takeaway": "Socket berumur panjang butuh keepalive, drain yang rapi, dan reconnect dengan jitter.",
        "subs": {
          "ws2": "25.000 socket terbuka",
          "ws1": "kosong, aman dimatikan"
        },
        "labels": {
          "a-l": "reconnect",
          "b-l": "reconnect"
        },
        "metrics": [
          {
            "label": "Sekaligus",
            "value": "25.000 / s"
          },
          {
            "label": "Dengan jitter",
            "value": "~5.000 / s"
          }
        ],
        "flows": [
          "retry +0,4 s",
          "retry +1,7 s",
          "Upgrade"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Chat WebSocket berjalan di kantor, tapi HP dengan data seluler diam-diam berhenti menerima pesan setelah semenit sepi. Apa solusi yang paling mungkin?",
        "options": [
          "Ganti server ke HTTP/2",
          "Kirim frame ping/pong tiap 20–30 s",
          "Pakai TCP window yang lebih besar",
          "Buka socket baru untuk setiap pesan"
        ],
        "why": "Sebuah middlebox memutus koneksi idle tanpa memberi tahu kedua sisi. Ping rutin menjaganya tetap aktif dan cepat mengungkap lawan yang mati."
      },
      {
        "q": "Kenapa client menambahkan jitter acak ke delay reconnect-nya?",
        "options": [
          "Agar handshake WebSocket lebih aman",
          "Agar ribuan client yang terputus bersamaan tidak terhubung ulang di detik yang sama",
          "Karena browser memblokir reconnect kurang dari 5 s",
          "Agar koneksi tetap terikat ke server lama"
        ],
        "why": "Client yang terputus bersamaan akan mencoba lagi bersamaan. Keacakan menyebar kerumunan itu dari waktu ke waktu, jadi server baru tak tumbang."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Streaming response, dan backpressure",
    "summary": "Server mengalirkan file 4 GB ke HP yang membaca 2 MB/s; tanpa backpressure memorinya naik ke 2 GB, dengan backpressure memorinya tetap datar.",
    "nodes": {
      "file": {
        "label": "File backup",
        "sub": "4 GB · disk 500 MB/s"
      },
      "app": {
        "label": "Server download",
        "sub": "memori: 50 MB"
      },
      "buf": {
        "label": "Socket buffer",
        "sub": "kernel · ~4 MB"
      },
      "ana": {
        "label": "HP Ana",
        "sub": "membaca 2 MB/s di 4G"
      }
    },
    "edges": {
      "f-a": "baca 64 KB",
      "a-b": "tulis",
      "b-p": "data",
      "p-b": "ACK",
      "b-a": "penuh: tunggu"
    },
    "steps": [
      {
        "title": "Kirim body sepotong demi sepotong",
        "text": [
          "Ana men-download backup 4 GB. Server tak pernah memuatnya utuh: ia membaca 64 KB, menulisnya ke socket, membaca potongan berikutnya. Itulah <b>streaming</b>.",
          "HTTP/1.1 memakai chunked transfer saat ukurannya belum diketahui (token dari model AI); HTTP/2 mengirim frame DATA. Idenya sama."
        ],
        "metrics": [
          {
            "label": "File",
            "value": "4 GB"
          },
          {
            "label": "Memori server",
            "value": "50 MB"
          }
        ],
        "flows": [
          "chunk",
          "chunk",
          "chunk"
        ]
      },
      {
        "title": "Pembacanya 250× lebih lambat",
        "text": [
          "Disk memberi 500 MB/s; HP Ana di 4G menerima 2 MB/s. <b>Receive window</b> TCP memberi tahu server berapa banyak lagi yang bisa diterima HP.",
          "Tak lama window-nya penuh dan socket buffer kernel, beberapa MB, juga penuh. Data hanya bisa keluar secepat Ana membaca."
        ],
        "subs": {
          "buf": "kernel · 4 MB, penuh"
        },
        "metrics": [
          {
            "label": "Disk",
            "value": "500 MB/s"
          },
          {
            "label": "HP",
            "value": "2 MB/s"
          }
        ],
        "flows": [
          "segment",
          "window: 0"
        ]
      },
      {
        "title": "Abaikan, dan memori meledak",
        "text": [
          "Server yang naif tetap membaca file dan menaruh setiap chunk yang tak bisa dikirim di <b>antrean tanpa batas</b> dalam memorinya sendiri.",
          "Empat detik kemudian 2 GB menunggu di RAM. Sepuluh download lambat seperti milik Ana dan proses kehabisan memori lalu dimatikan."
        ],
        "subs": {
          "app": "memori: 2 GB antre"
        },
        "metrics": [
          {
            "label": "Memori server",
            "value": "2 GB"
          },
          {
            "label": "10 user begini",
            "value": "kehabisan memori"
          }
        ],
        "flows": [
          "chunk",
          "terhambat"
        ],
        "callout": "antrean: 32.000 chunk dan terus bertambah"
      },
      {
        "title": "Backpressure: buffer penuh bilang \"tunggu\"",
        "text": [
          "Solusinya adalah <b>backpressure</b>. Saat socket buffer penuh, write akan block atau membalas \"jangan sekarang\" (di Node, <code>write()</code> mengembalikan false).",
          "Server mendengarkan: ia berhenti membaca file sampai buffer terkuras. Tak ada yang menumpuk di memorinya."
        ],
        "subs": {
          "app": "memori: 50 MB, jeda"
        },
        "metrics": [
          {
            "label": "Memori server",
            "value": "50 MB"
          }
        ],
        "flows": [
          "jeda"
        ]
      },
      {
        "title": "Pembaca paling lambat menentukan laju",
        "text": [
          "HP Ana membaca, ACK membuka window, buffer terkuras, dan server membaca 64 KB berikutnya. Seluruh rantai berjalan pada 2 MB/s, <b>dari ujung ke ujung</b>.",
          "Rantai yang sama berlaku untuk stream token AI: client yang lambat memperlambat tulisan server alih-alih memenuhi memorinya."
        ],
        "takeaway": "Jangan pernah buffer tanpa batas: saat pembacanya lambat, jeda penulisnya.",
        "subs": {
          "app": "memori: 50 MB, datar",
          "buf": "kernel · ~4 MB"
        },
        "labels": {
          "b-a": "terkuras: lanjut"
        },
        "metrics": [
          {
            "label": "Memori server",
            "value": "50 MB, datar"
          },
          {
            "label": "Kecepatan",
            "value": "2 MB/s ujung ke ujung"
          }
        ],
        "flows": [
          "window terbuka",
          "terkuras",
          "chunk",
          "chunk"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Sebuah proxy membaca dari backend yang cepat dan menulis ke client yang lambat. Memorinya terus naik sampai crash. Apa yang kurang?",
        "options": [
          "TCP initial window yang lebih besar",
          "Backpressure: berhenti membaca dari backend selama socket client penuh",
          "Chunked transfer encoding",
          "Lebih banyak worker thread"
        ],
        "why": "Proxy terus menerima data yang tak bisa ia teruskan. Menjeda sisi baca saat sisi tulis penuh menjaga memori tetap terbatas."
      }
    ]
  }
});
