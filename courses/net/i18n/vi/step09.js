// Tiếng Việt: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "Tra DNS, từng bước",
    "summary": "Ana gõ shop.example: laptop của cô hỏi một resolver, resolver đi từ root tới TLD tới name server riêng của shop và mang về một địa chỉ.",
    "nodes": {
      "ana": { "label": "Laptop của Ana", "sub": "stub resolver" },
      "res": { "label": "Recursive resolver", "sub": "198.51.100.53", "tag": "ISP" },
      "root": { "label": "Root server", "sub": "biết mọi TLD", "tag": "DNS" },
      "tld": { "label": "TLD .example", "sub": "biết ai quản shop.example", "tag": "DNS" },
      "auth": { "label": "ns1.shop.example", "sub": "authoritative", "tag": "DNS" }
    },
    "edges": { "a-r": "câu hỏi", "r-a": "câu trả lời", "r-root": "hỏi", "root-r": "referral", "r-tld": "hỏi", "tld-r": "referral", "r-auth": "hỏi", "auth-r": "câu trả lời" },
    "steps": [
      {
        "title": "Một câu hỏi tới một resolver",
        "text": [
          "Ana gõ shop.example. Laptop của cô chỉ chạy một <b>stub resolver</b> nhỏ xíu: nó gửi một câu hỏi tới recursive resolver mà mạng đã cấp cho cô, rồi chờ.",
          "Chưa có gì được cache ở đâu cả."
        ],
        "metrics": [ { "label": "Cache", "value": "trống" }, { "label": "Đã trôi qua", "value": "5 ms" } ],
        "flows": [ "shop.example A?" ]
      },
      {
        "title": "Root chỉ tới TLD",
        "text": [
          "Resolver bắt đầu từ đỉnh. Một <b>root server</b> không biết shop.example, nhưng biết ai quản mọi top-level domain.",
          "Nó trả lời bằng một referral: \"hỏi các server .example đi, đây là tên và địa chỉ của chúng\"."
        ],
        "metrics": [ { "label": "Đã trôi qua", "value": "35 ms" } ],
        "flows": [ "shop.example?", "tới .example" ]
      },
      {
        "title": "TLD chỉ tới server của shop",
        "text": [
          "<b>TLD server</b> của .example cũng không giữ địa chỉ của shop. Nó biết shop đã đăng ký name server nào: ns1.shop.example, ở 203.0.113.53.",
          "Thêm một referral, xuống một cấp."
        ],
        "metrics": [ { "label": "Đã trôi qua", "value": "65 ms" } ],
        "flows": [ "shop.example?", "hỏi ns1" ]
      },
      {
        "title": "Authoritative server trả lời",
        "text": [
          "ns1.shop.example là <b>authoritative</b>: chính nó giữ các bản ghi của shop. Nó trả về bản ghi A (IPv4) 203.0.113.10, và bản ghi AAAA (IPv6) 2001:db8::10 nếu được hỏi.",
          "Đây là câu trả lời thật đầu tiên."
        ],
        "metrics": [ { "label": "Đã trôi qua", "value": "95 ms" } ],
        "flows": [ "shop.example A?", "203.0.113.10" ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Bốn server, một câu trả lời",
        "text": [
          "Resolver đưa Ana địa chỉ và giữ một bản sao. Laptop của cô giờ có thể mở kết nối tới 203.0.113.10.",
          "Resolver đã đi hết quãng đường: đó là ý nghĩa của <b>recursive</b>. Ana chỉ hỏi một lần."
        ],
        "takeaway": "Root → TLD → authoritative: mỗi server chỉ tới server tiếp theo cho tới khi có một server biết.",
        "subs": { "res": "198.51.100.53 · đã cache" },
        "metrics": [ { "label": "Tổng", "value": "~100 ms" }, { "label": "Số server tham gia", "value": "4" } ],
        "flows": [ "203.0.113.10" ]
      }
    ],
    "quiz": [
      {
        "q": "Một resolver với cache trống tra api.bank.example. Server nào thật sự trả về địa chỉ IP?",
        "options": [ "Một root server", "TLD server .example", "Authoritative name server của bank.example", "Laptop của Ana" ],
        "why": "Root server và TLD server chỉ chỉ resolver xuống dưới. Authoritative server của zone mới tự giữ bản ghi."
      },
      {
        "q": "Một referral từ root server chứa gì?",
        "options": [
          "Địa chỉ IP cuối cùng",
          "Tên và địa chỉ của các server ở cấp tiếp theo bên dưới",
          "Một lỗi, vì root không biết tên đó"
        ],
        "why": "Referral nghĩa là \"tôi không biết, nhưng các server này chịu trách nhiệm phần đó của tên\". Resolver đi theo nó."
      }
    ]
  },
  "dns-ttl": {
    "title": "Cache và TTL",
    "summary": "shop.example chuyển sang server mới: với TTL một ngày, một số khách vẫn tới địa chỉ cũ suốt một ngày; hạ TTL xuống 300 s trước giúp việc chuyển chỉ mất vài phút.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "hỏi trước" },
      "ben": { "label": "Ben", "sub": "một giờ sau" },
      "res": { "label": "Cache resolver", "sub": "trống", "tag": "resolver" },
      "auth": { "label": "ns1.shop.example", "sub": "A 203.0.113.10 · TTL 86.400", "tag": "DNS" },
      "old": { "label": "Server cũ", "sub": "203.0.113.10", "tag": "server" },
      "new": { "label": "Server mới", "sub": "198.51.100.20", "tag": "server" }
    },
    "edges": { "ana-r": "tra cứu", "ben-r": "tra cứu", "r-auth": "hỏi", "ana-old": "HTTPS", "ben-new": "HTTPS" },
    "steps": [
      {
        "title": "Mỗi câu trả lời đi kèm một TTL",
        "text": [
          "Ana tra shop.example. Authoritative server trả lời 203.0.113.10 với <b>TTL</b> (time to live) là 86.400 giây: một ngày.",
          "TTL cho mọi resolver biết nó được dùng lại câu trả lời đó bao lâu mà không cần hỏi lại."
        ],
        "subs": { "res": "A 203.0.113.10 · còn 86.400 s" },
        "metrics": [ { "label": "TTL", "value": "86.400 s = 1 ngày" } ],
        "flows": [ "shop.example?", "hỏi", "A + TTL" ]
      },
      {
        "title": "Cache hit: không phải đi lên trên",
        "text": [
          "Một giờ sau Ben hỏi cùng resolver. Nó vẫn còn câu trả lời, còn 82.800 s, và trả lời trong khoảng 2 ms.",
          "<b>Cache hit</b> này không bao giờ chạm tới authoritative server. Nhờ cache mà DNS trả lời được hàng tỷ lượt tra mỗi ngày."
        ],
        "subs": { "res": "A 203.0.113.10 · còn 82.800 s" },
        "metrics": [ { "label": "Thời gian trả lời", "value": "2 ms" }, { "label": "Query lên trên", "value": "0" } ],
        "flows": [ "shop.example?", "từ cache" ]
      },
      {
        "title": "Shop chuyển đi; cache không biết",
        "text": [
          "Shop chuyển sang server mới, 198.51.100.20, và cập nhật bản ghi. Resolver vẫn giữ câu trả lời cũ thêm tới 23 giờ nữa và cứ thế đưa nó ra.",
          "Sự lan chậm này là thứ người ta gọi là <b>DNS propagation</b>: thực ra là các cache hết hạn dần."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 86.400", "res": "A 203.0.113.10 (cũ)" },
        "metrics": [ { "label": "Cũ tối đa", "value": "24 h" } ],
        "flows": [ "IP cũ", "tới IP cũ" ]
      },
      {
        "title": "Cách sửa: hạ TTL trước",
        "text": [
          "Làm theo thứ tự. Một ngày trước khi chuyển, đặt TTL là 300 s và <b>chờ hết TTL cũ</b> để mọi cache giữ TTL ngắn.",
          "Rồi đổi địa chỉ. Cache nào cũng chỉ chậm tối đa 5 phút, và Ben tới được server mới."
        ],
        "subs": { "auth": "A 198.51.100.20 · TTL 300", "res": "A 198.51.100.20 · còn 300 s" },
        "metrics": [ { "label": "TTL", "value": "300 s" }, { "label": "Cũ tối đa", "value": "5 phút" } ],
        "flows": [ "làm mới", "IP mới", "tới IP mới" ]
      },
      {
        "title": "TTL ngắn tốn query",
        "text": [
          "Với 300 s, mỗi resolver bận rộn hỏi lại mỗi 5 phút: tới 288 lần một ngày thay vì một lần, và một số khách phải chờ một lượt tra mới.",
          "Nên kế hoạch thường thấy là hạ TTL <b>tạm thời</b> quanh lúc thay đổi, rồi nâng lại lên hàng giờ."
        ],
        "takeaway": "Một thay đổi mất tối đa bằng TTL cũ để tới mọi người. Hạ nó xuống trước khi chuyển.",
        "metrics": [ { "label": "TTL 86.400", "value": "1 query/ngày" }, { "label": "TTL 300", "value": "288 query/ngày" } ],
        "flows": [ "mỗi 5 phút" ]
      }
    ],
    "quiz": [
      {
        "q": "Một bản ghi có TTL 3.600 s. Bạn đổi IP lúc 10:00. Một resolver đã cache câu trả lời cũ lúc 09:50. Nó còn có thể trả IP cũ tới khi nào?",
        "options": [ "10:00", "10:50", "11:00", "Mãi mãi, tới khi khởi động lại" ],
        "why": "Bản cache sống một TTL tính từ lúc được lấy về: 09:50 + 1 giờ = 10:50."
      },
      {
        "q": "Bạn hạ TTL từ 1 ngày xuống 300 s và chuyển server 10 phút sau. Vì sao một số người dùng vẫn tới server cũ hàng giờ?",
        "options": [
          "Trình duyệt bỏ qua TTL",
          "Các cache lấy bản ghi trước khi thay đổi vẫn giữ TTL 1 ngày cũ",
          "300 s quá ngắn nên không hợp lệ"
        ],
        "why": "TTL ngắn mới chỉ có hiệu lực khi cache lấy lại bản ghi. Bạn phải chờ hết TTL cũ trước khi TTL thấp có mặt ở khắp nơi."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing và DNSSEC",
    "summary": "Mallory trên Wi-Fi quán cà phê giả một câu trả lời DNS cho shop.example; DNSSEC cho resolver từ chối bản ghi giả, và DNS over HTTPS bảo vệ chặng từ laptop của Ana.",
    "nodes": {
      "ana": { "label": "Laptop của Ana", "sub": "Wi-Fi quán cà phê" },
      "wifi": { "label": "Wi-Fi quán", "sub": "dùng chung, mở", "tag": "mạng" },
      "res": { "label": "Resolver", "sub": "198.51.100.53", "tag": "DNS" },
      "auth": { "label": "DNS shop.example", "sub": "thật: 203.0.113.10", "tag": "DNS" },
      "mal": { "label": "Mallory", "sub": "cùng Wi-Fi quán", "tag": "kẻ tấn công" },
      "chain": { "label": "Chuỗi DNSSEC", "sub": "root → .example → shop" }
    },
    "edges": { "a-w": "query", "w-r": "query", "r-auth": "query", "m-a": "trả lời giả", "m-r": "trả lời giả", "c-r": "xác minh" },
    "steps": [
      {
        "title": "Một query DNS trơn, công khai",
        "text": [
          "Ana đang dùng Wi-Fi quán cà phê và tra shop.example. DNS cổ điển là một packet UDP không mã hóa mỗi chiều.",
          "Laptop của cô chọn một <b>transaction ID</b> 16 bit ngẫu nhiên và một port nguồn, và nhận reply đầu tiên khớp với chúng."
        ],
        "metrics": [ { "label": "Mã hóa", "value": "không" }, { "label": "Transaction ID", "value": "16 bit" } ],
        "flows": [ "id 0x5c21", "id 0x5c21", "A?" ]
      },
      {
        "title": "Mallory trả lời trước",
        "text": [
          "Mallory, trên cùng Wi-Fi, thấy query, kể cả ID. Cô trả lời ngay shop.example = 192.0.2.66, server của chính cô, và nhanh hơn câu trả lời thật hàng chục mili giây.",
          "Laptop của Ana chấp nhận nó. Đó là <b>DNS spoofing</b>."
        ],
        "subs": { "ana": "shop.example = 192.0.2.66 ✗" },
        "flows": [ "id 0x5c21", "192.0.2.66" ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Đầu độc cả một cache",
        "text": [
          "Mallory cũng có thể nhắm vào resolver: gửi cho nó một loạt câu trả lời giả, đoán ID và port, trong lúc nó chờ câu trả lời thật. Trúng một lần là bản giả nằm trong cache suốt TTL.",
          "<b>Cache poisoning</b> đó đánh lừa mọi người dùng resolver."
        ],
        "subs": { "res": "đã cache: 192.0.2.66 ✗" },
        "metrics": [ { "label": "Lượt đoán", "value": "hàng nghìn" }, { "label": "Nạn nhân", "value": "mọi người dùng" } ],
        "flows": [ "đoán" ]
      },
      {
        "title": "DNSSEC: bản ghi có chữ ký",
        "text": [
          "Với <b>DNSSEC</b> shop ký các bản ghi của mình. Zone .example bảo chứng cho khóa của shop, và root bảo chứng cho .example.",
          "Một resolver có xác thực kiểm tra chuỗi đó lên tới khóa root mà nó tin. Bản ghi của Mallory không có chữ ký hợp lệ, nên bị vứt đi."
        ],
        "takeaway": "DNSSEC chứng minh câu trả lời là thật. Nó không che giấu câu trả lời.",
        "subs": { "res": "xác thực · 203.0.113.10 ✓" },
        "flows": [ "giả", "kiểm chữ ký" ],
        "callout": "không có chữ ký hợp lệ → từ chối"
      },
      {
        "title": "Chặng ở quán: DNS over HTTPS",
        "text": [
          "Resolver giờ đã xác thực, nhưng chặng từ laptop của Ana vẫn là UDP trơn. <b>DNS over HTTPS</b> đặt các query của cô vào trong một kết nối TLS tới resolver.",
          "Mallory không đọc được cũng không giả được chúng, và quán không thấy Ana tra những tên nào."
        ],
        "takeaway": "DNSSEC: câu trả lời có thật không? DoH: mạng có thấy hay sửa được nó không? Hai vấn đề khác nhau.",
        "subs": { "ana": "shop.example = 203.0.113.10 ✓", "wifi": "chỉ thấy TLS" },
        "labels": { "a-w": "HTTPS :443", "w-r": "HTTPS :443" },
        "flows": [ "đã mã hóa", "đã mã hóa", "giả ✗" ],
        "callout": "không đọc hay giả được TLS"
      }
    ],
    "quiz": [
      {
        "q": "Một công ty triển khai DNSSEC trên zone của mình. Điều đó ngăn được gì?",
        "options": [
          "Wi-Fi quán cà phê thấy nhân viên tra những tên nào",
          "Resolver có xác thực chấp nhận bản ghi giả cho zone đó",
          "Mọi trang phishing",
          "Tra DNS chậm"
        ],
        "why": "DNSSEC thêm chữ ký mà resolver có xác thực kiểm tra. Nó không mã hóa query; đó là việc của DoH hay DoT."
      },
      {
        "q": "Vì sao transaction ID ngẫu nhiên + port nguồn ngẫu nhiên làm cache poisoning từ bên ngoài đường đi khó hơn?",
        "options": [
          "Kẻ tấn công phải đoán cả hai giá trị để khớp với query thật",
          "Nó mã hóa câu trả lời",
          "Nó rút ngắn TTL"
        ],
        "why": "Reply giả chỉ có tác dụng nếu khớp ID và port của query. Ngẫu nhiên hóa cả hai nhân số lượt đoán cần thiết lên."
      }
    ]
  }
});
