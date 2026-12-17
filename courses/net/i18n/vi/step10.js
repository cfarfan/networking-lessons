// Tiếng Việt: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: request và response",
    "summary": "Trình duyệt của Ana xin shop.example trang /products: một request line và các header đi ra, một status code, các header và một body quay về, và một reply chậm giữ chân reply tiếp theo.",
    "nodes": {
      "br": { "label": "Trình duyệt Ana", "sub": "shop.example" },
      "srv": { "label": "shop.example", "sub": "web server · :443" },
      "codes": { "label": "Status code", "sub": "2xx ok · 3xx tìm chỗ khác · 4xx lỗi client · 5xx lỗi server" }
    },
    "edges": { "req": "request", "res": "response" },
    "steps": [
      {
        "title": "Request: một dòng text và các header",
        "text": [
          "HTTP/1.1 là text trơn. Trình duyệt gửi một <b>request line</b> (method, path, version), rồi các header như Host, rồi một dòng trống.",
          "GET không có body; POST sẽ mang một body sau dòng trống."
        ],
        "metrics": [ { "label": "Method", "value": "GET" } ],
        "flows": [ "GET /products" ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "Response: status, header, body",
        "text": [
          "Server trả lời bằng một status line, các header, một dòng trống và <b>body</b>: ở đây là 18.240 byte HTML.",
          "Content-Type cho biết body là gì; Content-Length cho biết nó kết thúc ở đâu."
        ],
        "metrics": [ { "label": "Status", "value": "200 OK" }, { "label": "Body", "value": "18.240 B" } ],
        "flows": [ "200 OK" ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Status code kể câu chuyện",
        "text": [
          "<b>Status code</b> ba chữ số là thứ đầu tiên client đọc. 301 Moved Permanently đi kèm header Location để đi theo; 404 Not Found nghĩa là không có path đó; 503 Service Unavailable nghĩa là thử lại sau."
        ],
        "metrics": [ { "label": "301", "value": "đã chuyển" }, { "label": "404", "value": "không thấy" }, { "label": "503", "value": "không sẵn sàng" } ],
        "flows": [ "301", "404", "503" ]
      },
      {
        "title": "Keep-alive: dùng lại kết nối",
        "text": [
          "Mở một kết nối TCP tốn một vòng đi về, nên HTTP/1.1 giữ nó mở theo mặc định: một <b>persistent connection</b>.",
          "Request tiếp theo, GET /logo.png, đi ra trên cùng kết nối mà không cần handshake mới."
        ],
        "subs": { "br": "1 kết nối, dùng lại" },
        "metrics": [ { "label": "Handshake tiết kiệm", "value": "1 RTT mỗi cái" } ],
        "flows": [ "GET /logo.png", "200 OK" ]
      },
      {
        "title": "Một reply chậm chặn cả hàng",
        "text": [
          "Kể cả khi trình duyệt gửi hai request liền nhau (<em>pipelining</em>), HTTP/1.1 phải trả lời theo thứ tự. /products mất 800 ms để dựng, nên logo chờ sau nó, dù logo đã sẵn sàng.",
          "Đó là <b>head-of-line blocking</b>."
        ],
        "subs": { "srv": "đang dựng /products…" },
        "metrics": [ { "label": "Logo bị trễ", "value": "+800 ms" } ],
        "flows": [ "/products", "/logo.png", "products (800 ms)", "logo chờ" ],
        "callout": "logo đã sẵn sàng, nhưng kẹt sau /products"
      },
      {
        "title": "Cách lách: sáu kết nối",
        "text": [
          "Trình duyệt lách bằng cách mở tới khoảng <b>sáu kết nối</b> mỗi host và rải request ra các kết nối đó.",
          "Có ích, nhưng mỗi kết nối cần handshake riêng và congestion window riêng."
        ],
        "takeaway": "HTTP/1.1: mỗi kết nối một request một lúc, nên trình duyệt mở nhiều kết nối.",
        "subs": { "br": "tới 6 kết nối", "srv": "web server · :443" },
        "labels": { "req": "6 kết nối" },
        "flows": [ "kết nối 1", "kết nối 2", "kết nối 3", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Một client xin /old-page và nhận \"301 Moved Permanently\" kèm \"Location: /new-page\". Nó nên làm gì?",
        "options": [ "Hiện trang lỗi", "Xin /new-page thay vào đó", "Thử lại /old-page sau", "Đóng kết nối" ],
        "why": "Mã 3xx nghĩa là \"tìm chỗ khác\"; header Location nói ở đâu. Trình duyệt tự động đi theo."
      },
      {
        "q": "Hai request đi ra trên cùng một kết nối HTTP/1.1. Request đầu cần 2 s trên server, request thứ hai 10 ms. Khi nào response thứ hai tới được?",
        "options": [
          "Sau khoảng 10 ms",
          "Chỉ sau khi response đầu tiên đã được gửi",
          "Không bao giờ; HTTP/1.1 chỉ cho một request mỗi kết nối"
        ],
        "why": "Response trên một kết nối HTTP/1.1 quay về theo thứ tự request, nên cái nhanh chờ sau cái chậm."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Đếm vòng đi về khi tải trang",
    "summary": "Một lần tải nguội shop.example ở RTT 100 ms tốn 400 ms cho DNS, TCP, TLS và request HTML trước khi có nội dung nào tới; một CDN edge ở gần cắt các vòng TCP, TLS và HTML từ 300 ms xuống 30 ms.",
    "nodes": {
      "ana": { "label": "Trình duyệt Ana", "sub": "nguội: không cache" },
      "dns": { "label": "DNS resolver", "sub": "shop.example?", "tag": "DNS" },
      "orig": { "label": "Origin server", "sub": "RTT 100 ms", "tag": "server" },
      "cdn": { "label": "CDN edge", "sub": "RTT 10 ms", "tag": "CDN" }
    },
    "edges": { "a-d": "tra cứu", "a-o": "tới origin", "o-a": "quay về", "a-c": "tất cả" },
    "steps": [
      {
        "title": "Một lần tải trang nguội",
        "text": [
          "Ana mở shop.example lần đầu hôm nay. Không có gì được cache: không địa chỉ, không kết nối, không khóa.",
          "Để phép tính dễ thấy, tính mỗi <b>vòng đi về</b> là 100 ms (minh họa: server ở xa)."
        ],
        "metrics": [ { "label": "RTT", "value": "100 ms" }, { "label": "Đã trôi qua", "value": "0 ms" } ]
      },
      {
        "title": "Vòng 1: DNS",
        "text": [
          "Trước tiên là tên: một <b>lần tra DNS</b> để biết shop.example ở 203.0.113.10.",
          "Chưa có một byte nào của trang được chuyển."
        ],
        "subs": { "dns": "→ 203.0.113.10" },
        "metrics": [ { "label": "Vòng đi về", "value": "1" }, { "label": "Đã trôi qua", "value": "100 ms" } ],
        "flows": [ "A?", "203.0.113.10" ]
      },
      {
        "title": "Vòng 2: TCP handshake",
        "text": [
          "Tiếp theo, một <b>TCP handshake</b>: SYN đi, SYN-ACK về. ACK của Ana có thể đi cùng message tiếp theo, nên nó tốn một vòng đi về."
        ],
        "labels": { "a-o": "SYN", "o-a": "SYN-ACK" },
        "metrics": [ { "label": "Vòng đi về", "value": "2" }, { "label": "Đã trôi qua", "value": "200 ms" } ],
        "flows": [ "SYN", "SYN-ACK" ]
      },
      {
        "title": "Vòng 3: TLS 1.3",
        "text": [
          "HTTPS cần khóa. Một handshake <b>TLS 1.3</b> mất một vòng đi về: ClientHello đi, ServerHello và certificate về. (TLS 1.2 cần hai.)"
        ],
        "subs": { "ana": "TLS sẵn sàng" },
        "labels": { "a-o": "ClientHello", "o-a": "ServerHello" },
        "metrics": [ { "label": "Vòng đi về", "value": "3" }, { "label": "Đã trôi qua", "value": "300 ms" } ],
        "flows": [ "ClientHello", "ServerHello + cert" ]
      },
      {
        "title": "Vòng 4: HTML, và còn nữa",
        "text": [
          "Chỉ tới giờ GET / mới đi ra. Byte HTML đầu tiên tới lúc 400 ms: đó là <b>time to first byte</b>.",
          "HTML sau đó gọi tên CSS, script và ảnh, tốn ít nhất thêm một vòng đi về, nên nội dung hiện ra sau 500 ms hoặc hơn."
        ],
        "labels": { "a-o": "GET", "o-a": "HTML" },
        "metrics": [ { "label": "Byte HTML đầu", "value": "400 ms" }, { "label": "Trang có style", "value": "500+ ms" } ],
        "flows": [ "GET /", "HTML", "CSS, JS…" ]
      },
      {
        "title": "Vòng ngắn hơn: một CDN edge",
        "text": [
          "Một <b>CDN</b> chạy server ở gần người dùng. Các vòng TCP, TLS và HTML của Ana giờ đi tới một edge cách 10 ms: 30 ms thay vì 300, và CSS cùng ảnh đã cache cũng tới từ chỗ đó.",
          "Ít vòng hơn, vòng ngắn hơn thắng một đường ống to hơn."
        ],
        "takeaway": "Đếm vòng đi về trước: DNS, TCP, TLS, HTML. Mỗi vòng tốn trọn một RTT.",
        "metrics": [ { "label": "Origin", "value": "400 ms" }, { "label": "CDN edge", "value": "~130 ms" } ],
        "flows": [ "TCP", "TLS", "HTML" ]
      }
    ],
    "quiz": [
      {
        "q": "Một lần tải HTTPS nguội (TLS 1.3) qua đường RTT 60 ms, DNS cũng mất 60 ms. Byte HTML đầu tiên tới khi nào, bỏ qua thời gian server?",
        "options": [ "60 ms", "180 ms", "240 ms", "360 ms" ],
        "why": "Bốn vòng đi về: DNS, TCP, TLS 1.3 và request HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Thay đổi nào cắt giảm lần tải nguội nhiều nhất cho người dùng ở xa origin?",
        "options": [
          "Gấp đôi băng thông của server",
          "Phục vụ từ một CDN edge gần người dùng",
          "Nén HTML thêm 10%"
        ],
        "why": "Các handshake và request tốn vòng đi về. Một edge ở gần làm mỗi vòng ngắn lại; băng thông gần như không quan trọng với trang nhỏ."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: nhiều request trên một kết nối",
    "summary": "Một trang sản phẩm cần 40 ảnh nhỏ: HTTP/2 gửi cả 40 request cùng lúc dưới dạng stream trên một kết nối TCP, nén các header lặp lại, nhưng làm đứng mọi stream khi một packet TCP bị mất.",
    "nodes": {
      "br": { "label": "Trình duyệt Ana", "sub": "cần 40 ảnh" },
      "srv": { "label": "shop.example", "sub": "server HTTP/2" },
      "hp": { "label": "Bảng HPACK", "sub": "user-agent, cookie, accept… (lưu một lần)" }
    },
    "edges": { "req": "6 kết nối", "res": "ảnh" },
    "steps": [
      {
        "title": "HTTP/1.1: 40 ảnh, 7 lượt",
        "text": [
          "Một trang sản phẩm có 40 ảnh nhỏ. Qua HTTP/1.1 trình duyệt có thể có 6 request đang bay, mỗi kết nối một cái, nên cần 7 lượt.",
          "Ở RTT 100 ms đó là khoảng 700 ms phần lớn là <b>chờ</b> (minh họa: ảnh nhỏ xíu, không tính thời gian server)."
        ],
        "metrics": [ { "label": "Số lượt", "value": "7" }, { "label": "Thời gian", "value": "~700 ms" } ],
        "flows": [ "6 request", "6 ảnh" ]
      },
      {
        "title": "Một kết nối, nhiều stream",
        "text": [
          "HTTP/2 dùng một kết nối TCP và cho mỗi request một <b>stream</b> riêng, đánh số 1, 3, 5… (số lẻ cho client).",
          "Cả 40 request đi ra cùng lúc, không chờ reply nào."
        ],
        "subs": { "br": "40 stream đang mở" },
        "labels": { "req": "1 kết nối" },
        "metrics": [ { "label": "Kết nối", "value": "1" }, { "label": "Request đang bay", "value": "40" } ],
        "flows": [ "stream 1", "stream 3", "stream 5", "… stream 79" ]
      },
      {
        "title": "Frame nhị phân, đan xen",
        "text": [
          "Mọi thứ đi dưới dạng <b>frame</b> nhị phân: HEADERS và DATA, mỗi frame gắn số stream của nó. Server đan xen frame của nhiều ảnh trên cùng kết nối.",
          "Cả 40 ảnh tới trong khoảng một vòng đi về cộng thời gian truyền."
        ],
        "subs": { "br": "đã tải 40 ảnh" },
        "metrics": [ { "label": "Thời gian", "value": "~100 ms + truyền" } ],
        "flows": [ "DATA s1", "DATA s7", "DATA s3", "DATA s5" ]
      },
      {
        "title": "HPACK: header lặp lại chỉ gửi một lần",
        "text": [
          "Mỗi request lặp lại cùng các header: user-agent, cookie, accept. Có thể là 700 byte, nhân 40 lần.",
          "<b>HPACK</b> giữ một bảng ở cả hai đầu: header đã thấy trước đó được gửi dưới dạng một chỉ số ngắn, nên phần lớn request co lại còn vài chục byte."
        ],
        "metrics": [ { "label": "Request đầu", "value": "~700 B" }, { "label": "Các request sau", "value": "~30 B" } ],
        "flows": [ "700 B (đầu)", "~30 B" ]
      },
      {
        "title": "Một packet mất làm đứng mọi stream",
        "text": [
          "Cái bẫy: bên dưới HTTP/2 vẫn chỉ là một luồng byte TCP. Nếu một packet của ảnh 4 (stream 7) bị mất, TCP giữ lại mọi byte sau nó cho tới khi bản gửi lại tới.",
          "Frame của các ảnh khác đã tới vẫn nằm đó chưa được giao: <b>head-of-line blocking</b> của TCP."
        ],
        "takeaway": "HTTP/2 sửa head-of-line blocking trong HTTP, không phải trong TCP bên dưới.",
        "subs": { "br": "chờ 1 lần gửi lại" },
        "metrics": [ { "label": "Stream bị chặn", "value": "tất cả" }, { "label": "Chờ thêm", "value": "≥ 1 RTT" } ],
        "flows": [ "s7 mất", "s9 bị giữ", "s11 bị giữ" ],
        "callout": "TCP: byte sau khoảng trống phải chờ"
      }
    ],
    "quiz": [
      {
        "q": "Vì sao HTTP/2 gửi được 40 request cùng lúc trên một kết nối còn HTTP/1.1 thì không?",
        "options": [
          "HTTP/2 dùng UDP",
          "Mỗi request là một stream riêng có frame mang stream ID, nên reply có thể đan xen",
          "Server HTTP/2 nhanh hơn"
        ],
        "why": "Stream ID cho cả hai bên trộn frame của nhiều request trên một kết nối mà vẫn phân loại lại được."
      },
      {
        "q": "Trên link di động hay mất packet, HTTP/2 đôi khi tệ hơn HTTP/1.1 với 6 kết nối. Vì sao?",
        "options": [
          "HPACK hỏng khi mất packet",
          "Một packet mất chặn mọi stream trên kết nối TCP duy nhất; với 6 kết nối nó chỉ chặn một",
          "HTTP/2 tắt việc gửi lại"
        ],
        "why": "TCP giao byte theo thứ tự. Khi mọi thứ nằm trên một kết nối, chỉ một lần mất đã làm đứng mọi stream."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 và QUIC",
    "summary": "Điện thoại của Ana tải shop.example qua QUIC: một vòng đi về để kết nối (không vòng nào khi resume), một packet mất chỉ làm trễ stream của nó, và kết nối sống sót khi chuyển từ Wi-Fi quán sang 4G.",
    "nodes": {
      "ph": { "label": "Điện thoại Ana", "sub": "HTTP/3" },
      "wifi": { "label": "Wi-Fi quán", "sub": "điện thoại là 192.0.2.44", "tag": "mạng" },
      "lte": { "label": "Mạng 4G", "sub": "điện thoại là 198.51.100.77", "tag": "mạng" },
      "srv": { "label": "shop.example", "sub": "QUIC · UDP 443" }
    },
    "edges": { "p-w": "UDP", "w-s": "UDP", "p-l": "UDP", "l-s": "UDP" },
    "steps": [
      {
        "title": "QUIC: transport dựng lại trên UDP",
        "text": [
          "<b>QUIC</b> chạy trên UDP port 443 và tự làm việc của transport: giao nhận tin cậy, stream và congestion control, tất cả đều mã hóa. HTTP/3 là HTTP chạy trên nó.",
          "Dựng trên UDP cho phép nó ra mắt trong app và trình duyệt mà không phải đổi mọi router và kernel."
        ],
        "metrics": [ { "label": "Chạy trên", "value": "UDP 443" }, { "label": "Mã hóa", "value": "luôn luôn" } ],
        "flows": [ "QUIC", "QUIC" ]
      },
      {
        "title": "Một handshake thay vì hai",
        "text": [
          "TCP + TLS 1.3 cần hai vòng đi về trước một request: một cho TCP, một cho TLS. QUIC chở các message TLS 1.3 bên trong handshake của chính nó, nên kết nối và khóa chỉ tốn <b>một vòng đi về</b>."
        ],
        "metrics": [ { "label": "TCP + TLS 1.3", "value": "2 RTT" }, { "label": "QUIC", "value": "1 RTT" } ],
        "flows": [ "Initial + ClientHello", "Initial + ClientHello", "ServerHello" ]
      },
      {
        "title": "0-RTT khi quay lại",
        "text": [
          "Ana đã ghé hôm qua, nên điện thoại giữ một resumption ticket. Nó gửi GET ngay trong packet đầu tiên: <b>0-RTT</b>.",
          "Cái bẫy: kẻ tấn công có thể phát lại dữ liệu sớm đó, nên server chỉ chấp nhận nó cho request an toàn như GET."
        ],
        "subs": { "ph": "resume · 0-RTT" },
        "metrics": [ { "label": "Chờ trước request", "value": "0 RTT" } ],
        "flows": [ "hello + GET", "hello + GET", "trang" ]
      },
      {
        "title": "Mất packet chỉ làm đứng stream của nó",
        "text": [
          "Trang lấy CSS trên stream 0, một script trên stream 4 và một ảnh trên stream 8. Một packet của ảnh bị mất.",
          "QUIC đánh số và gửi lại theo từng stream, nên stream 0 và 4 được giao ngay: mỗi stream <b>độc lập</b>. Chỉ ảnh phải chờ."
        ],
        "subs": { "ph": "CSS ✓ JS ✓ ảnh…" },
        "metrics": [ { "label": "Stream bị chặn", "value": "1 trên 3" } ],
        "flows": [ "stream 0", "stream 4", "stream 8 mất", "CSS, JS ✓" ]
      },
      {
        "title": "Rời quán: kết nối vẫn sống",
        "text": [
          "Ana bước ra; điện thoại chuyển sang 4G và nhận địa chỉ IP mới. Một kết nối TCP, gắn với địa chỉ và port cũ, sẽ bị đứt.",
          "Packet QUIC mang một <b>connection ID</b>, nên sau một lần kiểm tra nhanh đường mới, server tiếp tục trên cùng kết nối."
        ],
        "takeaway": "QUIC: thiết lập 1-RTT, phục hồi mất packet theo từng stream, kết nối sống sót khi đổi mạng.",
        "subs": { "wifi": "ngoài vùng phủ", "ph": "cùng kết nối" },
        "metrics": [ { "label": "IP mới", "value": "198.51.100.77" }, { "label": "Kết nối lại", "value": "không cần" } ],
        "flows": [ "conn ID 7f3a", "conn ID 7f3a" ]
      }
    ],
    "quiz": [
      {
        "q": "Trên đường RTT 100 ms, mất bao lâu trước khi request HTTP đầu tiên được gửi trên một kết nối hoàn toàn mới?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Cả hai: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP cần một vòng đi về và TLS 1.3 thêm một vòng. QUIC gộp chúng làm một. 0-RTT chỉ áp dụng khi resume một phiên trước đó."
      },
      {
        "q": "Vì sao kết nối QUIC sống sót khi chuyển từ Wi-Fi sang 4G còn kết nối TCP thì không?",
        "options": [
          "Packet QUIC mang connection ID thay vì dựa vào bộ IP/port",
          "Mạng 4G chuyển tiếp IP cũ",
          "QUIC kết nối lại nhanh tới mức không ai nhận ra"
        ],
        "why": "TCP nhận diện kết nối bằng địa chỉ và port, mà chúng thay đổi. QUIC tìm kết nối bằng ID và xác thực đường mới."
      }
    ]
  }
});
