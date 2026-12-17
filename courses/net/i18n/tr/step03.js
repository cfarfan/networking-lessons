// Türkçe: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Adresler ve subnet'ler",
    "summary": "Ana'nın 192.168.1.20/24 adresli laptop'u her adresi bir ağ kısmına ve bir host kısmına ayırır ve buna göre karar verir: doğrudan teslim et ya da paketi router'a ver.",
    "nodes": {
      "o1": {
        "label": "192",
        "sub": "8 bit"
      },
      "o2": {
        "label": "168",
        "sub": "8 bit"
      },
      "o3": {
        "label": "1",
        "sub": "8 bit"
      },
      "o4": {
        "label": "20",
        "sub": "8 bit"
      },
      "mask": {
        "label": "/24 = mask 255.255.255.0",
        "sub": "ilk 24 bit: ağ"
      },
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "tv": {
        "label": "Akıllı TV",
        "sub": "192.168.1.30"
      },
      "rtr": {
        "label": "Ev router'ı",
        "sub": "192.168.1.1 · gateway"
      },
      "srv": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      }
    },
    "edges": {
      "a-t": "doğrudan",
      "a-r": "gateway'e",
      "r-s": "internet"
    },
    "groups": {
      "home": "Ev ağı 192.168.1.0/24"
    },
    "steps": [
      {
        "title": "Bir IPv4 adresi 32 bit'tir",
        "text": [
          "Ana'nın laptop'unun adresi <code>192.168.1.20</code>. Bu, noktalarla ayrılmış dört 8 bit'lik parça (0–255) olarak yazılan tek bir 32 bit'lik sayıdır.",
          "Bu da yaklaşık 4,3 milyar olası <b>IPv4 adresi</b> eder."
        ],
        "metrics": [
          {
            "label": "Bit",
            "value": "32"
          },
          {
            "label": "Adres",
            "value": "≈ 4,3 milyar"
          }
        ]
      },
      {
        "title": "/24: ağ kısmı ve host kısmı",
        "text": [
          "Adres bir <b>prefix uzunluğu</b> ile gelir: <code>/24</code>. İlk 24 bit (<code>192.168.1</code>) ağı adlandırır; son 8 bit (<code>20</code>) o ağdaki cihazı.",
          "Aynı bölme bazen bir mask olarak yazılır: 255.255.255.0."
        ],
        "subs": {
          "o1": "ağ",
          "o2": "ağ",
          "o3": "ağ",
          "o4": "host"
        }
      },
      {
        "title": "Bir /24 = 256 adres",
        "text": [
          "8 host bit'iyle 2⁸ = 256 adres vardır, <code>.0</code>'dan <code>.255</code>'e. Bu blok bir <b>subnet</b>'tir.",
          "<code>.0</code> ağın kendisini adlandırır, <code>.255</code> subnet'in broadcast'idir; cihazlara 254 adres kalır."
        ],
        "subs": {
          "o4": ".0 – .255"
        },
        "metrics": [
          {
            "label": "Adres",
            "value": "256"
          },
          {
            "label": "Kullanılabilir host",
            "value": "254"
          }
        ]
      },
      {
        "title": "Aynı subnet: doğrudan teslim et",
        "text": [
          "Ana, <code>192.168.1.30</code>'daki TV'ye bir video yansıtıyor. Laptop'u ilk 24 bit'i karşılaştırır: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Aynı subnet, yani bir <b>komşu</b>: paket router'a uğramadan doğrudan yerel link'ten gider."
        ],
        "subs": {
          "o1": "karşı 192",
          "o2": "karşı 168",
          "o3": "karşı 1",
          "o4": "karşı 30"
        },
        "flows": [
          ".30'a"
        ],
        "callout": "192.168.1 = 192.168.1 → yerel"
      },
      {
        "title": "Başka subnet: gateway'e gönder",
        "text": [
          "Şimdi Ana <code>203.0.113.10</code>'daki shop.example'ı açıyor. İlk 24 bit farklı, yani onun link'inde değil.",
          "Laptop'u paketi <b>default gateway</b>'ine, <code>192.168.1.1</code>'deki router'a verir; router da onu internete doğru iletir."
        ],
        "takeaway": "Ağ bit'lerini karşılaştır: aynı subnet → doğrudan gönder; farklı → default gateway'e gönder.",
        "subs": {
          "o1": "karşı 203",
          "o2": "karşı 0",
          "o3": "karşı 113",
          "o4": "karşı 10"
        },
        "flows": [
          "203.0.113.10'a",
          null
        ],
        "callout": "203.0.113 ≠ 192.168.1 → gateway"
      }
    ],
    "quiz": [
      {
        "q": "Bir laptop 10.20.30.40/24. Hangi adres aynı subnet'te?",
        "options": [
          "10.20.31.40",
          "10.20.30.200",
          "10.21.30.40",
          "10.20.40.30"
        ],
        "why": "/24'te ilk üç sayı eşleşmelidir: 10.20.30.x. Yalnızca 10.20.30.200 eşleşir."
      },
      {
        "q": "Bir /24 subnet'te kaç cihaz adres alabilir?",
        "options": [
          "256",
          "255",
          "254",
          "24"
        ],
        "why": "8 host bit'i 256 adres verir; eksi ağ adresi (.0) ve broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: bir IP adresinden bir MAC adresine",
    "summary": "Ana'nın laptop'u router'ın IP adresini biliyor ama MAC adresine ihtiyacı var; ARP tüm link'e sorar, cevabı cache'ler ve Mallory tarafından kandırılabilir.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "sw": {
        "label": "Ev switch'i",
        "sub": "tek link"
      },
      "rtr": {
        "label": "Router",
        "sub": "192.168.1.1 · 58:ef:68:00:00:01"
      },
      "mal": {
        "label": "Mallory",
        "sub": "192.168.1.66 · 02:66:66:66:66:66",
        "tag": "saldırgan"
      },
      "cache": {
        "label": "Ana'nın ARP cache'i",
        "sub": "(boş)"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Bir IP adresi var, MAC yok",
        "text": [
          "Ana'nın laptop'u internete bir paket göndermek istiyor, bu yüzden paket gateway'e, <code>192.168.1.1</code>'e gider.",
          "Ama link'te frame'ler MAC ile adreslenir. Laptop'un router'ın <b>MAC adresine</b> ihtiyacı var ve cache'i boş."
        ],
        "callout": "sonraki hop 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"192.168.1.1 kimde?\"",
        "text": [
          "Laptop <code>ff:ff:ff:ff:ff:ff</code>'e bir <b>ARP request</b> broadcast eder: \"192.168.1.1 kimde? 192.168.1.20'ye söyle.\"",
          "Link'teki her cihaz onu alır, Mallory de dahil."
        ],
        "flows": [
          ".1 kimde?",
          null,
          null
        ]
      },
      {
        "title": "Sahibi cevap verir",
        "text": [
          "<code>192.168.1.1</code> yalnızca router'ındır, bu yüzden yalnızca o, doğrudan Ana'ya cevap verir: \"192.168.1.1, 58:ef:68:00:00:01'de\" diyen bir <b>ARP reply</b>.",
          "Mallory isteği yok sayar."
        ],
        "flows": [
          ".1, 58:ef…'de",
          null
        ]
      },
      {
        "title": "Cache'le, sonra gönder",
        "text": [
          "Laptop çifti <b>ARP cache</b>'ine, genelde birkaç dakikalığına kaydeder; böylece her paketten önce sormaz.",
          "Artık internete giden her paket, router'ın MAC'ine adreslenmiş bir frame içinde gider."
        ],
        "takeaway": "ARP: soruyu broadcast et, unicast cevabı cache'le.",
        "subs": {
          "cache": "192.168.1.1 → 58:ef:68:00:00:01"
        },
        "flows": [
          "kaydet",
          "frame: 58:ef…",
          null
        ]
      },
      {
        "title": "ARP herkese inanır",
        "text": [
          "ARP'de kimin konuştuğuna dair bir kanıt yoktur. Mallory Ana'ya istenmemiş bir cevap gönderir: \"192.168.1.1, 02:66:66:66:66:66'da\" ve bunu birkaç saniyede bir tekrarlar.",
          "Ana'nın laptop'u cache'ini üzerine yazar. Bu <b>ARP spoofing</b>'dir."
        ],
        "subs": {
          "cache": "192.168.1.1 → 02:66:66:66:66:66"
        },
        "flows": [
          ".1, 02:66…'da",
          null,
          "üzerine yaz"
        ]
      },
      {
        "title": "Ortadaki Mallory",
        "text": [
          "Ana'nın frame'leri artık Mallory'ye gider; o da onları okur ve gerçek router'a aktarır, böylece hiçbir şey bozuk görünmez: bir <b>man-in-the-middle</b>.",
          "Savunmalar: ARP cevaplarını DHCP kayıtlarıyla karşılaştıran switch'ler ve gördüğünü okunamaz kılan şifreleme (HTTPS, VPN)."
        ],
        "takeaway": "ARP link'teki her cevaba güvenir, bu yüzden link'teki herkes trafiğini başka yöne çevirebilir.",
        "metrics": [
          {
            "label": "Ana fark eder",
            "value": "hiçbir şey"
          }
        ],
        "flows": [
          "02:66…'ya",
          null,
          "aktarıldı"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ana'nın laptop'u 203.0.113.10'daki shop.example'a bir paket gönderiyor. Kimin MAC adresi için ARP yapar?",
        "options": [
          "203.0.113.10'unkini",
          "Default gateway'inkini",
          "DNS sunucusununkini",
          "Kendisininkini"
        ],
        "why": "203.0.113.10 onun subnet'inde değil, bu yüzden frame sonraki hop'a, gateway'e gider. ARP yalnızca yerel link'teki adresleri çözer."
      },
      {
        "q": "Mallory neden Ana'nın ARP cache'ini zehirleyebilir?",
        "options": [
          "ARP cevapları zayıf bir anahtarla şifrelenir",
          "ARP'de kimlik doğrulama yoktur: host'lar link'teki herkesten gelen cevapları kabul eder",
          "Mallory DNS sunucusunu kontrol ediyor",
          "Router ARP'yi internete iletir"
        ],
        "why": "ARP güvenilir link'ler için tasarlandı. Herhangi bir cihaz herhangi bir IP adresini sahiplenebilir ve çoğu host söylendiğinde cache'ini günceller."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-prefix match",
    "summary": "Bir ISP router'ı üç örtüşen route tutar; her paket için eşleşen en spesifik olanı seçer ve paketin TTL'ini bir düşürür.",
    "nodes": {
      "in": {
        "label": "Müşteriler",
        "sub": "paketler gelir"
      },
      "rtr": {
        "label": "ISP router'ı",
        "sub": "her pakete bakar"
      },
      "up": {
        "label": "Upstream",
        "sub": "internetin geri kalanı"
      },
      "ca": {
        "label": "Core A",
        "sub": "tüm 10.x"
      },
      "br": {
        "label": "Şube B",
        "sub": "tek ofis"
      },
      "r0": {
        "label": "0.0.0.0/0 → Upstream",
        "sub": "default route"
      },
      "r8": {
        "label": "10.0.0.0/8 → Core A",
        "sub": "8 bit eşleşmeli"
      },
      "r24": {
        "label": "10.1.2.0/24 → Şube B",
        "sub": "24 bit eşleşmeli"
      }
    },
    "edges": {
      "i-r": "paket"
    },
    "steps": [
      {
        "title": "Örtüşen route'lu bir tablo",
        "text": [
          "Bir ISP router'ının bir <b>forwarding tablosu</b> vardır: adres blokları ve nereye gönderilecekleri. Bu üçü örtüşür: 10.1.2.0/24, 10.0.0.0/8'in içindedir ve /0 her şeyi kapsar.",
          "Yani bir adres birkaç satırla eşleşebilir. Hangisi kazanır?"
        ],
        "metrics": [
          {
            "label": "Route",
            "value": "3"
          }
        ]
      },
      {
        "title": "Paket 1: yalnızca default eşleşir",
        "text": [
          "<code>198.51.100.7</code>'ye giden bir paket gelir. 10.x'te değil, bu yüzden yalnızca <code>0.0.0.0/0</code> eşleşir: <b>default route</b>, yani \"geri kalan her şey\".",
          "Upstream'e çıkar. Router ayrıca TTL'ini 64'ten 63'e düşürür."
        ],
        "metrics": [
          {
            "label": "Eşleşme",
            "value": "/0"
          }
        ],
        "flows": [
          "198.51.100.7",
          "TTL 63"
        ]
      },
      {
        "title": "Paket 2: /8, /0'ı yener",
        "text": [
          "Sırada <code>10.9.8.7</code> var. İki satır eşleşir: /0 ve 10.0.0.0/8. Router daha uzun prefix'li olanı, /8'i seçer, çünkü bu adresin nerede yaşadığı hakkında daha çok şey söyler.",
          "Bu kural <b>longest-prefix match</b>'tir."
        ],
        "metrics": [
          {
            "label": "Eşleşenler",
            "value": "/0, /8"
          },
          {
            "label": "Seçilen",
            "value": "/8"
          }
        ],
        "flows": [
          "10.9.8.7",
          "TTL 63"
        ]
      },
      {
        "title": "Paket 3: en spesifik olan kazanır",
        "text": [
          "Son olarak <code>10.1.2.50</code>. Üç satırın hepsi eşleşir. /24 <b>en spesifik</b> olandır: 24 bit adresle uyuşur.",
          "/8 de \"işe yarardı\" ama paket Şube B'ye gider. Daha büyük bir bloktan tek bir ofis böyle ayrılabilir."
        ],
        "takeaway": "Eşleşen tüm route'lardan en uzun prefix'li olanı kullan.",
        "metrics": [
          {
            "label": "Eşleşenler",
            "value": "/0, /8, /24"
          },
          {
            "label": "Seçilen",
            "value": "/24"
          }
        ],
        "flows": [
          "10.1.2.50",
          "TTL 63"
        ]
      },
      {
        "title": "TTL: hop sayacı",
        "text": [
          "Her router <b>TTL</b>'i bir düşürür. TTL 1 ile gelen bir paket 0'a iner, bu yüzden router onu düşürür ve göndericiye bir ICMP \"time exceeded\" mesajı yollar.",
          "Bu, bir routing döngüsüne takılan paketleri öldürür. Traceroute her hop'u listelemek için bunu bilerek kullanır."
        ],
        "takeaway": "Her hop: longest-prefix araması, TTL − 1, ilet (ya da 0'da düşür).",
        "subs": {
          "rtr": "TTL 1 → 0: düşür"
        },
        "metrics": [
          {
            "label": "Geldiği TTL",
            "value": "TTL 1"
          },
          {
            "label": "Sonuç",
            "value": "düştü"
          }
        ],
        "flows": [
          "TTL 1",
          "time exceeded"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Route'lar: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. 172.16.9.1'e giden bir paket nereye gider?",
        "options": [
          "X",
          "Y",
          "Z",
          "Düşürülür"
        ],
        "why": "172.16.9.1, 172.16.5.0/24'te değil ama 172.16.0.0/12'de. İki eşleşmeden (/0 ve /12) /12 daha uzundur."
      },
      {
        "q": "Bir paket TTL 3 ile çıkıyor ve bir routing döngüsünde. Ne olur?",
        "options": [
          "Sonsuza kadar döner",
          "3 router sonra TTL'i 0 olur; o router onu düşürür ve ICMP time exceeded gönderir",
          "Göndericinin TCP'si onu durdurur",
          "İlk router onu düşürür"
        ],
        "why": "Her router 1 çıkarır; onu 0'a indiren router paketi atar, bu yüzden döngüler bir paketi hayatta tutamaz."
      }
    ]
  }
});
