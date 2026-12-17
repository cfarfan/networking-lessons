// 日本語: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping と traceroute",
    "summary": "リマから Ana は、バージニアのサーバーが応答するかを ping で確かめ、間の9ホップを traceroute で地図にします。そして * * * が障害ではないと知ります。",
    "nodes": {
      "ana": {
        "label": "Ana のノートPC",
        "sub": "リマ"
      },
      "h1": {
        "label": "家の router",
        "sub": "ホップ 1"
      },
      "isp": {
        "label": "ISP（リマ）",
        "sub": "ホップ 2–4"
      },
      "mia": {
        "label": "マイアミ",
        "sub": "ホップ 5–7"
      },
      "srv": {
        "label": "shop.example",
        "sub": "ホップ 9 · バージニア"
      }
    },
    "edges": {
      "e3": "海底ケーブル"
    },
    "steps": [
      {
        "title": "ping: そこにいる？どれだけ遠い？",
        "text": [
          "<code>ping shop.example</code> は ICMP の <b>Echo Request</b> を送り、サーバーは Echo Reply を返します。その間の時間が往復時間です。",
          "返信は4つ、それぞれ118 ms、損失なし。サーバーには届きます。ping は間の経路については何も教えてくれません。"
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "118 ms"
          },
          {
            "label": "損失",
            "value": "0%"
          }
        ],
        "flows": [
          "echo",
          "echo",
          "echo",
          "echo",
          "reply",
          "reply",
          "reply",
          "reply"
        ]
      },
      {
        "title": "TTL 1: 最初の router が正体を明かす",
        "text": [
          "すべてのパケットは <b>TTL</b>（time to live）を持っています。各 router はそれを1減らし、0になったパケットを捨てて、ICMP Time Exceeded を返します。",
          "traceroute は最初のプローブを TTL 1 で送ります。家の router がそれを捨てて返信し、正体を明かします: ホップ1、1 ms。"
        ],
        "subs": {
          "h1": "ホップ 1 · 1 ms"
        },
        "flows": [
          "TTL 1",
          "Time Exceeded"
        ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2、3、4、5…: 毎回1ホップ先へ",
        "text": [
          "次のプローブは TTL 2、次は3と送られます。それぞれ1台ずつ先の router で消え、その router が報告を返します。",
          "TTL 5 はマイアミに届きます。時間は8 msから85 msに跳ね上がります。ペルーからの<b>海底ケーブル</b>、何千キロもの光ファイバーです。"
        ],
        "subs": {
          "isp": "ホップ 2–4 · 8 ms",
          "mia": "ホップ 5–7 · 85 ms"
        },
        "metrics": [
          {
            "label": "リマ",
            "value": "8 ms"
          },
          {
            "label": "マイアミ",
            "value": "85 ms"
          }
        ],
        "flows": [
          "TTL 5",
          "TTL 4",
          "TTL 1",
          "Time Exceeded"
        ]
      },
      {
        "title": "* * * は「応答なし」で「ダウン」ではない",
        "text": [
          "ホップ7は <code>* * *</code> と表示されます。3つのプローブのどれにも返信がありませんでした。多くの router は自分を守るため、この ICMP メッセージをレート制限したり無視したりします。",
          "ホップ8と9は答えるので、通信は明らかにホップ7を通っています。<b>黙っているホップ</b>が問題なのは、その後のホップもすべて黙っているときだけです。"
        ],
        "flows": [
          "TTL 7",
          "TTL 8 → 9"
        ],
        "callout": "ホップ 7: * * *  ·  ホップ 8: 112 ms"
      },
      {
        "title": "経路全体を、ホップごとに",
        "text": [
          "TTL 9 のプローブはサーバー自体に届き、サーバーが答えます。traceroute はそこで止まります: 9ホップ、118 ms。",
          "これで時間の行き先がわかります。ペルー国内で8 ms、ケーブルで約77 ms、残りは米国内です。<b>traceroute</b> は、1つの遅いホップではなく、その後も高いままの跳ね上がりを探して読みます。"
        ],
        "takeaway": "ping: 生きている？どれだけ遠い？ traceroute: 間にどの router があり、時間がどこで使われているか。",
        "subs": {
          "srv": "ホップ 9 · 118 ms"
        },
        "metrics": [
          {
            "label": "ホップ数",
            "value": "9"
          },
          {
            "label": "最大の跳ね上がり",
            "value": "+77 ms（ケーブル）"
          }
        ],
        "flows": [
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "reply"
        ]
      }
    ],
    "quiz": [
      {
        "q": "traceroute でホップ4が * * * と表示され、ホップ5〜12は安定した時間で普通に答えます。何がわかりますか？",
        "options": [
          "ホップ4がダウンしている",
          "経路は問題ない。ホップ4がこのプローブに返信しないだけ",
          "ホップ4でパケットが失われている",
          "宛先に到達できない"
        ],
        "why": "後のホップが答えられるのは、パケットがホップ4を通るからです。ホップ4は通信を転送していますが、traceroute が待つ ICMP の返信を送らないだけです。"
      },
      {
        "q": "traceroute は、経路上の各 router にどうやって名乗らせますか？",
        "options": [
          "DNS で各 router に名前を聞く",
          "TTL 1、2、3…のプローブを送り、各 router が順番に1つ捨てて Time Exceeded を返すようにする",
          "サーバーの返信から経路を読む",
          "インターネット上のすべての router に ping する"
        ],
        "why": "TTL が尽きたパケットを捨てた router は ICMP Time Exceeded を返し、それで自分のアドレスとそこまでの往復時間がわかります。"
      }
    ]
  },
  "packet-capture": {
    "title": "パケットキャプチャを読む",
    "summary": "0.2秒のはずの API 呼び出しに1.6秒かかります。キャプチャを1行ずつ見ると、正常な handshake、速いサーバー、そして損失の多いリンク上での3回の再送が見えてきます。",
    "nodes": {
      "app": {
        "label": "Ana のアプリ",
        "sub": "198.51.100.7"
      },
      "net": {
        "label": "ネットワーク経路",
        "sub": "往復 35 ms"
      },
      "api": {
        "label": "api.shop.example",
        "sub": "203.0.113.20:443"
      },
      "cap": {
        "label": "router 上の tcpdump · port 443",
        "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "1〜3行目: handshake",
        "text": [
          "Ana は遅い呼び出しを、家の router の Wi-Fi の有線側で tcpdump を使ってキャプチャします。各行が1パケット: タイムスタンプ、方向、運んだ内容です。",
          "SYN が出て、35 ms後に SYN-ACK が戻り、ACK が出ます。この間隔が<b>往復時間</b>です。経路は動いていて、遅くもありません。"
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN",
          "SYN-ACK",
          "SYN-ACK"
        ]
      },
      {
        "title": "4〜6行目: TLS、そして封印されたデータ",
        "text": [
          "次は ClientHello と ServerHello。TLS handshake で、もう1往復です。",
          "その後、GET は <b>Application Data</b> として運ばれます。キャプチャに見えるのはサイズとタイミングだけで、パスやヘッダーは見えません。Wireshark にセッション鍵を渡さない限りは。"
        ],
        "subs": {
          "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B"
        },
        "flows": [
          "ClientHello",
          "ClientHello",
          "ServerHello",
          "ServerHello"
        ]
      },
      {
        "title": "7行目: サーバーはリクエストを受け取った",
        "text": [
          "0.145秒に、GET に対するサーバーの <b>ACK</b> が届きます。リクエストがサーバーに届いた証拠で、ネットワークは失っていません。",
          "サーバーは0.180秒に答えを送り始めます。答えを作るのに約50 msしかかかっていません。"
        ],
        "subs": {
          "cap": "0.145 ← ACK · 0.180 ← App Data 1,380 B（レスポンス）"
        },
        "metrics": [
          {
            "label": "サーバー時間",
            "value": "~50 ms"
          }
        ],
        "flows": [
          "GET（封印）",
          "GET（封印）",
          "ACK",
          "ACK"
        ]
      },
      {
        "title": "8〜10行目: 同じパケットがさらに3回",
        "text": [
          "レスポンスは Ana に届きません。Wi-Fi が捨てるのです。ACK が来ないので、サーバーは待ってから再送し、また再送します。Wireshark は各回に <b>[TCP Retransmission]</b> の印を付けます。",
          "待ち時間は200、400、800 msと倍になります。TCP の再送タイマーの backoff です。4つ目のコピーが1.58秒にようやく届きます。"
        ],
        "subs": {
          "net": "Wi-Fi がパケットを破棄",
          "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]"
        },
        "metrics": [
          {
            "label": "再送",
            "value": "3"
          },
          {
            "label": "失った時間",
            "value": "1.4 s"
          }
        ],
        "flows": [
          "データ（消失）",
          "再送",
          "再送",
          "ようやく"
        ]
      },
      {
        "title": "結論: サーバーではなくリンク",
        "text": [
          "まとめて読むと、行が事情を語ります。速い handshake、速いサーバー、そして戻り道で3回失われたレスポンス。",
          "直すべきはコードではなく Wi-Fi です。<b>パケットキャプチャ</b>があれば、推測ではなく、どのレイヤーが犯人かを証明できます。"
        ],
        "takeaway": "キャプチャでは隙間を探す: handshake の RTT、リクエスト後のサーバー時間、その間の再送。",
        "subs": {
          "cap": "合計 1.6 s = 処理 0.2 s + 再送 timeout 1.4 s"
        },
        "metrics": [
          {
            "label": "期待値",
            "value": "0.2 s"
          },
          {
            "label": "実測",
            "value": "1.6 s"
          }
        ],
        "flows": [
          "レスポンス",
          "レスポンス"
        ]
      }
    ],
    "quiz": [
      {
        "q": "キャプチャで、サーバーはリクエスト送信の30 ms後に ACK していますが、レスポンスの最初のバイトは再送なしで4秒後に届きます。問題はどこですか？",
        "options": [
          "ネットワーク上のパケット損失",
          "サーバー、またはサーバーが呼ぶもの（データベース、他のサービス）",
          "TLS handshake",
          "DNS"
        ],
        "why": "素早い ACK はリクエストが届いたことを示します。再送のない長い沈黙は、パケットが失われたのではなく、サーバーが処理で忙しかったことを意味します。"
      },
      {
        "q": "普通のパケットキャプチャで、HTTPS リクエストの URL が見えないのはなぜですか？",
        "options": [
          "tcpdump は HTTP ヘッダーを捨てるから",
          "TLS の中で暗号化された Application Data として運ばれるから",
          "URL は UDP で送られるから",
          "URL は DNS クエリの中にしかないから"
        ],
        "why": "TLS handshake の後は、メソッド、パス、ヘッダーを含めてすべてが暗号化されます。見えるのはサイズとタイミングだけです。セッション鍵を読み込まない限りは。"
      }
    ]
  },
  "slow-site-interview": {
    "title": "面接:「サイトが遅い」、レイヤーを特定する",
    "summary": "shop.example が遅い理由を聞かれたら、curl で1つのリクエストを DNS、接続、TLS、サーバー待ち、ダウンロードに分けます。数字はネットワークではなくバックエンドを指します。",
    "nodes": {
      "curl": {
        "label": "あなたのノートPC",
        "sub": "curl -w で計測"
      },
      "dns": {
        "label": "DNS lookup",
        "sub": "名前 → アドレス"
      },
      "tcp": {
        "label": "TCP 接続",
        "sub": "1往復"
      },
      "tls": {
        "label": "TLS handshake",
        "sub": "鍵と証明書"
      },
      "ttfb": {
        "label": "最初のバイト待ち",
        "sub": "サーバーが処理"
      },
      "dl": {
        "label": "ダウンロード",
        "sub": "ボディが届く"
      },
      "app": {
        "label": "アプリサーバー",
        "sub": "リクエストログ"
      },
      "db": {
        "label": "データベース",
        "sub": "orders テーブル"
      }
    },
    "edges": {
      "w-a": "中を見る",
      "a-db": "クエリ"
    },
    "steps": [
      {
        "title": "「サイトが遅い」。推測の前に測る",
        "text": [
          "面接官が、shop.example が遅く感じると言います。推測しないこと。1つのリクエストは順番にレイヤーを通ります: 名前、接続、暗号化、サーバー、転送。",
          "それぞれの時間を測ります。<code>curl -w</code> は各フェーズが終わった時刻を出力します。これは<b>累積</b>時間なので、引き算して各レイヤーの分を出します。"
        ],
        "metrics": [
          {
            "label": "合計",
            "value": "2.6 s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "名前の lookup は2 msでした。答えは近くのキャッシュから来ました。DNS は問題ではありません。",
          "もし1〜2秒なら、<b>リゾルバー</b>を調べます: timeout、遅い上流、キャッシュの欠如など。"
        ],
        "subs": {
          "dns": "2 ms · キャッシュ"
        },
        "flows": [
          "2 ms"
        ]
      },
      {
        "title": "接続 35 ms、TLS 73 ms: ネットワークは正常",
        "text": [
          "接続は37 msに終わったので、TCP handshake は35 ms。これはサーバーまでの<b>1往復</b>です。TLS は110 msに終わりました。さらに2往復で、このサーバーはまだ TLS 1.2 だからです（TLS 1.3 なら1往復）。",
          "どちらも健全な35 msの経路と一致します。損失も遠回りもなし。ネットワークは問題ではありません。"
        ],
        "subs": {
          "tcp": "35 ms = 1 RTT",
          "tls": "73 ms ≈ 2 RTT"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "35 ms",
          "73 ms"
        ]
      },
      {
        "title": "最初のバイトが2.51秒: サーバーが抱えていた",
        "text": [
          "リクエストは0.110秒に出て、答えの最初のバイトは2.510秒に戻りました。<b>最初のバイトまでの時間</b>が2.4秒で、そこから移動そのものの1往復を引きます。",
          "約2.36秒の間、線上には何もありませんでした。サーバー、またはサーバーが待っている何かが忙しかったのです。"
        ],
        "subs": {
          "ttfb": "2.4 s"
        },
        "metrics": [
          {
            "label": "最初のバイトまで",
            "value": "2.4 s"
          }
        ],
        "flows": [
          "2.4 s"
        ]
      },
      {
        "title": "ダウンロード 90 ms: 転送は正常",
        "text": [
          "その後、120 KB のページは90 msで届きました。帯域はボトルネックではなく、CDN もあまり役に立ちません。CDN が減らすのは往復で、2.4秒のサーバー処理ではありません。",
          "集計: <b>ネットワーク</b>が0.2秒、サーバーが2.4秒。レイヤーが見つかりました。"
        ],
        "subs": {
          "dl": "90 ms · 120 KB"
        },
        "metrics": [
          {
            "label": "ネットワーク",
            "value": "0.2 s"
          },
          {
            "label": "サーバー",
            "value": "2.4 s"
          }
        ],
        "flows": [
          "90 ms"
        ]
      },
      {
        "title": "次はバックエンドを掘る",
        "text": [
          "次の一歩はアプリの中です。このリクエストのログとトレースを見ます。すると、orders テーブルの全行をスキャンする1つのデータベースクエリに2.3秒使われているとわかります。",
          "インデックスで直ります。面接でのあなたの答え: 各レイヤーを測り、<b>遅いレイヤー</b>を見つけ、そこだけを深く掘る。"
        ],
        "takeaway": "サイトが遅い？ リクエストを分ける: DNS、接続、TLS、最初のバイト、ダウンロード。一番大きな隙間がレイヤーを教えてくれる。",
        "subs": {
          "db": "フルスキャン: 2.3 s"
        },
        "flows": [
          "トレース",
          "クエリ 2.3 s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "curl の結果: dns 0.900、connect 0.935、tls 1.010、first byte 1.060、total 1.080（秒）。時間の大半はどこですか？",
        "options": [
          "サーバー",
          "DNS の名前解決",
          "TLS handshake",
          "ダウンロード"
        ],
        "why": "時間は累積です。DNS は0.9秒に終わり、その後の各フェーズは0.1秒未満しか足していません。リゾルバーを調べましょう。"
      },
      {
        "q": "ping では30 msのサーバーなのに、TCP 接続のフェーズに1.03秒かかります。何を疑いますか？",
        "options": [
          "データベース",
          "ネットワーク経路: handshake での損失や再送",
          "ブラウザーのキャッシュ",
          "DNS"
        ],
        "why": "handshake は1往復で済むはずです。余分な1秒は、失われた SYN が TCP の初期 timeout 1秒の後に再送されたことと一致します。ネットワークの問題です。"
      }
    ]
  }
});
