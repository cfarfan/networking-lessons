// Türkçe: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start ve AIMD",
    "summary": "On gönderici 100 Mbit/s'lik tek bir link'i paylaşıyor ve kimseye payı söylenmiyor: her biri slow start ile yoklar, sonra biraz ekler ve kayıpta yarıya indirir.",
    "nodes": {
      "you": {
        "label": "Senin yüklemen",
        "sub": "RTT 50 ms"
      },
      "others": {
        "label": "9 gönderici daha",
        "sub": "aynı link"
      },
      "rtr": {
        "label": "Darboğaz",
        "sub": "100 Mbit/s · kuyruk boş",
        "tag": "router"
      },
      "srv": {
        "label": "Sunucu",
        "sub": "203.0.113.80",
        "tag": "sunucu"
      },
      "cwnd": {
        "label": "Senin cwnd'in",
        "sub": "10 segment"
      },
      "rule": {
        "label": "pencere = min(cwnd, rwnd)",
        "sub": "rwnd: alıcının izin verdiği"
      }
    },
    "edges": {
      "y-r": "senin veri",
      "o-r": "onların veri",
      "r-s": "100 Mbit/s"
    },
    "steps": [
      {
        "title": "On gönderici, tek link, hakem yok",
        "text": [
          "Sen ve 9 kişi daha 100 Mbit/s'lik tek bir link üzerinden yükleme yapıyorsunuz. Adil pay kişi başı 10 Mbit/s, ama bunu sana kimse söylemiyor.",
          "Her TCP göndericisi bir <b>congestion window</b> (cwnd) tutar: yolda ne kadar veri bulundurabileceğine dair kendi tahmini."
        ],
        "metrics": [
          {
            "label": "Link",
            "value": "100 Mbit/s"
          },
          {
            "label": "Adil pay",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "sen",
          "diğerleri",
          "karışım"
        ]
      },
      {
        "title": "Slow start: her round trip'te ikiye katla",
        "text": [
          "Yeni bir bağlantı küçük bir cwnd ile, genelde 10 segmentle başlar, sonra her RTT'de ikiye katlar: 10, 20, 40, 80.",
          "Bu <b>slow start</b> yalnızca en başta yavaştır; üstel büyür ve sınırı birkaç round trip'te bulur."
        ],
        "subs": {
          "cwnd": "10 → 20 → 40 → 80"
        },
        "metrics": [
          {
            "label": "3 RTT sonra",
            "value": "80 segment"
          },
          {
            "label": "Süre",
            "value": "150 ms"
          }
        ],
        "flows": [
          "cwnd ×2"
        ]
      },
      {
        "title": "Kuyruk taşar: yarıya indir",
        "text": [
          "80 segmentte (yaklaşık 19 Mbit/s) sen ve diğerleri link'i aşarsınız. Router'ın kuyruğu dolar ve paketini düşürür.",
          "TCP kaybı congestion olarak okur ve cwnd'i yarıya, 40'a indirir: <b>multiplicative decrease</b>. (Reno yarıya indirir; Linux'un varsayılanı CUBIC %70'e indirir.)"
        ],
        "subs": {
          "rtr": "100 Mbit/s · kuyruk dolu",
          "cwnd": "80 → 40"
        },
        "metrics": [
          {
            "label": "Kayıp",
            "value": "1 paket"
          },
          {
            "label": "cwnd",
            "value": "40"
          }
        ],
        "flows": [
          "segment",
          "düştü"
        ]
      },
      {
        "title": "Sonra round trip başına bir artır",
        "text": [
          "Bir kayıptan sonra TCP nazikçe yoklar: <b>additive increase</b>, RTT başına bir ekstra segment. 40, 41, 42…",
          "60'a ulaşmak tek bir katlama yerine 20 round trip, tam bir saniye sürer."
        ],
        "subs": {
          "rtr": "100 Mbit/s · kuyruk kısa",
          "cwnd": "40 → 41 → … → 60"
        },
        "metrics": [
          {
            "label": "Büyüme",
            "value": "+1 / RTT"
          },
          {
            "label": "40 → 60",
            "value": "1 sn"
          }
        ],
        "flows": [
          "+1",
          "veri"
        ]
      },
      {
        "title": "Testere dişi link'i paylaştırır",
        "text": [
          "Bir artır, kayıpta yarıya indir, tekrarla: cwnd yaklaşık 30 ile 60 segment arasında bir testere dişi çizer; 50 ms RTT'de ortalaması 10 Mbit/s'e yakındır.",
          "On göndericinin hepsi bu <b>AIMD</b> kuralına uyar, bu yüzden payları hiçbir koordinasyon olmadan eşite doğru kayar."
        ],
        "takeaway": "AIMD: RTT başına 1 ekle, kayıpta yarıya indir. Birçok gönderici adil bir paya yakın oturur.",
        "subs": {
          "cwnd": "testere dişi 30 ↔ 60",
          "rtr": "100 Mbit/s · paylaşımlı"
        },
        "metrics": [
          {
            "label": "Senin payın",
            "value": "≈10 Mbit/s"
          },
          {
            "label": "Link kullanımı",
            "value": "yüksek"
          }
        ],
        "flows": [
          "≈10 Mbit/s",
          "≈10'ar",
          "100 Mbit/s"
        ]
      },
      {
        "title": "İki sınır, küçük olan kazanır",
        "text": [
          "cwnd ağı korur; alıcının rwnd'si alıcıyı korur. TCP küçük olandan fazlasını göndermez: <b>effective window</b>.",
          "Sunucu yalnızca 30 segment duyuruyorsa, cwnd 60 olsa bile pencereni 30'dur."
        ],
        "takeaway": "Pencere = min(cwnd, rwnd): hem ağın hem alıcının söz hakkı var.",
        "subs": {
          "cwnd": "cwnd 60, rwnd 30 → 30"
        },
        "callout": "rwnd = 30 segment"
      }
    ],
    "quiz": [
      {
        "q": "Bir göndericinin cwnd'i, duplicate ACK'lerle bir kayıp tespit ettiğinde 64 segment. Klasik AIMD ile kesintiden bir RTT sonra cwnd kaçtır?",
        "options": [
          "33",
          "1",
          "65",
          "128"
        ],
        "why": "Multiplicative decrease onu 32'ye indirir, sonra additive increase RTT başına bir segment ekler: 33."
      },
      {
        "q": "Her round trip'te ikiye katlarken neden \"slow\" start deniyor?",
        "options": [
          "Çünkü gerçekten AIMD'den yavaş",
          "Tüm pencereyi bir seferde göndermeye, yani eski TCP'nin yaptığına kıyasla yavaştır",
          "Çünkü her katlamadan önce bir saniye bekler"
        ],
        "why": "Slow start'tan önce göndericiler hemen tam bir pencere basıyor ve çöküşe yol açıyordu. Küçük başlamak, büyüme üstel olsa da bununla kıyaslanınca \"yavaştır\"."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: büyük kuyruklar ne zaman zarar verir",
    "summary": "Bir fotoğraf yüklemesi aşırı büyük bir ev router'ı buffer'ını doldurur: yükleme hızlanmaz, ama her paket 600 ms bekler ve görüntülü arama dağılır; ta ki AQM kuyruğu kısa tutana kadar.",
    "nodes": {
      "lap": {
        "label": "Laptop",
        "sub": "2 GB fotoğraf yüklüyor"
      },
      "ph": {
        "label": "Ana'nın telefonu",
        "sub": "görüntülü arama"
      },
      "rtr": {
        "label": "Ev router'ı",
        "sub": "kuyruk: boş",
        "tag": "router"
      },
      "net": {
        "label": "İnternet",
        "sub": "cloud · arama karşı ucu"
      },
      "aqm": {
        "label": "AQM: CoDel",
        "sub": "paket > 5 ms beklerse düşür"
      }
    },
    "edges": {
      "l-r": "fotoğraflar",
      "p-r": "arama",
      "r-n": "uplink 10 Mbit/s"
    },
    "steps": [
      {
        "title": "Sakin bir ağ: 20 ms",
        "text": [
          "Ana, 10 Mbit/s yükleme hızlı ev bağlantısında görüntülü arama yapıyor. Paketler router'ın <b>kuyruğundan</b> doğrudan geçiyor, çünkü kuyruk boş.",
          "Round trip time: 20 ms. Arama akıcı."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "20 ms"
          },
          {
            "label": "Uplink",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "video",
          "video"
        ]
      },
      {
        "title": "Bir yükleme link'i doldurur",
        "text": [
          "Biri 2 GB fotoğraf yüklemeye başlıyor. TCP, yolda uplink'in taşıyabileceğinden fazla veri olana kadar penceresini büyütür.",
          "Fazlası router'da bekler: bir <b>standing queue</b> oluşur."
        ],
        "subs": {
          "rtr": "kuyruk: büyüyor"
        },
        "metrics": [
          {
            "label": "Yükleme",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "fotoğraflar",
          "fotoğraflar"
        ]
      },
      {
        "title": "Devasa bir buffer: 600 ms bekleme",
        "text": [
          "Bu router yaklaşık 725 KB buffer'layabilir. 10 Mbit/s'de bunun boşalması 580 ms sürer ve TCP yalnızca buffer dolup bir paket düşünce geri çekilir.",
          "Bu yüzden kuyruk dolu kalır: RTT 20 ms'den 600 ms'ye fırlar. Buna <b>bufferbloat</b> denir."
        ],
        "subs": {
          "rtr": "kuyruk: 725 KB = 580 ms"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "600 ms"
          },
          {
            "label": "Yükleme",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "fotoğraflar",
          "fotoğraflar"
        ]
      },
      {
        "title": "Arama fotoğrafların arkasında bekler",
        "text": [
          "Ana'nın video paketleri aynı kuyruğa, 580 ms'lik fotoğrafların arkasına girer. Sesi karşı tarafa yarım saniyeden fazla gecikmeyle ulaşır ve görüntü donar.",
          "Yükleme <b>hiç hızlanmadı</b>; büyük buffer yalnızca herkese gecikme ekledi."
        ],
        "subs": {
          "ph": "görüntülü arama · donuk"
        },
        "metrics": [
          {
            "label": "Arama gecikmesi",
            "value": "+580 ms"
          }
        ],
        "flows": [
          "fotoğraflar",
          "video",
          "video (geç)"
        ],
        "callout": "\"Beni duyuyor musun? …alo?\""
      },
      {
        "title": "AQM: erken düşür, kuyruğu kısa tut",
        "text": [
          "<b>Active queue management</b>, buffer dolmadan paketleri düşürür (ya da işaretler). CoDel, paketler 100 ms'den uzun süre boyunca 5 ms'den fazla beklediğinde devreye girer.",
          "Yükleme biraz geri çekilir, kuyruk birkaç ms derinlikte kalır ve arama tam yükleme hızında yeniden akıcı olur."
        ],
        "takeaway": "Dolu bir kuyruk hız değil gecikme ekler. Kuyrukları kısa tut ve erken düşür.",
        "subs": {
          "rtr": "kuyruk: ~5 ms",
          "ph": "görüntülü arama · akıcı"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "~25 ms"
          },
          {
            "label": "Yükleme",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "fotoğraflar",
          "video",
          "karışık"
        ]
      }
    ],
    "quiz": [
      {
        "q": "20 Mbit/s'lik bir uplink, kuyrukta 2,5 MB veri tutan bir router'ın arkasında. Dolu bir kuyruk kabaca ne kadar gecikme ekler?",
        "options": [
          "Yaklaşık 1 saniye",
          "Yaklaşık 125 ms",
          "Yaklaşık 10 ms",
          "Hiç, link hızlı"
        ],
        "why": "2,5 MB = 20 Mbit; 20 Mbit/s'de bunun boşalması 1 sn sürer. Sıradaki her paket o kadar bekler."
      },
      {
        "q": "Daha büyük bir router buffer'ı neden yüklemeyi hızlandırmaz?",
        "options": [
          "Throughput'u link hızı sınırlar; fazla buffer paketleri yalnızca daha uzun tutar",
          "Büyük buffer'lar daha çok paket düşürür",
          "TCP buffer'ları yok sayar"
        ],
        "why": "Link her an meşgul olunca throughput link hızına eşittir. Daha derin bir kuyruk yalnızca beklemeyi uzatır."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Bandwidth × delay: hızlı bir link neden yavaş hissettirebilir",
    "summary": "150 ms round trip'li 1 Gbit/s'lik bir link'in meşgul kalması için yolda 18,75 MB olmalıdır; 64 KB'lık bir pencere bunun %0,35'ini kullanır ve küçük aktarımları bandwidth değil round trip'ler yönetir.",
    "nodes": {
      "a": {
        "label": "Veri merkezi A",
        "sub": "198.51.100.0/24",
        "tag": "sunucu"
      },
      "b": {
        "label": "Veri merkezi B",
        "sub": "203.0.113.0/24",
        "tag": "sunucu"
      },
      "fl": {
        "label": "Yoldaki veri",
        "sub": "gereken: ?"
      },
      "ana": {
        "label": "Ana",
        "sub": "50 KB'lık sayfa yükler"
      },
      "near": {
        "label": "Yakın sunucu",
        "sub": "aynı sayfa · 15 ms RTT",
        "tag": "sunucu"
      }
    },
    "edges": {
      "a-b": "1 Gbit/s",
      "b-a": "ACK'ler",
      "ana-b": "sayfa",
      "ana-n": "sayfa"
    },
    "steps": [
      {
        "title": "Hızlı, uzun bir boru",
        "text": [
          "Bir okyanusla ayrılmış iki veri merkezi: aralarında 1 Gbit/s ve 150 ms'lik bir round trip. Link'i bir boru gibi düşün: bandwidth genişliği, gecikme uzunluğu.",
          "İçine sığan veri <b>bandwidth-delay product</b>'tır (BDP)."
        ],
        "metrics": [
          {
            "label": "Bandwidth",
            "value": "1 Gbit/s"
          },
          {
            "label": "RTT",
            "value": "150 ms"
          }
        ],
        "flows": [
          "veri",
          "ACK"
        ]
      },
      {
        "title": "Yolda 18,75 MB olmalı",
        "text": [
          "Boruyu dolu tutmak için gönderici, ilk ACK dönmeden önce tam bir round trip'lik veriyi çıkarmalıdır: 1 Gbit/s × 0,15 sn = 150 Mbit = <b>18,75 MB</b>.",
          "Daha küçük her pencere boruyu kısmen boş bırakır."
        ],
        "takeaway": "BDP = bandwidth × RTT: aynı anda onaylanmamış olması gereken byte'lar.",
        "subs": {
          "fl": "gereken: 18,75 MB"
        },
        "metrics": [
          {
            "label": "BDP",
            "value": "18,75 MB"
          }
        ],
        "flows": [
          "18,75 MB"
        ]
      },
      {
        "title": "64 KB'lık pencere: link'in %0,35'i",
        "text": [
          "Eski tip 64 KB'lık bir pencereyle gönderici 64 KB'tan sonra durur ve ACK'ler için 150 ms bekler. 64 KB ÷ 0,15 sn ≈ 3,5 Mbit/s.",
          "Bu bir <b>long fat network</b>'tür: window scaling ve büyük socket buffer'ları ister, yoksa gigabit boşta kalır."
        ],
        "subs": {
          "fl": "18,75 MB'ın 64 KB'ı"
        },
        "metrics": [
          {
            "label": "Throughput",
            "value": "3,5 Mbit/s"
          },
          {
            "label": "Link kullanımı",
            "value": "%0,35"
          }
        ],
        "flows": [
          "64 KB",
          "ACK"
        ]
      },
      {
        "title": "Küçük aktarımlar: gecikme kazanır",
        "text": [
          "Ana, yine 150 ms uzaktaki veri merkezi B'den 50 KB'lık bir sayfa yüklüyor. 1 Gbit/s'de 50 KB göndermek 0,4 ms sürer, ama TCP handshake ve istek iki round trip tutar: 300 ms.",
          "Küçük aktarımlar <b>latency-bound</b>'dur."
        ],
        "subs": {
          "ana": "50 KB · 300 ms"
        },
        "metrics": [
          {
            "label": "50 KB iletim",
            "value": "0,4 ms"
          },
          {
            "label": "Round trip'ler",
            "value": "300 ms"
          }
        ],
        "flows": [
          "SYN…",
          "GET"
        ]
      },
      {
        "title": "Daha hızlı link mi, daha kısa yol mu?",
        "text": [
          "10 Gbit/s'e yükselt, Ana yaklaşık 0,36 ms kazanır. Bunun yerine sayfayı 15 ms uzaktan sun, yaklaşık 270 ms kazanır.",
          "Büyük aktarımlar en az BDP kadar büyük bir pencere ister; küçükler <b>daha az, daha kısa</b> round trip ister."
        ],
        "takeaway": "Toplu veriyi pencere ÷ RTT sınırlar; küçük istekleri round trip sayısı.",
        "subs": {
          "fl": "pencere ≥ 18,75 MB",
          "ana": "50 KB · 30 ms"
        },
        "metrics": [
          {
            "label": "10× bandwidth",
            "value": "−0,36 ms"
          },
          {
            "label": "10× yakın",
            "value": "−270 ms"
          }
        ],
        "flows": [
          "30 ms",
          "18,75 MB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "100 Mbit/s'lik bir yolun RTT'si 80 ms. Bandwidth-delay product'ı nedir?",
        "options": [
          "1 MB",
          "8 MB",
          "100 KB",
          "12,5 MB"
        ],
        "why": "100 Mbit/s × 0,08 sn = 8 Mbit = 1 MB. Yolu meşgul tutmak için yolda bu kadar veri olmalı."
      },
      {
        "q": "20 KB'lık bir API cevabı, 200 ms RTT'li 1 Gbit/s'lik bir link üzerinden 400 ms'de geliyor. En çok ne yardımcı olur?",
        "options": [
          "10 Gbit/s'lik bir link",
          "Daha büyük bir TCP penceresi",
          "Açık bir bağlantıyı yeniden kullanmak ya da client'a daha yakın bir sunucu"
        ],
        "why": "20 KB'ın kendisini göndermek mikrosaniyeler sürer. Süre iki round trip'tir; birini kaldırmak ya da kısaltmak tek büyük kazançtır."
      }
    ]
  }
});
