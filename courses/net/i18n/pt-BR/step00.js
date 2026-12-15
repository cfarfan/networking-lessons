// Português (Brasil): lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "O que acontece quando você abre uma URL",
    "summary": "Ana abre shop.example no Wi-Fi de um café: uma consulta DNS, um handshake TCP, um handshake TLS e uma requisição HTTP, cada um uma rodada de pacotes pelos mesmos poucos saltos.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "Wi-Fi do café"
      },
      "router": {
        "label": "Router do café",
        "sub": "Wi-Fi para cabo"
      },
      "isp": {
        "label": "ISP",
        "sub": "provedor"
      },
      "dns": {
        "label": "Resolver DNS",
        "sub": "nomes → endereços"
      },
      "shop": {
        "label": "shop.example",
        "sub": "servidor web"
      }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "cabo",
      "i-s": "internet",
      "i-d": "consulta"
    },
    "steps": [
      {
        "title": "Um clique, muitos pacotes",
        "text": [
          "Ana está num café e digita <code>shop.example</code>. A página chega uma fração de segundo depois.",
          "Por baixo dos panos, o notebook dela envia pequenos pedaços de dados chamados <b>pacotes</b>. Cada um salta do notebook para o router do café, para o ISP, atravessa a internet e chega à loja."
        ],
        "metrics": [
          {
            "label": "Saltos até a loja",
            "value": "3 links"
          }
        ],
        "flows": [
          "pacote",
          "pacote",
          "pacote"
        ]
      },
      {
        "title": "Primeiro: qual é o endereço de shop.example?",
        "text": [
          "Pacotes levam números, não nomes. Então o notebook primeiro pergunta a um <b>resolver DNS</b>: \"Qual é o endereço de shop.example?\"",
          "O resolver tem a resposta em cache e responde <code>203.0.113.10</code>. Uma pergunta pequena, uma resposta pequena: cerca de 20 ms."
        ],
        "subs": {
          "ana": "tem o endereço"
        },
        "metrics": [
          {
            "label": "DNS",
            "value": "20 ms"
          },
          {
            "label": "Total até agora",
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
        "title": "Depois: abrir uma conexão (TCP)",
        "text": [
          "Agora o notebook sabe para onde ir. Ele abre uma <b>conexão TCP</b> com um handshake: SYN vai, SYN-ACK volta, e então um ACK que sai logo antes da próxima mensagem.",
          "Isso custa uma ida e volta, ou RTT: 40 ms do café até a loja e de volta."
        ],
        "metrics": [
          {
            "label": "Handshake TCP",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Total até agora",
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
        "title": "Depois: combinar a criptografia (TLS)",
        "text": [
          "A loja usa HTTPS, então os dois lados fazem um <b>handshake TLS</b>: conferem o certificado da loja e combinam as chaves.",
          "Com TLS 1.3, é mais uma ida e volta: outros 40 ms antes de qualquer dado da página se mover."
        ],
        "subs": {
          "shop": "TLS pronto"
        },
        "metrics": [
          {
            "label": "TLS 1.3",
            "value": "1 RTT · 40 ms"
          },
          {
            "label": "Total até agora",
            "value": "100 ms"
          }
        ],
        "flows": [
          "ClientHello",
          null,
          null,
          "ServerHello + cert",
          null,
          null
        ]
      },
      {
        "title": "Enfim: pedir a página (HTTP)",
        "text": [
          "Só agora o navegador envia a <b>requisição HTTP</b>: <code>GET /</code>. A loja monta a página e a devolve num fluxo de pacotes.",
          "Tempo do servidor mais a transferência: cerca de 120 ms."
        ],
        "subs": {
          "ana": "página carregada"
        },
        "metrics": [
          {
            "label": "HTTP",
            "value": "120 ms"
          },
          {
            "label": "Total",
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
        "title": "Quatro rodadas, uma corrente",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Quase metade da espera, 100 de 220 ms, são <b>idas e voltas</b> antes de a página sequer começar.",
          "Este curso abre cada peça: os links, os routers, os endereços e os protocolos por cima."
        ],
        "takeaway": "Abrir uma URL = consulta DNS → handshake TCP → handshake TLS → requisição HTTP, tudo como pacotes pelos mesmos saltos.",
        "metrics": [
          {
            "label": "Setup (DNS+TCP+TLS)",
            "value": "100 ms"
          },
          {
            "label": "Total",
            "value": "220 ms"
          }
        ],
        "flows": [
          "pacotes",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "A ida e volta de Ana até uma loja distante é de 150 ms em vez de 40 ms. Qual parte do carregamento da página cresce mais?",
        "options": [
          "Só a consulta DNS",
          "Tudo o que precisa de uma ida e volta: TCP, TLS e HTTP",
          "Nada: idas e voltas não dependem da distância",
          "Só o tempo que o servidor gasta montando a página"
        ],
        "why": "Cada handshake e a própria requisição custam pelo menos uma ida e volta, então um RTT maior é pago de novo a cada rodada."
      },
      {
        "q": "Por que o notebook fala com um resolver DNS antes de contatar shop.example?",
        "options": [
          "Para conferir o certificado da loja",
          "Para achar o endereço IP da loja, porque pacotes são endereçados por número",
          "Para abrir a conexão TCP mais rápido"
        ],
        "why": "Routers encaminham pacotes pelo endereço IP. O DNS primeiro transforma o nome nesse endereço."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Camadas: cada camada adiciona seu próprio header",
    "summary": "A requisição HTTP de Ana ganha um header TCP, um header IP e um frame em volta; cada router troca só o frame de fora.",
    "nodes": {
      "app": {
        "label": "Aplicação",
        "sub": "navegador · HTTP"
      },
      "tcp": {
        "label": "Transporte",
        "sub": "TCP · portas"
      },
      "ip": {
        "label": "Rede",
        "sub": "IP · endereços"
      },
      "link": {
        "label": "Enlace",
        "sub": "Wi-Fi / Ethernet"
      },
      "hana": {
        "label": "Ana",
        "sub": "notebook"
      },
      "r1": {
        "label": "Router A",
        "sub": "Wi-Fi → fibra"
      },
      "r2": {
        "label": "Router B",
        "sub": "próximo salto"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      },
      "eth": {
        "label": "Hdr frame",
        "sub": "14 B",
        "tag": "enlace"
      },
      "iph": {
        "label": "Hdr IP",
        "sub": "20 B",
        "tag": "rede"
      },
      "tcph": {
        "label": "Hdr TCP",
        "sub": "20 B",
        "tag": "transporte"
      },
      "data": {
        "label": "GET /",
        "sub": "HTTP · 400 B",
        "tag": "dados"
      },
      "fcs": {
        "label": "FCS",
        "sub": "4 B",
        "tag": "enlace"
      }
    },
    "edges": {
      "app-data": "escreve",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "fibra",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "O navegador escreve uma requisição",
        "text": [
          "O navegador de Ana quer a página inicial da loja. Ele escreve uma requisição HTTP de 400 bytes: <code>GET /</code> mais alguns headers.",
          "O navegador só se importa com esse texto. Levá-lo até lá é trabalho das <b>camadas</b> abaixo dele."
        ],
        "metrics": [
          {
            "label": "Tamanho",
            "value": "400 B"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "O TCP adiciona portas",
        "text": [
          "A camada de transporte põe um <b>header TCP</b> de 20 bytes na frente: porta de origem 51000, porta de destino 443, mais números de sequência para que dados perdidos possam ser reenviados.",
          "Ela não lê o texto HTTP. Só o embrulha."
        ],
        "metrics": [
          {
            "label": "Tamanho",
            "value": "420 B"
          }
        ],
        "flows": [
          "dados",
          "+20 B"
        ],
        "callout": "porta 51000 → 443"
      },
      {
        "title": "O IP adiciona endereços",
        "text": [
          "A camada de rede adiciona um <b>header IP</b> de 20 bytes: quem enviou, para onde vai (203.0.113.10) e um contador de saltos (TTL).",
          "Header + conteúdo agora é um pacote IP. Os routers leem esse header para escolher o próximo salto."
        ],
        "metrics": [
          {
            "label": "Tamanho",
            "value": "440 B"
          }
        ],
        "flows": [
          "segmento",
          "+20 B"
        ],
        "callout": "para 203.0.113.10 · TTL 64"
      },
      {
        "title": "O enlace o embrulha num frame",
        "text": [
          "Por último, a camada de enlace põe o pacote num <b>frame</b>: um header com o endereço de hardware do próximo dispositivo na frente e um checksum de 4 bytes (FCS) no fim.",
          "Aqui com os tamanhos do Ethernet: 14 + 4 bytes. É isso que de fato vai pelo ar ou pelo fio."
        ],
        "takeaway": "Cada camada embrulha o que recebeu de cima e nunca olha dentro.",
        "metrics": [
          {
            "label": "No fio",
            "value": "458 B"
          },
          {
            "label": "Headers",
            "value": "58 B"
          }
        ],
        "flows": [
          "pacote",
          "+18 B"
        ]
      },
      {
        "title": "Cada router troca só o frame",
        "text": [
          "Um frame só vive por um link. O router A tira o frame Wi-Fi, lê o header IP e põe o mesmo pacote num frame novo para a fibra.",
          "Os headers IP e TCP vão até o fim; só o TTL cai um a cada router. Isso é <b>encapsulamento</b>."
        ],
        "subs": {
          "eth": "novo a cada link",
          "iph": "TTL 64 → 63"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "trocado"
          },
          {
            "label": "Pacote IP",
            "value": "mantido"
          }
        ],
        "flows": [
          "frame Wi-Fi",
          "frame novo"
        ]
      },
      {
        "title": "O limite de 1.500 bytes",
        "text": [
          "O Ethernet leva no máximo 1.500 bytes de pacote por frame: o <b>MTU</b>. Os headers IP e TCP ocupam 40 deles.",
          "Então um pacote cheio leva no máximo 1.460 bytes de dados da página. Uma foto de 1 MB precisa de uns 700 pacotes."
        ],
        "takeaway": "Dados dentro do TCP dentro do IP dentro de um frame; routers reescrevem o frame, o pacote viaja de ponta a ponta.",
        "subs": {
          "data": "até 1.460 B"
        },
        "metrics": [
          {
            "label": "MTU",
            "value": "1.500 B"
          },
          {
            "label": "Máx. dados",
            "value": "1.460 B"
          },
          {
            "label": "Custo dos headers",
            "value": "2,7%"
          }
        ],
        "flows": [
          "pacote cheio",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um pacote cruza 6 routers entre Ana e a loja. Quantas vezes o endereço IP de destino é reescrito?",
        "options": [
          "6 vezes, uma por router",
          "Nunca; só o frame (header de enlace) é trocado a cada salto",
          "Duas: no primeiro e no último router",
          "Só quando o link muda de Wi-Fi para fibra"
        ],
        "why": "Routers removem e refazem o frame da camada de enlace, mas o destino IP é o mesmo de ponta a ponta (só o TTL muda). O NAT é a exceção, vista mais adiante."
      },
      {
        "q": "Com um MTU de 1.500 bytes, quantos dados TCP cabem num pacote com headers IP e TCP de 20 bytes?",
        "options": [
          "1.500 bytes",
          "1.480 bytes",
          "1.460 bytes",
          "1.442 bytes"
        ],
        "why": "O MTU conta o pacote IP: 1.500 − 20 (IP) − 20 (TCP) = 1.460 bytes. O header Ethernet e o FCS ficam fora do MTU."
      }
    ]
  }
});
