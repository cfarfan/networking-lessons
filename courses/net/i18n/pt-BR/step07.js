// Português (Brasil): lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Pacotes perdidos e retransmissão",
    "summary": "O notebook da Ana envia cinco segmentos e o terceiro é descartado: o receptor continua pedindo o 3, um timer dispara e um reenvio preenche o buraco.",
    "nodes": {
      "snd": {
        "label": "Notebook da Ana",
        "sub": "enviando um arquivo"
      },
      "rcv": {
        "label": "Servidor",
        "sub": "198.51.100.20",
        "tag": "servidor"
      },
      "s1": {
        "label": "1"
      },
      "s2": {
        "label": "2"
      },
      "s3": {
        "label": "3"
      },
      "s4": {
        "label": "4"
      },
      "s5": {
        "label": "5"
      },
      "r1": {
        "label": "1"
      },
      "r2": {
        "label": "2"
      },
      "r3": {
        "label": "3"
      },
      "r4": {
        "label": "4"
      },
      "r5": {
        "label": "5"
      }
    },
    "edges": {
      "data": "segmentos",
      "ack": "ACKs"
    },
    "groups": {
      "sbuf": "Remetente: cópias até o ACK",
      "rbuf": "Receptor: o que já chegou"
    },
    "steps": [
      {
        "title": "Envie, guarde uma cópia, espere o ACK",
        "text": [
          "A Ana envia um arquivo em cinco segmentos (tamanho de exemplo). O TCP guarda uma cópia de cada um até o receptor confirmá-lo com uma <b>confirmação</b> (ACK).",
          "Na nossa numeração de exemplo, \"ACK n\" significa \"tenho tudo antes de n; envie o n agora\"."
        ],
        "metrics": [
          {
            "label": "Enviados",
            "value": "5 segmentos"
          },
          {
            "label": "RTT",
            "value": "100 ms"
          }
        ],
        "flows": [
          "1–5"
        ]
      },
      {
        "title": "O segmento 3 é descartado",
        "text": [
          "Um router ocupado no caminho descarta o segmento 3. Os segmentos 1, 2, 4 e 5 chegam.",
          "Agora o receptor tem um <b>buraco</b>: ele não pode entregar o 4 e o 5 ao app antes do 3, então os segura."
        ],
        "metrics": [
          {
            "label": "Faltando",
            "value": "segmento 3"
          }
        ],
        "flows": [
          "1",
          "2",
          "3 perdido",
          "4",
          "5"
        ]
      },
      {
        "title": "O receptor continua pedindo o 3",
        "text": [
          "Depois do 1 e do 2, o receptor responde ACK 2, depois ACK 3. Quando chegam o 4 e o 5, ele só pode repetir ACK 3: dois <b>ACKs duplicados</b>.",
          "O remetente já pode descartar suas cópias do 1 e do 2. Ele ainda guarda o 3, o 4 e o 5."
        ],
        "flows": [
          "ACK 2",
          "ACK 3",
          "ACK 3 (dup)",
          "ACK 3 (dup)"
        ],
        "callout": "ACK 3, ACK 3, ACK 3… cadê o 3?"
      },
      {
        "title": "O timer se esgota",
        "text": [
          "Cada segmento enviado inicia um <b>retransmission timeout</b> (RTO). O TCP o calcula a partir do RTT medido mais uma margem para a variação; aqui, 300 ms de exemplo para um RTT de 100 ms.",
          "Nenhum ACK além do 3 chega a tempo, então o timer dispara."
        ],
        "subs": {
          "snd": "timer do 3 expirou"
        },
        "metrics": [
          {
            "label": "RTT medido",
            "value": "100 ms"
          },
          {
            "label": "RTO (exemplo)",
            "value": "300 ms"
          }
        ]
      },
      {
        "title": "Reenvie o 3; um ACK cobre tudo",
        "text": [
          "O remetente reenvia o segmento 3 a partir da cópia. O receptor preenche o buraco, entrega do 1 ao 5 ao app e responde ACK 6.",
          "Esse único <b>ACK cumulativo</b> confirma o 3, o 4 e o 5 de uma vez."
        ],
        "subs": {
          "snd": "os 5 confirmados"
        },
        "labels": {
          "data": "reenvia 3"
        },
        "metrics": [
          {
            "label": "Entregues",
            "value": "5 de 5"
          },
          {
            "label": "Reenvios",
            "value": "1"
          }
        ],
        "flows": [
          "3 de novo",
          "ACK 6"
        ]
      },
      {
        "title": "Mais rápido: três duplicados, reenvie já",
        "text": [
          "Numa transferência mais longa, os segmentos 6 e 7 viriam em seguida e trariam mais dois ACK 3. Depois de <b>três ACKs duplicados</b>, o TCP reenvia na hora, sem esperar o timer: fast retransmit.",
          "Com só cinco segmentos houve apenas dois duplicados, então o timer teve que resolver."
        ],
        "takeaway": "Guarde cópias, espere ACKs, reenvie no timeout ou com 3 ACKs duplicados.",
        "flows": [
          "ACK 3 dup",
          "reenvia 3"
        ],
        "callout": "3 ACKs duplicados → reenvie já, sem esperar o timeout"
      }
    ],
    "quiz": [
      {
        "q": "Um remetente envia os segmentos 1–10 e o segmento 4 se perde. Todo o resto chega. O que o receptor envia de volta depois que chega o segmento 7 (exemplo \"ACK n = envie o n agora\")?",
        "options": [
          "ACK 8",
          "ACK 4",
          "ACK 7",
          "Nada até o 4 chegar"
        ],
        "why": "ACKs são cumulativos: o receptor só pode confirmar até o primeiro buraco, então cada segmento depois da perda gera outro ACK 4."
      },
      {
        "q": "Por que o TCP baseia seu timeout de retransmissão no RTT medido em vez de 1 segundo fixo?",
        "options": [
          "Um valor fixo é lento demais em caminhos curtos e reenvia cedo demais em caminhos longos",
          "A RFC proíbe números redondos",
          "Para o receptor dizer ao remetente quanto esperar"
        ],
        "why": "Caminhos variam de 1 ms a centenas de ms. Um timeout que acompanha o RTT real reage rápido sem disparar enquanto os ACKs ainda estão a caminho."
      }
    ]
  },
  "sliding-window": {
    "title": "Janelas deslizantes",
    "summary": "Enviar um segmento por ida e volta deixa um link de 100 Mbit/s quase ocioso; uma janela de segmentos em trânsito resolve isso, e janela ÷ RTT define o limite de velocidade.",
    "nodes": {
      "snd": {
        "label": "Remetente",
        "sub": "arquivo grande",
        "tag": "servidor"
      },
      "rcv": {
        "label": "Receptor",
        "sub": "notebook da Ana"
      },
      "c1": {
        "label": "1"
      },
      "c2": {
        "label": "2"
      },
      "c3": {
        "label": "3"
      },
      "c4": {
        "label": "4"
      },
      "c5": {
        "label": "5"
      },
      "c6": {
        "label": "6"
      },
      "c7": {
        "label": "7"
      },
      "c8": {
        "label": "8"
      }
    },
    "edges": {
      "data": "link 100 Mbit/s",
      "ack": "ACKs"
    },
    "groups": {
      "w1": "janela = 4",
      "w2": "janela = 4, deslizou 2"
    },
    "steps": [
      {
        "title": "Stop-and-wait: um segmento por ida e volta",
        "text": [
          "O remetente confiável mais simples envia um segmento (1.460 bytes) e espera o ACK antes do próximo. Isso é o <b>stop-and-wait</b>.",
          "Com um RTT de 100 ms, ele move 1.460 bytes a cada 100 ms: cerca de 0,12 Mbit/s."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "100 ms"
          },
          {
            "label": "Vazão",
            "value": "0,12 Mbit/s"
          }
        ],
        "flows": [
          "1",
          "ACK"
        ]
      },
      {
        "title": "O link fica ocioso 99,9% do tempo",
        "text": [
          "Colocar 1.460 bytes num link de 100 Mbit/s leva cerca de 0,12 ms. Depois o link fica <b>ocioso</b> pelo resto da ida e volta de 100 ms.",
          "O gargalo não é o link. É a espera."
        ],
        "subs": {
          "snd": "esperando o ACK…"
        },
        "metrics": [
          {
            "label": "Link ocupado",
            "value": "0,1%"
          },
          {
            "label": "Link ocioso",
            "value": "99,9%"
          }
        ],
        "flows": [
          "2"
        ]
      },
      {
        "title": "Uma janela: muitos segmentos em trânsito",
        "text": [
          "Uma <b>janela deslizante</b> deixa o remetente ter vários segmentos sem confirmação em trânsito. Com uma janela de 4 (exemplo), os segmentos 1–4 saem um atrás do outro.",
          "O remetente só espera quando os 4 já saíram e nenhum foi confirmado."
        ],
        "subs": {
          "snd": "4 em trânsito"
        },
        "metrics": [
          {
            "label": "Em trânsito",
            "value": "4 segmentos"
          }
        ],
        "flows": [
          "1–4"
        ]
      },
      {
        "title": "Cada ACK desliza a janela",
        "text": [
          "Os ACKs do 1 e do 2 voltam, então a janela <b>desliza</b> duas posições: os segmentos 5 e 6 podem sair na hora.",
          "A janela sempre cobre o segmento mais antigo sem ACK mais os próximos."
        ],
        "subs": {
          "snd": "3–6 em trânsito"
        },
        "flows": [
          "ACK 1, 2",
          "5, 6"
        ]
      },
      {
        "title": "Limite de velocidade: janela ÷ RTT",
        "text": [
          "No máximo uma janela é enviada por ida e volta, então <b>vazão ≤ janela ÷ RTT</b>. Uma janela clássica de 64 KB em 100 ms dá 640 KB/s, cerca de 5 Mbit/s.",
          "Esse é o teto mesmo num link de 100 Mbit/s."
        ],
        "takeaway": "Vazão ≤ janela ÷ RTT, seja qual for a velocidade do link.",
        "subs": {
          "snd": "janela 64 KB"
        },
        "metrics": [
          {
            "label": "Janela",
            "value": "64 KB"
          },
          {
            "label": "Vazão",
            "value": "~5 Mbit/s"
          }
        ],
        "flows": [
          "64 KB",
          "ACKs"
        ]
      },
      {
        "title": "Encher o link pede uma janela maior",
        "text": [
          "Para encher 100 Mbit/s com 100 ms de RTT, 1,25 MB precisam estar em trânsito. O campo de janela do TCP tem 16 bits (máx. 64 KB), então a opção <b>window scale</b> o multiplica, até cerca de 1 GB.",
          "Sistemas modernos a ativam por padrão."
        ],
        "takeaway": "Janela ≥ velocidade do link × RTT, ou o link fica esperando.",
        "subs": {
          "snd": "janela 1,25 MB"
        },
        "metrics": [
          {
            "label": "Janela",
            "value": "1,25 MB"
          },
          {
            "label": "Vazão",
            "value": "100 Mbit/s"
          }
        ],
        "flows": [
          "1,25 MB",
          "ACKs"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uma transferência usa uma janela de 32 KB num caminho com RTT de 200 ms. Qual é mais ou menos a velocidade máxima?",
        "options": [
          "160 KB/s (cerca de 1,3 Mbit/s)",
          "32 KB/s",
          "6,4 MB/s",
          "A velocidade do link, seja qual for"
        ],
        "why": "Uma janela por ida e volta: 32 KB ÷ 0,2 s = 160 KB/s, não importa quão rápido seja o link."
      },
      {
        "q": "O que deixa o stop-and-wait lento num caminho longo?",
        "options": [
          "Os segmentos são grandes demais",
          "O remetente fica parado um RTT inteiro depois de cada segmento",
          "Os ACKs são maiores que os dados"
        ],
        "why": "Enviar leva uma fração de milissegundo; o resto de cada ida e volta é espera. Uma janela preenche essa espera com mais segmentos."
      }
    ]
  },
  "flow-control": {
    "title": "Controle de fluxo: não afogue o receptor",
    "summary": "Um servidor rápido envia um download grande para um app lento no celular: o celular anuncia quanto buffer tem livre e, em zero, o servidor para e sonda.",
    "nodes": {
      "srv": {
        "label": "Servidor",
        "sub": "envia até 50 MB/s",
        "tag": "servidor"
      },
      "buf": {
        "label": "Buffer de recepção",
        "sub": "0 de 64 KB usados",
        "tag": "TCP"
      },
      "app": {
        "label": "App de podcast",
        "sub": "lê devagar"
      },
      "probe": {
        "label": "Window probe",
        "sub": "1 byte: \"ainda zero?\""
      }
    },
    "edges": {
      "data": "dados",
      "ack": "ACK",
      "read": "app lê"
    },
    "groups": {
      "ph": "Celular da Ana"
    },
    "steps": [
      {
        "title": "Remetente rápido, leitor lento",
        "text": [
          "Um servidor envia ao celular da Ana um podcast de 200 MB. Os dados que chegam esperam no <b>buffer de recepção</b> do celular até o app lê-los.",
          "O app está ocupado e lê só 16 KB por vez. O buffer comporta 64 KB."
        ],
        "metrics": [
          {
            "label": "Buffer",
            "value": "64 KB"
          },
          {
            "label": "Livre",
            "value": "64 KB"
          }
        ],
        "flows": [
          "dados",
          "16 KB"
        ]
      },
      {
        "title": "Cada ACK diz quanto espaço sobra",
        "text": [
          "Cada ACK leva a <b>janela de recepção</b> (rwnd): o espaço livre no buffer. O remetente nunca tem mais dados sem ACK em trânsito do que isso.",
          "Os dados se acumulam: 40 KB usados, então rwnd = 24 KB."
        ],
        "subs": {
          "buf": "40 de 64 KB usados"
        },
        "labels": {
          "ack": "ACK, rwnd"
        },
        "metrics": [
          {
            "label": "Livre",
            "value": "24 KB"
          }
        ],
        "flows": [
          "dados",
          "rwnd 24 KB"
        ]
      },
      {
        "title": "Buffer cheio: rwnd = 0",
        "text": [
          "O buffer enche. O celular manda ACK com rwnd = 0, uma <b>janela zero</b>: \"pare, não tenho espaço\".",
          "O servidor pausa. Nada se perde; os bytes simplesmente esperam no remetente."
        ],
        "subs": {
          "buf": "64 de 64 KB usados",
          "srv": "pausado"
        },
        "metrics": [
          {
            "label": "Livre",
            "value": "0 KB"
          },
          {
            "label": "Envio",
            "value": "pausado"
          }
        ],
        "flows": [
          "rwnd 0"
        ]
      },
      {
        "title": "O app lê; a janela reabre",
        "text": [
          "O app lê 16 KB. O celular envia um <b>window update</b>: rwnd = 16 KB.",
          "O servidor envia exatamente mais 16 KB, nunca mais rápido do que o app esvazia o buffer."
        ],
        "subs": {
          "buf": "48 → 64 de 64 KB",
          "srv": "envia 16 KB"
        },
        "metrics": [
          {
            "label": "Livre",
            "value": "16 KB → 0"
          }
        ],
        "flows": [
          "16 KB",
          "rwnd 16 KB",
          "16 KB"
        ]
      },
      {
        "title": "Se o update se perde: sonde",
        "text": [
          "Se esse window update se perdesse, os dois lados poderiam esperar para sempre. Então, enquanto rwnd é 0, o remetente mantém um timer e envia um minúsculo <b>window probe</b>; a resposta traz o rwnd atual.",
          "As sondagens se repetem com intervalos crescentes até a janela abrir."
        ],
        "takeaway": "Controle de fluxo: o receptor dita o ritmo anunciando seu buffer livre.",
        "subs": {
          "buf": "32 de 64 KB usados",
          "srv": "sondando"
        },
        "flows": [
          "probe",
          "rwnd 32 KB"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um receptor anuncia rwnd = 8 KB. O remetente tem 1 MB na fila e um link rápido. Quantos dados novos ele pode ter em trânsito?",
        "options": [
          "1 MB",
          "8 KB",
          "64 KB",
          "Nada até rwnd ser 0"
        ],
        "why": "O remetente limita os dados sem confirmação à janela anunciada pelo receptor, seja o que for que tenha na fila."
      },
      {
        "q": "Por que um remetente continua sondando quando rwnd é 0?",
        "options": [
          "Para medir o RTT",
          "Porque o update que reabre a janela pode se perder, e nada mais provocaria uma resposta",
          "Para manter o buffer de recepção aquecido"
        ],
        "why": "Um window update é um ACK simples, sem dados, então ninguém o reenvia se ele se perder. As sondagens fazem o receptor repetir sua janela atual."
      }
    ]
  }
});
