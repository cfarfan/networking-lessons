// Türkçe: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frame'ler ve MAC adresleri",
    "summary": "Üç cihaz tek bir link'i paylaşır: her frame hepsine ulaşır ve her biri yalnızca kendi MAC adresine (ya da broadcast adresine) gelen frame'leri tutar.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "a4:5e:60:01:02:03"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18:98:0b:0c:0d"
      },
      "prn": {
        "label": "Yazıcı",
        "sub": "00:1b:a9:44:55:66"
      },
      "seg": {
        "label": "Ortak link",
        "sub": "tek segment"
      },
      "fmt": {
        "label": "Frame header",
        "sub": "hedef MAC · kaynak MAC · tür"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Tek bir link'te üç komşu",
        "text": [
          "Ana'nın laptop'u, Ben'in laptop'u ve bir yazıcı tek bir link'i paylaşıyor: tek bir Wi-Fi kanalı ya da eski bir Ethernet hub. Biri ne gönderirse hepsi alır.",
          "Her ağ kartının 48 bit'lik bir donanım adı vardır: altı hex çift olarak yazılan <b>MAC adresi</b>."
        ],
        "metrics": [
          {
            "label": "MAC boyutu",
            "value": "48 bit"
          },
          {
            "label": "Olası MAC",
            "value": "≈ 281 trilyon"
          }
        ]
      },
      {
        "title": "Frame kimin için olduğunu söyler",
        "text": [
          "Ana, Ben'e bir mesaj gönderiyor. Kartı onu, header'ı hedef MAC (Ben'inki) ve ardından kaynak MAC (kendisininki) ile başlayan bir <b>frame</b>'e koyar.",
          "Burada IP adresleri kullanılmaz: tek bir link'te isimler MAC'lerdir."
        ],
        "flows": [
          "hedef f0:18:98…"
        ],
        "callout": "hedef f0:18:98:0b:0c:0d · kaynak a4:5e:60:01:02:03"
      },
      {
        "title": "Herkes duyar, yalnızca Ben tutar",
        "text": [
          "Frame hem Ben'e hem yazıcıya ulaşır. Her kart hedef MAC'i kendi MAC'iyle karşılaştırır.",
          "Ben'inki eşleşir, bu yüzden kartı frame'i yukarı iletir. Yazıcınınki eşleşmez, bu yüzden frame'i sessizce <b>düşürür</b>."
        ],
        "takeaway": "Ortak bir link'te herkes her frame'i alır; kimin tutacağına MAC karar verir.",
        "subs": {
          "prn": "benim değil · düştü"
        },
        "flows": [
          "eşleşti",
          "benim değil"
        ]
      },
      {
        "title": "Ben cevap verir",
        "text": [
          "Ben iki adresin yerini değiştirerek cevap verir: hedef Ana'nın MAC'i, kaynak kendisininki. Yazıcı bunu da düşürür.",
          "Bir link yalnızca <b>komşuları</b> birleştirir: bu link'in dışındaki bir şeye ulaşmak için frame'ler bir router'a gider, o da sonra geliyor."
        ],
        "subs": {
          "prn": "00:1b:a9:44:55:66"
        },
        "flows": [
          "hedef a4:5e:60…",
          null
        ],
        "callout": "hedef a4:5e:60:01:02:03 · kaynak f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: herkese bir frame",
        "text": [
          "Bazen Ana kime soracağını bilmez, bu yüzden <b>broadcast</b> MAC'ine, <code>ff:ff:ff:ff:ff:ff</code>'e gönderir.",
          "Link'teki her kart bu frame'i tutar. Router'ın MAC'ini bulmak (ARP) ve bir adres almak (DHCP) böyle başlar."
        ],
        "takeaway": "Unicast MAC: bir kart tutar. Broadcast ff:ff:ff:ff:ff:ff: her kart tutar.",
        "subs": {
          "prn": "broadcast · tutuldu"
        },
        "flows": [
          "hedef ff:ff:ff:ff:ff:ff",
          null,
          null
        ],
        "callout": "hedef ff:ff:ff:ff:ff:ff · kaynak a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Ortak bir Wi-Fi kanalında Ben'in MAC'ine giden bir frame yazıcıya ulaşır. Yazıcının kartı ne yapar?",
        "options": [
          "Onu Ben'e iletir",
          "Hedef MAC'i karşılaştırır, kendisininki olmadığını görür ve düşürür",
          "Bir hata frame'i ile cevap verir",
          "Tutar, çünkü her cihaz her frame'i tutar"
        ],
        "why": "Ortak bir link'teki her kart her frame'i alır, ama yalnızca kendi MAC'ine ya da broadcast'e gelenleri yukarı iletir."
      },
      {
        "q": "Hangi hedef MAC, link'teki her cihazın frame'i tutmasını sağlar?",
        "options": [
          "00:00:00:00:00:00",
          "Göndericinin kendi MAC'i",
          "ff:ff:ff:ff:ff:ff"
        ],
        "why": "Hepsi bir olan ff:ff:ff:ff:ff:ff broadcast adresidir: link'teki her kart onu kabul eder."
      }
    ]
  },
  "error-detection": {
    "title": "Bit hatalarını yakalamak",
    "summary": "Gürültü Ana'nın frame'inde bir bit'i çevirir; frame'in sonundaki CRC-32 artık tutmaz, bu yüzden Ben'in kartı onu düşürür ve TCP yeniden gönderir.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "1.500 B gönderir"
      },
      "wire": {
        "label": "Kablo",
        "sub": "bit'leri taşır"
      },
      "ben": {
        "label": "Ben",
        "sub": "her frame'i kontrol eder"
      },
      "noise": {
        "label": "Gürültü",
        "sub": "yakında bir motor"
      },
      "tcp": {
        "label": "TCP",
        "sub": "Ana'nın transport'u"
      },
      "par": {
        "label": "Parity bit (oyuncak)",
        "sub": "1011 0010 → 4 bir → parity 0"
      }
    },
    "edges": {
      "a-w": "frame",
      "w-b": "frame",
      "n-w": "1 bit çevirir",
      "t-a": "yeniden gönder"
    },
    "steps": [
      {
        "title": "Bit'ler yanlış gelebilir",
        "text": [
          "Ana, Ben'e 1.500 byte'lık bir frame gönderiyor: voltaj ya da radyo dalgası olarak 12.000 bit. Parazit yolda bir 1'i 0'a çevirebilir.",
          "Alıcının bunu fark etmek için ucuz bir yola ihtiyacı var: <b>hata tespiti</b>."
        ],
        "metrics": [
          {
            "label": "Frame",
            "value": "12.000 bit"
          }
        ],
        "flows": [
          "frame",
          null
        ]
      },
      {
        "title": "Gönderici bir CRC ekler",
        "text": [
          "Göndermeden önce Ana'nın kartı tüm frame'i sabit bir formülden, bir <b>CRC-32</b>'den geçirir ve 4 byte'lık sonucu frame'in son alanı (FCS) olarak ekler.",
          "Ben'in kartı aynı formülü aldığı şey üzerinde çalıştıracak."
        ],
        "metrics": [
          {
            "label": "Kontrol alanı",
            "value": "4 B"
          },
          {
            "label": "Ek yük",
            "value": "%0,3"
          }
        ],
        "flows": [
          "veri + CRC"
        ],
        "callout": "CRC-32 = 8f3a21c4 (örnek)"
      },
      {
        "title": "Gürültü bir bit'i çevirir",
        "text": [
          "Kablonun yarısında bir elektriksel <b>gürültü</b> patlaması 6.341. bit'i 1'den 0'a çevirir.",
          "Kablodaki hiçbir şey bunu anlayamaz. Frame hâlâ normal bir frame gibi görünür."
        ],
        "flows": [
          "frame",
          "zap",
          "bozuk"
        ]
      },
      {
        "title": "Kontrol başarısız: düşür",
        "text": [
          "Ben'in kartı aldığı frame'in CRC'sini hesaplar: <code>8f3a21c4</code> değil, <code>1b07e95d</code>. Uyuşmuyor.",
          "Kart onu onarmaya çalışmaz; frame'i sadece <b>düşürür</b>. Ethernet geri hiçbir şikâyet göndermez."
        ],
        "takeaway": "Link'ler hataları tespit eder ve frame'i atar; onarmazlar.",
        "subs": {
          "ben": "CRC uyuşmuyor · düştü"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "düştü"
          }
        ],
        "flows": [
          "bozuk"
        ],
        "callout": "gelen 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Üst bir katman yeniden gönderir",
        "text": [
          "Ana'nın TCP'si o veri için hiç onay almaz. Bir timeout'tan sonra, yepyeni bir frame ve taze bir CRC ile <b>yeniden gönderir</b>.",
          "Bu kopya temiz gelir ve kontrolden geçer."
        ],
        "subs": {
          "ben": "CRC tamam · tutuldu"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "teslim edildi"
          }
        ],
        "flows": [
          "yeniden gönder",
          "frame",
          "CRC tamam"
        ]
      },
      {
        "title": "Neden tek bir parity bit değil?",
        "text": [
          "En basit kontrol bir <b>parity bit</b>'tir: 1'leri say. İki bit'i çevir, diyelim bir 0→1 ve bir 1→0, sayı yine dört olur ve parity \"sorun yok\" der.",
          "Bir CRC-32, 32 bit'e kadar her hata patlamasını ve neredeyse tüm diğerlerini yakalar."
        ],
        "takeaway": "CRC ucuzdur, yaygın hataları yakalar ve frame başına yalnızca 4 byte tutar.",
        "subs": {
          "par": "1011 0010 → 1101 0010: yine 4 bir → geçer!"
        },
        "metrics": [
          {
            "label": "Parity",
            "value": "2 çevirmeyi kaçırır"
          },
          {
            "label": "CRC-32",
            "value": "yakalar"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ben'in Ethernet kartı CRC'si tutmayan bir frame alır. Link katmanında sonra ne olur?",
        "options": [
          "CRC tutana kadar bit'leri çevirir",
          "Frame'i düşürür; bunu üst bir katman (TCP gibi) fark edip yeniden göndermelidir",
          "Ana'nın kartından o frame'i yeniden göndermesini ister",
          "Frame'i bir uyarıyla yukarı iletir"
        ],
        "why": "Ethernet yalnızca hataları tespit eder: bozuk bir frame atılır. Kurtarma, TCP gibi üstteki protokollere kalır."
      },
      {
        "q": "Gürültü bir byte'ta tam olarak iki bit'i çevirir. Hangi kontrol bunu kesinlikle fark eder?",
        "options": [
          "Bir even-parity bit",
          "Bir CRC-32",
          "Hiçbiri"
        ],
        "why": "İki çevirme 1'lerin sayısını önceki gibi tek ya da çift bırakır, bu yüzden parity kaçırır. CRC-32, 32 bit'e kadar tüm patlamaları tespit eder."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: havada sırayla konuşmak",
    "summary": "Laptop dolu bir kafe tek bir Wi-Fi kanalını paylaşır: her radyo dinler, rastgele bir backoff bekler ve bir ACK bekler; ne kadar çok laptop konuşursa her biri o kadar az pay alır.",
    "nodes": {
      "ap": {
        "label": "Kafe access point'i",
        "sub": "tek kanal"
      },
      "ana": {
        "label": "Ana",
        "sub": "göndermek istiyor"
      },
      "ben": {
        "label": "Ben",
        "sub": "göndermek istiyor"
      },
      "crowd": {
        "label": "18 laptop daha",
        "sub": "hepsi tek kanalda"
      },
      "wall": {
        "label": "Kalın duvar",
        "sub": "Ana ve Ben birbirini duymaz"
      }
    },
    "edges": {
      "a-ap": "frame",
      "ap-a": "ACK",
      "b-ap": "frame",
      "c-ap": "frame'ler"
    },
    "steps": [
      {
        "title": "Tek kanal, aynı anda tek konuşan",
        "text": [
          "Bir kafedeki yirmi laptop tek bir Wi-Fi kanalını paylaşıyor. İkisi aynı anda gönderirse sinyaller access point'te üst üste biner ve iki frame de çöp olur: bir <b>collision</b>.",
          "Bu yüzden radyolar sırayla konuşmalı."
        ],
        "metrics": [
          {
            "label": "Laptop",
            "value": "20"
          },
          {
            "label": "Kanal",
            "value": "1 ortak"
          }
        ],
        "flows": [
          "frame",
          "frame"
        ],
        "callout": "aynı anda iki sinyal → çöp"
      },
      {
        "title": "Konuşmadan önce dinle",
        "text": [
          "Bir radyonun kendi sinyali diğerlerininkinden çok daha güçlüdür, bu yüzden gönderirken bir collision'ı duyamaz. Wi-Fi bunun yerine collision'dan kaçınmaya çalışır.",
          "İlk kural: <b>carrier sense</b>. Ben gönderiyor, bu yüzden Ana kanalı meşgul duyar ve bekler."
        ],
        "subs": {
          "ana": "kanal meşgul · bekler",
          "ben": "gönderiyor"
        },
        "flows": [
          "Ben'in frame'i"
        ]
      },
      {
        "title": "Sonra rastgele bir backoff bekle",
        "text": [
          "Kanal sessizleşince bekleyen herkes birlikte atlar. Bu yüzden her biri rastgele bir <b>backoff</b> seçer: geri sayılacak 9 µs'lik slot sayısı.",
          "Ana 3 slot çeker, Ben 7. Ana'nın geri sayımı önce biter, o gönderir; Ben onu duyar ve kendi sayımını duraklatır."
        ],
        "subs": {
          "ana": "backoff 3 slot · gönderir",
          "ben": "backoff 7 slot · duraklatıldı"
        },
        "metrics": [
          {
            "label": "Ana",
            "value": "3 × 9 µs"
          },
          {
            "label": "Ben",
            "value": "7 × 9 µs"
          }
        ],
        "flows": [
          "Ana'nın frame'i"
        ]
      },
      {
        "title": "Bir ACK ulaştığını doğrular",
        "text": [
          "Kimse collision'ları duyamadığı için access point her sağlam frame'e kısa bir <b>ACK</b> ile cevap verir.",
          "ACK yoksa \"muhtemelen çarpıştı\" demektir: Ana daha uzun rastgele bir beklemeden sonra yeniden gönderir (backoff penceresi ikiye katlanır, 15 → 31 → 63 slot)."
        ],
        "takeaway": "CSMA/CA: dinle, rastgele bir backoff bekle, gönder, bir ACK bekle.",
        "subs": {
          "ana": "ACK geldi · bitti"
        },
        "flows": [
          "frame",
          "ACK"
        ]
      },
      {
        "title": "Hidden-node problemi",
        "text": [
          "Ana ve Ben kalın bir duvarın iki yanında oturuyor. İkisi de access point'i duyuyor, ama birbirlerini duymuyorlar.",
          "Her biri kanalı sessiz algılar ve gönderir; frame'ler access point'te çarpışır. Bu <b>hidden-node problemi</b>dir. İsteğe bağlı bir RTS/CTS alışverişi, access point'ten havayı önce ayırmasını ister."
        ],
        "subs": {
          "ana": "sessiz duyar · gönderir",
          "ben": "sessiz duyar · gönderir"
        },
        "flows": [
          "frame",
          "frame"
        ],
        "callout": "collision: ikisine de ACK yok"
      },
      {
        "title": "Daha çok konuşan, herkese daha az",
        "text": [
          "20 laptop'un hepsi meşgulken havanın daha çoğu backoff'a, collision'lara ve tekrarlara gider. 300 Mbit/s'lik bir link toplamda ~150 Mbit/s verebilir, yani kişi başına yaklaşık 7 Mbit/s (kaba rakamlar).",
          "Hava <b>ortaktır</b>: her yeni konuşan diğerlerini yavaşlatır."
        ],
        "takeaway": "Wi-Fi hızı paylaşılan yayın süresidir: ne kadar çok radyo konuşursa her birinin payı o kadar küçülür.",
        "subs": {
          "ana": "sırasını bekliyor",
          "ben": "sırasını bekliyor"
        },
        "metrics": [
          {
            "label": "Link hızı",
            "value": "300 Mbit/s"
          },
          {
            "label": "Gerçek toplam",
            "value": "~150 Mbit/s"
          },
          {
            "label": "Laptop başına",
            "value": "~7 Mbit/s"
          }
        ],
        "flows": [
          "frame'ler",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Klasik kablolu Ethernet'te gerekmezken Wi-Fi neden her frame için bir ACK'e ihtiyaç duyar?",
        "options": [
          "Radyo frame'lerinde CRC yoktur",
          "Gönderen bir radyo collision'ı duyamaz, bu yüzden alıcının onaylaması gerekir",
          "ACK'ler Wi-Fi'ı hızlandırır",
          "Kablolu Ethernet'te hiç hata olmaz"
        ],
        "why": "Bir radyonun kendi sinyali, yayın yaparken diğerlerini bastırır, bu yüzden collision'ları tespit edemez. ACK (ya da yokluğu) öğrenme yoludur."
      },
      {
        "q": "İki laptop da meşgul bir kanalı bekledi. Neden göndermeden önce her biri rastgele sayıda slot geri sayar?",
        "options": [
          "Kanal sessizleştiği anda ikisi birden başlamasın diye",
          "Pil tasarrufu için",
          "Access point'in bir kanal seçmesine izin vermek için"
        ],
        "why": "Rastgele backoff olmasa bekleyen her radyo aynı anda yayın yapar ve çarpışırdı. Farklı rastgele beklemeler onları dağıtır."
      }
    ]
  }
});
