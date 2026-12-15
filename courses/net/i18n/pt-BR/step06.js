// Português (Brasil): lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Portas e sockets",
    "summary": "O notebook da Ana roda um navegador, um jogo e um app de e-mail ao mesmo tempo: o endereço IP leva os pacotes ao notebook, o número da porta leva cada um ao programa certo.",
    "nodes": {
      "web": {
        "label": "Navegador",
        "sub": "shop.example"
      },
      "game": {
        "label": "Jogo",
        "sub": "partida ao vivo"
      },
      "mail": {
        "label": "App de e-mail",
        "sub": "confere a caixa"
      },
      "os": {
        "label": "Pilha de rede do SO",
        "sub": "um endereço IP",
        "tag": "kernel"
      },
      "shop": {
        "label": "Servidor web",
        "sub": "203.0.113.10",
        "tag": "servidor"
      },
      "gsrv": {
        "label": "Servidor do jogo",
        "sub": "198.51.100.7",
        "tag": "servidor"
      },
      "msrv": {
        "label": "Servidor de e-mail",
        "sub": "203.0.113.25",
        "tag": "servidor"
      }
    },
    "edges": {
      "o-s": "TCP",
      "o-g": "UDP",
      "o-m": "TCP"
    },
    "groups": {
      "lap": "Notebook da Ana · 192.0.2.10"
    },
    "steps": [
      {
        "title": "Três programas, um endereço",
        "text": [
          "O notebook da Ana tem um endereço IP, 192.0.2.10. Agora mesmo um navegador, um jogo e um app de e-mail falam com a internet ao mesmo tempo.",
          "O IP leva cada pacote até o notebook. Mas qual <b>programa</b> deve receber cada um?"
        ],
        "metrics": [
          {
            "label": "Endereços IP",
            "value": "1"
          },
          {
            "label": "Programas online",
            "value": "3"
          }
        ],
        "flows": [
          "pacote",
          "pacote",
          "pacote"
        ]
      },
      {
        "title": "Servidores esperam em portas conhecidas",
        "text": [
          "Uma <b>porta</b> é um número de 16 bits (0–65535) que nomeia um programa numa máquina. Servidores escutam em números combinados.",
          "O HTTPS usa a 443 e o e-mail IMAP seguro usa a 993. O servidor deste jogo simplesmente escolheu a 27015."
        ],
        "subs": {
          "shop": "203.0.113.10 :443",
          "gsrv": "198.51.100.7 :27015",
          "msrv": "203.0.113.25 :993"
        },
        "labels": {
          "o-s": "TCP :443",
          "o-g": "UDP :27015",
          "o-m": "TCP :993"
        },
        "metrics": [
          {
            "label": "Tamanho da porta",
            "value": "16 bits"
          },
          {
            "label": "HTTPS",
            "value": ":443"
          }
        ]
      },
      {
        "title": "Cada app ganha uma porta temporária",
        "text": [
          "Quando um app abre uma conexão, o SO lhe dá uma <b>porta efêmera</b> livre de uma faixa alta (49152–65535 pela regra da IANA).",
          "O navegador fica com a 51000, o jogo com a 51001, o app de e-mail com a 51002. Todo pacote que a Ana envia leva esse número como porta de origem."
        ],
        "subs": {
          "web": "porta 51000",
          "game": "porta 51001",
          "mail": "porta 51002"
        },
        "flows": [
          ":51000",
          ":51001",
          ":51002"
        ]
      },
      {
        "title": "A porta escolhe o programa",
        "text": [
          "Chega uma resposta do servidor de e-mail endereçada a 192.0.2.10, porta 51002. O SO lê a porta e entrega os dados só ao app de e-mail.",
          "Separar os pacotes que chegam por programa, usando a porta, se chama <b>demultiplexação</b>."
        ],
        "takeaway": "O IP acha a máquina; a porta acha o programa.",
        "flows": [
          "para :51002",
          "e-mail novo"
        ],
        "callout": "porta dst 51002 → app de e-mail"
      },
      {
        "title": "Um socket e sua 5-tupla",
        "text": [
          "A ponta de uma conversa do lado do programa é um <b>socket</b>. O SO distingue sockets por cinco valores: IP de origem, porta de origem, IP de destino, porta de destino e protocolo.",
          "Abra uma segunda aba para a mesma loja e só a porta de origem muda (51003), o que basta."
        ],
        "takeaway": "Mude qualquer um dos cinco valores e é outra conexão.",
        "subs": {
          "web": "portas 51000, 51003"
        },
        "metrics": [
          {
            "label": "Valores por conexão",
            "value": "5"
          }
        ],
        "flows": [
          "aba 1",
          "aba 2",
          ":51000",
          ":51003"
        ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "O notebook do Ben faz duas chamadas de vídeo para o mesmo servidor, ambas por UDP para a porta 3478. Como o SO dele separa as duas chamadas?",
        "options": [
          "Pela porta de destino",
          "Pela porta de origem que cada chamada recebeu",
          "Pelo endereço IP do servidor",
          "Não consegue: só uma chamada por servidor funciona"
        ],
        "why": "IP de destino, porta de destino e protocolo são iguais, então é a porta de origem que torna as duas 5-tuplas diferentes."
      },
      {
        "q": "Um pacote chega a 192.0.2.10 com porta de destino 993. O que decide qual programa o lê?",
        "options": [
          "O router antes do notebook",
          "O endereço IP",
          "O SO, que procura o socket ligado à porta 993 (e ao resto da 5-tupla)"
        ],
        "why": "Routers só usam o endereço IP. Quando o pacote está na máquina, o SO associa a porta (e os outros valores da tupla) a um socket."
      }
    ]
  },
  "udp": {
    "title": "UDP: envie e torça",
    "summary": "A chamada de voz e o jogo da Ana enviam por UDP: sem handshake, sem reenvio, sem ordem, e um pacote perdido é simplesmente pulado, porque um atrasado não serviria para nada.",
    "nodes": {
      "ana": {
        "label": "Celular da Ana",
        "sub": "chamada de voz"
      },
      "net": {
        "label": "Internet",
        "sub": "best effort"
      },
      "ben": {
        "label": "Celular do Ben",
        "sub": "toca o áudio"
      },
      "hdr": {
        "label": "Header UDP · 8 bytes",
        "sub": "porta orig · porta dest · tamanho · checksum"
      },
      "game": {
        "label": "Servidor do jogo",
        "sub": "30 updates / s",
        "tag": "servidor"
      }
    },
    "edges": {
      "a-n": "UDP",
      "n-b": "UDP",
      "g-a": "posições"
    },
    "steps": [
      {
        "title": "Sem handshake: só envie",
        "text": [
          "A Ana liga para o Ben. O celular dela transforma cada 20 ms de som num <b>datagrama</b> e o envia por UDP na hora.",
          "Não há preparação nem conexão: o primeiro pacote já leva voz."
        ],
        "metrics": [
          {
            "label": "Pacotes",
            "value": "50 / s"
          },
          {
            "label": "Tempo de setup",
            "value": "0 ms"
          }
        ],
        "flows": [
          "#1",
          "#1"
        ]
      },
      {
        "title": "Um header minúsculo",
        "text": [
          "O <b>header UDP</b> tem só 8 bytes: porta de origem, porta de destino, tamanho e checksum, 2 bytes cada.",
          "O header do TCP tem pelo menos 20 bytes. O UDP adiciona portas e um checksum ao IP, e nada mais."
        ],
        "metrics": [
          {
            "label": "Header UDP",
            "value": "8 bytes"
          },
          {
            "label": "Header TCP",
            "value": "≥ 20 bytes"
          }
        ],
        "flows": [
          "8 B + voz"
        ]
      },
      {
        "title": "2% dos pacotes nunca chegam",
        "text": [
          "A rede é <b>best effort</b>: ela pode descartar pacotes. Nesta chamada 2% somem, um pacote em cinquenta.",
          "O UDP não percebe e não reenvia. O app do Ben esconde cada buraco de 20 ms suavizando o som."
        ],
        "subs": {
          "ben": "buraco: 20 ms pulados"
        },
        "metrics": [
          {
            "label": "Perda",
            "value": "2%"
          },
          {
            "label": "Reenvios",
            "value": "0"
          }
        ],
        "flows": [
          "#7",
          "#8 perdido",
          "#7"
        ]
      },
      {
        "title": "Atrasado não serve",
        "text": [
          "Por que não reenviar? O celular do Ben toca o som com só uns 60 ms de buffer. Um reenvio precisaria de uma ida e volta mais um timeout, então chegaria depois de o seu momento já ter tocado.",
          "Para áudio ao vivo, um pacote que chega <b>tarde demais</b> é tão ruim quanto um perdido."
        ],
        "takeaway": "Quando dados velhos não valem nada, reenviar só adiciona atraso.",
        "flows": [
          "#8 de novo?"
        ],
        "callout": "#8 era para 100 ms atrás: descarte"
      },
      {
        "title": "Nem ordem: o app decide",
        "text": [
          "O UDP entrega os datagramas ao app na ordem em que chegam. Um servidor de jogo envia 30 updates de posição por segundo; se o update 41 se perde, o 42 o substitui 33 ms depois.",
          "Apps que se importam adicionam seus próprios <b>números de sequência</b> e simplesmente ignoram o que for mais velho do que já têm."
        ],
        "subs": {
          "ana": "chamada de voz + jogo"
        },
        "metrics": [
          {
            "label": "Update a cada",
            "value": "33 ms"
          }
        ],
        "flows": [
          "pos 41",
          "pos 42"
        ]
      },
      {
        "title": "Onde o UDP vence",
        "text": [
          "O UDP serve para perguntas curtas e dados ao vivo: uma consulta <b>DNS</b> é um datagrama de ida e um de volta, e o app só pergunta de novo se der timeout. Voz, chamadas de vídeo e jogos o usam porque fresco vale mais que completo."
        ],
        "takeaway": "UDP: portas e um checksum. Ordem, reenvios e ritmo ficam por conta do app.",
        "flows": [
          "voz",
          "voz",
          "pos 43"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uma transmissão esportiva ao vivo por UDP perde o frame 900. O espectador agora está vendo o frame 960. O que o player deve fazer?",
        "options": [
          "Pedir ao servidor que reenvie o frame 900",
          "Pausar até o frame 900 chegar",
          "Pular e continuar tocando os frames mais novos",
          "Mudar para um header UDP maior"
        ],
        "why": "O frame 900 já está no passado. Para dados ao vivo, pular um buraco custa menos que esperar um reenvio."
      },
      {
        "q": "Qual o tamanho de um header UDP?",
        "options": [
          "8 bytes",
          "20 bytes",
          "40 bytes"
        ],
        "why": "Quatro campos de 2 bytes: porta de origem, porta de destino, tamanho, checksum. O TCP precisa de pelo menos 20 bytes."
      }
    ]
  },
  "tcp-handshake": {
    "title": "O three-way handshake do TCP",
    "summary": "O notebook da Ana em Lima abre uma conexão TCP com um servidor na Virgínia, a 120 ms de distância: três segmentos, uma ida e volta, antes de um único byte de dados.",
    "nodes": {
      "ana": {
        "label": "Notebook da Ana",
        "sub": "Lima"
      },
      "srv": {
        "label": "shop.example",
        "sub": "Virgínia · :443"
      },
      "tl": {
        "label": "Linha do tempo",
        "sub": "t = 0 ms"
      }
    },
    "edges": {
      "a-s": "ao servidor",
      "s-a": "à Ana"
    },
    "steps": [
      {
        "title": "Lima até a Virgínia: 120 ms de ida e volta",
        "text": [
          "A Ana quer uma página de um servidor na Virgínia. Um pacote leva cerca de 60 ms em cada sentido, então um <b>round trip time</b> (RTT) é 120 ms.",
          "O TCP não envia dados até os dois lados concordarem que existe uma conexão."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "120 ms"
          },
          {
            "label": "Só ida",
            "value": "60 ms"
          }
        ]
      },
      {
        "title": "SYN: \"vamos conversar, começo em 8152\"",
        "text": [
          "O notebook da Ana envia um segmento <b>SYN</b>. Ele leva o número de sequência inicial dela, um valor aleatório de 32 bits; aqui um 8152 de exemplo.",
          "Números iniciais aleatórios impedem que segmentos perdidos de uma conexão antiga, ou um atacante às cegas, se encaixem."
        ],
        "subs": {
          "tl": "t = 60 ms: SYN chega"
        },
        "labels": {
          "a-s": "SYN"
        },
        "flows": [
          "SYN seq=8152"
        ],
        "callout": "SYN, seq = 8152 (exemplo; os reais são aleatórios)"
      },
      {
        "title": "SYN-ACK: \"recebi, começo em 30117\"",
        "text": [
          "O servidor responde com um único segmento <b>SYN-ACK</b>: seu próprio início aleatório (30117 de exemplo) e ack = 8153, que significa \"recebi seu SYN, envie o byte 8153 em seguida\".",
          "Ele chega à Ana 120 ms depois de ela começar."
        ],
        "subs": {
          "tl": "t = 120 ms: SYN-ACK chega"
        },
        "labels": {
          "s-a": "SYN-ACK"
        },
        "flows": [
          "SYN-ACK"
        ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, com os dados logo atrás",
        "text": [
          "A Ana envia o <b>ACK</b> final (ack = 30118) e pode pôr sua requisição na mesma leva. O handshake custou um RTT inteiro antes de qualquer dado se mover.",
          "A requisição chega em 180 ms; o primeiro byte da resposta chega à Ana em 240 ms."
        ],
        "takeaway": "Uma conexão TCP nova custa uma ida e volta antes dos dados.",
        "subs": {
          "tl": "t = 240 ms: 1º byte da resposta"
        },
        "labels": {
          "a-s": "ACK + requisição",
          "s-a": "dados"
        },
        "metrics": [
          {
            "label": "Handshake",
            "value": "120 ms"
          },
          {
            "label": "1º byte da resposta",
            "value": "240 ms"
          }
        ],
        "flows": [
          "ACK + GET",
          "página"
        ]
      },
      {
        "title": "Fechando: um FIN por sentido",
        "text": [
          "Quando a Ana termina, cada lado envia um <b>FIN</b> (\"não tenho mais dados\") e o outro responde com ACK: até quatro segmentos, muitas vezes três quando um ACK vai junto com um FIN.",
          "O lado que fechou primeiro espera um pouco em TIME-WAIT para que segmentos atrasados morram."
        ],
        "takeaway": "Abrir: SYN, SYN-ACK, ACK. Fechar: um FIN e um ACK em cada sentido.",
        "subs": {
          "tl": "fechada · Ana em TIME-WAIT"
        },
        "labels": {
          "a-s": "FIN",
          "s-a": "ACK, FIN"
        },
        "flows": [
          "FIN",
          "ACK + FIN"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um celular em Madri abre uma conexão TCP nova com um servidor a 80 ms (ida e volta) e envia uma requisição logo após o handshake. Quando chega, no mínimo, o primeiro byte da resposta?",
        "options": [
          "80 ms",
          "160 ms",
          "240 ms",
          "40 ms"
        ],
        "why": "Um RTT para SYN/SYN-ACK, depois um RTT para requisição e resposta: 2 × 80 ms = 160 ms (sem contar o tempo do servidor)."
      },
      {
        "q": "Por que cada lado escolhe um número de sequência inicial aleatório em vez de começar em 0?",
        "options": [
          "Para comprimir o header",
          "Para que segmentos de uma conexão antiga ou de um atacante às cegas dificilmente se encaixem na nova",
          "Para deixar o handshake mais rápido"
        ],
        "why": "Um segmento só é aceito se seu número de sequência cair na janela esperada. Inícios aleatórios fazem segmentos velhos ou forjados quase sempre errarem."
      }
    ]
  }
});
