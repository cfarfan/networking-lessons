// Türkçe: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP sana bir adres verir",
    "summary": "Ana'nın laptop'u kafe Wi-Fi'ına adressiz katılır; dört DHCP mesajı (Discover, Offer, Request, Ack) ona 24 saatliğine bir IP adresi, mask, gateway ve DNS sunucusu verir.",
    "nodes": {
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "IP: yok (0.0.0.0)"
      },
      "srv": {
        "label": "Kafe router'ı",
        "sub": "DHCP sunucusu · 192.168.50.1"
      },
      "lease": {
        "label": "Lease",
        "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 sa"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Wi-Fi'da, ama adres yok",
        "text": [
          "Ana kafe Wi-Fi'ına katılır. Laptop'u artık frame gönderebilir, ama IP adresi, gateway'i ve DNS sunucusu yok.",
          "Bunların hepsini genelde kafe router'ının çalıştırdığı <b>DHCP</b>'den (Dynamic Host Configuration Protocol) alır."
        ],
        "metrics": [
          {
            "label": "IP adresi",
            "value": "yok"
          },
          {
            "label": "Gateway / DNS",
            "value": "bilinmiyor"
          }
        ]
      },
      {
        "title": "1. Discover: \"Burada DHCP sunucusu var mı?\"",
        "text": [
          "Laptop kime soracağını bilmez, bu yüzden 0.0.0.0 port 68'den 255.255.255.255 port 67'ye bir <b>DHCPDISCOVER</b> broadcast eder.",
          "Cevap yolunu bulabilsin diye MAC adresini de ekler."
        ],
        "flows": [
          "DISCOVER"
        ],
        "callout": "kaynak 0.0.0.0:68, hedef 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Sana .23'ü verebilirim\"",
        "text": [
          "Router havuzundan boş bir adres seçer ve bir <b>DHCPOFFER</b> gönderir: 192.168.50.23, mask /24, gateway 192.168.50.1, DNS 192.168.50.1, lease 24 saat."
        ],
        "metrics": [
          {
            "label": "Havuz",
            "value": ".20 – .200"
          }
        ],
        "flows": [
          "OFFER .23"
        ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 sa"
      },
      {
        "title": "3. Request: \"Alıyorum\"",
        "text": [
          "Laptop 192.168.50.23 için bir <b>DHCPREQUEST</b> ile cevap verir, yine broadcast olarak.",
          "Birden fazla DHCP sunucusu teklif yaptıysa broadcast önemlidir: seçilmeyenler bunu duyar ve tekliflerini havuza geri koyar."
        ],
        "flows": [
          "REQUEST .23"
        ]
      },
      {
        "title": "4. Ack: \"24 saatliğine senin\"",
        "text": [
          "Router <b>lease</b>'i kaydeder ve bir DHCPACK ile onaylar.",
          "Laptop kendini yapılandırır: adres 192.168.50.23/24, default gateway .1, DNS .1. Dört mesaj, bir saniyeden çok daha kısa."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": {
          "ana": "IP: 192.168.50.23/24"
        },
        "metrics": [
          {
            "label": "IP adresi",
            "value": "192.168.50.23"
          },
          {
            "label": "Lease",
            "value": "24 sa"
          }
        ],
        "flows": [
          "kaydet",
          "ACK"
        ]
      },
      {
        "title": "Lease'ler yenilenir ya da süresi dolar",
        "text": [
          "Bir adres sahiplenilmez, <b>kiralanır</b>. 12 saat sonra (lease'in yarısı) laptop router'dan doğrudan uzatmasını ister: bir Request, bir Ack.",
          "Ana gider ve hiç yenilemezse lease'in süresi dolar ve .23 sonraki müşteri için havuza döner."
        ],
        "takeaway": "DHCP adres, mask, gateway ve DNS'i bir zamanlayıcıyla dağıtır.",
        "subs": {
          "lease": "192.168.50.23 · yenilendi · yine 24 sa"
        },
        "metrics": [
          {
            "label": "Yenileme",
            "value": "12 sa (%50)"
          }
        ],
        "flows": [
          "REQUEST (yenile)",
          "ACK"
        ]
      }
    ],
    "quiz": [
      {
        "q": "İlk DHCP mesajı neden bir broadcast'tir?",
        "options": [
          "Pil tasarrufu için",
          "Laptop'un henüz adresi yok ve sunucunun adresini bilmiyor",
          "Broadcast'ler şifrelidir",
          "Router'lar yalnızca broadcast'lere cevap verir"
        ],
        "why": "IP yapılandırması yokken link'teki bilinmeyen bir sunucuya ulaşmanın tek yolu herkese göndermektir."
      },
      {
        "q": "Bunlardan hangisini DHCP bir laptop'a genelde VERMEZ?",
        "options": [
          "IP adresini ve mask'ını",
          "Default gateway'ini",
          "DNS sunucusunu",
          "MAC adresini"
        ],
        "why": "MAC adresi ağ kartına gömülüdür. DHCP IP seviyesindeki ayarları sağlar: adres, mask, gateway ve DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: tek adresin arkasında birçok cihaz",
    "summary": "Bir ailenin beş cihazı tek bir public IPv4 adresini paylaşır: ev router'ı giden kaynak adres ve port'ları yeniden yazar, cevapları geri eşlemek için bir tablo tutar ve kaydı olmayanı düşürür.",
    "nodes": {
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "192.168.1.20"
      },
      "fam": {
        "label": "4 cihaz daha",
        "sub": "telefonlar, TV, NAS .50"
      },
      "rtr": {
        "label": "Ev router'ı",
        "sub": "public 203.0.113.7"
      },
      "tbl": {
        "label": "NAT tablosu",
        "sub": "(boş)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "scan": {
        "label": "Dışarıdan biri",
        "sub": "tarama yapan bir yabancı"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Beş cihaz, tek public adres",
        "text": [
          "Bir ailenin beş cihazı çevrimiçi. ISP'leri onlara tek bir public IPv4 adresi veriyor: 203.0.113.7.",
          "İçeride cihazlar 192.168.1.20 gibi <b>private adresler</b> kullanır. Bunlar milyonlarca evde yeniden kullanılır, bu yüzden internet onları route etmez."
        ],
        "metrics": [
          {
            "label": "Cihaz",
            "value": "5"
          },
          {
            "label": "Public IPv4",
            "value": "1"
          }
        ]
      },
      {
        "title": "Giden: kaynağı yeniden yaz",
        "text": [
          "Ana'nın laptop'u 192.168.1.20:51000'den mağazaya gönderir. Router kaynağı kendisininkiyle değiştirir: 203.0.113.7:40001.",
          "Çifti <b>NAT tablosuna</b> yazar. Bu, network address (and port) translation'dır."
        ],
        "subs": {
          "tbl": "40001 ↔ 192.168.1.20:51000"
        },
        "flows": [
          "kaynak .20:51000",
          "kaydet",
          "kaynak 203.0.113.7:40001"
        ]
      },
      {
        "title": "Cevaplar geri eşlenir",
        "text": [
          "Mağaza 203.0.113.7:40001'e cevap verir; Ana'nın private adresini hiç görmez. Router tabloda port 40001'e bakar.",
          "Hedefi 192.168.1.20:51000 olarak geri yazar ve içeri iletir. İki taraf için de her şey <b>çalışır</b>."
        ],
        "flows": [
          "hedef 203.0.113.7:40001",
          "ara",
          "hedef .20:51000"
        ]
      },
      {
        "title": "Herkes adresi port'la paylaşır",
        "text": [
          "Telefonlar ve TV de aynı yoldan çıkar; her bağlantı kendi public port'unu alır: 40002, 40003 ve böyle devam eder.",
          "Bir adres yaklaşık 64.000 port sunar, bir ev için bolca. Tablo her <b>bağlantı</b> için bir kayıt tutar."
        ],
        "subs": {
          "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311"
        },
        "metrics": [
          {
            "label": "Kayıt",
            "value": "3"
          },
          {
            "label": "IP başına port",
            "value": "~64.000"
          }
        ],
        "flows": [
          "Ana",
          "TV, telefonlar",
          "hepsi 203.0.113.7'den"
        ]
      },
      {
        "title": "İstenmemiş gelen: kayıt yok, düştü",
        "text": [
          "Bir yabancı 203.0.113.7 port 22'ye bir paket gönderir. İçeriden kimse bu konuşmayı başlatmadı, bu yüzden tabloda <b>kayıt yok</b>.",
          "Router hangi cihaz için olduğunu bilmez, bu yüzden düşürür. NAT yan etki olarak yeni gelen bağlantıları engeller."
        ],
        "flows": [
          ":22'ye",
          "eşleşme yok"
        ],
        "callout": "port 22? kayıt yok → düşür"
      },
      {
        "title": "Port forwarding: sabit bir kayıt",
        "text": [
          "Ailenin NAS'ına dışarıdan ulaşmak için bir <b>port forward</b> eklerler: 203.0.113.7:8080'e gelen her şey 192.168.1.50:80'e gider.",
          "Artık port 8080'e gelen paketlerin bir kaydı var ve içeri girerler."
        ],
        "takeaway": "NAT çıkışta adresleri yeniden yazar ve cevaplar için bir tablo tutar; gelen trafik eşleşen bir kayıt ister.",
        "subs": {
          "tbl": "sabit: 8080 → 192.168.1.50:80",
          "scan": "Ana, işten"
        },
        "flows": [
          ":8080'e",
          ".50:80'e"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ev router'ına 203.0.113.7:40002 için bir cevap gelir. Router hangi cihaza vereceğini nasıl bilir?",
        "options": [
          "Tüm cihazlara broadcast eder",
          "NAT tablosunda port 40002'ye bakar",
          "Paket içinde private adresi taşır",
          "ISP'ye sorar"
        ],
        "why": "Public port, cihaz ilk paketini gönderdiğinde atandı; tablo onu private adres ve port'a geri eşler."
      },
      {
        "q": "İnternetteki bir yabancı neden NAT arkasındaki bir laptop'a (port forwarding olmadan) bağlantı açamaz?",
        "options": [
          "Private adresler şifrelidir",
          "Router'da, içeriden kimsenin başlatmadığı gelen bir bağlantı için kayıt yoktur",
          "Laptop'lar tüm bağlantıları reddeder",
          "ISP port 22'yi her yerde engeller"
        ],
        "why": "NAT kayıtlarını giden trafik oluşturur. Yeni gelen bir paket hiçbir şeyle eşleşmez, bu yüzden router onu teslim edemez."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT ve ev sunucuna neden ulaşamazsın",
    "summary": "Ana'nın ev kamerasına yaptığı port forward işe yaramaz, çünkü ISP'si ikinci bir NAT ekliyor; STUN ve hole punching yine de kameranın ve telefonunun doğrudan bağlanmasını sağlar.",
    "nodes": {
      "cam": {
        "label": "Ev kamerası",
        "sub": "192.168.1.50"
      },
      "home": {
        "label": "Ev router'ı",
        "sub": "WAN 100.64.12.34"
      },
      "cg": {
        "label": "ISP CGNAT",
        "sub": "public 203.0.113.7"
      },
      "ana": {
        "label": "Ana'nın telefonu",
        "sub": "işte, 4G"
      },
      "stun": {
        "label": "STUN sunucusu",
        "sub": "gördüğünü söyler"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Hiçbir işe yaramayan port forward",
        "text": [
          "Ana ev router'ında bir <b>port forward</b> kurdu: port 8080 → kamera. İşten telefonu evinin adresine bağlanmaya çalışıyor.",
          "Hiçbir şey cevap vermiyor. Ev router'ının kuralı doğru, peki paket nerede ölüyor?"
        ],
        "metrics": [
          {
            "label": "Kameraya erişim",
            "value": "yok"
          }
        ],
        "flows": [
          "bağlan?"
        ]
      },
      {
        "title": "Router'ının \"public\" adresi public değil",
        "text": [
          "Ev router'ının dış adresi 100.64.12.34. Bu, ISP'lerin iç kullanımı için ayrılmış bir blok olan 100.64.0.0/10'un içinde.",
          "ISP'nin IPv4 adresleri tükenmiş, bu yüzden binlerce evi kendi ikinci NAT'ının arkasına koyar: <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [
          {
            "label": "Public IP başına ev",
            "value": "onlarca"
          }
        ],
        "callout": "100.64.12.34: ortak alan, route edilmez"
      },
      {
        "title": "Gelen trafik ilk NAT'ta ölür",
        "text": [
          "Telefonun paketi CGNAT'ın public adresine ulaşır. Onun bunun için bir tablo kaydı yok ve Ana bir tane ekleyemez: o kutu ISP'nin.",
          "Paket, ev router'ı onu görmeden bir NAT önce düşürülür. Forward'ı <b>bir katman fazla derinde</b> duruyor."
        ],
        "flows": [
          "203.0.113.7:8080'e"
        ],
        "callout": "kayıt yok → düşür"
      },
      {
        "title": "Giden trafik iki NAT'tan da geçer",
        "text": [
          "Dışarı çıkmak sorun değil. Kamera bir paket gönderince her NAT bir kayıt ekler: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "<b>O</b> public adres ve port'a gelen cevaplar içeri girer. İşin sırrı içeriden başlamaktır."
        ],
        "subs": {
          "cg": "203.0.113.7:62001 → ev"
        },
        "flows": [
          "kaynak :5000",
          "kaynak :41000"
        ]
      },
      {
        "title": "STUN: \"dışarıdan nasıl görünüyorum?\"",
        "text": [
          "Kamera internetteki bir <b>STUN</b> sunucusuna sorar: \"beni hangi adres ve port olarak görüyorsun?\" Cevap: 203.0.113.7:62001.",
          "Telefon da kendi operatörünün NAT'ı üzerinden aynısını yapar. Kamera uygulamasının sunucusu her tarafa diğerinin public adresini ve port'unu iletir."
        ],
        "flows": [
          "ben kimim?",
          "203.0.113.7:62001",
          "ben kimim?"
        ]
      },
      {
        "title": "Hole punching: ikisi aynı anda gönderir",
        "text": [
          "Şimdi kamera ve telefon birbirinin public adresine <b>aynı anda</b> paket gönderir. Her giden paket kendi NAT'ında bir kayıt açar.",
          "Böylece diğer tarafın paketi gelince eşleşir ve içeri girer: doğrudan bir bağlantı. NAT'lar fazla katıysa uygulamalar bir relay sunucusuna (TURN) geri döner."
        ],
        "takeaway": "CGNAT arkasında hiçbir şey içeri arayamaz; bunun yerine iki taraf aynı anda dışarı arar.",
        "metrics": [
          {
            "label": "Kameraya erişim",
            "value": "var, doğrudan"
          }
        ],
        "flows": [
          "punch",
          null,
          "video",
          "punch"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Router'ın WAN adresini 100.72.5.9 olarak gösteriyor. Bu sana ne söyler?",
        "options": [
          "Public bir IPv4 adresin var",
          "ISP'n CGNAT kullanıyor: ikinci bir NAT'ın arkasındasın",
          "Router'ın yanlış yapılandırılmış",
          "IPv6'dasın"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) carrier-grade NAT için ortak adres alanıdır, yani ISP internetten önce bir kez daha çeviri yapıyor."
      },
      {
        "q": "Hole punching neden iki tarafın yaklaşık aynı anda göndermesini gerektirir?",
        "options": [
          "Hızı ikiye katlamak için",
          "Her tarafın giden paketi, diğer tarafın paketini içeri alan NAT kaydını oluşturur",
          "STUN sunucuları yalnızca çiftlere cevap verir",
          "Bağlantıyı şifrelemek için"
        ],
        "why": "NAT'lar yalnızca giden trafiğin oluşturduğu bir kayıtla eşleşen gelen paketleri kabul eder, bu yüzden her taraf kendi kapısını açmak için önce göndermelidir."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: neden ve ne değişir",
    "summary": "Bir ISP bir eve IPv6'dan bir /56 verir; her cihaz SLAAC ile kendi global adresini yapılandırır, NAT ortadan kalkar ve router'ın firewall'u yine de davetsiz trafiği engellemek zorundadır.",
    "nodes": {
      "isp": {
        "label": "ISP",
        "sub": "/56'lar dağıtır"
      },
      "rtr": {
        "label": "Ev router'ı",
        "sub": "prefix bekliyor"
      },
      "ana": {
        "label": "Ana'nın laptop'u",
        "sub": "henüz IPv6 yok"
      },
      "srv": {
        "label": "shop.example",
        "sub": "2001:db8:5::10"
      },
      "scan": {
        "label": "Yabancı",
        "sub": "içeri bağlanmaya çalışır"
      }
    },
    "edges": {
      "i-r": "prefix"
    },
    "steps": [
      {
        "title": "IPv4 tükendi",
        "text": [
          "IPv4'ün 32 bit'lik adresleri var, yaklaşık 4,3 milyar; bölgesel kayıt kuruluşları son boş bloklarını 2011 ile 2019 arasında dağıttı. NAT ve CGNAT geçici çözümlerdir.",
          "<b>IPv6</b> 128 bit'lik adresler kullanır: yaklaşık 3,4 × 10³⁸, bir daha asla karneye gerek kalmayacak kadar."
        ],
        "metrics": [
          {
            "label": "IPv4",
            "value": "2³² ≈ 4,3 × 10⁹"
          },
          {
            "label": "IPv6",
            "value": "2¹²⁸ ≈ 3,4 × 10³⁸"
          }
        ]
      },
      {
        "title": "ISP eve bir /56 verir",
        "text": [
          "ISP tek bir adres yerine ev router'ına koca bir blok devreder: <code>2001:db8:4a00:1200::/56</code>.",
          "Router onu evdeki her ağ için bir tane olmak üzere 256 <b>/64 subnet</b>'e bölebilir. Her /64'ün tek başına 2⁶⁴ adresi vardır."
        ],
        "subs": {
          "rtr": "2001:db8:4a00:1200::/56"
        },
        "metrics": [
          {
            "label": "Eve subnet",
            "value": "256 × /64"
          }
        ],
        "flows": [
          "/56"
        ]
      },
      {
        "title": "SLAAC: cihazlar kendilerini yapılandırır",
        "text": [
          "Router bir router advertisement ile \"bu link <code>2001:db8:4a00:1201::/64</code>\" diye duyurur. Ana'nın laptop'u kendi 64 bit'lik, genelde rastgele interface ID'sini ekler.",
          "Bu <b>SLAAC</b>'tir (stateless address autoconfiguration): DHCP sunucusu gerekmez."
        ],
        "subs": {
          "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14"
        },
        "flows": [
          "prefix …:1201::/64"
        ]
      },
      {
        "title": "Her cihaz global olarak adreslenebilir",
        "text": [
          "Laptop'un adresi <b>global</b>'dir: mağaza tam olarak bu adresi görür ve cevaplar doğrudan geri gelir. Çeviri yok, NAT tablosu yok.",
          "İki cihaz STUN ya da hole punching hileleri olmadan doğrudan bağlanabilir."
        ],
        "metrics": [
          {
            "label": "NAT",
            "value": "yok"
          }
        ],
        "flows": [
          "kaynak …:7b14",
          "aynı adres",
          "cevap"
        ]
      },
      {
        "title": "Ama yine de bir firewall gerekir",
        "text": [
          "NAT olmadan, bir yabancının laptop'un adresine göndermesini hiçbir şey engellemez. Bu yüzden ev router'ları bir <b>stateful firewall</b> çalıştırır: içeriden başlatılan bağlantıların cevaplarına izin verilir, yeni gelen bağlantılar varsayılan olarak engellenir."
        ],
        "takeaway": "NAT hiçbir zaman bir güvenlik özelliği değildi; firewall öyle.",
        "subs": {
          "rtr": "firewall: gelen engelli"
        },
        "flows": [
          "…:7b14'e"
        ],
        "callout": "hiçbir şeye cevap değil → engelle"
      },
      {
        "title": "Dual stack: ikisi birden",
        "text": [
          "Geçiş kademeli. Çoğu cihaz <b>dual stack</b> çalıştırır: yan yana bir IPv4 adresi ve bir IPv6 adresi.",
          "DNS ikisini de döndürür (A ve AAAA kayıtları) ve cihaz çalıştığında IPv6'yı tercih eder. Bugün büyük sitelere giden trafiğin büyük bir kısmı, yarıya yakını, zaten IPv6 üzerinden gidiyor."
        ],
        "takeaway": "IPv6: devasa adresler, kendi kendini yapılandırma, NAT yok; firewall'u tut; şimdilik ikisini birden çalıştır.",
        "subs": {
          "rtr": "IPv6 /56 + IPv4 NAT",
          "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20"
        },
        "flows": [
          "IPv6",
          "IPv4 (NAT)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Bir ev /56'lık bir IPv6 prefix'i alır. Kaç /64 subnet yapabilir?",
        "options": [
          "8",
          "56",
          "256",
          "65.536"
        ],
        "why": "/56'dan /64'e 8 bit daha vardır: 2⁸ = 256 subnet."
      },
      {
        "q": "IPv6'da ve NAT yokken, yabancıların laptop'una bağlanmasını ne engeller?",
        "options": [
          "Hiçbir şey; IPv6 adresleri gizlidir",
          "Router'ın varsayılan olarak yeni gelen bağlantıları engelleyen stateful firewall'u",
          "SLAAC onları reddeder",
          "IPv6 adresleri taranamayacak kadar uzundur, bu yüzden korumaya gerek yoktur"
        ],
        "why": "Her cihaz prensipte erişilebilirdir; davetsiz trafiği dışarıda tutan, yalnızca giden bağlantıların cevaplarına izin veren bir firewall'dur."
      }
    ]
  }
});
