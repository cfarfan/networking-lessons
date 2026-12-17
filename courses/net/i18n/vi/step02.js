// Tiếng Việt: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Switch học xem thiết bị ở đâu",
    "summary": "Một switch 4 port bắt đầu với bảng trống, học MAC và port của từng bên gửi, chỉ flood khi chưa biết, và chẳng mấy chốc gửi mỗi frame ra đúng một port.",
    "nodes": {
      "sw": { "label": "Switch", "sub": "4 port" },
      "tbl": { "label": "Bảng MAC", "sub": "(trống)" },
      "ana": { "label": "Ana", "sub": "a4:5e… · port 1" },
      "ben": { "label": "Ben", "sub": "f0:18… · port 2" },
      "prn": { "label": "Máy in", "sub": "00:1b… · port 3" },
      "nas": { "label": "File server", "sub": "3c:7d… · port 4" }
    },
    "edges": { "a-s": "port 1", "s-b": "port 2", "s-p": "port 3", "s-n": "port 4" },
    "steps": [
      {
        "title": "Switch mới chưa biết gì",
        "text": [
          "Một văn phòng cắm bốn thiết bị vào một <b>switch</b> 4 port. Khác với link chung, switch có thể gửi frame ra chỉ một port.",
          "Để làm vậy nó cần biết địa chỉ MAC nào nằm sau port nào. Bảng của nó lúc đầu trống."
        ],
        "metrics": [ { "label": "Số mục trong bảng", "value": "0" } ]
      },
      {
        "title": "Học từ bên gửi",
        "text": [
          "Ana gửi một frame cho Ben. Nó vào ở port 1, từ MAC <code>a4:5e…</code>.",
          "Switch ghi lại: <b>MAC nguồn → port</b>. Giờ nó biết Ana ở đâu, chỉ bằng cách nhìn cô gửi."
        ],
        "subs": { "tbl": "a4:5e… → port 1" },
        "metrics": [ { "label": "Số mục trong bảng", "value": "1" } ],
        "flows": [ "tới f0:18…", "học" ]
      },
      {
        "title": "Đích chưa biết: flood",
        "text": [
          "<code>f0:18…</code> của Ben ở đâu? Chưa có trong bảng. Nên switch <b>flood</b>: chép frame ra mọi port trừ port nó vừa đi vào.",
          "Ben giữ lại; máy in và file server drop nó."
        ],
        "metrics": [ { "label": "Số bản gửi", "value": "3" } ],
        "flows": [ "bản sao", "bản sao", "bản sao" ]
      },
      {
        "title": "Câu trả lời dạy nó phía bên kia",
        "text": [
          "Ben trả lời. Frame của anh vào ở port 2, nên switch học <code>f0:18…</code> → port 2.",
          "Đích, là Ana, đã có trong bảng, nên frame này chỉ ra port 1: đó là <b>forwarding</b>."
        ],
        "subs": { "tbl": "a4:5e… → port 1 · f0:18… → port 2" },
        "metrics": [ { "label": "Số mục trong bảng", "value": "2" }, { "label": "Số bản gửi", "value": "1" } ],
        "flows": [ "tới a4:5e…", "học", "chỉ port 1" ]
      },
      {
        "title": "Giờ frame đi tới một port",
        "text": [
          "Từ đây, Ana → Ben vào port 1 và ra port 2, không đi đâu khác. Máy in và file server thậm chí không thấy nó.",
          "Mỗi port chỉ nhận <b>traffic của riêng nó</b>, nên hai cặp có thể nói chuyện hết tốc độ cùng lúc."
        ],
        "takeaway": "Học nguồn, tra đích, chuyển ra một port; chỉ flood khi chưa biết.",
        "metrics": [ { "label": "Số bản gửi", "value": "1 (trước là 3)" } ],
        "flows": [ "tới Ben", "chỉ port 2" ]
      },
      {
        "title": "Các mục hết hạn",
        "text": [
          "Thiết bị di chuyển và rút dây, nên mỗi mục có một bộ đếm giờ, thường là 300 giây. MAC nào im lặng lâu như vậy sẽ bị <b>xóa vì hết hạn</b>.",
          "Sau đó, frame tiếp theo gửi tới nó lại bị flood và switch học lại, vài frame sau."
        ],
        "takeaway": "Bảng của switch là một cache được lấp đầy bằng cách lắng nghe.",
        "subs": { "tbl": "mỗi mục: hết hạn sau 300 s im lặng" },
        "metrics": [ { "label": "Thời gian hết hạn", "value": "300 s" } ],
        "flows": [ "hết hạn" ]
      }
    ],
    "quiz": [
      {
        "q": "Switch chưa từng thấy MAC 3c:7d… gửi gì. Một frame gửi tới 3c:7d… đến ở port 1. Switch làm gì?",
        "options": [
          "Drop nó",
          "Gửi nó ra mọi port trừ port 1",
          "Gửi nó ngược lại ra port 1",
          "Hỏi router xem 3c:7d… ở đâu"
        ],
        "why": "Đích chưa biết sẽ bị flood ra mọi port khác. Switch sẽ học port của 3c:7d… ngay lần đầu thiết bị đó gửi."
      },
      {
        "q": "Switch học Ana ở port nào bằng cách nào?",
        "options": [
          "Từ MAC đích của các frame gửi tới Ana",
          "Từ MAC nguồn của các frame Ana gửi",
          "Từ địa chỉ IP của Ana",
          "Admin gõ vào"
        ],
        "why": "Mỗi frame mang MAC của bên gửi, và switch biết frame vào ở port nào: cặp đó được ghi vào bảng."
      }
    ]
  },
  "vlans": {
    "title": "VLAN: một switch, nhiều mạng riêng",
    "summary": "Một văn phòng nhỏ chia một switch thành VLAN nhân viên và VLAN khách, để broadcast của khách không lọt vào và Mallory chỉ tới được file server qua một router.",
    "nodes": {
      "sw": { "label": "Switch văn phòng", "sub": "port 1–5" },
      "ana": { "label": "Ana", "sub": "nhân viên · port 1" },
      "files": { "label": "File server", "sub": "nhân viên · port 2" },
      "phone": { "label": "Điện thoại khách", "sub": "khách · port 3" },
      "mal": { "label": "Mallory", "sub": "khách · port 4", "tag": "kẻ tấn công" },
      "rtr": { "label": "Router", "sub": "luật giữa các VLAN" }
    },
    "edges": { "s-r": "trunk · port 5" },
    "groups": { "g10": "VLAN 10 · nhân viên", "g20": "VLAN 20 · khách" },
    "steps": [
      {
        "title": "Nhân viên và khách trên một switch",
        "text": [
          "Một văn phòng nhỏ có một switch. Laptop nhân viên và file server cắm vào đó, Wi-Fi khách cũng vậy.",
          "Là một mạng duy nhất, mọi broadcast của khách đều tới máy nhân viên, và Mallory, một vị khách, có thể gửi frame thẳng tới file server. Một switch nghĩa là một <b>broadcast domain</b>."
        ],
        "metrics": [ { "label": "Số mạng", "value": "1" } ],
        "flows": [ "tới file server", null ]
      },
      {
        "title": "Đặt mỗi port vào một VLAN",
        "text": [
          "Admin gán port vào một <b>VLAN</b> (LAN ảo): port 1–2 vào VLAN 10 cho nhân viên, port 3–4 vào VLAN 20 cho khách.",
          "Giờ switch hoạt động như hai switch riêng. Frame từ một port VLAN 20 chỉ bao giờ ra qua các port VLAN 20."
        ],
        "subs": { "sw": "VLAN 10: 1–2 · VLAN 20: 3–4" },
        "metrics": [ { "label": "Số mạng", "value": "2" } ],
        "flows": [ "tới file server" ],
        "callout": "port 2 là VLAN 10: không dành cho bạn"
      },
      {
        "title": "Broadcast ở lại bên trong",
        "text": [
          "Điện thoại khách gửi một broadcast. Switch chỉ flood nó tới port VLAN 20 còn lại, của Mallory.",
          "Ana và file server không bao giờ thấy nó. Mỗi VLAN là một <b>broadcast domain</b> riêng."
        ],
        "takeaway": "VLAN chia một switch vật lý thành các mạng riêng.",
        "flows": [ "broadcast", null ]
      },
      {
        "title": "Trunk chở frame có tag",
        "text": [
          "Muốn ra khỏi VLAN, frame phải đi qua router. Một sợi cáp tới router chở cả hai VLAN: đó là <b>trunk</b>.",
          "Trên trunk, mỗi frame được gắn một tag 802.1Q 4 byte mang số VLAN (12 bit, nên tối đa 4.094 VLAN)."
        ],
        "metrics": [ { "label": "Kích thước tag", "value": "4 B" }, { "label": "VLAN ID", "value": "1–4094" } ],
        "flows": [ "frame", "tag 10" ],
        "callout": "tag 802.1Q: VLAN 10"
      },
      {
        "title": "Router quyết định ai được qua",
        "text": [
          "Mallory thử lại. Frame của cô tới router với tag 20. Router có luật: khách được ra internet, không được vào VLAN 10.",
          "Nó drop packet của cô. Đi qua VLAN giờ là một <b>quyết định định tuyến</b> có luật, không phải chuyện tình cờ."
        ],
        "takeaway": "Cùng VLAN: switch giao. Khác VLAN: chỉ qua router, theo luật của nó.",
        "subs": { "rtr": "khách → nhân viên: cấm" },
        "metrics": [ { "label": "Mallory → file", "value": "bị chặn" } ],
        "flows": [ "tới file server", "tag 20" ]
      }
    ],
    "quiz": [
      {
        "q": "Trên một switch không có trunk, port 1–2 là VLAN 10 và port 3–4 là VLAN 20. Một thiết bị ở port 3 gửi broadcast. Port nào nhận được?",
        "options": [ "1, 2 và 4", "Chỉ 4", "Không port nào", "Tất cả, vì broadcast đi khắp nơi" ],
        "why": "Broadcast chỉ được flood trong VLAN của nó. (Nếu có trunk cũng chở VLAN 20, router cũng sẽ nhận một bản có tag.)"
      },
      {
        "q": "Vì sao link trunk thêm tag 802.1Q vào mỗi frame?",
        "options": [
          "Để mã hóa frame",
          "Để đầu bên kia biết frame thuộc VLAN nào",
          "Để frame vừa MTU",
          "Để thay địa chỉ MAC"
        ],
        "why": "Một sợi cáp chở nhiều VLAN; VLAN ID 12 bit trong tag cho bên nhận biết mỗi frame thuộc mạng nào."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: vì sao vòng lặp làm sập mạng",
    "summary": "Ba switch nối thành tam giác giam một broadcast trong vòng lặp vô tận; spanning tree chặn một port để phá vòng và mở lại khi một link hỏng.",
    "nodes": {
      "s1": { "label": "Switch 1", "sub": "ID 4096" },
      "s2": { "label": "Switch 2", "sub": "ID 8192" },
      "s3": { "label": "Switch 3", "sub": "ID 32768" },
      "ana": { "label": "Ana", "sub": "trên switch 2" },
      "ben": { "label": "Ben", "sub": "trên switch 3" }
    },
    "edges": { "2-1": "cáp A", "1-3": "cáp B", "3-2": "cáp dự phòng" },
    "steps": [
      {
        "title": "Một cáp dự phòng tạo thành tam giác",
        "text": [
          "Một văn phòng nối ba switch. Để sống sót khi đứt cáp, ai đó thêm sợi cáp thứ ba giữa switch 2 và 3.",
          "Giờ giữa hai switch bất kỳ có hai đường: một <b>vòng lặp</b>."
        ],
        "metrics": [ { "label": "Số đường giữa switch", "value": "2" } ]
      },
      {
        "title": "Một broadcast đi vòng mãi",
        "text": [
          "Ana gửi một broadcast. Switch 2 flood nó tới switch 1 và 3. Mỗi switch flood tiếp sang switch kia, rồi switch kia flood ngược về switch 2.",
          "Frame Ethernet không có bộ đếm hop, nên chẳng gì giết được chúng: một <b>vòng lặp broadcast</b>."
        ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Broadcast storm",
        "text": [
          "Mỗi vòng tạo thêm bản sao, và mỗi bản lại bị flood tiếp. Trong một giây các link đầy kín: một <b>broadcast storm</b>.",
          "Các switch thấy MAC của Ana xuất hiện ở các port khác nhau và liên tục viết lại bảng. Traffic của Ben không đi qua được."
        ],
        "metrics": [ { "label": "Mức dùng link", "value": "100%" }, { "label": "Frame mất", "value": "phần lớn" } ],
        "flows": [ "bản sao", null, null ]
      },
      {
        "title": "Spanning tree chặn một port",
        "text": [
          "Với <b>spanning tree protocol</b>, các switch trao đổi message nhỏ (BPDU) và bầu ra một root: ID thấp nhất, là switch 1.",
          "Mỗi switch giữ đường tốt nhất tới root. Trên cáp dự phòng, port của switch 3 thua và bị chặn: không frame dữ liệu nào đi qua. Vòng lặp biến mất."
        ],
        "takeaway": "Spanning tree biến vòng lặp thành cây bằng cách tắt vừa đủ port.",
        "subs": { "s1": "ID 4096 · root", "s3": "ID 32768 · chặn 1 port" },
        "labels": { "3-2": "bị chặn" },
        "callout": "ID thấp nhất thắng: tôi là root"
      },
      {
        "title": "Mỗi broadcast qua mỗi link một lần",
        "text": [
          "Broadcast của Ana giờ đi switch 2 → switch 1 → switch 3 → Ben, rồi dừng. Không gì quay lại.",
          "Cáp dự phòng nằm yên, là đường <b>chờ sẵn</b>."
        ],
        "metrics": [ { "label": "Bản sao mỗi broadcast", "value": "1 mỗi link" } ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Một cáp hỏng: đường dự phòng mở",
        "text": [
          "Cáp A bị đứt. Các switch nhận ra BPDU bị thiếu, tính lại cây, và switch 3 <b>bỏ chặn</b> port của nó.",
          "Rapid spanning tree làm việc này trong khoảng một giây; giao thức gốc mất 30–50 giây."
        ],
        "takeaway": "Cáp dư chỉ an toàn khi có spanning tree: một đường đang dùng, các đường kia chờ sẵn.",
        "subs": { "s3": "ID 32768 · mọi port chuyển" },
        "labels": { "3-2": "giờ đang chuyển" },
        "metrics": [ { "label": "Phục hồi (RSTP)", "value": "~1 s" }, { "label": "STP cổ điển", "value": "30–50 s" } ],
        "flows": [ "broadcast", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Vì sao một broadcast có thể chạy vòng mãi trong vòng lặp switch, còn IP packet trong vòng lặp định tuyến rồi sẽ chết?",
        "options": [
          "Switch nhanh hơn router",
          "Frame Ethernet không có TTL hay bộ đếm hop; IP packet thì có",
          "Broadcast lớn hơn",
          "Router drop mọi broadcast"
        ],
        "why": "Mỗi router giảm TTL của IP packet và drop nó khi về 0. Switch chuyển frame nguyên vẹn, nên frame chạy vòng không bao giờ hết hạn."
      },
      {
        "q": "Bốn switch nối thành vòng (bốn sợi cáp). Khi chạy spanning tree, bình thường bao nhiêu cáp chở dữ liệu?",
        "options": [ "4", "3", "2", "1" ],
        "why": "Một cây nối 4 switch có 3 link. Spanning tree chặn một port để cắt sợi cáp thứ tư, sợi đó chờ làm dự phòng."
      }
    ]
  }
});
