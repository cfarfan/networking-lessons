// Português (Brasil): lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewalls que acompanham conexões",
    "summary": "Um router de casa deixa entrar respostas a conexões que a Ana iniciou, descarta o scan de um estranho na porta 22 e abre SSH só para um endereço confiável.",
    "nodes": {
      "laptop": {
        "label": "Notebook da Ana",
        "sub": "192.168.1.20"
      },
      "nas": {
        "label": "NAS de casa",
        "sub": "SSH na porta 22"
      },
      "fw": {
        "label": "Router de casa",
        "sub": "saída: permite · entrada: nega",
        "tag": "firewall"
      },
      "table": {
        "label": "Tabela de conexões",
        "sub": "(vazia)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "office": {
        "label": "Ana no trabalho",
        "sub": "192.0.2.10"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "198.51.100.66",
        "tag": "atacante"
      }
    },
    "edges": {
      "l-f": "saída",
      "f-s": "TCP :443",
      "f-t": "registra",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "permitido"
    },
    "groups": {
      "home": "Rede de casa"
    },
    "steps": [
      {
        "title": "Comece pelo \"nega\"",
        "text": [
          "O router de casa da Ana também é um firewall. A política dele cabe numa linha: tudo de dentro pode sair, nada de fora pode entrar.",
          "Essa segunda metade é o <b>default deny</b>: um pacote é descartado a menos que alguma regra o permita."
        ],
        "metrics": [
          {
            "label": "Saída",
            "value": "permite"
          },
          {
            "label": "Entrada",
            "value": "nega"
          }
        ],
        "flows": [
          "SYN"
        ]
      },
      {
        "title": "Sair anota a conexão",
        "text": [
          "A Ana abre shop.example. Quando o SYN dela sai, o firewall registra a conexão na sua <b>tabela de conexões</b>: endereço e porta dela, endereço e porta do site, o protocolo, o estado."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 TCP"
        },
        "flows": [
          "SYN",
          "SYN",
          "nova entrada"
        ]
      },
      {
        "title": "Respostas batem com uma entrada, então entram",
        "text": [
          "O SYN-ACK do site e todo pacote depois dele chegam de fora. A entrada é negada por padrão, mas estes batem exatamente com a entrada, então passam.",
          "É isso que torna o firewall <b>stateful</b>: ele decide usando o que lembra, não só o pacote à sua frente."
        ],
        "subs": {
          "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED"
        },
        "flows": [
          "SYN-ACK",
          "bate",
          "SYN-ACK"
        ]
      },
      {
        "title": "Um scan não acha nada",
        "text": [
          "A Mallory varre a internet atrás de SSH e envia um SYN ao endereço público da Ana na porta 22. Nenhuma entrada bate: ninguém de dentro começou isso.",
          "Nenhuma regra o permite também, então o firewall o <b>descarta</b> sem resposta. Para a Mallory, o endereço parece vazio."
        ],
        "metrics": [
          {
            "label": "Resultado do scan",
            "value": "sem resposta"
          }
        ],
        "flows": [
          "SYN :22",
          "sem match"
        ],
        "callout": "→ :22 · sem entrada, sem regra: descartado"
      },
      {
        "title": "Abra uma porta, para um endereço",
        "text": [
          "A Ana quer SSH no NAS a partir do trabalho. Ela adiciona uma <b>regra</b> por porta e endereço: permitir TCP 22 só de 192.0.2.10, encaminhado ao NAS.",
          "O escritório dela passa. A Mallory, de qualquer outro endereço, continua sendo descartada."
        ],
        "takeaway": "Um firewall stateful deixa entrar respostas ao que você iniciou, mais só o que uma regra nomeia. Todo o resto é descartado.",
        "subs": {
          "fw": "permite tcp/22 de 192.0.2.10"
        },
        "flows": [
          "SSH",
          "SSH",
          "SYN :22"
        ]
      }
    ],
    "quiz": [
      {
        "q": "O notebook do Ben, atrás de um firewall stateful, toca música por UDP. Por que os pacotes de música entram, se a entrada é negada?",
        "options": [
          "UDP nunca é filtrado",
          "O firewall registrou o fluxo UDP de saída dele e deixa entrar os pacotes que batem com ele",
          "O servidor de música está numa lista de permissão por padrão",
          "O firewall só filtra a porta TCP 22"
        ],
        "why": "Firewalls stateful também acompanham fluxos UDP: um pacote de saída cria uma entrada, e as respostas desse endereço e porta batem com ela até expirar."
      },
      {
        "q": "Uma regra permite TCP 443 de qualquer lugar até um servidor web, e o default deny cobre o resto. Qual pacote de entrada é descartado?",
        "options": [
          "Um SYN para a porta 443 vindo de 198.51.100.5",
          "Um SYN para a porta 3306 (MySQL) vindo de 198.51.100.5",
          "Uma resposta a uma conexão que o servidor web iniciou",
          "Um SYN para a porta 443 vindo de 203.0.113.9"
        ],
        "why": "A porta 3306 não bate com nenhuma regra nem com nenhuma conexão existente, então o default deny a descarta."
      }
    ]
  },
  "dos-floods": {
    "title": "Floods de negação de serviço",
    "summary": "Um servidor de jogo cai duas vezes: um SYN flood enche sua tabela de conexões semiabertas até os SYN cookies resolverem, e depois um ataque de amplificação DNS enche seu link até um scrubbing na frente absorvê-lo.",
    "nodes": {
      "players": {
        "label": "Jogadores",
        "sub": "5.000 online"
      },
      "bots": {
        "label": "Botnet",
        "sub": "20.000 hosts",
        "tag": "atacante"
      },
      "server": {
        "label": "Servidor do jogo",
        "sub": "203.0.113.40"
      },
      "table": {
        "label": "Tabela semiabertas",
        "sub": "12 / 1.024 vagas"
      },
      "dns": {
        "label": "Resolvers DNS abertos",
        "sub": "respondem a qualquer um"
      },
      "scrub": {
        "label": "Rede de scrubbing",
        "sub": "anycast, muitos sites"
      }
    },
    "edges": {
      "p-s": "joga",
      "b-s": "SYN flood",
      "s-t": "semiaberta",
      "b-d": "consultas mínimas",
      "d-s": "respostas enormes",
      "d-x": "respostas enormes",
      "p-x": "joga",
      "x-s": "só o limpo"
    },
    "steps": [
      {
        "title": "Uma noite normal",
        "text": [
          "Um servidor de jogo recebe 5.000 jogadores. Cada um entra por TCP, então toda conexão nova começa com o SYN, SYN-ACK, ACK de sempre.",
          "Entre o SYN-ACK e o ACK final, o servidor guarda uma nota sobre a conexão <b>semiaberta</b>. Ele tem espaço para 1.024 delas."
        ],
        "metrics": [
          {
            "label": "Jogadores",
            "value": "5.000"
          },
          {
            "label": "Semiabertas",
            "value": "12 / 1.024"
          },
          {
            "label": "Link",
            "value": "10 Gbit/s"
          }
        ],
        "flows": [
          "SYN",
          "nota"
        ]
      },
      {
        "title": "SYN flood: encha a tabela de fantasmas",
        "text": [
          "A botnet da Mallory envia 100.000 SYNs por segundo de endereços falsos. O servidor responde a cada um e espera um ACK que nunca vem.",
          "Numa fração de segundo as 1.024 vagas estão cheias. Os SYNs de jogadores reais não acham espaço e são descartados. Isso é um <b>SYN flood</b>."
        ],
        "subs": {
          "table": "1.024 / 1.024 vagas"
        },
        "metrics": [
          {
            "label": "Flood",
            "value": "100.000 SYN/s"
          },
          {
            "label": "Semiabertas",
            "value": "1.024 / 1.024"
          }
        ],
        "flows": [
          "SYN (falso)",
          "cheia",
          "SYN"
        ]
      },
      {
        "title": "SYN cookies: não lembre de nada",
        "text": [
          "Com <b>SYN cookies</b> o servidor não guarda nota nenhuma. Ele empacota os detalhes da conexão, assinados com um segredo, no número de sequência do seu SYN-ACK.",
          "O ACK de um jogador real traz esse número de volta, então o servidor pode refazer a conexão nesse momento. SYNs falsos não lhe custam nada para lembrar."
        ],
        "subs": {
          "table": "0 guardadas · estado no cookie"
        },
        "metrics": [
          {
            "label": "Semiabertas guardadas",
            "value": "0"
          },
          {
            "label": "Jogadores",
            "value": "entrando"
          }
        ],
        "flows": [
          "SYN (falso)",
          "ACK + cookie"
        ]
      },
      {
        "title": "Amplificação: use a banda dos outros",
        "text": [
          "Depois a Mallory envia pequenas consultas DNS, de uns 60 bytes, a resolvers abertos, com o endereço de origem forjado como o do servidor do jogo.",
          "Cada resolver envia uma resposta de 3.000 bytes ao servidor: cerca de 50× mais. Isso é <b>amplificação</b>. Servidores memcached abusados já chegaram a dezenas de milhares de ×."
        ],
        "subs": {
          "server": "link 100% cheio"
        },
        "metrics": [
          {
            "label": "Mallory envia",
            "value": "1 Gbit/s"
          },
          {
            "label": "Chega",
            "value": "~50 Gbit/s"
          }
        ],
        "flows": [
          "60 B, de .40",
          "3 KB"
        ]
      },
      {
        "title": "Absorva antes de chegar",
        "text": [
          "O link enche antes de o servidor ver um único pacote, então a defesa precisa ficar antes dele. Uma <b>rede de scrubbing</b> anuncia o endereço do servidor por anycast a partir de muitos sites.",
          "Cada site recebe uma fatia do flood, descarta respostas DNS que ninguém pediu e encaminha só o tráfego limpo do jogo."
        ],
        "takeaway": "Floods esgotam uma tabela ou um link. Não guarde estado para estranhos (SYN cookies) e absorva o volume antes de chegar.",
        "subs": {
          "server": "link 3% usado"
        },
        "metrics": [
          {
            "label": "Absorvido",
            "value": "50 Gbit/s"
          },
          {
            "label": "Chega ao servidor",
            "value": "0,3 Gbit/s"
          }
        ],
        "flows": [
          "3 KB",
          "joga",
          "limpo"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Por que ataques de amplificação precisam forjar o endereço de origem?",
        "options": [
          "Para esconder a botnet do antivírus",
          "Para que as respostas grandes vão para a vítima em vez de voltarem ao atacante",
          "Porque o DNS rejeita endereços reais",
          "Para deixar os pacotes menores"
        ],
        "why": "O UDP não tem handshake, então um resolver responde a qualquer endereço de origem que a consulta alegue. Forjar o endereço da vítima manda as respostas amplificadas para ela."
      },
      {
        "q": "Um servidor sob SYN flood ainda tem CPU e banda de sobra, mas usuários novos não conseguem conectar. O que está cheio?",
        "options": [
          "O disco",
          "A tabela de conexões semiabertas",
          "O cache DNS",
          "O cache de sessões TLS"
        ],
        "why": "Cada SYN forjado reserva uma vaga enquanto o servidor espera um ACK que nunca vem. Os SYN cookies evitam guardar essas vagas."
      }
    ]
  }
});
