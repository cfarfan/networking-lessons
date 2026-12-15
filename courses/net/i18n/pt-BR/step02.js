// Português (Brasil): lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Um switch aprende onde estão os dispositivos",
    "summary": "Um switch de 4 portas começa com a tabela vazia, aprende o MAC e a porta de cada remetente, faz flooding só quando não sabe e logo envia cada frame para uma única porta.",
    "nodes": {
      "sw": {
        "label": "Switch",
        "sub": "4 portas"
      },
      "tbl": {
        "label": "Tabela MAC",
        "sub": "(vazia)"
      },
      "ana": {
        "label": "Ana",
        "sub": "a4:5e… · porta 1"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18… · porta 2"
      },
      "prn": {
        "label": "Impressora",
        "sub": "00:1b… · porta 3"
      },
      "nas": {
        "label": "Servidor de arquivos",
        "sub": "3c:7d… · porta 4"
      }
    },
    "edges": {
      "a-s": "porta 1",
      "s-b": "porta 2",
      "s-p": "porta 3",
      "s-n": "porta 4"
    },
    "steps": [
      {
        "title": "Um switch novo não sabe nada",
        "text": [
          "Um escritório liga quatro dispositivos num <b>switch</b> de 4 portas. Diferente de um link compartilhado, o switch consegue enviar um frame por uma única porta.",
          "Para isso, ele precisa saber qual endereço MAC está atrás de qual porta. A tabela dele começa vazia."
        ],
        "metrics": [
          {
            "label": "Entradas na tabela",
            "value": "0"
          }
        ]
      },
      {
        "title": "Aprenda com o remetente",
        "text": [
          "Ana envia um frame ao Ben. Ele entra pela porta 1, vindo do MAC <code>a4:5e…</code>.",
          "O switch anota: <b>MAC de origem → porta</b>. Agora ele sabe onde a Ana está, só de vê-la enviar."
        ],
        "subs": {
          "tbl": "a4:5e… → porta 1"
        },
        "metrics": [
          {
            "label": "Entradas na tabela",
            "value": "1"
          }
        ],
        "flows": [
          "para f0:18…",
          "aprende"
        ]
      },
      {
        "title": "Destino desconhecido: flooding",
        "text": [
          "Onde está o <code>f0:18…</code> do Ben? Ainda não está na tabela. Então o switch faz <b>flooding</b>: copia o frame para todas as portas, menos a de entrada.",
          "Ben fica com ele; a impressora e o servidor de arquivos o descartam."
        ],
        "metrics": [
          {
            "label": "Cópias enviadas",
            "value": "3"
          }
        ],
        "flows": [
          "cópia",
          "cópia",
          "cópia"
        ]
      },
      {
        "title": "A resposta ensina o outro lado",
        "text": [
          "Ben responde. O frame dele entra pela porta 2, então o switch aprende <code>f0:18…</code> → porta 2.",
          "O destino, a Ana, já está na tabela, então esse frame sai só pela porta 1: <b>encaminhamento</b>."
        ],
        "subs": {
          "tbl": "a4:5e… → porta 1 · f0:18… → porta 2"
        },
        "metrics": [
          {
            "label": "Entradas na tabela",
            "value": "2"
          },
          {
            "label": "Cópias enviadas",
            "value": "1"
          }
        ],
        "flows": [
          "para a4:5e…",
          "aprende",
          "só porta 1"
        ]
      },
      {
        "title": "Agora os frames vão para uma porta",
        "text": [
          "Daqui em diante, Ana → Ben entra pela porta 1 e sai pela porta 2, em nenhum outro lugar. A impressora e o servidor de arquivos nem o veem.",
          "Cada porta recebe <b>só o seu próprio tráfego</b>, então dois pares podem conversar a toda velocidade ao mesmo tempo."
        ],
        "takeaway": "Aprenda a origem, procure o destino, encaminhe para uma porta; faça flooding só quando não souber.",
        "metrics": [
          {
            "label": "Cópias enviadas",
            "value": "1 (eram 3)"
          }
        ],
        "flows": [
          "para o Ben",
          "só porta 2"
        ]
      },
      {
        "title": "Entradas expiram",
        "text": [
          "Dispositivos mudam de lugar e são desligados, então cada entrada tem um timer, tipicamente de 300 segundos. Um MAC que fica calado esse tempo todo <b>expira</b>.",
          "Depois disso, o próximo frame para ele sofre flooding de novo e o switch reaprende, alguns frames depois."
        ],
        "takeaway": "A tabela de um switch é um cache que ele preenche escutando.",
        "subs": {
          "tbl": "cada entrada: timer de 300 s"
        },
        "metrics": [
          {
            "label": "Tempo de expiração",
            "value": "300 s"
          }
        ],
        "flows": [
          "expira"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um switch nunca viu o MAC 3c:7d… enviar nada. Um frame para 3c:7d… chega pela porta 1. O que o switch faz?",
        "options": [
          "Descarta",
          "Envia por todas as portas, menos a porta 1",
          "Devolve pela porta 1",
          "Pergunta ao router onde está 3c:7d…"
        ],
        "why": "Um destino desconhecido sofre flooding para todas as outras portas. O switch aprende a porta de 3c:7d… na primeira vez que esse dispositivo enviar algo."
      },
      {
        "q": "Como um switch aprende em qual porta a Ana está?",
        "options": [
          "Pelo MAC de destino dos frames enviados à Ana",
          "Pelo MAC de origem dos frames que a Ana envia",
          "Pelo endereço IP da Ana",
          "Um admin digita"
        ],
        "why": "Todo frame leva o MAC do remetente, e o switch sabe por qual porta ele entrou: esse par vai para a tabela."
      }
    ]
  },
  "vlans": {
    "title": "VLANs: um switch, redes separadas",
    "summary": "Um pequeno escritório divide um switch numa VLAN de funcionários e numa VLAN de visitantes, então os broadcasts dos visitantes ficam de fora e a Mallory só alcança o servidor de arquivos por um router.",
    "nodes": {
      "sw": {
        "label": "Switch do escritório",
        "sub": "portas 1–5"
      },
      "ana": {
        "label": "Ana",
        "sub": "equipe · porta 1"
      },
      "files": {
        "label": "Servidor de arquivos",
        "sub": "equipe · porta 2"
      },
      "phone": {
        "label": "Celular visitante",
        "sub": "visitante · porta 3"
      },
      "mal": {
        "label": "Mallory",
        "sub": "visitante · porta 4",
        "tag": "atacante"
      },
      "rtr": {
        "label": "Router",
        "sub": "regras entre VLANs"
      }
    },
    "edges": {
      "s-r": "trunk · porta 5"
    },
    "groups": {
      "g10": "VLAN 10 · equipe",
      "g20": "VLAN 20 · visitantes"
    },
    "steps": [
      {
        "title": "Equipe e visitantes num switch",
        "text": [
          "Um pequeno escritório tem um switch. Os notebooks da equipe e o servidor de arquivos estão nele, e o Wi-Fi de visitantes também.",
          "Como uma rede só, todo broadcast de visitante chega às máquinas da equipe, e a Mallory, uma visitante, pode enviar frames direto ao servidor de arquivos. Um switch significa um <b>domínio de broadcast</b>."
        ],
        "metrics": [
          {
            "label": "Redes",
            "value": "1"
          }
        ],
        "flows": [
          "para o servidor",
          null
        ]
      },
      {
        "title": "Ponha cada porta numa VLAN",
        "text": [
          "O admin atribui portas a uma <b>VLAN</b> (LAN virtual): portas 1–2 na VLAN 10 para a equipe, portas 3–4 na VLAN 20 para visitantes.",
          "Agora o switch se comporta como dois switches separados. Um frame de uma porta da VLAN 20 só sai por portas da VLAN 20."
        ],
        "subs": {
          "sw": "VLAN 10: 1–2 · VLAN 20: 3–4"
        },
        "metrics": [
          {
            "label": "Redes",
            "value": "2"
          }
        ],
        "flows": [
          "para o servidor"
        ],
        "callout": "porta 2 é VLAN 10: não é para você"
      },
      {
        "title": "Broadcasts ficam dentro",
        "text": [
          "O celular visitante envia um broadcast. O switch faz flooding só para a outra porta da VLAN 20, a da Mallory.",
          "A Ana e o servidor de arquivos nunca o veem. Cada VLAN é seu próprio <b>domínio de broadcast</b>."
        ],
        "takeaway": "Uma VLAN divide um switch físico em redes separadas.",
        "flows": [
          "broadcast",
          null
        ]
      },
      {
        "title": "Um trunk leva frames com tag",
        "text": [
          "Para sair da sua VLAN, um frame precisa passar por um router. Um único cabo até o router leva as duas VLANs: um <b>trunk</b>.",
          "Num trunk, cada frame ganha uma tag 802.1Q de 4 bytes com o número da VLAN (12 bits, então até 4.094 VLANs)."
        ],
        "metrics": [
          {
            "label": "Tamanho da tag",
            "value": "4 B"
          },
          {
            "label": "IDs de VLAN",
            "value": "1–4094"
          }
        ],
        "flows": [
          "frame",
          "tag 10"
        ],
        "callout": "tag 802.1Q: VLAN 10"
      },
      {
        "title": "O router decide quem pode cruzar",
        "text": [
          "A Mallory tenta de novo. O frame dela chega ao router com a tag 20. O router tem uma regra: visitantes podem ir à internet, não à VLAN 10.",
          "Ele descarta o pacote dela. Cruzar VLANs agora é uma <b>decisão de roteamento</b> com regras, não um acidente."
        ],
        "takeaway": "Mesma VLAN: o switch entrega. VLAN diferente: só por um router, sob as regras dele.",
        "subs": {
          "rtr": "visitantes → equipe: negado"
        },
        "metrics": [
          {
            "label": "Mallory → arquivos",
            "value": "bloqueado"
          }
        ],
        "flows": [
          "para o servidor",
          "tag 20"
        ]
      }
    ],
    "quiz": [
      {
        "q": "As portas 1–2 são VLAN 10 e as portas 3–4 são VLAN 20 num switch sem trunk. Um dispositivo na porta 3 envia um broadcast. Quais portas o recebem?",
        "options": [
          "1, 2 e 4",
          "Só a 4",
          "Nenhuma",
          "Todas, porque broadcasts vão para todo lugar"
        ],
        "why": "Um broadcast só sofre flooding dentro da sua própria VLAN. (Se um trunk também levasse a VLAN 20, o router receberia uma cópia com tag.)"
      },
      {
        "q": "Por que um link trunk adiciona uma tag 802.1Q a cada frame?",
        "options": [
          "Para criptografar o frame",
          "Para que a outra ponta saiba a qual VLAN o frame pertence",
          "Para o frame caber no MTU",
          "Para substituir os endereços MAC"
        ],
        "why": "Um cabo leva várias VLANs; o ID de VLAN de 12 bits na tag diz ao receptor em qual rede cada frame está."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: por que um loop derrete a rede",
    "summary": "Três switches ligados em triângulo prendem um broadcast num loop sem fim; o spanning tree bloqueia uma porta para quebrar o loop e a reabre quando um link falha.",
    "nodes": {
      "s1": {
        "label": "Switch 1",
        "sub": "ID 4096"
      },
      "s2": {
        "label": "Switch 2",
        "sub": "ID 8192"
      },
      "s3": {
        "label": "Switch 3",
        "sub": "ID 32768"
      },
      "ana": {
        "label": "Ana",
        "sub": "no switch 2"
      },
      "ben": {
        "label": "Ben",
        "sub": "no switch 3"
      }
    },
    "edges": {
      "2-1": "cabo A",
      "1-3": "cabo B",
      "3-2": "cabo reserva"
    },
    "steps": [
      {
        "title": "Um cabo reserva forma um triângulo",
        "text": [
          "Um escritório liga três switches. Para sobreviver à falha de um cabo, alguém adiciona um terceiro cabo entre os switches 2 e 3.",
          "Agora há dois caminhos entre quaisquer dois switches: um <b>loop</b>."
        ],
        "metrics": [
          {
            "label": "Caminhos entre switches",
            "value": "2"
          }
        ]
      },
      {
        "title": "Um broadcast fica dando voltas",
        "text": [
          "A Ana envia um broadcast. O switch 2 faz flooding para os switches 1 e 3. Cada um repassa para o outro, que o devolve ao switch 2.",
          "Frames Ethernet não têm contador de saltos, então nada os mata: um <b>loop de broadcast</b>."
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Tempestade de broadcast",
        "text": [
          "Cada volta gera mais cópias, e cada cópia sofre flooding de novo. Em um segundo os links estão cheios: uma <b>tempestade de broadcast</b>.",
          "Os switches veem o MAC da Ana chegar por portas diferentes e reescrevem as tabelas sem parar. O tráfego do Ben não passa."
        ],
        "metrics": [
          {
            "label": "Uso do link",
            "value": "100%"
          },
          {
            "label": "Frames perdidos",
            "value": "a maioria"
          }
        ],
        "flows": [
          "cópias",
          null,
          null
        ]
      },
      {
        "title": "O spanning tree bloqueia uma porta",
        "text": [
          "Com o <b>spanning tree protocol</b>, os switches trocam pequenas mensagens (BPDUs) e elegem uma raiz: o menor ID, o switch 1.",
          "Cada switch mantém seu melhor caminho até a raiz. No cabo reserva, a porta do switch 3 perde e é bloqueada: nenhum frame de dados passa. O loop acabou."
        ],
        "takeaway": "O spanning tree transforma um loop numa árvore desligando só as portas necessárias.",
        "subs": {
          "s1": "ID 4096 · raiz",
          "s3": "ID 32768 · 1 porta bloqueada"
        },
        "labels": {
          "3-2": "bloqueado"
        },
        "callout": "menor ID vence: sou a raiz"
      },
      {
        "title": "Cada broadcast cruza cada link uma vez",
        "text": [
          "O broadcast da Ana agora vai switch 2 → switch 1 → switch 3 → Ben, e para. Nada volta.",
          "O cabo reserva fica ocioso, um caminho de <b>standby</b>."
        ],
        "metrics": [
          {
            "label": "Cópias por broadcast",
            "value": "1 por link"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      },
      {
        "title": "Um cabo falha: o reserva abre",
        "text": [
          "O cabo A é cortado. Os switches notam a falta de BPDUs, recalculam a árvore, e o switch 3 <b>desbloqueia</b> sua porta.",
          "O rapid spanning tree faz isso em cerca de um segundo; o protocolo original levava de 30 a 50 segundos."
        ],
        "takeaway": "Cabos redundantes só são seguros com spanning tree: um caminho em uso, os outros em standby.",
        "subs": {
          "s3": "ID 32768 · tudo encaminhando"
        },
        "labels": {
          "3-2": "agora encaminha"
        },
        "metrics": [
          {
            "label": "Recuperação (RSTP)",
            "value": "~1 s"
          },
          {
            "label": "STP clássico",
            "value": "30–50 s"
          }
        ],
        "flows": [
          "broadcast",
          null,
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Por que um broadcast pode circular para sempre num loop de switches, enquanto um pacote IP num loop de roteamento acaba morrendo?",
        "options": [
          "Switches são mais rápidos que routers",
          "Frames Ethernet não têm TTL nem contador de saltos; pacotes IP têm",
          "Broadcasts são maiores",
          "Routers descartam todos os broadcasts"
        ],
        "why": "Cada router diminui o TTL de um pacote IP e o descarta ao chegar a 0. Um switch encaminha frames sem mudá-los, então um frame em loop nunca expira."
      },
      {
        "q": "Quatro switches estão ligados em anel (quatro cabos). Com spanning tree rodando, quantos cabos levam dados normalmente?",
        "options": [
          "4",
          "3",
          "2",
          "1"
        ],
        "why": "Uma árvore que junta 4 switches tem 3 links. O spanning tree bloqueia uma porta para cortar o quarto cabo, que fica esperando como reserva."
      }
    ]
  }
});
