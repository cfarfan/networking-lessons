// Tiếng Việt: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Chuyện gì xảy ra khi bạn mở một URL",
    "summary": "Ana mở shop.example trên Wi-Fi quán cà phê: một lần tra DNS, một TCP handshake, một TLS handshake và một HTTP request, mỗi cái là một lượt packet đi qua cùng vài hop.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "Wi-Fi quán cà phê" },
      "router": { "label": "Router quán", "sub": "Wi-Fi sang cáp" },
      "isp": { "label": "ISP", "sub": "nhà mạng" },
      "dns": { "label": "DNS resolver", "sub": "tên → địa chỉ" },
      "shop": { "label": "shop.example", "sub": "web server" }
    },
    "edges": { "a-r": "Wi-Fi", "r-i": "cáp", "i-s": "internet", "i-d": "tra cứu" },
    "steps": [
      {
        "title": "Một cú click, nhiều packet",
        "text": [
          "Ana ngồi trong quán cà phê và gõ <code>shop.example</code>. Trang hiện ra chỉ một phần nhỏ của giây sau đó.",
          "Bên dưới, laptop của cô gửi những mẩu dữ liệu nhỏ gọi là <b>packet</b>. Mỗi packet nhảy từ laptop tới router của quán, tới ISP, băng qua internet, tới cửa hàng."
        ],
        "metrics": [ { "label": "Số hop tới shop", "value": "3 link" } ],
        "flows": [ "packet", "packet", "packet" ]
      },
      {
        "title": "Trước tiên: địa chỉ của shop.example là gì?",
        "text": [
          "Packet mang số, không mang tên. Nên laptop trước hết hỏi một <b>DNS resolver</b>: \"Địa chỉ của shop.example là gì?\"",
          "Resolver đã cache sẵn và trả lời <code>203.0.113.10</code>. Một câu hỏi nhỏ, một câu trả lời nhỏ: khoảng 20 ms."
        ],
        "subs": { "ana": "đã có địa chỉ" },
        "metrics": [ { "label": "DNS", "value": "20 ms" }, { "label": "Tổng tới giờ", "value": "20 ms" } ],
        "flows": [ "shop.example?", null, null, "203.0.113.10", null, null ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Rồi: mở kết nối (TCP)",
        "text": [
          "Giờ laptop đã biết phải đi đâu. Nó mở một <b>kết nối TCP</b> bằng một handshake: SYN đi, SYN-ACK về, rồi một ACK rời đi ngay trước message tiếp theo.",
          "Việc đó tốn một vòng đi về, tức RTT: 40 ms từ quán tới shop và quay lại."
        ],
        "metrics": [ { "label": "TCP handshake", "value": "1 RTT · 40 ms" }, { "label": "Tổng tới giờ", "value": "60 ms" } ],
        "flows": [ "SYN", null, null, "SYN-ACK", null, null ]
      },
      {
        "title": "Rồi: thống nhất mã hóa (TLS)",
        "text": [
          "Shop dùng HTTPS, nên hai bên chạy một <b>TLS handshake</b>: kiểm tra certificate của shop và thống nhất khóa.",
          "Với TLS 1.3 đó là thêm một vòng đi về: thêm 40 ms trước khi bất kỳ dữ liệu trang nào được gửi."
        ],
        "subs": { "shop": "TLS sẵn sàng" },
        "metrics": [ { "label": "TLS 1.3", "value": "1 RTT · 40 ms" }, { "label": "Tổng tới giờ", "value": "100 ms" } ],
        "flows": [ "ClientHello", null, null, "ServerHello + cert", null, null ]
      },
      {
        "title": "Cuối cùng: xin trang (HTTP)",
        "text": [
          "Chỉ đến lúc này trình duyệt mới gửi <b>HTTP request</b>: <code>GET /</code>. Shop dựng trang và gửi về bằng một dòng packet.",
          "Thời gian server cộng truyền tải: khoảng 120 ms."
        ],
        "subs": { "ana": "trang đã tải" },
        "metrics": [ { "label": "HTTP", "value": "120 ms" }, { "label": "Tổng", "value": "220 ms" } ],
        "flows": [ "GET /", null, null, "200 OK + HTML", null, null ]
      },
      {
        "title": "Bốn vòng, một chuỗi",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Gần nửa thời gian chờ, 100 trên 220 ms, là các <b>vòng đi về</b> trước khi trang kịp bắt đầu.",
          "Khóa học này mở từng mảnh ra: các link, các router, các địa chỉ và các giao thức ở trên."
        ],
        "takeaway": "Mở một URL = tra DNS → TCP handshake → TLS handshake → HTTP request, tất cả là packet đi qua cùng các hop.",
        "metrics": [ { "label": "Thiết lập (DNS+TCP+TLS)", "value": "100 ms" }, { "label": "Tổng", "value": "220 ms" } ],
        "flows": [ "packet", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Vòng đi về của Ana tới một shop ở xa là 150 ms thay vì 40 ms. Phần nào của việc tải trang tăng nhiều nhất?",
        "options": [
          "Chỉ lần tra DNS",
          "Mọi thứ cần một vòng đi về: TCP, TLS và HTTP",
          "Không gì cả: vòng đi về không phụ thuộc khoảng cách",
          "Chỉ thời gian server dựng trang"
        ],
        "why": "Mỗi handshake và chính request đều tốn ít nhất một vòng đi về, nên RTT dài hơn bị trả lại ở mọi vòng."
      },
      {
        "q": "Vì sao laptop nói chuyện với DNS resolver trước khi liên lạc shop.example?",
        "options": [
          "Để kiểm tra certificate của shop",
          "Để tìm địa chỉ IP của shop, vì packet được gửi theo số",
          "Để mở kết nối TCP nhanh hơn"
        ],
        "why": "Router chuyển packet theo địa chỉ IP. DNS đổi tên thành địa chỉ đó trước."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Các lớp: mỗi lớp thêm header của riêng nó",
    "summary": "HTTP request của Ana được bọc thêm TCP header, IP header và một frame bên ngoài; mỗi router chỉ thay frame ngoài cùng.",
    "nodes": {
      "app": { "label": "Ứng dụng", "sub": "trình duyệt · HTTP" },
      "tcp": { "label": "Transport", "sub": "TCP · port" },
      "ip": { "label": "Network", "sub": "IP · địa chỉ" },
      "link": { "label": "Link", "sub": "Wi-Fi / Ethernet" },
      "hana": { "label": "Ana", "sub": "laptop" },
      "r1": { "label": "Router A", "sub": "Wi-Fi → cáp quang" },
      "r2": { "label": "Router B", "sub": "hop tiếp" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10" },
      "eth": { "label": "Frame hdr", "sub": "14 B", "tag": "link" },
      "iph": { "label": "IP hdr", "sub": "20 B", "tag": "network" },
      "tcph": { "label": "TCP hdr", "sub": "20 B", "tag": "transport" },
      "data": { "label": "GET /", "sub": "HTTP · 400 B", "tag": "dữ liệu" },
      "fcs": { "label": "FCS", "sub": "4 B", "tag": "link" }
    },
    "edges": {
      "app-data": "ghi",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "cáp quang",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "Trình duyệt viết một request",
        "text": [
          "Trình duyệt của Ana muốn trang chủ của shop. Nó viết một HTTP request 400 byte: <code>GET /</code> cộng vài header.",
          "Trình duyệt chỉ quan tâm đoạn text này. Đưa nó tới nơi là việc của các <b>lớp</b> bên dưới."
        ],
        "metrics": [ { "label": "Kích thước", "value": "400 B" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TCP thêm port",
        "text": [
          "Lớp transport đặt một <b>TCP header</b> 20 byte ở phía trước: port nguồn 51000, port đích 443, cộng số thứ tự để dữ liệu bị mất có thể gửi lại.",
          "Nó không đọc text HTTP. Nó chỉ bọc lại."
        ],
        "metrics": [ { "label": "Kích thước", "value": "420 B" } ],
        "flows": [ "dữ liệu", "+20 B" ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP thêm địa chỉ",
        "text": [
          "Lớp network thêm một <b>IP header</b> 20 byte: ai gửi, gửi đi đâu (203.0.113.10), và một bộ đếm hop (TTL).",
          "Header + nội dung giờ là một IP packet. Router đọc header này để chọn hop tiếp theo."
        ],
        "metrics": [ { "label": "Kích thước", "value": "440 B" } ],
        "flows": [ "segment", "+20 B" ],
        "callout": "tới 203.0.113.10 · TTL 64"
      },
      {
        "title": "Link bọc nó trong một frame",
        "text": [
          "Cuối cùng, lớp link đặt packet vào một <b>frame</b>: phía trước là header chứa địa chỉ phần cứng của thiết bị kế tiếp, phía cuối là checksum 4 byte (FCS).",
          "Ở đây dùng kích thước của Ethernet: 14 + 4 byte. Đây là thứ thật sự đi qua sóng hoặc dây."
        ],
        "takeaway": "Mỗi lớp bọc thứ nhận được từ lớp trên và không bao giờ nhìn vào bên trong.",
        "metrics": [ { "label": "Trên dây", "value": "458 B" }, { "label": "Header", "value": "58 B" } ],
        "flows": [ "packet", "+18 B" ]
      },
      {
        "title": "Mỗi router chỉ thay frame",
        "text": [
          "Một frame chỉ sống trên một link. Router A gỡ frame Wi-Fi, đọc IP header, rồi đặt chính packet đó vào một frame mới cho cáp quang.",
          "IP header và TCP header đi suốt đường; chỉ TTL giảm một ở mỗi router. Đây là <b>encapsulation</b> (đóng gói)."
        ],
        "subs": { "eth": "mới ở mỗi link", "iph": "TTL 64 → 63" },
        "metrics": [ { "label": "Frame", "value": "bị thay" }, { "label": "IP packet", "value": "giữ nguyên" } ],
        "flows": [ "frame Wi-Fi", "frame mới" ]
      },
      {
        "title": "Giới hạn 1.500 byte",
        "text": [
          "Ethernet chở tối đa 1.500 byte packet mỗi frame: đó là <b>MTU</b>. IP header và TCP header chiếm 40 byte trong số đó.",
          "Nên một packet đầy cỡ chứa tối đa 1.460 byte dữ liệu trang. Một bức ảnh 1 MB cần khoảng 700 packet."
        ],
        "takeaway": "Dữ liệu nằm trong TCP, trong IP, trong một frame; router viết lại frame, còn packet đi từ đầu này tới đầu kia.",
        "subs": { "data": "tối đa 1.460 B" },
        "metrics": [ { "label": "MTU", "value": "1.500 B" }, { "label": "Dữ liệu tối đa", "value": "1.460 B" }, { "label": "Chi phí header", "value": "2,7%" } ],
        "flows": [ "packet đầy", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Một packet đi qua 6 router giữa Ana và shop. Địa chỉ IP đích bị viết lại bao nhiêu lần?",
        "options": [
          "6 lần, mỗi router một lần",
          "Không lần nào; chỉ frame (link header) bị thay ở mỗi hop",
          "Hai lần: ở router đầu và router cuối",
          "Chỉ khi link đổi từ Wi-Fi sang cáp quang"
        ],
        "why": "Router gỡ và dựng lại frame lớp link, nhưng IP đích giữ nguyên từ đầu tới cuối (chỉ TTL thay đổi). NAT là ngoại lệ, sẽ học sau."
      },
      {
        "q": "Với MTU 1.500 byte, một packet chứa được bao nhiêu dữ liệu TCP khi IP header và TCP header mỗi cái 20 byte?",
        "options": [ "1.500 byte", "1.480 byte", "1.460 byte", "1.442 byte" ],
        "why": "MTU tính IP packet: 1.500 − 20 (IP) − 20 (TCP) = 1.460 byte. Ethernet header và FCS nằm ngoài MTU."
      }
    ]
  }
});
