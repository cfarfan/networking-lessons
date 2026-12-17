// Tiếng Việt: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Bắt đầu",
      "phase": "Bắt đầu",
      "intro": [
        "Mạng chuyển các packet nhỏ giữa các chương trình. Mỗi chuyến đi, kể cả mở một trang web, đều dùng vài ý tưởng giống nhau xếp thành các lớp.",
        "• Mỗi lớp giải một bài toán và thêm header của riêng nó.",
        "• Khóa học đi từ dưới lên: link, switch, IP, định tuyến, transport, rồi các ứng dụng ở trên cùng."
      ]
    },
    "step-1": {
      "title": "Link",
      "phase": "Link và LAN",
      "intro": [
        "Một link nối hai thiết bị kề nhau: một sợi cáp hoặc không khí. Nó phải đánh dấu nơi mỗi frame bắt đầu và kết thúc, và nhận ra khi bit tới nơi bị hỏng.",
        "• Thiết bị trên một link được gọi tên bằng địa chỉ MAC.",
        "• Wi-Fi dùng chung không khí, nên các thiết bị phải lần lượt."
      ]
    },
    "step-2": {
      "title": "Switch",
      "phase": "Link và LAN",
      "intro": [
        "Switch nối nhiều link thành một mạng cục bộ và chỉ chuyển mỗi frame tới đúng nơi cần đến.",
        "• Nó học vị trí thiết bị bằng cách quan sát traffic.",
        "• VLAN chia một switch thành nhiều mạng riêng; spanning tree chặn vòng lặp."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Liên mạng",
      "intro": [
        "IP nối các mạng khác nhau thành một internet. Mỗi thiết bị có một địa chỉ, và mỗi router chọn hop tiếp theo từ một bảng.",
        "• Địa chỉ đi theo khối (subnet), viết như 192.168.1.0/24.",
        "• ARP tìm địa chỉ MAC đứng sau một địa chỉ IP trên link cục bộ."
      ]
    },
    "step-4": {
      "title": "Định tuyến",
      "phase": "Liên mạng",
      "intro": [
        "Router dựng bảng của mình bằng cách nói chuyện với nhau. Trong một mạng, chúng tìm đường ngắn nhất; giữa các mạng, BGP quyết định theo chính sách.",
        "• Distance vector chia sẻ route với hàng xóm; link state chia sẻ cả bản đồ.",
        "• Một thông báo BGP sai có thể kéo traffic của mạng khác về sai chỗ."
      ]
    },
    "step-5": {
      "title": "Vào một mạng",
      "phase": "Liên mạng",
      "intro": [
        "Thiết bị mới cần một địa chỉ, một router và một DNS server. DHCP cấp những thứ đó, và NAT cho cả nhà dùng chung một địa chỉ public.",
        "• Nhiều ISP thêm NAT thứ hai (CGNAT), nên từ bên ngoài không ai gọi tới bạn được.",
        "• IPv6 có đủ địa chỉ để không cần NAT."
      ]
    },
    "step-6": {
      "title": "Transport",
      "phase": "Đầu cuối",
      "intro": [
        "IP đưa packet giữa các máy; giao thức transport đưa chúng giữa các chương trình, bằng port.",
        "• UDP gửi rồi quên: nhanh, nhưng không đảm bảo gì.",
        "• TCP mở kết nối trước, rồi giao từng byte theo đúng thứ tự."
      ]
    },
    "step-7": {
      "title": "Giao nhận tin cậy",
      "phase": "Đầu cuối",
      "intro": [
        "Packet bị mất và đến sai thứ tự. TCP đánh số từng byte, chờ xác nhận và gửi lại thứ bị thiếu.",
        "• Sliding window giữ nhiều packet đang bay cùng lúc.",
        "• Flow control ngăn bên gửi nhanh làm ngập bên nhận chậm."
      ]
    },
    "step-8": {
      "title": "Tắc nghẽn",
      "phase": "Đầu cuối",
      "intro": [
        "Khi quá nhiều bên gửi dùng chung một link, hàng đợi đầy và packet bị drop. Bên gửi TCP tự chậm lại để mạng vẫn dùng được.",
        "• Slow start, rồi tăng từng chút và giảm một nửa khi mất packet (AIMD).",
        "• Hàng đợi lớn thêm độ trễ mà không thêm tốc độ (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Đặt tên",
      "phase": "Ứng dụng",
      "intro": [
        "Người dùng tên; packet cần địa chỉ. DNS đổi cái này thành cái kia qua một chuỗi server, và cache câu trả lời.",
        "• Mỗi câu trả lời mang một TTL: được cache trong bao lâu.",
        "• Câu trả lời giả mạo là có thể; DNSSEC ký chúng."
      ]
    },
    "step-10": {
      "title": "Web",
      "phase": "Ứng dụng",
      "intro": [
        "HTTP là một request và một response. Các phiên bản khác nhau ở chỗ bao nhiêu request dùng chung một kết nối và một packet mất có thể chặn những gì.",
        "• HTTP/1.1: request dạng text, mỗi kết nối một request một lúc.",
        "• HTTP/2: nhiều stream trên một kết nối TCP.",
        "• HTTP/3: stream trên QUIC, chạy trên UDP."
      ]
    },
    "step-11": {
      "title": "Thời gian thực và streaming",
      "phase": "Ứng dụng",
      "intro": [
        "HTTP thường chỉ trả lời một lần. Chat, dashboard trực tiếp và stream token của AI cần server gửi liên tục.",
        "• Polling, long polling và Server-Sent Events đẩy tin mới xuống qua HTTP.",
        "• WebSocket cho hai bên một kênh hai chiều.",
        "• Bên đọc chậm phải làm bên ghi chậm lại (backpressure)."
      ]
    },
    "step-12": {
      "title": "Service gọi nhau",
      "phase": "Ứng dụng",
      "intro": [
        "Các service gọi nhau qua mạng như gọi một hàm. Mạng có thể hỏng giữa chừng, nên timeout và retry là một phần của mọi lời gọi.",
        "• gRPC gửi message Protobuf có kiểu qua HTTP/2.",
        "• Schema thay đổi an toàn khi số field không bao giờ bị dùng lại."
      ]
    },
    "step-13": {
      "title": "Tunnel và proxy",
      "phase": "Vận hành",
      "intro": [
        "Giữa bạn và đầu bên kia thường có một middlebox: một tunnel bọc packet của bạn, hoặc một proxy nói thay cho ai đó.",
        "• VPN đặt packet bên trong packet; tailnet nối các thiết bị trực tiếp với nhau.",
        "• Forward proxy làm thay client; reverse proxy làm thay server."
      ]
    },
    "step-14": {
      "title": "Bảo mật mạng",
      "phase": "Vận hành",
      "intro": [
        "Mạng mặc định là mở. Firewall quyết định kết nối nào được bắt đầu, còn các đợt flood cố vắt kiệt sức chịu tải của server.",
        "• Stateful firewall chỉ cho reply đi vào với những kết nối bạn đã mở.",
        "• SYN flood và amplification đè bẹp server bằng request rẻ tiền."
      ]
    },
    "step-15": {
      "title": "Debug",
      "phase": "Vận hành",
      "intro": [
        "Khi có gì đó chậm hoặc hỏng, hãy tìm lớp trước: tên, route, kết nối, hay ứng dụng.",
        "• ping và traceroute cho thấy có tới được không và từng hop.",
        "• Packet capture cho thấy chính xác những gì đã được gửi."
      ]
    }
  }
}
);
