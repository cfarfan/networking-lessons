// Türkçe: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Başlangıç",
      "phase": "Başlangıç",
      "intro": [
        "Bir ağ, programlar arasında küçük paketler taşır. Tek bir web sayfası açmak dahil her yolculuk, katmanlar halinde üst üste dizilmiş aynı birkaç fikri kullanır.",
        "• Her katman tek bir problemi çözer ve kendi header'ını ekler.",
        "• Kurs aşağıdan yukarı gider: link'ler, switch'ler, IP, routing, transport, sonra en üstteki uygulamalar."
      ]
    },
    "step-1": {
      "title": "Link'ler",
      "phase": "Link'ler ve LAN'lar",
      "intro": [
        "Bir link iki komşuyu birleştirir: bir kablo ya da hava. Her frame'in nerede başlayıp bittiğini işaretlemeli ve bit'ler bozuk geldiğinde bunu fark etmelidir.",
        "• Bir link'teki cihazlar MAC adresleriyle adlandırılır.",
        "• Wi-Fi havayı paylaşır, bu yüzden cihazlar sırayla konuşur."
      ]
    },
    "step-2": {
      "title": "Switch'ler",
      "phase": "Link'ler ve LAN'lar",
      "intro": [
        "Bir switch birçok link'i tek bir yerel ağda birleştirir ve her frame'i yalnızca gitmesi gereken yere iletir.",
        "• Cihazların nerede olduğunu trafiği izleyerek öğrenir.",
        "• VLAN'lar bir switch'i ayrı ağlara böler; spanning tree döngüleri durdurur."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Ağlar arası bağlantı",
      "intro": [
        "IP farklı ağları tek bir internette birleştirir. Her cihaz bir adres alır ve her router bir sonraki hop'a bir tablodan karar verir.",
        "• Adresler bloklar (subnet'ler) halinde gelir ve 192.168.1.0/24 gibi yazılır.",
        "• ARP, yerel link'te bir IP adresinin arkasındaki MAC adresini bulur."
      ]
    },
    "step-4": {
      "title": "Routing",
      "phase": "Ağlar arası bağlantı",
      "intro": [
        "Router'lar tablolarını birbirleriyle konuşarak kurar. Tek bir ağın içinde en kısa yolları bulurlar; ağlar arasında ise BGP politikaya göre karar verir.",
        "• Distance vector route'ları komşularla paylaşır; link state tüm haritayı paylaşır.",
        "• Yanlış bir BGP duyurusu, başka ağların trafiğini yanlış yere çekebilir."
      ]
    },
    "step-5": {
      "title": "Bir Ağa Katılmak",
      "phase": "Ağlar arası bağlantı",
      "intro": [
        "Yeni bir cihazın bir adrese, bir router'a ve bir DNS sunucusuna ihtiyacı vardır. DHCP bunları dağıtır, NAT da tüm bir evin tek bir public adresi paylaşmasını sağlar.",
        "• Birçok ISP ikinci bir NAT (CGNAT) ekler, bu yüzden dışarıdan sana ulaşılamaz.",
        "• IPv6'da NAT'ı gereksiz kılacak kadar adres vardır."
      ]
    },
    "step-6": {
      "title": "Transport",
      "phase": "Uçtan uca",
      "intro": [
        "IP paketleri makineler arasında taşır; transport protokolleri ise port'ları kullanarak onları programlar arasında taşır.",
        "• UDP gönderir ve unutur: hızlıdır ama hiçbir şey garanti değildir.",
        "• TCP önce bir bağlantı açar, sonra her byte'ı sırayla teslim eder."
      ]
    },
    "step-7": {
      "title": "Güvenilir Teslimat",
      "phase": "Uçtan uca",
      "intro": [
        "Paketler kaybolur ve sıraları karışır. TCP her byte'ı numaralandırır, onayları bekler ve kaybolanı yeniden gönderir.",
        "• Bir sliding window, aynı anda birçok paketi yolda tutar.",
        "• Flow control, hızlı bir göndericinin yavaş bir alıcıyı boğmasını engeller."
      ]
    },
    "step-8": {
      "title": "Congestion",
      "phase": "Uçtan uca",
      "intro": [
        "Çok fazla gönderici bir link'i paylaştığında kuyruklar dolar ve paketler düşer. TCP göndericileri ağı kullanılabilir tutmak için kendiliğinden yavaşlar.",
        "• Slow start, sonra biraz artır ve kayıpta yarıya indir (AIMD).",
        "• Büyük kuyruklar hız katmadan gecikme ekler (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "İsimlendirme",
      "phase": "Uygulamalar",
      "intro": [
        "İnsanlar isim kullanır; paketlerin adrese ihtiyacı vardır. DNS bir sunucu zinciriyle birini diğerine çevirir ve cevapları cache'ler.",
        "• Her cevap bir TTL taşır: ne kadar süre cache'lenebileceği.",
        "• Sahte cevaplar mümkündür; DNSSEC onları imzalar."
      ]
    },
    "step-10": {
      "title": "Web",
      "phase": "Uygulamalar",
      "intro": [
        "HTTP bir istek ve bir cevaptır. Sürümleri, bir bağlantıyı kaç isteğin paylaştığı ve tek bir kayıp paketin neyi bloklayabildiği konusunda ayrışır.",
        "• HTTP/1.1: metin istekler, bağlantı başına bir seferde bir tane.",
        "• HTTP/2: tek bir TCP bağlantısında birçok stream.",
        "• HTTP/3: UDP üzerinden QUIC'te stream'ler."
      ]
    },
    "step-11": {
      "title": "Gerçek Zaman ve Streaming",
      "phase": "Uygulamalar",
      "intro": [
        "Düz HTTP bir kez cevap verir. Sohbetler, canlı dashboard'lar ve AI token stream'leri sunucunun göndermeye devam etmesini gerektirir.",
        "• Polling, long polling ve Server-Sent Events haberleri HTTP üzerinden aşağı iter.",
        "• WebSocket'ler iki tarafa da çift yönlü bir kanal verir.",
        "• Yavaş bir okuyucu, yazanı yavaşlatmalıdır (backpressure)."
      ]
    },
    "step-12": {
      "title": "Birbiriyle Konuşan Servisler",
      "phase": "Uygulamalar",
      "intro": [
        "Servisler ağ üzerinden birbirini bir fonksiyon çağırır gibi çağırır. Ağ yarı yolda çökebilir, bu yüzden timeout ve retry her çağrının parçasıdır.",
        "• gRPC tipli Protobuf mesajlarını HTTP/2 üzerinden gönderir.",
        "• Alan numaraları asla yeniden kullanılmazsa şemalar güvenle evrilir."
      ]
    },
    "step-13": {
      "title": "Tüneller ve Proxy'ler",
      "phase": "İşletim",
      "intro": [
        "Seninle karşı uç arasında çoğu zaman bir middlebox vardır: paketlerini saran bir tünel ya da birinin adına konuşan bir proxy.",
        "• Bir VPN paketleri paketlerin içine koyar; bir tailnet cihazları doğrudan bağlar.",
        "• Forward proxy client adına davranır; reverse proxy sunucu adına davranır."
      ]
    },
    "step-14": {
      "title": "Ağ Güvenliği",
      "phase": "İşletim",
      "intro": [
        "Ağlar varsayılan olarak açıktır. Firewall'lar hangi bağlantıların başlayabileceğine karar verir, flood'lar ise bir sunucunun kaldırabileceğini tüketmeye çalışır.",
        "• Stateful bir firewall, yalnızca senin başlattığın bağlantıların cevaplarını içeri alır.",
        "• SYN flood'lar ve amplification ucuz isteklerle ezip geçer."
      ]
    },
    "step-15": {
      "title": "Debugging",
      "phase": "İşletim",
      "intro": [
        "Bir şey yavaş ya da bozuksa önce katmanı bul: isim, route, bağlantı ya da uygulama.",
        "• ping ve traceroute erişilebilirliği ve her hop'u gösterir.",
        "• Bir packet capture tam olarak neyin gönderildiğini gösterir."
      ]
    }
  }
});
