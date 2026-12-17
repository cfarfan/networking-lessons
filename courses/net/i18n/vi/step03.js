// Tiếng Việt: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Địa chỉ và subnet",
    "summary": "Laptop của Ana ở 192.168.1.20/24 chia mỗi địa chỉ thành phần mạng và phần host, rồi dùng nó để quyết định: giao trực tiếp, hay đưa packet cho router.",
    "nodes": {
      "o1": { "label": "192", "sub": "8 bit" },
      "o2": { "label": "168", "sub": "8 bit" },
      "o3": { "label": "1", "sub": "8 bit" },
      "o4": { "label": "20", "sub": "8 bit" },
      "mask": { "label": "/24 = mask 255.255.255.0", "sub": "24 bit đầu: phần mạng" },
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "tv": { "label": "Smart TV", "sub": "192.168.1.30" },
      "rtr": { "label": "Router nhà", "sub": "192.168.1.1 · gateway" },
      "srv": { "label": "shop.example", "sub": "203.0.113.10" }
    },
    "edges": { "a-t": "trực tiếp", "a-r": "tới gateway", "r-s": "internet" },
    "groups": { "home": "Mạng nhà 192.168.1.0/24" },
    "steps": [
      {
        "title": "Địa chỉ IPv4 dài 32 bit",
        "text": [
          "Laptop của Ana có địa chỉ <code>192.168.1.20</code>. Đó là một số 32 bit, viết thành bốn mẩu 8 bit (0–255) cách nhau bằng dấu chấm.",
          "Như vậy có khoảng 4,3 tỷ <b>địa chỉ IPv4</b> khả dĩ."
        ],
        "metrics": [ { "label": "Số bit", "value": "32" }, { "label": "Số địa chỉ", "value": "≈ 4,3 tỷ" } ]
      },
      {
        "title": "/24: phần mạng và phần host",
        "text": [
          "Địa chỉ đi kèm một <b>độ dài prefix</b>: <code>/24</code>. 24 bit đầu (<code>192.168.1</code>) đặt tên cho mạng; 8 bit cuối (<code>20</code>) đặt tên cho thiết bị trong mạng đó.",
          "Cách chia này đôi khi được viết thành mask, 255.255.255.0."
        ],
        "subs": { "o1": "mạng", "o2": "mạng", "o3": "mạng", "o4": "host" }
      },
      {
        "title": "Một /24 = 256 địa chỉ",
        "text": [
          "Với 8 bit host có 2⁸ = 256 địa chỉ, từ <code>.0</code> tới <code>.255</code>. Khối đó là một <b>subnet</b>.",
          "<code>.0</code> là tên của chính mạng và <code>.255</code> là broadcast của subnet, nên còn 254 cho thiết bị."
        ],
        "subs": { "o4": ".0 – .255" },
        "metrics": [ { "label": "Số địa chỉ", "value": "256" }, { "label": "Host dùng được", "value": "254" } ]
      },
      {
        "title": "Cùng subnet: giao trực tiếp",
        "text": [
          "Ana cast video lên TV ở <code>192.168.1.30</code>. Laptop của cô so 24 bit đầu: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Cùng subnet, nên đó là <b>hàng xóm</b>: packet đi thẳng qua link cục bộ, không cần router."
        ],
        "subs": { "o1": "so với 192", "o2": "so với 168", "o3": "so với 1", "o4": "so với 30" },
        "flows": [ "tới .30" ],
        "callout": "192.168.1 = 192.168.1 → cục bộ"
      },
      {
        "title": "Subnet khác: gửi cho gateway",
        "text": [
          "Giờ Ana mở shop.example ở <code>203.0.113.10</code>. 24 bit đầu khác nhau, nên nó không nằm trên link của cô.",
          "Laptop đưa packet cho <b>default gateway</b>, router ở <code>192.168.1.1</code>, và router chuyển nó về phía internet."
        ],
        "takeaway": "So các bit mạng: cùng subnet → gửi thẳng; khác → gửi cho default gateway.",
        "subs": { "o1": "so với 203", "o2": "so với 0", "o3": "so với 113", "o4": "so với 10" },
        "flows": [ "tới 203.0.113.10", null ],
        "callout": "203.0.113 ≠ 192.168.1 → gateway"
      }
    ],
    "quiz": [
      {
        "q": "Một laptop là 10.20.30.40/24. Địa chỉ nào cùng subnet?",
        "options": [ "10.20.31.40", "10.20.30.200", "10.21.30.40", "10.20.40.30" ],
        "why": "Với /24, ba số đầu phải khớp: 10.20.30.x. Chỉ 10.20.30.200 khớp."
      },
      {
        "q": "Bao nhiêu thiết bị có thể nhận địa chỉ trong một subnet /24?",
        "options": [ "256", "255", "254", "24" ],
        "why": "8 bit host cho 256 địa chỉ, trừ địa chỉ mạng (.0) và broadcast (.255): còn 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: từ địa chỉ IP tới địa chỉ MAC",
    "summary": "Laptop của Ana biết địa chỉ IP của router nhưng cần địa chỉ MAC của nó; ARP hỏi cả link, cache câu trả lời, và có thể bị Mallory lừa.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "sw": { "label": "Switch nhà", "sub": "một link" },
      "rtr": { "label": "Router", "sub": "192.168.1.1 · 58:ef:68:00:00:01" },
      "mal": { "label": "Mallory", "sub": "192.168.1.66 · 02:66:66:66:66:66", "tag": "kẻ tấn công" },
      "cache": { "label": "ARP cache của Ana", "sub": "(trống)" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Có địa chỉ IP, nhưng không có MAC",
        "text": [
          "Laptop của Ana muốn gửi packet ra internet, nên nó đi tới gateway <code>192.168.1.1</code>.",
          "Nhưng trên link, frame được gửi theo MAC. Laptop cần <b>địa chỉ MAC</b> của router, và cache của nó đang trống."
        ],
        "callout": "hop tiếp 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"Ai có 192.168.1.1?\"",
        "text": [
          "Laptop broadcast một <b>ARP request</b> tới <code>ff:ff:ff:ff:ff:ff</code>: \"Ai có 192.168.1.1? Báo cho 192.168.1.20.\"",
          "Mọi thiết bị trên link đều nhận, kể cả Mallory."
        ],
        "flows": [ "ai có .1?", null, null ]
      },
      {
        "title": "Chủ địa chỉ trả lời",
        "text": [
          "Chỉ router sở hữu <code>192.168.1.1</code>, nên chỉ nó trả lời, gửi thẳng cho Ana: một <b>ARP reply</b> nói \"192.168.1.1 ở 58:ef:68:00:00:01\".",
          "Mallory bỏ qua request."
        ],
        "flows": [ ".1 ở 58:ef…", null ]
      },
      {
        "title": "Cache lại, rồi gửi",
        "text": [
          "Laptop lưu cặp này trong <b>ARP cache</b>, thường trong vài phút, để không phải hỏi trước mỗi packet.",
          "Giờ mỗi packet ra internet đi trong một frame gửi tới MAC của router."
        ],
        "takeaway": "ARP: broadcast câu hỏi, cache câu trả lời unicast.",
        "subs": { "cache": "192.168.1.1 → 58:ef:68:00:00:01" },
        "flows": [ "lưu", "frame tới 58:ef…", null ]
      },
      {
        "title": "ARP tin bất kỳ ai",
        "text": [
          "ARP không có bằng chứng ai đang nói. Mallory gửi Ana một reply không ai hỏi: \"192.168.1.1 ở 02:66:66:66:66:66\", và lặp lại vài giây một lần.",
          "Laptop của Ana ghi đè cache. Đây là <b>ARP spoofing</b>."
        ],
        "subs": { "cache": "192.168.1.1 → 02:66:66:66:66:66" },
        "flows": [ ".1 ở 02:66…", null, "ghi đè" ]
      },
      {
        "title": "Mallory ở giữa",
        "text": [
          "Frame của Ana giờ tới Mallory, cô đọc chúng rồi chuyển tiếp tới router thật, nên không có gì trông hỏng: một <b>man-in-the-middle</b>.",
          "Cách phòng thủ: switch đối chiếu ARP reply với bản ghi DHCP, và mã hóa (HTTPS, VPN) để những gì cô thấy không đọc được."
        ],
        "takeaway": "ARP tin mọi câu trả lời trên link, nên ai ở trên đó cũng có thể chuyển hướng traffic của bạn.",
        "metrics": [ { "label": "Ana nhận ra", "value": "không gì" } ],
        "flows": [ "tới 02:66…", null, "chuyển tiếp" ]
      }
    ],
    "quiz": [
      {
        "q": "Laptop của Ana gửi packet tới shop.example ở 203.0.113.10. Nó dùng ARP hỏi địa chỉ MAC của ai?",
        "options": [ "Của 203.0.113.10", "Của default gateway", "Của DNS server", "Của chính nó" ],
        "why": "203.0.113.10 không nằm trong subnet của cô, nên frame đi tới hop tiếp theo, là gateway. ARP chỉ phân giải địa chỉ trên link cục bộ."
      },
      {
        "q": "Vì sao Mallory có thể đầu độc ARP cache của Ana?",
        "options": [
          "ARP reply được mã hóa bằng khóa yếu",
          "ARP không có xác thực: host chấp nhận reply từ bất kỳ ai trên link",
          "Mallory kiểm soát DNS server",
          "Router chuyển ARP ra internet"
        ],
        "why": "ARP được thiết kế cho link đáng tin. Bất kỳ thiết bị nào cũng có thể nhận mình là bất kỳ IP nào, và phần lớn host cập nhật cache khi được báo."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-prefix match",
    "summary": "Router của ISP có ba route chồng nhau; với mỗi packet nó chọn route cụ thể nhất còn khớp, và giảm TTL của packet đi một.",
    "nodes": {
      "in": { "label": "Khách hàng", "sub": "packet tới" },
      "rtr": { "label": "Router ISP", "sub": "tra từng packet" },
      "up": { "label": "Upstream", "sub": "phần còn lại của internet" },
      "ca": { "label": "Core A", "sub": "toàn bộ 10.x" },
      "br": { "label": "Chi nhánh B", "sub": "một văn phòng" },
      "r0": { "label": "0.0.0.0/0 → Upstream", "sub": "default route" },
      "r8": { "label": "10.0.0.0/8 → Core A", "sub": "phải khớp 8 bit" },
      "r24": { "label": "10.1.2.0/24 → Chi nhánh B", "sub": "phải khớp 24 bit" }
    },
    "edges": { "i-r": "packet" },
    "steps": [
      {
        "title": "Một bảng với các route chồng nhau",
        "text": [
          "Router của ISP có một <b>bảng forwarding</b>: các khối địa chỉ và nơi gửi chúng tới. Ba route này chồng nhau: 10.1.2.0/24 nằm trong 10.0.0.0/8, và /0 phủ mọi thứ.",
          "Nên một địa chỉ có thể khớp nhiều dòng. Dòng nào thắng?"
        ],
        "metrics": [ { "label": "Route", "value": "3" } ]
      },
      {
        "title": "Packet 1: chỉ default khớp",
        "text": [
          "Một packet tới <code>198.51.100.7</code>. Nó không thuộc 10.x, nên chỉ <code>0.0.0.0/0</code> khớp: <b>default route</b>, \"mọi thứ khác\".",
          "Nó được gửi ra Upstream. Router cũng giảm TTL của nó từ 64 xuống 63."
        ],
        "metrics": [ { "label": "Khớp", "value": "/0" } ],
        "flows": [ "198.51.100.7", "TTL 63" ]
      },
      {
        "title": "Packet 2: /8 thắng /0",
        "text": [
          "Tiếp theo, <code>10.9.8.7</code>. Hai dòng khớp: /0 và 10.0.0.0/8. Router lấy dòng có prefix dài hơn, /8, vì nó nói rõ hơn địa chỉ này nằm ở đâu.",
          "Quy tắc đó là <b>longest-prefix match</b>."
        ],
        "metrics": [ { "label": "Khớp", "value": "/0, /8" }, { "label": "Được chọn", "value": "/8" } ],
        "flows": [ "10.9.8.7", "TTL 63" ]
      },
      {
        "title": "Packet 3: cụ thể nhất thắng",
        "text": [
          "Cuối cùng, <code>10.1.2.50</code>. Cả ba dòng đều khớp. /24 là <b>cụ thể nhất</b>: 24 bit trùng với địa chỉ.",
          "Nó đi tới Chi nhánh B, dù /8 cũng \"được\". Đó là cách tách riêng một văn phòng khỏi một khối lớn hơn."
        ],
        "takeaway": "Trong các route khớp, dùng route có prefix dài nhất.",
        "metrics": [ { "label": "Khớp", "value": "/0, /8, /24" }, { "label": "Được chọn", "value": "/24" } ],
        "flows": [ "10.1.2.50", "TTL 63" ]
      },
      {
        "title": "TTL: bộ đếm hop",
        "text": [
          "Mỗi router giảm <b>TTL</b> đi một. Packet tới với TTL 1 sẽ về 0, nên router drop nó và gửi cho bên gửi một message ICMP \"time exceeded\".",
          "Việc đó giết các packet kẹt trong vòng lặp định tuyến. Traceroute cố ý dùng nó để liệt kê từng hop."
        ],
        "takeaway": "Mỗi hop: tra longest-prefix, TTL − 1, chuyển tiếp (hoặc drop khi về 0).",
        "subs": { "rtr": "TTL 1 → 0: drop" },
        "metrics": [ { "label": "Tới với", "value": "TTL 1" }, { "label": "Kết quả", "value": "bị drop" } ],
        "flows": [ "TTL 1", "time exceeded" ]
      }
    ],
    "quiz": [
      {
        "q": "Route: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Packet tới 172.16.9.1 đi đâu?",
        "options": [ "X", "Y", "Z", "Bị drop" ],
        "why": "172.16.9.1 không thuộc 172.16.5.0/24, nhưng thuộc 172.16.0.0/12. Trong hai route khớp (/0 và /12), /12 dài hơn."
      },
      {
        "q": "Một packet rời đi với TTL 3. Nó kẹt trong vòng lặp định tuyến. Chuyện gì xảy ra?",
        "options": [
          "Nó chạy vòng mãi mãi",
          "Sau 3 router TTL về 0; router đó drop nó và gửi ICMP time exceeded",
          "TCP của bên gửi chặn nó",
          "Router đầu tiên drop nó"
        ],
        "why": "Mỗi router trừ 1; router nào làm nó về 0 sẽ bỏ nó đi, nên vòng lặp không giữ packet sống mãi được."
      }
    ]
  }
});
