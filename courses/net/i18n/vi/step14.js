// Tiếng Việt: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewall theo dõi kết nối",
    "summary": "Router nhà cho vào reply của các kết nối Ana đã mở, drop lượt quét port 22 của người lạ, và chỉ mở SSH cho một địa chỉ tin cậy.",
    "nodes": {
      "laptop": { "label": "Laptop của Ana", "sub": "192.168.1.20" },
      "nas": { "label": "NAS ở nhà", "sub": "SSH trên port 22" },
      "fw": { "label": "Router nhà", "sub": "ra: cho · vào: cấm", "tag": "firewall" },
      "table": { "label": "Bảng kết nối", "sub": "(trống)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "office": { "label": "Ana ở chỗ làm", "sub": "192.0.2.10" },
      "mallory": { "label": "Mallory", "sub": "198.51.100.66", "tag": "kẻ tấn công" }
    },
    "edges": { "l-f": "ra", "f-s": "TCP :443", "f-t": "ghi lại", "m-f": "SYN :22", "o-f": "SSH :22", "f-n": "được cho" },
    "groups": { "home": "Mạng nhà" },
    "steps": [
      {
        "title": "Bắt đầu từ \"cấm\"",
        "text": [
          "Router nhà của Ana cũng là một firewall. Chính sách của nó gói trong một dòng: mọi thứ từ bên trong được đi ra, không gì từ bên ngoài được vào.",
          "Nửa sau đó là <b>default deny</b>: packet bị drop trừ khi có luật nào đó cho phép."
        ],
        "metrics": [ { "label": "Đi ra", "value": "cho" }, { "label": "Đi vào", "value": "cấm" } ],
        "flows": [ "SYN" ]
      },
      {
        "title": "Đi ra thì ghi lại kết nối",
        "text": [
          "Ana mở shop.example. Khi SYN của cô rời đi, firewall ghi kết nối vào <b>bảng kết nối</b>: địa chỉ và port của cô, địa chỉ và port của trang, giao thức, trạng thái."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 TCP" },
        "flows": [ "SYN", "SYN", "mục mới" ]
      },
      {
        "title": "Reply khớp một mục, nên được vào",
        "text": [
          "SYN-ACK của trang và mọi packet sau đó tới từ bên ngoài. Đi vào bị cấm theo mặc định, nhưng những packet này khớp đúng mục trong bảng, nên được qua.",
          "Đó là thứ làm firewall <b>stateful</b>: nó quyết định dựa trên những gì nó nhớ, không chỉ packet trước mặt."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED" },
        "flows": [ "SYN-ACK", "khớp", "SYN-ACK" ]
      },
      {
        "title": "Lượt quét không thấy gì",
        "text": [
          "Mallory quét internet tìm SSH và gửi một SYN tới địa chỉ public của Ana ở port 22. Không mục nào khớp: không ai bên trong bắt đầu việc này.",
          "Cũng không có luật nào cho phép, nên firewall <b>drop</b> nó mà không trả lời. Với Mallory, địa chỉ đó trông như trống."
        ],
        "metrics": [ { "label": "Kết quả quét", "value": "không trả lời" } ],
        "flows": [ "SYN :22", "không khớp" ],
        "callout": "→ :22 · không có mục, không có luật: drop"
      },
      {
        "title": "Mở một cửa, cho một địa chỉ",
        "text": [
          "Ana muốn SSH vào NAS từ chỗ làm. Cô thêm một <b>luật</b> theo port và địa chỉ: chỉ cho TCP 22 từ 192.0.2.10, chuyển tới NAS.",
          "Văn phòng của cô đi qua được. Mallory, từ bất kỳ địa chỉ nào khác, vẫn bị drop."
        ],
        "takeaway": "Stateful firewall cho vào reply của những gì bạn đã mở, cộng với chỉ những gì một luật nêu tên. Mọi thứ khác bị drop.",
        "subs": { "fw": "cho tcp/22 từ 192.0.2.10" },
        "flows": [ "SSH", "SSH", "SYN :22" ]
      }
    ],
    "quiz": [
      {
        "q": "Laptop của Ben sau một stateful firewall stream nhạc qua UDP. Vì sao packet nhạc vào được, dù đi vào bị cấm?",
        "options": [
          "UDP không bao giờ bị lọc",
          "Firewall đã ghi lại luồng UDP đi ra của anh và cho vào packet khớp với nó",
          "Server nhạc mặc định nằm trong danh sách cho phép",
          "Firewall chỉ lọc TCP port 22"
        ],
        "why": "Stateful firewall cũng theo dõi luồng UDP: một packet đi ra tạo một mục, và reply từ địa chỉ và port đó khớp với nó cho tới khi hết hạn."
      },
      {
        "q": "Một luật cho TCP 443 từ bất kỳ đâu tới web server, và default deny phủ phần còn lại. Packet đi vào nào bị drop?",
        "options": [
          "SYN tới port 443 từ 198.51.100.5",
          "SYN tới port 3306 (MySQL) từ 198.51.100.5",
          "Reply cho một kết nối mà web server đã mở",
          "SYN tới port 443 từ 203.0.113.9"
        ],
        "why": "Port 3306 không khớp luật nào và không có kết nối nào, nên default deny drop nó."
      }
    ]
  },
  "dos-floods": {
    "title": "Tấn công từ chối dịch vụ bằng flood",
    "summary": "Một game server bị đánh gục hai lần: SYN flood làm đầy bảng kết nối half-open cho tới khi SYN cookie sửa được, rồi một đợt DNS amplification làm đầy link cho tới khi scrubbing phía trên hấp thụ nó.",
    "nodes": {
      "players": { "label": "Người chơi", "sub": "5.000 online" },
      "bots": { "label": "Botnet", "sub": "20.000 host", "tag": "kẻ tấn công" },
      "server": { "label": "Game server", "sub": "203.0.113.40" },
      "table": { "label": "Bảng half-open", "sub": "12 / 1.024 chỗ" },
      "dns": { "label": "Open DNS resolver", "sub": "trả lời bất kỳ ai" },
      "scrub": { "label": "Mạng scrubbing", "sub": "anycast, nhiều site" }
    },
    "edges": { "p-s": "chơi", "b-s": "SYN flood", "s-t": "half-open", "b-d": "query nhỏ xíu", "d-s": "trả lời khổng lồ", "d-x": "trả lời khổng lồ", "p-x": "chơi", "x-s": "chỉ sạch" },
    "steps": [
      {
        "title": "Một buổi tối bình thường",
        "text": [
          "Một game server phục vụ 5.000 người chơi. Mỗi người đăng nhập qua TCP, nên mọi kết nối mới bắt đầu bằng SYN, SYN-ACK, ACK quen thuộc.",
          "Giữa SYN-ACK và ACK cuối cùng, server giữ một ghi chú về kết nối <b>half-open</b>. Nó có chỗ cho 1.024 kết nối như vậy."
        ],
        "metrics": [ { "label": "Người chơi", "value": "5.000" }, { "label": "Half-open", "value": "12 / 1.024" }, { "label": "Link", "value": "10 Gbit/s" } ],
        "flows": [ "SYN", "ghi chú" ]
      },
      {
        "title": "SYN flood: lấp bảng bằng bóng ma",
        "text": [
          "Botnet của Mallory gửi 100.000 SYN mỗi giây từ địa chỉ giả. Server trả lời từng cái và chờ một ACK không bao giờ tới.",
          "Trong chưa tới một giây cả 1.024 chỗ đầy. SYN của người chơi thật không còn chỗ và bị drop. Đó là <b>SYN flood</b>."
        ],
        "subs": { "table": "1.024 / 1.024 chỗ" },
        "metrics": [ { "label": "Flood", "value": "100.000 SYN/s" }, { "label": "Half-open", "value": "1.024 / 1.024" } ],
        "flows": [ "SYN (giả)", "đầy", "SYN" ]
      },
      {
        "title": "SYN cookie: không nhớ gì cả",
        "text": [
          "Với <b>SYN cookie</b> server không giữ ghi chú nào. Nó gói chi tiết kết nối, ký bằng một bí mật, vào số thứ tự của SYN-ACK.",
          "ACK của người chơi thật mang số đó về, nên lúc đó server dựng lại được kết nối. SYN giả không tốn của nó chút bộ nhớ nào."
        ],
        "subs": { "table": "lưu 0 · trạng thái nằm trong cookie" },
        "metrics": [ { "label": "Half-open đã lưu", "value": "0" }, { "label": "Người chơi", "value": "đang đăng nhập" } ],
        "flows": [ "SYN (giả)", "ACK + cookie" ]
      },
      {
        "title": "Amplification: mượn băng thông của người khác",
        "text": [
          "Tiếp theo Mallory gửi các query DNS nhỏ, khoảng 60 byte, tới các open resolver, với địa chỉ nguồn giả là của game server.",
          "Mỗi resolver gửi câu trả lời 3.000 byte tới server: gấp khoảng 50 lần. Đó là <b>amplification</b>. Các server memcached bị lạm dụng từng đạt tới hàng chục nghìn lần."
        ],
        "subs": { "server": "link đầy 100%" },
        "metrics": [ { "label": "Mallory gửi", "value": "1 Gbit/s" }, { "label": "Tới nơi", "value": "~50 Gbit/s" } ],
        "flows": [ "60 B, từ .40", "3 KB" ]
      },
      {
        "title": "Hấp thụ nó ở phía trên",
        "text": [
          "Link đã đầy trước khi server thấy một packet nào, nên phòng thủ phải đặt ở phía trên. Một <b>mạng scrubbing</b> công bố địa chỉ của server bằng anycast từ nhiều site.",
          "Mỗi site nhận một phần của đợt flood, drop các câu trả lời DNS không ai hỏi, và chỉ chuyển tiếp traffic game sạch."
        ],
        "takeaway": "Flood vắt kiệt một bảng hoặc một link. Đừng giữ trạng thái cho người lạ (SYN cookie) và hấp thụ khối lượng ở phía trên.",
        "subs": { "server": "link dùng 3%" },
        "metrics": [ { "label": "Đã hấp thụ", "value": "50 Gbit/s" }, { "label": "Tới server", "value": "0,3 Gbit/s" } ],
        "flows": [ "3 KB", "chơi", "sạch" ]
      }
    ],
    "quiz": [
      {
        "q": "Vì sao tấn công amplification cần giả địa chỉ nguồn?",
        "options": [
          "Để giấu botnet khỏi antivirus",
          "Để các reply lớn đi tới nạn nhân thay vì quay về kẻ tấn công",
          "Vì DNS từ chối địa chỉ thật",
          "Để làm packet nhỏ hơn"
        ],
        "why": "UDP không có handshake, nên resolver trả lời bất kỳ địa chỉ nguồn nào query tự nhận. Giả địa chỉ của nạn nhân sẽ gửi các câu trả lời đã khuếch đại tới đó."
      },
      {
        "q": "Một server bị SYN flood vẫn dư CPU và băng thông, nhưng người dùng mới không kết nối được. Cái gì đã đầy?",
        "options": [ "Đĩa", "Bảng kết nối half-open", "DNS cache", "TLS session cache" ],
        "why": "Mỗi SYN giả giữ một chỗ trong lúc server chờ một ACK không bao giờ tới. SYN cookie tránh hẳn việc lưu những chỗ đó."
      }
    ]
  }
});
