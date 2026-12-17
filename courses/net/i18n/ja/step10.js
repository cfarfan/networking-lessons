// 日本語: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: リクエストとレスポンス",
    "summary": "Ana のブラウザーが shop.example に /products を頼みます。リクエスト行とヘッダーが出ていき、ステータスコード、ヘッダー、ボディが戻ります。そして1つの遅い返信が次を足止めします。",
    "nodes": {
      "br": {
        "label": "Ana のブラウザー",
        "sub": "shop.example"
      },
      "srv": {
        "label": "shop.example",
        "sub": "Web サーバー · :443"
      },
      "codes": {
        "label": "ステータスコード",
        "sub": "2xx 成功 · 3xx 別の場所 · 4xx クライアントの誤り · 5xx サーバーの誤り"
      }
    },
    "edges": {
      "req": "リクエスト",
      "res": "レスポンス"
    },
    "steps": [
      {
        "title": "リクエスト: テキスト1行とヘッダー",
        "text": [
          "HTTP/1.1 はただのテキストです。ブラウザーは<b>リクエスト行</b>（メソッド、パス、バージョン）、次に Host などのヘッダー、そして空行を送ります。",
          "GET にはボディがありません。POST なら空行の後にボディを運びます。"
        ],
        "metrics": [
          {
            "label": "メソッド",
            "value": "GET"
          }
        ],
        "flows": [
          "GET /products"
        ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "レスポンス: ステータス、ヘッダー、ボディ",
        "text": [
          "サーバーはステータス行、ヘッダー、空行、そして<b>ボディ</b>で答えます。ここでは18,240バイトの HTML です。",
          "Content-Type はボディが何かを、Content-Length はどこで終わるかを示します。"
        ],
        "metrics": [
          {
            "label": "ステータス",
            "value": "200 OK"
          },
          {
            "label": "ボディ",
            "value": "18,240 B"
          }
        ],
        "flows": [
          "200 OK"
        ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "ステータスコードが事情を語る",
        "text": [
          "3桁の<b>ステータスコード</b>は、クライアントが最初に読むものです。301 Moved Permanently には、たどるべき Location ヘッダーが付きます。404 Not Found はそのパスがないこと、503 Service Unavailable は後で試してという意味です。"
        ],
        "metrics": [
          {
            "label": "301",
            "value": "移動"
          },
          {
            "label": "404",
            "value": "見つからない"
          },
          {
            "label": "503",
            "value": "利用不可"
          }
        ],
        "flows": [
          "301",
          "404",
          "503"
        ]
      },
      {
        "title": "Keep-alive: 接続を再利用する",
        "text": [
          "TCP 接続を開くには1往復かかるので、HTTP/1.1 はデフォルトで接続を開いたままにします。<b>持続的接続</b>です。",
          "次のリクエスト GET /logo.png は、新しい handshake なしで同じ接続で出ていきます。"
        ],
        "subs": {
          "br": "1接続を再利用"
        },
        "metrics": [
          {
            "label": "節約した handshake",
            "value": "各 1 RTT"
          }
        ],
        "flows": [
          "GET /logo.png",
          "200 OK"
        ]
      },
      {
        "title": "1つの遅い返信が列を止める",
        "text": [
          "ブラウザーが2つのリクエストを続けて送っても（<em>パイプライン</em>）、HTTP/1.1 は順番どおりに答えなければなりません。/products は作るのに800 msかかるので、ロゴは用意できているのにその後ろで待ちます。",
          "これが <b>head-of-line ブロッキング</b>です。"
        ],
        "subs": {
          "srv": "/products を生成中…"
        },
        "metrics": [
          {
            "label": "ロゴの遅れ",
            "value": "+800 ms"
          }
        ],
        "flows": [
          "/products",
          "/logo.png",
          "products（800 ms）",
          "ロゴは待機"
        ],
        "callout": "ロゴは準備済だが /products の後ろ"
      },
      {
        "title": "回避策: 接続を6本",
        "text": [
          "ブラウザーは、ホストごとに最大約<b>6本の接続</b>を開き、リクエストを分散して回避します。",
          "効果はありますが、各接続にそれぞれ handshake と輻輳ウィンドウが必要です。"
        ],
        "takeaway": "HTTP/1.1: 1接続につき一度に1リクエスト。だからブラウザーは何本も開く。",
        "subs": {
          "br": "最大6接続",
          "srv": "Web サーバー · :443"
        },
        "labels": {
          "req": "6接続"
        },
        "flows": [
          "接続 1",
          "接続 2",
          "接続 3",
          "返信"
        ]
      }
    ],
    "quiz": [
      {
        "q": "クライアントが /old-page を頼み、「301 Moved Permanently」と「Location: /new-page」を受け取りました。どうすべきですか？",
        "options": [
          "エラーページを表示する",
          "代わりに /new-page を頼む",
          "後で /old-page を再試行する",
          "接続を閉じる"
        ],
        "why": "3xx は「別の場所を見て」という意味で、Location ヘッダーがその場所を示します。ブラウザーは自動でたどります。"
      },
      {
        "q": "同じ HTTP/1.1 接続で2つのリクエストを送ります。1つ目はサーバーで2秒、2つ目は10 msかかります。2つ目のレスポンスはいつ届けられますか？",
        "options": [
          "約10 ms後",
          "1つ目のレスポンスが送られた後だけ",
          "届かない。HTTP/1.1 は1接続に1リクエストだけ"
        ],
        "why": "1本の HTTP/1.1 接続のレスポンスはリクエストの順に戻るので、速いほうは遅いほうの後ろで待ちます。"
      }
    ]
  },
  "page-load-rtts": {
    "title": "ページ読み込みの往復を数える",
    "summary": "RTT 100 msで shop.example を初めて読み込むと、中身が届く前に DNS、TCP、TLS、HTML リクエストで400 msかかります。近くの CDN エッジなら、TCP、TLS、HTML の往復は300 msから30 msに縮みます。",
    "nodes": {
      "ana": {
        "label": "Ana のブラウザー",
        "sub": "初回: キャッシュなし"
      },
      "dns": {
        "label": "DNS リゾルバー",
        "sub": "shop.example?",
        "tag": "DNS"
      },
      "orig": {
        "label": "オリジンサーバー",
        "sub": "RTT 100 ms",
        "tag": "サーバー"
      },
      "cdn": {
        "label": "CDN エッジ",
        "sub": "RTT 10 ms",
        "tag": "CDN"
      }
    },
    "edges": {
      "a-d": "問い合わせ",
      "a-o": "オリジンへ",
      "o-a": "戻り",
      "a-c": "全部ここで"
    },
    "steps": [
      {
        "title": "初回のページ読み込み",
        "text": [
          "Ana は今日初めて shop.example を開きます。何もキャッシュされていません。アドレスも、接続も、鍵もありません。",
          "計算をわかりやすくするため、<b>往復</b>はすべて100 msと数えます（例: サーバーは遠い）。"
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "経過",
            "value": "0 ms"
          }
        ]
      },
      {
        "title": "往復1: DNS",
        "text": [
          "まずは名前。<b>DNS lookup</b> を1回して、shop.example が 203.0.113.10 にあると知ります。",
          "ページのバイトはまだ1つも動いていません。"
        ],
        "subs": {
          "dns": "→ 203.0.113.10"
        },
        "metrics": [
          {
            "label": "往復",
            "value": "1"
          },
          {
            "label": "経過",
            "value": "100 ms"
          }
        ],
        "flows": [
          "A?",
          "203.0.113.10"
        ]
      },
      {
        "title": "往復2: TCP handshake",
        "text": [
          "次に <b>TCP handshake</b>。SYN を送り、SYN-ACK が返ります。Ana の ACK は次のメッセージと一緒に行けるので、1往復で済みます。"
        ],
        "labels": {
          "a-o": "SYN",
          "o-a": "SYN-ACK"
        },
        "metrics": [
          {
            "label": "往復",
            "value": "2"
          },
          {
            "label": "経過",
            "value": "200 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN-ACK"
        ]
      },
      {
        "title": "往復3: TLS 1.3",
        "text": [
          "HTTPS には鍵が要ります。<b>TLS 1.3</b> の handshake は1往復: ClientHello を送り、ServerHello と証明書が返ります。（TLS 1.2 では2往復でした。）"
        ],
        "subs": {
          "ana": "TLS 準備完了"
        },
        "labels": {
          "a-o": "ClientHello",
          "o-a": "ServerHello"
        },
        "metrics": [
          {
            "label": "往復",
            "value": "3"
          },
          {
            "label": "経過",
            "value": "300 ms"
          }
        ],
        "flows": [
          "ClientHello",
          "ServerHello + 証明書"
        ]
      },
      {
        "title": "往復4: HTML、そしてまだ続く",
        "text": [
          "ここでやっと GET / が出ていきます。HTML の最初のバイトは400 msに届きます。これが<b>最初のバイトまでの時間</b>（TTFB）です。",
          "HTML は CSS、スクリプト、画像を指定し、それらに少なくとももう1往復かかるので、中身が見えるのは500 ms以上後です。"
        ],
        "labels": {
          "a-o": "GET",
          "o-a": "HTML"
        },
        "metrics": [
          {
            "label": "HTML 最初のバイト",
            "value": "400 ms"
          },
          {
            "label": "スタイル付きページ",
            "value": "500+ ms"
          }
        ],
        "flows": [
          "GET /",
          "HTML",
          "CSS, JS…"
        ]
      },
      {
        "title": "短い往復: CDN エッジ",
        "text": [
          "<b>CDN</b> はユーザーの近くでサーバーを動かします。Ana の TCP、TLS、HTML の往復は10 ms先のエッジへ行き、300 msではなく30 msに。キャッシュされた CSS や画像も同じ場所から来ます。",
          "太いパイプより、少なく短い往復のほうが効きます。"
        ],
        "takeaway": "まず往復を数える: DNS、TCP、TLS、HTML。どれも丸1 RTT かかる。",
        "metrics": [
          {
            "label": "オリジン",
            "value": "400 ms"
          },
          {
            "label": "CDN エッジ",
            "value": "~130 ms"
          }
        ],
        "flows": [
          "TCP",
          "TLS",
          "HTML"
        ]
      }
    ],
    "quiz": [
      {
        "q": "RTT 60 msの経路で、初回の HTTPS 読み込み（TLS 1.3）をします。DNS も60 msかかります。サーバーの処理時間を除くと、HTML の最初のバイトはいつ届きますか？",
        "options": [
          "60 ms",
          "180 ms",
          "240 ms",
          "360 ms"
        ],
        "why": "4往復: DNS、TCP、TLS 1.3、HTML リクエスト。4 × 60 ms = 240 ms。"
      },
      {
        "q": "オリジンから遠いユーザーの初回読み込みを最も縮めるのはどれですか？",
        "options": [
          "サーバーの帯域を2倍にする",
          "ユーザーの近くの CDN エッジから配信する",
          "HTML を10%圧縮する"
        ],
        "why": "handshake とリクエストは往復を消費します。近くのエッジならそれぞれが短くなります。小さなページでは帯域はほとんど関係ありません。"
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: 1つの接続に多くのリクエスト",
    "summary": "商品ページには小さな画像が40枚必要です。HTTP/2 は40のリクエストを1本の TCP 接続上の stream として一度に送り、繰り返すヘッダーを圧縮します。でも TCP パケットが1つ失われると、すべての stream が止まります。",
    "nodes": {
      "br": {
        "label": "Ana のブラウザー",
        "sub": "画像 40枚が必要"
      },
      "srv": {
        "label": "shop.example",
        "sub": "HTTP/2 サーバー"
      },
      "hp": {
        "label": "HPACK テーブル",
        "sub": "user-agent、cookie、accept…（1回だけ保存）"
      }
    },
    "edges": {
      "req": "6接続",
      "res": "画像"
    },
    "steps": [
      {
        "title": "HTTP/1.1: 画像40枚、7ラウンド",
        "text": [
          "商品ページに小さな画像が40枚あります。HTTP/1.1 では、ブラウザーが同時に出せるリクエストは接続ごとに1つで6つまで。だから7ラウンド必要です。",
          "RTT 100 msなら約700 msで、そのほとんどが<b>待ち時間</b>です（例: 画像は小さく、サーバー時間なし）。"
        ],
        "metrics": [
          {
            "label": "ラウンド",
            "value": "7"
          },
          {
            "label": "時間",
            "value": "~700 ms"
          }
        ],
        "flows": [
          "6リクエスト",
          "画像 6枚"
        ]
      },
      {
        "title": "1つの接続、多くの stream",
        "text": [
          "HTTP/2 は TCP 接続を1本だけ使い、各リクエストに自分の <b>stream</b> を与えます。番号は 1、3、5…（クライアントは奇数）。",
          "40のリクエストすべてが、返信を待たずに一度に出ていきます。"
        ],
        "subs": {
          "br": "40 stream が開く"
        },
        "labels": {
          "req": "1接続"
        },
        "metrics": [
          {
            "label": "接続",
            "value": "1"
          },
          {
            "label": "同時リクエスト",
            "value": "40"
          }
        ],
        "flows": [
          "stream 1",
          "stream 3",
          "stream 5",
          "… stream 79"
        ]
      },
      {
        "title": "バイナリ frame が交互に",
        "text": [
          "すべてがバイナリの <b>frame</b> として運ばれます。HEADERS と DATA で、それぞれに stream 番号が付いています。サーバーは多くの画像の frame を同じ接続上に交互に混ぜて送ります。",
          "40枚すべてが、約1往復と転送時間で届きます。"
        ],
        "subs": {
          "br": "画像 40枚 読込済"
        },
        "metrics": [
          {
            "label": "時間",
            "value": "~100 ms + 転送"
          }
        ],
        "flows": [
          "DATA s1",
          "DATA s7",
          "DATA s3",
          "DATA s5"
        ]
      },
      {
        "title": "HPACK: 繰り返すヘッダーは1回だけ",
        "text": [
          "各リクエストは同じヘッダーを繰り返します: user-agent、cookie、accept。700バイトにもなり、それが40回です。",
          "<b>HPACK</b> は両端に表を持ちます。前に見たヘッダーは短いインデックスとして送られるので、ほとんどのリクエストは数十バイトに縮みます。"
        ],
        "metrics": [
          {
            "label": "最初のリクエスト",
            "value": "~700 B"
          },
          {
            "label": "それ以降",
            "value": "~30 B"
          }
        ],
        "flows": [
          "700 B（初回）",
          "~30 B"
        ]
      },
      {
        "title": "1つの失われたパケットが全 stream を止める",
        "text": [
          "落とし穴: HTTP/2 の下は、やはり1本の TCP バイトストリームです。画像4（stream 7）のパケットが1つ失われると、TCP は再送が届くまで、その後のすべてのバイトを止めておきます。",
          "すでに届いた他の画像の frame も、渡されずに待ちます。TCP の <b>head-of-line ブロッキング</b>です。"
        ],
        "takeaway": "HTTP/2 は HTTP の head-of-line ブロッキングを直したが、下の TCP のものは直していない。",
        "subs": {
          "br": "再送1つを待機中"
        },
        "metrics": [
          {
            "label": "止まった stream",
            "value": "全部"
          },
          {
            "label": "追加の待ち",
            "value": "≥ 1 RTT"
          }
        ],
        "flows": [
          "s7 消失",
          "s9 保留",
          "s11 保留"
        ],
        "callout": "TCP: 隙間の後のバイトは待つ"
      }
    ],
    "quiz": [
      {
        "q": "HTTP/2 は1つの接続で40リクエストを一度に送れるのに、HTTP/1.1 ができないのはなぜですか？",
        "options": [
          "HTTP/2 は UDP を使うから",
          "各リクエストが別々の stream で、その frame に stream ID が付くので、返信を混ぜられるから",
          "HTTP/2 のサーバーのほうが速いから"
        ],
        "why": "stream ID があるので、両側は多くのリクエストの frame を1つの接続で混ぜても、ちゃんと振り分けられます。"
      },
      {
        "q": "損失の多いモバイル回線では、HTTP/2 が6接続の HTTP/1.1 より悪くなることがあります。なぜですか？",
        "options": [
          "HPACK が損失で壊れるから",
          "1つの失われたパケットが、1本の TCP 接続上の全 stream を止めるから。6接続なら止まるのは1本だけ",
          "HTTP/2 は再送を無効にするから"
        ],
        "why": "TCP はバイトを順番どおりに届けます。すべてが1本の接続に乗っていると、1つの損失ですべての stream が止まります。"
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 と QUIC",
    "summary": "Ana のスマホは QUIC で shop.example を読み込みます。接続は1往復（再開なら0）、失われたパケットは自分の stream だけを遅らせ、カフェ Wi-Fi から 4G に切り替わっても接続は生き残ります。",
    "nodes": {
      "ph": {
        "label": "Ana のスマホ",
        "sub": "HTTP/3"
      },
      "wifi": {
        "label": "カフェ Wi-Fi",
        "sub": "スマホは 192.0.2.44",
        "tag": "ネットワーク"
      },
      "lte": {
        "label": "4G ネットワーク",
        "sub": "スマホは 198.51.100.77",
        "tag": "ネットワーク"
      },
      "srv": {
        "label": "shop.example",
        "sub": "QUIC · UDP 443"
      }
    },
    "edges": {
      "p-w": "UDP",
      "w-s": "UDP",
      "p-l": "UDP",
      "l-s": "UDP"
    },
    "steps": [
      {
        "title": "QUIC: UDP の上に作り直したトランスポート",
        "text": [
          "<b>QUIC</b> は UDP の port 443 上で動き、トランスポートの仕事を自分でこなします。確実な配送、stream、輻輳制御、すべて暗号化。HTTP/3 はその上の HTTP です。",
          "UDP の上に作ったおかげで、すべての router やカーネルを変えずに、アプリやブラウザーに載せられました。"
        ],
        "metrics": [
          {
            "label": "下の層",
            "value": "UDP 443"
          },
          {
            "label": "暗号化",
            "value": "常に"
          }
        ],
        "flows": [
          "QUIC",
          "QUIC"
        ]
      },
      {
        "title": "handshake は2回ではなく1回",
        "text": [
          "TCP + TLS 1.3 では、リクエストの前に2往復必要です。TCP に1回、TLS に1回。QUIC は TLS 1.3 のメッセージを自分の handshake の中で運ぶので、接続と鍵が<b>1往復</b>で済みます。"
        ],
        "metrics": [
          {
            "label": "TCP + TLS 1.3",
            "value": "2 RTT"
          },
          {
            "label": "QUIC",
            "value": "1 RTT"
          }
        ],
        "flows": [
          "Initial + ClientHello",
          "Initial + ClientHello",
          "ServerHello"
        ]
      },
      {
        "title": "再訪問なら 0-RTT",
        "text": [
          "Ana は昨日も訪れたので、スマホは再開用のチケットを持っています。最初のパケットに GET を入れて送ります。<b>0-RTT</b> です。",
          "落とし穴: 攻撃者がその早期データをリプレイできるので、サーバーは GET のような安全なリクエストにしか受け付けません。"
        ],
        "subs": {
          "ph": "再開 · 0-RTT"
        },
        "metrics": [
          {
            "label": "リクエスト前の待ち",
            "value": "0 RTT"
          }
        ],
        "flows": [
          "hello + GET",
          "hello + GET",
          "ページ"
        ]
      },
      {
        "title": "損失は自分の stream だけを止める",
        "text": [
          "ページは CSS を stream 0、スクリプトを stream 4、画像を stream 8 で取得します。画像のパケットが1つ失われます。",
          "QUIC は stream ごとに番号を付けて再送するので、stream 0 と 4 はすぐ届けられます。各 stream は<b>独立</b>しています。待つのは画像だけです。"
        ],
        "subs": {
          "ph": "CSS ✓ JS ✓ 画像…"
        },
        "metrics": [
          {
            "label": "止まった stream",
            "value": "3 中 1"
          }
        ],
        "flows": [
          "stream 0",
          "stream 4",
          "stream 8 消失",
          "CSS, JS ✓"
        ]
      },
      {
        "title": "カフェを出ても接続は生き残る",
        "text": [
          "Ana が外へ出ると、スマホは 4G に切り替わり、新しい IP アドレスをもらいます。古いアドレスと port に結びついた TCP 接続なら切れてしまいます。",
          "QUIC のパケットは<b>接続 ID</b> を運ぶので、新しい経路をさっと確認した後、サーバーは同じ接続で続けます。"
        ],
        "takeaway": "QUIC: 1-RTT の接続確立、stream ごとの損失回復、ネットワークが替わっても続く接続。",
        "subs": {
          "wifi": "圏外",
          "ph": "同じ接続"
        },
        "metrics": [
          {
            "label": "新しい IP",
            "value": "198.51.100.77"
          },
          {
            "label": "再接続",
            "value": "なし"
          }
        ],
        "flows": [
          "接続 ID 7f3a",
          "接続 ID 7f3a"
        ]
      }
    ],
    "quiz": [
      {
        "q": "RTT 100 msの経路で、新規の接続で最初の HTTP リクエストを送れるまでにどれだけかかりますか？",
        "options": [
          "TCP + TLS 1.3: 100 ms、QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms、QUIC: 100 ms",
          "どちらも 200 ms",
          "TCP + TLS 1.3: 300 ms、QUIC: 200 ms"
        ],
        "why": "TCP に1往復、TLS 1.3 にもう1往復。QUIC はそれを1回にまとめます。0-RTT は前のセッションを再開するときだけです。"
      },
      {
        "q": "QUIC の接続は Wi-Fi から 4G への切り替えに耐えるのに、TCP の接続が耐えられないのはなぜですか？",
        "options": [
          "QUIC のパケットは IP/port の組に頼らず、接続 ID を運ぶから",
          "4G ネットワークが古い IP を転送するから",
          "QUIC は誰も気づかないほど速く再接続するから"
        ],
        "why": "TCP は接続をアドレスと port で識別し、それが変わってしまいます。QUIC は ID で接続を見つけ、新しい経路を検証します。"
      }
    ]
  }
});
