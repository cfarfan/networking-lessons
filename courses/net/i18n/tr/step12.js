// Türkçe: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC ve REST, ve ağın kattıkları",
    "summary": "Bir checkout servisi payments servisi üzerinden bir kartı çeker; kayıp bir cevap ve kör bir retry müşteriyi iki kez ücretlendirir, ta ki bir idempotency key retry'ları güvenli yapana kadar.",
    "nodes": {
      "style": {
        "label": "RPC: payments.Charge(881, 40)",
        "sub": "REST: POST /charges {order: 881}"
      },
      "checkout": {
        "label": "Checkout servisi",
        "sub": "sipariş 881 · $40"
      },
      "pay": {
        "label": "Payments servisi",
        "sub": "kartları çeker"
      },
      "db": {
        "label": "Ödeme tablosu",
        "sub": "boş"
      }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "sonuç",
      "p-d": "insert"
    },
    "steps": [
      {
        "title": "Yerel görünen bir çağrı",
        "text": [
          "Checkout'un sipariş 881 için $40 çekmesi gerekiyor. <b>RPC</b> (remote procedure call) ile kod, fonksiyon aynı programda yaşıyormuş gibi <code>payments.Charge(881, 40)</code> der.",
          "REST aynı şeyi bir resource olarak söyler: <code>POST /charges</code>. Her iki durumda da istek bir ağı geçer."
        ],
        "metrics": [
          {
            "label": "Yerel çağrı",
            "value": "~50 ns"
          },
          {
            "label": "Ağ çağrısı",
            "value": "~2 ms"
          }
        ],
        "flows": [
          "Charge",
          "ok"
        ]
      },
      {
        "title": "Cevap kaybolur",
        "text": [
          "Bu sefer payments kartı çeker ve kaydeder, ama cevap dönüş yolunda kaybolur. 2 sn'lik <b>timeout</b>'undan sonra checkout beklemekten vazgeçer.",
          "İstek mi kayboldu, payments mı yavaş, yoksa cevap mı yok oldu? Checkout tarafından üçü tamamen aynı görünür."
        ],
        "subs": {
          "db": "sipariş 881: $40"
        },
        "metrics": [
          {
            "label": "Timeout",
            "value": "2 sn"
          }
        ],
        "flows": [
          "Charge",
          "$40",
          "ok (kayıp)"
        ],
        "callout": "2 sn sonra timeout: çekildi mi, çekilmedi mi?"
      },
      {
        "title": "Kör bir retry iki kez çeker",
        "text": [
          "Checkout aynı çağrıyı yeniden dener. Payments'ın bunun bir tekrar olduğunu bilmesinin yolu yok, bu yüzden kartı yeniden çeker.",
          "Yerel bir fonksiyon bir kez çalışır; uzaktaki biri <b>sıfır, bir ya da iki kez</b> çalışabilir. Müşteri artık $80 ödüyor."
        ],
        "subs": {
          "db": "sipariş 881: $40, $40"
        },
        "metrics": [
          {
            "label": "Çekilen",
            "value": "$80"
          }
        ],
        "flows": [
          "retry",
          "yine $40",
          "ok"
        ]
      },
      {
        "title": "Bir idempotency key retry'ı güvenli yapar",
        "text": [
          "Şimdi checkout sipariş başına bir kez benzersiz bir <b>idempotency key</b>, 7f3c, üretir ve her denemede gönderir.",
          "Payments anahtarı sonuçla birlikte kaydeder. Retry yine 7f3c ile gelince kayıtlı sonucu döndürür ve hiçbir şey çekmez."
        ],
        "subs": {
          "db": "7f3c → sipariş 881: $40"
        },
        "labels": {
          "c-p": "Charge + key"
        },
        "metrics": [
          {
            "label": "Çekilen",
            "value": "$40"
          }
        ],
        "flows": [
          "retry · key 7f3c",
          "7f3c görüldü mü?",
          "aynı sonuç"
        ]
      },
      {
        "title": "Backoff ile, bir bütçe dahilinde retry",
        "text": [
          "Retry'lar her seferinde daha uzun beklemeli, biraz rastgelelikle yaklaşık 100 ms, 200 ms, sonra 400 ms, ve 3 retry'dan sonra durmalı. Buna <b>backoff</b> denir.",
          "Zorlanan bir servise onu dövmek yerine toparlanması için alan tanır."
        ],
        "takeaway": "Uzak bir çağrı timeout olabilir, yarıda kalabilir ya da iki kez çalışabilir: timeout'lar koy, backoff ile retry yap ve retry'ları idempotent yap.",
        "metrics": [
          {
            "label": "Backoff",
            "value": "100 → 200 → 400 ms"
          },
          {
            "label": "Maks. retry",
            "value": "3"
          }
        ],
        "flows": [
          "deneme 1",
          "deneme 2 (+100 ms)",
          "ok"
        ]
      }
    ],
    "quiz": [
      {
        "q": "\"Kargo etiketi gönder\" çağrısı timeout oluyor. Çağıran aslında ne biliyor?",
        "options": [
          "Etiket gönderilmedi",
          "Etiket gönderildi",
          "Kesin hiçbir şey: çalışmış da olabilir, çalışmamış da",
          "Ağ çökük"
        ],
        "why": "Bir timeout yalnızca zamanında cevap gelmediğini söyler. İstek kaybolmuş, hâlâ çalışıyor ya da tamamlanmış ve cevabı kaybolmuş olabilir."
      },
      {
        "q": "Hangi istek idempotency key olmadan körü körüne retry edilebilir?",
        "options": [
          "POST /charges ($40 çek)",
          "GET /orders/881",
          "POST /emails (makbuz gönder)",
          "POST /transfers (Ben'e $100)"
        ],
        "why": "Bir siparişi okumak hiçbir şeyi değiştirmez, bu yüzden iki kez çalıştırmak zararsızdır. Ödemeler, e-postalar ve transferler her çalışmada etkilerini tekrarlar."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Bir sipariş servisi inventory'yi, o da pricing'i çağırır: tek bir .proto sözleşmesi, üretilmiş kod, HTTP/2 üzerinden kompakt binary mesajlar ve çağrıyla birlikte giden 300 ms'lik bir deadline.",
    "nodes": {
      "proto": {
        "label": "inventory.proto",
        "sub": "service Inventory { rpc Reserve }",
        "tag": "sözleşme"
      },
      "order": {
        "label": "Sipariş servisi",
        "sub": "Go ile yazılmış"
      },
      "inv": {
        "label": "Inventory",
        "sub": "Java ile yazılmış"
      },
      "price": {
        "label": "Pricing",
        "sub": "Python ile yazılmış"
      },
      "shapes": {
        "label": "unary · server stream",
        "sub": "client stream · bidi stream"
      },
      "browser": {
        "label": "Ana'nın tarayıcısı",
        "sub": "shop.example"
      },
      "proxy": {
        "label": "gRPC-Web proxy",
        "sub": "tarayıcılar için çevirir"
      }
    },
    "edges": {
      "pr-o": "client stub",
      "pr-i": "sunucu kodu",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Sözleşmeden başla",
        "text": [
          "Ekipler tek bir <b>.proto dosyası</b> yazar: Inventory servisi, onun <code>Reserve</code> metodu ve isteğinin ve cevabının tam alanları.",
          "Bir derleyici, <code>protoc</code>, Go'da bir client stub ve Java'da bir sunucu iskeleti üretir. Ağ kodunu kimse elle yazmaz."
        ],
        "metrics": [
          {
            "label": "Diller",
            "value": "Go, Java, Python"
          }
        ],
        "flows": [
          "üret",
          "üret"
        ]
      },
      {
        "title": "Unary bir çağrı: HTTP/2 üzerinden binary",
        "text": [
          "Sipariş servisi <code>Reserve(sku \"A-42\", qty 2)</code>'yi çağırır. İstek <b>Protobuf</b> olarak kodlanır: 8 byte; aynı JSON 22 byte olurdu.",
          "Uzun ömürlü bir HTTP/2 bağlantısında tek bir stream olarak gider, böylece yüzlerce çağrı o bağlantıyı aynı anda paylaşır."
        ],
        "metrics": [
          {
            "label": "Protobuf",
            "value": "8 byte"
          },
          {
            "label": "JSON",
            "value": "22 byte"
          }
        ],
        "flows": [
          "Reserve",
          "cevap"
        ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 byte)"
      },
      {
        "title": "Dört çağrı şekli",
        "text": [
          "Her çağrı bir istek, bir cevap değildir. Pricing, bir <b>server stream</b> olan <code>WatchPrice</code>'ı sunar: tek bir istek, sonra her fiyat değişikliğinde yeni bir mesaj.",
          "gRPC'de client stream'ler (yukarı birçok mesaj, tek cevap) ve çift yönlü stream'ler de var, hepsi aynı HTTP/2 bağlantısında."
        ],
        "labels": {
          "i-p": "WatchPrice"
        },
        "flows": [
          "WatchPrice",
          "$19,90",
          "$18,50"
        ]
      },
      {
        "title": "Deadline çağrıyla birlikte gider",
        "text": [
          "Sipariş servisi tüm zincire 300 ms'lik bir <b>deadline</b> verir. Inventory 120 ms harcar, sonra pricing'i yalnızca kalan 180 ms ile çağırır.",
          "Pricing bugün yavaş. 300 ms'de her hop DEADLINE_EXCEEDED alır ve kimsenin beklemediği bir cevap üzerinde çalışmayı bırakır."
        ],
        "subs": {
          "price": "yavaş: 250 ms"
        },
        "labels": {
          "i-p": "GetPrice"
        },
        "metrics": [
          {
            "label": "Deadline",
            "value": "300 ms"
          },
          {
            "label": "Pricing'e kalan",
            "value": "180 ms"
          }
        ],
        "flows": [
          "300 ms",
          "180 ms kaldı",
          "DEADLINE_EXCEEDED",
          "DEADLINE_EXCEEDED"
        ]
      },
      {
        "title": "Tarayıcılar bir çevirmen ister",
        "text": [
          "Tarayıcı kodu HTTP/2 frame'lerini ve trailer'ları gRPC'nin istediği gibi kontrol edemez. Bu yüzden Ana'nın tarayıcısı bir proxy ile <b>gRPC-Web</b> konuşur, proxy de bunu gerçek gRPC'ye çevirir.",
          "gRPC-Web'de client ya da çift yönlü stream yok; çift yönlü bir tarayıcı kanalı için olağan seçim hâlâ WebSocket'lerdir."
        ],
        "takeaway": "gRPC: bir .proto sözleşmesi, üretilmiş kod, HTTP/2 üzerinde binary mesajlar, yayılan deadline'lar.",
        "flows": [
          "gRPC-Web",
          "gRPC",
          "cevap"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir gateway servis A'yı 500 ms'lik bir deadline ile çağırıyor. A 350 ms çalışıyor, sonra B'yi çağırıyor. Deadline aşılmadan B ne kadar sürebilir?",
        "options": [
          "500 ms",
          "Yaklaşık 150 ms",
          "350 ms",
          "Sınırsız: B'nin kendi deadline'ı var"
        ],
        "why": "Deadline, tüm zincirin paylaştığı bir zaman noktasıdır. B çağrıldığında yalnızca kalan 150 ms vardır."
      },
      {
        "q": "Bir web sayfası neden bir gRPC sunucusunu doğrudan çağırmak yerine bir proxy üzerinden gRPC-Web kullanır?",
        "options": [
          "Tarayıcılar binary veri gönderemez",
          "Tarayıcı API'leri gRPC'nin ihtiyaç duyduğu düşük seviye HTTP/2 kontrolünü (frame'ler, trailer'lar) vermez",
          "gRPC yalnızca UDP üzerinden çalışır",
          "Protobuf JavaScript'te parse edilemez"
        ],
        "why": "fetch ve XHR, HTTP/2 framing'ini ve trailer'ları gizler. Proxy, tarayıcı dostu bir formatı native gRPC'ye köprüler."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Evrilen şemalar: Protobuf ve Thrift",
    "summary": "Bir rolling deploy sırasında iki servisin v1 ve v2'si sipariş mesajları alışverişi yapar; numaralı alanlar eski ve yeni kodun birbirini okumasını sağlar, ta ki biri bir numarayı yeniden kullanana kadar.",
    "nodes": {
      "schema": {
        "label": "order.proto",
        "sub": "id = 1 · qty = 2",
        "tag": "şema"
      },
      "cart": {
        "label": "Sepet servisi",
        "sub": "v1"
      },
      "ship": {
        "label": "Kargo",
        "sub": "v1"
      },
      "cartOld": {
        "label": "Sepet servisi",
        "sub": "v1, eski instance"
      },
      "shipNew": {
        "label": "Kargo",
        "sub": "v2, yeni deploy edildi"
      },
      "thrift": {
        "label": "Thrift: 1: string id",
        "sub": "encoding ve transport'u ayrı seç"
      }
    },
    "edges": {
      "c-s": "Order mesajı",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "Kabloda isimler değil numaralar gider",
        "text": [
          "Sepet, Kargo'ya bir sipariş gönderir. Bir <b>IDL</b> (interface definition language) ile yazılmış şeması her alana bir numara verir: id = 1, qty = 2.",
          "Kabloya her değerle birlikte isimler değil bu numaralar gider. Bir şemanın güvenle değişmesini sağlayan işte bu küçük ayrıntıdır."
        ],
        "flows": [
          "1:\"881\" 2:3"
        ],
        "callout": "alan 1 = id \"881\", alan 2 = qty 3"
      },
      {
        "title": "Yeni yazan, eski okuyan: bilmediğini atla",
        "text": [
          "Rolling deploy önce Sepet'e ulaşır. v2 <code>gift_note = 3</code>'ü ekler ve gönderir.",
          "Kargo hâlâ v1 ve alan 3'ü hiç duymadı. Her alan kendi tipini ve uzunluğunu taşır, bu yüzden v1 onu sadece atlar: hata değil, bir <b>unknown field</b>."
        ],
        "subs": {
          "schema": "id = 1 · qty = 2 · gift_note = 3",
          "cart": "v2"
        },
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "çalışır"
          }
        ],
        "flows": [
          "1 · 2 · 3:\"Happy b-day\""
        ],
        "callout": "alan 3? bilinmiyor: 13 byte'ını atla"
      },
      {
        "title": "Eski yazan, yeni okuyan: varsayılanı kullan",
        "text": [
          "Bu arada henüz güncellenmemiş bir Sepet instance'ı yeni Kargo v2'ye bir v1 siparişi gönderir.",
          "Alan 3 eksik, bu yüzden v2 <b>varsayılanı</b>, boş bir hediye notunu okur. İki yön de çalışır, böylece iki sürüm tüm deploy boyunca yan yana çalışabilir."
        ],
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "çalışır"
          },
          {
            "label": "v1 → v2",
            "value": "çalışır"
          }
        ],
        "flows": [
          "1 · 2"
        ],
        "callout": "gift_note eksik → \"\""
      },
      {
        "title": "Bir numarayı asla yeniden kullanma",
        "text": [
          "Sonra biri qty'yi siler ve onun numarası 2'yi yeni bir metin alanına, coupon'a verir. Eski Kargo hâlâ alan 2'nin qty olduğunu sanıyor.",
          "Şimdi bir sayının olması gereken yere \"SAVE10\" gelir: parse başarısız olur ya da veri sessizce yanlış olur. Çözüm <code>reserved 2;</code> ve taze bir numara: <b>coupon = 4</b>."
        ],
        "subs": {
          "schema": "id = 1 · coupon = 2 (yeniden!)"
        },
        "metrics": [
          {
            "label": "Yeniden kull. numara",
            "value": "bozuk"
          }
        ],
        "flows": [
          "2:\"SAVE10\""
        ],
        "callout": "alan 2 qty olmalı: yanlış tip"
      },
      {
        "title": "Thrift: aynı kurallar, daha çok ayar",
        "text": [
          "Apache Thrift aynı fikri kullanır: <code>1: string id</code>, <code>2: i32 qty</code>. Alanları özgürce ekle, asla yeniden numaralandırma ya da yeniden kullanma.",
          "Fark şu: Thrift <b>encoding</b>'i (binary, compact, JSON) ve transport'u ayrı ayrı seçmene izin verir. Protobuf'un tek bir binary formatı vardır, genelde gRPC tarafından taşınır."
        ],
        "takeaway": "Numaralı alanlar eski ve yeni kodun konuşmasını sağlar: alan ekle, asla yeniden kullanma ya da numaralandırma.",
        "subs": {
          "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4"
        },
        "labels": {
          "c-s": "Thrift compact"
        },
        "flows": [
          "compact"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Alan 5 \"discount\" artık gerekmiyor. Şemada güvenli değişiklik nedir?",
        "options": [
          "Onu sil ve 5 numarasını sonraki yeni alana ver",
          "Onu sil ve 5'i reserved olarak işaretle",
          "Boşluğu kapatmak için sonraki alanları yeniden numaralandır",
          "Adını değiştir ve 5 numarasını yeni bir anlam için kullanmaya devam et"
        ],
        "why": "Hâlâ hizmette olan eski kod alan 5'i gönderebilir ya da bekleyebilir. Onu reserved yapmak, kimsenin numaraya yeni bir anlam vermesini engeller."
      },
      {
        "q": "Bir v1 servisi, v2'de eklenen alan 9'u içeren bir mesaj alıyor. Ne olur?",
        "options": [
          "Parse bir hatayla başarısız olur",
          "v1 alan 9'u atlar ve gerisini okur",
          "v1 alan 9'u bildiği son alan olarak okur",
          "Göndericiden v1 formatında yeniden göndermesi istenir"
        ],
        "why": "Her alan numarasını ve wire type'ını taşır, bu yüzden bir okuyucu bilinmeyen bir alanın ne kadar uzun olduğunu bilir ve onu atlar."
      }
    ]
  }
});
