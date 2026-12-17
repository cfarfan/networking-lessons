// Türkçe: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "Adım adım DNS sorgusu",
    "summary": "Ana shop.example yazar: laptop'u tek bir resolver'a sorar; o da root'tan TLD'ye, oradan mağazanın kendi name server'ına yürür ve tek bir adres getirir.",
    "nodes": {
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "stub resolver"
      },
      "res": {
        "label": "Recursive resolver",
        "sub": "198.51.100.53",
        "tag": "ISP"
      },
      "root": {
        "label": "Root sunucusu",
        "sub": "her TLD'yi bilir",
        "tag": "DNS"
      },
      "tld": {
        "label": ".example TLD",
        "sub": "shop.example'ı kimin işlettiğini bilir",
        "tag": "DNS"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "authoritative",
        "tag": "DNS"
      }
    },
    "edges": {
      "a-r": "soru",
      "r-a": "cevap",
      "r-root": "sor",
      "root-r": "yönlendirme",
      "r-tld": "sor",
      "tld-r": "yönlendirme",
      "r-auth": "sor",
      "auth-r": "cevap"
    },
    "steps": [
      {
        "title": "Tek resolver'a tek soru",
        "text": [
          "Ana shop.example yazar. Laptop'u yalnızca minicik bir <b>stub resolver</b> çalıştırır: ağının ona verdiği recursive resolver'a tek bir soru gönderir ve bekler.",
          "Henüz hiçbir yerde cache yok."
        ],
        "metrics": [
          {
            "label": "Cache",
            "value": "boş"
          },
          {
            "label": "Geçen süre",
            "value": "5 ms"
          }
        ],
        "flows": [
          "shop.example A?"
        ]
      },
      {
        "title": "Root TLD'yi gösterir",
        "text": [
          "Resolver en üstten başlar. Bir <b>root sunucusu</b> shop.example'ı bilmez, ama her top-level domain'i kimin işlettiğini bilir.",
          "Bir yönlendirmeyle cevap verir: \".example sunucularına sor, işte isimleri ve adresleri\"."
        ],
        "metrics": [
          {
            "label": "Geçen süre",
            "value": "35 ms"
          }
        ],
        "flows": [
          "shop.example?",
          ".example'a git"
        ]
      },
      {
        "title": "TLD mağazanın sunucusunu gösterir",
        "text": [
          ".example için <b>TLD sunucusu</b> da mağazanın adresini tutmaz. Mağazanın hangi name server'ları kaydettirdiğini bilir: 203.0.113.53'teki ns1.shop.example.",
          "Bir yönlendirme daha, bir seviye aşağı."
        ],
        "metrics": [
          {
            "label": "Geçen süre",
            "value": "65 ms"
          }
        ],
        "flows": [
          "shop.example?",
          "ns1'e sor"
        ]
      },
      {
        "title": "Authoritative sunucu cevap verir",
        "text": [
          "ns1.shop.example <b>authoritative</b>'dir: mağazanın kayıtlarını kendisi tutar. Bir A kaydı (IPv4) 203.0.113.10 döndürür, istenirse bir AAAA kaydı (IPv6) 2001:db8::10.",
          "Bu ilk gerçek cevaptır."
        ],
        "metrics": [
          {
            "label": "Geçen süre",
            "value": "95 ms"
          }
        ],
        "flows": [
          "shop.example A?",
          "203.0.113.10"
        ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Dört sunucu, tek cevap",
        "text": [
          "Resolver adresi Ana'ya verir ve bir kopyasını tutar. Laptop'u artık 203.0.113.10'a bir bağlantı açabilir.",
          "Tüm yürüyüşü resolver yaptı: <b>recursive</b>'in anlamı budur. Ana bir kez sordu."
        ],
        "takeaway": "Root → TLD → authoritative: biri bilene kadar her biri bir sonrakini gösterir.",
        "subs": {
          "res": "198.51.100.53 · cache'lendi"
        },
        "metrics": [
          {
            "label": "Toplam",
            "value": "~100 ms"
          },
          {
            "label": "Katılan sunucu",
            "value": "4"
          }
        ],
        "flows": [
          "203.0.113.10"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Cache'i boş bir resolver api.bank.example'ı sorguluyor. IP adresini aslında hangi sunucu döndürür?",
        "options": [
          "Bir root sunucusu",
          ".example TLD sunucusu",
          "bank.example için authoritative name server",
          "Ana'nın laptop'u"
        ],
        "why": "Root ve TLD sunucuları resolver'ı yalnızca aşağı yönlendirir. Zone'un authoritative sunucusu kaydı kendisi tutar."
      },
      {
        "q": "Bir root sunucusundan gelen yönlendirme ne içerir?",
        "options": [
          "Son IP adresini",
          "Bir alt seviyenin sunucularının isimlerini ve adreslerini",
          "Bir hata, çünkü root ismi bilmez"
        ],
        "why": "Bir yönlendirme \"bilmiyorum, ama ismin o kısmından bu sunucular sorumlu\" demektir. Resolver onu takip eder."
      }
    ]
  },
  "dns-ttl": {
    "title": "Caching ve TTL'ler",
    "summary": "shop.example yeni bir sunucuya taşınır: bir günlük TTL ile bazı ziyaretçiler bir gün boyunca eski adrese gitmeye devam eder; önce TTL'i 300 sn'ye indirmek geçişi dakikalara indirir.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "ilk soran"
      },
      "ben": {
        "label": "Ben",
        "sub": "bir saat sonra"
      },
      "res": {
        "label": "Resolver cache'i",
        "sub": "boş",
        "tag": "resolver"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "A 203.0.113.10 · TTL 86.400",
        "tag": "DNS"
      },
      "old": {
        "label": "Eski sunucu",
        "sub": "203.0.113.10",
        "tag": "sunucu"
      },
      "new": {
        "label": "Yeni sunucu",
        "sub": "198.51.100.20",
        "tag": "sunucu"
      }
    },
    "edges": {
      "ana-r": "sorgu",
      "ben-r": "sorgu",
      "r-auth": "sor",
      "ana-old": "HTTPS",
      "ben-new": "HTTPS"
    },
    "steps": [
      {
        "title": "Her cevap bir TTL ile gelir",
        "text": [
          "Ana shop.example'ı sorgular. Authoritative sunucu 203.0.113.10 cevabını 86.400 saniyelik bir <b>TTL</b> (time to live) ile verir: bir gün.",
          "TTL her resolver'a o cevabı yeniden sormadan ne kadar süre kullanabileceğini söyler."
        ],
        "subs": {
          "res": "A 203.0.113.10 · 86.400 sn kaldı"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "86.400 sn = 1 gün"
          }
        ],
        "flows": [
          "shop.example?",
          "sor",
          "A + TTL"
        ]
      },
      {
        "title": "Bir cache hit: yukarı gidiş yok",
        "text": [
          "Bir saat sonra Ben aynı resolver'a sorar. Cevap hâlâ onda, 82.800 sn kalmış, ve yaklaşık 2 ms'de cevap verir.",
          "Bu <b>cache hit</b> authoritative sunucuya hiç ulaşmaz. DNS'in günde milyarlarca sorguya cevap verebilmesinin nedeni caching'dir."
        ],
        "subs": {
          "res": "A 203.0.113.10 · 82.800 sn kaldı"
        },
        "metrics": [
          {
            "label": "Cevap süresi",
            "value": "2 ms"
          },
          {
            "label": "Yukarı sorgu",
            "value": "0"
          }
        ],
        "flows": [
          "shop.example?",
          "cache'ten"
        ]
      },
      {
        "title": "Mağaza taşınır; cache'in haberi yok",
        "text": [
          "Mağaza yeni bir sunucuya, 198.51.100.20'ye taşınır ve kaydını günceller. Resolver eski cevabı 23 saate kadar daha tutar ve dağıtmaya devam eder.",
          "İnsanların <b>DNS propagation</b> dediği bu yavaş yayılmadır: aslında cache'lerin süresinin dolmasıdır."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 86.400",
          "res": "A 203.0.113.10 (bayat)"
        },
        "metrics": [
          {
            "label": "Bayat kalma",
            "value": "24 sa'e kadar"
          }
        ],
        "flows": [
          "eski IP",
          "eski IP'ye"
        ]
      },
      {
        "title": "Çözüm: önce TTL'i düşür",
        "text": [
          "Sırayla yap. Taşınmadan bir gün önce TTL'i 300 sn yap ve her cache kısa olanı tutsun diye <b>eski TTL'in dolmasını bekle</b>.",
          "Sonra adresi değiştir. Her cache en fazla 5 dakika geride kalır ve Ben yeni sunucuya düşer."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 300",
          "res": "A 198.51.100.20 · 300 sn kaldı"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "300 sn"
          },
          {
            "label": "Bayat kalma",
            "value": "5 dk'ya kadar"
          }
        ],
        "flows": [
          "yenile",
          "yeni IP",
          "yeni IP'ye"
        ]
      },
      {
        "title": "Kısa TTL'ler sorguya mal olur",
        "text": [
          "300 sn ile her meşgul resolver 5 dakikada bir yeniden sorar: günde bir yerine 288 kereye kadar, ve bazı ziyaretçiler taze bir sorgu bekler.",
          "Bu yüzden olağan plan, bir değişiklik etrafında <b>geçici</b> bir düşük TTL, sonra yeniden saatlere çıkmaktır."
        ],
        "takeaway": "Bir değişikliğin herkese ulaşması eski TTL kadar sürebilir. Taşınmadan önce düşür.",
        "metrics": [
          {
            "label": "TTL 86.400",
            "value": "1 sorgu/gün"
          },
          {
            "label": "TTL 300",
            "value": "288 sorgu/gün"
          }
        ],
        "flows": [
          "her 5 dk"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir kaydın TTL'i 3.600 sn. IP'yi 10:00'da değiştiriyorsun. Bir resolver eski cevabı 09:50'de cache'ledi. Eski IP'yi ne zamana kadar döndürebilir?",
        "options": [
          "10:00",
          "10:50",
          "11:00",
          "Sonsuza kadar, yeniden başlatılana dek"
        ],
        "why": "Cache'teki kopya, alındığı andan itibaren bir TTL yaşar: 09:50 + 1 saat = 10:50."
      },
      {
        "q": "Bir TTL'i 1 günden 300 sn'ye düşürüyor ve sunucuyu 10 dakika sonra taşıyorsun. Neden bazı kullanıcılar saatlerce eski sunucuya ulaşmaya devam ediyor?",
        "options": [
          "Tarayıcılar TTL'leri yok sayar",
          "Kaydı değişiklikten önce alan cache'ler hâlâ eski 1 günlük TTL'i tutuyor",
          "300 sn geçerli olmak için çok kısa"
        ],
        "why": "Yeni kısa TTL ancak bir cache kaydı yeniden aldığında geçerli olur. Düşük olan her yere yayılmadan önce eski TTL'in dolmasını beklemelisin."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing ve DNSSEC",
    "summary": "Kafe Wi-Fi'ındaki Mallory shop.example için sahte bir DNS cevabı üretir; DNSSEC bir resolver'ın sahte kayıtları reddetmesini sağlar, DNS over HTTPS de Ana'nın laptop'undan çıkan hop'u korur.",
    "nodes": {
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "kafe Wi-Fi"
      },
      "wifi": {
        "label": "Kafe Wi-Fi",
        "sub": "ortak, açık",
        "tag": "ağ"
      },
      "res": {
        "label": "Resolver",
        "sub": "198.51.100.53",
        "tag": "DNS"
      },
      "auth": {
        "label": "shop.example DNS",
        "sub": "gerçek: 203.0.113.10",
        "tag": "DNS"
      },
      "mal": {
        "label": "Mallory",
        "sub": "aynı kafe Wi-Fi",
        "tag": "saldırgan"
      },
      "chain": {
        "label": "DNSSEC zinciri",
        "sub": "root → .example → shop"
      }
    },
    "edges": {
      "a-w": "sorgu",
      "w-r": "sorgu",
      "r-auth": "sorgu",
      "m-a": "sahte cevap",
      "m-r": "sahte cevaplar",
      "c-r": "doğrula"
    },
    "steps": [
      {
        "title": "Açıkta düz bir DNS sorgusu",
        "text": [
          "Ana kafe Wi-Fi'ında ve shop.example'ı sorguluyor. Klasik DNS, her yönde şifrelenmemiş tek bir UDP paketidir.",
          "Laptop'u rastgele 16 bit'lik bir <b>transaction ID</b> ve kaynak port seçer ve bunlarla eşleşen ilk cevabı kabul eder."
        ],
        "metrics": [
          {
            "label": "Şifreli",
            "value": "hayır"
          },
          {
            "label": "Transaction ID",
            "value": "16 bit"
          }
        ],
        "flows": [
          "id 0x5c21",
          "id 0x5c21",
          "A?"
        ]
      },
      {
        "title": "Mallory önce cevap verir",
        "text": [
          "Aynı Wi-Fi'daki Mallory sorguyu ID'siyle birlikte görür. Hemen shop.example = 192.0.2.66, yani kendi sunucusu diye cevap verir ve gerçek cevabı onlarca milisaniye farkla geçer.",
          "Ana'nın laptop'u bunu kabul eder. Buna <b>DNS spoofing</b> denir."
        ],
        "subs": {
          "ana": "shop.example = 192.0.2.66 ✗"
        },
        "flows": [
          "id 0x5c21",
          "192.0.2.66"
        ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Koca bir cache'i zehirlemek",
        "text": [
          "Mallory resolver'ı da hedef alabilir: o gerçek cevabı beklerken ID ve port'u tahmin ederek ona bir sahte cevap seli gönderir. Bir isabet olursa sahte cevap tam TTL boyunca cache'inde kalır.",
          "Bu <b>cache poisoning</b>, resolver'ı kullanan herkesi yanıltır."
        ],
        "subs": {
          "res": "cache'te: 192.0.2.66 ✗"
        },
        "metrics": [
          {
            "label": "Tahmin",
            "value": "binlerce"
          },
          {
            "label": "Kurban",
            "value": "tüm kullanıcılar"
          }
        ],
        "flows": [
          "tahmin"
        ]
      },
      {
        "title": "DNSSEC: imzalı kayıtlar",
        "text": [
          "<b>DNSSEC</b> ile mağaza kayıtlarını imzalar. .example zone'u mağazanın anahtarına kefil olur, root da .example'a.",
          "Doğrulama yapan bir resolver bu zinciri güvendiği root anahtarına kadar kontrol eder. Mallory'nin kaydında geçerli bir imza yok, bu yüzden atılır."
        ],
        "takeaway": "DNSSEC bir cevabın gerçek olduğunu kanıtlar. Onu gizlemez.",
        "subs": {
          "res": "doğrular · 203.0.113.10 ✓"
        },
        "flows": [
          "sahte",
          "imza kontrol"
        ],
        "callout": "geçerli imza yok → reddedildi"
      },
      {
        "title": "Kafe hop'u: DNS over HTTPS",
        "text": [
          "Resolver artık doğruluyor, ama Ana'nın laptop'undan çıkan hop hâlâ düz UDP. <b>DNS over HTTPS</b> sorgularını resolver'a giden bir TLS bağlantısının içine koyar.",
          "Mallory onları ne okuyabilir ne de taklit edebilir, kafe de Ana'nın hangi isimleri sorguladığını göremez."
        ],
        "takeaway": "DNSSEC: cevap gerçek mi? DoH: ağ onu görebilir ya da değiştirebilir mi? Farklı problemler.",
        "subs": {
          "ana": "shop.example = 203.0.113.10 ✓",
          "wifi": "yalnızca TLS görür"
        },
        "labels": {
          "a-w": "HTTPS :443",
          "w-r": "HTTPS :443"
        },
        "flows": [
          "şifreli",
          "şifreli",
          "sahte ✗"
        ],
        "callout": "TLS okunamaz, taklit edilemez"
      }
    ],
    "quiz": [
      {
        "q": "Bir şirket zone'unda DNSSEC kullanmaya başlıyor. Bu neyi engeller?",
        "options": [
          "Kafe Wi-Fi'ının çalışanların hangi isimleri sorguladığını görmesini",
          "Doğrulama yapan resolver'ların o zone için sahte kayıtları kabul etmesini",
          "Tüm phishing sitelerini",
          "Yavaş DNS sorgularını"
        ],
        "why": "DNSSEC, doğrulama yapan resolver'ların kontrol ettiği imzalar ekler. Sorguları şifrelemez; DoH ya da DoT bunun içindir."
      },
      {
        "q": "Rastgele transaction ID + rastgele kaynak port, yol dışından cache poisoning'i neden zorlaştırır?",
        "options": [
          "Saldırgan gerçek sorguyla eşleşmek için iki değeri de tahmin etmelidir",
          "Cevabı şifreler",
          "TTL'i kısaltır"
        ],
        "why": "Sahte bir cevap yalnızca sorgunun ID'si ve port'uyla eşleşirse geçerli sayılır. İkisini de rastgele yapmak gereken tahmin sayısını katlar."
      }
    ]
  }
});
