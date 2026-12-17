// Bahasa Indonesia: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Mulai",
      "phase": "Mulai",
      "intro": [
        "Jaringan memindahkan packet kecil antar program. Setiap perjalanan, bahkan membuka satu halaman web, memakai beberapa ide yang sama, ditumpuk berlapis-lapis.",
        "• Setiap layer menyelesaikan satu masalah dan menambahkan header-nya sendiri.",
        "• Kursus ini berjalan dari bawah ke atas: link, switch, IP, routing, transport, lalu aplikasi di atasnya."
      ]
    },
    "step-1": {
      "title": "Link",
      "phase": "Link dan LAN",
      "intro": [
        "Link menghubungkan dua tetangga: lewat kabel atau udara. Link harus menandai awal dan akhir setiap frame, dan tahu kalau ada bit yang rusak di jalan.",
        "• Perangkat di satu link dinamai dengan MAC address.",
        "• Wi-Fi berbagi udara, jadi perangkat bergiliran."
      ]
    },
    "step-2": {
      "title": "Switch",
      "phase": "Link dan LAN",
      "intro": [
        "Switch menyatukan banyak link menjadi satu jaringan lokal dan meneruskan setiap frame hanya ke tempat tujuannya.",
        "• Switch mempelajari letak perangkat dengan mengamati traffic.",
        "• VLAN membelah satu switch menjadi beberapa jaringan terpisah; spanning tree mencegah loop."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Internetworking",
      "intro": [
        "IP menyatukan jaringan-jaringan berbeda menjadi satu internet. Setiap perangkat mendapat alamat, dan setiap router memilih next hop dari sebuah tabel.",
        "• Alamat datang dalam blok (subnet) yang ditulis seperti 192.168.1.0/24.",
        "• ARP mencari MAC address di balik sebuah IP address di link lokal."
      ]
    },
    "step-4": {
      "title": "Routing",
      "phase": "Internetworking",
      "intro": [
        "Router menyusun tabelnya dengan saling berbicara. Di dalam satu jaringan mereka mencari jalur terpendek; antar jaringan, BGP memutuskan berdasarkan kebijakan.",
        "• Distance vector berbagi rute dengan tetangga; link state berbagi seluruh peta.",
        "• Satu announcement BGP yang salah bisa menarik traffic jaringan lain ke tempat yang salah."
      ]
    },
    "step-5": {
      "title": "Bergabung ke Jaringan",
      "phase": "Internetworking",
      "intro": [
        "Perangkat baru butuh alamat, router, dan server DNS. DHCP membagikannya, dan NAT membuat satu rumah bisa berbagi satu alamat publik.",
        "• Banyak ISP menambahkan NAT kedua (CGNAT), jadi kamu tak bisa dihubungi dari luar.",
        "• IPv6 punya cukup alamat sehingga NAT tak lagi diperlukan."
      ]
    },
    "step-6": {
      "title": "Transport",
      "phase": "End to End",
      "intro": [
        "IP mengantar packet antar mesin; protokol transport mengantarnya antar program, memakai port.",
        "• UDP kirim lalu lupa: cepat, tapi tak ada yang dijamin.",
        "• TCP membuka koneksi dulu, lalu mengantar setiap byte secara berurutan."
      ]
    },
    "step-7": {
      "title": "Pengiriman Andal",
      "phase": "End to End",
      "intro": [
        "Packet bisa hilang dan tertukar urutannya. TCP memberi nomor setiap byte, menunggu acknowledgment, dan mengirim ulang yang hilang.",
        "• Sliding window menjaga banyak packet tetap di perjalanan.",
        "• Flow control mencegah pengirim cepat membanjiri penerima yang lambat."
      ]
    },
    "step-8": {
      "title": "Kemacetan",
      "phase": "End to End",
      "intro": [
        "Saat terlalu banyak pengirim berbagi satu link, antrean penuh dan packet dibuang. Pengirim TCP melambat sendiri agar jaringan tetap bisa dipakai.",
        "• Slow start, lalu tambah sedikit demi sedikit dan bagi dua saat ada loss (AIMD).",
        "• Antrean besar menambah delay tanpa menambah kecepatan (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Penamaan",
      "phase": "Aplikasi",
      "intro": [
        "Manusia memakai nama; packet butuh alamat. DNS mengubah yang satu menjadi yang lain lewat rantai server, dan menyimpan jawabannya di cache.",
        "• Setiap jawaban membawa TTL: berapa lama boleh disimpan di cache.",
        "• Jawaban palsu bisa dibuat; DNSSEC menandatanganinya."
      ]
    },
    "step-10": {
      "title": "Web",
      "phase": "Aplikasi",
      "intro": [
        "HTTP adalah satu request dan satu response. Versinya berbeda dalam berapa banyak request berbagi satu koneksi dan apa yang bisa terhambat oleh satu packet yang hilang.",
        "• HTTP/1.1: request berupa teks, satu per satu per koneksi.",
        "• HTTP/2: banyak stream di satu koneksi TCP.",
        "• HTTP/3: stream di atas QUIC, lewat UDP."
      ]
    },
    "step-11": {
      "title": "Real-Time dan Streaming",
      "phase": "Aplikasi",
      "intro": [
        "HTTP biasa menjawab sekali. Chat, dashboard live, dan stream token AI butuh server yang terus mengirim.",
        "• Polling, long polling, dan Server-Sent Events mendorong kabar baru lewat HTTP.",
        "• WebSocket memberi kedua sisi saluran dua arah.",
        "• Pembaca yang lambat harus memperlambat penulisnya (backpressure)."
      ]
    },
    "step-12": {
      "title": "Antar Service Saling Bicara",
      "phase": "Aplikasi",
      "intro": [
        "Service saling memanggil lewat jaringan seolah memanggil fungsi. Jaringan bisa gagal di tengah jalan, jadi timeout dan retry adalah bagian dari setiap panggilan.",
        "• gRPC mengirim message Protobuf yang bertipe lewat HTTP/2.",
        "• Schema berkembang dengan aman selama nomor field tak pernah dipakai ulang."
      ]
    },
    "step-13": {
      "title": "Tunnel dan Proxy",
      "phase": "Operasi",
      "intro": [
        "Di antara kamu dan ujung sana sering ada middlebox: tunnel yang membungkus packet-mu, atau proxy yang berbicara atas nama seseorang.",
        "• VPN memasukkan packet ke dalam packet; tailnet menghubungkan perangkat secara langsung.",
        "• Forward proxy bertindak untuk client; reverse proxy bertindak untuk server."
      ]
    },
    "step-14": {
      "title": "Keamanan Jaringan",
      "phase": "Operasi",
      "intro": [
        "Jaringan secara bawaan terbuka. Firewall memutuskan koneksi mana yang boleh dimulai, dan serangan banjir mencoba menghabiskan kapasitas server.",
        "• Stateful firewall hanya mengizinkan balasan masuk untuk koneksi yang kamu mulai.",
        "• SYN flood dan amplification membanjiri dengan request yang murah."
      ]
    },
    "step-15": {
      "title": "Debugging",
      "phase": "Operasi",
      "intro": [
        "Saat sesuatu lambat atau rusak, cari layer-nya dulu: nama, rute, koneksi, atau aplikasi.",
        "• ping dan traceroute menunjukkan apakah tujuan terjangkau, dan setiap hop-nya.",
        "• Packet capture menunjukkan persis apa yang dikirim."
      ]
    }
  }
}
);
