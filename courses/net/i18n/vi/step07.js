// Tiếng Việt: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Packet mất và gửi lại",
    "summary": "Laptop của Ana gửi năm segment và segment thứ ba bị drop: bên nhận cứ đòi 3, một timer hết giờ, và một lần gửi lại lấp chỗ trống.",
    "nodes": {
      "snd": { "label": "Laptop của Ana", "sub": "đang upload file" },
      "rcv": { "label": "Server", "sub": "198.51.100.20", "tag": "server" },
      "s1": { "label": "1" }, "s2": { "label": "2" }, "s3": { "label": "3" }, "s4": { "label": "4" }, "s5": { "label": "5" },
      "r1": { "label": "1" }, "r2": { "label": "2" }, "r3": { "label": "3" }, "r4": { "label": "4" }, "r5": { "label": "5" }
    },
    "edges": { "data": "segment", "ack": "ACK" },
    "groups": { "sbuf": "Bên gửi: giữ bản sao tới khi được ACK", "rbuf": "Bên nhận: những gì đã tới" },
    "steps": [
      {
        "title": "Gửi, giữ bản sao, chờ ACK",
        "text": [
          "Ana upload một file thành năm segment (cỡ minh họa). TCP giữ bản sao của mỗi segment tới khi bên nhận xác nhận bằng một <b>acknowledgment</b> (ACK).",
          "Trong cách đánh số minh họa, \"ACK n\" nghĩa là \"tôi có mọi thứ trước n; gửi n tiếp đi\"."
        ],
        "metrics": [ { "label": "Đã gửi", "value": "5 segment" }, { "label": "RTT", "value": "100 ms" } ],
        "flows": [ "1–5" ]
      },
      {
        "title": "Segment 3 bị drop",
        "text": [
          "Một router bận trên đường drop segment 3. Segment 1, 2, 4 và 5 tới nơi.",
          "Bên nhận giờ có một <b>khoảng trống</b>: nó không thể đưa 4 và 5 cho app trước 3, nên giữ chúng lại."
        ],
        "metrics": [ { "label": "Thiếu", "value": "segment 3" } ],
        "flows": [ "1", "2", "3 mất", "4", "5" ]
      },
      {
        "title": "Bên nhận cứ đòi 3",
        "text": [
          "Sau 1 và 2 bên nhận trả ACK 2, rồi ACK 3. Khi 4 và 5 tới nó chỉ có thể lặp lại ACK 3: hai <b>duplicate ACK</b>.",
          "Bên gửi giờ có thể bỏ bản sao của 1 và 2. Nó vẫn giữ 3, 4 và 5."
        ],
        "flows": [ "ACK 2", "ACK 3", "ACK 3 (dup)", "ACK 3 (dup)" ],
        "callout": "ACK 3, ACK 3, ACK 3… 3 đâu rồi?"
      },
      {
        "title": "Timer hết giờ",
        "text": [
          "Mỗi segment gửi đi khởi động một <b>retransmission timeout</b> (RTO). TCP đặt nó từ RTT đo được cộng một khoảng dư cho độ dao động; ở đây là 300 ms minh họa cho RTT 100 ms.",
          "Không có ACK nào vượt quá 3 tới kịp, nên timer kích hoạt."
        ],
        "subs": { "snd": "timer của 3 hết giờ" },
        "metrics": [ { "label": "RTT đo được", "value": "100 ms" }, { "label": "RTO (minh họa)", "value": "300 ms" } ]
      },
      {
        "title": "Gửi lại 3; một ACK bao hết",
        "text": [
          "Bên gửi gửi lại segment 3 từ bản sao. Bên nhận lấp khoảng trống, đưa 1 tới 5 cho app, và trả lời ACK 6.",
          "Chỉ một <b>cumulative ACK</b> đó xác nhận 3, 4 và 5 cùng lúc."
        ],
        "subs": { "snd": "cả 5 đã xác nhận" },
        "labels": { "data": "gửi lại 3" },
        "metrics": [ { "label": "Đã giao", "value": "5 trên 5" }, { "label": "Gửi lại", "value": "1" } ],
        "flows": [ "3 lần nữa", "ACK 6" ]
      },
      {
        "title": "Nhanh hơn: ba duplicate, gửi lại ngay",
        "text": [
          "Trong một lần truyền dài hơn, segment 6 và 7 sẽ tới sau và mang thêm hai ACK 3 nữa. Sau <b>ba duplicate ACK</b> TCP gửi lại ngay mà không chờ timer: fast retransmit.",
          "Với chỉ năm segment thì mới có hai duplicate, nên timer phải làm việc đó."
        ],
        "takeaway": "Giữ bản sao, chờ ACK, gửi lại khi timeout hoặc khi có 3 duplicate ACK.",
        "flows": [ "dup ACK 3", "gửi lại 3" ],
        "callout": "3 duplicate ACK → gửi lại ngay, bỏ qua timeout"
      }
    ],
    "quiz": [
      {
        "q": "Bên gửi gửi segment 1–10 và segment 4 bị mất. Mọi thứ khác tới nơi. Bên nhận gửi gì về sau khi segment 7 tới (minh họa \"ACK n = gửi n tiếp\")?",
        "options": [ "ACK 8", "ACK 4", "ACK 7", "Không gì cho tới khi 4 tới" ],
        "why": "ACK là cộng dồn: bên nhận chỉ xác nhận được tới khoảng trống đầu tiên, nên mỗi segment sau chỗ mất lại kích thêm một ACK 4."
      },
      {
        "q": "Vì sao TCP đặt retransmission timeout theo RTT đo được thay vì cố định 1 giây?",
        "options": [
          "Giá trị cố định quá chậm trên đường ngắn và gửi lại quá sớm trên đường dài",
          "RFC cấm số tròn",
          "Để bên nhận báo bên gửi phải chờ bao lâu"
        ],
        "why": "Đường đi dao động từ 1 ms tới hàng trăm ms. Timeout bám theo RTT thật phản ứng nhanh mà không kích hoạt khi ACK vẫn còn đang trên đường."
      }
    ]
  },
  "sliding-window": {
    "title": "Sliding window",
    "summary": "Gửi một segment mỗi vòng đi về để link 100 Mbit/s gần như ngồi không; một cửa sổ segment đang bay sửa được chuyện đó, và window ÷ RTT đặt ra giới hạn tốc độ.",
    "nodes": {
      "snd": { "label": "Bên gửi", "sub": "file lớn", "tag": "server" },
      "rcv": { "label": "Bên nhận", "sub": "laptop của Ana" },
      "c1": { "label": "1" }, "c2": { "label": "2" }, "c3": { "label": "3" }, "c4": { "label": "4" },
      "c5": { "label": "5" }, "c6": { "label": "6" }, "c7": { "label": "7" }, "c8": { "label": "8" }
    },
    "edges": { "data": "link 100 Mbit/s", "ack": "ACK" },
    "groups": { "w1": "window = 4", "w2": "window = 4, trượt 2" },
    "steps": [
      {
        "title": "Stop-and-wait: một segment mỗi vòng đi về",
        "text": [
          "Bên gửi tin cậy đơn giản nhất gửi một segment (1.460 byte), rồi chờ ACK của nó trước khi gửi cái tiếp. Đó là <b>stop-and-wait</b>.",
          "Với RTT 100 ms nó chuyển 1.460 byte mỗi 100 ms: khoảng 0,12 Mbit/s."
        ],
        "metrics": [ { "label": "RTT", "value": "100 ms" }, { "label": "Throughput", "value": "0,12 Mbit/s" } ],
        "flows": [ "1", "ACK" ]
      },
      {
        "title": "Link ngồi không 99,9% thời gian",
        "text": [
          "Đẩy 1.460 byte lên link 100 Mbit/s mất khoảng 0,12 ms. Rồi link <b>ngồi không</b> trong phần còn lại của vòng đi về 100 ms.",
          "Nút thắt không phải là link. Mà là việc chờ đợi."
        ],
        "subs": { "snd": "đang chờ ACK…" },
        "metrics": [ { "label": "Link bận", "value": "0,1%" }, { "label": "Link rảnh", "value": "99,9%" } ],
        "flows": [ "2" ]
      },
      {
        "title": "Một cửa sổ: nhiều segment đang bay",
        "text": [
          "<b>Sliding window</b> cho bên gửi có nhiều segment chưa được xác nhận đang bay. Với window bằng 4 (minh họa), segment 1–4 rời đi liền nhau.",
          "Bên gửi chỉ chờ khi cả 4 đã ra và chưa cái nào được ACK."
        ],
        "subs": { "snd": "4 đang bay" },
        "metrics": [ { "label": "Đang bay", "value": "4 segment" } ],
        "flows": [ "1–4" ]
      },
      {
        "title": "Mỗi ACK làm cửa sổ trượt",
        "text": [
          "ACK cho 1 và 2 quay về, nên cửa sổ <b>trượt</b> lên hai: segment 5 và 6 được đi ngay.",
          "Cửa sổ luôn bao segment cũ nhất chưa ACK cộng vài segment tiếp theo."
        ],
        "subs": { "snd": "3–6 đang bay" },
        "flows": [ "ACK 1, 2", "5, 6" ]
      },
      {
        "title": "Giới hạn tốc độ: window ÷ RTT",
        "text": [
          "Mỗi vòng đi về gửi tối đa một window, nên <b>throughput ≤ window ÷ RTT</b>. Một window 64 KB cổ điển qua 100 ms cho 640 KB/s, khoảng 5 Mbit/s.",
          "Đó là trần kể cả trên link 100 Mbit/s."
        ],
        "takeaway": "Throughput ≤ window ÷ RTT, bất kể tốc độ link.",
        "subs": { "snd": "window 64 KB" },
        "metrics": [ { "label": "Window", "value": "64 KB" }, { "label": "Throughput", "value": "~5 Mbit/s" } ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Lấp đầy link cần window lớn hơn",
        "text": [
          "Để lấp 100 Mbit/s ở RTT 100 ms, cần 1,25 MB đang bay. Trường window của TCP dài 16 bit (tối đa 64 KB), nên tùy chọn <b>window scale</b> nhân nó lên, tới khoảng 1 GB.",
          "Các hệ thống hiện đại bật nó theo mặc định."
        ],
        "takeaway": "Window ≥ tốc độ link × RTT, nếu không link phải chờ.",
        "subs": { "snd": "window 1,25 MB" },
        "metrics": [ { "label": "Window", "value": "1,25 MB" }, { "label": "Throughput", "value": "100 Mbit/s" } ],
        "flows": [ "1,25 MB", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "Một lần truyền dùng window 32 KB trên đường có RTT 200 ms. Tốc độ tối đa của nó khoảng bao nhiêu?",
        "options": [ "160 KB/s (khoảng 1,3 Mbit/s)", "32 KB/s", "6,4 MB/s", "Bằng tốc độ link" ],
        "why": "Mỗi vòng đi về một window: 32 KB ÷ 0,2 s = 160 KB/s, bất kể link nhanh cỡ nào."
      },
      {
        "q": "Điều gì làm stop-and-wait chậm trên đường dài?",
        "options": [
          "Segment quá lớn",
          "Bên gửi ngồi không trọn một RTT sau mỗi segment",
          "ACK lớn hơn dữ liệu"
        ],
        "why": "Gửi chỉ mất một phần nhỏ của mili giây; phần còn lại của mỗi vòng đi về là chờ. Window lấp khoảng chờ đó bằng thêm segment."
      }
    ]
  },
  "flow-control": {
    "title": "Flow control: đừng làm ngập bên nhận",
    "summary": "Một server nhanh gửi file tải lớn tới một app điện thoại chậm: điện thoại báo buffer còn trống bao nhiêu, và khi về 0 thì server dừng lại và thăm dò.",
    "nodes": {
      "srv": { "label": "Server", "sub": "gửi được 50 MB/s", "tag": "server" },
      "buf": { "label": "Receive buffer", "sub": "dùng 0 / 64 KB", "tag": "TCP" },
      "app": { "label": "App podcast", "sub": "đọc chậm" },
      "probe": { "label": "Window probe", "sub": "1 byte: \"vẫn là 0?\"" }
    },
    "edges": { "data": "dữ liệu", "ack": "ACK", "read": "app đọc" },
    "groups": { "ph": "Điện thoại Ana" },
    "steps": [
      {
        "title": "Bên gửi nhanh, bên đọc chậm",
        "text": [
          "Một server gửi cho điện thoại của Ana một podcast 200 MB. Dữ liệu tới chờ trong <b>receive buffer</b> của điện thoại cho tới khi app đọc nó.",
          "App đang bận và mỗi lần chỉ đọc 16 KB. Buffer chứa được 64 KB."
        ],
        "metrics": [ { "label": "Buffer", "value": "64 KB" }, { "label": "Trống", "value": "64 KB" } ],
        "flows": [ "dữ liệu", "16 KB" ]
      },
      {
        "title": "Mỗi ACK nói còn bao nhiêu chỗ",
        "text": [
          "Mỗi ACK mang <b>receive window</b> (rwnd): chỗ trống trong buffer. Bên gửi không bao giờ để dữ liệu chưa ACK đang bay nhiều hơn số đó.",
          "Dữ liệu dồn lại: dùng 40 KB, nên rwnd = 24 KB."
        ],
        "subs": { "buf": "dùng 40 / 64 KB" },
        "labels": { "ack": "ACK, rwnd" },
        "metrics": [ { "label": "Trống", "value": "24 KB" } ],
        "flows": [ "dữ liệu", "rwnd 24 KB" ]
      },
      {
        "title": "Buffer đầy: rwnd = 0",
        "text": [
          "Buffer đầy. Điện thoại ACK với rwnd = 0, một <b>zero window</b>: \"dừng lại, tôi hết chỗ\".",
          "Server tạm dừng. Không gì bị mất; các byte chỉ chờ ở bên gửi."
        ],
        "subs": { "buf": "dùng 64 / 64 KB", "srv": "tạm dừng" },
        "metrics": [ { "label": "Trống", "value": "0 KB" }, { "label": "Gửi", "value": "tạm dừng" } ],
        "flows": [ "rwnd 0" ]
      },
      {
        "title": "App đọc; cửa sổ mở lại",
        "text": [
          "App đọc 16 KB. Điện thoại gửi một <b>window update</b>: rwnd = 16 KB.",
          "Server gửi thêm đúng 16 KB, không nhanh hơn tốc độ app rút buffer."
        ],
        "subs": { "buf": "48 → 64 / 64 KB", "srv": "gửi 16 KB" },
        "metrics": [ { "label": "Trống", "value": "16 KB → 0" } ],
        "flows": [ "16 KB", "rwnd 16 KB", "16 KB" ]
      },
      {
        "title": "Nếu update bị mất: thăm dò",
        "text": [
          "Nếu window update đó bị mất, cả hai bên có thể chờ mãi. Nên khi rwnd là 0, bên gửi giữ một timer và gửi một <b>window probe</b> nhỏ xíu; reply mang rwnd hiện tại.",
          "Probe lặp lại với khoảng cách tăng dần tới khi cửa sổ mở."
        ],
        "takeaway": "Flow control: bên nhận đặt nhịp bằng cách báo buffer còn trống.",
        "subs": { "buf": "dùng 32 / 64 KB", "srv": "đang thăm dò" },
        "flows": [ "probe", "rwnd 32 KB" ]
      }
    ],
    "quiz": [
      {
        "q": "Bên nhận báo rwnd = 8 KB. Bên gửi có 1 MB đang xếp hàng và một link nhanh. Nó được để bao nhiêu dữ liệu mới đang bay?",
        "options": [ "1 MB", "8 KB", "64 KB", "Không gì cho tới khi rwnd là 0" ],
        "why": "Bên gửi giới hạn dữ liệu chưa xác nhận theo window bên nhận đã báo, bất kể nó đang xếp hàng bao nhiêu."
      },
      {
        "q": "Vì sao bên gửi cứ thăm dò khi rwnd là 0?",
        "options": [
          "Để đo RTT",
          "Vì update mở lại cửa sổ có thể bị mất, và không gì khác kích một reply",
          "Để giữ receive buffer luôn ấm"
        ],
        "why": "Window update là một ACK trơn không có dữ liệu, nên không ai gửi lại nếu nó mất. Probe khiến bên nhận lặp lại window hiện tại."
      }
    ]
  }
});
