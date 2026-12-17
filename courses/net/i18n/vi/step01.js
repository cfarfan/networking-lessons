// Tiếng Việt: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frame và địa chỉ MAC",
    "summary": "Ba thiết bị dùng chung một link: mọi frame đều tới cả ba, và mỗi thiết bị chỉ giữ frame gửi tới địa chỉ MAC của chính nó (hoặc tới địa chỉ broadcast).",
    "nodes": {
      "ana": { "label": "Ana", "sub": "a4:5e:60:01:02:03" },
      "ben": { "label": "Ben", "sub": "f0:18:98:0b:0c:0d" },
      "prn": { "label": "Máy in", "sub": "00:1b:a9:44:55:66" },
      "seg": { "label": "Link chung", "sub": "một segment" },
      "fmt": { "label": "Frame header", "sub": "MAC đích · MAC nguồn · type" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Ba thiết bị trên một link",
        "text": [
          "Laptop của Ana, laptop của Ben và một máy in dùng chung một link: một kênh Wi-Fi, hoặc một Ethernet hub cũ. Bất cứ gì một máy gửi, cả ba đều nhận.",
          "Mỗi card mạng có một tên phần cứng 48 bit, đó là <b>địa chỉ MAC</b>, viết thành sáu cặp số hex."
        ],
        "metrics": [ { "label": "Kích thước MAC", "value": "48 bit" }, { "label": "Số MAC có thể", "value": "≈ 281 nghìn tỷ" } ]
      },
      {
        "title": "Frame ghi rõ gửi cho ai",
        "text": [
          "Ana gửi Ben một message. Card của cô đặt nó vào một <b>frame</b> có header bắt đầu bằng MAC đích (của Ben), rồi MAC nguồn (của cô).",
          "Ở đây không dùng địa chỉ IP: trên một link, MAC chính là tên."
        ],
        "flows": [ "tới f0:18:98…" ],
        "callout": "tới f0:18:98:0b:0c:0d · từ a4:5e:60:01:02:03"
      },
      {
        "title": "Ai cũng nghe, chỉ Ben giữ lại",
        "text": [
          "Frame tới cả Ben lẫn máy in. Mỗi card so MAC đích với MAC của chính nó.",
          "MAC của Ben khớp, nên card của anh chuyển frame lên trên. Máy in không khớp, nên nó lặng lẽ <b>drop</b> frame."
        ],
        "takeaway": "Trên link chung ai cũng nhận mọi frame; MAC quyết định ai giữ lại.",
        "subs": { "prn": "không phải của tôi · drop" },
        "flows": [ "khớp", "không phải tôi" ]
      },
      {
        "title": "Ben trả lời",
        "text": [
          "Ben trả lời với hai địa chỉ đổi chỗ: tới MAC của Ana, từ MAC của anh. Máy in cũng drop frame này.",
          "Một link chỉ nối các <b>thiết bị kề nhau</b>: muốn tới bất cứ gì ngoài link này, frame phải đi tới một router, và chuyện đó học sau."
        ],
        "subs": { "prn": "00:1b:a9:44:55:66" },
        "flows": [ "tới a4:5e:60…", null ],
        "callout": "tới a4:5e:60:01:02:03 · từ f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: frame cho tất cả",
        "text": [
          "Đôi khi Ana không biết phải hỏi ai, nên cô gửi tới MAC <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code>.",
          "Mọi card trên link đều giữ frame đó. Tìm MAC của router (ARP) và xin địa chỉ (DHCP) đều bắt đầu theo cách này."
        ],
        "takeaway": "MAC unicast: một card giữ. Broadcast ff:ff:ff:ff:ff:ff: mọi card đều giữ.",
        "subs": { "prn": "broadcast · giữ lại" },
        "flows": [ "tới ff:ff:ff:ff:ff:ff", null, null ],
        "callout": "tới ff:ff:ff:ff:ff:ff · từ a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Trên một kênh Wi-Fi chung, một frame gửi tới MAC của Ben đến được máy in. Card của máy in làm gì?",
        "options": [
          "Chuyển tiếp nó tới Ben",
          "So MAC đích, thấy không phải của mình, và drop nó",
          "Trả lời bằng một frame báo lỗi",
          "Giữ lại, vì mọi thiết bị đều giữ mọi frame"
        ],
        "why": "Mọi card trên link chung đều nhận mọi frame, nhưng chỉ chuyển lên trên frame gửi tới MAC của chính nó hoặc broadcast."
      },
      {
        "q": "MAC đích nào khiến mọi thiết bị trên link đều giữ frame?",
        "options": [ "00:00:00:00:00:00", "MAC của chính bên gửi", "ff:ff:ff:ff:ff:ff" ],
        "why": "Toàn bit 1, ff:ff:ff:ff:ff:ff, là địa chỉ broadcast: mọi card trên link đều nhận nó."
      }
    ]
  },
  "error-detection": {
    "title": "Bắt lỗi bit",
    "summary": "Nhiễu lật một bit trong frame của Ana; CRC-32 ở cuối frame không còn khớp, nên card của Ben drop nó và TCP gửi lại.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "gửi 1.500 B" },
      "wire": { "label": "Cáp", "sub": "chở các bit" },
      "ben": { "label": "Ben", "sub": "kiểm tra mọi frame" },
      "noise": { "label": "Nhiễu", "sub": "một động cơ gần đó" },
      "tcp": { "label": "TCP", "sub": "transport của Ana" },
      "par": { "label": "Bit parity (đồ chơi)", "sub": "1011 0010 → 4 số 1 → parity 0" }
    },
    "edges": { "a-w": "frame", "w-b": "frame", "n-w": "lật 1 bit", "t-a": "gửi lại" },
    "steps": [
      {
        "title": "Bit có thể tới sai",
        "text": [
          "Ana gửi Ben một frame 1.500 byte: 12.000 bit dưới dạng điện áp hoặc sóng radio. Nhiễu có thể biến một bit 1 thành 0 trên đường đi.",
          "Bên nhận cần một cách rẻ để phát hiện: <b>phát hiện lỗi</b>."
        ],
        "metrics": [ { "label": "Frame", "value": "12.000 bit" } ],
        "flows": [ "frame", null ]
      },
      {
        "title": "Bên gửi thêm CRC",
        "text": [
          "Trước khi gửi, card của Ana cho cả frame chạy qua một công thức cố định, <b>CRC-32</b>, và gắn kết quả 4 byte làm trường cuối của frame (FCS).",
          "Card của Ben sẽ chạy cùng công thức trên thứ nó nhận được."
        ],
        "metrics": [ { "label": "Trường kiểm tra", "value": "4 B" }, { "label": "Chi phí", "value": "0,3%" } ],
        "flows": [ "dữ liệu + CRC" ],
        "callout": "CRC-32 = 8f3a21c4 (ví dụ)"
      },
      {
        "title": "Nhiễu lật một bit",
        "text": [
          "Giữa đường cáp, một đợt <b>nhiễu</b> điện lật bit thứ 6.341 từ 1 thành 0.",
          "Không gì trên cáp nhận ra được. Frame vẫn trông như một frame bình thường."
        ],
        "flows": [ "frame", "zap", "bị hỏng" ]
      },
      {
        "title": "Kiểm tra thất bại: drop",
        "text": [
          "Card của Ben tính CRC trên frame nhận được: <code>1b07e95d</code>, không phải <code>8f3a21c4</code>. Không khớp.",
          "Card không cố sửa; nó chỉ <b>drop</b> frame. Ethernet không gửi lời phàn nàn nào về."
        ],
        "takeaway": "Link phát hiện lỗi và vứt frame đi; nó không sửa.",
        "subs": { "ben": "CRC sai · drop" },
        "metrics": [ { "label": "Frame", "value": "bị drop" } ],
        "flows": [ "bị hỏng" ],
        "callout": "nhận 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Lớp trên gửi lại",
        "text": [
          "TCP của Ana không bao giờ nhận được xác nhận cho dữ liệu đó. Sau một timeout nó <b>gửi lại</b>, trong một frame hoàn toàn mới với CRC mới.",
          "Bản này tới nơi nguyên vẹn và qua được kiểm tra."
        ],
        "subs": { "ben": "CRC ok · giữ lại" },
        "metrics": [ { "label": "Frame", "value": "đã giao" } ],
        "flows": [ "gửi lại", "frame", "CRC ok" ]
      },
      {
        "title": "Sao không dùng một bit parity?",
        "text": [
          "Cách kiểm tra đơn giản nhất là <b>bit parity</b>: đếm số bit 1. Lật hai bit, chẳng hạn một 0→1 và một 1→0, số đếm vẫn là bốn, nên parity báo \"ổn\".",
          "CRC-32 bắt mọi chuỗi lỗi dài tới 32 bit, và gần như mọi lỗi khác."
        ],
        "takeaway": "CRC rẻ, bắt được các lỗi thường gặp, và chỉ tốn 4 byte mỗi frame.",
        "subs": { "par": "1011 0010 → 1101 0010: vẫn 4 số 1 → qua!" },
        "metrics": [ { "label": "Parity", "value": "sót 2 lần lật" }, { "label": "CRC-32", "value": "bắt được" } ]
      }
    ],
    "quiz": [
      {
        "q": "Card Ethernet của Ben nhận một frame có CRC không khớp. Ở lớp link, chuyện gì xảy ra tiếp?",
        "options": [
          "Nó lật bit cho tới khi CRC khớp",
          "Nó drop frame; một lớp cao hơn (như TCP) phải nhận ra và gửi lại",
          "Nó yêu cầu card của Ana gửi lại frame đó",
          "Nó chuyển frame lên trên kèm một cảnh báo"
        ],
        "why": "Ethernet chỉ phát hiện lỗi: frame hỏng bị bỏ đi. Việc khôi phục dành cho các giao thức phía trên, như TCP."
      },
      {
        "q": "Nhiễu lật đúng hai bit trong một byte. Cách kiểm tra nào chắc chắn phát hiện?",
        "options": [ "Một bit parity chẵn", "CRC-32", "Không cái nào" ],
        "why": "Hai lần lật giữ số bit 1 chẵn hay lẻ như cũ, nên parity bỏ sót. CRC-32 phát hiện mọi chuỗi lỗi tới 32 bit."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: lần lượt dùng sóng",
    "summary": "Một quán cà phê đầy laptop dùng chung một kênh Wi-Fi: mỗi radio lắng nghe, chờ một backoff ngẫu nhiên, và đợi ACK; càng nhiều laptop nói, mỗi máy càng được ít.",
    "nodes": {
      "ap": { "label": "Access point quán", "sub": "một kênh" },
      "ana": { "label": "Ana", "sub": "muốn gửi" },
      "ben": { "label": "Ben", "sub": "muốn gửi" },
      "crowd": { "label": "18 laptop nữa", "sub": "chung một kênh" },
      "wall": { "label": "Tường dày", "sub": "Ana và Ben không nghe nhau" }
    },
    "edges": { "a-ap": "frame", "ap-a": "ACK", "b-ap": "frame", "c-ap": "frame" },
    "steps": [
      {
        "title": "Một kênh, mỗi lúc một người nói",
        "text": [
          "Hai mươi laptop trong quán dùng chung một kênh Wi-Fi. Nếu hai máy gửi cùng lúc, tín hiệu chồng lên nhau ở access point và cả hai frame đều thành rác: đó là <b>collision</b> (va chạm).",
          "Nên các radio phải lần lượt."
        ],
        "metrics": [ { "label": "Laptop", "value": "20" }, { "label": "Kênh", "value": "1 dùng chung" } ],
        "flows": [ "frame", "frame" ],
        "callout": "hai tín hiệu cùng lúc → rác"
      },
      {
        "title": "Nghe trước khi nói",
        "text": [
          "Tín hiệu của chính một radio to hơn hẳn của người khác, nên nó không nghe được collision khi đang gửi. Thay vào đó Wi-Fi cố tránh collision.",
          "Quy tắc đầu tiên: <b>carrier sense</b>. Ben đang gửi, nên Ana nghe thấy kênh bận và chờ."
        ],
        "subs": { "ana": "kênh bận · chờ", "ben": "đang gửi" },
        "flows": [ "frame của Ben" ]
      },
      {
        "title": "Rồi chờ một backoff ngẫu nhiên",
        "text": [
          "Khi kênh im lặng, mọi người đang chờ sẽ cùng nhảy vào. Nên mỗi máy chọn một <b>backoff ngẫu nhiên</b>: một số slot 9 µs để đếm ngược.",
          "Ana bốc được 3 slot, Ben bốc 7. Ana đếm xong trước, nên cô gửi; Ben nghe thấy cô và tạm dừng đếm."
        ],
        "subs": { "ana": "backoff 3 slot · gửi", "ben": "backoff 7 slot · tạm dừng" },
        "metrics": [ { "label": "Ana", "value": "3 × 9 µs" }, { "label": "Ben", "value": "7 × 9 µs" } ],
        "flows": [ "frame của Ana" ]
      },
      {
        "title": "ACK xác nhận đã tới",
        "text": [
          "Vì không ai nghe được collision, access point trả lời mỗi frame tốt bằng một <b>ACK</b> ngắn.",
          "Không có ACK nghĩa là \"có lẽ đã va chạm\": Ana gửi lại sau một lần chờ ngẫu nhiên dài hơn (cửa sổ backoff nhân đôi, 15 → 31 → 63 slot)."
        ],
        "takeaway": "CSMA/CA: nghe, chờ một backoff ngẫu nhiên, gửi, đợi ACK.",
        "subs": { "ana": "nhận ACK · xong" },
        "flows": [ "frame", "ACK" ]
      },
      {
        "title": "Bài toán hidden node",
        "text": [
          "Ana và Ben ngồi hai bên một bức tường dày. Cả hai nghe thấy access point, nhưng không nghe thấy nhau.",
          "Mỗi người thấy kênh im lặng và gửi; các frame va nhau ở access point. Đây là <b>bài toán hidden node</b>. Một trao đổi RTS/CTS tùy chọn nhờ access point giữ chỗ trên sóng trước."
        ],
        "subs": { "ana": "thấy im · gửi", "ben": "thấy im · gửi" },
        "flows": [ "frame", "frame" ],
        "callout": "va chạm: không ai nhận ACK"
      },
      {
        "title": "Càng nhiều người nói, mỗi người càng ít",
        "text": [
          "Khi cả 20 laptop đều bận, càng nhiều thời gian sóng dành cho backoff, collision và gửi lại. Một link ghi 300 Mbit/s có thể chỉ giao tổng ~150 Mbit/s, tức khoảng 7 Mbit/s mỗi máy (số ước chừng).",
          "Sóng là thứ <b>dùng chung</b>: mỗi người nói mới làm chậm những người khác."
        ],
        "takeaway": "Tốc độ Wi-Fi là thời gian sóng dùng chung: càng nhiều radio nói, phần của mỗi cái càng nhỏ.",
        "subs": { "ana": "chờ tới lượt", "ben": "chờ tới lượt" },
        "metrics": [ { "label": "Tốc độ link", "value": "300 Mbit/s" }, { "label": "Tổng thực tế", "value": "~150 Mbit/s" }, { "label": "Mỗi laptop", "value": "~7 Mbit/s" } ],
        "flows": [ "frame", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Vì sao Wi-Fi cần ACK cho mỗi frame, trong khi Ethernet có dây kiểu cũ thì không?",
        "options": [
          "Frame radio không có CRC",
          "Radio đang gửi không nghe được collision, nên cần bên nhận xác nhận",
          "ACK làm Wi-Fi nhanh hơn",
          "Ethernet có dây không bao giờ có lỗi"
        ],
        "why": "Tín hiệu của chính radio át tín hiệu khác khi nó đang phát, nên nó không phát hiện được collision. ACK (hoặc việc thiếu ACK) là cách nó biết."
      },
      {
        "q": "Hai laptop cùng chờ một kênh bận. Vì sao mỗi máy đếm ngược một số slot ngẫu nhiên trước khi gửi?",
        "options": [
          "Để cả hai không cùng bắt đầu ngay khi kênh im lặng",
          "Để tiết kiệm pin",
          "Để access point chọn kênh"
        ],
        "why": "Không có backoff ngẫu nhiên, mọi radio đang chờ sẽ phát cùng một lúc và va chạm. Thời gian chờ ngẫu nhiên khác nhau giúp tách chúng ra."
      }
    ]
  }
});
