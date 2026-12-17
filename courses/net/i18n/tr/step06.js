// Türkçe: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Port'lar ve socket'ler",
    "summary": "Ana'nın laptop'unda aynı anda bir tarayıcı, bir oyun ve bir mail uygulaması çalışıyor: IP adresi paketleri laptop'a, port numarası her birini doğru programa ulaştırır.",
    "nodes": {
      "web": {
        "label": "Tarayıcı",
        "sub": "shop.example"
      },
      "game": {
        "label": "Oyun",
        "sub": "canlı maç"
      },
      "mail": {
        "label": "Mail uygulaması",
        "sub": "gelen kutusuna bakar"
      },
      "os": {
        "label": "OS ağ yığını",
        "sub": "tek IP adresi",
        "tag": "kernel"
      },
      "shop": {
        "label": "Web sunucusu",
        "sub": "203.0.113.10",
        "tag": "sunucu"
      },
      "gsrv": {
        "label": "Oyun sunucusu",
        "sub": "198.51.100.7",
        "tag": "sunucu"
      },
      "msrv": {
        "label": "Mail sunucusu",
        "sub": "203.0.113.25",
        "tag": "sunucu"
      }
    },
    "edges": {
      "o-s": "TCP",
      "o-g": "UDP",
      "o-m": "TCP"
    },
    "groups": {
      "lap": "Ana'nın laptop'u · 192.0.2.10"
    },
    "steps": [
      {
        "title": "Üç program, tek adres",
        "text": [
          "Ana'nın laptop'unun tek bir IP adresi var: 192.0.2.10. Şu anda bir tarayıcı, bir oyun ve bir mail uygulaması aynı anda internetle konuşuyor.",
          "IP her paketi laptop'a ulaştırır. Ama her birini hangi <b>program</b> almalı?"
        ],
        "metrics": [
          {
            "label": "IP adresi",
            "value": "1"
          },
          {
            "label": "Çevrimiçi program",
            "value": "3"
          }
        ],
        "flows": [
          "paket",
          "paket",
          "paket"
        ]
      },
      {
        "title": "Sunucular bilinen port'larda bekler",
        "text": [
          "Bir <b>port</b>, bir makinedeki tek bir programı adlandıran 16 bit'lik bir sayıdır (0–65535). Sunucular üzerinde anlaşılmış numaraları dinler.",
          "HTTPS 443'ü, güvenli IMAP mail 993'ü kullanır. Bu oyunun sunucusu sadece 27015'i seçmiş."
        ],
        "subs": {
          "shop": "203.0.113.10 :443",
          "gsrv": "198.51.100.7 :27015",
          "msrv": "203.0.113.25 :993"
        },
        "labels": {
          "o-s": "TCP :443",
          "o-g": "UDP :27015",
          "o-m": "TCP :993"
        },
        "metrics": [
          {
            "label": "Port boyutu",
            "value": "16 bit"
          },
          {
            "label": "HTTPS",
            "value": ":443"
          }
        ]
      },
      {
        "title": "Her uygulama geçici bir port alır",
        "text": [
          "Bir uygulama bağlantı açınca OS ona yüksek bir aralıktan (IANA kuralına göre 49152–65535) boş bir <b>ephemeral port</b> verir.",
          "Tarayıcı 51000'i, oyun 51001'i, mail uygulaması 51002'yi alır. Ana'nın gönderdiği her paket bu numarayı kaynak port olarak taşır."
        ],
        "subs": {
          "web": "port 51000",
          "game": "port 51001",
          "mail": "port 51002"
        },
        "flows": [
          ":51000",
          ":51001",
          ":51002"
        ]
      },
      {
        "title": "Port programı seçer",
        "text": [
          "Mail sunucusundan gelen bir cevap 192.0.2.10, port 51002'ye adreslenmiş olarak gelir. OS port'u okur ve veriyi yalnızca mail uygulamasına verir.",
          "Gelen paketleri port'a göre programlara dağıtmaya <b>demultiplexing</b> denir."
        ],
        "takeaway": "IP makineyi bulur; port programı bulur.",
        "flows": [
          ":51002'ye",
          "yeni mail"
        ],
        "callout": "hedef port 51002 → Mail uygulaması"
      },
      {
        "title": "Bir socket ve 5-tuple'ı",
        "text": [
          "Bir konuşmanın programdaki ucu bir <b>socket</b>'tir. OS socket'leri beş değerle ayırt eder: kaynak IP, kaynak port, hedef IP, hedef port ve protokol.",
          "Aynı mağazaya ikinci bir tarayıcı sekmesi aç; yalnızca kaynak port farklı olur (51003) ve bu yeterlidir."
        ],
        "takeaway": "Beş değerden herhangi birini değiştir, farklı bir bağlantı olur.",
        "subs": {
          "web": "port 51000, 51003"
        },
        "metrics": [
          {
            "label": "Bağlantı başına değer",
            "value": "5"
          }
        ],
        "flows": [
          "sekme 1",
          "sekme 2",
          ":51000",
          ":51003"
        ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Ben'in laptop'u aynı sunucuya iki görüntülü arama yapıyor, ikisi de UDP ile port 3478'e. OS'u iki aramayı nasıl ayırt eder?",
        "options": [
          "Hedef port'la",
          "Her aramaya verilen kaynak port'la",
          "Sunucunun IP adresiyle",
          "Ayıramaz: sunucu başına yalnızca bir arama çalışır"
        ],
        "why": "Hedef IP, hedef port ve protokol aynı, bu yüzden iki 5-tuple'ı farklı kılan kaynak port'tur."
      },
      {
        "q": "Bir paket 192.0.2.10'a hedef port 993 ile ulaşır. Onu hangi programın okuyacağına ne karar verir?",
        "options": [
          "Laptop'tan önceki router",
          "IP adresi",
          "Port 993'e (ve 5-tuple'ın geri kalanına) bağlı socket'i arayan OS"
        ],
        "why": "Router'lar yalnızca IP adresini kullanır. Paket makineye ulaşınca OS port'u (ve diğer tuple değerlerini) bir socket'le eşler."
      }
    ]
  },
  "udp": {
    "title": "UDP: gönder ve umut et",
    "summary": "Ana'nın sesli araması ve oyunu UDP ile gönderir: handshake yok, yeniden gönderme yok, sıralama yok; kayıp bir paket sadece atlanır, çünkü geç gelen bir paket zaten işe yaramaz.",
    "nodes": {
      "ana": {
        "label": "Ana'nın telefonu",
        "sub": "sesli arama"
      },
      "net": {
        "label": "İnternet",
        "sub": "best effort"
      },
      "ben": {
        "label": "Ben'in telefonu",
        "sub": "sesi çalar"
      },
      "hdr": {
        "label": "UDP header · 8 byte",
        "sub": "kaynak port · hedef port · uzunluk · checksum"
      },
      "game": {
        "label": "Oyun sunucusu",
        "sub": "30 güncelleme / sn",
        "tag": "sunucu"
      }
    },
    "edges": {
      "a-n": "UDP",
      "n-b": "UDP",
      "g-a": "konumlar"
    },
    "steps": [
      {
        "title": "Handshake yok: sadece gönder",
        "text": [
          "Ana, Ben'i arıyor. Telefonu her 20 ms'lik sesi bir <b>datagram</b>'a çevirir ve hemen UDP ile gönderir.",
          "Kurulum yok, bağlantı yok: ilk paket zaten ses taşır."
        ],
        "metrics": [
          {
            "label": "Paket",
            "value": "50 / sn"
          },
          {
            "label": "Kurulum süresi",
            "value": "0 ms"
          }
        ],
        "flows": [
          "#1",
          "#1"
        ]
      },
      {
        "title": "Minicik bir header",
        "text": [
          "<b>UDP header</b> yalnızca 8 byte'tır: kaynak port, hedef port, uzunluk ve checksum, her biri 2 byte.",
          "TCP'nin header'ı en az 20 byte. UDP, IP'ye port'lar ve bir checksum ekler, başka hiçbir şey."
        ],
        "metrics": [
          {
            "label": "UDP header",
            "value": "8 byte"
          },
          {
            "label": "TCP header",
            "value": "≥ 20 byte"
          }
        ],
        "flows": [
          "8 B + ses"
        ]
      },
      {
        "title": "Paketlerin %2'si hiç ulaşmaz",
        "text": [
          "Ağ <b>best effort</b>'tur: paket düşürebilir. Bu aramada %2'si kayboluyor, elli pakette bir.",
          "UDP bunu fark etmez ve yeniden göndermez. Ben'in uygulaması her 20 ms'lik boşluğu yumuşatarak gizler."
        ],
        "subs": {
          "ben": "boşluk: 20 ms atlandı"
        },
        "metrics": [
          {
            "label": "Kayıp",
            "value": "%2"
          },
          {
            "label": "Yeniden gönderim",
            "value": "0"
          }
        ],
        "flows": [
          "#7",
          "#8 kayıp",
          "#7"
        ]
      },
      {
        "title": "Geç kalan işe yaramaz",
        "text": [
          "Neden yeniden göndermiyor? Ben'in telefonu sesi yalnızca yaklaşık 60 ms'lik bir buffer ile çalar. Yeniden gönderim bir round trip artı bir timeout ister, yani zamanı geçtikten sonra gelir.",
          "Canlı ses için <b>çok geç</b> gelen bir paket, kaybolan kadar kötüdür."
        ],
        "takeaway": "Eski verinin değeri yoksa yeniden göndermek yalnızca gecikme ekler.",
        "flows": [
          "#8 yine?"
        ],
        "callout": "#8'in zamanı 100 ms önceydi: at"
      },
      {
        "title": "Sıra da yok: uygulama karar verir",
        "text": [
          "UDP datagram'ları uygulamaya hangi sırayla gelirlerse öyle verir. Bir oyun sunucusu saniyede 30 konum güncellemesi gönderir; güncelleme 41 kaybolursa 33 ms sonra güncelleme 42 onun yerini alır.",
          "Önemseyen uygulamalar kendi <b>sequence numaralarını</b> ekler ve ellerindekinden eski her şeyi yok sayar."
        ],
        "subs": {
          "ana": "sesli arama + oyun"
        },
        "metrics": [
          {
            "label": "Güncelleme aralığı",
            "value": "33 ms"
          }
        ],
        "flows": [
          "konum 41",
          "konum 42"
        ]
      },
      {
        "title": "UDP'nin kazandığı yerler",
        "text": [
          "UDP kısa sorulara ve canlı veriye uyar: bir <b>DNS</b> sorgusu bir datagram gider, bir datagram gelir; timeout olursa uygulama yeniden sorar. Ses, görüntülü arama ve oyunlar onu kullanır, çünkü taze olan eksiksiz olanı yener."
        ],
        "takeaway": "UDP: port'lar ve bir checksum. Sıra, yeniden gönderim ve hız ayarı uygulamaya kalır.",
        "flows": [
          "ses",
          "ses",
          "konum 43"
        ]
      }
    ],
    "quiz": [
      {
        "q": "UDP üzerinden canlı bir spor yayını 900. frame'i kaybeder. İzleyici şimdi 960. frame'i izliyor. Oynatıcı ne yapmalı?",
        "options": [
          "Sunucudan 900. frame'i yeniden göndermesini istemeli",
          "900. frame gelene kadar duraklatmalı",
          "Atlamalı ve en yeni frame'leri oynatmaya devam etmeli",
          "Daha büyük bir UDP header'a geçmeli"
        ],
        "why": "900. frame artık geçmişte kaldı. Canlı veride bir boşluğu atlamak, yeniden gönderimi beklemekten daha ucuzdur."
      },
      {
        "q": "Bir UDP header ne kadar büyüktür?",
        "options": [
          "8 byte",
          "20 byte",
          "40 byte"
        ],
        "why": "Dört adet 2 byte'lık alan: kaynak port, hedef port, uzunluk, checksum. TCP en az 20 byte ister."
      }
    ]
  },
  "tcp-handshake": {
    "title": "TCP'nin three-way handshake'i",
    "summary": "Ana'nın Lima'daki laptop'u 120 ms uzaktaki Virginia'da bir sunucuya TCP bağlantısı açar: tek bir byte veriden önce üç segment, bir round trip.",
    "nodes": {
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "Lima"
      },
      "srv": {
        "label": "shop.example",
        "sub": "Virginia · :443"
      },
      "tl": {
        "label": "Zaman çizelgesi",
        "sub": "t = 0 ms"
      }
    },
    "edges": {
      "a-s": "sunucuya",
      "s-a": "Ana'ya"
    },
    "steps": [
      {
        "title": "Lima'dan Virginia'ya: 120 ms round trip",
        "text": [
          "Ana, Virginia'daki bir sunucudan bir sayfa istiyor. Bir paket her yönde yaklaşık 60 ms sürüyor, yani bir <b>round trip time</b> (RTT) 120 ms.",
          "TCP, iki taraf bir bağlantı olduğunda anlaşmadan veri göndermez."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "120 ms"
          },
          {
            "label": "Tek yön",
            "value": "60 ms"
          }
        ]
      },
      {
        "title": "SYN: \"konuşalım, 8152'den başlıyorum\"",
        "text": [
          "Ana'nın laptop'u bir <b>SYN</b> segmenti gönderir. Bu, onun başlangıç sequence numarasını taşır: rastgele 32 bit'lik bir değer; burada oyuncak bir 8152.",
          "Rastgele başlangıç numaraları, eski bir bağlantıdan kalan başıboş segmentlerin ya da kör bir saldırganın araya girmesini önler."
        ],
        "subs": {
          "tl": "t = 60 ms: SYN ulaşır"
        },
        "labels": {
          "a-s": "SYN"
        },
        "flows": [
          "SYN seq=8152"
        ],
        "callout": "SYN, seq = 8152 (oyuncak; gerçekleri rastgele)"
      },
      {
        "title": "SYN-ACK: \"aldım, ben 30117'den başlıyorum\"",
        "text": [
          "Sunucu tek bir <b>SYN-ACK</b> segmentiyle cevap verir: kendi rastgele başlangıcı (oyuncak 30117) ve ack = 8153, yani \"SYN'ini aldım, sıradaki byte 8153'ü gönder\".",
          "Ana başladıktan 120 ms sonra ona ulaşır."
        ],
        "subs": {
          "tl": "t = 120 ms: SYN-ACK ulaşır"
        },
        "labels": {
          "s-a": "SYN-ACK"
        },
        "flows": [
          "SYN-ACK"
        ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK ve hemen arkasında veri",
        "text": [
          "Ana son <b>ACK</b>'i (ack = 30118) gönderir ve isteğini aynı uçuşa koyabilir. Handshake, herhangi bir veri hareket etmeden önce tam bir RTT tuttu.",
          "İstek 180 ms'de ulaşır; cevabın ilk byte'ı Ana'ya 240 ms'de varır."
        ],
        "takeaway": "Yeni bir TCP bağlantısı veriden önce bir round trip tutar.",
        "subs": {
          "tl": "t = 240 ms: ilk cevap byte'ı"
        },
        "labels": {
          "a-s": "ACK + istek",
          "s-a": "veri"
        },
        "metrics": [
          {
            "label": "Handshake",
            "value": "120 ms"
          },
          {
            "label": "İlk cevap byte'ı",
            "value": "240 ms"
          }
        ],
        "flows": [
          "ACK + GET",
          "sayfa"
        ]
      },
      {
        "title": "Kapatma: her yön için bir FIN",
        "text": [
          "Ana işini bitirince her taraf bir <b>FIN</b> (\"benden başka veri yok\") gönderir ve diğeri ACK'ler: en fazla dört segment, bir ACK bir FIN'le birlikte giderse çoğu zaman üç.",
          "Önce kapatan taraf, geç kalan başıboş segmentler ölsün diye TIME-WAIT'te kısa bir süre bekler."
        ],
        "takeaway": "Açma: SYN, SYN-ACK, ACK. Kapatma: her yönde bir FIN ve bir ACK.",
        "subs": {
          "tl": "kapandı · Ana TIME-WAIT'te"
        },
        "labels": {
          "a-s": "FIN",
          "s-a": "ACK, FIN"
        },
        "flows": [
          "FIN",
          "ACK + FIN"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Madrid'deki bir telefon 80 ms (round trip) uzaktaki bir sunucuya yeni bir TCP bağlantısı açar ve handshake'ten hemen sonra bir istek gönderir. Cevabın ilk byte'ı en erken ne zaman gelir?",
        "options": [
          "80 ms",
          "160 ms",
          "240 ms",
          "40 ms"
        ],
        "why": "SYN/SYN-ACK için bir RTT, sonra istek ve cevap için bir RTT: 2 × 80 ms = 160 ms (sunucu süresi hariç)."
      },
      {
        "q": "Her taraf neden 0'dan başlamak yerine rastgele bir başlangıç sequence numarası seçer?",
        "options": [
          "Header'ı sıkıştırmak için",
          "Eski bir bağlantıdan ya da kör bir saldırgandan gelen segmentlerin yeni bağlantıya uyması pek olası olmasın diye",
          "Handshake'i hızlandırmak için"
        ],
        "why": "Bir segment yalnızca sequence numarası beklenen pencereye düşerse kabul edilir. Rastgele başlangıç noktaları, eski ya da sahte segmentlerin neredeyse her zaman ıskalamasını sağlar."
      }
    ]
  }
});
