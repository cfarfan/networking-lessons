// Português (Brasil): lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start e AIMD",
    "summary": "Dez remetentes dividem um link de 100 Mbit/s e ninguém é avisado da sua parte: cada um sonda com slow start, depois soma um pouco e corta pela metade na perda.",
    "nodes": {
      "you": {
        "label": "Seu upload",
        "sub": "RTT 50 ms"
      },
      "others": {
        "label": "9 outros remetentes",
        "sub": "mesmo link"
      },
      "rtr": {
        "label": "Gargalo",
        "sub": "100 Mbit/s · fila vazia",
        "tag": "router"
      },
      "srv": {
        "label": "Servidor",
        "sub": "203.0.113.80",
        "tag": "servidor"
      },
      "cwnd": {
        "label": "Seu cwnd",
        "sub": "10 segmentos"
      },
      "rule": {
        "label": "janela = min(cwnd, rwnd)",
        "sub": "rwnd: o que o receptor permite"
      }
    },
    "edges": {
      "y-r": "seus dados",
      "o-r": "dados deles",
      "r-s": "100 Mbit/s"
    },
    "steps": [
      {
        "title": "Dez remetentes, um link, nenhum juiz",
        "text": [
          "Você e mais 9 fazem upload por um link de 100 Mbit/s. Uma parte justa é 10 Mbit/s para cada, mas ninguém te diz isso.",
          "Cada remetente TCP mantém uma <b>janela de congestionamento</b> (cwnd): seu próprio palpite de quantos dados pode ter em trânsito."
        ],
        "metrics": [
          {
            "label": "Link",
            "value": "100 Mbit/s"
          },
          {
            "label": "Parte justa",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "você",
          "outros",
          "mistura"
        ]
      },
      {
        "title": "Slow start: dobre a cada ida e volta",
        "text": [
          "Uma conexão nova começa com um cwnd pequeno, tipicamente 10 segmentos, e o dobra a cada RTT: 10, 20, 40, 80.",
          "Esse <b>slow start</b> só é lento bem no início; ele cresce exponencialmente e acha o limite em poucas idas e voltas."
        ],
        "subs": {
          "cwnd": "10 → 20 → 40 → 80"
        },
        "metrics": [
          {
            "label": "Após 3 RTTs",
            "value": "80 segmentos"
          },
          {
            "label": "Tempo",
            "value": "150 ms"
          }
        ],
        "flows": [
          "cwnd ×2"
        ]
      },
      {
        "title": "A fila transborda: corte pela metade",
        "text": [
          "Com 80 segmentos (cerca de 19 Mbit/s), você mais os outros passam do limite do link. A fila do router enche e descarta seu pacote.",
          "O TCP lê a perda como congestionamento e corta o cwnd pela metade, para 40: <b>multiplicative decrease</b>. (O Reno corta pela metade; o CUBIC, padrão do Linux, corta para 70%.)"
        ],
        "subs": {
          "rtr": "100 Mbit/s · fila cheia",
          "cwnd": "80 → 40"
        },
        "metrics": [
          {
            "label": "Perda",
            "value": "1 pacote"
          },
          {
            "label": "cwnd",
            "value": "40"
          }
        ],
        "flows": [
          "segmento",
          "descartado"
        ]
      },
      {
        "title": "Depois cresça um por ida e volta",
        "text": [
          "Depois de uma perda o TCP sonda com calma: <b>additive increase</b>, um segmento a mais por RTT. 40, 41, 42…",
          "Chegar a 60 leva 20 idas e voltas, um segundo inteiro, em vez de uma única dobra."
        ],
        "subs": {
          "rtr": "100 Mbit/s · fila curta",
          "cwnd": "40 → 41 → … → 60"
        },
        "metrics": [
          {
            "label": "Crescimento",
            "value": "+1 / RTT"
          },
          {
            "label": "40 → 60",
            "value": "1 s"
          }
        ],
        "flows": [
          "+1",
          "dados"
        ]
      },
      {
        "title": "O dente de serra divide o link",
        "text": [
          "Sobe um, corta pela metade na perda, repete: o cwnd desenha um dente de serra entre uns 30 e 60 segmentos, o que dá em média perto de 10 Mbit/s com RTT de 50 ms.",
          "Os dez remetentes seguem essa regra <b>AIMD</b>, então suas partes tendem a ficar iguais sem nenhuma coordenação."
        ],
        "takeaway": "AIMD: some 1 por RTT, corte pela metade na perda. Muitos remetentes se acomodam perto de uma parte justa.",
        "subs": {
          "cwnd": "dente de serra 30 ↔ 60",
          "rtr": "100 Mbit/s · dividido"
        },
        "metrics": [
          {
            "label": "Sua parte",
            "value": "≈10 Mbit/s"
          },
          {
            "label": "Uso do link",
            "value": "alto"
          }
        ],
        "flows": [
          "≈10 Mbit/s",
          "≈10 cada",
          "100 Mbit/s"
        ]
      },
      {
        "title": "Dois limites, o menor vence",
        "text": [
          "O cwnd protege a rede; o rwnd do receptor protege o receptor. O TCP não envia mais que o menor dos dois: a <b>janela efetiva</b>.",
          "Se o servidor só anuncia 30 segmentos, sua janela é 30 mesmo quando o cwnd é 60."
        ],
        "takeaway": "Janela = min(cwnd, rwnd): a rede e o receptor têm voto.",
        "subs": {
          "cwnd": "cwnd 60, rwnd 30 → 30"
        },
        "callout": "rwnd = 30 segmentos"
      }
    ],
    "quiz": [
      {
        "q": "O cwnd de um remetente é 64 segmentos quando ele detecta uma perda por ACKs duplicados. Com o AIMD clássico, qual é o cwnd um RTT depois do corte?",
        "options": [
          "33",
          "1",
          "65",
          "128"
        ],
        "why": "O multiplicative decrease o corta para 32, depois o additive increase soma um segmento por RTT: 33."
      },
      {
        "q": "Por que se chama \"slow\" start se ele dobra a cada ida e volta?",
        "options": [
          "Porque ele é mesmo mais lento que o AIMD",
          "É lento comparado a enviar uma janela inteira de uma vez, como o TCP antigo fazia",
          "Porque espera um segundo antes de cada dobra"
        ],
        "why": "Antes do slow start, os remetentes disparavam uma janela cheia na hora e causavam colapso. Começar pequeno é \"lento\" em comparação, mesmo com crescimento exponencial."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: quando filas grandes atrapalham",
    "summary": "Um upload de fotos enche um buffer superdimensionado no router de casa: o upload não fica mais rápido, mas cada pacote espera 600 ms e a chamada de vídeo desanda, até o AQM manter a fila curta.",
    "nodes": {
      "lap": {
        "label": "Notebook",
        "sub": "envia 2 GB de fotos"
      },
      "ph": {
        "label": "Celular da Ana",
        "sub": "chamada de vídeo"
      },
      "rtr": {
        "label": "Router de casa",
        "sub": "fila: vazia",
        "tag": "router"
      },
      "net": {
        "label": "Internet",
        "sub": "nuvem · outro lado da chamada"
      },
      "aqm": {
        "label": "AQM: CoDel",
        "sub": "descarta se esperar > 5 ms"
      }
    },
    "edges": {
      "l-r": "fotos",
      "p-r": "chamada",
      "r-n": "uplink 10 Mbit/s"
    },
    "steps": [
      {
        "title": "Uma rede tranquila: 20 ms",
        "text": [
          "A Ana está numa chamada de vídeo pela conexão de casa, que faz upload a 10 Mbit/s. Os pacotes passam direto pela <b>fila</b> do router porque ela está vazia.",
          "Round trip time: 20 ms. A chamada está lisa."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "20 ms"
          },
          {
            "label": "Uplink",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "vídeo",
          "vídeo"
        ]
      },
      {
        "title": "Um upload enche o link",
        "text": [
          "Alguém começa a enviar 2 GB de fotos. O TCP aumenta a janela até ter mais dados em trânsito do que o uplink consegue levar.",
          "O excesso espera no router: forma-se uma <b>fila permanente</b>."
        ],
        "subs": {
          "rtr": "fila: crescendo"
        },
        "metrics": [
          {
            "label": "Upload",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "fotos",
          "fotos"
        ]
      },
      {
        "title": "Um buffer enorme: 600 ms de espera",
        "text": [
          "Este router consegue guardar cerca de 725 KB. A 10 Mbit/s, isso leva 580 ms para esvaziar, e o TCP só recua quando o buffer está cheio e um pacote é descartado.",
          "Então a fila fica cheia: o RTT pula de 20 ms para 600 ms. Isso é <b>bufferbloat</b>."
        ],
        "subs": {
          "rtr": "fila: 725 KB = 580 ms"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "600 ms"
          },
          {
            "label": "Upload",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "fotos",
          "fotos"
        ]
      },
      {
        "title": "A chamada espera atrás das fotos",
        "text": [
          "Os pacotes de vídeo da Ana entram na mesma fila, atrás de 580 ms de fotos. A voz dela chega ao outro lado mais de meio segundo atrasada e a imagem congela.",
          "O upload <b>não ficou mais rápido</b>; o buffer grande só adicionou atraso para todos."
        ],
        "subs": {
          "ph": "chamada · congelada"
        },
        "metrics": [
          {
            "label": "Atraso da chamada",
            "value": "+580 ms"
          }
        ],
        "flows": [
          "fotos",
          "vídeo",
          "vídeo (atrasado)"
        ],
        "callout": "\"Tá me ouvindo? …alô?\""
      },
      {
        "title": "AQM: descarte cedo, mantenha a fila curta",
        "text": [
          "O <b>active queue management</b> descarta (ou marca) pacotes antes de o buffer encher. O CoDel age quando os pacotes esperam mais de 5 ms por mais de 100 ms.",
          "O upload recua um pouco, a fila fica com poucos ms de profundidade e a chamada volta a ficar lisa, com o upload a toda velocidade."
        ],
        "takeaway": "Uma fila cheia adiciona atraso, não velocidade. Mantenha filas curtas e descarte cedo.",
        "subs": {
          "rtr": "fila: ~5 ms",
          "ph": "chamada · lisa"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "~25 ms"
          },
          {
            "label": "Upload",
            "value": "10 Mbit/s"
          }
        ],
        "flows": [
          "fotos",
          "vídeo",
          "misturado"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um uplink de 20 Mbit/s está atrás de um router que guarda 2,5 MB de dados na fila. Mais ou menos quanto atraso uma fila cheia adiciona?",
        "options": [
          "Cerca de 1 segundo",
          "Cerca de 125 ms",
          "Cerca de 10 ms",
          "Nenhum, o link é rápido"
        ],
        "why": "2,5 MB = 20 Mbit; a 20 Mbit/s isso leva 1 s para esvaziar. Cada pacote na fila espera esse tempo."
      },
      {
        "q": "Por que um buffer maior no router não deixa o upload mais rápido?",
        "options": [
          "A taxa do link limita a vazão; buffer extra só segura os pacotes por mais tempo",
          "Buffers maiores descartam mais pacotes",
          "O TCP ignora buffers"
        ],
        "why": "Quando o link está ocupado o tempo todo, a vazão é igual à taxa do link. Uma fila mais funda só aumenta a espera."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Banda × atraso: por que um link rápido pode parecer lento",
    "summary": "Um link de 1 Gbit/s com 150 ms de ida e volta precisa de 18,75 MB em trânsito para ficar ocupado; uma janela de 64 KB usa 0,35% dele, e transferências pequenas são regidas por idas e voltas, não pela banda.",
    "nodes": {
      "a": {
        "label": "Data center A",
        "sub": "198.51.100.0/24",
        "tag": "servidor"
      },
      "b": {
        "label": "Data center B",
        "sub": "203.0.113.0/24",
        "tag": "servidor"
      },
      "fl": {
        "label": "Dados em trânsito",
        "sub": "necessário: ?"
      },
      "ana": {
        "label": "Ana",
        "sub": "carrega uma página de 50 KB"
      },
      "near": {
        "label": "Servidor próximo",
        "sub": "mesma página · RTT 15 ms",
        "tag": "servidor"
      }
    },
    "edges": {
      "a-b": "1 Gbit/s",
      "b-a": "ACKs",
      "ana-b": "página",
      "ana-n": "página"
    },
    "steps": [
      {
        "title": "Um cano rápido e comprido",
        "text": [
          "Dois data centers separados por um oceano: 1 Gbit/s entre eles e 150 ms de ida e volta. Imagine o link como um cano: a banda é a largura, o atraso é o comprimento.",
          "Os dados que cabem lá dentro são o <b>bandwidth-delay product</b> (BDP)."
        ],
        "metrics": [
          {
            "label": "Banda",
            "value": "1 Gbit/s"
          },
          {
            "label": "RTT",
            "value": "150 ms"
          }
        ],
        "flows": [
          "dados",
          "ACK"
        ]
      },
      {
        "title": "18,75 MB precisam estar em trânsito",
        "text": [
          "Para manter o cano cheio, o remetente precisa de uma ida e volta inteira de dados no caminho antes de o primeiro ACK voltar: 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Qualquer janela menor deixa o cano parcialmente vazio."
        ],
        "takeaway": "BDP = banda × RTT: os bytes que precisam estar sem confirmação ao mesmo tempo.",
        "subs": {
          "fl": "necessário: 18,75 MB"
        },
        "metrics": [
          {
            "label": "BDP",
            "value": "18,75 MB"
          }
        ],
        "flows": [
          "18,75 MB"
        ]
      },
      {
        "title": "Uma janela de 64 KB: 0,35% do link",
        "text": [
          "Com uma janela antiga de 64 KB, o remetente trava depois de 64 KB e espera 150 ms pelos ACKs. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "Isso é uma <b>long fat network</b>: ela precisa de window scaling e buffers de socket grandes, ou o gigabit fica ocioso."
        ],
        "subs": {
          "fl": "64 KB de 18,75 MB"
        },
        "metrics": [
          {
            "label": "Vazão",
            "value": "3,5 Mbit/s"
          },
          {
            "label": "Link usado",
            "value": "0,35%"
          }
        ],
        "flows": [
          "64 KB",
          "ACK"
        ]
      },
      {
        "title": "Transferências pequenas: a latência manda",
        "text": [
          "A Ana carrega uma página de 50 KB do data center B, também a 150 ms. Enviar 50 KB a 1 Gbit/s leva 0,4 ms, mas o handshake TCP e a requisição custam duas idas e voltas: 300 ms.",
          "Transferências pequenas são <b>limitadas pela latência</b>."
        ],
        "subs": {
          "ana": "50 KB · 300 ms"
        },
        "metrics": [
          {
            "label": "Transmitir 50 KB",
            "value": "0,4 ms"
          },
          {
            "label": "Idas e voltas",
            "value": "300 ms"
          }
        ],
        "flows": [
          "SYN…",
          "GET"
        ]
      },
      {
        "title": "Link mais rápido ou viagem mais curta?",
        "text": [
          "Suba para 10 Gbit/s e a Ana economiza cerca de 0,36 ms. Sirva a página de 15 ms de distância e ela economiza cerca de 270 ms.",
          "Transferências grandes precisam de uma janela pelo menos do tamanho do BDP; as pequenas precisam de idas e voltas <b>em menor número e mais curtas</b>."
        ],
        "takeaway": "Dados em massa são limitados por janela ÷ RTT; requisições pequenas, pelo número de idas e voltas.",
        "subs": {
          "fl": "janela ≥ 18,75 MB",
          "ana": "50 KB · 30 ms"
        },
        "metrics": [
          {
            "label": "10× banda",
            "value": "−0,36 ms"
          },
          {
            "label": "10× mais perto",
            "value": "−270 ms"
          }
        ],
        "flows": [
          "30 ms",
          "18,75 MB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um caminho de 100 Mbit/s tem RTT de 80 ms. Qual é o seu bandwidth-delay product?",
        "options": [
          "1 MB",
          "8 MB",
          "100 KB",
          "12,5 MB"
        ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. Isso precisa estar em trânsito para manter o caminho ocupado."
      },
      {
        "q": "Uma resposta de API de 20 KB leva 400 ms para chegar por um link de 1 Gbit/s com RTT de 200 ms. O que ajudaria mais?",
        "options": [
          "Um link de 10 Gbit/s",
          "Uma janela TCP maior",
          "Reusar uma conexão aberta ou um servidor mais perto do cliente"
        ],
        "why": "Os 20 KB em si levam microssegundos para enviar. O tempo são duas idas e voltas; eliminar uma ou encurtá-la é o único ganho grande."
      }
    ]
  }
});
