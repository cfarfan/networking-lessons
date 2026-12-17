// 日本語: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "switch は機器の居場所を学ぶ",
    "summary": "4ポートの switch は空の表から始め、各送信者の MAC アドレスと port を学び、知らないときだけフラッドし、すぐに各 frame を1つの port へ送るようになります。",
    "nodes": {
      "sw": {
        "label": "Switch",
        "sub": "4 port"
      },
      "tbl": {
        "label": "MAC テーブル",
        "sub": "（空）"
      },
      "ana": {
        "label": "Ana",
        "sub": "a4:5e… · port 1"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18… · port 2"
      },
      "prn": {
        "label": "プリンター",
        "sub": "00:1b… · port 3"
      },
      "nas": {
        "label": "ファイルサーバー",
        "sub": "3c:7d… · port 4"
      }
    },
    "edges": {
      "a-s": "port 1",
      "s-b": "port 2",
      "s-p": "port 3",
      "s-n": "port 4"
    },
    "steps": [
      {
        "title": "新しい switch は何も知らない",
        "text": [
          "オフィスで4台の機器を4ポートの <b>switch</b> につなぎます。共有リンクと違って、switch は frame を1つの port からだけ送り出せます。",
          "そのためには、どの MAC アドレスがどの port の先にいるかを知る必要があります。表は空から始まります。"
        ],
        "metrics": [
          {
            "label": "表のエントリ",
            "value": "0"
          }
        ]
      },
      {
        "title": "送信者から学ぶ",
        "text": [
          "Ana が Ben に frame を送ります。frame は port 1 から、MAC <code>a4:5e…</code> から入ってきます。",
          "switch はそれを書き留めます: <b>送信元 MAC → port</b>。Ana が送るのを見ただけで、彼女の居場所がわかりました。"
        ],
        "subs": {
          "tbl": "a4:5e… → port 1"
        },
        "metrics": [
          {
            "label": "表のエントリ",
            "value": "1"
          }
        ],
        "flows": [
          "宛先 f0:18…",
          "学習"
        ]
      },
      {
        "title": "宛先不明: フラッド",
        "text": [
          "Ben の <code>f0:18…</code> はどこ？まだ表にありません。そこで switch は<b>フラッド</b>します。入ってきた port 以外のすべての port に frame をコピーして送ります。",
          "Ben は受け取り、プリンターとファイルサーバーは捨てます。"
        ],
        "metrics": [
          {
            "label": "送ったコピー",
            "value": "3"
          }
        ],
        "flows": [
          "コピー",
          "コピー",
          "コピー"
        ]
      },
      {
        "title": "返信で反対側を学ぶ",
        "text": [
          "Ben が答えます。彼の frame は port 2 から入るので、switch は <code>f0:18…</code> → port 2 を学びます。",
          "宛先の Ana はもう表にあるので、この frame は port 1 からだけ出ます。これが<b>転送</b>です。"
        ],
        "subs": {
          "tbl": "a4:5e… → port 1 · f0:18… → port 2"
        },
        "metrics": [
          {
            "label": "表のエントリ",
            "value": "2"
          },
          {
            "label": "送ったコピー",
            "value": "1"
          }
        ],
        "flows": [
          "宛先 a4:5e…",
          "学習",
          "port 1 のみ"
        ]
      },
      {
        "title": "これで frame は1つの port へ",
        "text": [
          "ここからは、Ana → Ben は port 1 から入って port 2 から出るだけ。他へは行きません。プリンターとファイルサーバーには見えもしません。",
          "各 port には<b>自分宛ての通信だけ</b>が届くので、2組が同時に全速で話せます。"
        ],
        "takeaway": "送信元を学び、宛先を引き、1つの port へ転送する。知らないときだけフラッドする。",
        "metrics": [
          {
            "label": "送ったコピー",
            "value": "1（前は 3）"
          }
        ],
        "flows": [
          "Ben 宛て",
          "port 2 のみ"
        ]
      },
      {
        "title": "エントリは期限切れになる",
        "text": [
          "機器は移動したり抜かれたりするので、各エントリにはタイマーがあり、普通は300秒です。その間ずっと黙っている MAC は<b>エージアウト</b>されます。",
          "その後、その MAC 宛ての次の frame はまたフラッドされ、数 frame 後に switch が学び直します。"
        ],
        "takeaway": "switch の表は、聞くことで埋めていくキャッシュです。",
        "subs": {
          "tbl": "各エントリ: 無通信 300 s で消去"
        },
        "metrics": [
          {
            "label": "エージング時間",
            "value": "300 s"
          }
        ],
        "flows": [
          "エージアウト"
        ]
      }
    ],
    "quiz": [
      {
        "q": "switch は MAC 3c:7d… が何かを送るのを見たことがありません。3c:7d… 宛ての frame が port 1 に届きました。switch はどうしますか？",
        "options": [
          "捨てる",
          "port 1 以外のすべての port に送る",
          "port 1 へ送り返す",
          "router に 3c:7d… の場所を聞く"
        ],
        "why": "宛先が不明なら、他のすべての port にフラッドされます。その機器が初めて送ったときに、switch は 3c:7d… の port を学びます。"
      },
      {
        "q": "switch は、Ana がどの port にいるかをどうやって学びますか？",
        "options": [
          "Ana 宛ての frame の宛先 MAC から",
          "Ana が送る frame の送信元 MAC から",
          "Ana の IP アドレスから",
          "管理者が入力する"
        ],
        "why": "すべての frame には送信者の MAC が入っていて、switch はどの port から入ったかを知っています。その組が表に入ります。"
      }
    ]
  },
  "vlans": {
    "title": "VLAN: 1台の switch、別々のネットワーク",
    "summary": "小さなオフィスで1台の switch を社員 VLAN とゲスト VLAN に分けます。ゲストのブロードキャストは入ってこず、Mallory がファイルサーバーに届くには router を通るしかなくなります。",
    "nodes": {
      "sw": {
        "label": "オフィスの switch",
        "sub": "port 1–5"
      },
      "ana": {
        "label": "Ana",
        "sub": "社員 · port 1"
      },
      "files": {
        "label": "ファイルサーバー",
        "sub": "社員 · port 2"
      },
      "phone": {
        "label": "ゲストのスマホ",
        "sub": "ゲスト · port 3"
      },
      "mal": {
        "label": "Mallory",
        "sub": "ゲスト · port 4",
        "tag": "攻撃者"
      },
      "rtr": {
        "label": "router",
        "sub": "VLAN 間のルール"
      }
    },
    "edges": {
      "s-r": "トランク · port 5"
    },
    "groups": {
      "g10": "VLAN 10 · 社員",
      "g20": "VLAN 20 · ゲスト"
    },
    "steps": [
      {
        "title": "1台の switch に社員とゲスト",
        "text": [
          "小さなオフィスに switch が1台あります。社員のノートPCとファイルサーバーがつながり、ゲスト Wi-Fi もつながっています。",
          "1つのネットワークのままだと、ゲストのブロードキャストはすべて社員の機器に届き、ゲストの Mallory はファイルサーバーに直接 frame を送れます。switch 1台は1つの<b>ブロードキャストドメイン</b>です。"
        ],
        "metrics": [
          {
            "label": "ネットワーク",
            "value": "1"
          }
        ],
        "flows": [
          "ファイルサーバーへ",
          null
        ]
      },
      {
        "title": "各 port を VLAN に入れる",
        "text": [
          "管理者が port を <b>VLAN</b>（仮想 LAN）に割り当てます。port 1–2 は社員用の VLAN 10、port 3–4 はゲスト用の VLAN 20 です。",
          "これで switch は2台の別々の switch のように動きます。VLAN 20 の port から来た frame は、VLAN 20 の port からしか出ません。"
        ],
        "subs": {
          "sw": "VLAN 10: 1–2 · VLAN 20: 3–4"
        },
        "metrics": [
          {
            "label": "ネットワーク",
            "value": "2"
          }
        ],
        "flows": [
          "ファイルサーバーへ"
        ],
        "callout": "port 2 は VLAN 10: あなた用ではない"
      },
      {
        "title": "ブロードキャストは中に留まる",
        "text": [
          "ゲストのスマホがブロードキャストを送ります。switch はそれを VLAN 20 のもう1つの port、Mallory の port にだけフラッドします。",
          "Ana とファイルサーバーには見えません。各 VLAN がそれぞれ1つの<b>ブロードキャストドメイン</b>です。"
        ],
        "takeaway": "VLAN は1台の物理 switch を別々のネットワークに分けます。",
        "flows": [
          "ブロードキャスト",
          null
        ]
      },
      {
        "title": "トランクはタグ付き frame を運ぶ",
        "text": [
          "自分の VLAN から出るには、frame は router を通る必要があります。router への1本のケーブルが両方の VLAN を運びます。これが<b>トランク</b>です。",
          "トランク上では各 frame に、VLAN 番号を含む4バイトの 802.1Q タグが付きます（12ビットなので最大4,094個の VLAN）。"
        ],
        "metrics": [
          {
            "label": "タグの大きさ",
            "value": "4 B"
          },
          {
            "label": "VLAN ID",
            "value": "1–4094"
          }
        ],
        "flows": [
          "frame",
          "タグ 10"
        ],
        "callout": "802.1Q タグ: VLAN 10"
      },
      {
        "title": "誰が越えてよいかは router が決める",
        "text": [
          "Mallory がもう一度試します。彼女の frame はタグ 20 で router に届きます。router のルールは「ゲストはインターネットへは行けるが、VLAN 10 へは行けない」。",
          "router は彼女のパケットを捨てます。VLAN をまたぐのは、事故ではなく、ルールのある<b>ルーティングの判断</b>になりました。"
        ],
        "takeaway": "同じ VLAN なら switch が届ける。別の VLAN へは router を通ってだけ、そのルールの下で。",
        "subs": {
          "rtr": "ゲスト → 社員: 拒否"
        },
        "metrics": [
          {
            "label": "Mallory → ファイル",
            "value": "遮断"
          }
        ],
        "flows": [
          "ファイルサーバーへ",
          "タグ 20"
        ]
      }
    ],
    "quiz": [
      {
        "q": "トランクのない1台の switch で、port 1–2 が VLAN 10、port 3–4 が VLAN 20 です。port 3 の機器がブロードキャストを送ります。どの port に届きますか？",
        "options": [
          "1、2、4",
          "4 だけ",
          "どこにも届かない",
          "全部。ブロードキャストはどこへでも行くから"
        ],
        "why": "ブロードキャストは自分の VLAN の中にだけフラッドされます。（トランクも VLAN 20 を運んでいれば、router にもタグ付きのコピーが届きます。）"
      },
      {
        "q": "トランクリンクが各 frame に 802.1Q タグを付けるのはなぜですか？",
        "options": [
          "frame を暗号化するため",
          "frame がどの VLAN のものかを相手側にわからせるため",
          "frame を MTU に収めるため",
          "MAC アドレスを置き換えるため"
        ],
        "why": "1本のケーブルが複数の VLAN を運びます。タグの12ビットの VLAN ID が、各 frame がどのネットワークのものかを受信側に伝えます。"
      }
    ]
  },
  "spanning-tree": {
    "title": "スパニングツリー: ループがネットワークを溶かす理由",
    "summary": "三角形にケーブルでつないだ3台の switch が、1つのブロードキャストを終わりのないループに閉じ込めます。スパニングツリーは1つの port をブロックしてループを断ち、リンクが故障すると再び開きます。",
    "nodes": {
      "s1": {
        "label": "switch 1",
        "sub": "ID 4096"
      },
      "s2": {
        "label": "switch 2",
        "sub": "ID 8192"
      },
      "s3": {
        "label": "switch 3",
        "sub": "ID 32768"
      },
      "ana": {
        "label": "Ana",
        "sub": "switch 2 に接続"
      },
      "ben": {
        "label": "Ben",
        "sub": "switch 3 に接続"
      }
    },
    "edges": {
      "2-1": "ケーブル A",
      "1-3": "ケーブル B",
      "3-2": "予備ケーブル"
    },
    "steps": [
      {
        "title": "予備ケーブルで三角形になる",
        "text": [
          "オフィスで3台の switch をつなぎます。ケーブルの故障に備えて、誰かが switch 2 と 3 の間に3本目のケーブルを足します。",
          "これで、どの2台の switch の間にも経路が2本あります。これが<b>ループ</b>です。"
        ],
        "metrics": [
          {
            "label": "switch 間の経路",
            "value": "2"
          }
        ]
      },
      {
        "title": "1つのブロードキャストがぐるぐる回る",
        "text": [
          "Ana がブロードキャストを1つ送ります。switch 2 はそれを switch 1 と 3 にフラッドします。それぞれがもう一方にフラッドし、それがまた switch 2 にフラッドされます。",
          "Ethernet の frame にはホップ数のカウンターがないので、何も止めてくれません。これが<b>ブロードキャストループ</b>です。"
        ],
        "flows": [
          "ブロードキャスト",
          null,
          null,
          null
        ]
      },
      {
        "title": "ブロードキャストストーム",
        "text": [
          "1周ごとにコピーが増え、各コピーがまたフラッドされます。1秒もしないうちにリンクは満杯。これが<b>ブロードキャストストーム</b>です。",
          "switch は Ana の MAC が別々の port から来るのを見て、表を書き換え続けます。Ben の通信は通れません。"
        ],
        "metrics": [
          {
            "label": "リンク使用率",
            "value": "100%"
          },
          {
            "label": "失われた frame",
            "value": "ほとんど"
          }
        ],
        "flows": [
          "コピー",
          null,
          null
        ]
      },
      {
        "title": "スパニングツリーが1つの port をブロック",
        "text": [
          "<b>スパニングツリープロトコル</b>では、switch どうしが小さなメッセージ（BPDU）を交換し、ルートを選びます。ID が一番小さい switch 1 です。",
          "各 switch はルートへの最良の経路を残します。予備ケーブルでは switch 3 の port が負けてブロックされ、データ frame は通りません。ループは消えました。"
        ],
        "takeaway": "スパニングツリーは、必要なだけの port を止めて、ループを木に変えます。",
        "subs": {
          "s1": "ID 4096 · ルート",
          "s3": "ID 32768 · 1 port ブロック"
        },
        "labels": {
          "3-2": "ブロック"
        },
        "callout": "最小 ID の勝ち: 私がルート"
      },
      {
        "title": "各ブロードキャストは各リンクを1回だけ通る",
        "text": [
          "Ana のブロードキャストは今、switch 2 → switch 1 → switch 3 → Ben と進み、そこで止まります。何も戻ってきません。",
          "予備ケーブルは使われずに待つ、<b>スタンバイ</b>の経路です。"
        ],
        "metrics": [
          {
            "label": "1回あたりのコピー",
            "value": "1リンクに1つ"
          }
        ],
        "flows": [
          "ブロードキャスト",
          null,
          null,
          null
        ]
      },
      {
        "title": "ケーブル故障: 予備が開く",
        "text": [
          "ケーブル A が切れます。switch は BPDU が来ないことに気づき、木を計算し直し、switch 3 が port の<b>ブロックを解除</b>します。",
          "Rapid スパニングツリーなら約1秒で済みます。元のプロトコルは30〜50秒かかりました。"
        ],
        "takeaway": "冗長なケーブルが安全なのはスパニングツリーがあるときだけ。1本の経路を使い、他は待機させます。",
        "subs": {
          "s3": "ID 32768 · 全 port 転送"
        },
        "labels": {
          "3-2": "転送中"
        },
        "metrics": [
          {
            "label": "復旧 (RSTP)",
            "value": "~1 s"
          },
          {
            "label": "従来の STP",
            "value": "30–50 s"
          }
        ],
        "flows": [
          "ブロードキャスト",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "IP パケットはルーティングループでもいつか消えるのに、ブロードキャストが switch のループを永遠に回れるのはなぜですか？",
        "options": [
          "switch は router より速いから",
          "Ethernet の frame には TTL もホップ数カウンターもないが、IP パケットにはある",
          "ブロードキャストのほうが大きいから",
          "router はすべてのブロードキャストを捨てるから"
        ],
        "why": "router は IP パケットの TTL を下げ、0 になったら捨てます。switch は frame をそのまま転送するので、ループする frame は期限切れになりません。"
      },
      {
        "q": "4台の switch がリング状（ケーブル4本）につながっています。スパニングツリーが動いているとき、普段データを運ぶケーブルは何本ですか？",
        "options": [
          "4",
          "3",
          "2",
          "1"
        ],
        "why": "4台の switch をつなぐ木のリンクは3本です。スパニングツリーは1つの port をブロックして4本目のケーブルを切り、予備として待たせます。"
      }
    ]
  }
});
