// Português (Brasil): lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frames e endereços MAC",
    "summary": "Três dispositivos dividem um link: todo frame chega a todos eles, e cada um só fica com os frames endereçados ao seu próprio MAC (ou ao endereço de broadcast).",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "a4:5e:60:01:02:03"
      },
      "ben": {
        "label": "Ben",
        "sub": "f0:18:98:0b:0c:0d"
      },
      "prn": {
        "label": "Impressora",
        "sub": "00:1b:a9:44:55:66"
      },
      "seg": {
        "label": "Link compartilhado",
        "sub": "um segmento"
      },
      "fmt": {
        "label": "Header do frame",
        "sub": "MAC destino · MAC origem · tipo"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Três vizinhos num link",
        "text": [
          "O notebook da Ana, o do Ben e uma impressora dividem um link: um canal Wi-Fi, ou um velho hub Ethernet. Tudo o que um deles envia, todos recebem.",
          "Cada placa de rede tem um nome de hardware de 48 bits, seu <b>endereço MAC</b>, escrito como seis pares hexadecimais."
        ],
        "metrics": [
          {
            "label": "Tamanho do MAC",
            "value": "48 bits"
          },
          {
            "label": "MACs possíveis",
            "value": "≈ 281 trilhões"
          }
        ]
      },
      {
        "title": "Um frame diz para quem ele é",
        "text": [
          "Ana envia uma mensagem ao Ben. A placa dela a põe num <b>frame</b> cujo header começa com o MAC de destino (o do Ben) e depois o MAC de origem (o dela).",
          "Endereços IP não são usados aqui: num link, os MACs são os nomes."
        ],
        "flows": [
          "para f0:18:98…"
        ],
        "callout": "para f0:18:98:0b:0c:0d · de a4:5e:60:01:02:03"
      },
      {
        "title": "Todos ouvem, só o Ben fica com ele",
        "text": [
          "O frame chega ao Ben e à impressora. Cada placa compara o MAC de destino com o seu.",
          "O do Ben bate, então a placa dele passa o frame para cima. O da impressora não, então ela <b>descarta</b> o frame em silêncio."
        ],
        "takeaway": "Num link compartilhado todos recebem todo frame; o MAC decide quem fica com ele.",
        "subs": {
          "prn": "não é meu · descartado"
        },
        "flows": [
          "bate",
          "não é meu"
        ]
      },
      {
        "title": "Ben responde",
        "text": [
          "Ben responde com os dois endereços trocados: para o MAC da Ana, a partir do dele. A impressora descarta esse também.",
          "Um link só junta <b>vizinhos</b>: para alcançar algo fora deste link, os frames vão a um router, e isso vem depois."
        ],
        "subs": {
          "prn": "00:1b:a9:44:55:66"
        },
        "flows": [
          "para a4:5e:60…",
          null
        ],
        "callout": "para a4:5e:60:01:02:03 · de f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: um frame para todos",
        "text": [
          "Às vezes a Ana não sabe a quem perguntar, então ela envia para o MAC de <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code>.",
          "Toda placa no link fica com esse frame. Achar o MAC do router (ARP) e conseguir um endereço (DHCP) começam assim."
        ],
        "takeaway": "MAC unicast: uma placa fica com ele. Broadcast ff:ff:ff:ff:ff:ff: todas as placas ficam com ele.",
        "subs": {
          "prn": "broadcast · aceito"
        },
        "flows": [
          "para ff:ff:ff:ff:ff:ff",
          null,
          null
        ],
        "callout": "para ff:ff:ff:ff:ff:ff · de a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Num canal Wi-Fi compartilhado, um frame para o MAC do Ben chega à impressora. O que a placa da impressora faz?",
        "options": [
          "Encaminha para o Ben",
          "Compara o MAC de destino, vê que não é o seu e descarta",
          "Responde com um frame de erro",
          "Fica com ele, porque todo dispositivo fica com todo frame"
        ],
        "why": "Toda placa num link compartilhado recebe todo frame, mas só passa para cima os frames do seu próprio MAC ou de broadcast."
      },
      {
        "q": "Qual MAC de destino faz todo dispositivo no link ficar com o frame?",
        "options": [
          "00:00:00:00:00:00",
          "O próprio MAC do remetente",
          "ff:ff:ff:ff:ff:ff"
        ],
        "why": "Tudo em uns, ff:ff:ff:ff:ff:ff, é o endereço de broadcast: toda placa no link o aceita."
      }
    ]
  },
  "error-detection": {
    "title": "Pegando erros de bit",
    "summary": "Ruído inverte um bit no frame da Ana; o CRC-32 no fim do frame não bate mais, então a placa do Ben o descarta e o TCP o envia de novo.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "envia 1.500 B"
      },
      "wire": {
        "label": "Cabo",
        "sub": "leva bits"
      },
      "ben": {
        "label": "Ben",
        "sub": "confere cada frame"
      },
      "noise": {
        "label": "Ruído",
        "sub": "um motor por perto"
      },
      "tcp": {
        "label": "TCP",
        "sub": "transporte da Ana"
      },
      "par": {
        "label": "Bit de paridade (exemplo)",
        "sub": "1011 0010 → 4 uns → paridade 0"
      }
    },
    "edges": {
      "a-w": "frame",
      "w-b": "frame",
      "n-w": "inverte 1 bit",
      "t-a": "reenvio"
    },
    "steps": [
      {
        "title": "Bits podem chegar errados",
        "text": [
          "Ana envia ao Ben um frame de 1.500 bytes: 12.000 bits como tensões ou ondas de rádio. Interferência pode transformar um 1 em 0 no caminho.",
          "O receptor precisa de um jeito barato de perceber: a <b>detecção de erros</b>."
        ],
        "metrics": [
          {
            "label": "Frame",
            "value": "12.000 bits"
          }
        ],
        "flows": [
          "frame",
          null
        ]
      },
      {
        "title": "O remetente adiciona um CRC",
        "text": [
          "Antes de enviar, a placa da Ana passa o frame inteiro por uma fórmula fixa, um <b>CRC-32</b>, e anexa o resultado de 4 bytes como último campo do frame (o FCS).",
          "A placa do Ben vai rodar a mesma fórmula no que receber."
        ],
        "metrics": [
          {
            "label": "Campo de checagem",
            "value": "4 B"
          },
          {
            "label": "Overhead",
            "value": "0,3%"
          }
        ],
        "flows": [
          "dados + CRC"
        ],
        "callout": "CRC-32 = 8f3a21c4 (exemplo)"
      },
      {
        "title": "Ruído inverte um bit",
        "text": [
          "No meio do cabo, uma rajada de <b>ruído</b> elétrico inverte o bit 6.341 de 1 para 0.",
          "Nada no cabo percebe. O frame ainda parece um frame normal."
        ],
        "flows": [
          "frame",
          "zap",
          "danificado"
        ]
      },
      {
        "title": "A checagem falha: descarte",
        "text": [
          "A placa do Ben calcula o CRC do frame que recebeu: <code>1b07e95d</code>, não <code>8f3a21c4</code>. Não bate.",
          "A placa não tenta consertar; só <b>descarta</b> o frame. O Ethernet não manda nenhuma reclamação de volta."
        ],
        "takeaway": "Links detectam erros e jogam o frame fora; eles não o consertam.",
        "subs": {
          "ben": "CRC não bate · descartado"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "descartado"
          }
        ],
        "flows": [
          "danificado"
        ],
        "callout": "veio 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Uma camada acima envia de novo",
        "text": [
          "O TCP da Ana nunca recebe confirmação desses dados. Depois de um timeout ele <b>reenvia</b>, num frame novinho com um CRC novo.",
          "Essa cópia chega limpa e passa na checagem."
        ],
        "subs": {
          "ben": "CRC ok · aceito"
        },
        "metrics": [
          {
            "label": "Frame",
            "value": "entregue"
          }
        ],
        "flows": [
          "reenvio",
          "frame",
          "CRC ok"
        ]
      },
      {
        "title": "Por que não um único bit de paridade?",
        "text": [
          "A checagem mais simples é um <b>bit de paridade</b>: contar os 1s. Inverta dois bits, digamos um 0→1 e um 1→0, e a contagem continua quatro, então a paridade diz \"tudo certo\".",
          "Um CRC-32 pega toda rajada de erros de até 32 bits, e quase todas as outras."
        ],
        "takeaway": "Um CRC é barato, pega os erros comuns e custa só 4 bytes por frame.",
        "subs": {
          "par": "1011 0010 → 1101 0010: ainda 4 uns → passa!"
        },
        "metrics": [
          {
            "label": "Paridade",
            "value": "perde 2 inversões"
          },
          {
            "label": "CRC-32",
            "value": "pega"
          }
        ]
      }
    ],
    "quiz": [
      {
        "q": "A placa Ethernet do Ben recebe um frame cujo CRC não bate. O que acontece em seguida na camada de enlace?",
        "options": [
          "Ela inverte bits até o CRC bater",
          "Ela descarta o frame; uma camada acima (como o TCP) precisa perceber e reenviar",
          "Ela pede à placa da Ana que reenvie esse frame",
          "Ela passa o frame para cima com um aviso"
        ],
        "why": "O Ethernet só detecta erros: um frame ruim é descartado. A recuperação fica para os protocolos de cima, como o TCP."
      },
      {
        "q": "Ruído inverte exatamente dois bits num byte. Qual checagem com certeza percebe?",
        "options": [
          "Um bit de paridade par",
          "Um CRC-32",
          "Nenhuma"
        ],
        "why": "Duas inversões mantêm o número de 1s par ou ímpar como antes, então a paridade não percebe. O CRC-32 detecta todas as rajadas de até 32 bits."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: revezando o ar",
    "summary": "Um café cheio de notebooks divide um canal Wi-Fi: cada rádio escuta, espera um backoff aleatório e aguarda um ACK, e quanto mais notebooks falam, menos cada um recebe.",
    "nodes": {
      "ap": {
        "label": "Access point do café",
        "sub": "um canal"
      },
      "ana": {
        "label": "Ana",
        "sub": "quer enviar"
      },
      "ben": {
        "label": "Ben",
        "sub": "quer enviar"
      },
      "crowd": {
        "label": "Mais 18 notebooks",
        "sub": "todos num canal"
      },
      "wall": {
        "label": "Parede grossa",
        "sub": "Ana e Ben não se ouvem"
      }
    },
    "edges": {
      "a-ap": "frame",
      "ap-a": "ACK",
      "b-ap": "frame",
      "c-ap": "frames"
    },
    "steps": [
      {
        "title": "Um canal, um falante por vez",
        "text": [
          "Vinte notebooks num café dividem um canal Wi-Fi. Se dois enviam ao mesmo tempo, os sinais se sobrepõem no access point e os dois frames viram lixo: uma <b>colisão</b>.",
          "Então os rádios precisam se revezar."
        ],
        "metrics": [
          {
            "label": "Notebooks",
            "value": "20"
          },
          {
            "label": "Canais",
            "value": "1 compartilhado"
          }
        ],
        "flows": [
          "frame",
          "frame"
        ],
        "callout": "dois sinais juntos → lixo"
      },
      {
        "title": "Escute antes de falar",
        "text": [
          "O sinal do próprio rádio é muito mais alto que o de qualquer outro, então ele não consegue ouvir uma colisão enquanto envia. Por isso o Wi-Fi tenta evitá-la.",
          "Primeira regra: <b>carrier sense</b>. Ben está enviando, então a Ana ouve um canal ocupado e espera."
        ],
        "subs": {
          "ana": "canal ocupado · espera",
          "ben": "enviando"
        },
        "flows": [
          "frame do Ben"
        ]
      },
      {
        "title": "Depois, espere um backoff aleatório",
        "text": [
          "Quando o canal silencia, todos que esperavam entrariam juntos. Então cada um sorteia um <b>backoff aleatório</b>: um número de slots de 9 µs para contar até zero.",
          "Ana sorteia 3 slots, Ben sorteia 7. A contagem da Ana acaba primeiro, então ela envia; Ben a ouve e pausa a dele."
        ],
        "subs": {
          "ana": "backoff 3 slots · envia",
          "ben": "backoff 7 slots · pausado"
        },
        "metrics": [
          {
            "label": "Ana",
            "value": "3 × 9 µs"
          },
          {
            "label": "Ben",
            "value": "7 × 9 µs"
          }
        ],
        "flows": [
          "frame da Ana"
        ]
      },
      {
        "title": "Um ACK confirma que chegou",
        "text": [
          "Como ninguém consegue ouvir colisões, o access point responde a cada frame bom com um <b>ACK</b> curto.",
          "Sem ACK significa \"provavelmente colidiu\": a Ana envia de novo depois de uma espera aleatória mais longa (a janela de backoff dobra, 15 → 31 → 63 slots)."
        ],
        "takeaway": "CSMA/CA: escute, espere um backoff aleatório, envie, aguarde um ACK.",
        "subs": {
          "ana": "recebeu ACK · feito"
        },
        "flows": [
          "frame",
          "ACK"
        ]
      },
      {
        "title": "O problema do nó escondido",
        "text": [
          "Ana e Ben estão em lados opostos de uma parede grossa. Os dois ouvem o access point, mas não um ao outro.",
          "Cada um percebe um canal quieto e envia; os frames colidem no access point. Esse é o <b>problema do nó escondido</b>. Uma troca opcional de RTS/CTS pede ao access point que reserve o ar antes."
        ],
        "subs": {
          "ana": "ouve silêncio · envia",
          "ben": "ouve silêncio · envia"
        },
        "flows": [
          "frame",
          "frame"
        ],
        "callout": "colisão: nenhum ACK para ninguém"
      },
      {
        "title": "Mais falantes, menos para cada um",
        "text": [
          "Com os 20 notebooks ocupados, mais tempo de ar vai para backoff, colisões e retransmissões. Um link de 300 Mbit/s pode entregar ~150 Mbit/s no total, então uns 7 Mbit/s para cada (números aproximados).",
          "O ar é <b>compartilhado</b>: cada novo falante deixa os outros mais lentos."
        ],
        "takeaway": "A velocidade do Wi-Fi é tempo de ar dividido: quanto mais rádios falam, menor a fatia de cada um.",
        "subs": {
          "ana": "esperando a vez",
          "ben": "esperando a vez"
        },
        "metrics": [
          {
            "label": "Taxa do link",
            "value": "300 Mbit/s"
          },
          {
            "label": "Total real",
            "value": "~150 Mbit/s"
          },
          {
            "label": "Por notebook",
            "value": "~7 Mbit/s"
          }
        ],
        "flows": [
          "frames",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Por que o Wi-Fi precisa de um ACK para cada frame, enquanto o Ethernet clássico com fio não precisava?",
        "options": [
          "Frames de rádio não têm CRC",
          "Um rádio que está enviando não ouve uma colisão, então precisa que o receptor confirme",
          "ACKs deixam o Wi-Fi mais rápido",
          "O Ethernet com fio nunca tem erros"
        ],
        "why": "O próprio sinal do rádio abafa os outros enquanto ele transmite, então ele não detecta colisões. O ACK (ou a falta dele) é como ele fica sabendo."
      },
      {
        "q": "Dois notebooks esperavam um canal ocupado. Por que cada um conta um número aleatório de slots antes de enviar?",
        "options": [
          "Para que os dois não comecem no instante em que o canal silencia",
          "Para economizar bateria",
          "Para deixar o access point escolher um canal"
        ],
        "why": "Sem backoff aleatório, todo rádio que esperava transmitiria no mesmo instante e colidiria. Esperas aleatórias diferentes os espalham."
      }
    ]
  }
});
