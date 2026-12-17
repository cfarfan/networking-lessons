// Tiếng Việt: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "VPN tunnel: packet trong packet",
    "summary": "Ana vào wiki của văn phòng từ quán cà phê: laptop của cô bọc mỗi packet, đã mã hóa, trong một packet UDP gửi tới VPN server của văn phòng, server mở bọc ở bên trong.",
    "nodes": {
      "ana": { "label": "Laptop của Ana", "sub": "IP tunnel 10.0.200.5" },
      "cafe": { "label": "Wi-Fi quán", "sub": "và internet" },
      "vpn": { "label": "VPN server", "sub": "203.0.113.30" },
      "wiki": { "label": "Wiki văn phòng", "sub": "10.0.3.20" },
      "video": { "label": "video.example", "sub": "trang public" }
    },
    "edges": { "a-c": "tới 10.0.3.20", "v-w": "packet bên trong" },
    "groups": { "office": "Mạng văn phòng 10.0.0.0/16" },
    "steps": [
      {
        "title": "Một địa chỉ private từ quán cà phê public",
        "text": [
          "Ana làm việc ở quán cà phê và cần wiki văn phòng ở 10.0.3.20. Đó là một <b>địa chỉ private</b>: nó chỉ có nghĩa bên trong mạng văn phòng.",
          "Gửi nguyên như vậy, packet chẳng đi tới đâu: không router nào trên internet chở traffic cho địa chỉ 10.x."
        ],
        "flows": [ "→ 10.0.3.20" ],
        "callout": "quán: không có route tới 10.0.0.0/16, drop"
      },
      {
        "title": "Bọc lại: mã hóa, rồi đặt vào packet UDP",
        "text": [
          "VPN của laptop, ở đây là WireGuard, lấy nguyên packet, mã hóa nó, và đặt làm payload của một packet UDP mới gửi tới VPN server, 203.0.113.30 port 51820.",
          "Đó là một <b>tunnel</b>: packet trong packet. Lớp bọc tốn 60 byte mỗi packet trên IPv4."
        ],
        "labels": { "a-c": "UDP 51820" },
        "metrics": [ { "label": "Chi phí", "value": "+60 byte" } ],
        "flows": [ "đã bọc", "đã bọc" ],
        "callout": "ngoài: → 203.0.113.30 UDP · trong: đã mã hóa"
      },
      {
        "title": "Quán thấy được gì",
        "text": [
          "Mạng của quán chỉ thấy header bên ngoài: UDP từ Ana tới một server. Không thấy địa chỉ wiki, không thấy trang, thậm chí không biết đó là wiki.",
          "Nó vẫn thấy <b>metadata</b>: Ana gửi lúc nào, bao nhiêu, và dùng VPN server nào."
        ],
        "flows": [ "████", "████" ],
        "callout": "quán thấy: UDP → 203.0.113.30 · 1.480 byte · ████"
      },
      {
        "title": "Mở bọc bên trong, reply đi về cùng cách",
        "text": [
          "VPN server kiểm tra packet đến từ khóa của Ana, giải mã, và chuyển packet bên trong, 10.0.200.5 → 10.0.3.20, vào mạng văn phòng.",
          "Với wiki, Ana trông như mọi máy trong văn phòng. Reply của nó lại được <b>đóng gói</b> trên đường ra."
        ],
        "flows": [ "GET /wiki", "trang", "đã bọc", "đã bọc" ]
      },
      {
        "title": "Mọi thứ vòng qua văn phòng",
        "text": [
          "Với full tunnel, kể cả video của Ana cũng đi quán → văn phòng → trang video → văn phòng → quán. Đường <b>hairpin</b> đó thêm chặng tới văn phòng cả hai chiều.",
          "Split tunnel chỉ gửi 10.0.0.0/16 qua VPN và để phần còn lại đi thẳng. Nhanh hơn, nhưng văn phòng không còn thấy hay lọc traffic đó."
        ],
        "takeaway": "VPN bọc mỗi packet, đã mã hóa, bên trong một packet khác gửi tới một server; người ngoài chỉ thấy lớp bọc.",
        "metrics": [ { "label": "Đi thẳng", "value": "20 ms" }, { "label": "Qua văn phòng", "value": "65 ms" } ],
        "flows": [ "video", "video", "video" ]
      }
    ],
    "quiz": [
      {
        "q": "Ben dùng VPN full tunnel từ khách sạn. Mạng khách sạn vẫn biết được gì?",
        "options": [
          "Các trang web anh vào",
          "Địa chỉ VPN server và lượng dữ liệu anh gửi",
          "Mật khẩu của anh",
          "Không gì cả"
        ],
        "why": "Header bên ngoài phải đọc được thì mới giao được, nên địa chỉ VPN server, thời điểm và kích thước đều lộ; packet bên trong thì được mã hóa."
      },
      {
        "q": "Vì sao VPN server, chứ không phải laptop, đưa packet của Ana vào mạng văn phòng?",
        "options": [
          "Vì nó nằm trong mạng văn phòng, nơi tới được địa chỉ 10.x",
          "Vì UDP chỉ đi được một hop",
          "Vì quán chặn TCP",
          "Vì wiki chỉ nhận packet đã mã hóa"
        ],
        "why": "Địa chỉ private 10.x chỉ tới được từ bên trong. Tunnel chở packet tới một máy ở bên trong, máy đó mở bọc và chuyển tiếp."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnet: mesh VPN",
    "summary": "Laptop của Ana, NAS ở nhà sau carrier-grade NAT và điện thoại trên 4G cùng vào một mạng private: một coordination server phát khóa, và các thiết bị kết nối trực tiếp, hoặc qua relay khi bắt buộc.",
    "nodes": {
      "coord": { "label": "Coordination server", "sub": "khóa và địa chỉ" },
      "laptop": { "label": "Laptop của Ana", "sub": "100.64.0.1 · quán" },
      "nas": { "label": "NAS ở nhà", "sub": "100.64.0.2 · CGNAT" },
      "phone": { "label": "Điện thoại Ana", "sub": "100.64.0.3 · trên 4G" },
      "relay": { "label": "Relay", "sub": "không đọc được packet" }
    },
    "edges": { "c-l": "khóa", "c-n": "khóa", "l-n": "UDP trực tiếp", "p-r": "đã mã hóa", "r-n": "đã mã hóa" },
    "steps": [
      {
        "title": "Một server phát khóa, không chở traffic",
        "text": [
          "Ana cài cùng một client trên ba thiết bị. Mỗi thiết bị đăng nhập vào một <b>coordination server</b>, server cấp cho nó một địa chỉ private như 100.64.0.2 và public key của các thiết bị kia.",
          "Nó chỉ làm vậy thôi. Nó không bao giờ tự chở dữ liệu."
        ],
        "metrics": [ { "label": "Thiết bị", "value": "3" } ],
        "flows": [ "khóa", "khóa", "khóa" ]
      },
      {
        "title": "Biết địa chỉ bên ngoài của mình",
        "text": [
          "NAS nằm sau hai lớp NAT: router của cô và <b>CGNAT</b> của nhà mạng. Không ai bên ngoài mở được kết nối tới nó.",
          "Nên mỗi thiết bị hỏi một STUN server \"bạn thấy tôi ở địa chỉ nào?\" và báo endpoint đó cho coordination server, server chia sẻ nó cho các thiết bị khác."
        ],
        "labels": { "c-l": "endpoint", "c-n": "endpoint" },
        "flows": [ "endpoint của tôi", "NAS ở 203.0.113.50:62001" ],
        "callout": "từ bên ngoài thấy là 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: cả hai cùng gõ cửa",
        "text": [
          "Laptop và NAS gửi packet UDP tới endpoint của nhau cùng một lúc. Mỗi NAT thấy một packet đi ra nên cho reply khớp đi vào.",
          "<b>Hole punching</b> này mở một đường trực tiếp. Không port nào phải mở bằng tay."
        ],
        "metrics": [ { "label": "Đường đi", "value": "trực tiếp" }, { "label": "Đi về", "value": "12 ms" } ],
        "flows": [ "gõ", "gõ", "chào" ]
      },
      {
        "title": "Tên vẫn dùng được, và chỉ hai đầu đọc được",
        "text": [
          "Ana mở <code>http://nas</code>. Client phân giải tên bên trong tailnet, nên \"nas\" nghĩa là 100.64.0.2 dù cô ở đâu.",
          "Packet được mã hóa bằng WireGuard <b>đầu-cuối</b>, từ laptop tới NAS. Coordination server không bao giờ thấy chúng, và có thấy cũng không đọc được."
        ],
        "labels": { "l-n": "WireGuard" },
        "flows": [ "GET /photos", "ảnh" ],
        "callout": "thấy khóa và endpoint, không bao giờ thấy file"
      },
      {
        "title": "Khi punching thất bại, dùng relay",
        "text": [
          "Mạng 4G của điện thoại cấp mỗi đích mới một port bên ngoài khác, nên các lần gõ không bao giờ khớp nhau và không đục được lỗ.",
          "Client quay về dùng một <b>relay</b>. Nó chuyển tiếp các packet vẫn còn mã hóa: chậm hơn, nhưng luôn chạy."
        ],
        "takeaway": "Tailnet: khóa tập trung, đường mã hóa trực tiếp xuyên NAT, chỉ dùng relay khi cần.",
        "metrics": [ { "label": "Trực tiếp", "value": "12 ms" }, { "label": "Qua relay", "value": "45 ms" } ],
        "flows": [ "niêm phong", "niêm phong" ]
      }
    ],
    "quiz": [
      {
        "q": "Trong một tailnet, Ben chép file 2 GB từ laptop sang NAS. Dữ liệu của file đi qua đâu?",
        "options": [
          "Qua coordination server",
          "Trực tiếp giữa hai thiết bị, hoặc qua relay nếu không xuyên được NAT",
          "Qua CGNAT của nhà mạng, đã giải mã",
          "Qua một STUN server"
        ],
        "why": "Coordination server chỉ trao đổi khóa và endpoint. Dữ liệu đi peer to peer, đã mã hóa, và quay về dùng relay không đọc được nó."
      },
      {
        "q": "Vì sao cả hai peer gửi packet cùng lúc khi hole punching?",
        "options": [
          "Để gấp đôi băng thông",
          "Vì mỗi NAT chỉ cho vào reply của traffic đã đi ra trước",
          "Để làm rối kẻ tấn công",
          "Vì UDP cần three-way handshake"
        ],
        "why": "NAT drop packet inbound không ai mời. Gửi ra trước khiến packet của bên kia trông như một reply, nên nó được cho vào."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxy",
    "summary": "Một văn phòng 200 người gửi traffic web qua một proxy biết cache, lọc, tạo tunnel HTTPS bằng CONNECT, và chỉ đọc được HTTPS khi mọi laptop tin CA riêng của văn phòng.",
    "nodes": {
      "staff": { "label": "Nhân viên", "sub": "200 người" },
      "proxy": { "label": "Forward proxy", "sub": "làm thay nhân viên" },
      "news": { "label": "news.example", "sub": "HTTP trơn" },
      "shop": { "label": "shop.example", "sub": "HTTPS" },
      "games": { "label": "games.example", "sub": "bị chặn theo chính sách" },
      "ca": { "label": "CA văn phòng", "sub": "cài trên mọi laptop" },
      "git": { "label": "git.example", "sub": "SSH trên port 22" }
    },
    "edges": { "s-p": "traffic web", "p-n": "GET", "p-s": "TCP tunnel", "p-g": "bị chặn", "ca-p": "ký cert giả", "p-t": "SOCKS5" },
    "steps": [
      {
        "title": "Một máy lấy giùm mọi người",
        "text": [
          "Mọi trình duyệt trong văn phòng được cài để gửi request tới một <b>forward proxy</b>. Proxy lấy trang và chuyển nó về.",
          "Nó làm thay client: news.example thấy địa chỉ của proxy, không bao giờ thấy 200 người phía sau."
        ],
        "metrics": [ { "label": "Nhân viên", "value": "200" }, { "label": "Địa chỉ trang web thấy", "value": "1" } ],
        "flows": [ "GET news", "GET", "trang", "trang" ]
      },
      {
        "title": "Cache: tải một lần, phục vụ 200 lần",
        "text": [
          "Sáng thứ Hai cả 200 laptop muốn cùng bản cập nhật 80 MB. Proxy tải nó một lần và giữ một bản sao: một <b>cache</b>.",
          "199 request còn lại được phục vụ từ văn phòng, nhanh, không chạm tới link internet."
        ],
        "subs": { "proxy": "cache: update.bin" },
        "metrics": [ { "label": "Traffic internet", "value": "80 MB, không phải 16 GB" } ],
        "flows": [ "80 MB, một lần", "từ cache" ]
      },
      {
        "title": "Lọc: một số trang bị cấm",
        "text": [
          "Chính sách văn phòng chặn trang game. Request tới games.example không bao giờ ra khỏi tòa nhà; proxy tự trả lời <b>403 Forbidden</b>.",
          "Nó cũng có thể ghi log ai đã xin gì, đó là một phần lý do công ty chạy proxy."
        ],
        "subs": { "proxy": "lọc + cache" },
        "flows": [ "GET games", "403" ]
      },
      {
        "title": "HTTPS: CONNECT mở một tunnel mù",
        "text": [
          "Với https://shop.example trình duyệt gửi <code>CONNECT shop.example:443</code>. Proxy mở một kết nối TCP và từ đó chỉ chép byte qua lại hai chiều.",
          "TLS chạy bên trong <b>tunnel</b> đó, đầu-cuối. Proxy biết tên host, nhưng không biết trang, giỏ hàng hay mật khẩu."
        ],
        "flows": [ "CONNECT :443", "mở TCP", "byte TLS", "byte TLS" ],
        "callout": "thấy: shop.example:443 · không thấy: /cart, mật khẩu"
      },
      {
        "title": "Đọc HTTPS cần CA riêng của văn phòng",
        "text": [
          "Để kiểm tra HTTPS, proxy phải tự kết thúc TLS và đưa cho laptop một certificate cho shop.example do nó tự tạo.",
          "Việc đó chỉ chạy được vì IT đã cài một <b>CA văn phòng</b> trên mọi laptop, nên bản giả được tin. App nào pin certificate sẽ từ chối nó."
        ],
        "subs": { "proxy": "đọc HTTPS" },
        "labels": { "p-s": "TLS thứ hai" },
        "flows": [ "cert cho shop", "TLS tới proxy", "TLS mới" ],
        "callout": "bên cấp certificate: CA văn phòng"
      },
      {
        "title": "SOCKS: proxy cho mọi TCP",
        "text": [
          "HTTP proxy hiểu request web. <b>SOCKS5</b> proxy làm ở mức thấp hơn một bậc: client nêu host và port, và SOCKS chuyển tiếp bất kỳ kết nối TCP nào tới đó.",
          "Nên <code>git push</code> qua SSH của Ben tới git.example port 22 có thể dùng cùng lối ra."
        ],
        "takeaway": "Forward proxy làm thay client: nó cache, lọc và tạo tunnel, và chỉ thấy bên trong HTTPS khi bạn tin CA của nó.",
        "subs": { "proxy": "làm thay nhân viên" },
        "labels": { "s-p": "SOCKS5", "p-s": "TCP tunnel" },
        "flows": [ "SOCKS5: git.example:22", "byte SSH" ]
      }
    ],
    "quiz": [
      {
        "q": "Qua một proxy văn phòng dùng CONNECT (không chặn TLS), proxy ghi log được gì khi Ana vào https://bank.example/accounts?",
        "options": [
          "Toàn bộ URL /accounts",
          "Chỉ việc cô đã kết nối tới bank.example port 443, và lượng dữ liệu đã chuyển",
          "Số dư tài khoản của cô",
          "Không gì cả, kể cả tên host"
        ],
        "why": "CONNECT nêu host và port, rồi TLS giấu mọi thứ bên trong tunnel: path, header và nội dung."
      },
      {
        "q": "Proxy của một công ty đọc traffic HTTPS của nhân viên mà trình duyệt không cảnh báo. Điều gì phải đúng?",
        "options": [
          "Proxy có private key của các trang web",
          "CA riêng của công ty được tin trên các laptop",
          "Các trang web dùng HTTP/1.1",
          "Proxy dùng SOCKS5"
        ],
        "why": "Proxy giả certificate ngay lúc đó; trình duyệt chấp nhận chỉ vì CA của công ty đã được cài là đáng tin."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxy",
    "summary": "shop.example chạy một web app, một API và một app admin sau một địa chỉ public: reverse proxy kết thúc TLS, định tuyến theo host và path, cache, giới hạn tốc độ và cho các app biết client thật là ai.",
    "nodes": {
      "ana": { "label": "Trình duyệt Ana", "sub": "198.51.100.7" },
      "mallory": { "label": "Mallory", "sub": "900 request/s", "tag": "kẻ tấn công" },
      "rp": { "label": "Reverse proxy", "sub": "203.0.113.10" },
      "web": { "label": "Web app", "sub": "10.0.1.11" },
      "api": { "label": "Service API", "sub": "10.0.1.12" },
      "admin": { "label": "App admin", "sub": "10.0.1.13" }
    },
    "edges": { "a-r": "HTTPS", "m-r": "flood", "r-w": "/", "r-a": "/api", "r-d": "admin.shop.example" },
    "steps": [
      {
        "title": "Một địa chỉ public, nhiều app",
        "text": [
          "shop.example là ba app trên các địa chỉ private 10.0.1.x. Internet chỉ thấy một: 203.0.113.10, một <b>reverse proxy</b>.",
          "Forward proxy làm thay client; cái này làm thay server. Ana nói chuyện với nó và không bao giờ biết phía sau có gì."
        ],
        "metrics": [ { "label": "IP public", "value": "1" }, { "label": "App phía sau", "value": "3" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TLS kết thúc ở proxy",
        "text": [
          "Certificate và private key của shop.example nằm trên proxy. Nó hoàn tất TLS handshake với Ana và giải mã request: nó <b>terminate TLS</b>.",
          "Các app không còn phải tự quản certificate; bên trong, proxy có thể nói HTTP trơn hoặc mở một kết nối TLS mới."
        ],
        "flows": [ "TLS hello", "certificate" ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Định tuyến theo host và path",
        "text": [
          "Giờ proxy đọc được request, nên nó chọn app. <code>/api/cart</code> đi tới API, mọi thứ khác dưới <code>/</code> tới web app.",
          "Request có <b>Host</b>: admin.shop.example đi tới app admin, và chỉ từ địa chỉ văn phòng."
        ],
        "flows": [ "GET /", "GET /api/cart", "Host: admin" ]
      },
      {
        "title": "Cache, nén, giới hạn tốc độ",
        "text": [
          "Proxy trả logo từ cache và gzip các trang, 120 KB xuống 30 KB. Và nó áp một <b>rate limit</b> 50 request mỗi giây cho mỗi địa chỉ.",
          "Mallory gửi 900 mỗi giây. Vượt giới hạn cô nhận <code>429 Too Many Requests</code> và các app không bao giờ thấy traffic của cô."
        ],
        "metrics": [ { "label": "Kích thước trang", "value": "120 → 30 KB" }, { "label": "Giới hạn", "value": "50 / s mỗi IP" } ],
        "flows": [ "logo (cache)", "flood", "429" ]
      },
      {
        "title": "Cho app biết client là ai",
        "text": [
          "Giờ mọi request tới API từ địa chỉ của proxy, nên app sẽ ghi log proxy, không phải Ana. Proxy thêm <b>X-Forwarded-For</b>: 198.51.100.7 (hoặc header chuẩn <code>Forwarded</code>).",
          "Cùng hộp đó có thể rải request ra nhiều bản của mỗi app: xem <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Chia tải</a> trong khóa System Design."
        ],
        "takeaway": "Reverse proxy làm thay server: một địa chỉ, TLS, định tuyến, cache và giới hạn ở cùng một chỗ.",
        "flows": [ "GET /api/cart", "+ X-Forwarded-For" ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Một app sau reverse proxy ghi log mọi khách là 10.0.0.2. Cách sửa thường dùng là gì?",
        "options": [
          "Cấp cho mỗi app một IP public riêng",
          "Đọc địa chỉ client từ header X-Forwarded-For (hoặc Forwarded) mà proxy thêm vào",
          "Tắt TLS trên proxy",
          "Dùng forward proxy thay thế"
        ],
        "why": "Kết nối TCP của app đến từ proxy. Proxy ghi địa chỉ client thật vào một header mà app tin được, miễn là chỉ proxy tới được app."
      },
      {
        "q": "Việc nào hợp với reverse proxy, không phải forward proxy?",
        "options": [
          "Chặn nhân viên vào trang game",
          "Định tuyến /api tới một service và / tới service khác",
          "Cache bản cập nhật phần mềm cho văn phòng",
          "Giấu việc laptop vào những trang web nào"
        ],
        "why": "Reverse proxy đứng trước các server và quyết định server nào xử lý một request. Các việc kia là việc phía client."
      }
    ]
  }
});
