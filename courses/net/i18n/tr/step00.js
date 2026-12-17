// Türkçe: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Bir URL açınca ne olur",
    "summary": "Ana kafenin Wi-Fi'ında shop.example'ı açar: bir DNS sorgusu, bir TCP handshake, bir TLS handshake ve bir HTTP isteği; her biri aynı birkaç hop üzerinden bir tur paket.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "kafe Wi-Fi"
      },
      "router": {
        "label": "Kafe router'ı",
        "sub": "Wi-Fi'dan kabloya"
      },
      "isp": {
        "label": "ISP",
        "sub": "sağlayıcı"
      },
      "dns": {
        "label": "DNS resolver",
        "sub": "isim → adres"
      },
      "shop": {
        "label": "shop.example",
        "sub": "web sunucusu"
      }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "kablo",
      "i-s": "internet",
      "i-d": "sorgu"
    },
    "steps": [
      {
        "title": "Bir tık, birçok paket",
        "text": [
          "Ana bir kafede oturuyor ve <code>shop.example</code> yazıyor. Sayfa bir saniyeden kısa sürede geliyor.",
          "Perde arkasında laptop'u <b>paket</b> denen küçük veri parçaları gönderiyor. Her biri laptop'tan kafe router'ına, ISP'ye, internetin içinden mağazaya hop hop gidiyor."
        ],
        "metrics": [
          {
            "label": "Mağazaya hop",
            "value": "3 link"
          }
        ],
        "flows": [
          "paket",
          "paket",
          "paket"
        ]
      },
      {
        "title": "Önce: shop.example'ın adresi ne?",
        "text": [
          "Paketler isim değil numara taşır. Bu yüzden laptop önce bir <b>DNS resolver</b>'a sorar: \"shop.example'ın adresi ne?\"",
          "Resolver'da cache'li olduğu için <code>203.0.113.10</code> diye cevap verir. Bir küçük soru, bir küçük cevap: yaklaşık 20 ms."
        ],
        "subs": {
          "ana": "adresi biliyor"
        },
        "metrics": [
          {
            "label": "DNS",
            "value": "20 ms"
          },
          {
            "label": "Şu ana kadar",
            "value": "20 ms"
          }
        ],
        "flows": [
          "shop.example?",
          null,
          null,
          "203.0.113.10",
          null,
          null
        ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Sonra: bir bağlantı aç (TCP)",
        "text": [
          "Artık laptop nereye gideceğini biliyor. Bir handshake ile bir <b>TCP bağlantısı</b> açar: SYN gider, SYN-ACK gelir, sonra bir sonraki mesajdan hemen önce bir ACK çıkar.",
          "Bu bir round trip, yani RTT tutar: kafeden mağazaya ve geri 40 ms."
        ],
        "metrics": [
          {
            "label": "TCP handshake",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Şu ana kadar",
            "value": "60 ms"
          }
        ],
        "flows": [
          "SYN",
          null,
          null,
          "SYN-ACK",
          null,
          null
        ]
      },
      {
        "title": "Sonra: şifrelemede anlaş (TLS)",
        "text": [
          "Mağaza HTTPS kullanıyor, bu yüzden iki taraf bir <b>TLS handshake</b> yapar: mağazanın sertifikasını kontrol eder ve anahtarlarda anlaşırlar.",
          "TLS 1.3'te bu bir round trip daha demek: sayfa verisi hareket etmeden önce 40 ms daha."
        ],
        "subs": {
          "shop": "TLS hazır"
        },
        "metrics": [
          {
            "label": "TLS 1.3",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Şu ana kadar",
            "value": "100 ms"
          }
        ],
        "flows": [
          "ClientHello",
          null,
          null,
          "ServerHello + cert",
          null,
          null
        ]
      },
      {
        "title": "Son olarak: sayfayı iste (HTTP)",
        "text": [
          "Tarayıcı <b>HTTP isteğini</b> ancak şimdi gönderir: <code>GET /</code>. Mağaza sayfayı hazırlar ve bir paket akışı halinde geri gönderir.",
          "Sunucu süresi artı aktarım: yaklaşık 120 ms."
        ],
        "subs": {
          "ana": "sayfa yüklendi"
        },
        "metrics": [
          {
            "label": "HTTP",
            "value": "120 ms"
          },
          {
            "label": "Toplam",
            "value": "220 ms"
          }
        ],
        "flows": [
          "GET /",
          null,
          null,
          "200 OK + HTML",
          null,
          null
        ]
      },
      {
        "title": "Dört tur, tek zincir",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Beklemenin neredeyse yarısı, 220 ms'nin 100'ü, sayfa daha başlamadan yapılan <b>round trip</b>'lerdir.",
          "Bu kurs her parçayı açıyor: link'ler, router'lar, adresler ve üstteki protokoller."
        ],
        "takeaway": "Bir URL açmak = DNS sorgusu → TCP handshake → TLS handshake → HTTP isteği; hepsi aynı hop'lar üzerinden paket olarak.",
        "metrics": [
          {
            "label": "Kurulum (DNS+TCP+TLS)",
            "value": "100 ms"
          },
          {
            "label": "Toplam",
            "value": "220 ms"
          }
        ],
        "flows": [
          "paketler",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ana'nın uzaktaki bir mağazaya round trip'i 40 ms yerine 150 ms. Sayfa yüklemesinin hangi kısmı en çok büyür?",
        "options": [
          "Yalnızca DNS sorgusu",
          "Round trip gerektiren her şey: TCP, TLS ve HTTP",
          "Hiçbiri: round trip'ler mesafeye bağlı değildir",
          "Yalnızca sunucunun sayfayı hazırlarken harcadığı süre"
        ],
        "why": "Her handshake ve isteğin kendisi en az bir round trip tutar, bu yüzden daha uzun bir RTT her turda yeniden ödenir."
      },
      {
        "q": "Laptop neden shop.example'a ulaşmadan önce bir DNS resolver ile konuşur?",
        "options": [
          "Mağazanın sertifikasını kontrol etmek için",
          "Mağazanın IP adresini bulmak için, çünkü paketler numarayla adreslenir",
          "TCP bağlantısını daha hızlı açmak için"
        ],
        "why": "Router'lar paketleri IP adresine göre iletir. DNS önce ismi o adrese çevirir."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Katmanlar: her katman kendi header'ını ekler",
    "summary": "Ana'nın HTTP isteği bir TCP header, bir IP header ve etrafında bir frame alır; her router yalnızca dıştaki frame'i değiştirir.",
    "nodes": {
      "app": {
        "label": "Uygulama",
        "sub": "tarayıcı · HTTP"
      },
      "tcp": {
        "label": "Transport",
        "sub": "TCP · port'lar"
      },
      "ip": {
        "label": "Ağ",
        "sub": "IP · adresler"
      },
      "link": {
        "label": "Link",
        "sub": "Wi-Fi / Ethernet"
      },
      "hana": {
        "label": "Ana",
        "sub": "laptop"
      },
      "r1": {
        "label": "Router A",
        "sub": "Wi-Fi → fiber"
      },
      "r2": {
        "label": "Router B",
        "sub": "sonraki hop"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      },
      "eth": {
        "label": "Frame hdr",
        "sub": "14 B",
        "tag": "link"
      },
      "iph": {
        "label": "IP hdr",
        "sub": "20 B",
        "tag": "ağ"
      },
      "tcph": {
        "label": "TCP hdr",
        "sub": "20 B",
        "tag": "transport"
      },
      "data": {
        "label": "GET /",
        "sub": "HTTP · 400 B",
        "tag": "veri"
      },
      "fcs": {
        "label": "FCS",
        "sub": "4 B",
        "tag": "link"
      }
    },
    "edges": {
      "app-data": "yazar",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "fiber",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Tarayıcı bir istek yazar",
        "text": [
          "Ana'nın tarayıcısı mağazanın ana sayfasını istiyor. 400 byte'lık bir HTTP isteği yazar: <code>GET /</code> artı birkaç header.",
          "Tarayıcı yalnızca bu metinle ilgilenir. Onu oraya ulaştırmak, altındaki <b>katmanların</b> işidir."
        ],
        "metrics": [
          {
            "label": "Boyut",
            "value": "400 B"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TCP port'ları ekler",
        "text": [
          "Transport katmanı öne 20 byte'lık bir <b>TCP header</b> koyar: kaynak port 51000, hedef port 443, artı kaybolan veri yeniden gönderilebilsin diye sequence numaraları.",
          "HTTP metnini okumaz. Sadece sarar."
        ],
        "metrics": [
          {
            "label": "Boyut",
            "value": "420 B"
          }
        ],
        "flows": [
          "veri",
          "+20 B"
        ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP adresleri ekler",
        "text": [
          "Ağ katmanı 20 byte'lık bir <b>IP header</b> ekler: kimin gönderdiği, nereye gittiği (203.0.113.10) ve bir hop sayacı (TTL).",
          "Header + içerik artık bir IP paketidir. Router'lar sonraki hop'u seçmek için bu header'ı okur."
        ],
        "metrics": [
          {
            "label": "Boyut",
            "value": "440 B"
          }
        ],
        "flows": [
          "segment",
          "+20 B"
        ],
        "callout": "hedef 203.0.113.10 · TTL 64"
      },
      {
        "title": "Link onu bir frame'e sarar",
        "text": [
          "Son olarak link katmanı paketi bir <b>frame</b>'e koyar: önde bir sonraki cihazın donanım adresini taşıyan bir header, sonda 4 byte'lık bir checksum (FCS).",
          "Burada Ethernet boyutlarıyla gösteriliyor: 14 + 4 byte. Havadan ya da kablodan gerçekten giden budur."
        ],
        "takeaway": "Her katman yukarıdan aldığını sarar ve asla içine bakmaz.",
        "metrics": [
          {
            "label": "Kabloda",
            "value": "458 B"
          },
          {
            "label": "Header'lar",
            "value": "58 B"
          }
        ],
        "flows": [
          "paket",
          "+18 B"
        ]
      },
      {
        "title": "Her router yalnızca frame'i değiştirir",
        "text": [
          "Bir frame yalnızca tek bir link boyunca yaşar. Router A, Wi-Fi frame'ini çıkarır, IP header'ını okur ve aynı paketi fiber için yeni bir frame'e koyar.",
          "IP ve TCP header'ları sonuna kadar yol alır; her router'da yalnızca TTL bir azalır. Buna <b>encapsulation</b> denir."
        ],
        "subs": {
          "eth": "her link'te yeni",
          "iph": "TTL 64 → 63"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "değişti"
          },
          {
            "label": "IP paketi",
            "value": "aynı"
          }
        ],
        "flows": [
          "Wi-Fi frame",
          "yeni frame"
        ]
      },
      {
        "title": "1.500 byte sınırı",
        "text": [
          "Ethernet frame başına en fazla 1.500 byte paket taşır: bu <b>MTU</b>'dur. IP ve TCP header'ları bunun 40'ını alır.",
          "Yani tam boyutlu bir paket en fazla 1.460 byte sayfa verisi taşır. 1 MB'lık bir fotoğraf yaklaşık 700 paket ister."
        ],
        "takeaway": "Veri TCP'nin, TCP IP'nin, IP bir frame'in içinde; router'lar frame'i yeniden yazar, paket uçtan uca yol alır.",
        "subs": {
          "data": "en çok 1.460 B"
        },
        "metrics": [
          {
            "label": "MTU",
            "value": "1.500 B"
          },
          {
            "label": "Maks. veri",
            "value": "1.460 B"
          },
          {
            "label": "Header payı",
            "value": "%2,7"
          }
        ],
        "flows": [
          "tam paket",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir paket Ana ile mağaza arasında 6 router'dan geçiyor. IP hedef adresi kaç kez yeniden yazılır?",
        "options": [
          "6 kez, router başına bir",
          "Hiç; her hop'ta yalnızca frame (link header'ı) değişir",
          "İki kez: ilk ve son router'da",
          "Yalnızca link Wi-Fi'dan fibere geçtiğinde"
        ],
        "why": "Router'lar link katmanı frame'ini söküp yeniden kurar, ama IP hedefi uçtan uca aynı kalır (yalnızca TTL değişir). İstisna NAT'tır, ileride anlatılıyor."
      },
      {
        "q": "1.500 byte'lık bir MTU'da, 20 byte'lık IP ve TCP header'larıyla bir pakete ne kadar TCP verisi sığar?",
        "options": [
          "1.500 byte",
          "1.480 byte",
          "1.460 byte",
          "1.442 byte"
        ],
        "why": "MTU IP paketini sayar: 1.500 − 20 (IP) − 20 (TCP) = 1.460 byte. Ethernet header'ı ve FCS, MTU'nun dışında kalır."
      }
    ]
  }
});
