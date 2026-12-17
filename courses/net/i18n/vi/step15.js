// Tiếng Việt: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping và traceroute",
    "summary": "Từ Lima, Ana kiểm tra một server ở Virginia có trả lời không bằng ping, rồi vẽ 9 hop ở giữa bằng traceroute, và biết rằng * * * không có nghĩa là sự cố.",
    "nodes": {
      "ana": { "label": "Laptop của Ana", "sub": "Lima" },
      "h1": { "label": "Router nhà", "sub": "hop 1" },
      "isp": { "label": "ISP, Lima", "sub": "hop 2–4" },
      "mia": { "label": "Miami", "sub": "hop 5–7" },
      "srv": { "label": "shop.example", "sub": "hop 9 · Virginia" }
    },
    "edges": { "e3": "cáp biển" },
    "steps": [
      {
        "title": "ping: bạn có đó không, và xa cỡ nào?",
        "text": [
          "<code>ping shop.example</code> gửi một ICMP <b>Echo Request</b>; server gửi lại một Echo Reply. Thời gian giữa hai cái là round-trip time.",
          "Bốn reply, mỗi cái 118 ms, không mất cái nào: server tới được. ping không cho bạn biết gì về đường đi ở giữa."
        ],
        "metrics": [ { "label": "RTT", "value": "118 ms" }, { "label": "Mất", "value": "0%" } ],
        "flows": [ "echo", "echo", "echo", "echo", "reply", "reply", "reply", "reply" ]
      },
      {
        "title": "TTL 1: router đầu tiên tự lộ diện",
        "text": [
          "Mỗi packet mang một <b>TTL</b> (time to live). Mỗi router giảm nó đi một và drop packet khi về 0, gửi lại một ICMP Time Exceeded.",
          "traceroute gửi probe đầu tiên với TTL 1. Router nhà drop nó và trả lời, tự lộ diện: hop 1, 1 ms."
        ],
        "subs": { "h1": "hop 1 · 1 ms" },
        "flows": [ "TTL 1", "Time Exceeded" ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: mỗi lần xa thêm một hop",
        "text": [
          "Các probe tiếp theo đi với TTL 2, rồi 3, cứ thế. Mỗi probe chết xa hơn một router, và router đó báo về.",
          "TTL 5 tới Miami. Thời gian nhảy từ 8 ms lên 85 ms: đó là <b>cáp biển</b> từ Peru, hàng nghìn kilômét cáp quang."
        ],
        "subs": { "isp": "hop 2–4 · 8 ms", "mia": "hop 5–7 · 85 ms" },
        "metrics": [ { "label": "Lima", "value": "8 ms" }, { "label": "Miami", "value": "85 ms" } ],
        "flows": [ "TTL 5", "TTL 4", "TTL 1", "Time Exceeded" ]
      },
      {
        "title": "* * * nghĩa là \"không trả lời\", không phải \"sập\"",
        "text": [
          "Hop 7 hiện <code>* * *</code>: cả ba probe đều không có reply. Nhiều router giới hạn tốc độ hoặc lờ đi các message ICMP này để tự bảo vệ.",
          "Hop 8 và 9 có trả lời, nên rõ ràng traffic đi qua hop 7. Một <b>hop im lặng</b> chỉ là vấn đề nếu mọi hop sau nó cũng im lặng."
        ],
        "flows": [ "TTL 7", "TTL 8 → 9" ],
        "callout": "hop 7: * * *  ·  hop 8: 112 ms"
      },
      {
        "title": "Toàn bộ đường đi, từng hop",
        "text": [
          "Probe với TTL 9 tới chính server, server trả lời. traceroute dừng: 9 hop, 118 ms.",
          "Giờ bạn biết thời gian đi đâu: 8 ms trong Peru, khoảng 54 ms trên cáp, phần còn lại xuyên nước Mỹ. Đọc <b>traceroute</b> để tìm các bước nhảy giữ ở mức cao, không phải từng hop chậm lẻ."
        ],
        "takeaway": "ping: có sống không và xa cỡ nào? traceroute: những router nào ở giữa, và thời gian đi đâu.",
        "subs": { "srv": "hop 9 · 118 ms" },
        "metrics": [ { "label": "Số hop", "value": "9" }, { "label": "Nhảy lớn nhất", "value": "+54 ms (cáp)" } ],
        "flows": [ "TTL 9", "TTL 9", "TTL 9", "TTL 9", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Một traceroute hiện hop 4 là * * *, còn hop 5 tới 12 trả lời bình thường với thời gian ổn định. Bạn kết luận gì?",
        "options": [
          "Hop 4 sập",
          "Đường đi ổn; hop 4 chỉ không trả lời các probe này",
          "Packet bị mất ở hop 4",
          "Đích không tới được"
        ],
        "why": "Các hop sau chỉ trả lời được nếu packet đi qua hop 4. Nó chuyển tiếp traffic nhưng không gửi các reply ICMP mà traceroute chờ."
      },
      {
        "q": "traceroute khiến mỗi router trên đường tự lộ diện bằng cách nào?",
        "options": [
          "Nó hỏi tên mỗi router bằng DNS",
          "Nó gửi probe với TTL 1, 2, 3… để lần lượt mỗi router drop một probe và trả lời Time Exceeded",
          "Nó đọc route từ reply của server",
          "Nó ping mọi router trên internet"
        ],
        "why": "Router drop một packet hết TTL sẽ gửi lại ICMP Time Exceeded, làm lộ địa chỉ của nó và round-trip time tới nó."
      }
    ]
  },
  "packet-capture": {
    "title": "Đọc một packet capture",
    "summary": "Một lời gọi API lẽ ra mất 0,2 s lại mất 1,6 s; đọc capture từng dòng cho thấy handshake khỏe, server nhanh, và ba lần gửi lại trên một link hay mất packet.",
    "nodes": {
      "app": { "label": "App của Ana", "sub": "198.51.100.7" },
      "net": { "label": "Đường mạng", "sub": "đi về 35 ms" },
      "api": { "label": "api.shop.example", "sub": "203.0.113.20:443" },
      "cap": { "label": "tcpdump trên router · port 443", "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Dòng 1–3: handshake",
        "text": [
          "Ana capture lời gọi chậm bằng tcpdump trên router nhà, ở phía có dây của Wi-Fi. Mỗi dòng là một packet: một timestamp, một chiều, và thứ nó chở.",
          "SYN đi, SYN-ACK về 35 ms sau, ACK đi. Khoảng đó là <b>round-trip time</b>: đường đi chạy tốt và không chậm."
        ],
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "SYN", "SYN", "SYN-ACK", "SYN-ACK" ]
      },
      {
        "title": "Dòng 4–6: TLS, rồi dữ liệu niêm phong",
        "text": [
          "Tiếp theo là ClientHello và ServerHello: TLS handshake, thêm một vòng đi về.",
          "Sau đó, GET đi dưới dạng <b>Application Data</b>. Capture cho thấy kích thước và thời điểm của nó, không bao giờ thấy path hay header, trừ khi bạn đưa session key cho Wireshark."
        ],
        "subs": { "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B" },
        "flows": [ "ClientHello", "ClientHello", "ServerHello", "ServerHello" ]
      },
      {
        "title": "Dòng 7: server đã nhận request",
        "text": [
          "Lúc 0,145 s <b>ACK</b> của server cho GET tới. Đó là bằng chứng request đã tới server; mạng không làm mất nó.",
          "Server bắt đầu gửi câu trả lời lúc 0,180 s. Nó chỉ mất khoảng 50 ms để xử lý."
        ],
        "subs": { "cap": "0.145 ← ACK · 0.180 ← App Data 1,380 B (response)" },
        "metrics": [ { "label": "Thời gian server", "value": "~50 ms" } ],
        "flows": [ "GET (niêm phong)", "GET (niêm phong)", "ACK", "ACK" ]
      },
      {
        "title": "Dòng 8–10: cùng packet, thêm ba lần",
        "text": [
          "Response không bao giờ tới Ana: Wi-Fi drop nó. Không có ACK, server chờ rồi gửi lại, rồi lại gửi lại. Wireshark đánh dấu mỗi lần là <b>[TCP Retransmission]</b>.",
          "Thời gian chờ nhân đôi, 200, 400, 800 ms: retransmission timer của TCP đang lùi lại. Bản thứ tư cuối cùng tới lúc 1,58 s."
        ],
        "subs": { "net": "Wi-Fi đang drop packet", "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]" },
        "metrics": [ { "label": "Gửi lại", "value": "3" }, { "label": "Thời gian mất", "value": "1,4 s" } ],
        "flows": [ "dữ liệu (mất)", "gửi lại", "gửi lại", "cuối cùng" ]
      },
      {
        "title": "Kết luận: lỗi ở link, không phải server",
        "text": [
          "Đọc chung với nhau, các dòng kể câu chuyện: handshake nhanh, server nhanh, một response bị mất ba lần trên đường về.",
          "Cần sửa Wi-Fi, không phải code. <b>Packet capture</b> giúp bạn chứng minh lớp nào có lỗi thay vì đoán."
        ],
        "takeaway": "Trong một capture, hãy tìm các khoảng trống: RTT ở handshake, thời gian server sau request, gửi lại ở giữa.",
        "subs": { "cap": "tổng 1,6 s = 0,2 s xử lý + 1,4 s retransmission timeout" },
        "metrics": [ { "label": "Kỳ vọng", "value": "0,2 s" }, { "label": "Đo được", "value": "1,6 s" } ],
        "flows": [ "response", "response" ]
      }
    ],
    "quiz": [
      {
        "q": "Trong một capture, server ACK request 30 ms sau khi gửi, nhưng byte response đầu tiên tới 4 s sau mà không có lần gửi lại nào. Vấn đề ở đâu?",
        "options": [
          "Mất packet trên mạng",
          "Server hoặc những gì nó gọi (database, service khác)",
          "TLS handshake",
          "DNS"
        ],
        "why": "ACK nhanh cho thấy request đã tới; khoảng im lặng dài không có gửi lại nghĩa là server đang bận xử lý, không phải packet bị mất."
      },
      {
        "q": "Vì sao bạn không thấy URL của một request HTTPS trong packet capture thông thường?",
        "options": [
          "tcpdump bỏ header HTTP",
          "Nó đi bên trong TLS dưới dạng Application Data đã mã hóa",
          "URL được gửi qua UDP",
          "URL chỉ nằm trong query DNS"
        ],
        "why": "Sau TLS handshake mọi thứ, kể cả method, path và header, đều được mã hóa. Bạn chỉ thấy kích thước và thời điểm, trừ khi nạp session key."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Phỏng vấn: \"trang web chậm\", tìm ra lớp",
    "summary": "Được hỏi vì sao shop.example chậm, bạn tách một request thành DNS, connect, TLS, chờ server và tải về bằng curl, và các con số chỉ vào backend, không phải mạng.",
    "nodes": {
      "curl": { "label": "Laptop của bạn", "sub": "curl -w timings" },
      "dns": { "label": "Tra DNS", "sub": "tên → địa chỉ" },
      "tcp": { "label": "TCP connect", "sub": "một vòng đi về" },
      "tls": { "label": "TLS handshake", "sub": "khóa và certificate" },
      "ttfb": { "label": "Chờ byte đầu", "sub": "server xử lý" },
      "dl": { "label": "Tải về", "sub": "body tới" },
      "app": { "label": "App server", "sub": "log request" },
      "db": { "label": "Database", "sub": "bảng orders" }
    },
    "edges": { "w-a": "nhìn vào trong", "a-db": "query" },
    "steps": [
      {
        "title": "\"Trang web chậm.\" Đo trước khi đoán",
        "text": [
          "Người phỏng vấn nói shop.example có vẻ chậm. Đừng đoán. Một request đi qua các lớp theo thứ tự: tên, kết nối, mã hóa, server, truyền tải.",
          "Đo thời gian từng lớp. <code>curl -w</code> in ra thời điểm mỗi giai đoạn kết thúc; đây là thời gian <b>cộng dồn</b>, nên hãy trừ ra để có phần của từng lớp."
        ],
        "metrics": [ { "label": "Tổng", "value": "2,6 s" } ],
        "flows": [ "1", "2", "3", "4", "5" ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "Lần tra tên mất 2 ms: câu trả lời đến từ một cache gần đó. DNS không phải vấn đề.",
          "Nếu nó là 1–2 s, bạn sẽ nhìn vào <b>resolver</b>: timeout, upstream chậm, thiếu cache."
        ],
        "subs": { "dns": "2 ms · đã cache" },
        "flows": [ "2 ms" ]
      },
      {
        "title": "Connect 35 ms, TLS 73 ms: mạng ổn",
        "text": [
          "Connect kết thúc ở 37 ms, nên TCP handshake mất 35 ms: đó là một <b>vòng đi về</b> tới server. TLS kết thúc ở 110 ms: thêm hai vòng đi về, vì server này vẫn chạy TLS 1.2 (TLS 1.3 cần một).",
          "Cả hai khớp với một đường 35 ms khỏe mạnh. Không mất packet, không đi vòng: mạng không phải vấn đề."
        ],
        "subs": { "tcp": "35 ms = 1 RTT", "tls": "73 ms ≈ 2 RTT" },
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "35 ms", "73 ms" ]
      },
      {
        "title": "Byte đầu ở 2,51 s: server ngồi ôm nó",
        "text": [
          "Request đi ra lúc 0,110 s; byte đầu tiên của câu trả lời quay về lúc 2,510 s. Đó là 2,4 s <b>time to first byte</b>, trừ đi một vòng đi về cho chính quãng đường.",
          "Trong khoảng 2,36 s không có gì trên dây. Server, hoặc thứ gì nó đang chờ, đang bận."
        ],
        "subs": { "ttfb": "2,4 s" },
        "metrics": [ { "label": "Time to first byte", "value": "2,4 s" } ],
        "flows": [ "2,4 s" ]
      },
      {
        "title": "Tải về 90 ms: truyền tải ổn",
        "text": [
          "Trang 120 KB sau đó tới trong 90 ms. Băng thông không phải nút thắt, và CDN cũng không giúp nhiều: nó tiết kiệm vòng đi về, không phải 2,4 s xử lý của server.",
          "Tổng kết: 0,2 s cho <b>mạng</b>, 2,4 s cho server. Bạn đã tìm ra lớp."
        ],
        "subs": { "dl": "90 ms · 120 KB" },
        "metrics": [ { "label": "Mạng", "value": "0,2 s" }, { "label": "Server", "value": "2,4 s" } ],
        "flows": [ "90 ms" ]
      },
      {
        "title": "Giờ đào vào backend",
        "text": [
          "Bước tiếp theo là bên trong app: log và trace của request này. Chúng cho thấy 2,3 s nằm ở một query database quét mọi dòng của bảng orders.",
          "Một index sửa được. Câu trả lời của bạn trong buổi phỏng vấn: đo từng lớp, tìm ra <b>lớp chậm</b>, rồi chỉ đào sâu ở đó."
        ],
        "takeaway": "Trang chậm? Tách request: DNS, connect, TLS, byte đầu, tải về. Khoảng lớn nhất chỉ ra lớp có vấn đề.",
        "subs": { "db": "quét toàn bảng: 2,3 s" },
        "flows": [ "trace", "query 2,3 s" ]
      }
    ],
    "quiz": [
      {
        "q": "curl báo: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (giây). Phần lớn thời gian nằm ở đâu?",
        "options": [ "Server", "Phân giải DNS", "TLS handshake", "Tải về" ],
        "why": "Các thời gian là cộng dồn: DNS kết thúc ở 0,9 s, và mỗi giai đoạn sau chỉ thêm dưới 0,1 s. Hãy nhìn vào resolver."
      },
      {
        "q": "Giai đoạn TCP connect mất 1,03 s tới một server ping 30 ms. Bạn nghi ngờ gì?",
        "options": [
          "Database",
          "Đường mạng: mất packet hoặc gửi lại trong handshake",
          "Cache trình duyệt",
          "DNS"
        ],
        "why": "Một handshake lẽ ra tốn một vòng đi về. Thêm một giây khớp với một SYN bị mất được gửi lại sau timeout ban đầu 1 s của TCP: vấn đề mạng."
      }
    ]
  }
});
