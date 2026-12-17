// Tiếng Việt: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Khi server có tin mới: polling, long polling, SSE",
    "summary": "Một trang theo dõi giao hàng với 10.000 người xem chuyển từ hỏi mỗi 5 giây sang một stream mở mà server ghi vào.",
    "nodes": {
      "ana": { "label": "Trình duyệt Ana", "sub": "theo dõi đơn #881" },
      "server": { "label": "Server theo dõi", "sub": "10.000 người xem" },
      "courier": { "label": "App shipper", "sub": "vị trí mới mỗi phút" }
    },
    "edges": { "a-s": "GET /status", "s-a": "không đổi", "c-s": "vị trí" },
    "steps": [
      {
        "title": "Polling: \"có gì mới không?\" mỗi 5 s",
        "text": [
          "Ana theo dõi gói hàng. Trang dùng <b>polling</b>: mỗi 5 giây nó gửi một request mới và hỏi trạng thái.",
          "Shipper chỉ dời ghim mỗi phút một lần, nên cứ 12 câu trả lời thì 11 câu nói \"không đổi\". Với 10.000 người xem là 2.000 request mỗi giây, phần lớn lãng phí."
        ],
        "metrics": [ { "label": "Request", "value": "2.000 / s" }, { "label": "Có tin mới", "value": "1 trên 12" } ],
        "flows": [ "GET", "không đổi" ]
      },
      {
        "title": "Tin mới chờ lần poll tiếp theo",
        "text": [
          "Khi shipper gửi vị trí, server không báo được cho Ana. Nó phải chờ request tiếp theo của cô tới, trễ tới 5 s (trung bình 2,5 s).",
          "Poll mỗi 1 s sẽ giảm thời gian chờ, nhưng nhân tải lên năm: 10.000 request mỗi giây. Sự đánh đổi đó là <b>thuế polling</b>."
        ],
        "labels": { "s-a": "vị trí mới" },
        "metrics": [ { "label": "Độ trễ", "value": "tới 5 s" }, { "label": "Poll mỗi 1 s", "value": "10.000 / s" } ],
        "flows": [ "vị trí", "GET", "vị trí mới" ]
      },
      {
        "title": "Long polling: giữ request mở",
        "text": [
          "Với <b>long polling</b> server không trả lời \"không đổi\". Nó giữ request mở cho tới khi có tin mới, hoặc tới một timeout như 30 s.",
          "Ngay khi Ana nhận câu trả lời, trang của cô hỏi lại. Tin mới tới gần như tức thì, và request giảm xuống khoảng 330 mỗi giây."
        ],
        "labels": { "a-s": "GET, được giữ" },
        "metrics": [ { "label": "Request", "value": "~330 / s" }, { "label": "Độ trễ", "value": "~0 s" } ],
        "flows": [ "GET (giữ)", "vị trí", "vị trí mới" ],
        "callout": "10.000 request đang chờ · trả lời khi có tin hoặc sau 30 s"
      },
      {
        "title": "Server-Sent Events: một response không bao giờ kết thúc",
        "text": [
          "Với <b>Server-Sent Events</b> (SSE) trình duyệt gửi một GET và server trả lời bằng <code>text/event-stream</code>, rồi cứ thế ghi tiếp.",
          "Mỗi event là vài dòng text với <code>id</code> và <code>data</code>. Mỗi người xem một request, suốt thời gian trang còn mở."
        ],
        "labels": { "a-s": "GET, một lần", "s-a": "event stream" },
        "metrics": [ { "label": "Request", "value": "1 mỗi người xem" }, { "label": "Stream đang mở", "value": "10.000" } ],
        "flows": [ "vị trí", "id: 41", "id: 42" ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "Kết nối rớt: tiếp tục từ chỗ đã dừng",
        "text": [
          "Tàu của Ana vào đường hầm và stream bị đứt. EventSource của trình duyệt tự kết nối lại vài giây sau.",
          "Nó gửi <b>Last-Event-ID</b>: 42, nên server phát lại event 43 mà Ana đã lỡ, rồi tiếp tục."
        ],
        "takeaway": "Polling thì hỏi, long polling thì chờ, SSE thì stream. Với tin từ server tới trình duyệt, SSE là cách trực tiếp đơn giản nhất.",
        "labels": { "a-s": "kết nối lại" },
        "metrics": [ { "label": "Event bị lỡ", "value": "0" } ],
        "flows": [ "Last-Event-ID: 42", "id: 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Một trang chứng khoán poll mỗi 2 s cho 6.000 người xem, nhưng giá chỉ đổi mỗi 20 s một lần. Khoảng bao nhiêu request mỗi giây không mang tin gì?",
        "options": [ "300", "2.700", "3.000", "6.000" ],
        "why": "6.000 người xem / 2 s = 3.000 request mỗi giây. Chỉ 1 trên 10 lần poll thấy thay đổi, nên khoảng 2.700 mỗi giây quay về rỗng."
      },
      {
        "q": "Một stream SSE rớt sau event 118. Cái gì giúp server không làm mất event 119 và 120?",
        "options": [
          "Trình duyệt gửi lại body của GET cuối",
          "Trình duyệt kết nối lại với Last-Event-ID: 118",
          "TCP gửi lại các event bị mất sau khi kết nối lại",
          "Server chuyển sang long polling"
        ],
        "why": "EventSource tự kết nối lại và gửi id cuối cùng nó thấy; server phát lại mọi thứ sau đó. Kết nối TCP mới không thể gửi lại dữ liệu của kết nối cũ."
      }
    ]
  },
  "websockets": {
    "title": "WebSocket",
    "summary": "Một app chat nhóm giữ 50.000 kết nối hai chiều luôn mở: một lần HTTP upgrade, rồi frame đi cả hai chiều, ping để giữ sống, và kết nối lại cẩn thận khi một server bị thay.",
    "nodes": {
      "ben": { "label": "Laptop của Ben", "sub": "tab chat đang mở" },
      "ana": { "label": "Điện thoại Ana", "sub": "cùng kênh" },
      "lb": { "label": "Load balancer", "sub": "một socket, một server" },
      "ws1": { "label": "Chat server A", "sub": "25.000 socket mở" },
      "ws2": { "label": "Chat server A'", "sub": "bản mới, trống" }
    },
    "edges": { "b-l": "GET + Upgrade", "a-l": "socket", "l-1": "cùng socket", "l-2": "kết nối lại" },
    "steps": [
      {
        "title": "Bắt đầu là một HTTP request",
        "text": [
          "Ben mở chat. Trình duyệt của anh gửi một GET bình thường với <code>Upgrade: websocket</code>, xin đổi giao thức trên kết nối này.",
          "Server đồng ý bằng <b>101 Switching Protocols</b>. Từ giờ kết nối TCP không còn là HTTP nữa: nó chở frame WebSocket."
        ],
        "metrics": [ { "label": "Socket mở", "value": "50.000" }, { "label": "Mỗi server", "value": "25.000" } ],
        "flows": [ "Upgrade", "Upgrade", "101", "101" ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Giờ hai bên nói lúc nào cũng được",
        "text": [
          "Ben gõ \"deploy xong chưa?\". Nó đi dưới dạng một <b>frame</b> nhỏ, header chỉ 2–14 byte, không có request mới.",
          "Server đẩy thẳng nó xuống socket đang mở của Ana. Không bên nào phải hỏi trước: kênh này là hai chiều."
        ],
        "labels": { "b-l": "frame" },
        "flows": [ "frame", "frame", "đẩy", "đẩy" ],
        "callout": "Ben: deploy xong chưa?"
      },
      {
        "title": "Socket im lặng bị cắt, nên hãy ping",
        "text": [
          "Ana đọc nhưng không nói gì trong vài phút. Hộp NAT và proxy cắt các kết nối trông như đang rảnh, thường sau khoảng 60 s, và không đầu nào được báo.",
          "Nên server gửi một frame <b>ping</b> mỗi 30 s và điện thoại trả lời bằng pong. Traffic đó giữ đường mở và chứng minh bên kia còn sống."
        ],
        "metrics": [ { "label": "Ping mỗi", "value": "30 s" }, { "label": "Cắt khi rảnh", "value": "~60 s" } ],
        "flows": [ "ping", "ping", "pong", "pong" ]
      },
      {
        "title": "Mỗi socket gắn chặt với một server",
        "text": [
          "Tới lúc deploy server A. 25.000 socket của nó sống trên máy đó; load balancer không chuyển chúng sang máy khác được.",
          "Nên A <b>drain</b>: ngừng nhận socket mới và gửi cho mỗi client một frame Close (mã 1001, \"going away\"). Một bản mới, A', đã sẵn sàng."
        ],
        "subs": { "ws1": "đang drain" },
        "metrics": [ { "label": "Client cần chuyển", "value": "25.000" } ],
        "flows": [ "Close 1001", "Close", "Close" ]
      },
      {
        "title": "Kết nối lại với backoff và jitter",
        "text": [
          "Nếu 25.000 client kết nối lại trong cùng một giây, A' bị ngập. Mỗi client chờ ngẫu nhiên 0–5 s trước khi kết nối lại, và nhân đôi giới hạn đó sau mỗi lần thất bại: 10 s, 20 s…",
          "Đó là <b>exponential backoff có jitter</b>. Các lần kết nối lại dàn trải ra và A' đầy lên êm ái."
        ],
        "takeaway": "Socket sống lâu cần keepalive, drain êm và kết nối lại có jitter.",
        "subs": { "ws2": "25.000 socket mở", "ws1": "trống, dừng được" },
        "labels": { "a-l": "kết nối lại", "b-l": "kết nối lại" },
        "metrics": [ { "label": "Cùng lúc", "value": "25.000 / s" }, { "label": "Có jitter", "value": "~5.000 / s" } ],
        "flows": [ "thử lại +0,4 s", "thử lại +1,7 s", "Upgrade" ]
      }
    ],
    "quiz": [
      {
        "q": "Một chat WebSocket chạy tốt ở văn phòng nhưng điện thoại dùng dữ liệu di động lặng lẽ ngừng nhận tin sau một phút im lặng. Cách sửa khả dĩ nhất là gì?",
        "options": [
          "Chuyển server sang HTTP/2",
          "Gửi frame ping/pong mỗi 20–30 s",
          "Dùng TCP window lớn hơn",
          "Mở socket mới cho mỗi tin nhắn"
        ],
        "why": "Một middlebox đã cắt kết nối rảnh mà không báo bên nào. Ping đều đặn giữ nó hoạt động và phát hiện nhanh bên kia đã chết."
      },
      {
        "q": "Vì sao client thêm jitter ngẫu nhiên vào thời gian chờ kết nối lại?",
        "options": [
          "Để handshake WebSocket an toàn hơn",
          "Để hàng nghìn client bị cắt cùng lúc không kết nối lại cùng một khoảnh khắc",
          "Vì trình duyệt chặn kết nối lại sớm hơn 5 s",
          "Để giữ kết nối gắn với server cũ"
        ],
        "why": "Client bị ngắt cùng nhau sẽ thử lại cùng nhau. Ngẫu nhiên dàn đám đông ra theo thời gian, để server mới không bị đánh sập."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Stream một response, và backpressure",
    "summary": "Một server stream file 4 GB tới một điện thoại đọc 2 MB/s; không có backpressure bộ nhớ của nó leo lên 2 GB, có backpressure bộ nhớ đứng yên.",
    "nodes": {
      "file": { "label": "File backup", "sub": "4 GB · đĩa 500 MB/s" },
      "app": { "label": "Server tải về", "sub": "bộ nhớ: 50 MB" },
      "buf": { "label": "Socket buffer", "sub": "kernel · ~4 MB" },
      "ana": { "label": "Điện thoại Ana", "sub": "đọc 2 MB/s qua 4G" }
    },
    "edges": { "f-a": "đọc 64 KB", "a-b": "ghi", "b-p": "dữ liệu", "p-b": "ACK", "b-a": "đầy: chờ" },
    "steps": [
      {
        "title": "Gửi body từng mẩu",
        "text": [
          "Ana tải một bản backup 4 GB. Server không bao giờ nạp nguyên file: nó đọc 64 KB, ghi vào socket, đọc mẩu tiếp theo. Đó là <b>streaming</b>.",
          "HTTP/1.1 dùng chunked transfer khi chưa biết kích thước (các token của một model AI); HTTP/2 gửi frame DATA. Cùng một ý tưởng."
        ],
        "metrics": [ { "label": "File", "value": "4 GB" }, { "label": "Bộ nhớ server", "value": "50 MB" } ],
        "flows": [ "chunk", "chunk", "chunk" ]
      },
      {
        "title": "Bên đọc chậm hơn 250 lần",
        "text": [
          "Đĩa cho 500 MB/s; điện thoại của Ana qua 4G nhận 2 MB/s. <b>Receive window</b> của TCP cho server biết điện thoại còn nhận thêm được bao nhiêu.",
          "Chẳng mấy chốc window đầy và socket buffer của kernel, vài MB, cũng đầy. Dữ liệu chỉ rời đi nhanh bằng tốc độ Ana đọc."
        ],
        "subs": { "buf": "kernel · 4 MB, đầy" },
        "metrics": [ { "label": "Đĩa", "value": "500 MB/s" }, { "label": "Điện thoại", "value": "2 MB/s" } ],
        "flows": [ "segment", "window: 0" ]
      },
      {
        "title": "Lờ nó đi, và bộ nhớ nổ tung",
        "text": [
          "Một server ngây thơ vẫn cứ đọc file và đặt mọi chunk không gửi được vào một <b>hàng đợi không giới hạn</b> trong bộ nhớ của chính nó.",
          "Bốn giây sau 2 GB đang chờ trong RAM. Mười lượt tải chậm như của Ana và process hết bộ nhớ rồi bị giết."
        ],
        "subs": { "app": "bộ nhớ: 2 GB xếp hàng" },
        "metrics": [ { "label": "Bộ nhớ server", "value": "2 GB" }, { "label": "10 user như vậy", "value": "hết bộ nhớ" } ],
        "flows": [ "chunk", "bị chặn" ],
        "callout": "hàng đợi: 32.000 chunk và đang tăng"
      },
      {
        "title": "Backpressure: buffer đầy nói \"chờ đã\"",
        "text": [
          "Cách sửa là <b>backpressure</b>. Khi socket buffer đầy, lệnh ghi bị chặn hoặc trả về \"chưa được\" (trong Node, <code>write()</code> trả về false).",
          "Server lắng nghe: nó ngừng đọc file cho tới khi buffer rút bớt. Không gì dồn lại trong bộ nhớ của nó."
        ],
        "subs": { "app": "bộ nhớ: 50 MB, tạm dừng" },
        "metrics": [ { "label": "Bộ nhớ server", "value": "50 MB" } ],
        "flows": [ "tạm dừng" ]
      },
      {
        "title": "Bên đọc chậm nhất đặt nhịp",
        "text": [
          "Điện thoại của Ana đọc, ACK mở window, buffer rút bớt và server đọc 64 KB tiếp theo. Cả chuỗi chạy ở 2 MB/s, <b>từ đầu tới cuối</b>.",
          "Cùng chuỗi đó áp dụng cho một stream token AI: client chậm làm chậm việc ghi của server thay vì làm đầy bộ nhớ của nó."
        ],
        "takeaway": "Đừng bao giờ buffer không giới hạn: khi bên đọc chậm, tạm dừng bên ghi.",
        "subs": { "app": "bộ nhớ: 50 MB, đứng yên", "buf": "kernel · ~4 MB" },
        "labels": { "b-a": "đã rút: đi" },
        "metrics": [ { "label": "Bộ nhớ server", "value": "50 MB, đứng yên" }, { "label": "Tốc độ", "value": "2 MB/s đầu-cuối" } ],
        "flows": [ "window mở", "đã rút", "chunk", "chunk" ]
      }
    ],
    "quiz": [
      {
        "q": "Một proxy đọc từ backend nhanh và ghi tới client chậm. Bộ nhớ của nó tăng tới khi sập. Thiếu cái gì?",
        "options": [
          "TCP initial window lớn hơn",
          "Backpressure: ngừng đọc từ backend khi socket của client đầy",
          "Chunked transfer encoding",
          "Thêm worker thread"
        ],
        "why": "Proxy cứ nhận dữ liệu mà nó không chuyển đi được. Tạm dừng phía đọc khi phía ghi đầy giữ bộ nhớ có giới hạn."
      }
    ]
  }
});
