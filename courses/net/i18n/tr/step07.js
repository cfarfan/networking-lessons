// Türkçe: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Kayıp paketler ve retransmission",
    "summary": "Ana'nın laptop'u beş segment gönderir ve üçüncüsü düşer: alıcı 3'ü istemeye devam eder, bir zamanlayıcı dolar ve tek bir yeniden gönderim boşluğu doldurur.",
    "nodes": {
      "snd": {
        "label": "Ana'nın laptop'u",
        "sub": "dosya yüklüyor"
      },
      "rcv": {
        "label": "Sunucu",
        "sub": "198.51.100.20",
        "tag": "sunucu"
      },
      "s1": {
        "label": "1"
      },
      "s2": {
        "label": "2"
      },
      "s3": {
        "label": "3"
      },
      "s4": {
        "label": "4"
      },
      "s5": {
        "label": "5"
      },
      "r1": {
        "label": "1"
      },
      "r2": {
        "label": "2"
      },
      "r3": {
        "label": "3"
      },
      "r4": {
        "label": "4"
      },
      "r5": {
        "label": "5"
      }
    },
    "edges": {
      "data": "segmentler",
      "ack": "ACK'ler"
    },
    "groups": {
      "sbuf": "Gönderici: ACK gelene kadar kopyalar",
      "rbuf": "Alıcı: gelenler"
    },
    "steps": [
      {
        "title": "Gönder, kopyasını tut, ACK'i bekle",
        "text": [
          "Ana bir dosyayı beş segment olarak yüklüyor (oyuncak boyutta). TCP, alıcı bir <b>acknowledgment</b> (ACK) ile onaylayana kadar her birinin kopyasını tutar.",
          "Oyuncak numaralandırmamızda \"ACK n\", \"n'den öncekilerin hepsi bende; sıradaki n'i gönder\" demektir."
        ],
        "metrics": [
          {
            "label": "Gönderilen",
            "value": "5 segment"
          },
          {
            "label": "RTT",
            "value": "100 ms"
          }
        ],
        "flows": [
          "1–5"
        ]
      },
      {
        "title": "Segment 3 düşer",
        "text": [
          "Yoldaki meşgul bir router segment 3'ü düşürür. Segment 1, 2, 4 ve 5 ulaşır.",
          "Alıcıda artık bir <b>boşluk</b> var: 4 ve 5'i 3'ten önce uygulamaya veremez, bu yüzden onları bekletir."
        ],
        "metrics": [
          {
            "label": "Eksik",
            "value": "segment 3"
          }
        ],
        "flows": [
          "1",
          "2",
          "3 kayıp",
          "4",
          "5"
        ]
      },
      {
        "title": "Alıcı 3'ü istemeye devam eder",
        "text": [
          "1 ve 2'den sonra alıcı ACK 2, sonra ACK 3 ile cevap verir. 4 ve 5 gelince yalnızca ACK 3'ü tekrarlayabilir: iki <b>duplicate ACK</b>.",
          "Gönderici artık 1 ve 2'nin kopyalarını silebilir. Hâlâ 3, 4 ve 5'i tutuyor."
        ],
        "flows": [
          "ACK 2",
          "ACK 3",
          "ACK 3 (dup)",
          "ACK 3 (dup)"
        ],
        "callout": "ACK 3, ACK 3, ACK 3… 3 nerede?"
      },
      {
        "title": "Zamanlayıcı dolar",
        "text": [
          "Gönderilen her segment bir <b>retransmission timeout</b> (RTO) başlatır. TCP bunu ölçülen RTT'den ve onun dalgalanması için bir paydan hesaplar; burada 100 ms'lik RTT için oyuncak bir 300 ms.",
          "3'ün ötesinde hiçbir ACK zamanında gelmez, bu yüzden zamanlayıcı dolar."
        ],
        "subs": {
          "snd": "3'ün zamanlayıcısı doldu"
        },
        "metrics": [
          {
            "label": "Ölçülen RTT",
            "value": "100 ms"
          },
          {
            "label": "RTO (oyuncak)",
            "value": "300 ms"
          }
        ]
      },
      {
        "title": "3'ü yeniden gönder; tek ACK hepsini kapsar",
        "text": [
          "Gönderici segment 3'ü kopyasından yeniden gönderir. Alıcı boşluğu doldurur, 1'den 5'e hepsini uygulamaya verir ve ACK 6 ile cevap verir.",
          "Bu tek <b>cumulative ACK</b> 3, 4 ve 5'i bir seferde onaylar."
        ],
        "subs": {
          "snd": "5'i de onaylandı"
        },
        "labels": {
          "data": "3'ü yeniden gönder"
        },
        "metrics": [
          {
            "label": "Teslim edilen",
            "value": "5/5"
          },
          {
            "label": "Yeniden gönderim",
            "value": "1"
          }
        ],
        "flows": [
          "yine 3",
          "ACK 6"
        ]
      },
      {
        "title": "Daha hızlı: üç duplicate, hemen gönder",
        "text": [
          "Daha uzun bir aktarımda segment 6 ve 7 de gelir ve iki ACK 3 daha getirirdi. <b>Üç duplicate ACK</b>'ten sonra TCP zamanlayıcıyı beklemeden hemen yeniden gönderir: fast retransmit.",
          "Yalnızca beş segment olduğu için sadece iki duplicate vardı, bu yüzden işi zamanlayıcı yapmak zorundaydı."
        ],
        "takeaway": "Kopyaları tut, ACK'leri bekle, timeout'ta ya da 3 duplicate ACK'te yeniden gönder.",
        "flows": [
          "dup ACK 3",
          "3'ü gönder"
        ],
        "callout": "3 duplicate ACK → hemen gönder, timeout'u atla"
      }
    ],
    "quiz": [
      {
        "q": "Bir gönderici 1–10 segmentlerini gönderiyor ve segment 4 kayboluyor. Diğer her şey ulaşıyor. Segment 7 geldikten sonra alıcı ne gönderir (oyuncak \"ACK n = sıradaki n'i gönder\")?",
        "options": [
          "ACK 8",
          "ACK 4",
          "ACK 7",
          "4 gelene kadar hiçbir şey"
        ],
        "why": "ACK'ler cumulative'dir: alıcı yalnızca ilk boşluğa kadar onaylayabilir, bu yüzden kayıptan sonraki her segment bir ACK 4 daha tetikler."
      },
      {
        "q": "TCP neden retransmission timeout'unu sabit 1 saniye yerine ölçülen RTT'ye dayandırır?",
        "options": [
          "Sabit bir değer kısa yollarda çok yavaş, uzun yollarda ise çok erken yeniden gönderir",
          "RFC yuvarlak sayıları yasaklar",
          "Alıcı göndericiye ne kadar bekleyeceğini söyleyebilsin diye"
        ],
        "why": "Yollar 1 ms'den yüzlerce ms'ye kadar değişir. Gerçek RTT'yi izleyen bir timeout, ACK'ler hâlâ yoldayken tetiklenmeden hızlı tepki verir."
      }
    ]
  },
  "sliding-window": {
    "title": "Sliding window'lar",
    "summary": "Her round trip'te bir segment göndermek 100 Mbit/s'lik bir link'i neredeyse boş bırakır; yoldaki bir segment penceresi bunu çözer ve pencere ÷ RTT hız sınırını belirler.",
    "nodes": {
      "snd": {
        "label": "Gönderici",
        "sub": "büyük dosya",
        "tag": "sunucu"
      },
      "rcv": {
        "label": "Alıcı",
        "sub": "Ana'nın laptop'u"
      },
      "c1": {
        "label": "1"
      },
      "c2": {
        "label": "2"
      },
      "c3": {
        "label": "3"
      },
      "c4": {
        "label": "4"
      },
      "c5": {
        "label": "5"
      },
      "c6": {
        "label": "6"
      },
      "c7": {
        "label": "7"
      },
      "c8": {
        "label": "8"
      }
    },
    "edges": {
      "data": "link 100 Mbit/s",
      "ack": "ACK'ler"
    },
    "groups": {
      "w1": "pencere = 4",
      "w2": "pencere = 4, 2 kaydı"
    },
    "steps": [
      {
        "title": "Stop-and-wait: round trip başına bir segment",
        "text": [
          "En basit güvenilir gönderici bir segment (1.460 byte) gönderir, sonrakinden önce ACK'ini bekler. Buna <b>stop-and-wait</b> denir.",
          "100 ms RTT ile her 100 ms'de 1.460 byte taşır: yaklaşık 0,12 Mbit/s."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Throughput",
            "value": "0,12 Mbit/s"
          }
        ],
        "flows": [
          "1",
          "ACK"
        ]
      },
      {
        "title": "Link zamanın %99,9'unda boşta",
        "text": [
          "1.460 byte'ı 100 Mbit/s'lik bir link'e koymak yaklaşık 0,12 ms sürer. Sonra link 100 ms'lik round trip'in geri kalanında <b>boşta</b> durur.",
          "Darboğaz link değil. Beklemenin kendisi."
        ],
        "subs": {
          "snd": "ACK bekliyor…"
        },
        "metrics": [
          {
            "label": "Link meşgul",
            "value": "%0,1"
          },
          {
            "label": "Link boşta",
            "value": "%99,9"
          }
        ],
        "flows": [
          "2"
        ]
      },
      {
        "title": "Bir pencere: yolda birçok segment",
        "text": [
          "Bir <b>sliding window</b>, göndericinin yolda onaylanmamış birkaç segmenti olmasına izin verir. 4'lük bir pencereyle (oyuncak) segment 1–4 art arda çıkar.",
          "Gönderici yalnızca 4'ü de çıkmış ve hiçbiri henüz ACK'lenmemişken bekler."
        ],
        "subs": {
          "snd": "4 tanesi yolda"
        },
        "metrics": [
          {
            "label": "Yolda",
            "value": "4 segment"
          }
        ],
        "flows": [
          "1–4"
        ]
      },
      {
        "title": "Her ACK pencereyi kaydırır",
        "text": [
          "1 ve 2'nin ACK'leri geri gelir, bu yüzden pencere iki adım ileri <b>kayar</b>: segment 5 ve 6 hemen çıkabilir.",
          "Pencere her zaman en eski onaylanmamış segmenti ve sonraki birkaçını kapsar."
        ],
        "subs": {
          "snd": "3–6 yolda"
        },
        "flows": [
          "ACK 1, 2",
          "5, 6"
        ]
      },
      {
        "title": "Hız sınırı: pencere ÷ RTT",
        "text": [
          "Round trip başına en fazla bir pencere gönderilir, yani <b>throughput ≤ pencere ÷ RTT</b>. 100 ms üzerinde klasik 64 KB'lık bir pencere 640 KB/s verir, yaklaşık 5 Mbit/s.",
          "100 Mbit/s'lik bir link'te bile tavan budur."
        ],
        "takeaway": "Link hızı ne olursa olsun throughput ≤ pencere ÷ RTT.",
        "subs": {
          "snd": "pencere 64 KB"
        },
        "metrics": [
          {
            "label": "Pencere",
            "value": "64 KB"
          },
          {
            "label": "Throughput",
            "value": "~5 Mbit/s"
          }
        ],
        "flows": [
          "64 KB",
          "ACK'ler"
        ]
      },
      {
        "title": "Link'i doldurmak daha büyük pencere ister",
        "text": [
          "100 ms RTT'de 100 Mbit/s'i doldurmak için yolda 1,25 MB olmalı. TCP'nin window alanı 16 bit'tir (maks. 64 KB), bu yüzden <b>window scale</b> seçeneği onu yaklaşık 1 GB'a kadar çarpar.",
          "Modern sistemler bunu varsayılan olarak açar."
        ],
        "takeaway": "Pencere ≥ link hızı × RTT, yoksa link bekler.",
        "subs": {
          "snd": "pencere 1,25 MB"
        },
        "metrics": [
          {
            "label": "Pencere",
            "value": "1,25 MB"
          },
          {
            "label": "Throughput",
            "value": "100 Mbit/s"
          }
        ],
        "flows": [
          "1,25 MB",
          "ACK'ler"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir aktarım, RTT'si 200 ms olan bir yolda 32 KB'lık bir pencere kullanıyor. En yüksek hızı kabaca nedir?",
        "options": [
          "160 KB/s (yaklaşık 1,3 Mbit/s)",
          "32 KB/s",
          "6,4 MB/s",
          "Link hızı ne ise o"
        ],
        "why": "Round trip başına bir pencere: 32 KB ÷ 0,2 sn = 160 KB/s, link ne kadar hızlı olursa olsun."
      },
      {
        "q": "Stop-and-wait'i uzun bir yolda yavaş yapan nedir?",
        "options": [
          "Segmentler çok büyük",
          "Gönderici her segmentten sonra tam bir RTT boyunca boşta bekler",
          "ACK'ler veriden büyük"
        ],
        "why": "Göndermek bir milisaniyenin kesri kadar sürer; her round trip'in geri kalanı beklemekle geçer. Bir pencere bu beklemeyi daha çok segmentle doldurur."
      }
    ]
  },
  "flow-control": {
    "title": "Flow control: alıcıyı boğma",
    "summary": "Hızlı bir sunucu yavaş bir telefon uygulamasına büyük bir indirme gönderir: telefon ne kadar boş buffer'ı olduğunu duyurur, sıfırda sunucu durur ve yoklar.",
    "nodes": {
      "srv": {
        "label": "Sunucu",
        "sub": "50 MB/s gönderebilir",
        "tag": "sunucu"
      },
      "buf": {
        "label": "Receive buffer",
        "sub": "64 KB'ın 0'ı dolu",
        "tag": "TCP"
      },
      "app": {
        "label": "Podcast uygulaması",
        "sub": "yavaş okur"
      },
      "probe": {
        "label": "Window probe",
        "sub": "1 byte: \"hâlâ sıfır mı?\""
      }
    },
    "edges": {
      "data": "veri",
      "ack": "ACK",
      "read": "uygulama okur"
    },
    "groups": {
      "ph": "Ana'nın telefonu"
    },
    "steps": [
      {
        "title": "Hızlı gönderici, yavaş okuyucu",
        "text": [
          "Bir sunucu Ana'nın telefonuna 200 MB'lık bir podcast gönderiyor. Gelen veri, uygulama okuyana kadar telefonun <b>receive buffer</b>'ında bekler.",
          "Uygulama meşgul ve bir seferde yalnızca 16 KB okuyor. Buffer 64 KB tutuyor."
        ],
        "metrics": [
          {
            "label": "Buffer",
            "value": "64 KB"
          },
          {
            "label": "Boş",
            "value": "64 KB"
          }
        ],
        "flows": [
          "veri",
          "16 KB"
        ]
      },
      {
        "title": "Her ACK ne kadar yer kaldığını söyler",
        "text": [
          "Her ACK <b>receive window</b>'u (rwnd) taşır: buffer'daki boş alan. Gönderici yolda asla bundan fazla onaylanmamış veri bulundurmaz.",
          "Veri birikiyor: 40 KB dolu, yani rwnd = 24 KB."
        ],
        "subs": {
          "buf": "64 KB'ın 40'ı dolu"
        },
        "labels": {
          "ack": "ACK, rwnd"
        },
        "metrics": [
          {
            "label": "Boş",
            "value": "24 KB"
          }
        ],
        "flows": [
          "veri",
          "rwnd 24 KB"
        ]
      },
      {
        "title": "Buffer dolu: rwnd = 0",
        "text": [
          "Buffer dolar. Telefon rwnd = 0 ile ACK'ler, bir <b>zero window</b>: \"dur, yerim yok\".",
          "Sunucu duraklar. Hiçbir şey kaybolmaz; byte'lar sadece göndericide bekler."
        ],
        "subs": {
          "buf": "64 KB'ın 64'ü dolu",
          "srv": "duraklatıldı"
        },
        "metrics": [
          {
            "label": "Boş",
            "value": "0 KB"
          },
          {
            "label": "Gönderim",
            "value": "durdu"
          }
        ],
        "flows": [
          "rwnd 0"
        ]
      },
      {
        "title": "Uygulama okur; pencere yeniden açılır",
        "text": [
          "Uygulama 16 KB okur. Telefon bir <b>window update</b> gönderir: rwnd = 16 KB.",
          "Sunucu tam 16 KB daha gönderir, uygulamanın buffer'ı boşaltmasından hızlı değil."
        ],
        "subs": {
          "buf": "64 KB'ın 48 → 64'ü",
          "srv": "16 KB gönderir"
        },
        "metrics": [
          {
            "label": "Boş",
            "value": "16 KB → 0"
          }
        ],
        "flows": [
          "16 KB",
          "rwnd 16 KB",
          "16 KB"
        ]
      },
      {
        "title": "Update kaybolursa: yokla",
        "text": [
          "O window update kaybolursa iki taraf da sonsuza kadar bekleyebilir. Bu yüzden rwnd 0 iken gönderici bir zamanlayıcı tutar ve minicik bir <b>window probe</b> gönderir; cevap güncel rwnd'yi taşır.",
          "Yoklamalar pencere açılana kadar artan aralıklarla tekrarlanır."
        ],
        "takeaway": "Flow control: alıcı boş buffer'ını duyurarak hızı belirler.",
        "subs": {
          "buf": "64 KB'ın 32'si dolu",
          "srv": "yokluyor"
        },
        "flows": [
          "probe",
          "rwnd 32 KB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir alıcı rwnd = 8 KB duyuruyor. Göndericinin kuyrukta 1 MB'ı ve hızlı bir link'i var. Yolda ne kadar yeni verisi olabilir?",
        "options": [
          "1 MB",
          "8 KB",
          "64 KB",
          "rwnd 0 olana kadar hiçbir şey"
        ],
        "why": "Gönderici, kuyrukta ne olursa olsun onaylanmamış veriyi alıcının duyurduğu pencereyle sınırlar."
      },
      {
        "q": "rwnd 0 iken gönderici neden yoklamaya devam eder?",
        "options": [
          "RTT'yi ölçmek için",
          "Çünkü pencereyi yeniden açan update kaybolmuş olabilir ve başka hiçbir şey bir cevap tetiklemez",
          "Receive buffer'ı sıcak tutmak için"
        ],
        "why": "Bir window update verisiz düz bir ACK'tir, bu yüzden kaybolursa kimse onu yeniden göndermez. Yoklamalar alıcının güncel penceresini tekrarlamasını sağlar."
      }
    ]
  }
});
