// Tiếng Việt: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP cấp địa chỉ cho bạn",
    "summary": "Laptop của Ana vào Wi-Fi quán cà phê mà chưa có địa chỉ; bốn message DHCP (Discover, Offer, Request, Ack) cho nó địa chỉ IP, mask, gateway và DNS server trong 24 giờ.",
    "nodes": {
      "ana": { "label": "Laptop của Ana", "sub": "IP: chưa có (0.0.0.0)" },
      "srv": { "label": "Router quán", "sub": "DHCP server · 192.168.50.1" },
      "lease": { "label": "Lease", "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 h" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Đã vào Wi-Fi, nhưng chưa có địa chỉ",
        "text": [
          "Ana vào Wi-Fi của quán. Laptop của cô giờ gửi được frame, nhưng chưa có địa chỉ IP, chưa có gateway và chưa có DNS server.",
          "Nó nhận tất cả những thứ đó từ <b>DHCP</b> (Dynamic Host Configuration Protocol), thường do router của quán chạy."
        ],
        "metrics": [ { "label": "Địa chỉ IP", "value": "chưa có" }, { "label": "Gateway / DNS", "value": "chưa biết" } ]
      },
      {
        "title": "1. Discover: \"Có DHCP server nào không?\"",
        "text": [
          "Laptop không biết phải hỏi ai, nên nó broadcast một <b>DHCPDISCOVER</b> từ 0.0.0.0 port 68 tới 255.255.255.255 port 67.",
          "Nó kèm địa chỉ MAC của mình, để câu trả lời tìm được đường về."
        ],
        "flows": [ "DISCOVER" ],
        "callout": "từ 0.0.0.0:68 tới 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Bạn lấy .23 nhé\"",
        "text": [
          "Router chọn một địa chỉ trống trong pool và gửi một <b>DHCPOFFER</b>: 192.168.50.23, mask /24, gateway 192.168.50.1, DNS 192.168.50.1, lease 24 giờ."
        ],
        "metrics": [ { "label": "Pool", "value": ".20 – .200" } ],
        "flows": [ "OFFER .23" ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 h"
      },
      {
        "title": "3. Request: \"Tôi lấy\"",
        "text": [
          "Laptop trả lời bằng một <b>DHCPREQUEST</b> cho 192.168.50.23, vẫn là broadcast.",
          "Broadcast quan trọng khi có nhiều DHCP server cùng đưa offer: những server không được chọn nghe thấy và trả offer của mình về pool."
        ],
        "flows": [ "REQUEST .23" ]
      },
      {
        "title": "4. Ack: \"Của bạn trong 24 giờ\"",
        "text": [
          "Router ghi lại <b>lease</b> và xác nhận bằng một DHCPACK.",
          "Laptop tự cấu hình: địa chỉ 192.168.50.23/24, default gateway .1, DNS .1. Bốn message, chưa tới một giây."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": { "ana": "IP: 192.168.50.23/24" },
        "metrics": [ { "label": "Địa chỉ IP", "value": "192.168.50.23" }, { "label": "Lease", "value": "24 h" } ],
        "flows": [ "ghi lại", "ACK" ]
      },
      {
        "title": "Lease được gia hạn, hoặc hết hạn",
        "text": [
          "Địa chỉ là <b>thuê</b>, không phải sở hữu. Sau 12 giờ (nửa thời hạn lease) laptop hỏi thẳng router để gia hạn: một Request, một Ack.",
          "Nếu Ana rời đi và không gia hạn, lease hết hạn và .23 quay về pool cho khách tiếp theo."
        ],
        "takeaway": "DHCP cấp địa chỉ, mask, gateway và DNS, có thời hạn.",
        "subs": { "lease": "192.168.50.23 · đã gia hạn · lại 24 h" },
        "metrics": [ { "label": "Gia hạn lúc", "value": "12 h (50%)" } ],
        "flows": [ "REQUEST (gia hạn)", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "Vì sao message DHCP đầu tiên là broadcast?",
        "options": [
          "Để tiết kiệm pin",
          "Laptop chưa có địa chỉ và không biết địa chỉ của server",
          "Broadcast được mã hóa",
          "Router chỉ trả lời broadcast"
        ],
        "why": "Khi chưa có cấu hình IP, cách duy nhất để tới một server chưa biết trên link là gửi cho tất cả."
      },
      {
        "q": "Thứ nào sau đây DHCP thường KHÔNG cấp cho laptop?",
        "options": [ "Địa chỉ IP và mask", "Default gateway", "DNS server", "Địa chỉ MAC" ],
        "why": "Địa chỉ MAC có sẵn trong card mạng. DHCP cấp các thiết lập ở mức IP: địa chỉ, mask, gateway và DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: nhiều thiết bị sau một địa chỉ",
    "summary": "Năm thiết bị của một gia đình dùng chung một địa chỉ IPv4 public: router nhà viết lại địa chỉ và port nguồn khi đi ra, giữ một bảng để ánh xạ reply về, và drop những gì không có mục trong bảng.",
    "nodes": {
      "ana": { "label": "Laptop của Ana", "sub": "192.168.1.20" },
      "fam": { "label": "Thêm 4 thiết bị", "sub": "điện thoại, TV, NAS .50" },
      "rtr": { "label": "Router nhà", "sub": "public 203.0.113.7" },
      "tbl": { "label": "Bảng NAT", "sub": "(trống)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "scan": { "label": "Ai đó bên ngoài", "sub": "người lạ đang quét" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Năm thiết bị, một địa chỉ public",
        "text": [
          "Một gia đình có năm thiết bị online. ISP cho họ một địa chỉ IPv4 public, 203.0.113.7.",
          "Bên trong, thiết bị dùng <b>địa chỉ private</b> như 192.168.1.20. Những địa chỉ đó được dùng lại ở hàng triệu nhà, nên internet không định tuyến chúng."
        ],
        "metrics": [ { "label": "Thiết bị", "value": "5" }, { "label": "IPv4 public", "value": "1" } ]
      },
      {
        "title": "Đi ra: viết lại nguồn",
        "text": [
          "Laptop của Ana gửi từ 192.168.1.20:51000 tới shop. Router đổi nguồn thành của chính nó: 203.0.113.7:40001.",
          "Nó ghi cặp này vào <b>bảng NAT</b>. Đây là network address (and port) translation."
        ],
        "subs": { "tbl": "40001 ↔ 192.168.1.20:51000" },
        "flows": [ "từ .20:51000", "ghi lại", "từ 203.0.113.7:40001" ]
      },
      {
        "title": "Reply được ánh xạ ngược lại",
        "text": [
          "Shop trả lời tới 203.0.113.7:40001; nó không bao giờ thấy địa chỉ private của Ana. Router tra port 40001 trong bảng.",
          "Nó viết lại đích thành 192.168.1.20:51000 và chuyển vào trong. Với cả hai bên, mọi thứ cứ thế <b>chạy</b>."
        ],
        "flows": [ "tới 203.0.113.7:40001", "tra bảng", "tới .20:51000" ]
      },
      {
        "title": "Mọi thiết bị chia địa chỉ theo port",
        "text": [
          "Điện thoại và TV đi ra cùng cách, mỗi kết nối được một port public riêng: 40002, 40003, v.v.",
          "Một địa chỉ có khoảng 64.000 port, quá đủ cho một nhà. Bảng giữ một mục cho mỗi <b>kết nối</b>."
        ],
        "subs": { "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311" },
        "metrics": [ { "label": "Số mục", "value": "3" }, { "label": "Port mỗi IP", "value": "~64.000" } ],
        "flows": [ "Ana", "TV, điện thoại", "đều từ 203.0.113.7" ]
      },
      {
        "title": "Inbound không ai mời: không có mục, drop",
        "text": [
          "Một người lạ gửi packet tới 203.0.113.7 port 22. Không ai bên trong bắt đầu cuộc trò chuyện đó, nên bảng <b>không có mục</b> nào.",
          "Router không biết nó dành cho thiết bị nào, nên drop nó. NAT chặn kết nối inbound mới như một tác dụng phụ."
        ],
        "flows": [ "tới :22", "không khớp" ],
        "callout": "port 22? không có mục → drop"
      },
      {
        "title": "Port forwarding: một mục cố định",
        "text": [
          "Để vào NAS của gia đình từ bên ngoài, họ thêm một <b>port forward</b>: mọi thứ tới 203.0.113.7:8080 đi tới 192.168.1.50:80.",
          "Giờ packet inbound tới port 8080 có mục trong bảng, và vào được."
        ],
        "takeaway": "NAT viết lại địa chỉ khi đi ra và giữ một bảng cho reply; inbound cần một mục khớp.",
        "subs": { "tbl": "cố định: 8080 → 192.168.1.50:80", "scan": "Ana, từ chỗ làm" },
        "flows": [ "tới :8080", "tới .50:80" ]
      }
    ],
    "quiz": [
      {
        "q": "Một reply tới router nhà cho 203.0.113.7:40002. Router biết thiết bị nào nhận bằng cách nào?",
        "options": [
          "Nó broadcast cho mọi thiết bị",
          "Nó tra port 40002 trong bảng NAT",
          "Packet mang địa chỉ private bên trong",
          "Nó hỏi ISP"
        ],
        "why": "Port public được gán khi thiết bị gửi packet đầu tiên; bảng ánh xạ nó ngược về địa chỉ và port private."
      },
      {
        "q": "Vì sao người lạ trên internet không mở được kết nối tới laptop sau NAT (không có port forwarding)?",
        "options": [
          "Địa chỉ private được mã hóa",
          "Router không có mục nào cho kết nối inbound mà không ai bên trong bắt đầu",
          "Laptop từ chối mọi kết nối",
          "ISP chặn port 22 ở khắp nơi"
        ],
        "why": "Mục NAT được tạo bởi traffic đi ra. Một packet inbound mới không khớp gì, nên router không giao được."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, và vì sao bạn không vào được server ở nhà",
    "summary": "Port forward của Ana tới camera ở nhà không có tác dụng vì ISP thêm một lớp NAT thứ hai; STUN và hole punching vẫn cho camera và điện thoại của cô kết nối trực tiếp.",
    "nodes": {
      "cam": { "label": "Camera ở nhà", "sub": "192.168.1.50" },
      "home": { "label": "Router nhà", "sub": "WAN 100.64.12.34" },
      "cg": { "label": "CGNAT của ISP", "sub": "public 203.0.113.7" },
      "ana": { "label": "Điện thoại Ana", "sub": "ở chỗ làm, 4G" },
      "stun": { "label": "STUN server", "sub": "nói nó thấy gì" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Port forward chẳng làm gì",
        "text": [
          "Ana đã cài một <b>port forward</b> trên router nhà: port 8080 → camera. Từ chỗ làm, điện thoại cô thử kết nối tới địa chỉ nhà.",
          "Không gì trả lời. Luật trên router nhà là đúng, vậy packet chết ở đâu?"
        ],
        "metrics": [ { "label": "Tới được camera", "value": "không" } ],
        "flows": [ "kết nối?" ]
      },
      {
        "title": "Địa chỉ \"public\" của router không public",
        "text": [
          "Địa chỉ bên ngoài của router nhà là 100.64.12.34. Nó nằm trong 100.64.0.0/10, một khối dành riêng cho ISP dùng nội bộ.",
          "ISP hết địa chỉ IPv4, nên đặt hàng nghìn nhà sau một NAT thứ hai của riêng họ: <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [ { "label": "Số nhà mỗi IP public", "value": "hàng chục" } ],
        "callout": "100.64.12.34: không gian dùng chung, không định tuyến được"
      },
      {
        "title": "Inbound chết ở NAT đầu tiên",
        "text": [
          "Packet của điện thoại tới địa chỉ public của CGNAT. Nó không có mục nào cho packet đó, và Ana không thêm được: hộp đó là của ISP.",
          "Packet bị drop ở NAT trước khi router nhà kịp thấy. Port forward của cô nằm <b>sâu quá một lớp</b>."
        ],
        "flows": [ "tới 203.0.113.7:8080" ],
        "callout": "không có mục → drop"
      },
      {
        "title": "Đi ra vẫn chạy, qua cả hai NAT",
        "text": [
          "Đi ra thì ổn. Khi camera gửi packet, mỗi NAT thêm một mục: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Reply tới <b>chính</b> địa chỉ và port public đó sẽ vào được. Mẹo là bắt đầu từ bên trong."
        ],
        "subs": { "cg": "203.0.113.7:62001 → nhà" },
        "flows": [ "từ :5000", "từ :41000" ]
      },
      {
        "title": "STUN: \"từ bên ngoài tôi trông thế nào?\"",
        "text": [
          "Camera hỏi một <b>STUN</b> server trên internet: \"bạn thấy tôi ở địa chỉ và port nào?\" Trả lời: 203.0.113.7:62001.",
          "Điện thoại làm điều tương tự qua NAT của nhà mạng nó. Server của app camera chuyển cho mỗi bên địa chỉ và port public của bên kia."
        ],
        "flows": [ "tôi là ai?", "203.0.113.7:62001", "tôi là ai?" ]
      },
      {
        "title": "Hole punching: cả hai gửi cùng lúc",
        "text": [
          "Giờ camera và điện thoại gửi packet tới địa chỉ public của nhau <b>cùng một lúc</b>. Mỗi packet đi ra mở một mục trong NAT của chính nó.",
          "Nên khi packet của bên kia tới, nó khớp và vào được: một kết nối trực tiếp. Nếu NAT quá chặt, app quay về dùng relay server (TURN)."
        ],
        "takeaway": "Sau CGNAT không ai gọi vào được; thay vào đó cả hai bên cùng gọi ra.",
        "metrics": [ { "label": "Tới được camera", "value": "có, trực tiếp" } ],
        "flows": [ "punch", null, "video", "punch" ]
      }
    ],
    "quiz": [
      {
        "q": "Router của bạn hiện địa chỉ WAN là 100.72.5.9. Điều đó cho bạn biết gì?",
        "options": [
          "Bạn có địa chỉ IPv4 public",
          "ISP của bạn dùng CGNAT: bạn đang ở sau NAT thứ hai",
          "Router của bạn cấu hình sai",
          "Bạn đang dùng IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) là không gian địa chỉ dùng chung cho carrier-grade NAT, nên ISP còn dịch thêm một lần nữa trước khi ra internet."
      },
      {
        "q": "Vì sao hole punching cần cả hai bên gửi gần như cùng lúc?",
        "options": [
          "Để gấp đôi tốc độ",
          "Packet đi ra của mỗi bên tạo mục NAT cho phép packet của bên kia vào",
          "STUN server chỉ trả lời theo cặp",
          "Để mã hóa kết nối"
        ],
        "why": "NAT chỉ nhận packet inbound khớp với mục do traffic đi ra tạo, nên mỗi bên phải gửi trước để mở cửa của chính mình."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: vì sao, và cái gì thay đổi",
    "summary": "ISP cấp cho một nhà một /56 IPv6; mỗi thiết bị tự cấu hình địa chỉ global bằng SLAAC, NAT biến mất, và firewall của router vẫn phải chặn traffic không được mời.",
    "nodes": {
      "isp": { "label": "ISP", "sub": "cấp các /56" },
      "rtr": { "label": "Router nhà", "sub": "đang chờ prefix" },
      "ana": { "label": "Laptop của Ana", "sub": "chưa có IPv6" },
      "srv": { "label": "shop.example", "sub": "2001:db8:5::10" },
      "scan": { "label": "Người lạ", "sub": "thử kết nối vào" }
    },
    "edges": { "i-r": "prefix" },
    "steps": [
      {
        "title": "IPv4 đã cạn",
        "text": [
          "IPv4 dùng địa chỉ 32 bit, khoảng 4,3 tỷ, và các cơ quan đăng ký khu vực đã phát những khối trống cuối cùng trong khoảng 2011 tới 2019. NAT và CGNAT là cách chữa cháy.",
          "<b>IPv6</b> dùng địa chỉ 128 bit: khoảng 3,4 × 10³⁸, đủ để không bao giờ phải chia khẩu phần nữa."
        ],
        "metrics": [ { "label": "IPv4", "value": "2³² ≈ 4,3 × 10⁹" }, { "label": "IPv6", "value": "2¹²⁸ ≈ 3,4 × 10³⁸" } ]
      },
      {
        "title": "ISP cấp cho nhà một /56",
        "text": [
          "Thay vì một địa chỉ, ISP giao cả một khối cho router nhà: <code>2001:db8:4a00:1200::/56</code>.",
          "Router có thể cắt nó thành 256 <b>subnet /64</b>, mỗi mạng trong nhà một cái. Riêng mỗi /64 đã có 2⁶⁴ địa chỉ."
        ],
        "subs": { "rtr": "2001:db8:4a00:1200::/56" },
        "metrics": [ { "label": "Subnet cho nhà", "value": "256 × /64" } ],
        "flows": [ "/56" ]
      },
      {
        "title": "SLAAC: thiết bị tự cấu hình",
        "text": [
          "Router thông báo \"link này là <code>2001:db8:4a00:1201::/64</code>\" trong một router advertisement. Laptop của Ana thêm interface ID 64 bit của riêng nó, thường là ngẫu nhiên.",
          "Đó là <b>SLAAC</b> (stateless address autoconfiguration): không cần DHCP server."
        ],
        "subs": { "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14" },
        "flows": [ "prefix …:1201::/64" ]
      },
      {
        "title": "Mọi thiết bị đều có địa chỉ global",
        "text": [
          "Địa chỉ của laptop là <b>global</b>: shop thấy đúng địa chỉ đó, và reply quay thẳng về. Không dịch địa chỉ, không bảng NAT.",
          "Hai thiết bị có thể kết nối trực tiếp, không cần STUN hay mẹo hole punching."
        ],
        "metrics": [ { "label": "NAT", "value": "không có" } ],
        "flows": [ "từ …:7b14", "cùng địa chỉ", "reply" ]
      },
      {
        "title": "Nhưng bạn vẫn cần firewall",
        "text": [
          "Không có NAT, chẳng gì chặn người lạ gửi tới địa chỉ của laptop. Nên router nhà chạy một <b>stateful firewall</b>: reply cho kết nối bắt đầu từ bên trong được cho qua, kết nối inbound mới bị chặn theo mặc định."
        ],
        "takeaway": "NAT chưa bao giờ là tính năng bảo mật; firewall mới là.",
        "subs": { "rtr": "firewall: chặn inbound" },
        "flows": [ "tới …:7b14" ],
        "callout": "không phải reply cho gì cả → chặn"
      },
      {
        "title": "Dual stack: chạy cả hai",
        "text": [
          "Việc chuyển đổi diễn ra từ từ. Phần lớn thiết bị chạy <b>dual stack</b>: một địa chỉ IPv4 và một địa chỉ IPv6 song song.",
          "DNS trả về cả hai (bản ghi A và AAAA), và thiết bị ưu tiên IPv6 khi nó chạy được. Ngày nay một phần lớn traffic tới các trang lớn, gần một nửa, đã đi qua IPv6."
        ],
        "takeaway": "IPv6: địa chỉ khổng lồ, tự cấu hình, không NAT; giữ firewall; tạm thời chạy cả hai.",
        "subs": { "rtr": "IPv6 /56 + IPv4 NAT", "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20" },
        "flows": [ "IPv6", "IPv4 (NAT)" ]
      }
    ],
    "quiz": [
      {
        "q": "Một nhà nhận prefix IPv6 /56. Nó tạo được bao nhiêu subnet /64?",
        "options": [ "8", "56", "256", "65.536" ],
        "why": "Từ /56 tới /64 có thêm 8 bit: 2⁸ = 256 subnet."
      },
      {
        "q": "Với IPv6 và không có NAT, cái gì ngăn người lạ kết nối tới laptop của bạn?",
        "options": [
          "Không gì cả; địa chỉ IPv6 là bí mật",
          "Stateful firewall của router, chặn kết nối inbound mới theo mặc định",
          "SLAAC từ chối chúng",
          "Địa chỉ IPv6 quá dài để quét, nên không cần bảo vệ"
        ],
        "why": "Về nguyên tắc mọi thiết bị đều tới được; firewall chỉ cho reply của kết nối đi ra mới là thứ giữ traffic không mời ở bên ngoài."
      }
    ]
  }
});
