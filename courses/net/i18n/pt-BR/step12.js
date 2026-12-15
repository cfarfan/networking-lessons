// Português (Brasil): lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs REST, e o que a rede acrescenta",
    "summary": "Um serviço de checkout cobra um cartão pelo serviço de pagamentos; uma resposta perdida e um retry às cegas cobram o cliente duas vezes, até uma idempotency key tornar os retries seguros.",
    "nodes": {
      "style": {
        "label": "RPC: payments.Charge(881, 40)",
        "sub": "REST: POST /charges {order: 881}"
      },
      "checkout": {
        "label": "Serviço de checkout",
        "sub": "pedido 881 · $40"
      },
      "pay": {
        "label": "Serviço de pagamentos",
        "sub": "cobra cartões"
      },
      "db": {
        "label": "Tabela de cobranças",
        "sub": "vazia"
      }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "resultado",
      "p-d": "insert"
    },
    "steps": [
      {
        "title": "Uma chamada que parece local",
        "text": [
          "O checkout precisa cobrar $40 pelo pedido 881. Com <b>RPC</b> (remote procedure call) o código diz <code>payments.Charge(881, 40)</code>, como se a função morasse no mesmo programa.",
          "O REST diz o mesmo como um recurso: <code>POST /charges</code>. De um jeito ou de outro, a requisição atravessa uma rede."
        ],
        "metrics": [
          {
            "label": "Chamada local",
            "value": "~50 ns"
          },
          {
            "label": "Chamada de rede",
            "value": "~2 ms"
          }
        ],
        "flows": [
          "Charge",
          "ok"
        ]
      },
      {
        "title": "A resposta se perde",
        "text": [
          "Desta vez o serviço de pagamentos cobra o cartão e salva, mas a resposta se perde na volta. Depois do seu <b>timeout</b> de 2 s, o checkout desiste de esperar.",
          "A requisição se perdeu, o serviço está lento, ou a resposta sumiu? Do lado do checkout, os três parecem exatamente iguais."
        ],
        "subs": {
          "db": "pedido 881: $40"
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
          "ok (perdido)"
        ],
        "callout": "timeout após 2 s: cobrou ou não?"
      },
      {
        "title": "Um retry às cegas cobra duas vezes",
        "text": [
          "O checkout repete a mesma chamada. O serviço de pagamentos não tem como saber que é uma repetição, então cobra o cartão de novo.",
          "Uma função local roda uma vez; uma remota pode rodar <b>zero, uma ou duas vezes</b>. O cliente agora paga $80."
        ],
        "subs": {
          "db": "pedido 881: $40, $40"
        },
        "metrics": [
          {
            "label": "Cobrado",
            "value": "$80"
          }
        ],
        "flows": [
          "retry",
          "$40 de novo",
          "ok"
        ]
      },
      {
        "title": "Uma idempotency key torna o retry seguro",
        "text": [
          "Agora o checkout inventa uma <b>idempotency key</b> única, 7f3c, uma vez por pedido, e a envia em cada tentativa.",
          "O serviço de pagamentos salva a chave com o resultado. Quando o retry chega de novo com 7f3c, ele devolve o resultado salvo e não cobra nada."
        ],
        "subs": {
          "db": "7f3c → pedido 881: $40"
        },
        "labels": {
          "c-p": "Charge + chave"
        },
        "metrics": [
          {
            "label": "Cobrado",
            "value": "$40"
          }
        ],
        "flows": [
          "retry · chave 7f3c",
          "7f3c já visto?",
          "mesmo resultado"
        ]
      },
      {
        "title": "Retry com backoff, dentro de um orçamento",
        "text": [
          "Os retries devem esperar mais a cada vez, uns 100 ms, 200 ms e depois 400 ms com alguma aleatoriedade, e parar depois de 3 tentativas. Isso é <b>backoff</b>.",
          "Ele dá a um serviço em apuros espaço para se recuperar, em vez de martelá-lo."
        ],
        "takeaway": "Uma chamada remota pode dar timeout, falhar no meio ou rodar duas vezes: defina timeouts, faça retry com backoff e torne os retries idempotentes.",
        "metrics": [
          {
            "label": "Backoff",
            "value": "100 → 200 → 400 ms"
          },
          {
            "label": "Máx. retries",
            "value": "3"
          }
        ],
        "flows": [
          "tentativa 1",
          "tentativa 2 (+100 ms)",
          "ok"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uma chamada para \"enviar etiqueta de envio\" dá timeout. O que quem chamou sabe de fato?",
        "options": [
          "A etiqueta não foi enviada",
          "A etiqueta foi enviada",
          "Nada com certeza: pode ter rodado ou não",
          "A rede caiu"
        ],
        "why": "Um timeout só diz que nenhuma resposta chegou a tempo. A requisição pode ter se perdido, ainda estar rodando, ou ter terminado com a resposta perdida."
      },
      {
        "q": "Qual requisição é segura para repetir às cegas sem uma idempotency key?",
        "options": [
          "POST /charges (cobrar $40)",
          "GET /orders/881",
          "POST /emails (enviar um recibo)",
          "POST /transfers ($100 para o Ben)"
        ],
        "why": "Ler um pedido não muda nada, então rodar duas vezes não faz mal. Cobranças, e-mails e transferências repetem o efeito a cada execução."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Um serviço de pedidos chama o de estoque, que chama o de preços: um contrato .proto, código gerado, mensagens binárias compactas sobre HTTP/2 e um deadline de 300 ms que viaja com a chamada.",
    "nodes": {
      "proto": {
        "label": "inventory.proto",
        "sub": "service Inventory { rpc Reserve }",
        "tag": "contrato"
      },
      "order": {
        "label": "Serviço de pedidos",
        "sub": "escrito em Go"
      },
      "inv": {
        "label": "Estoque",
        "sub": "escrito em Java"
      },
      "price": {
        "label": "Preços",
        "sub": "escrito em Python"
      },
      "shapes": {
        "label": "unary · server stream",
        "sub": "client stream · bidi stream"
      },
      "browser": {
        "label": "Navegador da Ana",
        "sub": "shop.example"
      },
      "proxy": {
        "label": "Proxy gRPC-Web",
        "sub": "traduz para navegadores"
      }
    },
    "edges": {
      "pr-o": "stub do cliente",
      "pr-i": "código do servidor",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Comece pelo contrato",
        "text": [
          "Os times escrevem um único <b>arquivo .proto</b>: o serviço Inventory, seu método <code>Reserve</code> e os campos exatos da requisição e da resposta.",
          "Um compilador, o <code>protoc</code>, gera um stub de cliente em Go e um esqueleto de servidor em Java. Ninguém escreve o código de rede à mão."
        ],
        "metrics": [
          {
            "label": "Linguagens",
            "value": "Go, Java, Python"
          }
        ],
        "flows": [
          "gera",
          "gera"
        ]
      },
      {
        "title": "Uma chamada unary: binário sobre HTTP/2",
        "text": [
          "O serviço de pedidos chama <code>Reserve(sku \"A-42\", qty 2)</code>. A requisição é codificada em <b>Protobuf</b>: 8 bytes, onde o mesmo JSON teria 22.",
          "Ela viaja como um stream numa conexão HTTP/2 de vida longa, então centenas de chamadas dividem essa conexão ao mesmo tempo."
        ],
        "metrics": [
          {
            "label": "Protobuf",
            "value": "8 bytes"
          },
          {
            "label": "JSON",
            "value": "22 bytes"
          }
        ],
        "flows": [
          "Reserve",
          "resposta"
        ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 bytes)"
      },
      {
        "title": "Quatro formatos de chamada",
        "text": [
          "Nem toda chamada é uma requisição e uma resposta. O serviço de preços oferece <code>WatchPrice</code>, um <b>server stream</b>: uma requisição, depois uma mensagem nova a cada mudança de preço.",
          "O gRPC também tem client streams (muitas mensagens subindo, uma resposta) e streams bidirecionais, todos na mesma conexão HTTP/2."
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
        "title": "O deadline viaja com a chamada",
        "text": [
          "O serviço de pedidos dá à cadeia inteira um <b>deadline</b> de 300 ms. O estoque gasta 120 ms e então chama o de preços com só os 180 ms que restam.",
          "O de preços está lento hoje. Em 300 ms, cada salto recebe DEADLINE_EXCEEDED e para de trabalhar numa resposta que ninguém está esperando."
        ],
        "subs": {
          "price": "lento: 250 ms"
        },
        "labels": {
          "i-p": "GetPrice"
        },
        "metrics": [
          {
            "label": "Deadline",
            "value": "300 ms"
          },
          {
            "label": "Resta p/ preços",
            "value": "180 ms"
          }
        ],
        "flows": [
          "300 ms",
          "restam 180 ms",
          "DEADLINE_EXCEEDED",
          "DEADLINE_EXCEEDED"
        ]
      },
      {
        "title": "Navegadores precisam de um tradutor",
        "text": [
          "O código do navegador não controla frames e trailers HTTP/2 do jeito que o gRPC precisa. Então o navegador da Ana fala <b>gRPC-Web</b> com um proxy, que o transforma em gRPC de verdade.",
          "O gRPC-Web não tem client streams nem streams de mão dupla; para um canal de mão dupla no navegador, WebSockets continuam a escolha comum."
        ],
        "takeaway": "gRPC: um contrato .proto, código gerado, mensagens binárias sobre HTTP/2, deadlines que se propagam.",
        "flows": [
          "gRPC-Web",
          "gRPC",
          "resposta"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um gateway chama o serviço A com um deadline de 500 ms. O A trabalha por 350 ms e então chama o B. Quanto tempo o B pode levar antes de o deadline estourar?",
        "options": [
          "500 ms",
          "Uns 150 ms",
          "350 ms",
          "Ilimitado: o B tem seu próprio deadline"
        ],
        "why": "O deadline é um ponto no tempo compartilhado pela cadeia inteira. Só restam 150 ms quando o B é chamado."
      },
      {
        "q": "Por que uma página web usa gRPC-Web por um proxy em vez de chamar um servidor gRPC direto?",
        "options": [
          "Navegadores não conseguem enviar dados binários",
          "As APIs do navegador não dão o controle de baixo nível do HTTP/2 (frames, trailers) de que o gRPC precisa",
          "O gRPC só funciona sobre UDP",
          "Protobuf não pode ser lido em JavaScript"
        ],
        "why": "fetch e XHR escondem o framing e os trailers do HTTP/2. O proxy faz a ponte entre um formato amigável ao navegador e o gRPC nativo."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schemas que evoluem: Protobuf vs Thrift",
    "summary": "Durante um rolling deploy, a v1 e a v2 de dois serviços trocam mensagens de pedido; campos numerados deixam o código velho e o novo lerem um ao outro, até alguém reusar um número.",
    "nodes": {
      "schema": {
        "label": "order.proto",
        "sub": "id = 1 · qty = 2",
        "tag": "schema"
      },
      "cart": {
        "label": "Serviço de carrinho",
        "sub": "v1"
      },
      "ship": {
        "label": "Envio",
        "sub": "v1"
      },
      "cartOld": {
        "label": "Serviço de carrinho",
        "sub": "v1, instância antiga"
      },
      "shipNew": {
        "label": "Envio",
        "sub": "v2, recém-publicado"
      },
      "thrift": {
        "label": "Thrift: 1: string id",
        "sub": "escolha encoding e transporte à parte"
      }
    },
    "edges": {
      "c-s": "mensagem Order",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "O fio leva números, não nomes",
        "text": [
          "O carrinho envia um pedido ao serviço de envio. O schema, escrito numa <b>IDL</b> (interface definition language), dá a cada campo um número: id = 1, qty = 2.",
          "São esses números, não os nomes, que vão no fio com cada valor. Esse pequeno detalhe é o que deixa um schema mudar com segurança."
        ],
        "flows": [
          "1:\"881\" 2:3"
        ],
        "callout": "campo 1 = id \"881\", campo 2 = qty 3"
      },
      {
        "title": "Escritor novo, leitor velho: pule o que não conhece",
        "text": [
          "O rolling deploy chega primeiro ao carrinho. A v2 adiciona <code>gift_note = 3</code> e o envia.",
          "O serviço de envio ainda é v1 e nunca ouviu falar do campo 3. Cada campo leva seu tipo e tamanho, então a v1 simplesmente o pula: um <b>campo desconhecido</b>, não um erro."
        ],
        "subs": {
          "schema": "id = 1 · qty = 2 · gift_note = 3",
          "cart": "v2"
        },
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "funciona"
          }
        ],
        "flows": [
          "1 · 2 · 3:\"Feliz aniv.\""
        ],
        "callout": "campo 3? desconhecido: pule os 13 bytes"
      },
      {
        "title": "Escritor velho, leitor novo: use o padrão",
        "text": [
          "Enquanto isso, uma instância do carrinho ainda não atualizada envia um pedido v1 ao novo serviço de envio v2.",
          "O campo 3 está faltando, então a v2 lê o <b>valor padrão</b>, uma nota de presente vazia. Os dois sentidos funcionam, então as duas versões podem rodar lado a lado durante todo o deploy."
        ],
        "metrics": [
          {
            "label": "v2 → v1",
            "value": "funciona"
          },
          {
            "label": "v1 → v2",
            "value": "funciona"
          }
        ],
        "flows": [
          "1 · 2"
        ],
        "callout": "gift_note ausente → \"\""
      },
      {
        "title": "Nunca reuse um número",
        "text": [
          "Mais tarde alguém apaga qty e dá o número 2 dele a um novo campo de texto, coupon. O serviço de envio antigo ainda acha que o campo 2 é qty.",
          "Agora \"SAVE10\" chega onde deveria haver um número: a leitura falha ou os dados ficam errados em silêncio. A solução é <code>reserved 2;</code> e um número novo, <b>coupon = 4</b>."
        ],
        "subs": {
          "schema": "id = 1 · coupon = 2 (reusado!)"
        },
        "metrics": [
          {
            "label": "Número reusado",
            "value": "quebrado"
          }
        ],
        "flows": [
          "2:\"SAVE10\""
        ],
        "callout": "campo 2 deveria ser qty: tipo errado"
      },
      {
        "title": "Thrift: mesmas regras, mais botões",
        "text": [
          "O Apache Thrift usa a mesma ideia: <code>1: string id</code>, <code>2: i32 qty</code>. Adicione campos à vontade, nunca renumere nem reuse.",
          "A diferença: o Thrift deixa você escolher o <b>encoding</b> (binary, compact, JSON) e o transporte separadamente. O Protobuf tem um único formato binário, em geral levado pelo gRPC."
        ],
        "takeaway": "Campos numerados deixam o código velho e o novo conversarem: adicione campos, nunca os reuse nem renumere.",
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
        "q": "O campo 5 \"discount\" não é mais necessário. Qual é a mudança segura no schema?",
        "options": [
          "Apagá-lo e dar o número 5 ao próximo campo novo",
          "Apagá-lo e marcar o 5 como reserved",
          "Renumerar os campos seguintes para fechar o buraco",
          "Renomeá-lo e continuar usando o número 5 com um novo significado"
        ],
        "why": "Código antigo ainda em serviço pode enviar ou esperar o campo 5. Reservá-lo impede que alguém dê ao número um novo significado."
      },
      {
        "q": "Um serviço v1 recebe uma mensagem com o campo 9, adicionado na v2. O que acontece?",
        "options": [
          "A leitura falha com um erro",
          "A v1 pula o campo 9 e lê o resto",
          "A v1 lê o campo 9 como seu último campo conhecido",
          "O remetente é chamado a reenviar no formato v1"
        ],
        "why": "Cada campo leva seu número e wire type, então o leitor sabe o tamanho de um campo desconhecido e o pula."
      }
    ]
  }
});
