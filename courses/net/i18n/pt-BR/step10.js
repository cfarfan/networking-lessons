// Português (Brasil): lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: requisição e resposta",
    "summary": "O navegador da Ana pede /products a shop.example: sai uma linha de requisição com headers, volta um status code, headers e um body, e uma resposta lenta segura a próxima.",
    "nodes": {
      "br": {
        "label": "Navegador da Ana",
        "sub": "shop.example"
      },
      "srv": {
        "label": "shop.example",
        "sub": "servidor web · :443"
      },
      "codes": {
        "label": "Status codes",
        "sub": "2xx ok · 3xx olhe em outro lugar · 4xx erro do cliente · 5xx erro do servidor"
      }
    },
    "edges": {
      "req": "requisição",
      "res": "resposta"
    },
    "steps": [
      {
        "title": "A requisição: uma linha de texto e headers",
        "text": [
          "O HTTP/1.1 é texto puro. O navegador envia uma <b>linha de requisição</b> (método, caminho, versão), depois headers como Host, e então uma linha vazia.",
          "Um GET não tem body; um POST levaria um depois da linha vazia."
        ],
        "metrics": [
          {
            "label": "Método",
            "value": "GET"
          }
        ],
        "flows": [
          "GET /products"
        ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "A resposta: status, headers, body",
        "text": [
          "O servidor responde com uma linha de status, headers, uma linha vazia e o <b>body</b>: aqui 18.240 bytes de HTML.",
          "Content-Type diz o que é o body; Content-Length diz onde ele termina."
        ],
        "metrics": [
          {
            "label": "Status",
            "value": "200 OK"
          },
          {
            "label": "Body",
            "value": "18.240 B"
          }
        ],
        "flows": [
          "200 OK"
        ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Os status codes contam a história",
        "text": [
          "O <b>status code</b> de três dígitos é a primeira coisa que um cliente lê. 301 Moved Permanently vem com um header Location para seguir; 404 Not Found significa que o caminho não existe; 503 Service Unavailable significa tente mais tarde."
        ],
        "metrics": [
          {
            "label": "301",
            "value": "mudou"
          },
          {
            "label": "404",
            "value": "não encontrado"
          },
          {
            "label": "503",
            "value": "indisponível"
          }
        ],
        "flows": [
          "301",
          "404",
          "503"
        ]
      },
      {
        "title": "Keep-alive: reuse a conexão",
        "text": [
          "Abrir uma conexão TCP custa uma ida e volta, então o HTTP/1.1 a mantém aberta por padrão: uma <b>conexão persistente</b>.",
          "A próxima requisição, GET /logo.png, sai pela mesma conexão, sem handshake novo."
        ],
        "subs": {
          "br": "1 conexão, reusada"
        },
        "metrics": [
          {
            "label": "Handshakes poupados",
            "value": "1 RTT cada"
          }
        ],
        "flows": [
          "GET /logo.png",
          "200 OK"
        ]
      },
      {
        "title": "Uma resposta lenta trava a fila",
        "text": [
          "Mesmo que o navegador envie as duas requisições em sequência (<em>pipelining</em>), o HTTP/1.1 precisa responder em ordem. /products leva 800 ms para ficar pronta, então o logo espera atrás dela, mesmo já estando pronto.",
          "Isso é <b>head-of-line blocking</b>."
        ],
        "subs": {
          "srv": "montando /products…"
        },
        "metrics": [
          {
            "label": "Atraso do logo",
            "value": "+800 ms"
          }
        ],
        "flows": [
          "/products",
          "/logo.png",
          "products (800 ms)",
          "logo espera"
        ],
        "callout": "logo pronto, mas preso atrás de /products"
      },
      {
        "title": "O contorno: seis conexões",
        "text": [
          "Os navegadores contornam isso abrindo até umas <b>seis conexões</b> por host e espalhando as requisições entre elas.",
          "Ajuda, mas cada conexão precisa do seu próprio handshake e da sua própria janela de congestionamento."
        ],
        "takeaway": "HTTP/1.1: uma requisição por vez por conexão, então os navegadores abrem várias.",
        "subs": {
          "br": "até 6 conexões",
          "srv": "servidor web · :443"
        },
        "labels": {
          "req": "6 conexões"
        },
        "flows": [
          "conn 1",
          "conn 2",
          "conn 3",
          "respostas"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um cliente pede /old-page e recebe \"301 Moved Permanently\" com \"Location: /new-page\". O que ele deve fazer?",
        "options": [
          "Mostrar uma página de erro",
          "Pedir /new-page no lugar",
          "Tentar /old-page de novo mais tarde",
          "Fechar a conexão"
        ],
        "why": "Códigos 3xx significam \"olhe em outro lugar\"; o header Location diz onde. Os navegadores o seguem automaticamente."
      },
      {
        "q": "Duas requisições saem pela mesma conexão HTTP/1.1. A primeira precisa de 2 s no servidor, a segunda de 10 ms. Quando a segunda resposta pode chegar?",
        "options": [
          "Depois de uns 10 ms",
          "Só depois de a primeira resposta ter sido enviada",
          "Nunca; o HTTP/1.1 permite uma requisição por conexão"
        ],
        "why": "Numa conexão HTTP/1.1 as respostas voltam na ordem das requisições, então a rápida espera atrás da lenta."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Contando idas e voltas no carregamento de uma página",
    "summary": "Um carregamento frio de shop.example com RTT de 100 ms gasta 400 ms em DNS, TCP, TLS e a requisição do HTML antes de chegar qualquer conteúdo; um edge de CDN próximo reduz as idas de TCP, TLS e HTML de 300 ms para 30 ms.",
    "nodes": {
      "ana": {
        "label": "Navegador da Ana",
        "sub": "frio: sem cache"
      },
      "dns": {
        "label": "Resolver DNS",
        "sub": "shop.example?",
        "tag": "DNS"
      },
      "orig": {
        "label": "Servidor de origem",
        "sub": "RTT 100 ms",
        "tag": "servidor"
      },
      "cdn": {
        "label": "Edge da CDN",
        "sub": "RTT 10 ms",
        "tag": "CDN"
      }
    },
    "edges": {
      "a-d": "consulta",
      "a-o": "para a origem",
      "o-a": "volta",
      "a-c": "tudo"
    },
    "steps": [
      {
        "title": "Um carregamento frio",
        "text": [
          "A Ana abre shop.example pela primeira vez hoje. Nada está em cache: nem endereço, nem conexão, nem chaves.",
          "Para deixar a conta visível, conte cada <b>ida e volta</b> como 100 ms (exemplo: o servidor está longe)."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Decorrido",
            "value": "0 ms"
          }
        ]
      },
      {
        "title": "Ida e volta 1: DNS",
        "text": [
          "Primeiro o nome: uma <b>consulta DNS</b> para descobrir que shop.example está em 203.0.113.10.",
          "Nem um byte da página se moveu ainda."
        ],
        "subs": {
          "dns": "→ 203.0.113.10"
        },
        "metrics": [
          {
            "label": "Idas e voltas",
            "value": "1"
          },
          {
            "label": "Decorrido",
            "value": "100 ms"
          }
        ],
        "flows": [
          "A?",
          "203.0.113.10"
        ]
      },
      {
        "title": "Ida e volta 2: handshake TCP",
        "text": [
          "Depois, um <b>handshake TCP</b>: SYN vai, SYN-ACK volta. O ACK da Ana pode ir junto com a próxima mensagem, então custa uma ida e volta."
        ],
        "labels": {
          "a-o": "SYN",
          "o-a": "SYN-ACK"
        },
        "metrics": [
          {
            "label": "Idas e voltas",
            "value": "2"
          },
          {
            "label": "Decorrido",
            "value": "200 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN-ACK"
        ]
      },
      {
        "title": "Ida e volta 3: TLS 1.3",
        "text": [
          "O HTTPS precisa de chaves. Um handshake <b>TLS 1.3</b> leva uma ida e volta: ClientHello vai, ServerHello e certificado voltam. (O TLS 1.2 precisava de duas.)"
        ],
        "subs": {
          "ana": "TLS pronto"
        },
        "labels": {
          "a-o": "ClientHello",
          "o-a": "ServerHello"
        },
        "metrics": [
          {
            "label": "Idas e voltas",
            "value": "3"
          },
          {
            "label": "Decorrido",
            "value": "300 ms"
          }
        ],
        "flows": [
          "ClientHello",
          "ServerHello + cert"
        ]
      },
      {
        "title": "Ida e volta 4: o HTML, e mais por vir",
        "text": [
          "Só agora sai o GET /. O primeiro byte de HTML chega em 400 ms: o <b>time to first byte</b>.",
          "O HTML então cita CSS, scripts e imagens, que custam pelo menos mais uma ida e volta, então o conteúdo aparece depois de 500 ms ou mais."
        ],
        "labels": {
          "a-o": "GET",
          "o-a": "HTML"
        },
        "metrics": [
          {
            "label": "1º byte de HTML",
            "value": "400 ms"
          },
          {
            "label": "Página com estilo",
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
        "title": "Viagens mais curtas: um edge de CDN",
        "text": [
          "Uma <b>CDN</b> roda servidores perto dos usuários. As idas de TCP, TLS e HTML da Ana agora vão a um edge a 10 ms: 30 ms em vez de 300, e CSS e imagens em cache vêm do mesmo lugar.",
          "Idas e voltas em menor número e mais curtas vencem um cano mais largo."
        ],
        "takeaway": "Conte as idas e voltas primeiro: DNS, TCP, TLS, HTML. Cada uma custa um RTT inteiro.",
        "metrics": [
          {
            "label": "Origem",
            "value": "400 ms"
          },
          {
            "label": "Edge da CDN",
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
        "q": "Um carregamento HTTPS frio (TLS 1.3) num caminho com RTT de 60 ms, com o DNS também levando 60 ms. Quando chega o primeiro byte de HTML, sem contar o tempo do servidor?",
        "options": [
          "60 ms",
          "180 ms",
          "240 ms",
          "360 ms"
        ],
        "why": "Quatro idas e voltas: DNS, TCP, TLS 1.3 e a requisição do HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "Qual mudança mais reduz um carregamento frio para usuários longe da origem?",
        "options": [
          "Dobrar a banda do servidor",
          "Servir de um edge de CDN perto dos usuários",
          "Comprimir o HTML em 10%"
        ],
        "why": "Os handshakes e as requisições custam idas e voltas. Um edge próximo deixa cada uma curta; a banda quase não importa para uma página pequena."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: muitas requisições numa conexão",
    "summary": "Uma página de produto precisa de 40 imagens pequenas: o HTTP/2 envia as 40 requisições de uma vez como streams numa conexão TCP, comprime headers repetidos, mas trava todos os streams quando um pacote TCP se perde.",
    "nodes": {
      "br": {
        "label": "Navegador da Ana",
        "sub": "precisa de 40 imagens"
      },
      "srv": {
        "label": "shop.example",
        "sub": "servidor HTTP/2"
      },
      "hp": {
        "label": "Tabela HPACK",
        "sub": "user-agent, cookie, accept… (guardados uma vez)"
      }
    },
    "edges": {
      "req": "6 conexões",
      "res": "imagens"
    },
    "steps": [
      {
        "title": "HTTP/1.1: 40 imagens, 7 rodadas",
        "text": [
          "Uma página de produto lista 40 imagens pequenas. No HTTP/1.1 o navegador pode ter 6 requisições em trânsito, uma por conexão, então precisa de 7 rodadas.",
          "Com RTT de 100 ms, são uns 700 ms de quase só <b>espera</b> (exemplo: imagens minúsculas, sem tempo de servidor)."
        ],
        "metrics": [
          {
            "label": "Rodadas",
            "value": "7"
          },
          {
            "label": "Tempo",
            "value": "~700 ms"
          }
        ],
        "flows": [
          "6 requisições",
          "6 imagens"
        ]
      },
      {
        "title": "Uma conexão, muitos streams",
        "text": [
          "O HTTP/2 usa uma conexão TCP e dá a cada requisição seu próprio <b>stream</b>, numerado 1, 3, 5… (números ímpares para o cliente).",
          "As 40 requisições saem de uma vez, sem esperar nenhuma resposta."
        ],
        "subs": {
          "br": "40 streams abertos"
        },
        "labels": {
          "req": "1 conexão"
        },
        "metrics": [
          {
            "label": "Conexões",
            "value": "1"
          },
          {
            "label": "Requisições em trânsito",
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
        "title": "Frames binários, intercalados",
        "text": [
          "Tudo viaja como <b>frames</b> binários: HEADERS e DATA, cada um marcado com o número do seu stream. O servidor intercala frames de muitas imagens na mesma conexão.",
          "As 40 chegam em cerca de uma ida e volta mais o tempo de transferência."
        ],
        "subs": {
          "br": "40 imagens carregadas"
        },
        "metrics": [
          {
            "label": "Tempo",
            "value": "~100 ms + transf."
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
        "title": "HPACK: envie headers repetidos uma vez",
        "text": [
          "Cada requisição repete os mesmos headers: user-agent, cookies, accept. Isso pode dar 700 bytes, 40 vezes.",
          "O <b>HPACK</b> mantém uma tabela nas duas pontas: um header já visto é enviado como um índice curto, então a maioria das requisições encolhe para algumas dezenas de bytes."
        ],
        "metrics": [
          {
            "label": "Primeira requisição",
            "value": "~700 B"
          },
          {
            "label": "As seguintes",
            "value": "~30 B"
          }
        ],
        "flows": [
          "700 B (primeira)",
          "~30 B"
        ]
      },
      {
        "title": "Um pacote perdido trava todos os streams",
        "text": [
          "O porém: por baixo do HTTP/2 ainda há um único fluxo de bytes TCP. Se um pacote da imagem 4 (stream 7) se perde, o TCP segura todos os bytes depois dele até o reenvio chegar.",
          "Frames de outras imagens que já chegaram ficam sem entregar: <b>head-of-line blocking</b> do TCP."
        ],
        "takeaway": "O HTTP/2 resolveu o head-of-line blocking no HTTP, não no TCP por baixo.",
        "subs": {
          "br": "esperando 1 reenvio"
        },
        "metrics": [
          {
            "label": "Streams travados",
            "value": "todos"
          },
          {
            "label": "Espera extra",
            "value": "≥ 1 RTT"
          }
        ],
        "flows": [
          "s7 perdido",
          "s9 retido",
          "s11 retido"
        ],
        "callout": "TCP: bytes depois do buraco esperam"
      }
    ],
    "quiz": [
      {
        "q": "Por que o HTTP/2 consegue enviar 40 requisições de uma vez numa conexão e o HTTP/1.1 não?",
        "options": [
          "O HTTP/2 usa UDP",
          "Cada requisição é um stream separado cujos frames levam um ID de stream, então as respostas podem se intercalar",
          "Servidores HTTP/2 são mais rápidos"
        ],
        "why": "Os IDs de stream deixam os dois lados misturar frames de muitas requisições numa conexão e ainda assim separá-los."
      },
      {
        "q": "Num link móvel com perdas, o HTTP/2 às vezes se sai pior que o HTTP/1.1 com 6 conexões. Por quê?",
        "options": [
          "O HPACK quebra com perdas",
          "Um pacote perdido trava todos os streams na única conexão TCP; com 6 conexões ele trava só uma",
          "O HTTP/2 desativa a retransmissão"
        ],
        "why": "O TCP entrega os bytes em ordem. Com tudo numa conexão, uma única perda trava todos os streams."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 e QUIC",
    "summary": "O celular da Ana carrega shop.example por QUIC: uma ida e volta para conectar (zero ao retomar), um pacote perdido só atrasa o próprio stream, e a conexão sobrevive à troca do Wi-Fi do café para o 4G.",
    "nodes": {
      "ph": {
        "label": "Celular da Ana",
        "sub": "HTTP/3"
      },
      "wifi": {
        "label": "Wi-Fi do café",
        "sub": "celular é 192.0.2.44",
        "tag": "rede"
      },
      "lte": {
        "label": "Rede 4G",
        "sub": "celular é 198.51.100.77",
        "tag": "rede"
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
        "title": "QUIC: transporte refeito sobre UDP",
        "text": [
          "O <b>QUIC</b> roda sobre a porta UDP 443 e faz ele mesmo o trabalho de transporte: entrega confiável, streams e controle de congestionamento, tudo criptografado. O HTTP/3 é HTTP por cima dele.",
          "Construí-lo sobre UDP permitiu lançá-lo em apps e navegadores sem mudar cada router e kernel."
        ],
        "metrics": [
          {
            "label": "Roda sobre",
            "value": "UDP 443"
          },
          {
            "label": "Criptografado",
            "value": "sempre"
          }
        ],
        "flows": [
          "QUIC",
          "QUIC"
        ]
      },
      {
        "title": "Um handshake em vez de dois",
        "text": [
          "TCP + TLS 1.3 precisa de duas idas e voltas antes de uma requisição: uma para o TCP, uma para o TLS. O QUIC leva as mensagens do TLS 1.3 dentro do seu próprio handshake, então conexão e chaves levam <b>uma ida e volta</b>."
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
        "title": "0-RTT numa visita de volta",
        "text": [
          "A Ana visitou ontem, então o celular dela guardou um ticket de retomada. Ele envia o GET já no primeiro pacote: <b>0-RTT</b>.",
          "O porém: um atacante poderia repetir esses dados iniciais, então os servidores só os aceitam para requisições seguras como GET."
        ],
        "subs": {
          "ph": "retomado · 0-RTT"
        },
        "metrics": [
          {
            "label": "Espera antes do pedido",
            "value": "0 RTT"
          }
        ],
        "flows": [
          "hello + GET",
          "hello + GET",
          "página"
        ]
      },
      {
        "title": "Uma perda só trava o próprio stream",
        "text": [
          "A página busca CSS no stream 0, um script no stream 4 e uma imagem no stream 8. Um pacote da imagem se perde.",
          "O QUIC numera e reenvia por stream, então os streams 0 e 4 são entregues na hora: cada stream é <b>independente</b>. Só a imagem espera."
        ],
        "subs": {
          "ph": "CSS ✓ JS ✓ imagem…"
        },
        "metrics": [
          {
            "label": "Streams travados",
            "value": "1 de 3"
          }
        ],
        "flows": [
          "stream 0",
          "stream 4",
          "stream 8 perdido",
          "CSS, JS ✓"
        ]
      },
      {
        "title": "Saindo do café: a conexão sobrevive",
        "text": [
          "A Ana sai andando; o celular muda para o 4G e ganha um endereço IP novo. Uma conexão TCP, presa ao endereço e porta antigos, cairia.",
          "Pacotes QUIC levam um <b>connection ID</b>, então, depois de uma checagem rápida do novo caminho, o servidor continua na mesma conexão."
        ],
        "takeaway": "QUIC: setup em 1 RTT, recuperação de perdas por stream, conexões que sobrevivem à troca de rede.",
        "subs": {
          "wifi": "fora de alcance",
          "ph": "mesma conexão"
        },
        "metrics": [
          {
            "label": "IP novo",
            "value": "198.51.100.77"
          },
          {
            "label": "Reconexão",
            "value": "nenhuma"
          }
        ],
        "flows": [
          "conn ID 7f3a",
          "conn ID 7f3a"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Num caminho com RTT de 100 ms, quanto tempo até a primeira requisição HTTP poder ser enviada numa conexão novinha?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Os dois: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "O TCP precisa de uma ida e volta e o TLS 1.3 de outra. O QUIC junta as duas numa só. O 0-RTT só vale ao retomar uma sessão anterior."
      },
      {
        "q": "Por que uma conexão QUIC sobrevive à troca do Wi-Fi para o 4G e uma conexão TCP não?",
        "options": [
          "Pacotes QUIC levam um connection ID em vez de depender da tupla IP/porta",
          "A rede 4G encaminha o IP antigo",
          "O QUIC reconecta tão rápido que ninguém percebe"
        ],
        "why": "O TCP identifica uma conexão por endereços e portas, que mudam. O QUIC acha a conexão pelo ID e valida o novo caminho."
      }
    ]
  }
});
