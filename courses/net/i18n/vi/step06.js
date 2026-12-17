// Tiếng Việt: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Port và socket",
    "summary": "Laptop của Ana chạy cùng lúc trình duyệt, game và app mail: địa chỉ IP đưa packet tới laptop, số port đưa mỗi packet tới đúng chương trình.",
    "nodes": {
      "web": { "label": "Trình duyệt", "sub": "shop.example" },
      "game": { "label": "Game", "sub": "trận đang đấu" },
      "mail": { "label": "App mail", "sub": "xem hộp thư" },
      "os": { "label": "Network stack của OS", "sub": "một địa chỉ IP", "tag": "kernel" },
      "shop": { "label": "Web server", "sub": "203.0.113.10", "tag": "server" },
      "gsrv": { "label": "Game server", "sub": "198.51.100.7", "tag": "server" },
      "msrv": { "label": "Mail server", "sub": "203.0.113.25", "tag": "server" }
    },
    "edges": { "o-s": "TCP", "o-g": "UDP", "o-m": "TCP" },
    "groups": { "lap": "Laptop của Ana · 192.0.2.10" },
    "steps": [
      {
        "title": "Ba chương trình, một địa chỉ",
        "text": [
          "Laptop của Ana có một địa chỉ IP, 192.0.2.10. Lúc này trình duyệt, game và app mail đều đang nói chuyện với internet cùng lúc.",
          "IP đưa mọi packet tới laptop. Nhưng <b>chương trình</b> nào nên nhận từng packet?"
        ],
        "metrics": [ { "label": "Địa chỉ IP", "value": "1" }, { "label": "Chương trình online", "value": "3" } ],
        "flows": [ "packet", "packet", "packet" ]
      },
      {
        "title": "Server chờ ở các port quen thuộc",
        "text": [
          "<b>Port</b> là một số 16 bit (0–65535) đặt tên cho một chương trình trên máy. Server lắng nghe ở những số đã được thống nhất.",
          "HTTPS dùng 443 và mail IMAP bảo mật dùng 993. Server của game này đơn giản chọn 27015."
        ],
        "subs": { "shop": "203.0.113.10 :443", "gsrv": "198.51.100.7 :27015", "msrv": "203.0.113.25 :993" },
        "labels": { "o-s": "TCP :443", "o-g": "UDP :27015", "o-m": "TCP :993" },
        "metrics": [ { "label": "Kích thước port", "value": "16 bit" }, { "label": "HTTPS", "value": ":443" } ]
      },
      {
        "title": "Mỗi app được một port tạm",
        "text": [
          "Khi một app mở kết nối, OS cấp cho nó một <b>ephemeral port</b> còn trống trong một dải cao (49152–65535 theo quy định của IANA).",
          "Trình duyệt được 51000, game 51001, app mail 51002. Mỗi packet Ana gửi mang số đó làm port nguồn."
        ],
        "subs": { "web": "port 51000", "game": "port 51001", "mail": "port 51002" },
        "flows": [ ":51000", ":51001", ":51002" ]
      },
      {
        "title": "Port chọn chương trình",
        "text": [
          "Một reply từ mail server tới, gửi tới 192.0.2.10, port 51002. OS đọc port và chỉ đưa dữ liệu cho app mail.",
          "Việc phân packet đến cho các chương trình theo port gọi là <b>demultiplexing</b>."
        ],
        "takeaway": "IP tìm máy; port tìm chương trình.",
        "flows": [ "tới :51002", "thư mới" ],
        "callout": "dst port 51002 → App mail"
      },
      {
        "title": "Socket và 5-tuple của nó",
        "text": [
          "Đầu của chương trình trong một cuộc trò chuyện là một <b>socket</b>. OS phân biệt các socket bằng năm giá trị: IP nguồn, port nguồn, IP đích, port đích và giao thức.",
          "Mở tab trình duyệt thứ hai tới cùng shop thì chỉ port nguồn khác (51003), và vậy là đủ."
        ],
        "takeaway": "Đổi bất kỳ một trong năm giá trị là thành một kết nối khác.",
        "subs": { "web": "port 51000, 51003" },
        "metrics": [ { "label": "Giá trị mỗi kết nối", "value": "5" } ],
        "flows": [ "tab 1", "tab 2", ":51000", ":51003" ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "Laptop của Ben chạy hai cuộc gọi video tới cùng một server, cả hai qua UDP tới port 3478. OS của anh tách hai cuộc gọi bằng cách nào?",
        "options": [
          "Bằng port đích",
          "Bằng port nguồn mà mỗi cuộc gọi được cấp",
          "Bằng địa chỉ IP của server",
          "Không thể: mỗi server chỉ chạy được một cuộc gọi"
        ],
        "why": "IP đích, port đích và giao thức giống nhau, nên port nguồn là thứ làm hai 5-tuple khác nhau."
      },
      {
        "q": "Một packet tới 192.0.2.10 với port đích 993. Cái gì quyết định chương trình nào đọc nó?",
        "options": [
          "Router trước laptop",
          "Địa chỉ IP",
          "OS, nó tra socket gắn với port 993 (và phần còn lại của 5-tuple)"
        ],
        "why": "Router chỉ dùng địa chỉ IP. Khi packet đã tới máy, OS khớp port (và các giá trị khác trong tuple) với một socket."
      }
    ]
  },
  "udp": {
    "title": "UDP: gửi rồi hy vọng",
    "summary": "Cuộc gọi thoại và game của Ana gửi qua UDP: không handshake, không gửi lại, không thứ tự, và packet mất đơn giản bị bỏ qua vì packet tới trễ cũng vô dụng.",
    "nodes": {
      "ana": { "label": "Điện thoại Ana", "sub": "gọi thoại" },
      "net": { "label": "Internet", "sub": "best effort" },
      "ben": { "label": "Điện thoại Ben", "sub": "phát âm thanh" },
      "hdr": { "label": "UDP header · 8 byte", "sub": "src port · dst port · length · checksum" },
      "game": { "label": "Game server", "sub": "30 cập nhật / s", "tag": "server" }
    },
    "edges": { "a-n": "UDP", "n-b": "UDP", "g-a": "vị trí" },
    "steps": [
      {
        "title": "Không handshake: cứ gửi",
        "text": [
          "Ana gọi Ben. Điện thoại cô biến mỗi 20 ms âm thanh thành một <b>datagram</b> và gửi ngay qua UDP.",
          "Không thiết lập, không kết nối: packet đầu tiên đã chở giọng nói."
        ],
        "metrics": [ { "label": "Packet", "value": "50 / s" }, { "label": "Thời gian thiết lập", "value": "0 ms" } ],
        "flows": [ "#1", "#1" ]
      },
      {
        "title": "Một header nhỏ xíu",
        "text": [
          "<b>UDP header</b> chỉ có 8 byte: port nguồn, port đích, độ dài và checksum, mỗi cái 2 byte.",
          "Header của TCP ít nhất 20 byte. UDP thêm port và checksum vào IP, và không gì khác."
        ],
        "metrics": [ { "label": "UDP header", "value": "8 byte" }, { "label": "TCP header", "value": "≥ 20 byte" } ],
        "flows": [ "8 B + giọng nói" ]
      },
      {
        "title": "2% packet không bao giờ tới",
        "text": [
          "Mạng là <b>best effort</b>: nó có thể drop packet. Trong cuộc gọi này 2% bị mất, cứ năm mươi packet thì mất một.",
          "UDP không nhận ra và không gửi lại. App của Ben che mỗi khoảng trống 20 ms bằng cách làm mượt qua nó."
        ],
        "subs": { "ben": "trống: bỏ qua 20 ms" },
        "metrics": [ { "label": "Mất", "value": "2%" }, { "label": "Gửi lại", "value": "0" } ],
        "flows": [ "#7", "#8 mất", "#7" ]
      },
      {
        "title": "Trễ là vô dụng",
        "text": [
          "Sao không gửi lại? Điện thoại của Ben phát âm thanh với buffer chỉ khoảng 60 ms. Gửi lại cần một vòng đi về cộng timeout, nên nó sẽ tới khi thời điểm của nó đã phát qua rồi.",
          "Với âm thanh trực tiếp, packet tới <b>quá trễ</b> cũng tệ như packet bị mất."
        ],
        "takeaway": "Khi dữ liệu cũ không còn giá trị, gửi lại chỉ thêm độ trễ.",
        "flows": [ "#8 lần nữa?" ],
        "callout": "#8 lẽ ra tới từ 100 ms trước: bỏ đi"
      },
      {
        "title": "Cũng không có thứ tự: app quyết định",
        "text": [
          "UDP đưa datagram cho app theo bất kỳ thứ tự nào chúng tới. Game server gửi 30 cập nhật vị trí mỗi giây; nếu cập nhật 41 mất, cập nhật 42 thay thế nó 33 ms sau.",
          "App nào quan tâm thì tự thêm <b>số thứ tự</b> và bỏ qua mọi thứ cũ hơn cái đang có."
        ],
        "subs": { "ana": "gọi thoại + game" },
        "metrics": [ { "label": "Cập nhật mỗi", "value": "33 ms" } ],
        "flows": [ "vị trí 41", "vị trí 42" ]
      },
      {
        "title": "Nơi UDP thắng",
        "text": [
          "UDP hợp với câu hỏi ngắn và dữ liệu trực tiếp: một query <b>DNS</b> là một datagram đi và một datagram về, và app chỉ việc hỏi lại nếu timeout. Gọi thoại, gọi video và game dùng nó vì mới quan trọng hơn đủ."
        ],
        "takeaway": "UDP: port và checksum. Thứ tự, gửi lại và điều tốc là việc của app.",
        "flows": [ "giọng nói", "giọng nói", "vị trí 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Một stream thể thao trực tiếp qua UDP mất frame 900. Người xem đang ở frame 960. Player nên làm gì?",
        "options": [
          "Yêu cầu server gửi lại frame 900",
          "Tạm dừng tới khi frame 900 tới",
          "Bỏ qua và tiếp tục phát các frame mới nhất",
          "Chuyển sang UDP header lớn hơn"
        ],
        "why": "Frame 900 đã là quá khứ. Với dữ liệu trực tiếp, bỏ qua một khoảng trống tốn ít hơn là chờ gửi lại."
      },
      {
        "q": "UDP header lớn bao nhiêu?",
        "options": [ "8 byte", "20 byte", "40 byte" ],
        "why": "Bốn trường 2 byte: port nguồn, port đích, độ dài, checksum. TCP cần ít nhất 20 byte."
      }
    ]
  },
  "tcp-handshake": {
    "title": "Three-way handshake của TCP",
    "summary": "Laptop của Ana ở Lima mở một kết nối TCP tới server ở Virginia, cách 120 ms: ba segment, một vòng đi về, trước khi có một byte dữ liệu nào.",
    "nodes": {
      "ana": { "label": "Laptop của Ana", "sub": "Lima" },
      "srv": { "label": "shop.example", "sub": "Virginia · :443" },
      "tl": { "label": "Dòng thời gian", "sub": "t = 0 ms" }
    },
    "edges": { "a-s": "tới server", "s-a": "tới Ana" },
    "steps": [
      {
        "title": "Lima tới Virginia: 120 ms đi về",
        "text": [
          "Ana muốn lấy một trang từ server ở Virginia. Mỗi chiều packet mất khoảng 60 ms, nên một <b>round trip time</b> (RTT) là 120 ms.",
          "TCP sẽ không gửi dữ liệu cho tới khi cả hai bên đồng ý là có một kết nối."
        ],
        "metrics": [ { "label": "RTT", "value": "120 ms" }, { "label": "Một chiều", "value": "60 ms" } ]
      },
      {
        "title": "SYN: \"nói chuyện nhé, tôi bắt đầu từ 8152\"",
        "text": [
          "Laptop của Ana gửi một segment <b>SYN</b>. Nó mang số thứ tự ban đầu của cô, một giá trị 32 bit ngẫu nhiên; ở đây là số minh họa 8152.",
          "Số bắt đầu ngẫu nhiên ngăn các segment lạc từ kết nối cũ, hay một kẻ tấn công mù, lọt vừa vào."
        ],
        "subs": { "tl": "t = 60 ms: SYN tới" },
        "labels": { "a-s": "SYN" },
        "flows": [ "SYN seq=8152" ],
        "callout": "SYN, seq = 8152 (minh họa; số thật là ngẫu nhiên)"
      },
      {
        "title": "SYN-ACK: \"nhận rồi, tôi bắt đầu từ 30117\"",
        "text": [
          "Server trả lời bằng một segment <b>SYN-ACK</b>: số bắt đầu ngẫu nhiên của nó (minh họa 30117) và ack = 8153, nghĩa là \"tôi đã nhận SYN của bạn, gửi byte 8153 tiếp nhé\".",
          "Nó tới Ana 120 ms sau khi cô bắt đầu."
        ],
        "subs": { "tl": "t = 120 ms: SYN-ACK tới" },
        "labels": { "s-a": "SYN-ACK" },
        "flows": [ "SYN-ACK" ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, và dữ liệu theo ngay sau",
        "text": [
          "Ana gửi <b>ACK</b> cuối cùng (ack = 30118) và có thể đặt request của mình vào cùng chuyến đó. Handshake tốn trọn một RTT trước khi có dữ liệu nào di chuyển.",
          "Request tới lúc 180 ms; byte reply đầu tiên tới Ana lúc 240 ms."
        ],
        "takeaway": "Một kết nối TCP mới tốn một vòng đi về trước khi có dữ liệu.",
        "subs": { "tl": "t = 240 ms: byte reply đầu" },
        "labels": { "a-s": "ACK + request", "s-a": "dữ liệu" },
        "metrics": [ { "label": "Handshake", "value": "120 ms" }, { "label": "Byte reply đầu", "value": "240 ms" } ],
        "flows": [ "ACK + GET", "trang" ]
      },
      {
        "title": "Đóng: mỗi chiều một FIN",
        "text": [
          "Khi Ana xong, mỗi bên gửi một <b>FIN</b> (\"tôi không còn dữ liệu\") và bên kia ACK nó: tối đa bốn segment, thường là ba khi một ACK đi chung với FIN.",
          "Bên đóng trước chờ một lúc ngắn ở TIME-WAIT để các segment lạc tới trễ chết hẳn."
        ],
        "takeaway": "Mở: SYN, SYN-ACK, ACK. Đóng: mỗi chiều một FIN và một ACK.",
        "subs": { "tl": "đã đóng · Ana ở TIME-WAIT" },
        "labels": { "a-s": "FIN", "s-a": "ACK, FIN" },
        "flows": [ "FIN", "ACK + FIN" ]
      }
    ],
    "quiz": [
      {
        "q": "Một điện thoại ở Madrid mở kết nối TCP mới tới server cách 80 ms (đi về) và gửi request ngay sau handshake. Sớm nhất khi nào byte đầu tiên của reply tới?",
        "options": [ "80 ms", "160 ms", "240 ms", "40 ms" ],
        "why": "Một RTT cho SYN/SYN-ACK, rồi một RTT cho request và reply: 2 × 80 ms = 160 ms (bỏ qua thời gian server)."
      },
      {
        "q": "Vì sao mỗi bên chọn số thứ tự ban đầu ngẫu nhiên thay vì bắt đầu từ 0?",
        "options": [
          "Để nén header",
          "Để segment từ kết nối cũ hay từ kẻ tấn công mù khó lọt vừa kết nối mới",
          "Để handshake nhanh hơn"
        ],
        "why": "Segment chỉ được nhận nếu số thứ tự của nó rơi vào cửa sổ mong đợi. Điểm bắt đầu ngẫu nhiên khiến segment cũ hoặc giả mạo gần như luôn trượt."
      }
    ]
  }
});
