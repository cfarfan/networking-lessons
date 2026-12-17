// Türkçe: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Bir switch cihazların yerini öğrenir",
    "summary": "4 port'lu bir switch boş bir tabloyla başlar, her göndericinin MAC adresini ve port'unu öğrenir, yalnızca bilmediğinde flood eder ve kısa sürede her frame'i tek bir port'a gönderir.",
    "nodes": {
      "sw": {
        "label": "Switch",
        "sub": "4 port"
      },
      "tbl": {
        "label": "MAC tablosu",
        "sub": "(boş)"
      },
      "ana": {
        "label": "Ana",
        "sub": "a4:5e… · port 1"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18… · port 2"
      },
      "prn": {
        "label": "Yazıcı",
        "sub": "00:1b… · port 3"
      },
      "nas": {
        "label": "Dosya sunucusu",
        "sub": "3c:7d… · port 4"
      }
    },
    "edges": {
      "a-s": "port 1",
      "s-b": "port 2",
      "s-p": "port 3",
      "s-n": "port 4"
    },
    "steps": [
      {
        "title": "Yeni bir switch hiçbir şey bilmez",
        "text": [
          "Bir ofis dört cihazı 4 port'lu bir <b>switch</b>'e takar. Ortak bir link'in aksine switch bir frame'i yalnızca tek bir port'tan çıkarabilir.",
          "Bunun için hangi MAC adresinin hangi port'un arkasında olduğunu bilmesi gerekir. Tablosu boş başlar."
        ],
        "metrics": [
          {
            "label": "Tablo kaydı",
            "value": "0"
          }
        ]
      },
      {
        "title": "Göndericiden öğren",
        "text": [
          "Ana, Ben'e bir frame gönderir. Frame port 1'den, <code>a4:5e…</code> MAC'inden girer.",
          "Switch bunu not eder: <b>kaynak MAC → port</b>. Artık sadece Ana'nın göndermesini izleyerek nerede olduğunu biliyor."
        ],
        "subs": {
          "tbl": "a4:5e… → port 1"
        },
        "metrics": [
          {
            "label": "Tablo kaydı",
            "value": "1"
          }
        ],
        "flows": [
          "hedef f0:18…",
          "öğren"
        ]
      },
      {
        "title": "Bilinmeyen hedef: flood",
        "text": [
          "Ben'in <code>f0:18…</code>'i nerede? Henüz tabloda yok. Bu yüzden switch <b>flood</b> eder: frame'i geldiği port hariç her port'tan kopyalar.",
          "Ben tutar; yazıcı ve dosya sunucusu düşürür."
        ],
        "metrics": [
          {
            "label": "Kopya",
            "value": "3"
          }
        ],
        "flows": [
          "kopya",
          "kopya",
          "kopya"
        ]
      },
      {
        "title": "Cevap ona diğer tarafı öğretir",
        "text": [
          "Ben cevap verir. Frame'i port 2'den girer, bu yüzden switch <code>f0:18…</code> → port 2'yi öğrenir.",
          "Hedef, yani Ana, zaten tabloda; bu yüzden bu frame yalnızca port 1'den çıkar: <b>forwarding</b>."
        ],
        "subs": {
          "tbl": "a4:5e… → port 1 · f0:18… → port 2"
        },
        "metrics": [
          {
            "label": "Tablo kaydı",
            "value": "2"
          },
          {
            "label": "Kopya",
            "value": "1"
          }
        ],
        "flows": [
          "hedef a4:5e…",
          "öğren",
          "yalnız port 1"
        ]
      },
      {
        "title": "Artık frame'ler tek port'a gider",
        "text": [
          "Bundan sonra Ana → Ben port 1'den girer ve port 2'den çıkar, başka hiçbir yere gitmez. Yazıcı ve dosya sunucusu onu görmez bile.",
          "Her port <b>yalnızca kendi trafiğini</b> alır, bu yüzden iki çift aynı anda tam hızda konuşabilir."
        ],
        "takeaway": "Kaynağı öğren, hedefe bak, tek port'a ilet; yalnızca bilmediğinde flood et.",
        "metrics": [
          {
            "label": "Kopya",
            "value": "1 (önce 3)"
          }
        ],
        "flows": [
          "Ben'e",
          "yalnız port 2"
        ]
      },
      {
        "title": "Kayıtların süresi dolar",
        "text": [
          "Cihazlar yer değiştirir ve çıkarılır, bu yüzden her kaydın bir zamanlayıcısı vardır, genelde 300 saniye. Bu kadar süre sessiz kalan bir MAC <b>yaşlanarak silinir</b>.",
          "Bundan sonra ona giden bir sonraki frame yeniden flood edilir ve switch birkaç frame sonra yeniden öğrenir."
        ],
        "takeaway": "Bir switch'in tablosu, dinleyerek doldurduğu bir cache'tir.",
        "subs": {
          "tbl": "her kayıt: 300 sn boşta sayacı"
        },
        "metrics": [
          {
            "label": "Aging süresi",
            "value": "300 sn"
          }
        ],
        "flows": [
          "silinir"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir switch, 3c:7d… MAC'inin hiçbir şey gönderdiğini görmedi. 3c:7d…'ye giden bir frame port 1'den gelir. Switch ne yapar?",
        "options": [
          "Düşürür",
          "Port 1 hariç her port'tan gönderir",
          "Port 1'den geri gönderir",
          "Router'a 3c:7d…'nin nerede olduğunu sorar"
        ],
        "why": "Bilinmeyen bir hedef diğer tüm port'lara flood edilir. Switch, 3c:7d…'nin port'unu o cihaz ilk kez gönderdiğinde öğrenir."
      },
      {
        "q": "Bir switch Ana'nın hangi port'ta olduğunu nasıl öğrenir?",
        "options": [
          "Ana'ya gönderilen frame'lerin hedef MAC'inden",
          "Ana'nın gönderdiği frame'lerin kaynak MAC'inden",
          "Ana'nın IP adresinden",
          "Bir admin elle girer"
        ],
        "why": "Her frame göndericisinin MAC'ini taşır ve switch hangi port'tan geldiğini bilir: bu çift tabloya girer."
      }
    ]
  },
  "vlans": {
    "title": "VLAN'lar: tek switch, ayrı ağlar",
    "summary": "Küçük bir ofis tek bir switch'i bir personel VLAN'ı ve bir misafir VLAN'ına böler; böylece misafir broadcast'leri dışarıda kalır ve Mallory dosya sunucusuna yalnızca bir router üzerinden ulaşabilir.",
    "nodes": {
      "sw": {
        "label": "Ofis switch'i",
        "sub": "port 1–5"
      },
      "ana": {
        "label": "Ana",
        "sub": "personel · port 1"
      },
      "files": {
        "label": "Dosya sunucusu",
        "sub": "personel · port 2"
      },
      "phone": {
        "label": "Misafir telefonu",
        "sub": "misafir · port 3"
      },
      "mal": {
        "label": "Mallory",
        "sub": "misafir · port 4",
        "tag": "saldırgan"
      },
      "rtr": {
        "label": "Router",
        "sub": "VLAN'lar arası kurallar"
      }
    },
    "edges": {
      "s-r": "trunk · port 5"
    },
    "groups": {
      "g10": "VLAN 10 · personel",
      "g20": "VLAN 20 · misafirler"
    },
    "steps": [
      {
        "title": "Personel ve misafirler tek switch'te",
        "text": [
          "Küçük bir ofiste tek bir switch var. Personel laptop'ları ve dosya sunucusu ona bağlı, misafir Wi-Fi'ı da öyle.",
          "Tek bir ağ olarak her misafir broadcast'i personel makinelerine ulaşır ve bir misafir olan Mallory doğrudan dosya sunucusuna frame gönderebilir. Tek switch, tek bir <b>broadcast domain</b> demektir."
        ],
        "metrics": [
          {
            "label": "Ağ sayısı",
            "value": "1"
          }
        ],
        "flows": [
          "dosya sunucusuna",
          null
        ]
      },
      {
        "title": "Her port'u bir VLAN'a koy",
        "text": [
          "Admin port'ları bir <b>VLAN</b>'a (sanal LAN) atar: personel için port 1–2'yi VLAN 10'a, misafirler için port 3–4'ü VLAN 20'ye.",
          "Switch artık iki ayrı switch gibi davranır. VLAN 20 port'undan gelen bir frame yalnızca VLAN 20 port'larından çıkar."
        ],
        "subs": {
          "sw": "VLAN 10: 1–2 · VLAN 20: 3–4"
        },
        "metrics": [
          {
            "label": "Ağ sayısı",
            "value": "2"
          }
        ],
        "flows": [
          "dosya sunucusuna"
        ],
        "callout": "port 2 VLAN 10'da: sana değil"
      },
      {
        "title": "Broadcast'ler içeride kalır",
        "text": [
          "Misafir telefonu bir broadcast gönderir. Switch onu yalnızca diğer VLAN 20 port'una, Mallory'ninkine flood eder.",
          "Ana ve dosya sunucusu onu hiç görmez. Her VLAN kendi <b>broadcast domain</b>'idir."
        ],
        "takeaway": "Bir VLAN, tek bir fiziksel switch'i ayrı ağlara böler.",
        "flows": [
          "broadcast",
          null
        ]
      },
      {
        "title": "Bir trunk tag'li frame'ler taşır",
        "text": [
          "VLAN'ından çıkmak için bir frame bir router'dan geçmelidir. Router'a giden tek bir kablo iki VLAN'ı da taşır: bir <b>trunk</b>.",
          "Trunk'ta her frame VLAN numarasını taşıyan 4 byte'lık bir 802.1Q tag'i alır (12 bit, yani 4.094'e kadar VLAN)."
        ],
        "metrics": [
          {
            "label": "Tag boyutu",
            "value": "4 B"
          },
          {
            "label": "VLAN ID",
            "value": "1–4094"
          }
        ],
        "flows": [
          "frame",
          "tag 10"
        ],
        "callout": "802.1Q tag: VLAN 10"
      },
      {
        "title": "Kimin geçeceğine router karar verir",
        "text": [
          "Mallory yeniden dener. Frame'i router'a 20 tag'iyle ulaşır. Router'ın bir kuralı var: misafirler internete ulaşabilir, VLAN 10'a değil.",
          "Paketini düşürür. VLAN'lar arası geçiş artık bir kaza değil, kuralları olan bir <b>routing kararı</b>dır."
        ],
        "takeaway": "Aynı VLAN: switch teslim eder. Farklı VLAN: yalnızca bir router'dan, onun kurallarıyla.",
        "subs": {
          "rtr": "misafir → personel: red"
        },
        "metrics": [
          {
            "label": "Mallory → dosyalar",
            "value": "engellendi"
          }
        ],
        "flows": [
          "dosya sunucusuna",
          "tag 20"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Trunk'ı olmayan tek bir switch'te port 1–2 VLAN 10, port 3–4 VLAN 20. Port 3'teki bir cihaz broadcast gönderir. Hangi port'lar alır?",
        "options": [
          "1, 2 ve 4",
          "Yalnızca 4",
          "Hiçbiri",
          "Hepsi, çünkü broadcast her yere gider"
        ],
        "why": "Bir broadcast yalnızca kendi VLAN'ı içinde flood edilir. (Bir trunk da VLAN 20'yi taşısaydı, router da tag'li bir kopya alırdı.)"
      },
      {
        "q": "Bir trunk link neden her frame'e bir 802.1Q tag'i ekler?",
        "options": [
          "Frame'i şifrelemek için",
          "Diğer uç frame'in hangi VLAN'a ait olduğunu bilsin diye",
          "Frame'i MTU'ya sığdırmak için",
          "MAC adreslerinin yerine geçmek için"
        ],
        "why": "Tek bir kablo birkaç VLAN taşır; tag'deki 12 bit'lik VLAN ID, alıcıya her frame'in hangi ağda olduğunu söyler."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: bir döngü ağı neden eritir",
    "summary": "Üçgen şeklinde kablolanmış üç switch tek bir broadcast'i sonsuz bir döngüye hapseder; spanning tree döngüyü kırmak için bir port'u bloklar ve bir link çökünce onu yeniden açar.",
    "nodes": {
      "s1": {
        "label": "Switch 1",
        "sub": "ID 4096"
      },
      "s2": {
        "label": "Switch 2",
        "sub": "ID 8192"
      },
      "s3": {
        "label": "Switch 3",
        "sub": "ID 32768"
      },
      "ana": {
        "label": "Ana",
        "sub": "switch 2'de"
      },
      "ben": {
        "label": "Ben",
        "sub": "switch 3'te"
      }
    },
    "edges": {
      "2-1": "kablo A",
      "1-3": "kablo B",
      "3-2": "yedek kablo"
    },
    "steps": [
      {
        "title": "Bir yedek kablo üçgen oluşturur",
        "text": [
          "Bir ofis üç switch'i birbirine bağlar. Bir kablo arızasına dayanmak için biri switch 2 ile 3 arasına üçüncü bir kablo ekler.",
          "Artık herhangi iki switch arasında iki yol var: bir <b>döngü</b>."
        ],
        "metrics": [
          {
            "label": "Switch'ler arası yol",
            "value": "2"
          }
        ]
      },
      {
        "title": "Tek bir broadcast döner durur",
        "text": [
          "Ana tek bir broadcast gönderir. Switch 2 onu switch 1 ve 3'e flood eder. Her biri onu diğerine flood eder, o da switch 2'ye geri flood eder.",
          "Ethernet frame'lerinde hop sayacı yoktur, bu yüzden onları hiçbir şey öldürmez: bir <b>broadcast döngüsü</b>."
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Broadcast storm",
        "text": [
          "Her tur daha fazla kopya üretir ve her kopya yeniden flood edilir. Bir saniye içinde link'ler dolar: bir <b>broadcast storm</b>.",
          "Switch'ler Ana'nın MAC'inin farklı port'lardan geldiğini görür ve tablolarını durmadan yeniden yazar. Ben'in trafiği geçemez."
        ],
        "metrics": [
          {
            "label": "Link kullanımı",
            "value": "%100"
          },
          {
            "label": "Kayıp frame",
            "value": "çoğu"
          }
        ],
        "flows": [
          "kopyalar",
          null,
          null
        ]
      },
      {
        "title": "Spanning tree bir port'u bloklar",
        "text": [
          "<b>Spanning tree protokolü</b> ile switch'ler küçük mesajlar (BPDU) alışverişi yapar ve bir root seçer: en düşük ID, switch 1.",
          "Her switch root'a giden en iyi yolunu tutar. Yedek kabloda switch 3'ün port'u kaybeder ve bloklanır: hiçbir veri frame'i geçmez. Döngü yok oldu."
        ],
        "takeaway": "Spanning tree, tam yetecek kadar port'u kapatarak bir döngüyü bir ağaca çevirir.",
        "subs": {
          "s1": "ID 4096 · root",
          "s3": "ID 32768 · 1 port bloklu"
        },
        "labels": {
          "3-2": "bloklu"
        },
        "callout": "en düşük ID kazanır: root benim"
      },
      {
        "title": "Her broadcast her link'ten bir kez geçer",
        "text": [
          "Ana'nın broadcast'i artık switch 2 → switch 1 → switch 3 → Ben şeklinde gider ve durur. Hiçbir şey geri gelmez.",
          "Yedek kablo boşta bekler: bir <b>standby</b> yol."
        ],
        "metrics": [
          {
            "label": "Broadcast başına kopya",
            "value": "link başına 1"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Bir kablo kopar: yedek açılır",
        "text": [
          "Kablo A kesilir. Switch'ler eksik BPDU'ları fark eder, ağacı yeniden hesaplar ve switch 3 port'unun <b>blokunu kaldırır</b>.",
          "Rapid spanning tree bunu yaklaşık bir saniyede yapar; orijinal protokol 30–50 saniye sürerdi."
        ],
        "takeaway": "Yedek kablolar yalnızca spanning tree ile güvenlidir: bir yol kullanımda, diğerleri standby'da.",
        "subs": {
          "s3": "ID 32768 · hepsi forwarding"
        },
        "labels": {
          "3-2": "artık forwarding"
        },
        "metrics": [
          {
            "label": "Kurtarma (RSTP)",
            "value": "~1 sn"
          },
          {
            "label": "Klasik STP",
            "value": "30–50 sn"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir broadcast neden bir switch döngüsünde sonsuza kadar dönebilirken, bir routing döngüsündeki IP paketi sonunda ölür?",
        "options": [
          "Switch'ler router'lardan hızlıdır",
          "Ethernet frame'lerinde TTL ya da hop sayacı yoktur; IP paketlerinde vardır",
          "Broadcast'ler daha büyüktür",
          "Router'lar tüm broadcast'leri düşürür"
        ],
        "why": "Her router bir IP paketinin TTL'ini düşürür ve 0'da paketi atar. Bir switch frame'leri değiştirmeden iletir, bu yüzden döngüdeki bir frame'in süresi hiç dolmaz."
      },
      {
        "q": "Dört switch bir halka şeklinde bağlı (dört kablo). Spanning tree çalışırken normalde kaç kablo veri taşır?",
        "options": [
          "4",
          "3",
          "2",
          "1"
        ],
        "why": "4 switch'i birleştiren bir ağaçta 3 link vardır. Spanning tree dördüncü kabloyu kesmek için bir port'u bloklar; o kablo yedek olarak bekler."
      }
    ]
  }
});
