// Türkçe: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "VPN tünelleri: paketin içinde paket",
    "summary": "Ana ofis wiki'sine bir kafeden ulaşır: laptop'u her paketi şifreleyip ofis VPN sunucusuna giden bir UDP paketinin içine sarar, sunucu da içeride onu açar.",
    "nodes": {
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "tünel IP'si 10.0.200.5"
      },
      "cafe": {
        "label": "Kafe Wi-Fi",
        "sub": "ve internet"
      },
      "vpn": {
        "label": "VPN sunucusu",
        "sub": "203.0.113.30"
      },
      "wiki": {
        "label": "Ofis wiki'si",
        "sub": "10.0.3.20"
      },
      "video": {
        "label": "video.example",
        "sub": "public site"
      }
    },
    "edges": {
      "a-c": "hedef 10.0.3.20",
      "v-w": "iç paket"
    },
    "groups": {
      "office": "Ofis ağı 10.0.0.0/16"
    },
    "steps": [
      {
        "title": "Public bir kafeden private bir adres",
        "text": [
          "Ana bir kafeden çalışıyor ve 10.0.3.20'deki ofis wiki'sine ihtiyacı var. Bu bir <b>private adres</b>: yalnızca ofis ağının içinde bir anlam taşır.",
          "Olduğu gibi gönderilirse paket hiçbir yere gitmez: internetteki hiçbir router 10.x adresleri için trafik taşımaz."
        ],
        "flows": [
          "→ 10.0.3.20"
        ],
        "callout": "kafe: 10.0.0.0/16'ya route yok, düştü"
      },
      {
        "title": "Sar: şifrele, sonra bir UDP paketine koy",
        "text": [
          "Laptop'un VPN'i, burada WireGuard, tüm paketi alır, şifreler ve VPN sunucusuna, 203.0.113.30 port 51820'ye giden yeni bir UDP paketinin payload'ı olarak koyar.",
          "Bu bir <b>tünel</b>dir: paketin içinde paket. Sarmalama IPv4 üzerinden paket başına 60 byte tutar."
        ],
        "labels": {
          "a-c": "UDP 51820"
        },
        "metrics": [
          {
            "label": "Ek yük",
            "value": "+60 byte"
          }
        ],
        "flows": [
          "sarılı",
          "sarılı"
        ],
        "callout": "dış: → 203.0.113.30 UDP · iç: şifreli"
      },
      {
        "title": "Kafenin görebildikleri",
        "text": [
          "Kafe ağı yalnızca dış header'ı görür: Ana'dan tek bir sunucuya UDP. Wiki'nin adresini, sayfaları, hatta bunun bir wiki olduğunu bile görmez.",
          "Yine de <b>metadata</b>'yı görebilir: Ana'nın ne zaman, ne kadar gönderdiğini ve hangi VPN sunucusunu kullandığını."
        ],
        "flows": [
          "████",
          "████"
        ],
        "callout": "kafe görür: UDP → 203.0.113.30 · 1.480 byte · ████"
      },
      {
        "title": "İçeride aç, cevabı aynı yoldan geri gönder",
        "text": [
          "VPN sunucusu paketin Ana'nın anahtarından geldiğini kontrol eder, şifresini çözer ve iç paketi, 10.0.200.5 → 10.0.3.20, ofis ağına iletir.",
          "Wiki için Ana herhangi bir ofis makinesi gibi görünür. Cevabı çıkışta yeniden <b>encapsulate</b> edilir."
        ],
        "flows": [
          "GET /wiki",
          "sayfa",
          "sarılı",
          "sarılı"
        ]
      },
      {
        "title": "Her şey ofisten dolanır",
        "text": [
          "Full tunnel ile Ana'nın videosu bile kafe → ofis → video sitesi → ofis → kafe yolunu izler. Bu <b>hairpin</b>, iki yönde de ofise gidişi ekler.",
          "Split tunnel yalnızca 10.0.0.0/16'yı VPN'den gönderir, gerisini doğrudan bırakır. Daha hızlıdır, ama ofis artık o trafiği görmez ve filtrelemez."
        ],
        "takeaway": "Bir VPN her paketi şifreleyip tek bir sunucuya giden başka bir paketin içine sarar; dışarıdakiler yalnızca sargıyı görür.",
        "metrics": [
          {
            "label": "Doğrudan",
            "value": "20 ms"
          },
          {
            "label": "Ofis üzerinden",
            "value": "65 ms"
          }
        ],
        "flows": [
          "video",
          "video",
          "video"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ben bir otelden full-tunnel VPN kullanıyor. Otel ağı yine de neyi öğrenebilir?",
        "options": [
          "Ziyaret ettiği web sitelerini",
          "VPN sunucusunun adresini ve ne kadar veri gönderdiğini",
          "Şifrelerini",
          "Hiçbir şeyi"
        ],
        "why": "Teslim edilebilmesi için dış header okunabilir olmalı, bu yüzden VPN sunucusunun adresi, zamanlama ve boyutlar görünür; iç paketler şifrelidir."
      },
      {
        "q": "Ana'nın paketini ofis ağına neden laptop değil de VPN sunucusu koyar?",
        "options": [
          "Çünkü o, 10.x adreslerine ulaşılabilen ofis ağının içinde",
          "Çünkü UDP yalnızca bir hop gidebilir",
          "Çünkü kafe TCP'yi engelliyor",
          "Çünkü wiki yalnızca şifreli paketleri kabul ediyor"
        ],
        "why": "Private 10.x adreslerine yalnızca içeriden ulaşılabilir. Tünel paketi içerideki bir makineye taşır; o da paketi açar ve iletir."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnet'ler: mesh VPN'ler",
    "summary": "Ana'nın laptop'u, carrier-grade NAT arkasındaki ev NAS'ı ve 4G'deki telefonu tek bir private ağa katılır: bir koordinasyon sunucusu anahtarları dağıtır, cihazlar doğrudan ya da gerekirse bir relay üzerinden bağlanır.",
    "nodes": {
      "coord": {
        "label": "Koordinasyon sunucusu",
        "sub": "anahtarlar ve adresler"
      },
      "laptop": {
        "label": "Ana'nın laptop'u",
        "sub": "100.64.0.1 · kafe"
      },
      "nas": {
        "label": "Ev NAS'ı",
        "sub": "100.64.0.2 · CGNAT"
      },
      "phone": {
        "label": "Ana'nın telefonu",
        "sub": "100.64.0.3 · 4G'de"
      },
      "relay": {
        "label": "Relay",
        "sub": "paketleri okuyamaz"
      }
    },
    "edges": {
      "c-l": "anahtarlar",
      "c-n": "anahtarlar",
      "l-n": "doğrudan UDP",
      "p-r": "şifreli",
      "r-n": "şifreli"
    },
    "steps": [
      {
        "title": "Tek sunucu trafik değil anahtar dağıtır",
        "text": [
          "Ana aynı client'ı üç cihaza kurar. Her biri bir <b>koordinasyon sunucusuna</b> giriş yapar; sunucu ona 100.64.0.2 gibi private bir adres ve diğerlerinin public anahtarlarını verir.",
          "Tek yaptığı bu. Verinin kendisini asla taşımaz."
        ],
        "metrics": [
          {
            "label": "Cihaz",
            "value": "3"
          }
        ],
        "flows": [
          "anahtarlar",
          "anahtarlar",
          "anahtarlar"
        ]
      },
      {
        "title": "Dış adresini öğren",
        "text": [
          "NAS iki NAT katmanının arkasında: Ana'nın router'ı ve sağlayıcının <b>CGNAT</b>'ı. Dışarıdan kimse ona bağlantı açamaz.",
          "Bu yüzden her cihaz bir STUN sunucusuna \"beni hangi adres olarak görüyorsun?\" diye sorar ve bu endpoint'i koordinasyon sunucusuna bildirir; o da diğerleriyle paylaşır."
        ],
        "labels": {
          "c-l": "endpoint'ler",
          "c-n": "endpoint'ler"
        },
        "flows": [
          "endpoint'im",
          "NAS: 203.0.113.50:62001"
        ],
        "callout": "dışarıdan 203.0.113.50:62001 olarak görünüyor"
      },
      {
        "title": "Hole punching: ikisi aynı anda kapıyı çalar",
        "text": [
          "Laptop ve NAS aynı anda birbirinin endpoint'ine UDP paketleri gönderir. Her NAT giden bir paket görür ve bu yüzden eşleşen cevabı içeri alır.",
          "Bu <b>hole punching</b> doğrudan bir yol açar. Elle hiçbir port açılmadı."
        ],
        "metrics": [
          {
            "label": "Yol",
            "value": "doğrudan"
          },
          {
            "label": "Round trip",
            "value": "12 ms"
          }
        ],
        "flows": [
          "tık tık",
          "tık tık",
          "merhaba"
        ]
      },
      {
        "title": "İsimler çalışır ve yalnızca uçlar okuyabilir",
        "text": [
          "Ana <code>http://nas</code>'ı açar. Client isimleri tailnet içinde çözer, bu yüzden \"nas\" Ana nerede olursa olsun 100.64.0.2 demektir.",
          "Paketler WireGuard ile <b>uçtan uca</b>, laptop'tan NAS'a şifrelenir. Koordinasyon sunucusu onları hiç görmez, görse de okuyamazdı."
        ],
        "labels": {
          "l-n": "WireGuard"
        },
        "flows": [
          "GET /photos",
          "fotoğraflar"
        ],
        "callout": "anahtarları ve endpoint'leri görür, dosyalarını asla"
      },
      {
        "title": "Punching başarısız olunca: relay",
        "text": [
          "Telefonun 4G ağı her yeni hedefe farklı bir dış port verir, bu yüzden kapı çalmalar asla denk gelmez ve delik açılamaz.",
          "Client bir <b>relay</b>'e geri döner. Relay hâlâ şifreli olan paketleri iletir: daha yavaş, ama her zaman çalışır."
        ],
        "takeaway": "Bir tailnet: merkezi anahtarlar, NAT üzerinden doğrudan şifreli yollar, yalnızca gerektiğinde bir relay.",
        "metrics": [
          {
            "label": "Doğrudan",
            "value": "12 ms"
          },
          {
            "label": "Relay üzerinden",
            "value": "45 ms"
          }
        ],
        "flows": [
          "mühürlü",
          "mühürlü"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir tailnet'te Ben laptop'undan NAS'ına 2 GB'lık bir dosya kopyalıyor. Dosyanın verisi nereden geçer?",
        "options": [
          "Koordinasyon sunucusundan",
          "Doğrudan iki cihaz arasında, NAT traversal başarısız olursa bir relay üzerinden",
          "Sağlayıcının CGNAT'ından, şifresi çözülmüş olarak",
          "Bir STUN sunucusundan"
        ],
        "why": "Koordinasyon sunucusu yalnızca anahtar ve endpoint alışverişi yapar. Veri şifreli olarak peer'dan peer'a gider; gerekirse onu okuyamayan bir relay'e geri döner."
      },
      {
        "q": "Hole punching sırasında iki peer neden aynı anda paket gönderir?",
        "options": [
          "Bandwidth'i ikiye katlamak için",
          "Çünkü her NAT yalnızca önce dışarı giden trafiğe gelen cevapları içeri alır",
          "Saldırganların kafasını karıştırmak için",
          "Çünkü UDP bir three-way handshake ister"
        ],
        "why": "Bir NAT istenmemiş gelen paketleri düşürür. Önce dışarı göndermek, diğer tarafın paketini bir cevap gibi gösterir, böylece içeri alınır."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxy'ler",
    "summary": "200 kişilik bir ofis web trafiğini tek bir proxy'den geçirir; proxy cache'ler, filtreler, HTTPS'i CONNECT ile tünelden geçirir ve HTTPS'i ancak her laptop ofisin kendi CA'sına güveniyorsa okuyabilir.",
    "nodes": {
      "staff": {
        "label": "Ofis çalışanları",
        "sub": "200 kişi"
      },
      "proxy": {
        "label": "Forward proxy",
        "sub": "çalışanlar adına davranır"
      },
      "news": {
        "label": "news.example",
        "sub": "düz HTTP"
      },
      "shop": {
        "label": "shop.example",
        "sub": "HTTPS"
      },
      "games": {
        "label": "games.example",
        "sub": "politikayla engelli"
      },
      "ca": {
        "label": "Ofis CA'sı",
        "sub": "tüm laptop'larda kurulu"
      },
      "git": {
        "label": "git.example",
        "sub": "port 22'de SSH"
      }
    },
    "edges": {
      "s-p": "web trafiği",
      "p-n": "GET",
      "p-s": "TCP tüneli",
      "p-g": "engelli",
      "ca-p": "sahte sertifika imzalar",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Tek makine herkes için getirir",
        "text": [
          "Ofisteki her tarayıcı isteklerini tek bir <b>forward proxy</b>'ye gönderecek şekilde ayarlı. Proxy sayfayı getirir ve geri iletir.",
          "Client'lar adına davranır: news.example proxy'nin adresini görür, arkasındaki 200 kişiyi asla."
        ],
        "metrics": [
          {
            "label": "Çalışan",
            "value": "200"
          },
          {
            "label": "Sitelerin gördüğü adres",
            "value": "1"
          }
        ],
        "flows": [
          "GET news",
          "GET",
          "sayfa",
          "sayfa"
        ]
      },
      {
        "title": "Cache: bir kez indir, 200 kez sun",
        "text": [
          "Pazartesi sabahı 200 laptop'un hepsi aynı 80 MB'lık güncellemeyi istiyor. Proxy onu bir kez indirir ve bir kopyasını tutar: bir <b>cache</b>.",
          "Diğer 199 istek internet bağlantısına dokunmadan, hızlıca ofisten sunulur."
        ],
        "subs": {
          "proxy": "cache: update.bin"
        },
        "metrics": [
          {
            "label": "İnternet trafiği",
            "value": "16 GB değil, 80 MB"
          }
        ],
        "flows": [
          "80 MB, bir kez",
          "cache'ten"
        ]
      },
      {
        "title": "Filtre: bazı siteler yasak",
        "text": [
          "Ofis politikası oyun sitelerini engelliyor. games.example için bir istek binadan hiç çıkmaz; proxy <b>403 Forbidden</b> cevabını kendisi verir.",
          "Kimin neyi istediğini de loglayabilir; şirketlerin proxy işletmesinin bir nedeni de budur."
        ],
        "subs": {
          "proxy": "filtre + cache"
        },
        "flows": [
          "GET games",
          "403"
        ]
      },
      {
        "title": "HTTPS: CONNECT kör bir tünel açar",
        "text": [
          "https://shop.example için tarayıcı <code>CONNECT shop.example:443</code> gönderir. Proxy bir TCP bağlantısı açar ve o andan itibaren byte'ları iki yönde kopyalamaktan başka bir şey yapmaz.",
          "TLS o <b>tünelin</b> içinde uçtan uca çalışır. Proxy host adını bilir, ama sayfaları, sepeti ya da şifreyi bilmez."
        ],
        "flows": [
          "CONNECT :443",
          "TCP açık",
          "TLS byte'ları",
          "TLS byte'ları"
        ],
        "callout": "görür: shop.example:443 · görmez: /cart, şifreler"
      },
      {
        "title": "HTTPS'i okumak ofisin kendi CA'sını ister",
        "text": [
          "HTTPS'i incelemek için proxy TLS'i kendisi sonlandırmalı ve laptop'a shop.example için uydurduğu bir sertifika göstermelidir.",
          "Bu yalnızca IT her laptop'a bir <b>ofis CA'sı</b> kurduğu için çalışır, böylece sahte sertifikaya güvenilir. Sertifikalarını pin'leyen uygulamalar onu reddeder."
        ],
        "subs": {
          "proxy": "HTTPS'i okur"
        },
        "labels": {
          "p-s": "ikinci TLS"
        },
        "flows": [
          "shop için sert.",
          "proxy'ye TLS",
          "yeni TLS"
        ],
        "callout": "sertifikayı veren: Ofis CA'sı"
      },
      {
        "title": "SOCKS: her TCP için bir proxy",
        "text": [
          "HTTP proxy'leri web isteklerini anlar. Bir <b>SOCKS5</b> proxy bir seviye aşağıda çalışır: client bir host ve port adlandırır, SOCKS da herhangi bir TCP bağlantısını oraya aktarır.",
          "Böylece Ben'in SSH üzerinden port 22'deki git.example'a yaptığı <code>git push</code> aynı çıkışı kullanabilir."
        ],
        "takeaway": "Bir forward proxy client'lar adına davranır: cache'ler, filtreler ve tünel açar; HTTPS'in içini ancak CA'sına güvenirsen görür.",
        "subs": {
          "proxy": "çalışanlar adına davranır"
        },
        "labels": {
          "s-p": "SOCKS5",
          "p-s": "TCP tüneli"
        },
        "flows": [
          "SOCKS5: git.example:22",
          "SSH byte'ları"
        ]
      }
    ],
    "quiz": [
      {
        "q": "CONNECT kullanan (TLS interception olmayan) bir ofis proxy'si üzerinden, Ana https://bank.example/accounts'u ziyaret ettiğinde proxy neyi loglayabilir?",
        "options": [
          "Tam URL'yi, /accounts'u",
          "Yalnızca port 443'te bank.example'a bağlandığını ve ne kadar veri aktığını",
          "Hesap bakiyesini",
          "Hiçbir şeyi, host adını bile"
        ],
        "why": "CONNECT host'u ve port'u adlandırır, sonra TLS tünelin içindeki her şeyi gizler: path, header'lar ve içerik."
      },
      {
        "q": "Bir şirket proxy'si çalışanların HTTPS trafiğini tarayıcı uyarısı olmadan okuyor. Ne doğru olmalı?",
        "options": [
          "Proxy'de sitelerin private anahtarları var",
          "Şirketin kendi CA'sına laptop'larda güveniliyor",
          "Siteler HTTP/1.1 kullanıyor",
          "Proxy SOCKS5 kullanıyor"
        ],
        "why": "Proxy anında sertifika taklit eder; tarayıcılar bunları yalnızca şirket CA'sı güvenilir olarak kurulduğu için kabul eder."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxy'ler",
    "summary": "shop.example tek bir public adresin arkasında bir web uygulaması, bir API ve bir admin uygulaması çalıştırır: bir reverse proxy TLS'i sonlandırır, host ve path'e göre yönlendirir, cache'ler, rate-limit uygular ve uygulamalara client'ın gerçekte kim olduğunu söyler.",
    "nodes": {
      "ana": {
        "label": "Ana'nın tarayıcısı",
        "sub": "198.51.100.7"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "900 istek/sn",
        "tag": "saldırgan"
      },
      "rp": {
        "label": "Reverse proxy",
        "sub": "203.0.113.10"
      },
      "web": {
        "label": "Web uygulaması",
        "sub": "10.0.1.11"
      },
      "api": {
        "label": "API servisi",
        "sub": "10.0.1.12"
      },
      "admin": {
        "label": "Admin uygulaması",
        "sub": "10.0.1.13"
      }
    },
    "edges": {
      "a-r": "HTTPS",
      "m-r": "flood",
      "r-w": "/",
      "r-a": "/api",
      "r-d": "admin.shop.example"
    },
    "steps": [
      {
        "title": "Tek public adres, birçok uygulama",
        "text": [
          "shop.example, private 10.0.1.x adreslerinde üç uygulamadır. İnternet yalnızca birini görür: 203.0.113.10, bir <b>reverse proxy</b>.",
          "Forward proxy client'lar adına davranır; bu ise sunucular adına. Ana onunla konuşur ve arkasında ne olduğunu hiç öğrenmez."
        ],
        "metrics": [
          {
            "label": "Public IP",
            "value": "1"
          },
          {
            "label": "Arkasındaki uyg.",
            "value": "3"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TLS proxy'de biter",
        "text": [
          "shop.example'ın sertifikası ve private anahtarı proxy'de yaşar. Ana ile TLS handshake'ini tamamlar ve isteğin şifresini çözer: <b>TLS'i sonlandırır</b>.",
          "Uygulamalar artık her biri ayrı sertifika yönetmez; içeride proxy düz HTTP konuşabilir ya da yeni bir TLS bağlantısı açabilir."
        ],
        "flows": [
          "TLS hello",
          "sertifika"
        ],
        "callout": "sert.: shop.example, *.shop.example"
      },
      {
        "title": "Host ve path'e göre yönlendir",
        "text": [
          "Artık proxy isteği okuyabilir, bu yüzden uygulamayı o seçer. <code>/api/cart</code> API'ye, <code>/</code> altındaki diğer her şey web uygulamasına gider.",
          "<b>Host</b>: admin.shop.example olan istekler admin uygulamasına gider, hem de yalnızca ofis adreslerinden."
        ],
        "flows": [
          "GET /",
          "GET /api/cart",
          "Host: admin"
        ]
      },
      {
        "title": "Cache, sıkıştırma, rate-limit",
        "text": [
          "Proxy logoyu cache'inden verir ve sayfaları gzip'ler, 120 KB'tan 30 KB'a. Ayrıca adres başına saniyede 50 isteklik bir <b>rate limit</b> uygular.",
          "Mallory saniyede 900 gönderiyor. Sınırı aşınca <code>429 Too Many Requests</code> alır ve uygulamalar onun trafiğini hiç görmez."
        ],
        "metrics": [
          {
            "label": "Sayfa boyutu",
            "value": "120 → 30 KB"
          },
          {
            "label": "Sınır",
            "value": "IP başına 50 / sn"
          }
        ],
        "flows": [
          "logo (cache)",
          "flood",
          "429"
        ]
      },
      {
        "title": "Uygulamaya client'ın kim olduğunu söyle",
        "text": [
          "Artık her istek API'ye proxy'nin adresinden ulaşıyor, bu yüzden uygulama Ana'yı değil proxy'yi loglardı. Proxy <b>X-Forwarded-For</b>: 198.51.100.7 ekler (ya da standart <code>Forwarded</code> header'ını).",
          "Aynı kutu istekleri her uygulamanın birçok kopyasına dağıtabilir: System Design'daki <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Yükü dağıtmak</a> dersine bak."
        ],
        "takeaway": "Bir reverse proxy sunucular adına davranır: tek adres, TLS, yönlendirme, cache ve sınırlar tek bir yerde.",
        "flows": [
          "GET /api/cart",
          "+ X-Forwarded-For"
        ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Bir reverse proxy arkasındaki uygulama her ziyaretçiyi 10.0.0.2 olarak logluyor. Olağan çözüm nedir?",
        "options": [
          "Her uygulamaya kendi public IP'sini vermek",
          "Client adresini proxy'nin eklediği X-Forwarded-For (ya da Forwarded) header'ından okumak",
          "Proxy'de TLS'i kapatmak",
          "Bunun yerine bir forward proxy kullanmak"
        ],
        "why": "Uygulamanın TCP bağlantısı proxy'den gelir. Proxy gerçek client adresini, uygulamaya yalnızca proxy ulaşabildiği sürece güvenilebilecek bir header'a yazar."
      },
      {
        "q": "Hangi iş forward proxy'ye değil, reverse proxy'ye uyar?",
        "options": [
          "Çalışanları oyun sitelerinden engellemek",
          "/api'yi bir servise, /'yi başka birine yönlendirmek",
          "Bir ofis için yazılım güncellemelerini cache'lemek",
          "Bir laptop'un hangi siteleri ziyaret ettiğini gizlemek"
        ],
        "why": "Bir reverse proxy sunucuların önünde durur ve isteği hangisinin işleyeceğine karar verir. Diğerleri client tarafı işlerdir."
      }
    ]
  }
});
