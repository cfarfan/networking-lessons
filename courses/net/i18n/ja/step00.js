// 日本語: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "URL を開くと何が起きるか",
    "summary": "Ana がカフェの Wi-Fi で shop.example を開きます。DNS lookup、TCP handshake、TLS handshake、HTTP リクエスト。どれも同じ数ホップを通るパケットの往復です。",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "カフェ Wi-Fi"
      },
      "router": {
        "label": "カフェの router",
        "sub": "Wi-Fi → ケーブル"
      },
      "isp": {
        "label": "ISP",
        "sub": "プロバイダー"
      },
      "dns": {
        "label": "DNS リゾルバー",
        "sub": "名前 → アドレス"
      },
      "shop": {
        "label": "shop.example",
        "sub": "Web サーバー"
      }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "ケーブル",
      "i-s": "インターネット",
      "i-d": "問い合わせ"
    },
    "steps": [
      {
        "title": "1クリック、たくさんのパケット",
        "text": [
          "Ana はカフェで <code>shop.example</code> と入力します。ページは1秒もかからずに届きます。",
          "その裏で、ノートPCは<b>パケット</b>と呼ばれる小さなデータのかたまりを送っています。それぞれがノートPCからカフェの router、ISP、インターネットを越えてショップへとホップしていきます。"
        ],
        "metrics": [
          {
            "label": "ショップまで",
            "value": "3 リンク"
          }
        ],
        "flows": [
          "パケット",
          "パケット",
          "パケット"
        ]
      },
      {
        "title": "まず: shop.example のアドレスは？",
        "text": [
          "パケットが運ぶのは名前ではなく番号です。そこでノートPCはまず <b>DNS リゾルバー</b>に聞きます:「shop.example のアドレスは？」",
          "リゾルバーはキャッシュに持っていて、<code>203.0.113.10</code> と答えます。小さな質問1つ、小さな答え1つで約20 msです。"
        ],
        "subs": {
          "ana": "アドレス取得済"
        },
        "metrics": [
          {
            "label": "DNS",
            "value": "20 ms"
          },
          {
            "label": "ここまで",
            "value": "20 ms"
          }
        ],
        "flows": [
          "shop.example?",
          null,
          null,
          "203.0.113.10",
          null,
          null
        ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "次に: 接続を開く（TCP）",
        "text": [
          "これで行き先がわかりました。ノートPCは handshake で <b>TCP 接続</b>を開きます。SYN を送り、SYN-ACK が返り、最後の ACK は次のメッセージの直前に出ていきます。",
          "これで1往復（RTT）かかります。カフェからショップまで行って戻って40 msです。"
        ],
        "metrics": [
          {
            "label": "TCP handshake",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "ここまで",
            "value": "60 ms"
          }
        ],
        "flows": [
          "SYN",
          null,
          null,
          "SYN-ACK",
          null,
          null
        ]
      },
      {
        "title": "次に: 暗号化を決める（TLS）",
        "text": [
          "ショップは HTTPS を使うので、両側は <b>TLS handshake</b> を行います。ショップの証明書を確認し、鍵を取り決めます。",
          "TLS 1.3 ならもう1往復です。ページのデータが動く前に、さらに40 msかかります。"
        ],
        "subs": {
          "shop": "TLS 準備完了"
        },
        "metrics": [
          {
            "label": "TLS 1.3",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "ここまで",
            "value": "100 ms"
          }
        ],
        "flows": [
          "ClientHello",
          null,
          null,
          "ServerHello + 証明書",
          null,
          null
        ]
      },
      {
        "title": "最後に: ページを頼む（HTTP）",
        "text": [
          "ここでやっとブラウザーが <b>HTTP リクエスト</b> <code>GET /</code> を送ります。ショップはページを作り、パケットの流れで送り返します。",
          "サーバーの処理と転送で約120 msです。"
        ],
        "subs": {
          "ana": "ページ表示済"
        },
        "metrics": [
          {
            "label": "HTTP",
            "value": "120 ms"
          },
          {
            "label": "合計",
            "value": "220 ms"
          }
        ],
        "flows": [
          "GET /",
          null,
          null,
          "200 OK + HTML",
          null,
          null
        ]
      },
      {
        "title": "4回の往復、1本の鎖",
        "text": [
          "DNS 20 ms、TCP 40 ms、TLS 40 ms、HTTP 120 ms。待ち時間のほぼ半分、220 msのうち100 msは、ページが始まる前の<b>往復</b>です。",
          "このコースでは各部品を開いて見ていきます。リンク、router、アドレス、そしてその上のプロトコルです。"
        ],
        "takeaway": "URL を開く = DNS lookup → TCP handshake → TLS handshake → HTTP リクエスト。すべて同じホップを通るパケットです。",
        "metrics": [
          {
            "label": "準備 (DNS+TCP+TLS)",
            "value": "100 ms"
          },
          {
            "label": "合計",
            "value": "220 ms"
          }
        ],
        "flows": [
          "パケット",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "遠くのショップまでの往復が40 msではなく150 msです。ページ読み込みのどの部分が一番伸びますか？",
        "options": [
          "DNS lookup だけ",
          "往復が必要なものすべて: TCP、TLS、HTTP",
          "何も伸びない: 往復は距離に関係ない",
          "サーバーがページを作る時間だけ"
        ],
        "why": "各 handshake とリクエスト自体が最低1往復かかるので、RTT が長いと毎回その分を払い直します。"
      },
      {
        "q": "ノートPCが shop.example に接続する前に DNS リゾルバーと話すのはなぜですか？",
        "options": [
          "ショップの証明書を確認するため",
          "ショップの IP アドレスを知るため。パケットは番号で宛先を指定するから",
          "TCP 接続を速く開くため"
        ],
        "why": "router は IP アドレスでパケットを転送します。DNS が先に名前をそのアドレスに変えます。"
      }
    ]
  },
  "layers-encapsulation": {
    "title": "レイヤー: 各レイヤーが自分のヘッダーを足す",
    "summary": "Ana の HTTP リクエストは TCP ヘッダー、IP ヘッダー、そして frame に包まれます。各 router は外側の frame だけを付け替えます。",
    "nodes": {
      "app": {
        "label": "アプリケーション",
        "sub": "ブラウザー · HTTP"
      },
      "tcp": {
        "label": "トランスポート",
        "sub": "TCP · port"
      },
      "ip": {
        "label": "ネットワーク",
        "sub": "IP · アドレス"
      },
      "link": {
        "label": "リンク",
        "sub": "Wi-Fi / Ethernet"
      },
      "hana": {
        "label": "Ana",
        "sub": "ノートPC"
      },
      "r1": {
        "label": "router A",
        "sub": "Wi-Fi → 光"
      },
      "r2": {
        "label": "router B",
        "sub": "次のホップ"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      },
      "eth": {
        "label": "Frame ヘッダー",
        "sub": "14 B",
        "tag": "リンク"
      },
      "iph": {
        "label": "IP ヘッダー",
        "sub": "20 B",
        "tag": "ネットワーク"
      },
      "tcph": {
        "label": "TCP ヘッダー",
        "sub": "20 B",
        "tag": "トランスポート"
      },
      "data": {
        "label": "GET /",
        "sub": "HTTP · 400 B",
        "tag": "データ"
      },
      "fcs": {
        "label": "FCS",
        "sub": "4 B",
        "tag": "リンク"
      }
    },
    "edges": {
      "app-data": "書く",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "光ファイバー",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "ブラウザーがリクエストを書く",
        "text": [
          "Ana のブラウザーはショップのトップページがほしいので、400バイトの HTTP リクエストを書きます。<code>GET /</code> といくつかのヘッダーです。",
          "ブラウザーが気にするのはこのテキストだけ。それを届けるのは、下にある<b>レイヤー</b>の仕事です。"
        ],
        "metrics": [
          {
            "label": "サイズ",
            "value": "400 B"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "TCP が port を足す",
        "text": [
          "トランスポート層は20バイトの <b>TCP ヘッダー</b>を前に付けます。送信元 port 51000、宛先 port 443、そして失われたデータを再送できるようにするシーケンス番号です。",
          "HTTP のテキストは読みません。ただ包むだけです。"
        ],
        "metrics": [
          {
            "label": "サイズ",
            "value": "420 B"
          }
        ],
        "flows": [
          "データ",
          "+20 B"
        ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP がアドレスを足す",
        "text": [
          "ネットワーク層は20バイトの <b>IP ヘッダー</b>を足します。誰が送ったか、どこへ行くか（203.0.113.10）、そしてホップ数のカウンター（TTL）です。",
          "ヘッダー + 中身で、これが IP パケットになりました。router はこのヘッダーを読んで次のホップを選びます。"
        ],
        "metrics": [
          {
            "label": "サイズ",
            "value": "440 B"
          }
        ],
        "flows": [
          "セグメント",
          "+20 B"
        ],
        "callout": "宛先 203.0.113.10 · TTL 64"
      },
      {
        "title": "リンクが frame に包む",
        "text": [
          "最後にリンク層がパケットを <b>frame</b> に入れます。前には次の機器のハードウェアアドレスを含むヘッダー、後ろには4バイトのチェックサム（FCS）です。",
          "ここでは Ethernet のサイズ（14 + 4バイト）で示しています。これが実際に空気や線を通るものです。"
        ],
        "takeaway": "各レイヤーは上から受け取ったものを包むだけで、中は見ません。",
        "metrics": [
          {
            "label": "線上",
            "value": "458 B"
          },
          {
            "label": "ヘッダー",
            "value": "58 B"
          }
        ],
        "flows": [
          "パケット",
          "+18 B"
        ]
      },
      {
        "title": "各 router は frame だけを替える",
        "text": [
          "frame が生きるのは1本のリンクの間だけ。router A は Wi-Fi の frame を外し、IP ヘッダーを読み、同じパケットを光ファイバー用の新しい frame に入れます。",
          "IP と TCP のヘッダーは最後まで乗ったまま。各 router で TTL が1減るだけです。これが<b>カプセル化</b>です。"
        ],
        "subs": {
          "eth": "リンクごとに新規",
          "iph": "TTL 64 → 63"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "交換"
          },
          {
            "label": "IP パケット",
            "value": "そのまま"
          }
        ],
        "flows": [
          "Wi-Fi frame",
          "新しい frame"
        ]
      },
      {
        "title": "1,500バイトの上限",
        "text": [
          "Ethernet は1つの frame でパケットを最大1,500バイトまで運べます。これが <b>MTU</b> です。IP と TCP のヘッダーがそのうち40バイトを使います。",
          "つまり最大サイズのパケット1つに入るページデータは最大1,460バイト。1 MB の写真には約700個のパケットが必要です。"
        ],
        "takeaway": "データは TCP の中、TCP は IP の中、IP は frame の中。router は frame を書き換え、パケットは端から端まで旅します。",
        "subs": {
          "data": "最大 1,460 B"
        },
        "metrics": [
          {
            "label": "MTU",
            "value": "1,500 B"
          },
          {
            "label": "最大データ",
            "value": "1,460 B"
          },
          {
            "label": "ヘッダー比率",
            "value": "2.7%"
          }
        ],
        "flows": [
          "満杯のパケット",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Ana とショップの間でパケットが6台の router を通ります。IP の宛先アドレスは何回書き換えられますか？",
        "options": [
          "6回、router ごとに1回",
          "一度も。各ホップで替わるのは frame（リンクヘッダー）だけ",
          "2回: 最初と最後の router で",
          "リンクが Wi-Fi から光ファイバーに変わるときだけ"
        ],
        "why": "router はリンク層の frame を外して作り直しますが、IP の宛先は端から端まで同じです（変わるのは TTL だけ）。例外は NAT で、後で扱います。"
      },
      {
        "q": "MTU が1,500バイトで、IP と TCP のヘッダーが各20バイトのとき、1つのパケットに TCP データはいくら入りますか？",
        "options": [
          "1,500バイト",
          "1,480バイト",
          "1,460バイト",
          "1,442バイト"
        ],
        "why": "MTU は IP パケットを数えます: 1,500 − 20 (IP) − 20 (TCP) = 1,460バイト。Ethernet ヘッダーと FCS は MTU の外です。"
      }
    ]
  }
});
