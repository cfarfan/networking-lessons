// Türkçe: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Bağlantıları takip eden firewall'lar",
    "summary": "Bir ev router'ı Ana'nın başlattığı bağlantıların cevaplarını içeri alır, bir yabancının port 22 taramasını düşürür ve SSH'ı yalnızca güvenilen tek bir adrese açar.",
    "nodes": {
      "laptop": {
        "label": "Ana'nın laptop'u",
        "sub": "192.168.1.20"
      },
      "nas": {
        "label": "Ev NAS'ı",
        "sub": "port 22'de SSH"
      },
      "fw": {
        "label": "Ev router'ı",
        "sub": "çıkış: izin · giriş: red",
        "tag": "firewall"
      },
      "table": {
        "label": "Bağlantı tablosu",
        "sub": "(boş)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "office": {
        "label": "İşteki Ana",
        "sub": "192.0.2.10"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "198.51.100.66",
        "tag": "saldırgan"
      }
    },
    "edges": {
      "l-f": "çıkış",
      "f-s": "TCP :443",
      "f-t": "kaydet",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "izinli"
    },
    "groups": {
      "home": "Ev ağı"
    },
    "steps": [
      {
        "title": "\"Red\"den başla",
        "text": [
          "Ana'nın ev router'ı aynı zamanda bir firewall. Politikası tek satıra sığar: içeriden her şey çıkabilir, dışarıdan hiçbir şey giremez.",
          "İkinci yarı <b>default deny</b>'dır: bir kural izin vermedikçe paket düşürülür."
        ],
        "metrics": [
          {
            "label": "Giden",
            "value": "izin"
          },
          {
            "label": "Gelen",
            "value": "red"
          }
        ],
        "flows": [
          "SYN"
        ]
      },
      {
        "title": "Çıkmak bağlantıyı kayda geçirir",
        "text": [
          "Ana shop.example'ı açar. SYN'i çıkarken firewall bağlantıyı <b>bağlantı tablosuna</b> kaydeder: onun adresi ve port'u, sitenin adresi ve port'u, protokol, durum."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 TCP"
        },
        "flows": [
          "SYN",
          "SYN",
          "yeni kayıt"
        ]
      },
      {
        "title": "Cevaplar bir kayıtla eşleşir, içeri girer",
        "text": [
          "Sitenin SYN-ACK'i ve sonraki her paket dışarıdan gelir. Gelen trafik varsayılan olarak reddedilir, ama bunlar kayıtla tam eşleşir, bu yüzden geçerler.",
          "Firewall'u <b>stateful</b> yapan budur: yalnızca önündeki pakete değil, hatırladıklarına göre karar verir."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED"
        },
        "flows": [
          "SYN-ACK",
          "eşleşti",
          "SYN-ACK"
        ]
      },
      {
        "title": "Bir tarama hiçbir şey bulamaz",
        "text": [
          "Mallory interneti SSH için tarıyor ve Ana'nın public adresine port 22'den bir SYN gönderiyor. Hiçbir kayıt eşleşmez: bunu içeriden kimse başlatmadı.",
          "Buna izin veren bir kural da yok, bu yüzden firewall onu cevapsız <b>düşürür</b>. Mallory için adres boş görünür."
        ],
        "metrics": [
          {
            "label": "Tarama sonucu",
            "value": "cevap yok"
          }
        ],
        "flows": [
          "SYN :22",
          "eşleşme yok"
        ],
        "callout": "→ :22 · kayıt yok, kural yok: düştü"
      },
      {
        "title": "Tek bir kapı aç, tek bir adrese",
        "text": [
          "Ana işten NAS'ına SSH istiyor. Port ve adrese göre bir <b>kural</b> ekler: yalnızca 192.0.2.10'dan TCP 22'ye izin ver, NAS'a ilet.",
          "Ofisi geçer. Mallory, başka herhangi bir adresten, hâlâ düşürülür."
        ],
        "takeaway": "Stateful bir firewall senin başlattıklarının cevaplarını ve yalnızca bir kuralın adlandırdığını içeri alır. Gerisi düşer.",
        "subs": {
          "fw": "tcp/22 izin, 192.0.2.10'dan"
        },
        "flows": [
          "SSH",
          "SSH",
          "SYN :22"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ben'in stateful bir firewall arkasındaki laptop'u UDP üzerinden müzik akışı alıyor. Gelen trafik reddedilmesine rağmen müzik paketleri neden içeri girer?",
        "options": [
          "UDP hiç filtrelenmez",
          "Firewall onun giden UDP akışını kaydetti ve onunla eşleşen paketleri içeri alır",
          "Müzik sunucusu varsayılan olarak izin listesinde",
          "Firewall yalnızca TCP port 22'yi filtreler"
        ],
        "why": "Stateful firewall'lar UDP akışlarını da takip eder: giden bir paket bir kayıt oluşturur ve o adres ve port'tan gelen cevaplar, süresi dolana kadar onunla eşleşir."
      },
      {
        "q": "Bir kural her yerden bir web sunucusuna TCP 443'e izin veriyor, geri kalanı default deny kapsıyor. Hangi gelen paket düşürülür?",
        "options": [
          "198.51.100.5'ten port 443'e bir SYN",
          "198.51.100.5'ten port 3306'ya (MySQL) bir SYN",
          "Web sunucusunun başlattığı bir bağlantıya cevap",
          "203.0.113.9'dan port 443'e bir SYN"
        ],
        "why": "Port 3306 hiçbir kuralla ve mevcut hiçbir bağlantıyla eşleşmez, bu yüzden default deny onu düşürür."
      }
    ]
  },
  "dos-floods": {
    "title": "Denial-of-service flood'ları",
    "summary": "Bir oyun sunucusu iki kez devrilir: bir SYN flood, SYN cookie'ler çözene kadar yarı açık bağlantı tablosunu doldurur; sonra bir DNS amplification saldırısı, upstream scrubbing onu emene kadar link'ini doldurur.",
    "nodes": {
      "players": {
        "label": "Oyuncular",
        "sub": "5.000 çevrimiçi"
      },
      "bots": {
        "label": "Botnet",
        "sub": "20.000 host",
        "tag": "saldırgan"
      },
      "server": {
        "label": "Oyun sunucusu",
        "sub": "203.0.113.40"
      },
      "table": {
        "label": "Yarı açık tablo",
        "sub": "12 / 1.024 slot"
      },
      "dns": {
        "label": "Açık DNS resolver'lar",
        "sub": "herkese cevap verir"
      },
      "scrub": {
        "label": "Scrubbing ağı",
        "sub": "anycast, birçok site"
      }
    },
    "edges": {
      "p-s": "oyun",
      "b-s": "SYN flood",
      "s-t": "yarı açık",
      "b-d": "minik sorgular",
      "d-s": "devasa cevaplar",
      "d-x": "devasa cevaplar",
      "p-x": "oyun",
      "x-s": "yalnızca temiz"
    },
    "steps": [
      {
        "title": "Normal bir akşam",
        "text": [
          "Bir oyun sunucusu 5.000 oyuncuyu ağırlıyor. Her biri TCP ile giriş yapıyor, bu yüzden her yeni bağlantı olağan SYN, SYN-ACK, ACK ile başlar.",
          "SYN-ACK ile son ACK arasında sunucu <b>yarı açık</b> bağlantı hakkında bir not tutar. Bunlardan 1.024 tanesine yeri var."
        ],
        "metrics": [
          {
            "label": "Oyuncu",
            "value": "5.000"
          },
          {
            "label": "Yarı açık",
            "value": "12 / 1.024"
          },
          {
            "label": "Link",
            "value": "10 Gbit/s"
          }
        ],
        "flows": [
          "SYN",
          "not"
        ]
      },
      {
        "title": "SYN flood: tabloyu hayaletlerle doldur",
        "text": [
          "Mallory'nin botnet'i sahte adreslerden saniyede 100.000 SYN gönderir. Sunucu her birine cevap verir ve hiç gelmeyecek bir ACK bekler.",
          "Bir saniyenin kesri içinde 1.024 slotun hepsi dolar. Gerçek oyuncuların SYN'leri yer bulamaz ve düşer. Buna <b>SYN flood</b> denir."
        ],
        "subs": {
          "table": "1.024 / 1.024 slot"
        },
        "metrics": [
          {
            "label": "Flood",
            "value": "100.000 SYN/sn"
          },
          {
            "label": "Yarı açık",
            "value": "1.024 / 1.024"
          }
        ],
        "flows": [
          "SYN (sahte)",
          "dolu",
          "SYN"
        ]
      },
      {
        "title": "SYN cookie'ler: hiçbir şey hatırlama",
        "text": [
          "<b>SYN cookie</b>'lerle sunucu hiç not tutmaz. Bağlantının ayrıntılarını bir sırla imzalayıp SYN-ACK'inin sequence numarasına paketler.",
          "Gerçek bir oyuncunun ACK'i o numarayı geri getirir, böylece sunucu bağlantıyı o anda yeniden kurabilir. Sahte SYN'leri hatırlamak ona hiçbir şeye mal olmaz."
        ],
        "subs": {
          "table": "0 kayıtlı · durum cookie'de"
        },
        "metrics": [
          {
            "label": "Kayıtlı yarı açık",
            "value": "0"
          },
          {
            "label": "Oyuncular",
            "value": "giriş yapıyor"
          }
        ],
        "flows": [
          "SYN (sahte)",
          "ACK + cookie"
        ]
      },
      {
        "title": "Amplification: başkasının bandwidth'ini ödünç al",
        "text": [
          "Sonra Mallory açık resolver'lara, kaynak adresini oyun sunucusununki olarak taklit ederek yaklaşık 60 byte'lık küçük DNS sorguları gönderir.",
          "Her resolver sunucuya 3.000 byte'lık bir cevap gönderir: kabaca 50× fazlası. Buna <b>amplification</b> denir. Kötüye kullanılan memcached sunucuları on binlerce ×'e ulaştı."
        ],
        "subs": {
          "server": "link %100 dolu"
        },
        "metrics": [
          {
            "label": "Mallory gönderir",
            "value": "1 Gbit/s"
          },
          {
            "label": "Gelen",
            "value": "~50 Gbit/s"
          }
        ],
        "flows": [
          "60 B, kaynak .40",
          "3 KB"
        ]
      },
      {
        "title": "Upstream'de em",
        "text": [
          "Link, sunucu tek bir paket görmeden dolar, bu yüzden savunma upstream'de olmalı. Bir <b>scrubbing ağı</b> sunucunun adresini birçok siteden anycast ile duyurur.",
          "Her site flood'un bir dilimini alır, kimsenin istemediği DNS cevaplarını düşürür ve yalnızca temiz oyun trafiğini iletir."
        ],
        "takeaway": "Flood'lar bir tabloyu ya da bir link'i tüketir. Yabancılar için durum tutma (SYN cookie'ler) ve hacmi upstream'de em.",
        "subs": {
          "server": "link %3 kullanımda"
        },
        "metrics": [
          {
            "label": "Emilen",
            "value": "50 Gbit/s"
          },
          {
            "label": "Sunucuya ulaşan",
            "value": "0,3 Gbit/s"
          }
        ],
        "flows": [
          "3 KB",
          "oyun",
          "temiz"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Amplification saldırıları neden kaynak adresi taklit etmek zorundadır?",
        "options": [
          "Botnet'i antivirüsten gizlemek için",
          "Büyük cevaplar saldırgana değil kurbana gitsin diye",
          "Çünkü DNS gerçek adresleri reddeder",
          "Paketleri küçültmek için"
        ],
        "why": "UDP'de handshake yoktur, bu yüzden bir resolver sorgunun iddia ettiği kaynak adrese cevap verir. Kurbanın adresini taklit etmek büyütülmüş cevapları oraya gönderir."
      },
      {
        "q": "SYN flood altındaki bir sunucunun bolca CPU'su ve bandwidth'i kalmış, ama yeni kullanıcılar bağlanamıyor. Dolu olan ne?",
        "options": [
          "Disk",
          "Yarı açık bağlantılar tablosu",
          "DNS cache'i",
          "TLS session cache'i"
        ],
        "why": "Her sahte SYN, sunucu hiç gelmeyecek bir ACK'i beklerken bir slot ayırır. SYN cookie'ler bu slotları hiç saklamamayı sağlar."
      }
    ]
  }
});
