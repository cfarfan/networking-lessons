// Tiếng Việt: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start và AIMD",
    "summary": "Mười bên gửi dùng chung một link 100 Mbit/s và không ai được báo phần của mình: mỗi bên thăm dò bằng slow start, rồi tăng từng chút và giảm một nửa khi mất packet.",
    "nodes": {
      "you": { "label": "Upload của bạn", "sub": "RTT 50 ms" },
      "others": { "label": "9 bên gửi khác", "sub": "cùng link" },
      "rtr": { "label": "Nút thắt", "sub": "100 Mbit/s · hàng đợi trống", "tag": "router" },
      "srv": { "label": "Server", "sub": "203.0.113.80", "tag": "server" },
      "cwnd": { "label": "cwnd của bạn", "sub": "10 segment" },
      "rule": { "label": "window = min(cwnd, rwnd)", "sub": "rwnd: mức bên nhận cho phép" }
    },
    "edges": { "y-r": "dữ liệu của bạn", "o-r": "dữ liệu người khác", "r-s": "100 Mbit/s" },
    "steps": [
      {
        "title": "Mười bên gửi, một link, không trọng tài",
        "text": [
          "Bạn và 9 người khác upload qua một link 100 Mbit/s. Phần công bằng là 10 Mbit/s mỗi người, nhưng không ai báo cho bạn biết.",
          "Mỗi bên gửi TCP giữ một <b>congestion window</b> (cwnd): ước đoán riêng của nó về lượng dữ liệu được phép đang bay."
        ],
        "metrics": [ { "label": "Link", "value": "100 Mbit/s" }, { "label": "Phần công bằng", "value": "10 Mbit/s" } ],
        "flows": [ "bạn", "người khác", "trộn" ]
      },
      {
        "title": "Slow start: nhân đôi mỗi vòng đi về",
        "text": [
          "Một kết nối mới bắt đầu với cwnd nhỏ, thường là 10 segment, rồi nhân đôi mỗi RTT: 10, 20, 40, 80.",
          "<b>Slow start</b> này chỉ chậm lúc mới bắt đầu; nó tăng theo hàm mũ và tìm ra giới hạn sau vài vòng đi về."
        ],
        "subs": { "cwnd": "10 → 20 → 40 → 80" },
        "metrics": [ { "label": "Sau 3 RTT", "value": "80 segment" }, { "label": "Thời gian", "value": "150 ms" } ],
        "flows": [ "cwnd ×2" ]
      },
      {
        "title": "Hàng đợi tràn: giảm một nửa",
        "text": [
          "Ở 80 segment (khoảng 19 Mbit/s) bạn cộng với những người khác vượt quá link. Hàng đợi của router đầy và drop packet của bạn.",
          "TCP hiểu việc mất packet là tắc nghẽn và cắt cwnd còn một nửa, xuống 40: <b>multiplicative decrease</b>. (Reno giảm một nửa; CUBIC, mặc định của Linux, cắt xuống 70%.)"
        ],
        "subs": { "rtr": "100 Mbit/s · hàng đợi đầy", "cwnd": "80 → 40" },
        "metrics": [ { "label": "Mất", "value": "1 packet" }, { "label": "cwnd", "value": "40" } ],
        "flows": [ "segment", "bị drop" ]
      },
      {
        "title": "Rồi tăng một mỗi vòng đi về",
        "text": [
          "Sau khi mất packet TCP thăm dò nhẹ nhàng: <b>additive increase</b>, thêm một segment mỗi RTT. 40, 41, 42…",
          "Lên tới 60 mất 20 vòng đi về, trọn một giây, thay vì chỉ một lần nhân đôi."
        ],
        "subs": { "rtr": "100 Mbit/s · hàng đợi ngắn", "cwnd": "40 → 41 → … → 60" },
        "metrics": [ { "label": "Tăng", "value": "+1 / RTT" }, { "label": "40 → 60", "value": "1 s" } ],
        "flows": [ "+1", "dữ liệu" ]
      },
      {
        "title": "Hình răng cưa chia sẻ link",
        "text": [
          "Tăng một, giảm nửa khi mất packet, lặp lại: cwnd vẽ hình răng cưa giữa khoảng 30 và 60 segment, trung bình gần 10 Mbit/s ở RTT 50 ms.",
          "Cả mười bên gửi theo quy tắc <b>AIMD</b> này, nên phần của họ dần tiến về bằng nhau mà không cần phối hợp."
        ],
        "takeaway": "AIMD: thêm 1 mỗi RTT, giảm nửa khi mất packet. Nhiều bên gửi ổn định gần phần công bằng.",
        "subs": { "cwnd": "răng cưa 30 ↔ 60", "rtr": "100 Mbit/s · dùng chung" },
        "metrics": [ { "label": "Phần của bạn", "value": "≈10 Mbit/s" }, { "label": "Mức dùng link", "value": "cao" } ],
        "flows": [ "≈10 Mbit/s", "≈10 mỗi bên", "100 Mbit/s" ]
      },
      {
        "title": "Hai giới hạn, cái nhỏ hơn thắng",
        "text": [
          "cwnd bảo vệ mạng; rwnd của bên nhận bảo vệ bên nhận. TCP không gửi nhiều hơn cái nhỏ hơn: <b>effective window</b>.",
          "Nếu server chỉ báo 30 segment, window của bạn là 30 kể cả khi cwnd là 60."
        ],
        "takeaway": "Window = min(cwnd, rwnd): cả mạng lẫn bên nhận đều có tiếng nói.",
        "subs": { "cwnd": "cwnd 60, rwnd 30 → 30" },
        "callout": "rwnd = 30 segment"
      }
    ],
    "quiz": [
      {
        "q": "cwnd của bên gửi là 64 segment khi nó phát hiện mất packet bằng duplicate ACK. Với AIMD cổ điển, cwnd là bao nhiêu một RTT sau khi cắt?",
        "options": [ "33", "1", "65", "128" ],
        "why": "Multiplicative decrease giảm nửa xuống 32, rồi additive increase thêm một segment mỗi RTT: 33."
      },
      {
        "q": "Vì sao gọi là \"slow\" start khi nó nhân đôi mỗi vòng đi về?",
        "options": [
          "Vì nó thật sự chậm hơn AIMD",
          "Nó chậm so với việc gửi cả window một lần, như TCP thời đầu đã làm",
          "Vì nó chờ một giây trước mỗi lần nhân đôi"
        ],
        "why": "Trước slow start, bên gửi xả cả window ngay lập tức và gây sập mạng. Bắt đầu nhỏ là \"chậm\" khi so sánh, dù tăng theo hàm mũ."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: khi hàng đợi lớn gây hại",
    "summary": "Một lần upload ảnh lấp đầy buffer quá khổ của router nhà: upload chẳng nhanh hơn, nhưng mỗi packet chờ 600 ms và cuộc gọi video vỡ vụn, cho tới khi AQM giữ hàng đợi ngắn.",
    "nodes": {
      "lap": { "label": "Laptop", "sub": "upload 2 GB ảnh" },
      "ph": { "label": "Điện thoại Ana", "sub": "gọi video" },
      "rtr": { "label": "Router nhà", "sub": "hàng đợi: trống", "tag": "router" },
      "net": { "label": "Internet", "sub": "cloud · người nghe" },
      "aqm": { "label": "AQM: CoDel", "sub": "drop nếu packet chờ > 5 ms" }
    },
    "edges": { "l-r": "ảnh", "p-r": "cuộc gọi", "r-n": "uplink 10 Mbit/s" },
    "steps": [
      {
        "title": "Mạng yên tĩnh: 20 ms",
        "text": [
          "Ana đang gọi video qua đường mạng nhà, upload 10 Mbit/s. Packet đi thẳng qua <b>hàng đợi</b> của router vì nó trống.",
          "Round trip time: 20 ms. Cuộc gọi mượt."
        ],
        "metrics": [ { "label": "RTT", "value": "20 ms" }, { "label": "Uplink", "value": "10 Mbit/s" } ],
        "flows": [ "video", "video" ]
      },
      {
        "title": "Một lần upload lấp đầy link",
        "text": [
          "Ai đó bắt đầu upload 2 GB ảnh. TCP tăng window tới khi dữ liệu đang bay nhiều hơn mức uplink chở được.",
          "Phần dư chờ trong router: một <b>standing queue</b> hình thành."
        ],
        "subs": { "rtr": "hàng đợi: đang dài ra" },
        "metrics": [ { "label": "Upload", "value": "10 Mbit/s" } ],
        "flows": [ "ảnh", "ảnh" ]
      },
      {
        "title": "Buffer khổng lồ: chờ 600 ms",
        "text": [
          "Router này buffer được khoảng 725 KB. Ở 10 Mbit/s cần 580 ms để rút hết, và TCP chỉ lùi lại khi buffer đầy và một packet bị drop.",
          "Nên hàng đợi luôn đầy: RTT nhảy từ 20 ms lên 600 ms. Đó là <b>bufferbloat</b>."
        ],
        "subs": { "rtr": "hàng đợi: 725 KB = 580 ms" },
        "metrics": [ { "label": "RTT", "value": "600 ms" }, { "label": "Upload", "value": "10 Mbit/s" } ],
        "flows": [ "ảnh", "ảnh" ]
      },
      {
        "title": "Cuộc gọi chờ sau đống ảnh",
        "text": [
          "Packet video của Ana vào cùng hàng đợi, sau 580 ms ảnh. Giọng cô tới bên kia trễ hơn nửa giây và hình ảnh đứng hình.",
          "Upload <b>không nhanh hơn</b>; buffer lớn chỉ thêm độ trễ cho mọi người."
        ],
        "subs": { "ph": "gọi video · đứng hình" },
        "metrics": [ { "label": "Trễ cuộc gọi", "value": "+580 ms" } ],
        "flows": [ "ảnh", "video", "video (trễ)" ],
        "callout": "\"Nghe không? …alô?\""
      },
      {
        "title": "AQM: drop sớm, giữ hàng đợi ngắn",
        "text": [
          "<b>Active queue management</b> drop (hoặc đánh dấu) packet trước khi buffer đầy. CoDel ra tay khi packet đã chờ quá 5 ms trong hơn 100 ms.",
          "Upload lùi lại một chút, hàng đợi chỉ sâu vài ms, và cuộc gọi lại mượt ở tốc độ upload tối đa."
        ],
        "takeaway": "Hàng đợi đầy thêm độ trễ, không thêm tốc độ. Giữ hàng đợi ngắn và drop sớm.",
        "subs": { "rtr": "hàng đợi: ~5 ms", "ph": "gọi video · mượt" },
        "metrics": [ { "label": "RTT", "value": "~25 ms" }, { "label": "Upload", "value": "10 Mbit/s" } ],
        "flows": [ "ảnh", "video", "trộn" ]
      }
    ],
    "quiz": [
      {
        "q": "Một uplink 20 Mbit/s nằm sau router giữ 2,5 MB dữ liệu xếp hàng. Hàng đợi đầy thêm khoảng bao nhiêu độ trễ?",
        "options": [ "Khoảng 1 giây", "Khoảng 125 ms", "Khoảng 10 ms", "Không có, link nhanh mà" ],
        "why": "2,5 MB = 20 Mbit; ở 20 Mbit/s cần 1 s để rút hết. Mọi packet trong hàng chờ chừng đó."
      },
      {
        "q": "Vì sao buffer router lớn hơn không làm upload nhanh hơn?",
        "options": [
          "Tốc độ link giới hạn throughput; buffer thêm chỉ giữ packet lâu hơn",
          "Buffer lớn drop nhiều packet hơn",
          "TCP bỏ qua buffer"
        ],
        "why": "Khi link đã bận liên tục, throughput bằng tốc độ link. Hàng đợi sâu hơn chỉ kéo dài thời gian chờ."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Bandwidth × delay: vì sao link nhanh vẫn có thể thấy chậm",
    "summary": "Một link 1 Gbit/s với vòng đi về 150 ms cần 18,75 MB đang bay để luôn bận; window 64 KB chỉ dùng 0,35% của nó, và lần truyền nhỏ bị chi phối bởi vòng đi về, không phải băng thông.",
    "nodes": {
      "a": { "label": "Data center A", "sub": "198.51.100.0/24", "tag": "server" },
      "b": { "label": "Data center B", "sub": "203.0.113.0/24", "tag": "server" },
      "fl": { "label": "Dữ liệu đang bay", "sub": "cần: ?" },
      "ana": { "label": "Ana", "sub": "tải trang 50 KB" },
      "near": { "label": "Server gần", "sub": "cùng trang · RTT 15 ms", "tag": "server" }
    },
    "edges": { "a-b": "1 Gbit/s", "b-a": "ACK", "ana-b": "trang", "ana-n": "trang" },
    "steps": [
      {
        "title": "Một đường ống nhanh và dài",
        "text": [
          "Hai data center cách nhau một đại dương: 1 Gbit/s giữa chúng và vòng đi về 150 ms. Hình dung link như một đường ống: băng thông là bề rộng, độ trễ là chiều dài.",
          "Lượng dữ liệu vừa bên trong là <b>bandwidth-delay product</b> (BDP)."
        ],
        "metrics": [ { "label": "Băng thông", "value": "1 Gbit/s" }, { "label": "RTT", "value": "150 ms" } ],
        "flows": [ "dữ liệu", "ACK" ]
      },
      {
        "title": "Cần 18,75 MB đang bay",
        "text": [
          "Để ống luôn đầy, bên gửi cần đẩy ra trọn một vòng đi về dữ liệu trước khi ACK đầu tiên quay về: 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Window nhỏ hơn bất kỳ đều để ống trống một phần."
        ],
        "takeaway": "BDP = băng thông × RTT: số byte phải chưa được xác nhận cùng lúc.",
        "subs": { "fl": "cần: 18,75 MB" },
        "metrics": [ { "label": "BDP", "value": "18,75 MB" } ],
        "flows": [ "18,75 MB" ]
      },
      {
        "title": "Window 64 KB: 0,35% của link",
        "text": [
          "Với window 64 KB kiểu cũ, bên gửi đứng lại sau 64 KB và chờ 150 ms để có ACK. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "Đây là một <b>long fat network</b>: nó cần window scaling và socket buffer lớn, nếu không gigabit đó ngồi không."
        ],
        "subs": { "fl": "64 KB trên 18,75 MB" },
        "metrics": [ { "label": "Throughput", "value": "3,5 Mbit/s" }, { "label": "Link được dùng", "value": "0,35%" } ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Lần truyền nhỏ: độ trễ thắng",
        "text": [
          "Ana tải một trang 50 KB từ data center B, cũng cách 150 ms. Gửi 50 KB ở 1 Gbit/s mất 0,4 ms, nhưng TCP handshake và request tốn hai vòng đi về: 300 ms.",
          "Lần truyền nhỏ bị <b>giới hạn bởi độ trễ</b>."
        ],
        "subs": { "ana": "50 KB · 300 ms" },
        "metrics": [ { "label": "Truyền 50 KB", "value": "0,4 ms" }, { "label": "Vòng đi về", "value": "300 ms" } ],
        "flows": [ "SYN…", "GET" ]
      },
      {
        "title": "Link nhanh hơn hay đường ngắn hơn?",
        "text": [
          "Nâng lên 10 Gbit/s và Ana tiết kiệm khoảng 0,36 ms. Phục vụ trang từ chỗ cách 15 ms thay vào đó và cô tiết kiệm khoảng 270 ms.",
          "Lần truyền lớn cần window ít nhất bằng BDP; lần truyền nhỏ cần vòng đi về <b>ít hơn, ngắn hơn</b>."
        ],
        "takeaway": "Dữ liệu lớn bị giới hạn bởi window ÷ RTT; request nhỏ bởi số vòng đi về.",
        "subs": { "fl": "window ≥ 18,75 MB", "ana": "50 KB · 30 ms" },
        "metrics": [ { "label": "Băng thông ×10", "value": "−0,36 ms" }, { "label": "Gần hơn 10×", "value": "−270 ms" } ],
        "flows": [ "30 ms", "18,75 MB" ]
      }
    ],
    "quiz": [
      {
        "q": "Một đường 100 Mbit/s có RTT 80 ms. Bandwidth-delay product của nó là bao nhiêu?",
        "options": [ "1 MB", "8 MB", "100 KB", "12,5 MB" ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. Cần chừng đó đang bay để đường luôn bận."
      },
      {
        "q": "Một response API 20 KB mất 400 ms để tới qua link 1 Gbit/s với RTT 200 ms. Điều gì giúp nhiều nhất?",
        "options": [
          "Link 10 Gbit/s",
          "TCP window lớn hơn",
          "Dùng lại kết nối đang mở hoặc một server gần client hơn"
        ],
        "why": "Bản thân 20 KB chỉ mất vài micro giây để gửi. Thời gian là hai vòng đi về; bỏ bớt một vòng hoặc rút ngắn nó là cách duy nhất cải thiện lớn."
      }
    ]
  }
});
