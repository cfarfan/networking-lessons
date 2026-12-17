// Türkçe: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Sunucunun haberi olunca: polling, long polling, SSE",
    "summary": "10.000 izleyicili bir kargo takip sayfası, 5 saniyede bir sormaktan sunucunun içine yazdığı tek bir açık stream'e geçer.",
    "nodes": {
      "ana": {
        "label": "Ana'nın tarayıcısı",
        "sub": "#881 siparişini izliyor"
      },
      "server": {
        "label": "Takip sunucusu",
        "sub": "10.000 izleyici"
      },
      "courier": {
        "label": "Kurye uygulaması",
        "sub": "dakikada bir yeni konum"
      }
    },
    "edges": {
      "a-s": "GET /status",
      "s-a": "değişiklik yok",
      "c-s": "konum"
    },
    "steps": [
      {
        "title": "Polling: 5 sn'de bir \"yeni bir şey var mı?\"",
        "text": [
          "Ana paketini izliyor. Sayfa <b>polling</b> kullanıyor: 5 saniyede bir yeni bir istek gönderip durumu soruyor.",
          "Kurye pini dakikada yalnızca bir kez oynatıyor, bu yüzden her 12 cevaptan 11'i \"değişiklik yok\" diyor. 10.000 izleyiciyle bu saniyede 2.000 istek eder, çoğu boşa."
        ],
        "metrics": [
          {
            "label": "İstek",
            "value": "2.000 / sn"
          },
          {
            "label": "Haberli",
            "value": "12'de 1"
          }
        ],
        "flows": [
          "GET",
          "değişiklik yok"
        ]
      },
      {
        "title": "Haber bir sonraki poll'u bekler",
        "text": [
          "Kurye bir konum gönderdiğinde sunucu bunu Ana'ya söyleyemez. Onun bir sonraki isteğini beklemek zorundadır; bu 5 sn'ye kadar sürebilir (ortalama 2,5 sn).",
          "1 sn'de bir poll beklemeyi kısaltırdı, ama yükü beşe katlardı: saniyede 10.000 istek. Bu takasa <b>polling vergisi</b> denir."
        ],
        "labels": {
          "s-a": "yeni konum"
        },
        "metrics": [
          {
            "label": "Gecikme",
            "value": "5 sn'ye kadar"
          },
          {
            "label": "1 sn'de bir poll",
            "value": "10.000 / sn"
          }
        ],
        "flows": [
          "konum",
          "GET",
          "yeni konum"
        ]
      },
      {
        "title": "Long polling: isteği açık tut",
        "text": [
          "<b>Long polling</b>'de sunucu \"değişiklik yok\" diye cevap vermez. İsteği bir haber olana ya da 30 sn gibi bir timeout dolana kadar açık tutar.",
          "Ana bir cevap aldığı anda sayfası yeniden sorar. Haber neredeyse anında gelir ve istekler saniyede yaklaşık 330'a düşer."
        ],
        "labels": {
          "a-s": "GET, bekletilir"
        },
        "metrics": [
          {
            "label": "İstek",
            "value": "~330 / sn"
          },
          {
            "label": "Gecikme",
            "value": "~0 sn"
          }
        ],
        "flows": [
          "GET (bekler)",
          "konum",
          "yeni konum"
        ],
        "callout": "10.000 istek bekliyor · haberde ya da 30 sn sonra cevap"
      },
      {
        "title": "Server-Sent Events: hiç bitmeyen tek bir cevap",
        "text": [
          "<b>Server-Sent Events</b> (SSE) ile tarayıcı tek bir GET gönderir, sunucu <code>text/event-stream</code> ile cevap verir ve yazmaya devam eder.",
          "Her event, bir <code>id</code> ve <code>data</code> içeren birkaç metin satırıdır. Sayfa açık kaldığı sürece izleyici başına tek istek."
        ],
        "labels": {
          "a-s": "GET, bir kez",
          "s-a": "event stream"
        },
        "metrics": [
          {
            "label": "İstek",
            "value": "izleyici başına 1"
          },
          {
            "label": "Açık stream",
            "value": "10.000"
          }
        ],
        "flows": [
          "konum",
          "id: 41",
          "id: 42"
        ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "Bağlantı kopar: kaldığın yerden devam et",
        "text": [
          "Ana'nın treni bir tünele girer ve stream kopar. Tarayıcının EventSource'u birkaç saniye sonra kendiliğinden yeniden bağlanır.",
          "<b>Last-Event-ID</b>: 42 gönderir, böylece sunucu Ana'nın kaçırdığı event 43'ü yeniden oynatır, sonra devam eder."
        ],
        "takeaway": "Polling sorar, long polling bekler, SSE akıtır. Sunucudan tarayıcıya haber için canlı olan en basiti SSE'dir.",
        "labels": {
          "a-s": "yeniden bağlan"
        },
        "metrics": [
          {
            "label": "Kaçırılan event",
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
        "q": "Bir borsa sayfası 6.000 izleyici için 2 sn'de bir poll yapıyor, ama fiyatlar 20 sn'de bir değişiyor. Saniyede kabaca kaç istek haber taşımaz?",
        "options": [
          "300",
          "2.700",
          "3.000",
          "6.000"
        ],
        "why": "6.000 izleyici / 2 sn = saniyede 3.000 istek. Her 10 poll'dan yalnızca biri bir değişiklik görür, bu yüzden saniyede yaklaşık 2.700'ü boş döner."
      },
      {
        "q": "Bir SSE stream'i event 118'den sonra kopuyor. Sunucunun event 119 ve 120'yi kaybetmemesini ne sağlar?",
        "options": [
          "Tarayıcı son GET body'sini yeniden gönderir",
          "Tarayıcı Last-Event-ID: 118 ile yeniden bağlanır",
          "TCP kayıp event'leri yeniden bağlandıktan sonra yeniden gönderir",
          "Sunucu long polling'e geçer"
        ],
        "why": "EventSource kendiliğinden yeniden bağlanır ve gördüğü son id'yi gönderir; sunucu ondan sonraki her şeyi yeniden oynatır. Yeni bir TCP bağlantısı eskisinin verisini yeniden gönderemez."
      }
    ]
  },
  "websockets": {
    "title": "WebSocket'ler",
    "summary": "Bir ekip sohbet uygulaması 50.000 çift yönlü bağlantıyı açık tutar: tek bir HTTP upgrade, sonra iki yönde frame'ler, hayatta kalmak için ping'ler ve bir sunucu değiştirilirken dikkatli yeniden bağlanmalar.",
    "nodes": {
      "ben": {
        "label": "Ben'in laptop'u",
        "sub": "sohbet sekmesi açık"
      },
      "ana": {
        "label": "Ana'nın telefonu",
        "sub": "aynı kanal"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "bir socket, bir sunucu"
      },
      "ws1": {
        "label": "Sohbet sunucusu A",
        "sub": "25.000 açık socket"
      },
      "ws2": {
        "label": "Sohbet sunucusu A'",
        "sub": "yeni sürüm, boş"
      }
    },
    "edges": {
      "b-l": "GET + Upgrade",
      "a-l": "socket",
      "l-1": "aynı socket",
      "l-2": "yeniden bağlan"
    },
    "steps": [
      {
        "title": "Bir HTTP isteği olarak başlar",
        "text": [
          "Ben sohbeti açar. Tarayıcısı <code>Upgrade: websocket</code> ile sıradan bir GET gönderir ve bu bağlantıda protokol değiştirmeyi ister.",
          "Sunucu <b>101 Switching Protocols</b> ile kabul eder. Bundan sonra TCP bağlantısı artık HTTP değildir: WebSocket frame'leri taşır."
        ],
        "metrics": [
          {
            "label": "Açık socket",
            "value": "50.000"
          },
          {
            "label": "Sunucu başına",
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
        "title": "Artık iki taraf her an konuşabilir",
        "text": [
          "Ben \"deploy bitti mi?\" yazar. Mesaj, yalnızca 2–14 byte header'lı tek bir küçük <b>frame</b> olarak gider, yeni istek yok.",
          "Sunucu onu doğrudan Ana'nın açık socket'inden aşağı iter. Hiçbir tarafın önce sorması gerekmez: kanal çift yönlüdür."
        ],
        "labels": {
          "b-l": "frame'ler"
        },
        "flows": [
          "frame",
          "frame",
          "push",
          "push"
        ],
        "callout": "Ben: deploy bitti mi?"
      },
      {
        "title": "Sessiz socket'ler kesilir, o yüzden ping at",
        "text": [
          "Ana dakikalarca okuyor ama hiçbir şey yazmıyor. NAT kutuları ve proxy'ler boşta görünen bağlantıları, genelde yaklaşık 60 sn sonra düşürür ve iki uca da haber vermez.",
          "Bu yüzden sunucu 30 sn'de bir <b>ping</b> frame'i gönderir, telefon da pong ile cevap verir. Bu trafik yolu açık tutar ve karşı tarafın hayatta olduğunu kanıtlar."
        ],
        "metrics": [
          {
            "label": "Ping aralığı",
            "value": "30 sn"
          },
          {
            "label": "Boşta kesme",
            "value": "~60 sn"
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
        "title": "Her socket tek bir sunucuya bağlıdır",
        "text": [
          "Sunucu A'yı deploy etme zamanı. 25.000 socket'i o makinede yaşıyor; load balancer onları başka birine taşıyamaz.",
          "Bu yüzden A <b>drain</b> edilir: yeni socket almayı bırakır ve her client'a bir Close frame'i gönderir (kod 1001, \"going away\"). Yeni bir kopya, A', hazır."
        ],
        "subs": {
          "ws1": "drain ediliyor"
        },
        "metrics": [
          {
            "label": "Taşınacak client",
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
        "title": "Backoff ve jitter ile yeniden bağlan",
        "text": [
          "25.000 client aynı saniyede yeniden bağlanırsa A' boğulur. Her client yeniden bağlanmadan önce rastgele 0–5 sn bekler ve her başarısızlıktan sonra bu sınırı ikiye katlar: 10 sn, 20 sn…",
          "Buna <b>jitter'lı exponential backoff</b> denir. Yeniden bağlanmalar zamana yayılır ve A' sorunsuz dolar."
        ],
        "takeaway": "Uzun ömürlü socket'ler keepalive, düzgün drain ve jitter'lı yeniden bağlanma ister.",
        "subs": {
          "ws2": "25.000 açık socket",
          "ws1": "boş, durdurulabilir"
        },
        "labels": {
          "a-l": "yeniden bağlan",
          "b-l": "yeniden bağlan"
        },
        "metrics": [
          {
            "label": "Hepsi birden",
            "value": "25.000 / sn"
          },
          {
            "label": "Jitter ile",
            "value": "~5.000 / sn"
          }
        ],
        "flows": [
          "tekrar +0,4 sn",
          "tekrar +1,7 sn",
          "Upgrade"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir WebSocket sohbeti ofiste çalışıyor ama mobil verideki telefonlar bir dakikalık sessizlikten sonra sessizce mesaj almayı bırakıyor. En olası çözüm nedir?",
        "options": [
          "Sunucuyu HTTP/2'ye geçirmek",
          "20–30 sn'de bir ping/pong frame'leri göndermek",
          "Daha büyük bir TCP penceresi kullanmak",
          "Her mesaj için yeni bir socket açmak"
        ],
        "why": "Bir middlebox boştaki bağlantıyı iki tarafa da söylemeden düşürdü. Düzenli ping'ler onu aktif tutar ve ölü karşı tarafları hızla ortaya çıkarır."
      },
      {
        "q": "Client'lar yeniden bağlanma gecikmelerine neden rastgele jitter ekler?",
        "options": [
          "WebSocket handshake'ini daha güvenli yapmak için",
          "Aynı anda kesilen binlerce client aynı anda yeniden bağlanmasın diye",
          "Çünkü tarayıcılar 5 sn'den önce yeniden bağlanmayı engeller",
          "Bağlantıyı eski sunucuya bağlı tutmak için"
        ],
        "why": "Birlikte kopan client'lar birlikte yeniden dener. Rastgelelik sürüyü zamana yayar, böylece yeni sunucu devrilmez."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Bir cevabı stream etmek ve backpressure",
    "summary": "Bir sunucu 2 MB/s okuyan bir telefona 4 GB'lık bir dosya stream ediyor; backpressure olmadan belleği 2 GB'a tırmanır, backpressure ile bellek sabit kalır.",
    "nodes": {
      "file": {
        "label": "Yedek dosyası",
        "sub": "4 GB · disk 500 MB/s"
      },
      "app": {
        "label": "İndirme sunucusu",
        "sub": "bellek: 50 MB"
      },
      "buf": {
        "label": "Socket buffer",
        "sub": "kernel · ~4 MB"
      },
      "ana": {
        "label": "Ana'nın telefonu",
        "sub": "4G'de 2 MB/s okur"
      }
    },
    "edges": {
      "f-a": "64 KB oku",
      "a-b": "yaz",
      "b-p": "veri",
      "p-b": "ACK'ler",
      "b-a": "dolu: bekle"
    },
    "steps": [
      {
        "title": "Body'yi parça parça gönder",
        "text": [
          "Ana 4 GB'lık bir yedek indiriyor. Sunucu onu asla bütün olarak yüklemez: 64 KB okur, socket'e yazar, sonraki parçayı okur. Buna <b>streaming</b> denir.",
          "HTTP/1.1, boyut henüz bilinmiyorsa (bir AI modelinin token'ları) chunked transfer kullanır; HTTP/2 DATA frame'leri gönderir. Aynı fikir."
        ],
        "metrics": [
          {
            "label": "Dosya",
            "value": "4 GB"
          },
          {
            "label": "Sunucu belleği",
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
        "title": "Okuyucu 250× daha yavaş",
        "text": [
          "Disk 500 MB/s veriyor; Ana'nın 4G'deki telefonu 2 MB/s alıyor. TCP'nin <b>receive window</b>'u sunucuya telefonun ne kadar daha kabul edebileceğini söyler.",
          "Kısa sürede pencere dolar, kernel'in birkaç MB'lık socket buffer'ı da dolar. Veri ancak Ana'nın okuduğu hızda çıkabilir."
        ],
        "subs": {
          "buf": "kernel · 4 MB, dolu"
        },
        "metrics": [
          {
            "label": "Disk",
            "value": "500 MB/s"
          },
          {
            "label": "Telefon",
            "value": "2 MB/s"
          }
        ],
        "flows": [
          "segment",
          "pencere: 0"
        ]
      },
      {
        "title": "Yok say, bellek patlar",
        "text": [
          "Saf bir sunucu yine de dosyayı okumaya devam eder ve gönderemediği her chunk'ı kendi belleğindeki <b>sınırsız bir kuyruğa</b> koyar.",
          "Dört saniye sonra RAM'de 2 GB bekliyor. Ana'ninki gibi on yavaş indirme ve process'in belleği biter, öldürülür."
        ],
        "subs": {
          "app": "bellek: 2 GB kuyrukta"
        },
        "metrics": [
          {
            "label": "Sunucu belleği",
            "value": "2 GB"
          },
          {
            "label": "Böyle 10 kullanıcı",
            "value": "bellek biter"
          }
        ],
        "flows": [
          "chunk",
          "bloklu"
        ],
        "callout": "kuyruk: 32.000 chunk ve artıyor"
      },
      {
        "title": "Backpressure: dolu buffer \"bekle\" der",
        "text": [
          "Çözüm <b>backpressure</b>'dır. Socket buffer'ı doluyken bir yazma bloklanır ya da \"şimdi değil\" döner (Node'da <code>write()</code> false döner).",
          "Sunucu bunu dinler: buffer boşalana kadar dosyayı okumayı bırakır. Belleğinde hiçbir şey birikmez."
        ],
        "subs": {
          "app": "bellek: 50 MB, duraklatıldı"
        },
        "metrics": [
          {
            "label": "Sunucu belleği",
            "value": "50 MB"
          }
        ],
        "flows": [
          "duraklat"
        ]
      },
      {
        "title": "En yavaş okuyucu hızı belirler",
        "text": [
          "Ana'nın telefonu okur, ACK'ler pencereyi açar, buffer boşalır ve sunucu sonraki 64 KB'ı okur. Tüm zincir <b>uçtan uca</b> 2 MB/s'de çalışır.",
          "Aynı zincir bir AI token stream'i için de geçerlidir: yavaş bir client, sunucunun belleğini doldurmak yerine yazmalarını yavaşlatır."
        ],
        "takeaway": "Asla sınırsız buffer'lama: okuyucu yavaşsa yazanı duraklat.",
        "subs": {
          "app": "bellek: 50 MB, sabit",
          "buf": "kernel · ~4 MB"
        },
        "labels": {
          "b-a": "boşaldı: devam"
        },
        "metrics": [
          {
            "label": "Sunucu belleği",
            "value": "50 MB, sabit"
          },
          {
            "label": "Hız",
            "value": "uçtan uca 2 MB/s"
          }
        ],
        "flows": [
          "pencere açık",
          "boşaldı",
          "chunk",
          "chunk"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir proxy hızlı bir backend'den okuyor ve yavaş client'lara yazıyor. Belleği çökene kadar büyüyor. Eksik olan ne?",
        "options": [
          "Daha büyük bir TCP initial window",
          "Backpressure: client socket'i doluyken backend'den okumayı durdurmak",
          "Chunked transfer encoding",
          "Daha fazla worker thread"
        ],
        "why": "Proxy aktaramadığı veriyi kabul etmeye devam ediyor. Yazma tarafı doluyken okuma tarafını duraklatmak belleği sınırlı tutar."
      }
    ]
  }
});
