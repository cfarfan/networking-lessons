// Türkçe: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector ve count to infinity",
    "summary": "Bir hat üzerindeki dört router komşularıyla \"X'e N hop'ta ulaşırım\" bilgisini paylaşır; X'in link'i kopunca ikisi bayat haberi sayı 16'ya ulaşana kadar birbirine sektirir.",
    "nodes": {
      "x": {
        "label": "Ağ X",
        "sub": "10.1.0.0/16"
      },
      "r1": {
        "label": "R1",
        "sub": "X: 1 hop (doğrudan)"
      },
      "r2": {
        "label": "R2",
        "sub": "X: ?"
      },
      "r3": {
        "label": "R3",
        "sub": "X: ?"
      },
      "r4": {
        "label": "R4",
        "sub": "X: ?"
      },
      "rule": {
        "label": "Split horizon",
        "sub": "bir route'u öğrendiğin komşuya asla geri söyleme"
      }
    },
    "edges": {
      "x-1": "link"
    },
    "steps": [
      {
        "title": "Her router yalnızca komşularını bilir",
        "text": [
          "Dört router bir hat üzerinde duruyor. R1, Ağ X'e bağlı; diğerleri onu hiç duymadı.",
          "<b>Distance vector</b> routing'de (klasik örneği RIP) her router komşularına düzenli olarak şunu söyler: \"X'e N hop'ta ulaşırım\"."
        ],
        "metrics": [
          {
            "label": "Güncelleme sıklığı",
            "value": "30 sn (RIP)"
          }
        ]
      },
      {
        "title": "Haber tur başına bir hop yayılır",
        "text": [
          "R1, R2'ye \"X 1'de\" der. R2 kendisi için bir hop ekler: \"X 2'de, R1 üzerinden\" ve bunu R3'e söyler, o da R4'e.",
          "Hiçbir router tüm ağı görmez. Her biri <b>komşusunun mesafesine</b> güvenir ve 1 ekler."
        ],
        "subs": {
          "r2": "X: 2, R1 üzerinden",
          "r3": "X: 3, R2 üzerinden",
          "r4": "X: 4, R3 üzerinden"
        },
        "flows": [
          "X 1'de",
          "X 2'de",
          "X 3'te"
        ]
      },
      {
        "title": "X'e giden link kopar",
        "text": [
          "R1 ile X arasındaki kablo kesilir. R1, X'i ulaşılamaz olarak işaretler.",
          "Ama R1 bunu söyleyemeden R2'nin düzenli güncellemesi gelir: \"X 2'de\". R1 bu route'un kendisinden geçtiğini bilmez, bu yüzden inanır: X 3'te, R2 üzerinden. Bir <b>routing döngüsü</b> doğdu."
        ],
        "subs": {
          "r1": "X: 3, R2 üz. (yanlış)"
        },
        "flows": [
          "X 2'de"
        ],
        "callout": "X gitti… a, R2'de 2'de var!"
      },
      {
        "title": "Kötü haber yukarı seker: 3, 4, 5…",
        "text": [
          "R1, R2'ye \"X 3'te\" der. R2'nin route'u R1 üzerindendi, bu yüzden günceller: X 4'te. R1 4'ü duyar ve 5'e çıkar, ve böyle devam eder.",
          "X'e giden paketler bu sırada R1 ile R2 arasında ping-pong oynar. Buna <b>count to infinity</b> denir."
        ],
        "subs": {
          "r1": "X: 5, R2 üzerinden",
          "r2": "X: 6, R1 üzerinden",
          "r3": "X: 7, R2 üzerinden",
          "r4": "X: 8, R3 üzerinden"
        },
        "metrics": [
          {
            "label": "Hop sayısı",
            "value": "3 → 4 → 5 …"
          }
        ],
        "flows": [
          "X 3'te",
          "X 4'te",
          "X 5'te"
        ]
      },
      {
        "title": "16 \"ulaşılamaz\" demektir",
        "text": [
          "RIP tırmanışı bir tavanla durdurur: 16 hop <b>sonsuz</b> sayılır. Sayı 16'ya varınca herkes sonunda route'u siler.",
          "30 saniyelik güncellemelerle oraya varmak dakikalar sürebilir. RIP'in yalnızca 16 hop'tan küçük ağlara uymasının nedeni de budur."
        ],
        "subs": {
          "r1": "X: 16 = ulaşılamaz",
          "r2": "X: 16 = ulaşılamaz",
          "r3": "X: 16 = ulaşılamaz",
          "r4": "X: 16 = ulaşılamaz"
        },
        "metrics": [
          {
            "label": "Sonsuz (RIP)",
            "value": "16"
          },
          {
            "label": "Uzlaşma süresi",
            "value": "dakikalar"
          }
        ],
        "flows": [
          "X 16'da",
          null,
          null
        ]
      },
      {
        "title": "Split horizon ping-pong'u durdurur",
        "text": [
          "Bu durum için çözüm: <b>split horizon</b>. R2, X'i R1'den öğrendi, bu yüzden X'i asla R1'e geri duyurmaz (ya da poison reverse ile \"X 16'da\" gönderir).",
          "Link kopunca R1 geriye hiçbir şey duymaz, X'i ulaşılamaz tutar ve kötü haber tek geçişte yayılır."
        ],
        "takeaway": "Distance vector basittir ama kötü haberi geç duyar; split horizon ve 16 tavanı döngüleri kısa tutar.",
        "subs": {
          "r1": "X: ulaşılamaz",
          "r2": "X: ulaşılamaz",
          "r3": "X: ulaşılamaz",
          "r4": "X: ulaşılamaz"
        },
        "flows": [
          "X ulaşılamaz",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Distance vector routing'de bir router komşularına ne gönderir?",
        "options": [
          "Ağdaki her link'in haritasını",
          "Hedeflerinin listesini ve her birine kaç hop'ta ulaştığını",
          "Yalnızca değişen route'ları, her router'a flood ederek",
          "Teslim edemediği paketleri"
        ],
        "why": "Her router her hedefe olan kendi mesafesini (\"vector\"ünü) yalnızca doğrudan komşularıyla paylaşır."
      },
      {
        "q": "R2, X'e giden route'unu R1'den öğrendi. Split horizon altında R2, R1'e X hakkında ne söyler?",
        "options": [
          "X'e olan tam mesafesini",
          "Hiçbir şey (ya da poison reverse ile \"X 16'da\")",
          "R1'in kendi mesafesi artı bir",
          "X'in taşındığını"
        ],
        "why": "Bir route'u öğrendiğin router'a geri duyurmak, ikisinin bayat haberi sektirmesine yol açar; split horizon bunu engeller."
      }
    ]
  },
  "link-state": {
    "title": "Link state: herkes haritayı alır",
    "summary": "Beş router kendi link'lerinin maliyetlerini herkes aynı haritaya sahip olana kadar flood eder, sonra her biri Dijkstra çalıştırır; bir link kopunca yeniden flood eder ve anında yeniden hesaplar.",
    "nodes": {
      "a": {
        "label": "Router A",
        "sub": "bilir: B 2, C 5"
      },
      "b": {
        "label": "Router B",
        "sub": "bilir: A, C, D"
      },
      "c": {
        "label": "Router C",
        "sub": "bilir: A, B, E"
      },
      "d": {
        "label": "Router D",
        "sub": "bilir: B, E"
      },
      "e": {
        "label": "Router E",
        "sub": "bilir: C, D"
      }
    },
    "edges": {
      "ab": "2",
      "ac": "5",
      "bc": "1",
      "bd": "3",
      "de": "2",
      "ce": "6"
    },
    "steps": [
      {
        "title": "Her router kendi link'lerini bilir",
        "text": [
          "Bir şirket ağında beş router. Her link'in admin'in belirlediği bir <b>maliyeti</b> vardır: düşük olan daha hızlı ya da daha ucuz demektir.",
          "Başta her router yalnızca kendi link'lerini bilir. Router A şunu bilir: B maliyet 2'de, C maliyet 5'te."
        ],
        "metrics": [
          {
            "label": "Router",
            "value": "5"
          },
          {
            "label": "Link",
            "value": "6"
          }
        ]
      },
      {
        "title": "Link'lerini herkese flood et",
        "text": [
          "Her router link'lerini bir <b>link-state advertisement</b>'a (LSA) koyar ve komşularına gönderir; onlar da değiştirmeden kendi komşularına aktarır.",
          "A'nın \"A–B 2, A–C 5\" LSA'sı milisaniyeler içinde her router'a ulaşır."
        ],
        "flows": [
          "A'nın LSA'sı",
          null,
          null,
          null
        ]
      },
      {
        "title": "Herkeste aynı harita var",
        "text": [
          "Her router'ın LSA'sı yayılınca beşinde de aynı <b>link-state database</b> olur: 5 router, 6 link, her maliyet.",
          "Distance vector'ün aksine kimse bir komşunun görüşüne dayanmaz; her biri tüm resmi görür."
        ],
        "takeaway": "Link state: link'lerin hakkındaki gerçekleri paylaş, hesabı herkes kendi yapsın.",
        "subs": {
          "a": "harita: 5 router, 6 link",
          "b": "harita: 5 router, 6 link",
          "c": "harita: 5 router, 6 link",
          "d": "harita: 5 router, 6 link",
          "e": "harita: 5 router, 6 link"
        }
      },
      {
        "title": "Her biri haritada Dijkstra çalıştırır",
        "text": [
          "Router A <b>Dijkstra algoritması</b>nı çalıştırır: en ucuz yolları kendisinden dışarı doğru büyüt. E'ye ulaşmak için: A–B–D–E maliyeti 2 + 3 + 2 = 7, A–B–C–E'den (9) ya da A–C–E'den (11) ucuz.",
          "A, E'ye giden paketleri B'ye gönderir. Her router kendi ağacını aynı şekilde hesaplar."
        ],
        "subs": {
          "a": "E'ye: B üz. · maliyet 7"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "maliyet 7"
          }
        ],
        "flows": [
          "E'ye",
          null,
          null
        ]
      },
      {
        "title": "Bir link kopar: yeniden flood et",
        "text": [
          "B–D link'i çöker. B ve D bunu bir saniye içinde fark eder ve o link olmadan yeni LSA'lar flood eder.",
          "Her router haritasını günceller ve Dijkstra'yı yeniden çalıştırır. Yavaş bir gidip gelme yoktur: gerçekler gelir ve hesap yeniden yapılır. Bu hızlı toparlanmaya <b>convergence</b> denir."
        ],
        "subs": {
          "a": "harita: 5 router, 5 link",
          "b": "harita: 5 router, 5 link",
          "c": "harita: 5 router, 5 link",
          "d": "harita: 5 router, 5 link",
          "e": "harita: 5 router, 5 link"
        },
        "flows": [
          "B–D çöktü",
          null,
          "B–D çöktü",
          null
        ]
      },
      {
        "title": "Anında yeni bir en iyi yol",
        "text": [
          "A'nın E'ye yeni en kısa yolu A–B–C–E: 2 + 1 + 6 = 9. Yeni LSA'lar gelir gelmez trafik oraya kayar.",
          "Çoğu şirket ve ISP ağının içinde <b>OSPF</b> böyle çalışır."
        ],
        "takeaway": "Link gerçeklerini flood et, en kısa yolları yerelde hesapla, değişince yeniden flood et: haritalar uyuşunca hızlı ve döngüsüz.",
        "subs": {
          "a": "E'ye: B üz. · maliyet 9"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "maliyet 9"
          },
          {
            "label": "Toparlanma",
            "value": "tipik < 1 sn"
          }
        ],
        "flows": [
          "E'ye",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir link-state router'ı duyurularında ne gönderir?",
        "options": [
          "Her hedefe olan mesafesini",
          "Kendi link'lerinin her birinin maliyetini, her router'a flood ederek",
          "Tüm routing tablosunu, yalnızca komşulara",
          "Yalnızca hesapladığı en kısa yolu"
        ],
        "why": "Her router yalnızca kendi link'lerini tanımlar; flood bunu herkese ulaştırır ve her biri tam haritayı kurup Dijkstra'yı kendisi çalıştırır."
      },
      {
        "q": "Link'ler: A–B 1, B–E 8, A–C 4, C–E 3. A'nın E'ye en ucuz yolu hangisi?",
        "options": [
          "A–B–E, maliyet 9",
          "A–C–E, maliyet 7",
          "A–B–C–E",
          "Maliyetleri aynı"
        ],
        "why": "A–C–E = 4 + 3 = 7, A–B–E = 1 + 8 = 9'u yener. Dijkstra ilk hop'u değil, toplam yol maliyetini karşılaştırır."
      }
    ]
  },
  "bgp": {
    "title": "BGP: ağlar birbirine nasıl ulaşır",
    "summary": "Bir banka /24'ünü BGP ile duyurur, Ana'nın ISP'si bir transit ağ üzerinden bir yol seçer, Mallory daha spesifik bir /25 ile trafiği kendine çeker ve RPKI, ISP'nin bunu reddetmesini sağlar.",
    "nodes": {
      "isp": {
        "label": "Ana'nın ISP'si",
        "sub": "AS64500"
      },
      "tr": {
        "label": "Transit",
        "sub": "AS64503"
      },
      "cl": {
        "label": "Cloud",
        "sub": "AS64501"
      },
      "bank": {
        "label": "Banka",
        "sub": "AS64502 · 198.51.100.0/24"
      },
      "mal": {
        "label": "Mallory",
        "sub": "AS64511",
        "tag": "saldırgan"
      },
      "roa": {
        "label": "RPKI kaydı (ROA)",
        "sub": "198.51.100.0/24 · maks /24 · AS64502"
      }
    },
    "edges": {
      "b-t": "duyuru",
      "m-c": "duyuru"
    },
    "steps": [
      {
        "title": "İnternet bir ağlar ağıdır",
        "text": [
          "Her ISP, cloud ve büyük şirket kendi ağını işletir: AS64500 gibi bir numarası olan bir <b>autonomous system</b> (AS). İçeride istedikleri gibi route ederler.",
          "Aralarında tek bir protokol konuşurlar: BGP. Burada: Ana'nın ISP'si, bir transit sağlayıcı, bir cloud ve bir banka."
        ],
        "metrics": [
          {
            "label": "İnternetteki AS",
            "value": "~75.000"
          }
        ]
      },
      {
        "title": "Banka bloğunu duyurur",
        "text": [
          "Banka komşusuna şunu söyler: \"198.51.100.0/24'e benden ulaşılır\", <b>AS path</b> <code>64502</code> ile.",
          "Transit kendi numarasını öne ekler ve aktarır: <code>64503 64502</code>. Cloud da kendininkini ekler ve ISP'ye söyler."
        ],
        "subs": {
          "isp": "AS64500 · bankaya 2 yol"
        },
        "flows": [
          "path 64502",
          "64503 64502",
          null,
          "64501 64503 64502"
        ]
      },
      {
        "title": "ISP bir yol seçer",
        "text": [
          "ISP'nin aynı blok için iki route'u var. BGP önce <b>politika</b> uygular (örneğin para kazandıran ya da daha az maliyetli yolları tercih et), sonra daha kısa AS path'i.",
          "Burada politika nötr, bu yüzden Transit üzerinden 2 AS'lik yol kazanır. Ana'nın bankaya giden trafiği o yoldan akar."
        ],
        "takeaway": "BGP yolları önce politikaya, sonra AS path uzunluğuna göre seçer; hıza göre değil.",
        "subs": {
          "isp": "AS64500 · 64503 64502 üz."
        },
        "flows": [
          "Ana → banka",
          null
        ]
      },
      {
        "title": "Mallory daha spesifik bir blok duyurur",
        "text": [
          "Mallory'nin ağı AS64511, origin AS64511 ile <code>198.51.100.0/25</code>'i duyurur: bankanın /24'ünün yarısı. Birçok ağ /24'ten uzun route'ları düşürür, ama cloud kendi müşterisini filtrelemez.",
          "Bu bir <b>hijack</b>'tir. Kafası karışmış bir ağın hatalı bir duyurusu (route leak) da aynı zararı verir."
        ],
        "subs": {
          "isp": "AS64500 · /24 ve /25 var"
        },
        "flows": [
          "/25 path 64511",
          null
        ]
      },
      {
        "title": "Daha spesifik route kazanır",
        "text": [
          "Ana bankayı <code>198.51.100.10</code>'da ziyaret eder. ISP'sinin router'ları <b>longest-prefix match</b> kullanır: AS path ne olursa olsun /25, /24'ü yener.",
          "Paketleri Mallory'ye gider; o da onları düşürebilir, okuyabilir ya da siteyi taklit edebilir."
        ],
        "metrics": [
          {
            "label": "Bankaya trafik",
            "value": "hijack edildi"
          }
        ],
        "flows": [
          "Ana → banka?",
          null
        ]
      },
      {
        "title": "RPKI: kimin duyurabileceğine imzalı kanıt",
        "text": [
          "Çözüm: banka RPKI'da imzalı bir <b>ROA</b> yayımlar: \"198.51.100.0/24, maksimum uzunluk /24, origin AS64502\".",
          "ISP her route'u buna göre kontrol eder. Mallory'nin /25'inin origin'i yanlış ve fazla uzun: invalid, reddedildi. Ana'nın trafiği Transit üzerinden geri döner."
        ],
        "takeaway": "BGP duyurulara inanır; RPKI, ağların bir prefix'i kimin başlatabileceğini kontrol etmesini sağlar.",
        "subs": {
          "isp": "AS64500 · /25 reddedildi (RPKI)"
        },
        "metrics": [
          {
            "label": "Mallory'nin /25'i",
            "value": "reddedildi"
          }
        ],
        "flows": [
          "/25 invalid",
          "Ana → banka",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir ISP aynı prefix için iki route alır: AS path \"64510 64502\" ve \"64509 64507 64502\". Özel bir politika yoksa BGP hangisini seçer?",
        "options": [
          "Yedeklilik için daha çok AS'li olanı",
          "Daha kısa AS path'i: 64510 64502",
          "BGP'nin ölçtüğü daha düşük gecikmeli olanı",
          "İkisini de, trafiği 50/50 bölerek"
        ],
        "why": "Politikadan (local preference) sonra BGP en kısa AS path'i tercih eder. Gecikme ölçmez."
      },
      {
        "q": "Bir hijacker'ın /25'i, AS path'i daha uzun olsa bile trafiği meşru bir /24'ten neden çeker?",
        "options": [
          "Router'lar longest-prefix match ile iletir, bu yüzden daha spesifik /25 kazanır",
          "BGP her zaman en yeni duyuruya güvenir",
          "/25 görününce /24'ün süresi dolar",
          "Daha uzun AS path'ler tercih edilir"
        ],
        "why": "Yol seçimi aynı prefix için route'ları karşılaştırır. Bir /25 farklı, daha spesifik bir prefix'tir ve forwarding her zaman en uzun eşleşmeyi alır."
      }
    ]
  }
});
