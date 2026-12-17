// Tiếng Việt: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector và count to infinity",
    "summary": "Bốn router xếp thành hàng chia sẻ \"tôi tới được X trong N hop\" với hàng xóm; khi link tới X hỏng, hai router chuyền qua lại tin cũ cho tới khi số đếm lên 16.",
    "nodes": {
      "x": { "label": "Mạng X", "sub": "10.1.0.0/16" },
      "r1": { "label": "R1", "sub": "X: 1 hop (trực tiếp)" },
      "r2": { "label": "R2", "sub": "X: ?" },
      "r3": { "label": "R3", "sub": "X: ?" },
      "r4": { "label": "R4", "sub": "X: ?" },
      "rule": { "label": "Split horizon", "sub": "đừng kể cho hàng xóm về route bạn học từ chính nó" }
    },
    "edges": { "x-1": "link" },
    "steps": [
      {
        "title": "Mỗi router chỉ biết hàng xóm",
        "text": [
          "Bốn router xếp thành một hàng. R1 nối dây với Mạng X; các router khác chưa từng nghe tới nó.",
          "Trong định tuyến <b>distance vector</b> (RIP là ví dụ kinh điển), mỗi router đều đặn báo hàng xóm: \"tôi tới được X trong N hop\"."
        ],
        "metrics": [ { "label": "Cập nhật mỗi", "value": "30 s (RIP)" } ]
      },
      {
        "title": "Tin lan đi mỗi vòng một hop",
        "text": [
          "R1 báo R2 \"X trong 1\". R2 cộng một hop cho mình: \"X trong 2, qua R1\", rồi báo R3, R3 báo R4.",
          "Không router nào thấy toàn bộ mạng. Mỗi router tin <b>khoảng cách của hàng xóm</b> và cộng 1."
        ],
        "subs": { "r2": "X: 2 qua R1", "r3": "X: 3 qua R2", "r4": "X: 4 qua R3" },
        "flows": [ "X trong 1", "X trong 2", "X trong 3" ]
      },
      {
        "title": "Link tới X hỏng",
        "text": [
          "Cáp giữa R1 và X bị đứt. R1 đánh dấu X là không tới được.",
          "Nhưng trước khi R1 kịp nói, bản cập nhật định kỳ của R2 tới: \"X trong 2\". R1 không biết route đó đi qua chính R1, nên tin luôn: X trong 3, qua R2. Một <b>vòng lặp định tuyến</b> ra đời."
        ],
        "subs": { "r1": "X: 3 qua R2 (sai)" },
        "flows": [ "X trong 2" ],
        "callout": "X mất rồi… ồ, R2 có nó trong 2!"
      },
      {
        "title": "Tin xấu leo lên: 3, 4, 5…",
        "text": [
          "R1 báo R2 \"X trong 3\". Route của R2 đi qua R1, nên nó cập nhật: X trong 4. R1 nghe 4 và lên 5, cứ thế.",
          "Suốt lúc đó packet cho X bị đá qua lại giữa R1 và R2. Đây là <b>count to infinity</b>."
        ],
        "subs": { "r1": "X: 5 qua R2", "r2": "X: 6 qua R1", "r3": "X: 7 qua R2", "r4": "X: 8 qua R3" },
        "metrics": [ { "label": "Số hop", "value": "3 → 4 → 5 …" } ],
        "flows": [ "X trong 3", "X trong 4", "X trong 5" ]
      },
      {
        "title": "16 nghĩa là \"không tới được\"",
        "text": [
          "RIP chặn đà leo bằng một trần: 16 hop được tính là <b>vô cực</b>. Khi số đếm chạm 16, cuối cùng mọi router bỏ route đó.",
          "Với cập nhật mỗi 30 giây, tới được đó có thể mất vài phút. Đó cũng là lý do RIP chỉ hợp với mạng rộng dưới 16 hop."
        ],
        "subs": { "r1": "X: 16 = không tới được", "r2": "X: 16 = không tới được", "r3": "X: 16 = không tới được", "r4": "X: 16 = không tới được" },
        "metrics": [ { "label": "Vô cực (RIP)", "value": "16" }, { "label": "Thời gian thống nhất", "value": "vài phút" } ],
        "flows": [ "X trong 16", null, null ]
      },
      {
        "title": "Split horizon chặn trò đá qua lại",
        "text": [
          "Cách sửa cho trường hợp này: <b>split horizon</b>. R2 học X từ R1, nên nó không bao giờ quảng bá X ngược lại cho R1 (hoặc, với poison reverse, gửi \"X trong 16\").",
          "Khi link hỏng, R1 không nghe thấy gì vọng lại, giữ X là không tới được, và tin xấu lan ra trong một lượt."
        ],
        "takeaway": "Distance vector đơn giản nhưng chậm nghe tin xấu; split horizon và mức tối đa 16 giữ vòng lặp ngắn.",
        "subs": { "r1": "X: không tới được", "r2": "X: không tới được", "r3": "X: không tới được", "r4": "X: không tới được" },
        "flows": [ "X không tới được", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Trong định tuyến distance vector, router gửi gì cho hàng xóm?",
        "options": [
          "Bản đồ mọi link trong mạng",
          "Danh sách đích của nó và số hop cần để tới mỗi đích",
          "Chỉ các route thay đổi, flood tới mọi router",
          "Các packet nó không giao được"
        ],
        "why": "Mỗi router chia sẻ khoảng cách của chính nó tới từng đích (\"vector\" của nó) chỉ với hàng xóm trực tiếp."
      },
      {
        "q": "R2 học route tới X từ R1. Với split horizon, R2 báo gì cho R1 về X?",
        "options": [
          "Toàn bộ khoảng cách của nó tới X",
          "Không gì cả (hoặc \"X trong 16\" với poison reverse)",
          "Khoảng cách của chính R1 cộng một",
          "Rằng X đã chuyển chỗ"
        ],
        "why": "Quảng bá route ngược lại cho router bạn học nó từ đó chính là thứ cho phép hai bên chuyền tin cũ; split horizon chặn việc đó."
      }
    ]
  },
  "link-state": {
    "title": "Link state: ai cũng có bản đồ",
    "summary": "Năm router flood chi phí các link của mình cho tới khi mỗi router có cùng một bản đồ, rồi mỗi router chạy Dijkstra; khi một link hỏng chúng flood lại và tính lại trong chốc lát.",
    "nodes": {
      "a": { "label": "Router A", "sub": "biết: B 2, C 5" },
      "b": { "label": "Router B", "sub": "biết: A, C, D" },
      "c": { "label": "Router C", "sub": "biết: A, B, E" },
      "d": { "label": "Router D", "sub": "biết: B, E" },
      "e": { "label": "Router E", "sub": "biết: C, D" }
    },
    "edges": { "ab": "2", "ac": "5", "bc": "1", "bd": "3", "de": "2", "ce": "6" },
    "steps": [
      {
        "title": "Mỗi router biết link của chính nó",
        "text": [
          "Năm router trong mạng một công ty. Mỗi link có một <b>chi phí</b> do admin đặt: thấp hơn nghĩa là nhanh hơn hoặc rẻ hơn.",
          "Ban đầu, mỗi router chỉ biết link của chính nó. Router A biết: B chi phí 2, C chi phí 5."
        ],
        "metrics": [ { "label": "Router", "value": "5" }, { "label": "Link", "value": "6" } ]
      },
      {
        "title": "Flood link của bạn cho mọi người",
        "text": [
          "Mỗi router gói các link của mình vào một <b>link-state advertisement</b> (LSA) và gửi cho hàng xóm, hàng xóm chuyển nguyên vẹn cho hàng xóm của chúng.",
          "LSA của A \"A–B 2, A–C 5\" tới mọi router trong vài mili giây."
        ],
        "flows": [ "LSA của A", null, null, null ]
      },
      {
        "title": "Ai cũng có cùng bản đồ",
        "text": [
          "Khi LSA của mọi router đã lan ra, cả năm giữ cùng một <b>link-state database</b>: 5 router, 6 link, mọi chi phí.",
          "Khác với distance vector, không ai dựa vào ý kiến của hàng xóm; mỗi router thấy toàn cảnh."
        ],
        "takeaway": "Link state: chia sẻ sự thật về link của bạn, và để mọi router tự tính.",
        "subs": { "a": "bản đồ: 5 router, 6 link", "b": "bản đồ: 5 router, 6 link", "c": "bản đồ: 5 router, 6 link", "d": "bản đồ: 5 router, 6 link", "e": "bản đồ: 5 router, 6 link" }
      },
      {
        "title": "Mỗi router chạy Dijkstra trên bản đồ",
        "text": [
          "Router A chạy <b>thuật toán Dijkstra</b>: mở rộng các đường rẻ nhất từ chính nó ra ngoài. Để tới E: A–B–D–E tốn 2 + 3 + 2 = 7, rẻ hơn A–B–C–E (9) hay A–C–E (11).",
          "A gửi packet cho E tới B. Mỗi router tính cây của riêng nó theo cùng cách."
        ],
        "subs": { "a": "tới E: qua B · chi phí 7" },
        "metrics": [ { "label": "A → E", "value": "chi phí 7" } ],
        "flows": [ "tới E", null, null ]
      },
      {
        "title": "Một link hỏng: flood lại",
        "text": [
          "Link B–D sập. B và D nhận ra trong vòng một giây và flood LSA mới không có link đó.",
          "Mọi router cập nhật bản đồ và chạy lại Dijkstra. Không có chuyện qua lại chậm chạp: sự thật tới nơi và phép tính được làm lại. Sự phục hồi nhanh này gọi là <b>convergence</b> (hội tụ)."
        ],
        "subs": { "a": "bản đồ: 5 router, 5 link", "b": "bản đồ: 5 router, 5 link", "c": "bản đồ: 5 router, 5 link", "d": "bản đồ: 5 router, 5 link", "e": "bản đồ: 5 router, 5 link" },
        "flows": [ "B–D sập", null, "B–D sập", null ]
      },
      {
        "title": "Đường tốt nhất mới, trong chốc lát",
        "text": [
          "Đường ngắn nhất mới của A tới E là A–B–C–E: 2 + 1 + 6 = 9. Traffic chuyển sang ngay khi LSA mới tới.",
          "Đây là cách <b>OSPF</b> hoạt động bên trong phần lớn mạng công ty và ISP."
        ],
        "takeaway": "Flood sự thật về link, tính đường ngắn nhất tại chỗ, flood lại khi có thay đổi: nhanh và không vòng lặp khi các bản đồ khớp nhau.",
        "subs": { "a": "tới E: qua B · chi phí 9" },
        "metrics": [ { "label": "A → E", "value": "chi phí 9" }, { "label": "Phục hồi", "value": "thường < 1 s" } ],
        "flows": [ "tới E", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Router link-state gửi gì trong advertisement của nó?",
        "options": [
          "Khoảng cách của nó tới mọi đích",
          "Chi phí từng link của chính nó, flood tới mọi router",
          "Toàn bộ bảng định tuyến, chỉ cho hàng xóm",
          "Chỉ đường ngắn nhất nó đã tính"
        ],
        "why": "Mỗi router chỉ mô tả link của chính nó; flooding đưa thông tin đó tới mọi router, và mỗi router tự dựng bản đồ đầy đủ rồi chạy Dijkstra."
      },
      {
        "q": "Link: A–B 1, B–E 8, A–C 4, C–E 3. Đường rẻ nhất từ A tới E là gì?",
        "options": [ "A–B–E, chi phí 9", "A–C–E, chi phí 7", "A–B–C–E", "Bằng nhau" ],
        "why": "A–C–E = 4 + 3 = 7 thắng A–B–E = 1 + 8 = 9. Dijkstra so tổng chi phí đường đi, không phải hop đầu tiên."
      }
    ]
  },
  "bgp": {
    "title": "BGP: các mạng tới được nhau thế nào",
    "summary": "Một ngân hàng công bố /24 của mình bằng BGP, ISP của Ana chọn đường qua một mạng transit, Mallory kéo traffic đi bằng một /25 cụ thể hơn, và RPKI khiến ISP từ chối nó.",
    "nodes": {
      "isp": { "label": "ISP của Ana", "sub": "AS64500" },
      "tr": { "label": "Transit", "sub": "AS64503" },
      "cl": { "label": "Cloud", "sub": "AS64501" },
      "bank": { "label": "Ngân hàng", "sub": "AS64502 · 198.51.100.0/24" },
      "mal": { "label": "Mallory", "sub": "AS64511", "tag": "kẻ tấn công" },
      "roa": { "label": "Bản ghi RPKI (ROA)", "sub": "198.51.100.0/24 · tối đa /24 · AS64502" }
    },
    "edges": { "b-t": "công bố", "m-c": "công bố" },
    "steps": [
      {
        "title": "Internet là mạng của các mạng",
        "text": [
          "Mỗi ISP, cloud và công ty lớn vận hành mạng riêng, một <b>autonomous system</b> (AS) có số như AS64500. Bên trong, họ định tuyến thế nào tùy ý.",
          "Giữa các AS, họ nói một giao thức: BGP. Ở đây có: ISP của Ana, một nhà cung cấp transit, một cloud và một ngân hàng."
        ],
        "metrics": [ { "label": "Số AS trên internet", "value": "~75.000" } ]
      },
      {
        "title": "Ngân hàng công bố khối của mình",
        "text": [
          "Ngân hàng báo hàng xóm: \"198.51.100.0/24 tới được qua tôi\", với <b>AS path</b> <code>64502</code>.",
          "Transit thêm số của mình vào phía trước và chuyển tiếp: <code>64503 64502</code>. Cloud thêm số của mình và cũng báo cho ISP."
        ],
        "subs": { "isp": "AS64500 · 2 đường tới ngân hàng" },
        "flows": [ "path 64502", "64503 64502", null, "64501 64503 64502" ]
      },
      {
        "title": "ISP chọn một đường",
        "text": [
          "ISP có hai route cho cùng một khối. BGP áp dụng <b>chính sách</b> trước (ví dụ, ưu tiên đường mang lại nhiều tiền hơn hoặc tốn ít tiền hơn), rồi tới AS path ngắn hơn.",
          "Ở đây chính sách trung lập, nên đường 2 AS qua Transit thắng. Traffic của Ana tới ngân hàng đi đường đó."
        ],
        "takeaway": "BGP chọn đường theo chính sách trước, rồi theo độ dài AS path, không theo tốc độ.",
        "subs": { "isp": "AS64500 · qua 64503 64502" },
        "flows": [ "Ana → ngân hàng", null ]
      },
      {
        "title": "Mallory công bố một khối cụ thể hơn",
        "text": [
          "Mạng của Mallory, AS64511, công bố <code>198.51.100.0/25</code> với origin AS64511: một nửa /24 của ngân hàng. Nhiều mạng drop route dài hơn /24, nhưng cloud không lọc khách hàng của mình.",
          "Đây là một vụ <b>hijack</b>. Một thông báo nhầm của một mạng bị cấu hình sai (route leak) gây hại y như vậy."
        ],
        "subs": { "isp": "AS64500 · có /24 và /25" },
        "flows": [ "/25 path 64511", null ]
      },
      {
        "title": "Route cụ thể hơn thắng",
        "text": [
          "Ana vào ngân hàng ở <code>198.51.100.10</code>. Router của ISP dùng <b>longest-prefix match</b>: /25 thắng /24, bất kể AS path.",
          "Packet của cô tới Mallory, người có thể drop, đọc hoặc giả mạo trang web."
        ],
        "metrics": [ { "label": "Traffic tới ngân hàng", "value": "bị hijack" } ],
        "flows": [ "Ana → ngân hàng?", null ]
      },
      {
        "title": "RPKI: bằng chứng có chữ ký về ai được công bố",
        "text": [
          "Cách sửa: ngân hàng công bố một <b>ROA</b> có chữ ký trong RPKI: \"198.51.100.0/24, độ dài tối đa /24, origin AS64502\".",
          "ISP kiểm tra mọi route theo đó. /25 của Mallory sai origin và quá dài: không hợp lệ, bị từ chối. Traffic của Ana quay lại đi qua Transit."
        ],
        "takeaway": "BGP tin các thông báo; RPKI cho các mạng kiểm tra ai được phép khởi tạo một prefix.",
        "subs": { "isp": "AS64500 · /25 bị từ chối (RPKI)" },
        "metrics": [ { "label": "/25 của Mallory", "value": "bị từ chối" } ],
        "flows": [ "/25 không hợp lệ", "Ana → ngân hàng", null ]
      }
    ],
    "quiz": [
      {
        "q": "Một ISP nhận hai route cho cùng một prefix: AS path \"64510 64502\" và \"64509 64507 64502\". Không có chính sách đặc biệt, BGP chọn route nào?",
        "options": [
          "Route có nhiều AS hơn, để dự phòng",
          "AS path ngắn hơn: 64510 64502",
          "Route có độ trễ thấp hơn, do BGP đo",
          "Cả hai, chia traffic 50/50"
        ],
        "why": "Sau chính sách (local preference), BGP ưu tiên AS path ngắn nhất. Nó không đo độ trễ."
      },
      {
        "q": "Vì sao /25 của kẻ hijack kéo traffic khỏi /24 hợp lệ, dù AS path dài hơn?",
        "options": [
          "Router chuyển tiếp theo longest-prefix match, nên /25 cụ thể hơn thắng",
          "BGP luôn tin thông báo mới nhất",
          "/24 hết hạn khi /25 xuất hiện",
          "AS path dài hơn được ưu tiên"
        ],
        "why": "Việc chọn đường so các route cho cùng một prefix. /25 là một prefix khác, cụ thể hơn, và forwarding luôn lấy khớp dài nhất."
      }
    ]
  }
});
