// Português (Brasil): lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping e traceroute",
    "summary": "De Lima, a Ana confere com ping que um servidor na Virgínia responde, depois mapeia os 9 saltos no meio com traceroute, e aprende que * * * não é uma pane.",
    "nodes": {
      "ana": {
        "label": "Notebook da Ana",
        "sub": "Lima"
      },
      "h1": {
        "label": "Router de casa",
        "sub": "salto 1"
      },
      "isp": {
        "label": "ISP, Lima",
        "sub": "saltos 2–4"
      },
      "mia": {
        "label": "Miami",
        "sub": "saltos 5–7"
      },
      "srv": {
        "label": "shop.example",
        "sub": "salto 9 · Virgínia"
      }
    },
    "edges": {
      "e3": "cabo submarino"
    },
    "steps": [
      {
        "title": "ping: você está aí, e a que distância?",
        "text": [
          "<code>ping shop.example</code> envia um ICMP <b>Echo Request</b>; o servidor devolve um Echo Reply. O tempo entre os dois é o round-trip time.",
          "Quatro respostas, 118 ms cada, nenhuma perdida: o servidor é alcançável. O ping não diz nada sobre o caminho no meio."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "118 ms"
          },
          {
            "label": "Perda",
            "value": "0%"
          }
        ],
        "flows": [
          "echo",
          "echo",
          "echo",
          "echo",
          "reply",
          "reply",
          "reply",
          "reply"
        ]
      },
      {
        "title": "TTL 1: o primeiro router se entrega",
        "text": [
          "Todo pacote leva um <b>TTL</b> (time to live). Cada router o diminui em um e descarta o pacote quando chega a zero, devolvendo um ICMP Time Exceeded.",
          "O traceroute envia sua primeira sonda com TTL 1. O router de casa a descarta e responde, revelando-se: salto 1, 1 ms."
        ],
        "subs": {
          "h1": "salto 1 · 1 ms"
        },
        "flows": [
          "TTL 1",
          "Time Exceeded"
        ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: um salto mais longe a cada vez",
        "text": [
          "As próximas sondas saem com TTL 2, depois 3, e assim por diante. Cada uma morre um router mais adiante, e esse router responde.",
          "O TTL 5 chega a Miami. O tempo pula de 8 ms para 85 ms: é o <b>cabo submarino</b> saindo do Peru, milhares de quilômetros de fibra."
        ],
        "subs": {
          "isp": "saltos 2–4 · 8 ms",
          "mia": "saltos 5–7 · 85 ms"
        },
        "metrics": [
          {
            "label": "Lima",
            "value": "8 ms"
          },
          {
            "label": "Miami",
            "value": "85 ms"
          }
        ],
        "flows": [
          "TTL 5",
          "TTL 4",
          "TTL 1",
          "Time Exceeded"
        ]
      },
      {
        "title": "* * * significa \"sem resposta\", não \"fora do ar\"",
        "text": [
          "O salto 7 mostra <code>* * *</code>: nenhuma das três sondas teve resposta. Muitos routers limitam ou ignoram essas mensagens ICMP para se proteger.",
          "Os saltos 8 e 9 respondem, então o tráfego claramente passa pelo salto 7. Um <b>salto silencioso</b> só é problema se todos os saltos depois dele também ficarem calados."
        ],
        "flows": [
          "TTL 7",
          "TTL 8 → 9"
        ],
        "callout": "salto 7: * * *  ·  salto 8: 112 ms"
      },
      {
        "title": "O caminho inteiro, salto por salto",
        "text": [
          "A sonda com TTL 9 chega ao próprio servidor, que responde. O traceroute para: 9 saltos, 118 ms.",
          "Agora você sabe para onde vai o tempo: 8 ms dentro do Peru, uns 77 ms no cabo, o resto atravessando os EUA. Leia um <b>traceroute</b> procurando saltos que continuam altos, não saltos lentos isolados."
        ],
        "takeaway": "ping: está no ar e a que distância? traceroute: quais routers estão no meio, e para onde vai o tempo.",
        "subs": {
          "srv": "salto 9 · 118 ms"
        },
        "metrics": [
          {
            "label": "Saltos",
            "value": "9"
          },
          {
            "label": "Maior pulo",
            "value": "+77 ms (cabo)"
          }
        ],
        "flows": [
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "TTL 9",
          "reply"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um traceroute mostra o salto 4 como * * *, e os saltos 5 a 12 respondem normalmente com tempos estáveis. O que você conclui?",
        "options": [
          "O salto 4 está fora do ar",
          "O caminho está bem; o salto 4 só não responde a essas sondas",
          "Pacotes estão se perdendo no salto 4",
          "O destino é inalcançável"
        ],
        "why": "Os saltos seguintes só podem responder se os pacotes passarem pelo salto 4. Ele encaminha o tráfego, mas não envia as respostas ICMP que o traceroute escuta."
      },
      {
        "q": "Como o traceroute faz cada router do caminho se identificar?",
        "options": [
          "Pergunta o nome de cada router por DNS",
          "Envia sondas com TTL 1, 2, 3… para que cada router, um por vez, descarte uma e responda com Time Exceeded",
          "Lê a rota na resposta do servidor",
          "Faz ping em todos os routers da internet"
        ],
        "why": "Um router que descarta um pacote com TTL esgotado devolve um ICMP Time Exceeded, o que revela seu endereço e o round-trip time até ele."
      }
    ]
  },
  "packet-capture": {
    "title": "Lendo uma captura de pacotes",
    "summary": "Uma chamada de API que deveria levar 0,2 s leva 1,6 s; uma captura, linha a linha, mostra um handshake saudável, um servidor rápido e três retransmissões num link com perdas.",
    "nodes": {
      "app": {
        "label": "App da Ana",
        "sub": "198.51.100.7"
      },
      "net": {
        "label": "Caminho de rede",
        "sub": "35 ms ida e volta"
      },
      "api": {
        "label": "api.shop.example",
        "sub": "203.0.113.20:443"
      },
      "cap": {
        "label": "tcpdump no router · porta 443",
        "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Linhas 1–3: o handshake",
        "text": [
          "A Ana captura sua chamada lenta com tcpdump no router de casa, do lado cabeado do Wi-Fi. Cada linha é um pacote: um timestamp, uma direção e o que ele levava.",
          "SYN sai, SYN-ACK volta 35 ms depois, ACK sai. Esse intervalo é o <b>round-trip time</b>: o caminho funciona e não é lento."
        ],
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "SYN",
          "SYN",
          "SYN-ACK",
          "SYN-ACK"
        ]
      },
      {
        "title": "Linhas 4–6: TLS, depois dados lacrados",
        "text": [
          "Em seguida vêm ClientHello e ServerHello: o handshake TLS, mais uma ida e volta.",
          "Depois disso, o GET viaja como <b>Application Data</b>. A captura mostra o tamanho e o tempo, nunca o caminho nem os headers, a menos que você dê ao Wireshark as chaves da sessão."
        ],
        "subs": {
          "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B"
        },
        "flows": [
          "ClientHello",
          "ClientHello",
          "ServerHello",
          "ServerHello"
        ]
      },
      {
        "title": "Linha 7: o servidor recebeu a requisição",
        "text": [
          "Em 0,145 s chega o <b>ACK</b> do servidor para o GET. Isso prova que a requisição chegou ao servidor; a rede não a perdeu.",
          "O servidor começa a enviar a resposta em 0,180 s. Ele levou só uns 50 ms para resolvê-la."
        ],
        "subs": {
          "cap": "0.145 ← ACK · 0.180 ← App Data 1.380 B (resposta)"
        },
        "metrics": [
          {
            "label": "Tempo do servidor",
            "value": "~50 ms"
          }
        ],
        "flows": [
          "GET (lacrado)",
          "GET (lacrado)",
          "ACK",
          "ACK"
        ]
      },
      {
        "title": "Linhas 8–10: o mesmo pacote, mais três vezes",
        "text": [
          "A resposta nunca chega à Ana: o Wi-Fi a descarta. Sem ACK, o servidor espera e a envia de novo, e de novo. O Wireshark marca cada uma como <b>[TCP Retransmission]</b>.",
          "As esperas dobram, 200, 400, 800 ms: o timer de retransmissão do TCP recuando. A quarta cópia finalmente chega em 1,58 s."
        ],
        "subs": {
          "net": "Wi-Fi descartando pacotes",
          "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]"
        },
        "metrics": [
          {
            "label": "Retransmissões",
            "value": "3"
          },
          {
            "label": "Tempo perdido",
            "value": "1,4 s"
          }
        ],
        "flows": [
          "dados (perdidos)",
          "retransmite",
          "retransmite",
          "enfim"
        ]
      },
      {
        "title": "Veredito: o link, não o servidor",
        "text": [
          "Lidas juntas, as linhas contam a história: handshake rápido, servidor rápido, uma resposta perdida três vezes na volta.",
          "A solução é o Wi-Fi, não o código. Uma <b>captura de pacotes</b> deixa você provar qual camada é culpada em vez de chutar."
        ],
        "takeaway": "Numa captura, procure os intervalos: RTT no handshake, tempo do servidor depois da requisição, retransmissões no meio.",
        "subs": {
          "cap": "total 1,6 s = 0,2 s de trabalho + 1,4 s de timeouts de retransmissão"
        },
        "metrics": [
          {
            "label": "Esperado",
            "value": "0,2 s"
          },
          {
            "label": "Medido",
            "value": "1,6 s"
          }
        ],
        "flows": [
          "resposta",
          "resposta"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Numa captura, o servidor dá ACK na requisição 30 ms depois do envio, mas o primeiro byte da resposta chega 4 s depois, sem retransmissões. Onde está o problema?",
        "options": [
          "Perda de pacotes na rede",
          "O servidor ou o que ele chama (banco de dados, outros serviços)",
          "O handshake TLS",
          "DNS"
        ],
        "why": "O ACK rápido mostra que a requisição chegou; o longo silêncio sem retransmissões significa que o servidor estava ocupado trabalhando, não que pacotes se perderam."
      },
      {
        "q": "Por que você não vê a URL de uma requisição HTTPS numa captura de pacotes simples?",
        "options": [
          "O tcpdump descarta headers HTTP",
          "Ela viaja dentro do TLS como Application Data criptografado",
          "URLs são enviadas por UDP",
          "A URL só está na consulta DNS"
        ],
        "why": "Depois do handshake TLS tudo, incluindo método, caminho e headers, é criptografado. Você só vê tamanhos e tempos, a menos que carregue as chaves da sessão."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Entrevista: \"o site está lento\", ache a camada",
    "summary": "Perguntado por que shop.example está lento, você divide uma requisição em DNS, conexão, TLS, espera do servidor e download com curl, e os números apontam para o backend, não para a rede.",
    "nodes": {
      "curl": {
        "label": "Seu notebook",
        "sub": "curl -w timings"
      },
      "dns": {
        "label": "Consulta DNS",
        "sub": "nome → endereço"
      },
      "tcp": {
        "label": "Conexão TCP",
        "sub": "uma ida e volta"
      },
      "tls": {
        "label": "Handshake TLS",
        "sub": "chaves e certificado"
      },
      "ttfb": {
        "label": "Espera do 1º byte",
        "sub": "servidor trabalha"
      },
      "dl": {
        "label": "Download",
        "sub": "o body chega"
      },
      "app": {
        "label": "Servidor de app",
        "sub": "log de requisições"
      },
      "db": {
        "label": "Banco de dados",
        "sub": "tabela orders"
      }
    },
    "edges": {
      "w-a": "olhe dentro",
      "a-db": "query"
    },
    "steps": [
      {
        "title": "\"O site está lento.\" Meça antes de chutar",
        "text": [
          "O entrevistador diz que shop.example parece lento. Não chute. Uma requisição passa por camadas em ordem: nome, conexão, criptografia, servidor, transferência.",
          "Cronometre cada uma. O <code>curl -w</code> imprime o momento em que cada fase terminou; são tempos <b>acumulados</b>, então subtraia para ter a parte de cada camada."
        ],
        "metrics": [
          {
            "label": "Total",
            "value": "2,6 s"
          }
        ],
        "flows": [
          "1",
          "2",
          "3",
          "4",
          "5"
        ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · first byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "A consulta do nome levou 2 ms: a resposta veio de um cache próximo. O DNS não é o problema.",
          "Se tivesse levado 1–2 s, você olharia o <b>resolver</b>: timeouts, um upstream lento, um cache faltando."
        ],
        "subs": {
          "dns": "2 ms · em cache"
        },
        "flows": [
          "2 ms"
        ]
      },
      {
        "title": "Conexão 35 ms, TLS 73 ms: a rede está bem",
        "text": [
          "A conexão terminou em 37 ms, então o handshake TCP levou 35 ms: é uma <b>ida e volta</b> até o servidor. O TLS terminou em 110 ms: mais duas idas e voltas, já que este servidor ainda roda TLS 1.2 (o TLS 1.3 precisa de uma).",
          "As duas batem com um caminho saudável de 35 ms. Sem perda, sem desvio: a rede não é o problema."
        ],
        "subs": {
          "tcp": "35 ms = 1 RTT",
          "tls": "73 ms ≈ 2 RTT"
        },
        "metrics": [
          {
            "label": "RTT",
            "value": "35 ms"
          }
        ],
        "flows": [
          "35 ms",
          "73 ms"
        ]
      },
      {
        "title": "1º byte em 2,51 s: o servidor segurou",
        "text": [
          "A requisição saiu em 0,110 s; o primeiro byte da resposta voltou em 2,510 s. São 2,4 s de <b>time to first byte</b>, menos uma ida e volta para a viagem em si.",
          "Por uns 2,36 s nada passou pelo fio. O servidor, ou algo que ele espera, estava ocupado."
        ],
        "subs": {
          "ttfb": "2,4 s"
        },
        "metrics": [
          {
            "label": "Time to first byte",
            "value": "2,4 s"
          }
        ],
        "flows": [
          "2,4 s"
        ]
      },
      {
        "title": "Download 90 ms: a transferência está bem",
        "text": [
          "A página de 120 KB chegou então em 90 ms. A banda não é o gargalo, e uma CDN não ajudaria muito: ela poupa idas e voltas, não 2,4 s de trabalho do servidor.",
          "Placar: 0,2 s de <b>rede</b>, 2,4 s de servidor. Você achou a camada."
        ],
        "subs": {
          "dl": "90 ms · 120 KB"
        },
        "metrics": [
          {
            "label": "Rede",
            "value": "0,2 s"
          },
          {
            "label": "Servidor",
            "value": "2,4 s"
          }
        ],
        "flows": [
          "90 ms"
        ]
      },
      {
        "title": "Agora investigue o backend",
        "text": [
          "O próximo passo é dentro do app: logs e traces desta requisição. Eles mostram 2,3 s gastos numa query ao banco que varre todas as linhas da tabela orders.",
          "Um índice resolve. Sua resposta na entrevista: meça cada camada, ache a <b>camada lenta</b> e só então aprofunde nela."
        ],
        "takeaway": "Site lento? Divida a requisição: DNS, conexão, TLS, primeiro byte, download. O maior intervalo aponta a camada.",
        "subs": {
          "db": "full scan: 2,3 s"
        },
        "flows": [
          "trace",
          "query 2,3 s"
        ]
      }
    ],
    "quiz": [
      {
        "q": "O curl informa: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (segundos). Onde está a maior parte do tempo?",
        "options": [
          "No servidor",
          "Na resolução DNS",
          "No handshake TLS",
          "No download"
        ],
        "why": "Os tempos são acumulados: o DNS terminou em 0,9 s, e cada fase seguinte somou menos de 0,1 s. Olhe o resolver."
      },
      {
        "q": "A fase de conexão TCP leva 1,03 s até um servidor que responde ao ping em 30 ms. O que você suspeita?",
        "options": [
          "O banco de dados",
          "O caminho de rede: perda ou retransmissões no handshake",
          "O cache do navegador",
          "DNS"
        ],
        "why": "Um handshake deveria custar uma ida e volta. Um segundo a mais bate com um SYN perdido e reenviado depois do timeout inicial de 1 s do TCP: um problema de rede."
      }
    ]
  }
});
