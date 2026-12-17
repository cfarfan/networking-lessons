// Tiếng Việt: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC và REST, và những gì mạng thêm vào",
    "summary": "Một service checkout trừ tiền thẻ qua service payments; một reply bị mất cộng một lần retry mù quáng làm khách bị trừ tiền hai lần, cho tới khi một idempotency key làm retry an toàn.",
    "nodes": {
      "style": { "label": "RPC: payments.Charge(881, 40)", "sub": "REST: POST /charges {order: 881}" },
      "checkout": { "label": "Service checkout", "sub": "đơn 881 · $40" },
      "pay": { "label": "Service payments", "sub": "trừ tiền thẻ" },
      "db": { "label": "Bảng charges", "sub": "trống" }
    },
    "edges": { "c-p": "Charge", "p-c": "kết quả", "p-d": "insert" },
    "steps": [
      {
        "title": "Một lời gọi trông như gọi cục bộ",
        "text": [
          "Checkout cần trừ $40 cho đơn 881. Với <b>RPC</b> (remote procedure call) code ghi <code>payments.Charge(881, 40)</code>, như thể hàm đó nằm trong cùng chương trình.",
          "REST nói cùng điều đó dưới dạng resource: <code>POST /charges</code>. Cách nào thì request cũng phải đi qua mạng."
        ],
        "metrics": [ { "label": "Gọi cục bộ", "value": "~50 ns" }, { "label": "Gọi qua mạng", "value": "~2 ms" } ],
        "flows": [ "Charge", "ok" ]
      },
      {
        "title": "Reply bị mất",
        "text": [
          "Lần này payments trừ tiền thẻ và lưu lại, nhưng reply bị mất trên đường về. Sau <b>timeout</b> 2 s, checkout thôi chờ.",
          "Request bị mất, payments đang chậm, hay reply biến mất? Từ phía checkout cả ba trông y hệt nhau."
        ],
        "subs": { "db": "đơn 881: $40" },
        "metrics": [ { "label": "Timeout", "value": "2 s" } ],
        "flows": [ "Charge", "$40", "ok (mất)" ],
        "callout": "timeout sau 2 s: đã trừ hay chưa?"
      },
      {
        "title": "Retry mù quáng trừ tiền hai lần",
        "text": [
          "Checkout retry cùng lời gọi. Payments không có cách nào biết đó là lần lặp, nên nó trừ tiền thẻ lần nữa.",
          "Hàm cục bộ chạy một lần; hàm từ xa có thể chạy <b>không, một hoặc hai lần</b>. Khách giờ trả $80."
        ],
        "subs": { "db": "đơn 881: $40, $40" },
        "metrics": [ { "label": "Đã trừ", "value": "$80" } ],
        "flows": [ "retry", "$40 nữa", "ok" ]
      },
      {
        "title": "Idempotency key làm retry an toàn",
        "text": [
          "Giờ checkout tạo một <b>idempotency key</b> duy nhất, 7f3c, mỗi đơn một lần, và gửi kèm mọi lần thử.",
          "Payments lưu key cùng kết quả. Khi lần retry tới lại với 7f3c, nó trả về kết quả đã lưu và không trừ gì."
        ],
        "subs": { "db": "7f3c → đơn 881: $40" },
        "labels": { "c-p": "Charge + key" },
        "metrics": [ { "label": "Đã trừ", "value": "$40" } ],
        "flows": [ "retry · key 7f3c", "đã thấy 7f3c?", "cùng kết quả" ]
      },
      {
        "title": "Retry có backoff, trong một ngân sách",
        "text": [
          "Mỗi lần retry nên chờ lâu hơn, khoảng 100 ms, 200 ms, rồi 400 ms kèm chút ngẫu nhiên, và dừng sau 3 lần retry. Đó là <b>backoff</b>.",
          "Nó cho service đang vật lộn có chỗ để hồi phục thay vì bị nện liên tục."
        ],
        "takeaway": "Lời gọi từ xa có thể timeout, hỏng giữa chừng hoặc chạy hai lần: đặt timeout, retry có backoff, và làm retry idempotent.",
        "metrics": [ { "label": "Backoff", "value": "100 → 200 → 400 ms" }, { "label": "Retry tối đa", "value": "3" } ],
        "flows": [ "lần 1", "lần 2 (+100 ms)", "ok" ]
      }
    ],
    "quiz": [
      {
        "q": "Một lời gọi \"gửi nhãn vận chuyển\" bị timeout. Bên gọi thực sự biết gì?",
        "options": [
          "Nhãn chưa được gửi",
          "Nhãn đã được gửi",
          "Không chắc gì cả: có thể đã chạy hoặc chưa",
          "Mạng đã sập"
        ],
        "why": "Timeout chỉ nói không có reply tới kịp. Request có thể đã mất, vẫn đang chạy, hoặc đã xong mà reply bị mất."
      },
      {
        "q": "Request nào retry mù quáng mà không cần idempotency key vẫn an toàn?",
        "options": [
          "POST /charges (trừ $40)",
          "GET /orders/881",
          "POST /emails (gửi biên nhận)",
          "POST /transfers ($100 cho Ben)"
        ],
        "why": "Đọc một đơn hàng không thay đổi gì, nên chạy hai lần cũng vô hại. Trừ tiền, gửi email và chuyển khoản lặp lại tác dụng mỗi lần chạy."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Service order gọi inventory, inventory gọi pricing: một hợp đồng .proto, code sinh tự động, message nhị phân gọn qua HTTP/2, và một deadline 300 ms đi cùng lời gọi.",
    "nodes": {
      "proto": { "label": "inventory.proto", "sub": "service Inventory { rpc Reserve }", "tag": "hợp đồng" },
      "order": { "label": "Service order", "sub": "viết bằng Go" },
      "inv": { "label": "Inventory", "sub": "viết bằng Java" },
      "price": { "label": "Pricing", "sub": "viết bằng Python" },
      "shapes": { "label": "unary · server stream", "sub": "client stream · bidi stream" },
      "browser": { "label": "Trình duyệt Ana", "sub": "shop.example" },
      "proxy": { "label": "Proxy gRPC-Web", "sub": "dịch cho trình duyệt" }
    },
    "edges": { "pr-o": "client stub", "pr-i": "code server", "o-i": "Reserve", "i-p": "GetPrice", "b-x": "gRPC-Web", "x-i": "gRPC" },
    "steps": [
      {
        "title": "Bắt đầu từ hợp đồng",
        "text": [
          "Các team viết một <b>file .proto</b>: service Inventory, method <code>Reserve</code> của nó, và chính xác các field của request và reply.",
          "Một compiler, <code>protoc</code>, sinh client stub bằng Go và khung server bằng Java. Không ai phải tự viết code mạng."
        ],
        "metrics": [ { "label": "Ngôn ngữ", "value": "Go, Java, Python" } ],
        "flows": [ "sinh code", "sinh code" ]
      },
      {
        "title": "Một lời gọi unary: nhị phân qua HTTP/2",
        "text": [
          "Order gọi <code>Reserve(sku \"A-42\", qty 2)</code>. Request được mã hóa bằng <b>Protobuf</b>: 8 byte, trong khi JSON tương đương là 22.",
          "Nó đi dưới dạng một stream trên một kết nối HTTP/2 sống lâu, nên hàng trăm lời gọi dùng chung kết nối đó cùng lúc."
        ],
        "metrics": [ { "label": "Protobuf", "value": "8 byte" }, { "label": "JSON", "value": "22 byte" } ],
        "flows": [ "Reserve", "reply" ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 byte)"
      },
      {
        "title": "Bốn kiểu lời gọi",
        "text": [
          "Không phải lời gọi nào cũng là một request, một reply. Pricing có <code>WatchPrice</code>, một <b>server stream</b>: một request, rồi một message mới mỗi khi giá đổi.",
          "gRPC cũng có client stream (nhiều message đi lên, một reply) và stream hai chiều, tất cả trên cùng một kết nối HTTP/2."
        ],
        "labels": { "i-p": "WatchPrice" },
        "flows": [ "WatchPrice", "$19,90", "$18,50" ]
      },
      {
        "title": "Deadline đi cùng lời gọi",
        "text": [
          "Order đặt cho cả chuỗi một <b>deadline</b> 300 ms. Inventory tốn 120 ms, rồi gọi pricing với chỉ 180 ms còn lại.",
          "Hôm nay pricing chậm. Tới 300 ms mọi hop nhận DEADLINE_EXCEEDED và ngừng làm câu trả lời mà không ai còn chờ."
        ],
        "subs": { "price": "chậm: 250 ms" },
        "labels": { "i-p": "GetPrice" },
        "metrics": [ { "label": "Deadline", "value": "300 ms" }, { "label": "Còn cho pricing", "value": "180 ms" } ],
        "flows": [ "300 ms", "còn 180 ms", "DEADLINE_EXCEEDED", "DEADLINE_EXCEEDED" ]
      },
      {
        "title": "Trình duyệt cần người phiên dịch",
        "text": [
          "Code trong trình duyệt không điều khiển được frame và trailer HTTP/2 theo cách gRPC cần. Nên trình duyệt của Ana nói <b>gRPC-Web</b> với một proxy, proxy chuyển nó thành gRPC thật.",
          "gRPC-Web không có client stream hay stream hai chiều; với kênh hai chiều trong trình duyệt, WebSocket vẫn là lựa chọn thường dùng."
        ],
        "takeaway": "gRPC: hợp đồng .proto, code sinh tự động, message nhị phân trên HTTP/2, deadline được truyền tiếp.",
        "flows": [ "gRPC-Web", "gRPC", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Một gateway gọi service A với deadline 500 ms. A làm việc 350 ms, rồi gọi B. B được tốn bao lâu trước khi vượt deadline?",
        "options": [ "500 ms", "Khoảng 150 ms", "350 ms", "Không giới hạn: B có deadline riêng" ],
        "why": "Deadline là một thời điểm dùng chung cho cả chuỗi. Khi B được gọi chỉ còn lại 150 ms."
      },
      {
        "q": "Vì sao một trang web dùng gRPC-Web qua proxy thay vì gọi thẳng gRPC server?",
        "options": [
          "Trình duyệt không gửi được dữ liệu nhị phân",
          "API trình duyệt không cho điều khiển HTTP/2 ở mức thấp (frame, trailer) mà gRPC cần",
          "gRPC chỉ chạy trên UDP",
          "Protobuf không parse được trong JavaScript"
        ],
        "why": "fetch và XHR giấu framing và trailer của HTTP/2. Proxy bắc cầu từ một định dạng thân thiện với trình duyệt sang gRPC gốc."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schema biết tiến hóa: Protobuf và Thrift",
    "summary": "Trong một lần rolling deploy, v1 và v2 của hai service trao đổi message đơn hàng; field có đánh số cho code cũ và mới đọc được nhau, cho tới khi ai đó dùng lại một số.",
    "nodes": {
      "schema": { "label": "order.proto", "sub": "id = 1 · qty = 2", "tag": "schema" },
      "cart": { "label": "Service cart", "sub": "v1" },
      "ship": { "label": "Shipping", "sub": "v1" },
      "cartOld": { "label": "Service cart", "sub": "v1, instance cũ" },
      "shipNew": { "label": "Shipping", "sub": "v2, vừa deploy" },
      "thrift": { "label": "Thrift: 1: string id", "sub": "chọn riêng encoding và transport" }
    },
    "edges": { "c-s": "message Order", "o-n": "Order (v1)" },
    "steps": [
      {
        "title": "Trên dây là số, không phải tên",
        "text": [
          "Cart gửi Shipping một đơn hàng. Schema của nó, viết bằng một <b>IDL</b> (interface definition language), cho mỗi field một số: id = 1, qty = 2.",
          "Chính các số đó, không phải tên, đi trên dây cùng mỗi giá trị. Chi tiết nhỏ đó là thứ cho phép schema thay đổi an toàn."
        ],
        "flows": [ "1:\"881\" 2:3" ],
        "callout": "field 1 = id \"881\", field 2 = qty 3"
      },
      {
        "title": "Bên ghi mới, bên đọc cũ: bỏ qua cái không biết",
        "text": [
          "Rolling deploy tới Cart trước. v2 thêm <code>gift_note = 3</code> và gửi nó.",
          "Shipping vẫn là v1 và chưa từng nghe tới field 3. Mỗi field mang kiểu và độ dài của nó, nên v1 đơn giản bỏ qua: một <b>unknown field</b>, không phải lỗi."
        ],
        "subs": { "schema": "id = 1 · qty = 2 · gift_note = 3", "cart": "v2" },
        "metrics": [ { "label": "v2 → v1", "value": "chạy" } ],
        "flows": [ "1 · 2 · 3:\"Happy b-day\"" ],
        "callout": "field 3? chưa biết: bỏ qua 13 byte của nó"
      },
      {
        "title": "Bên ghi cũ, bên đọc mới: dùng giá trị mặc định",
        "text": [
          "Trong khi đó một instance Cart chưa cập nhật gửi đơn v1 tới Shipping v2 mới.",
          "Thiếu field 3, nên v2 đọc <b>giá trị mặc định</b>, một lời nhắn quà trống. Cả hai chiều đều chạy, nên hai phiên bản có thể chạy song song suốt lần deploy."
        ],
        "metrics": [ { "label": "v2 → v1", "value": "chạy" }, { "label": "v1 → v2", "value": "chạy" } ],
        "flows": [ "1 · 2" ],
        "callout": "thiếu gift_note → \"\""
      },
      {
        "title": "Đừng bao giờ dùng lại một số",
        "text": [
          "Sau đó ai đó xóa qty và đưa số 2 của nó cho một field text mới, coupon. Shipping cũ vẫn nghĩ field 2 là qty.",
          "Giờ \"SAVE10\" tới đúng chỗ lẽ ra là một số: parse lỗi hoặc dữ liệu sai mà không ai hay. Cách sửa là <code>reserved 2;</code> và một số mới, <b>coupon = 4</b>."
        ],
        "subs": { "schema": "id = 1 · coupon = 2 (dùng lại!)" },
        "metrics": [ { "label": "Số bị dùng lại", "value": "hỏng" } ],
        "flows": [ "2:\"SAVE10\"" ],
        "callout": "field 2 lẽ ra là qty: sai kiểu"
      },
      {
        "title": "Thrift: cùng quy tắc, nhiều núm vặn hơn",
        "text": [
          "Apache Thrift dùng cùng ý tưởng: <code>1: string id</code>, <code>2: i32 qty</code>. Thêm field thoải mái, không bao giờ đánh số lại hay dùng lại.",
          "Khác biệt: Thrift cho bạn chọn <b>encoding</b> (binary, compact, JSON) và transport riêng rẽ. Protobuf có một định dạng nhị phân, thường được gRPC chở."
        ],
        "takeaway": "Field có đánh số cho code cũ và mới nói chuyện được: thêm field, không bao giờ dùng lại hay đánh số lại.",
        "subs": { "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4" },
        "labels": { "c-s": "Thrift compact" },
        "flows": [ "compact" ]
      }
    ],
    "quiz": [
      {
        "q": "Field 5 \"discount\" không còn cần nữa. Thay đổi an toàn cho schema là gì?",
        "options": [
          "Xóa nó và đưa số 5 cho field mới tiếp theo",
          "Xóa nó và đánh dấu 5 là reserved",
          "Đánh số lại các field phía sau để lấp chỗ trống",
          "Đổi tên nó và tiếp tục dùng số 5 với nghĩa mới"
        ],
        "why": "Code cũ vẫn đang chạy có thể gửi hoặc chờ field 5. Đánh dấu reserved ngăn bất kỳ ai gán nghĩa mới cho số đó."
      },
      {
        "q": "Một service v1 nhận message có field 9, được thêm ở v2. Chuyện gì xảy ra?",
        "options": [
          "Parse thất bại với lỗi",
          "v1 bỏ qua field 9 và đọc phần còn lại",
          "v1 đọc field 9 như field cuối cùng nó biết",
          "Bên gửi được yêu cầu gửi lại theo định dạng v1"
        ],
        "why": "Mỗi field mang số và wire type của nó, nên bên đọc biết field chưa biết dài bao nhiêu và nhảy qua nó."
      }
    ]
  }
});
