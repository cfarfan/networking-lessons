// 日本語: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC と REST、そしてネットワークが加えるもの",
    "summary": "チェックアウトサービスが決済サービス経由でカードに課金します。返信が失われ、やみくもにリトライすると顧客に二重課金されます。冪等性キーでリトライを安全にするまでは。",
    "nodes": {
      "style": {
        "label": "RPC: payments.Charge(881, 40)",
        "sub": "REST: POST /charges {order: 881}"
      },
      "checkout": {
        "label": "チェックアウト",
        "sub": "注文 881 · $40"
      },
      "pay": {
        "label": "決済サービス",
        "sub": "カードに課金"
      },
      "db": {
        "label": "課金テーブル",
        "sub": "空"
      }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "結果",
      "p-d": "挿入"
    },
    "steps": [
      {
        "title": "ローカルに見える呼び出し",
        "text": [
          "チェックアウトは注文881に$40を課金する必要があります。<b>RPC</b>（リモートプロシージャコール）では、コードは <code>payments.Charge(881, 40)</code> と書きます。まるで同じプログラム内の関数のように。",
          "REST は同じことをリソースとして表します: <code>POST /charges</code>。どちらにせよ、リクエストはネットワークを越えます。"
        ],
        "metrics": [
          {
            "label": "ローカル呼び出し",
            "value": "~50 ns"
          },
          {
            "label": "ネットワーク呼び出し",
            "value": "~2 ms"
          }
        ],
        "flows": [
          "Charge",
          "ok"
        ]
      },
      {
        "title": "返信が失われる",
        "text": [
          "今回、決済はカードに課金して保存しますが、返信が戻る途中で失われます。2秒の <b>timeout</b> の後、チェックアウトは待つのをやめます。",
          "リクエストが失われたのか、決済が遅いのか、返信が消えたのか？ チェックアウトの側からは、3つはまったく同じに見えます。"
        ],
        "subs": {
          "db": "注文 881: $40"
        },
        "metrics": [
          {
            "label": "Timeout",
            "value": "2 s"
          }
        ],
        "flows": [
          "Charge",
          "$40",
          "ok（消失）"
        ],
        "callout": "2 s で timeout: 課金された？"
      },
      {
        "title": "やみくもなリトライで二重課金",
        "text": [
          "チェックアウトは同じ呼び出しをリトライします。決済には繰り返しだと知る方法がないので、もう一度課金します。",
          "ローカル関数は1回だけ動きますが、リモートのものは<b>0回、1回、2回</b>動きえます。顧客は今$80払っています。"
        ],
        "subs": {
          "db": "注文 881: $40、$40"
        },
        "metrics": [
          {
            "label": "課金額",
            "value": "$80"
          }
        ],
        "flows": [
          "リトライ",
          "再び $40",
          "ok"
        ]
      },
      {
        "title": "冪等性キーでリトライを安全に",
        "text": [
          "今度はチェックアウトが、注文ごとに1回だけ一意の<b>冪等性キー</b> 7f3c を作り、毎回の試行で一緒に送ります。",
          "決済はキーを結果と一緒に保存します。リトライが再び 7f3c で届くと、保存した結果を返し、何も課金しません。"
        ],
        "subs": {
          "db": "7f3c → 注文 881: $40"
        },
        "labels": {
          "c-p": "Charge + キー"
        },
        "metrics": [
          {
            "label": "課金額",
            "value": "$40"
          }
        ],
        "flows": [
          "リトライ · キー 7f3c",
          "7f3c 既出？",
          "同じ結果"
        ]
      },
      {
        "title": "backoff を入れ、予算内でリトライ",
        "text": [
          "リトライは回を追うごとに長く待つべきです。約100 ms、200 ms、そして400 msと、少しランダムさを入れて、3回で止めます。これが <b>backoff</b> です。",
          "苦しんでいるサービスを叩き続けるのではなく、回復する余裕を与えます。"
        ],
        "takeaway": "リモート呼び出しは timeout し、途中で失敗し、2回動きうる。timeout を設定し、backoff 付きでリトライし、リトライを冪等にする。",
        "metrics": [
          {
            "label": "Backoff",
            "value": "100 → 200 → 400 ms"
          },
          {
            "label": "最大リトライ",
            "value": "3"
          }
        ],
        "flows": [
          "試行 1",
          "試行 2 (+100 ms)",
          "ok"
        ]
      }
    ],
    "quiz": [
      {
        "q": "「配送ラベルを送る」呼び出しが timeout しました。呼び出し側が実際にわかっていることは？",
        "options": [
          "ラベルは送られていない",
          "ラベルは送られた",
          "確かなことは何もない: 実行されたかもしれないし、されていないかもしれない",
          "ネットワークが落ちている"
        ],
        "why": "timeout が示すのは、時間内に返信が来なかったことだけ。リクエストは失われたかもしれず、まだ実行中かもしれず、完了して返信だけ失われたかもしれません。"
      },
      {
        "q": "冪等性キーなしで、やみくもにリトライしても安全なリクエストはどれですか？",
        "options": [
          "POST /charges（$40 を課金）",
          "GET /orders/881",
          "POST /emails（領収書を送る）",
          "POST /transfers（Ben に $100）"
        ],
        "why": "注文を読むのは何も変えないので、2回実行しても無害です。課金、メール、送金は、実行のたびに効果が繰り返されます。"
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "注文サービスが在庫を呼び、在庫が価格を呼びます。1つの .proto 契約、生成されたコード、HTTP/2 上のコンパクトなバイナリメッセージ、そして呼び出しと一緒に伝わる300 msの期限です。",
    "nodes": {
      "proto": {
        "label": "inventory.proto",
        "sub": "service Inventory { rpc Reserve }",
        "tag": "契約"
      },
      "order": {
        "label": "注文サービス",
        "sub": "Go で実装"
      },
      "inv": {
        "label": "在庫",
        "sub": "Java で実装"
      },
      "price": {
        "label": "価格",
        "sub": "Python で実装"
      },
      "shapes": {
        "label": "unary · サーバー stream",
        "sub": "クライアント stream · 双方向 stream"
      },
      "browser": {
        "label": "Ana のブラウザー",
        "sub": "shop.example"
      },
      "proxy": {
        "label": "gRPC-Web proxy",
        "sub": "ブラウザー用に変換"
      }
    },
    "edges": {
      "pr-o": "クライアントスタブ",
      "pr-i": "サーバーコード",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "契約から始める",
        "text": [
          "チームは1つの <b>.proto ファイル</b>を書きます。Inventory サービス、その <code>Reserve</code> メソッド、リクエストと返信の正確なフィールドです。",
          "コンパイラー <code>protoc</code> が、Go のクライアントスタブと Java のサーバーの骨組みを生成します。ネットワークのコードを手書きする人はいません。"
        ],
        "metrics": [
          {
            "label": "言語",
            "value": "Go, Java, Python"
          }
        ],
        "flows": [
          "生成",
          "生成"
        ]
      },
      {
        "title": "unary 呼び出し: HTTP/2 上のバイナリ",
        "text": [
          "注文が <code>Reserve(sku \"A-42\", qty 2)</code> を呼びます。リクエストは <b>Protobuf</b> でエンコードされて8バイト。同じ内容の JSON なら22バイトです。",
          "長く生きる HTTP/2 接続上の1つの stream として運ばれるので、何百もの呼び出しが同時にその接続を共有します。"
        ],
        "metrics": [
          {
            "label": "Protobuf",
            "value": "8バイト"
          },
          {
            "label": "JSON",
            "value": "22バイト"
          }
        ],
        "flows": [
          "Reserve",
          "返信"
        ],
        "callout": "0a 04 41 2d 34 32 10 02（8バイト）"
      },
      {
        "title": "4つの呼び出しの形",
        "text": [
          "すべての呼び出しが、リクエスト1つ、返信1つとは限りません。価格サービスは <code>WatchPrice</code> を提供します。<b>サーバー stream</b> で、リクエスト1つの後、価格が変わるたびに新しいメッセージが来ます。",
          "gRPC にはクライアント stream（上りに多くのメッセージ、返信は1つ）と双方向 stream もあり、すべて同じ HTTP/2 接続の上で動きます。"
        ],
        "labels": {
          "i-p": "WatchPrice"
        },
        "flows": [
          "WatchPrice",
          "$19.90",
          "$18.50"
        ]
      },
      {
        "title": "期限は呼び出しと一緒に伝わる",
        "text": [
          "注文は鎖全体に300 msの<b>期限</b>（deadline）を与えます。在庫は120 ms使い、残りの180 msだけを持って価格を呼びます。",
          "今日、価格サービスは遅い。300 msの時点で、すべてのホップが DEADLINE_EXCEEDED を受け、誰も待っていない答えへの作業をやめます。"
        ],
        "subs": {
          "price": "遅い: 250 ms"
        },
        "labels": {
          "i-p": "GetPrice"
        },
        "metrics": [
          {
            "label": "期限",
            "value": "300 ms"
          },
          {
            "label": "価格への残り",
            "value": "180 ms"
          }
        ],
        "flows": [
          "300 ms",
          "残り 180 ms",
          "DEADLINE_EXCEEDED",
          "DEADLINE_EXCEEDED"
        ]
      },
      {
        "title": "ブラウザーには通訳が要る",
        "text": [
          "ブラウザーのコードは、gRPC が必要とするように HTTP/2 の frame やトレーラーを制御できません。そこで Ana のブラウザーは proxy に <b>gRPC-Web</b> で話し、proxy が本物の gRPC に変えます。",
          "gRPC-Web にはクライアント stream も双方向 stream もありません。ブラウザーで双方向の通り道が要るなら、今も WebSocket が普通の選択です。"
        ],
        "takeaway": "gRPC: .proto の契約、生成コード、HTTP/2 上のバイナリメッセージ、伝わっていく期限。",
        "flows": [
          "gRPC-Web",
          "gRPC",
          "返信"
        ]
      }
    ],
    "quiz": [
      {
        "q": "ゲートウェイが500 msの期限でサービス A を呼びます。A は350 ms処理してから B を呼びます。期限を超えるまでに B が使える時間は？",
        "options": [
          "500 ms",
          "約150 ms",
          "350 ms",
          "無制限: B には自分の期限がある"
        ],
        "why": "期限は鎖全体で共有される時刻です。B が呼ばれたときに残っているのは150 msだけです。"
      },
      {
        "q": "Web ページが gRPC サーバーを直接呼ばず、proxy 経由で gRPC-Web を使うのはなぜですか？",
        "options": [
          "ブラウザーはバイナリデータを送れないから",
          "ブラウザーの API は、gRPC が必要とする低レベルの HTTP/2 制御（frame、トレーラー）を提供しないから",
          "gRPC は UDP でしか動かないから",
          "JavaScript では Protobuf を解析できないから"
        ],
        "why": "fetch と XHR は HTTP/2 の framing とトレーラーを隠します。proxy がブラウザー向けの形式とネイティブの gRPC を橋渡しします。"
      }
    ]
  },
  "protobuf-thrift": {
    "title": "進化するスキーマ: Protobuf と Thrift",
    "summary": "ローリングデプロイの間、2つのサービスの v1 と v2 が注文メッセージをやり取りします。番号付きフィールドのおかげで新旧のコードが互いを読めます。誰かが番号を再利用するまでは。",
    "nodes": {
      "schema": {
        "label": "order.proto",
        "sub": "id = 1 · qty = 2",
        "tag": "スキーマ"
      },
      "cart": {
        "label": "カートサービス",
        "sub": "v1"
      },
      "ship": {
        "label": "配送",
        "sub": "v1"
      },
      "cartOld": {
        "label": "カートサービス",
        "sub": "v1、旧インスタンス"
      },
      "shipNew": {
        "label": "配送",
        "sub": "v2、デプロイ直後"
      },
      "thrift": {
        "label": "Thrift: 1: string id",
        "sub": "エンコードと転送を別々に選ぶ"
      }
    },
    "edges": {
      "c-s": "Order メッセージ",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "線上を運ぶのは名前ではなく番号",
        "text": [
          "カートが配送に注文を送ります。そのスキーマは <b>IDL</b>（インターフェース定義言語）で書かれ、各フィールドに番号を与えます: id = 1、qty = 2。",
          "線上を各値と一緒に運ばれるのは、名前ではなくこの番号です。この小さな点が、スキーマを安全に変えられる理由です。"
        ],
        "flows": [
          "1:\"881\" 2:3"
        ],
        "callout": "フィールド 1 = id \"881\"、フィールド 2 = qty 3"
      },
      {
        "title": "新しい書き手、古い読み手: 知らないものは飛ばす",
        "text": [
          "ローリングデプロイはまずカートに届きます。v2 は <code>gift_note = 3</code> を追加して送ります。",
          "配送はまだ v1 で、フィールド3を知りません。各フィールドは型と長さを持っているので、v1 は単に飛ばします。エラーではなく<b>未知のフィールド</b>です。"
        ],
        "subs": {
          "schema": "id = 1 · qty = 2 · gift_note = 3",
          "cart": "v2"
        },
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "動く"
          }
        ],
        "flows": [
          "1 · 2 · 3:\"Happy b-day\""
        ],
        "callout": "フィールド 3? 不明: 13バイト飛ばす"
      },
      {
        "title": "古い書き手、新しい読み手: デフォルトを使う",
        "text": [
          "その間、まだ更新されていないカートのインスタンスが、新しい配送 v2 に v1 の注文を送ります。",
          "フィールド3がないので、v2 は<b>デフォルト</b>、空のギフトメッセージを読みます。両方向で動くので、デプロイの間ずっと2つのバージョンを並べて動かせます。"
        ],
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "動く"
          },
          {
            "label": "v1 → v2",
            "value": "動く"
          }
        ],
        "flows": [
          "1 · 2"
        ],
        "callout": "gift_note なし → \"\""
      },
      {
        "title": "番号は決して再利用しない",
        "text": [
          "後で誰かが qty を削除し、その番号2を新しいテキストフィールド coupon に与えます。古い配送はまだフィールド2を qty だと思っています。",
          "今、数値の場所に \"SAVE10\" が届きます。解析が失敗するか、データが黙って間違います。対策は <code>reserved 2;</code> と新しい番号、<b>coupon = 4</b> です。"
        ],
        "subs": {
          "schema": "id = 1 · coupon = 2（再利用！）"
        },
        "metrics": [
          {
            "label": "番号の再利用",
            "value": "壊れる"
          }
        ],
        "flows": [
          "2:\"SAVE10\""
        ],
        "callout": "フィールド 2 は qty のはず: 型が違う"
      },
      {
        "title": "Thrift: 同じルール、もっと多くのつまみ",
        "text": [
          "Apache Thrift も同じ考え方です: <code>1: string id</code>、<code>2: i32 qty</code>。フィールドは自由に追加し、番号の振り直しや再利用はしません。",
          "違いは、Thrift では<b>エンコーディング</b>（binary、compact、JSON）と転送を別々に選べること。Protobuf のバイナリ形式は1つで、普通は gRPC が運びます。"
        ],
        "takeaway": "番号付きフィールドで新旧のコードが話せる。フィールドは追加し、再利用や振り直しはしない。",
        "subs": {
          "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4"
        },
        "labels": {
          "c-s": "Thrift compact"
        },
        "flows": [
          "compact"
        ]
      }
    ],
    "quiz": [
      {
        "q": "フィールド5「discount」が不要になりました。スキーマの安全な変更はどれですか？",
        "options": [
          "削除して、番号5を次の新しいフィールドに与える",
          "削除して、5を reserved にする",
          "後ろのフィールドの番号を詰める",
          "名前を変えて、番号5を新しい意味で使い続ける"
        ],
        "why": "まだ稼働中の古いコードがフィールド5を送ったり期待したりするかもしれません。reserved にすれば、誰もその番号に新しい意味を与えられなくなります。"
      },
      {
        "q": "v1 のサービスが、v2 で追加されたフィールド9を含むメッセージを受け取ります。どうなりますか？",
        "options": [
          "解析がエラーで失敗する",
          "v1 はフィールド9を飛ばし、残りを読む",
          "v1 はフィールド9を最後の既知フィールドとして読む",
          "送信者に v1 形式での再送を頼む"
        ],
        "why": "各フィールドは番号とワイヤ型を持つので、読み手は未知のフィールドの長さがわかり、飛ばせます。"
      }
    ]
  }
});
