// Türkçe: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping ve traceroute",
    "summary": "Ana Lima'dan, Virginia'daki bir sunucunun cevap verdiğini ping ile kontrol eder, sonra aradaki 9 hop'u traceroute ile haritalar ve * * *'ın bir kesinti olmadığını öğrenir.",
    "nodes": {
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "Lima"
      },
      "h1": {
        "label": "Ev router'ı",
        "sub": "hop 1"
      },
      "isp": {
        "label": "ISP, Lima",
        "sub": "hop 2–4"
      },
      "mia": {
        "label": "Miami",
        "sub": "hop 5–7"
      },
      "srv": {
        "label": "shop.example",
        "sub": "hop 9 · Virginia"
      }
    },
    "edges": {
      "e3": "denizaltı kablosu"
    },
    "steps": [
      {
        "title": "ping: orada mısın, ne kadar uzaktasın?",
        "text": [
          "<code>ping shop.example</code> bir ICMP <b>Echo Request</b> gönderir; sunucu bir Echo Reply ile cevap verir. Aradaki süre round-trip time'dır.",
          "Dört cevap, her biri 118 ms, hiçbiri kayıp değil: sunucuya ulaşılabiliyor. ping aradaki yol hakkında sana hiçbir şey söylemez."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "118 ms"
          },
          {
            "label": "Kayıp",
            "value": "%0"
          }
        ],
        "flows": [
          "echo",
          "echo",
          "echo",
          "echo",
          "reply",
          "reply",
          "reply",
          "reply"
        ]
      },
      {
        "title": "TTL 1: ilk router kendini ele verir",
        "text": [
          "Her paket bir <b>TTL</b> (time to live) taşır. Her router onu bir düşürür ve sıfıra ulaşınca paketi düşürüp bir ICMP Time Exceeded geri gönderir.",
          "traceroute ilk probe'unu TTL 1 ile gönderir. Ev router'ı onu düşürür ve cevap verir, kendini ortaya çıkarır: hop 1, 1 ms."
        ],
        "subs": {
          "h1": "hop 1 · 1 ms"
        },
        "flows": [
          "TTL 1",
          "Time Exceeded"
        ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: her seferinde bir hop öteye",
        "text": [
          "Sonraki probe'lar TTL 2, sonra 3 ile çıkar ve böyle devam eder. Her biri bir router daha ötede ölür ve o router geri bildirir.",
          "TTL 5 Miami'ye ulaşır. Süre 8 ms'den 85 ms'ye sıçrar: bu, Peru'dan gelen <b>denizaltı kablosu</b>, binlerce kilometre fiber."
        ],
        "subs": {
          "isp": "hop 2–4 · 8 ms",
          "mia": "hop 5–7 · 85 ms"
        },
        "metrics": [
          {
            "label": "Lima",
            "value": "8 ms"
          },
          {
            "label": "Miami",
            "value": "85 ms"
          }
        ],
        "flows": [
          "TTL 5",
          "TTL 4",
          "TTL 1",
          "Time Exceeded"
        ]
      },
      {
        "title": "* * * \"çökük\" değil, \"cevap yok\" demektir",
        "text": [
          "Hop 7 <code>* * *</code> gösteriyor: üç probe'undan hiçbiri cevap almadı. Birçok router kendini korumak için bu ICMP mesajlarını sınırlar ya da yok sayar.",
          "Hop 8 ve 9 cevap veriyor, yani trafik açıkça hop 7'den geçiyor. Bir <b>sessiz hop</b>, ancak ondan sonraki her hop da sessizse bir sorundur."
        ],
        "flows": [
          "TTL 7",
          "TTL 8 → 9"
        ],
        "callout": "hop 7: * * *  ·  hop 8: 112 ms"
      },
      {
        "title": "Tüm yol, hop hop",
        "text": [
          "TTL 9'lu probe sunucunun kendisine ulaşır, o da cevap verir. traceroute durur: 9 hop, 118 ms.",
          "Artık sürenin nereye gittiğini biliyorsun: Peru içinde 8 ms, kabloda yaklaşık 77 ms, gerisi ABD'yi geçerken. Bir <b>traceroute</b>'u tek tek yavaş hop'lar için değil, yüksek kalan sıçramalar için oku."
        ],
        "takeaway": "ping: ayakta mı, ne kadar uzakta? traceroute: arada hangi router'lar var ve süre nereye gidiyor.",
        "subs": {
          "srv": "hop 9 · 118 ms"
        },
        "metrics": [
          {
            "label": "Hop",
            "value": "9"
          },
          {
            "label": "En büyük sıçrama",
            "value": "+77 ms (kablo)"
          }
        ],
        "flows": [
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "reply"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir traceroute hop 4'ü * * * olarak gösteriyor, hop 5'ten 12'ye kadar ise sabit sürelerle normal cevap veriyor. Ne sonuç çıkarırsın?",
        "options": [
          "Hop 4 çökük",
          "Yol sağlam; hop 4 sadece bu probe'lara cevap vermiyor",
          "Paketler hop 4'te kayboluyor",
          "Hedefe ulaşılamıyor"
        ],
        "why": "Sonraki hop'lar ancak paketler hop 4'ten geçerse cevap verebilir. Trafiği iletiyor ama traceroute'un dinlediği ICMP cevaplarını göndermiyor."
      },
      {
        "q": "traceroute yoldaki her router'ın kendini tanıtmasını nasıl sağlar?",
        "options": [
          "Her router'a adını DNS ile sorar",
          "TTL 1, 2, 3… ile probe'lar gönderir, böylece her router sırayla birini düşürür ve Time Exceeded ile cevap verir",
          "Route'u sunucunun cevabından okur",
          "İnternetteki her router'a ping atar"
        ],
        "why": "TTL'i biten bir paketi düşüren router geri ICMP Time Exceeded gönderir; bu da onun adresini ve ona olan round-trip time'ı ortaya çıkarır."
      }
    ]
  },
  "packet-capture": {
    "title": "Bir packet capture okumak",
    "summary": "0,2 sn sürmesi gereken bir API çağrısı 1,6 sn sürüyor; satır satır bir capture sağlıklı bir handshake, hızlı bir sunucu ve kayıplı bir link'te üç retransmission gösteriyor.",
    "nodes": {
      "app": {
        "label": "Ana'nın uygulaması",
        "sub": "198.51.100.7"
      },
      "net": {
        "label": "Ağ yolu",
        "sub": "35 ms round trip"
      },
      "api": {
        "label": "api.shop.example",
        "sub": "203.0.113.20:443"
      },
      "cap": {
        "label": "Router'da tcpdump · port 443",
        "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Satır 1–3: handshake",
        "text": [
          "Ana yavaş çağrısını ev router'ında, Wi-Fi'ın kablolu tarafında tcpdump ile yakalıyor. Her satır bir pakettir: bir zaman damgası, bir yön ve ne taşıdığı.",
          "SYN gider, 35 ms sonra SYN-ACK gelir, ACK gider. Bu aralık <b>round-trip time</b>'dır: yol çalışıyor ve yavaş değil."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN",
          "SYN-ACK",
          "SYN-ACK"
        ]
      },
      {
        "title": "Satır 4–6: TLS, sonra mühürlü veri",
        "text": [
          "Sonra ClientHello ve ServerHello gelir: TLS handshake'i, bir round trip daha.",
          "Ondan sonra GET <b>Application Data</b> olarak gider. Capture onun boyutunu ve zamanlamasını gösterir, path'ini ya da header'larını asla; Wireshark'a session anahtarlarını vermediğin sürece."
        ],
        "subs": {
          "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B"
        },
        "flows": [
          "ClientHello",
          "ClientHello",
          "ServerHello",
          "ServerHello"
        ]
      },
      {
        "title": "Satır 7: sunucu isteği aldı",
        "text": [
          "0,145 sn'de sunucunun GET için <b>ACK</b>'i gelir. Bu, isteğin sunucuya ulaştığının kanıtıdır; ağ onu kaybetmedi.",
          "Sunucu cevabını 0,180 sn'de göndermeye başlar. Onu hazırlaması yalnızca yaklaşık 50 ms sürdü."
        ],
        "subs": {
          "cap": "0.145 ← ACK · 0.180 ← App Data 1.380 B (cevap)"
        },
        "metrics": [
          {
            "label": "Sunucu süresi",
            "value": "~50 ms"
          }
        ],
        "flows": [
          "GET (mühürlü)",
          "GET (mühürlü)",
          "ACK",
          "ACK"
        ]
      },
      {
        "title": "Satır 8–10: aynı paket, üç kez daha",
        "text": [
          "Cevap Ana'ya hiç ulaşmaz: Wi-Fi onu düşürür. ACK gelmeyince sunucu bekler ve yeniden gönderir, sonra yine. Wireshark her birini <b>[TCP Retransmission]</b> olarak işaretler.",
          "Beklemeler ikiye katlanır, 200, 400, 800 ms: TCP'nin retransmission zamanlayıcısı geri çekiliyor. Dördüncü kopya sonunda 1,58 sn'de gelir."
        ],
        "subs": {
          "net": "Wi-Fi paket düşürüyor",
          "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]"
        },
        "metrics": [
          {
            "label": "Retransmission",
            "value": "3"
          },
          {
            "label": "Kaybedilen süre",
            "value": "1,4 sn"
          }
        ],
        "flows": [
          "veri (kayıp)",
          "retransmit",
          "retransmit",
          "sonunda"
        ]
      },
      {
        "title": "Karar: sunucu değil, link",
        "text": [
          "Birlikte okununca satırlar hikâyeyi anlatır: hızlı handshake, hızlı sunucu, dönüş yolunda üç kez kaybolan bir cevap.",
          "Çözüm kod değil, Wi-Fi. Bir <b>packet capture</b>, tahmin etmek yerine hangi katmanın suçlu olduğunu kanıtlamanı sağlar."
        ],
        "takeaway": "Bir capture'da boşluklara bak: handshake'te RTT, istekten sonra sunucu süresi, arada retransmission'lar.",
        "subs": {
          "cap": "toplam 1,6 sn = 0,2 sn iş + 1,4 sn retransmission timeout'u"
        },
        "metrics": [
          {
            "label": "Beklenen",
            "value": "0,2 sn"
          },
          {
            "label": "Ölçülen",
            "value": "1,6 sn"
          }
        ],
        "flows": [
          "cevap",
          "cevap"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir capture'da sunucu isteği gönderildikten 30 ms sonra ACK'liyor, ama cevabın ilk byte'ı retransmission olmadan 4 sn sonra geliyor. Sorun nerede?",
        "options": [
          "Ağdaki paket kaybı",
          "Sunucu ya da onun çağırdıkları (veritabanı, diğer servisler)",
          "TLS handshake",
          "DNS"
        ],
        "why": "Hızlı ACK isteğin ulaştığını gösterir; retransmission olmayan uzun sessizlik, paketlerin kaybolduğunu değil, sunucunun çalışmakla meşgul olduğunu gösterir."
      },
      {
        "q": "Düz bir packet capture'da bir HTTPS isteğinin URL'sini neden göremezsin?",
        "options": [
          "tcpdump HTTP header'larını düşürür",
          "TLS içinde şifreli Application Data olarak gider",
          "URL'ler UDP üzerinden gönderilir",
          "URL yalnızca DNS sorgusundadır"
        ],
        "why": "TLS handshake'inden sonra method, path ve header'lar dahil her şey şifrelidir. Session anahtarlarını yüklemedikçe yalnızca boyutları ve zamanlamayı görürsün."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Mülakat: \"site yavaş\", katmanı bul",
    "summary": "shop.example'ın neden yavaş olduğu sorulunca tek bir isteği curl ile DNS, connect, TLS, sunucu beklemesi ve indirme olarak bölersin; sayılar ağı değil backend'i gösterir.",
    "nodes": {
      "curl": {
        "label": "Senin laptop'un",
        "sub": "curl -w süreleri"
      },
      "dns": {
        "label": "DNS sorgusu",
        "sub": "isim → adres"
      },
      "tcp": {
        "label": "TCP connect",
        "sub": "bir round trip"
      },
      "tls": {
        "label": "TLS handshake",
        "sub": "anahtarlar ve sertifika"
      },
      "ttfb": {
        "label": "İlk byte'ı bekle",
        "sub": "sunucu çalışır"
      },
      "dl": {
        "label": "İndirme",
        "sub": "body gelir"
      },
      "app": {
        "label": "Uygulama sunucusu",
        "sub": "istek logu"
      },
      "db": {
        "label": "Veritabanı",
        "sub": "orders tablosu"
      }
    },
    "edges": {
      "w-a": "içine bak",
      "a-db": "sorgu"
    },
    "steps": [
      {
        "title": "\"Site yavaş.\" Tahmin etmeden önce ölç",
        "text": [
          "Mülakatçı shop.example'ın yavaş hissettirdiğini söylüyor. Tahmin etme. Tek bir istek katmanlardan sırayla geçer: isim, bağlantı, şifreleme, sunucu, aktarım.",
          "Her birini ölç. <code>curl -w</code> her aşamanın bittiği anı yazdırır; bunlar <b>kümülatif</b> sürelerdir, bu yüzden her katmanın payını bulmak için çıkar."
        ],
        "metrics": [
          {
            "label": "Toplam",
            "value": "2,6 sn"
          }
        ],
        "flows": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "İsim sorgusu 2 ms sürdü: cevap yakındaki bir cache'ten geldi. Sorun DNS değil.",
          "1–2 sn olsaydı <b>resolver</b>'a bakardın: timeout'lar, yavaş bir upstream, eksik bir cache."
        ],
        "subs": {
          "dns": "2 ms · cache'li"
        },
        "flows": [
          "2 ms"
        ]
      },
      {
        "title": "Connect 35 ms, TLS 73 ms: ağ sağlam",
        "text": [
          "Connect 37 ms'de bitti, yani TCP handshake 35 ms sürdü: bu, sunucuya bir <b>round trip</b>. TLS 110 ms'de bitti: iki round trip daha, çünkü bu sunucu hâlâ TLS 1.2 çalıştırıyor (TLS 1.3 bir tane ister).",
          "İkisi de sağlıklı bir 35 ms'lik yola uyuyor. Kayıp yok, sapma yok: sorun ağ değil."
        ],
        "subs": {
          "tcp": "35 ms = 1 RTT",
          "tls": "73 ms ≈ 2 RTT"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "35 ms",
          "73 ms"
        ]
      },
      {
        "title": "İlk byte 2,51 sn'de: sunucu üstüne oturdu",
        "text": [
          "İstek 0,110 sn'de çıktı; cevabın ilk byte'ı 2,510 sn'de geri geldi. Bu 2,4 sn'lik <b>time to first byte</b> eder, eksi gidiş-gelişin kendisi için bir round trip.",
          "Yaklaşık 2,36 sn boyunca kabloda hiçbir şey yoktu. Sunucu ya da onun beklediği bir şey meşguldü."
        ],
        "subs": {
          "ttfb": "2,4 sn"
        },
        "metrics": [
          {
            "label": "Time to first byte",
            "value": "2,4 sn"
          }
        ],
        "flows": [
          "2,4 sn"
        ]
      },
      {
        "title": "İndirme 90 ms: aktarım sağlam",
        "text": [
          "120 KB'lık sayfa sonra 90 ms'de geldi. Bandwidth darboğaz değil ve bir CDN pek yardımcı olmaz: round trip kazandırır, 2,4 sn'lik sunucu işini değil.",
          "Hesap: 0,2 sn <b>ağ</b>, 2,4 sn sunucu. Katmanı buldun."
        ],
        "subs": {
          "dl": "90 ms · 120 KB"
        },
        "metrics": [
          {
            "label": "Ağ",
            "value": "0,2 sn"
          },
          {
            "label": "Sunucu",
            "value": "2,4 sn"
          }
        ],
        "flows": [
          "90 ms"
        ]
      },
      {
        "title": "Şimdi backend'i kaz",
        "text": [
          "Sonraki adım uygulamanın içinde: bu istek için log'ları ve trace'leri. Bunlar, orders tablosunun her satırını tarayan tek bir veritabanı sorgusunda 2,3 sn harcandığını gösteriyor.",
          "Bir index bunu çözer. Mülakattaki cevabın: her katmanı ölç, <b>yavaş katmanı</b> bul, sonra yalnızca orada derine in."
        ],
        "takeaway": "Site yavaş mı? İsteği böl: DNS, connect, TLS, ilk byte, indirme. En büyük boşluk katmanı adlandırır.",
        "subs": {
          "db": "full scan: 2,3 sn"
        },
        "flows": [
          "trace",
          "sorgu 2,3 sn"
        ]
      }
    ],
    "quiz": [
      {
        "q": "curl şunu raporluyor: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (saniye). Sürenin çoğu nerede?",
        "options": [
          "Sunucu",
          "DNS çözümleme",
          "TLS handshake",
          "İndirme"
        ],
        "why": "Süreler kümülatiftir: DNS 0,9 sn'de bitti ve sonraki her aşama 0,1 sn'den az ekledi. Resolver'a bak."
      },
      {
        "q": "TCP connect aşaması, ping'i 30 ms olan bir sunucuya 1,03 sn sürüyor. Neden şüphelenirsin?",
        "options": [
          "Veritabanı",
          "Ağ yolu: handshake'te kayıp ya da retransmission'lar",
          "Tarayıcı cache'i",
          "DNS"
        ],
        "why": "Bir handshake bir round trip tutmalı. Ekstra bir saniye, TCP'nin 1 sn'lik ilk timeout'undan sonra yeniden gönderilen kayıp bir SYN'e uyar: bir ağ problemi."
      }
    ]
  }
});
