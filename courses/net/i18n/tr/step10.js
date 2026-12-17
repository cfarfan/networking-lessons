// Türkçe: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: istek ve cevap",
    "summary": "Ana'nın tarayıcısı shop.example'dan /products'ı ister: bir request line ve header'lar gider, bir status code, header'lar ve bir body geri gelir; yavaş bir cevap bir sonrakini bekletir.",
    "nodes": {
      "br": {
        "label": "Ana'nın tarayıcısı",
        "sub": "shop.example"
      },
      "srv": {
        "label": "shop.example",
        "sub": "web sunucusu · :443"
      },
      "codes": {
        "label": "Status code'lar",
        "sub": "2xx tamam · 3xx başka yere bak · 4xx client hatası · 5xx sunucu hatası"
      }
    },
    "edges": {
      "req": "istek",
      "res": "cevap"
    },
    "steps": [
      {
        "title": "İstek: bir satır metin ve header'lar",
        "text": [
          "HTTP/1.1 düz metindir. Tarayıcı bir <b>request line</b> (method, path, sürüm), sonra Host gibi header'lar, sonra boş bir satır gönderir.",
          "Bir GET'in body'si yoktur; bir POST boş satırdan sonra bir body taşırdı."
        ],
        "metrics": [
          {
            "label": "Method",
            "value": "GET"
          }
        ],
        "flows": [
          "GET /products"
        ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "Cevap: status, header'lar, body",
        "text": [
          "Sunucu bir status line, header'lar, boş bir satır ve <b>body</b> ile cevap verir: burada 18.240 byte HTML.",
          "Content-Type body'nin ne olduğunu söyler; Content-Length nerede bittiğini."
        ],
        "metrics": [
          {
            "label": "Status",
            "value": "200 OK"
          },
          {
            "label": "Body",
            "value": "18.240 B"
          }
        ],
        "flows": [
          "200 OK"
        ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Status code'lar hikâyeyi anlatır",
        "text": [
          "Üç haneli <b>status code</b>, bir client'ın okuduğu ilk şeydir. 301 Moved Permanently takip edilecek bir Location header'ı ile gelir; 404 Not Found böyle bir path olmadığı demektir; 503 Service Unavailable sonra dene demektir."
        ],
        "metrics": [
          {
            "label": "301",
            "value": "taşındı"
          },
          {
            "label": "404",
            "value": "bulunamadı"
          },
          {
            "label": "503",
            "value": "hizmet dışı"
          }
        ],
        "flows": [
          "301",
          "404",
          "503"
        ]
      },
      {
        "title": "Keep-alive: bağlantıyı yeniden kullan",
        "text": [
          "Bir TCP bağlantısı açmak bir round trip tutar, bu yüzden HTTP/1.1 onu varsayılan olarak açık tutar: bir <b>persistent connection</b>.",
          "Sonraki istek, GET /logo.png, yeni bir handshake olmadan aynı bağlantıdan çıkar."
        ],
        "subs": {
          "br": "1 bağlantı, yeniden kullanılır"
        },
        "metrics": [
          {
            "label": "Kazanılan handshake",
            "value": "her biri 1 RTT"
          }
        ],
        "flows": [
          "GET /logo.png",
          "200 OK"
        ]
      },
      {
        "title": "Yavaş bir cevap hattı tıkar",
        "text": [
          "Tarayıcı iki isteği art arda gönderse bile (<em>pipelining</em>), HTTP/1.1 sırayla cevap vermek zorundadır. /products'ın hazırlanması 800 ms sürer, bu yüzden logo hazır olsa da arkasında bekler.",
          "Buna <b>head-of-line blocking</b> denir."
        ],
        "subs": {
          "srv": "/products hazırlanıyor…"
        },
        "metrics": [
          {
            "label": "Logo gecikmesi",
            "value": "+800 ms"
          }
        ],
        "flows": [
          "/products",
          "/logo.png",
          "products (800 ms)",
          "logo bekler"
        ],
        "callout": "logo hazır ama /products'ın arkasında"
      },
      {
        "title": "Geçici çözüm: altı bağlantı",
        "text": [
          "Tarayıcılar bunu host başına yaklaşık <b>altı bağlantıya</b> kadar açıp istekleri aralarına dağıtarak aşar.",
          "İşe yarar, ama her bağlantının kendi handshake'i ve kendi congestion window'u olması gerekir."
        ],
        "takeaway": "HTTP/1.1: bağlantı başına bir seferde bir istek, bu yüzden tarayıcılar birkaç tane açar.",
        "subs": {
          "br": "6 bağlantıya kadar",
          "srv": "web sunucusu · :443"
        },
        "labels": {
          "req": "6 bağlantı"
        },
        "flows": [
          "bağl. 1",
          "bağl. 2",
          "bağl. 3",
          "cevaplar"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir client /old-page'i istiyor ve \"Location: /new-page\" ile \"301 Moved Permanently\" alıyor. Ne yapmalı?",
        "options": [
          "Bir hata sayfası göstermeli",
          "Bunun yerine /new-page'i istemeli",
          "/old-page'i sonra yeniden denemeli",
          "Bağlantıyı kapatmalı"
        ],
        "why": "3xx kodları \"başka yere bak\" demektir; Location header'ı nereye bakılacağını söyler. Tarayıcılar onu otomatik takip eder."
      },
      {
        "q": "İki istek aynı HTTP/1.1 bağlantısından çıkıyor. İlki sunucuda 2 sn, ikincisi 10 ms istiyor. İkinci cevap ne zaman gelebilir?",
        "options": [
          "Yaklaşık 10 ms sonra",
          "Ancak ilk cevap gönderildikten sonra",
          "Hiç; HTTP/1.1 bağlantı başına tek isteğe izin verir"
        ],
        "why": "Tek bir HTTP/1.1 bağlantısındaki cevaplar istek sırasıyla döner, bu yüzden hızlı olan yavaşın arkasında bekler."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Bir sayfa yüklemesinde round trip saymak",
    "summary": "100 ms RTT'de shop.example'ın soğuk yüklemesi, herhangi bir içerik gelmeden önce DNS, TCP, TLS ve HTML isteğine 400 ms harcar; yakındaki bir CDN edge'i TCP, TLS ve HTML gidişlerini 300 ms'den 30 ms'ye indirir.",
    "nodes": {
      "ana": {
        "label": "Ana'nın tarayıcısı",
        "sub": "soğuk: cache yok"
      },
      "dns": {
        "label": "DNS resolver",
        "sub": "shop.example?",
        "tag": "DNS"
      },
      "orig": {
        "label": "Origin sunucu",
        "sub": "RTT 100 ms",
        "tag": "sunucu"
      },
      "cdn": {
        "label": "CDN edge",
        "sub": "RTT 10 ms",
        "tag": "CDN"
      }
    },
    "edges": {
      "a-d": "sorgu",
      "a-o": "origin'e",
      "o-a": "geri",
      "a-c": "hepsi"
    },
    "steps": [
      {
        "title": "Soğuk bir sayfa yüklemesi",
        "text": [
          "Ana bugün shop.example'ı ilk kez açıyor. Hiçbir şey cache'te değil: adres yok, bağlantı yok, anahtar yok.",
          "Hesabı görünür tutmak için her <b>round trip</b>'i 100 ms say (oyuncak: sunucu uzakta)."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Geçen süre",
            "value": "0 ms"
          }
        ]
      },
      {
        "title": "Round trip 1: DNS",
        "text": [
          "Önce isim: shop.example'ın 203.0.113.10'da olduğunu öğrenmek için tek bir <b>DNS sorgusu</b>.",
          "Sayfanın tek bir byte'ı bile henüz hareket etmedi."
        ],
        "subs": {
          "dns": "→ 203.0.113.10"
        },
        "metrics": [
          {
            "label": "Round trip",
            "value": "1"
          },
          {
            "label": "Geçen süre",
            "value": "100 ms"
          }
        ],
        "flows": [
          "A?",
          "203.0.113.10"
        ]
      },
      {
        "title": "Round trip 2: TCP handshake",
        "text": [
          "Sonra bir <b>TCP handshake</b>: SYN gider, SYN-ACK gelir. Ana'nın ACK'i sonraki mesajla birlikte gidebilir, bu yüzden bir round trip tutar."
        ],
        "labels": {
          "a-o": "SYN",
          "o-a": "SYN-ACK"
        },
        "metrics": [
          {
            "label": "Round trip",
            "value": "2"
          },
          {
            "label": "Geçen süre",
            "value": "200 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN-ACK"
        ]
      },
      {
        "title": "Round trip 3: TLS 1.3",
        "text": [
          "HTTPS anahtar ister. Bir <b>TLS 1.3</b> handshake'i bir round trip sürer: ClientHello gider, ServerHello ve sertifika gelir. (TLS 1.2 iki tane isterdi.)"
        ],
        "subs": {
          "ana": "TLS hazır"
        },
        "labels": {
          "a-o": "ClientHello",
          "o-a": "ServerHello"
        },
        "metrics": [
          {
            "label": "Round trip",
            "value": "3"
          },
          {
            "label": "Geçen süre",
            "value": "300 ms"
          }
        ],
        "flows": [
          "ClientHello",
          "ServerHello + cert"
        ]
      },
      {
        "title": "Round trip 4: HTML ve devamı",
        "text": [
          "GET / ancak şimdi çıkar. HTML'in ilk byte'ı 400 ms'de gelir: <b>time to first byte</b>.",
          "HTML sonra CSS, script ve görselleri adlandırır; bunlar en az bir round trip daha tutar, bu yüzden içerik 500 ms ya da daha sonra görünür."
        ],
        "labels": {
          "a-o": "GET",
          "o-a": "HTML"
        },
        "metrics": [
          {
            "label": "İlk HTML byte'ı",
            "value": "400 ms"
          },
          {
            "label": "Stilli sayfa",
            "value": "500+ ms"
          }
        ],
        "flows": [
          "GET /",
          "HTML",
          "CSS, JS…"
        ]
      },
      {
        "title": "Daha kısa gidişler: bir CDN edge'i",
        "text": [
          "Bir <b>CDN</b>, kullanıcılara yakın sunucular işletir. Ana'nın TCP, TLS ve HTML gidişleri artık 10 ms uzaktaki bir edge'e gider: 300 yerine 30 ms; cache'lenmiş CSS ve görseller de aynı yerden gelir.",
          "Daha az ve daha kısa round trip, daha kalın bir boruyu yener."
        ],
        "takeaway": "Önce round trip'leri say: DNS, TCP, TLS, HTML. Her biri tam bir RTT tutar.",
        "metrics": [
          {
            "label": "Origin",
            "value": "400 ms"
          },
          {
            "label": "CDN edge",
            "value": "~130 ms"
          }
        ],
        "flows": [
          "TCP",
          "TLS",
          "HTML"
        ]
      }
    ],
    "quiz": [
      {
        "q": "60 ms RTT'li bir yolda soğuk bir HTTPS yüklemesi (TLS 1.3); DNS de 60 ms sürüyor. Sunucu süresini yok sayarsak ilk HTML byte'ı ne zaman gelir?",
        "options": [
          "60 ms",
          "180 ms",
          "240 ms",
          "360 ms"
        ],
        "why": "Dört round trip: DNS, TCP, TLS 1.3 ve HTML isteği. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Origin'den uzak kullanıcılar için soğuk yüklemeyi en çok hangi değişiklik kısaltır?",
        "options": [
          "Sunucunun bandwidth'ini ikiye katlamak",
          "Kullanıcılara yakın bir CDN edge'inden sunmak",
          "HTML'i %10 sıkıştırmak"
        ],
        "why": "Handshake'ler ve istekler round trip tutar. Yakın bir edge her birini kısaltır; küçük bir sayfa için bandwidth pek önemli değildir."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: tek bağlantıda birçok istek",
    "summary": "Bir ürün sayfası 40 küçük görsel istiyor: HTTP/2 40 isteğin hepsini aynı anda tek bir TCP bağlantısında stream olarak gönderir, tekrarlanan header'ları sıkıştırır, ama tek bir TCP paketi kaybolunca her stream'i durdurur.",
    "nodes": {
      "br": {
        "label": "Ana'nın tarayıcısı",
        "sub": "40 görsel lazım"
      },
      "srv": {
        "label": "shop.example",
        "sub": "HTTP/2 sunucusu"
      },
      "hp": {
        "label": "HPACK tablosu",
        "sub": "user-agent, cookie, accept… (bir kez saklanır)"
      }
    },
    "edges": {
      "req": "6 bağlantı",
      "res": "görseller"
    },
    "steps": [
      {
        "title": "HTTP/1.1: 40 görsel, 7 tur",
        "text": [
          "Bir ürün sayfası 40 küçük görsel listeliyor. HTTP/1.1'de tarayıcının yolda bağlantı başına bir olmak üzere 6 isteği olabilir, bu yüzden 7 tur gerekir.",
          "100 ms RTT'de bu, çoğu <b>bekleme</b> olan yaklaşık 700 ms eder (oyuncak: minik görseller, sunucu süresi yok)."
        ],
        "metrics": [
          {
            "label": "Tur",
            "value": "7"
          },
          {
            "label": "Süre",
            "value": "~700 ms"
          }
        ],
        "flows": [
          "6 istek",
          "6 görsel"
        ]
      },
      {
        "title": "Tek bağlantı, birçok stream",
        "text": [
          "HTTP/2 tek bir TCP bağlantısı kullanır ve her isteğe 1, 3, 5… diye numaralanan kendi <b>stream</b>'ini verir (client için tek sayılar).",
          "40 isteğin hepsi hiçbir cevabı beklemeden aynı anda çıkar."
        ],
        "subs": {
          "br": "40 stream açık"
        },
        "labels": {
          "req": "1 bağlantı"
        },
        "metrics": [
          {
            "label": "Bağlantı",
            "value": "1"
          },
          {
            "label": "Yoldaki istek",
            "value": "40"
          }
        ],
        "flows": [
          "stream 1",
          "stream 3",
          "stream 5",
          "… stream 79"
        ]
      },
      {
        "title": "Binary frame'ler, iç içe",
        "text": [
          "Her şey binary <b>frame</b>'ler halinde gider: HEADERS ve DATA, her biri stream numarasıyla etiketli. Sunucu aynı bağlantıda birçok görselin frame'lerini iç içe gönderir.",
          "40'ı da yaklaşık bir round trip artı aktarım süresinde gelir."
        ],
        "subs": {
          "br": "40 görsel yüklendi"
        },
        "metrics": [
          {
            "label": "Süre",
            "value": "~100 ms + aktarım"
          }
        ],
        "flows": [
          "DATA s1",
          "DATA s7",
          "DATA s3",
          "DATA s5"
        ]
      },
      {
        "title": "HPACK: tekrarlanan header'ları bir kez gönder",
        "text": [
          "Her istek aynı header'ları tekrarlar: user-agent, cookie'ler, accept. Bu 40 kez 700 byte edebilir.",
          "<b>HPACK</b> iki uçta da bir tablo tutar: daha önce görülen bir header kısa bir index olarak gönderilir, böylece çoğu istek birkaç düzine byte'a küçülür."
        ],
        "metrics": [
          {
            "label": "İlk istek",
            "value": "~700 B"
          },
          {
            "label": "Sonrakiler",
            "value": "~30 B"
          }
        ],
        "flows": [
          "700 B (ilk)",
          "~30 B"
        ]
      },
      {
        "title": "Tek kayıp paket her stream'i durdurur",
        "text": [
          "Sorun şu: HTTP/2'nin altında hâlâ tek bir TCP byte stream'i var. Görsel 4'ün (stream 7) bir paketi kaybolursa TCP, yeniden gönderim gelene kadar ondan sonraki her byte'ı bekletir.",
          "Diğer görsellerin zaten gelmiş frame'leri teslim edilmeden bekler: TCP <b>head-of-line blocking</b>."
        ],
        "takeaway": "HTTP/2, head-of-line blocking'i HTTP'de çözdü, alttaki TCP'de değil.",
        "subs": {
          "br": "1 yeniden gönderim bekliyor"
        },
        "metrics": [
          {
            "label": "Bloklu stream",
            "value": "hepsi"
          },
          {
            "label": "Ek bekleme",
            "value": "≥ 1 RTT"
          }
        ],
        "flows": [
          "s7 kayıp",
          "s9 bekler",
          "s11 bekler"
        ],
        "callout": "TCP: boşluktan sonraki byte'lar bekler"
      }
    ],
    "quiz": [
      {
        "q": "HTTP/2 neden tek bir bağlantıda 40 isteği aynı anda gönderebilirken HTTP/1.1 gönderemez?",
        "options": [
          "HTTP/2 UDP kullanır",
          "Her istek, frame'leri bir stream ID taşıyan ayrı bir stream'dir, bu yüzden cevaplar iç içe geçebilir",
          "HTTP/2 sunucuları daha hızlıdır"
        ],
        "why": "Stream ID'ler iki tarafın tek bir bağlantıda birçok isteğin frame'lerini karıştırıp yine de ayırabilmesini sağlar."
      },
      {
        "q": "Kayıplı bir mobil link'te HTTP/2 bazen 6 bağlantılı HTTP/1.1'den kötü çalışır. Neden?",
        "options": [
          "HPACK kayıpta bozulur",
          "Tek bir kayıp paket, tek TCP bağlantısındaki tüm stream'leri bloklar; 6 bağlantıda yalnızca birini bloklar",
          "HTTP/2 retransmission'ı kapatır"
        ],
        "why": "TCP byte'ları sırayla teslim eder. Her şey tek bağlantıdayken tek bir kayıp her stream'i durdurur."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 ve QUIC",
    "summary": "Ana'nın telefonu shop.example'ı QUIC üzerinden yükler: bağlanmak için bir round trip (devam ederken sıfır), kayıp bir paket yalnızca kendi stream'ini geciktirir ve bağlantı kafe Wi-Fi'ından 4G'ye geçişte hayatta kalır.",
    "nodes": {
      "ph": {
        "label": "Ana'nın telefonu",
        "sub": "HTTP/3"
      },
      "wifi": {
        "label": "Kafe Wi-Fi",
        "sub": "telefon 192.0.2.44",
        "tag": "ağ"
      },
      "lte": {
        "label": "4G ağı",
        "sub": "telefon 198.51.100.77",
        "tag": "ağ"
      },
      "srv": {
        "label": "shop.example",
        "sub": "QUIC · UDP 443"
      }
    },
    "edges": {
      "p-w": "UDP",
      "w-s": "UDP",
      "p-l": "UDP",
      "l-s": "UDP"
    },
    "steps": [
      {
        "title": "QUIC: UDP üzerinde yeniden kurulan transport",
        "text": [
          "<b>QUIC</b> UDP port 443 üzerinde çalışır ve transport işini kendisi yapar: güvenilir teslimat, stream'ler ve congestion control, hepsi şifreli. HTTP/3 onun üzerindeki HTTP'dir.",
          "UDP üzerine kurulması, her router'ı ve kernel'i değiştirmeden uygulamalarda ve tarayıcılarda yayılmasını sağladı."
        ],
        "metrics": [
          {
            "label": "Çalıştığı yer",
            "value": "UDP 443"
          },
          {
            "label": "Şifreli",
            "value": "her zaman"
          }
        ],
        "flows": [
          "QUIC",
          "QUIC"
        ]
      },
      {
        "title": "İki yerine tek handshake",
        "text": [
          "TCP + TLS 1.3, bir istekten önce iki round trip ister: biri TCP, biri TLS için. QUIC, TLS 1.3 mesajlarını kendi handshake'i içinde taşır, bu yüzden bağlantı ve anahtarlar <b>tek round trip</b> sürer."
        ],
        "metrics": [
          {
            "label": "TCP + TLS 1.3",
            "value": "2 RTT"
          },
          {
            "label": "QUIC",
            "value": "1 RTT"
          }
        ],
        "flows": [
          "Initial + ClientHello",
          "Initial + ClientHello",
          "ServerHello"
        ]
      },
      {
        "title": "Tekrar ziyarette 0-RTT",
        "text": [
          "Ana dün ziyaret etti, bu yüzden telefonu bir resumption ticket sakladı. GET'i ilk paketinde gönderir: <b>0-RTT</b>.",
          "Sorun şu: bir saldırgan bu erken veriyi tekrar oynatabilir, bu yüzden sunucular onu yalnızca GET gibi güvenli istekler için kabul eder."
        ],
        "subs": {
          "ph": "devam etti · 0-RTT"
        },
        "metrics": [
          {
            "label": "İstekten önce bekleme",
            "value": "0 RTT"
          }
        ],
        "flows": [
          "hello + GET",
          "hello + GET",
          "sayfa"
        ]
      },
      {
        "title": "Kayıp yalnızca kendi stream'ini durdurur",
        "text": [
          "Sayfa CSS'i stream 0'da, bir script'i stream 4'te ve bir görseli stream 8'de çeker. Görselin bir paketi kaybolur.",
          "QUIC numaralandırmayı ve yeniden gönderimi stream başına yapar, bu yüzden stream 0 ve 4 hemen teslim edilir: her stream <b>bağımsızdır</b>. Yalnızca görsel bekler."
        ],
        "subs": {
          "ph": "CSS ✓ JS ✓ görsel…"
        },
        "metrics": [
          {
            "label": "Bloklu stream",
            "value": "3'te 1"
          }
        ],
        "flows": [
          "stream 0",
          "stream 4",
          "stream 8 kayıp",
          "CSS, JS ✓"
        ]
      },
      {
        "title": "Kafeden çıkış: bağlantı hayatta kalır",
        "text": [
          "Ana dışarı çıkar; telefonu 4G'ye geçer ve yeni bir IP adresi alır. Eski adres ve port'a bağlı bir TCP bağlantısı kopardı.",
          "QUIC paketleri bir <b>connection ID</b> taşır, bu yüzden yeni yolun hızlı bir kontrolünden sonra sunucu aynı bağlantıda devam eder."
        ],
        "takeaway": "QUIC: 1-RTT kurulum, stream başına kayıp kurtarma, ağ değişikliğinde hayatta kalan bağlantılar.",
        "subs": {
          "wifi": "kapsama dışı",
          "ph": "aynı bağlantı"
        },
        "metrics": [
          {
            "label": "Yeni IP",
            "value": "198.51.100.77"
          },
          {
            "label": "Yeniden bağlanma",
            "value": "yok"
          }
        ],
        "flows": [
          "conn ID 7f3a",
          "conn ID 7f3a"
        ]
      }
    ],
    "quiz": [
      {
        "q": "100 ms RTT'li bir yolda, yepyeni bir bağlantıda ilk HTTP isteği ne kadar sonra gönderilebilir?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "İkisi de: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP bir round trip, TLS 1.3 bir tane daha ister. QUIC ikisini bire indirir. 0-RTT yalnızca önceki bir oturuma devam ederken geçerlidir."
      },
      {
        "q": "Bir QUIC bağlantısı Wi-Fi'dan 4G'ye geçişte neden hayatta kalır da bir TCP bağlantısı kalmaz?",
        "options": [
          "QUIC paketleri IP/port tuple'ına dayanmak yerine bir connection ID taşır",
          "4G ağı eski IP'yi iletir",
          "QUIC o kadar hızlı yeniden bağlanır ki kimse fark etmez"
        ],
        "why": "TCP bir bağlantıyı değişen adres ve port'larla tanımlar. QUIC bağlantıyı ID'siyle bulur ve yeni yolu doğrular."
      }
    ]
  }
});
