// Português (Brasil): lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Quando o servidor tem novidades: polling, long polling, SSE",
    "summary": "Uma página de rastreio de entregas com 10.000 espectadores passa de perguntar a cada 5 segundos para um único stream aberto em que o servidor escreve.",
    "nodes": {
      "ana": {
        "label": "Navegador da Ana",
        "sub": "rastreando o pedido #881"
      },
      "server": {
        "label": "Servidor de rastreio",
        "sub": "10.000 espectadores"
      },
      "courier": {
        "label": "App do entregador",
        "sub": "posição nova a cada minuto"
      }
    },
    "edges": {
      "a-s": "GET /status",
      "s-a": "nada novo",
      "c-s": "posição"
    },
    "steps": [
      {
        "title": "Polling: \"alguma novidade?\" a cada 5 s",
        "text": [
          "A Ana acompanha a encomenda. A página usa <b>polling</b>: a cada 5 segundos ela envia uma requisição nova e pergunta o status.",
          "O entregador só move o pino uma vez por minuto, então 11 de cada 12 respostas dizem \"nada novo\". Com 10.000 espectadores são 2.000 requisições por segundo, quase todas desperdiçadas."
        ],
        "metrics": [
          {
            "label": "Requisições",
            "value": "2.000 / s"
          },
          {
            "label": "Com novidade",
            "value": "1 em 12"
          }
        ],
        "flows": [
          "GET",
          "nada novo"
        ]
      },
      {
        "title": "A novidade espera o próximo poll",
        "text": [
          "Quando o entregador envia uma posição, o servidor não consegue avisar a Ana. Ele precisa esperar a próxima requisição dela, até 5 s depois (2,5 s em média).",
          "Fazer polling a cada 1 s reduziria a espera, mas multiplicaria a carga por cinco: 10.000 requisições por segundo. Essa troca é o <b>imposto do polling</b>."
        ],
        "labels": {
          "s-a": "nova pos"
        },
        "metrics": [
          {
            "label": "Atraso",
            "value": "até 5 s"
          },
          {
            "label": "Poll a cada 1 s",
            "value": "10.000 / s"
          }
        ],
        "flows": [
          "pos",
          "GET",
          "nova pos"
        ]
      },
      {
        "title": "Long polling: segure a requisição aberta",
        "text": [
          "Com <b>long polling</b> o servidor não responde \"nada novo\". Ele mantém a requisição aberta até haver novidade, ou até um timeout como 30 s.",
          "No momento em que a Ana recebe uma resposta, a página pergunta de novo. A novidade chega quase na hora, e as requisições caem para umas 330 por segundo."
        ],
        "labels": {
          "a-s": "GET, retido"
        },
        "metrics": [
          {
            "label": "Requisições",
            "value": "~330 / s"
          },
          {
            "label": "Atraso",
            "value": "~0 s"
          }
        ],
        "flows": [
          "GET (retido)",
          "pos",
          "nova pos"
        ],
        "callout": "10.000 requisições esperando · resposta na novidade ou após 30 s"
      },
      {
        "title": "Server-Sent Events: uma resposta que nunca acaba",
        "text": [
          "Com <b>Server-Sent Events</b> (SSE) o navegador envia um GET e o servidor responde com <code>text/event-stream</code>, e continua escrevendo.",
          "Cada evento são algumas linhas de texto com um <code>id</code> e <code>data</code>. Uma requisição por espectador, enquanto a página estiver aberta."
        ],
        "labels": {
          "a-s": "GET, uma vez",
          "s-a": "event stream"
        },
        "metrics": [
          {
            "label": "Requisições",
            "value": "1 por espectador"
          },
          {
            "label": "Streams abertos",
            "value": "10.000"
          }
        ],
        "flows": [
          "pos",
          "id: 41",
          "id: 42"
        ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "A conexão cai: continue de onde parou",
        "text": [
          "O trem da Ana entra num túnel e o stream quebra. O EventSource do navegador reconecta sozinho alguns segundos depois.",
          "Ele envia <b>Last-Event-ID</b>: 42, então o servidor repete o evento 43, que a Ana perdeu, e segue em frente."
        ],
        "takeaway": "Polling pergunta, long polling espera, SSE transmite. Para novidades do servidor ao navegador, o SSE é o mais simples que é ao vivo.",
        "labels": {
          "a-s": "reconecta"
        },
        "metrics": [
          {
            "label": "Eventos perdidos",
            "value": "0"
          }
        ],
        "flows": [
          "Last-Event-ID: 42",
          "id: 43"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uma página de ações faz polling a cada 2 s para 6.000 espectadores, mas os preços mudam uma vez a cada 20 s. Mais ou menos quantas requisições por segundo não trazem novidade?",
        "options": [
          "300",
          "2.700",
          "3.000",
          "6.000"
        ],
        "why": "6.000 espectadores / 2 s = 3.000 requisições por segundo. Só 1 poll em 10 vê uma mudança, então umas 2.700 por segundo voltam vazias."
      },
      {
        "q": "Um stream SSE cai depois do evento 118. O que deixa o servidor não perder os eventos 119 e 120?",
        "options": [
          "O navegador reenvia o body do último GET",
          "O navegador reconecta com Last-Event-ID: 118",
          "O TCP retransmite os eventos perdidos depois da reconexão",
          "O servidor muda para long polling"
        ],
        "why": "O EventSource reconecta sozinho e envia o último id que viu; o servidor repete tudo depois dele. Uma conexão TCP nova não consegue retransmitir dados da antiga."
      }
    ]
  },
  "websockets": {
    "title": "WebSockets",
    "summary": "Um app de chat de equipe mantém 50.000 conexões de mão dupla abertas: um upgrade HTTP, depois frames nos dois sentidos, pings para continuar vivo e reconexões cuidadosas quando um servidor é trocado.",
    "nodes": {
      "ben": {
        "label": "Notebook do Ben",
        "sub": "aba do chat aberta"
      },
      "ana": {
        "label": "Celular da Ana",
        "sub": "mesmo canal"
      },
      "lb": {
        "label": "Load balancer",
        "sub": "um socket, um servidor"
      },
      "ws1": {
        "label": "Servidor de chat A",
        "sub": "25.000 sockets abertos"
      },
      "ws2": {
        "label": "Servidor de chat A'",
        "sub": "versão nova, vazio"
      }
    },
    "edges": {
      "b-l": "GET + Upgrade",
      "a-l": "socket",
      "l-1": "mesmo socket",
      "l-2": "reconecta"
    },
    "steps": [
      {
        "title": "Começa como uma requisição HTTP",
        "text": [
          "O Ben abre o chat. O navegador dele envia um GET comum com <code>Upgrade: websocket</code>, pedindo para trocar de protocolo nesta conexão.",
          "O servidor concorda com <b>101 Switching Protocols</b>. Daí em diante a conexão TCP não é mais HTTP: ela leva frames WebSocket."
        ],
        "metrics": [
          {
            "label": "Sockets abertos",
            "value": "50.000"
          },
          {
            "label": "Por servidor",
            "value": "25.000"
          }
        ],
        "flows": [
          "Upgrade",
          "Upgrade",
          "101",
          "101"
        ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Agora os dois lados falam quando quiserem",
        "text": [
          "O Ben digita \"deploy feito?\". Isso viaja como um pequeno <b>frame</b>, com só 2–14 bytes de header, sem requisição nova.",
          "O servidor o empurra direto pelo socket aberto da Ana. Nenhum lado precisa perguntar antes: o canal é de mão dupla."
        ],
        "labels": {
          "b-l": "frames"
        },
        "flows": [
          "frame",
          "frame",
          "push",
          "push"
        ],
        "callout": "Ben: deploy feito?"
      },
      {
        "title": "Sockets calados são cortados, então faça ping",
        "text": [
          "A Ana lê, mas não diz nada por minutos. Caixas NAT e proxies derrubam conexões que parecem ociosas, muitas vezes depois de uns 60 s, e nenhuma ponta é avisada.",
          "Então o servidor envia um frame de <b>ping</b> a cada 30 s e o celular responde com um pong. O tráfego mantém o caminho aberto e prova que o outro lado está vivo."
        ],
        "metrics": [
          {
            "label": "Ping a cada",
            "value": "30 s"
          },
          {
            "label": "Corte por ócio",
            "value": "~60 s"
          }
        ],
        "flows": [
          "ping",
          "ping",
          "pong",
          "pong"
        ]
      },
      {
        "title": "Cada socket fica preso a um servidor",
        "text": [
          "Hora de fazer deploy do servidor A. Seus 25.000 sockets vivem nessa máquina; o load balancer não consegue movê-los para outra.",
          "Então o A faz <b>drain</b>: para de aceitar sockets novos e envia a cada cliente um frame Close (código 1001, \"going away\"). Uma cópia nova, o A', está pronta."
        ],
        "subs": {
          "ws1": "em drain"
        },
        "metrics": [
          {
            "label": "Clientes a mover",
            "value": "25.000"
          }
        ],
        "flows": [
          "Close 1001",
          "Close",
          "Close"
        ]
      },
      {
        "title": "Reconecte com backoff e jitter",
        "text": [
          "Se 25.000 clientes reconectam no mesmo segundo, o A' é inundado. Cada cliente espera um tempo aleatório de 0–5 s antes de reconectar, e dobra esse limite a cada falha: 10 s, 20 s…",
          "Isso é <b>exponential backoff com jitter</b>. As reconexões se espalham e o A' enche suavemente."
        ],
        "takeaway": "Sockets de vida longa precisam de keepalives, drains graciosos e reconexões com jitter.",
        "subs": {
          "ws2": "25.000 sockets abertos",
          "ws1": "vazio, pode parar"
        },
        "labels": {
          "a-l": "reconecta",
          "b-l": "reconecta"
        },
        "metrics": [
          {
            "label": "Todos juntos",
            "value": "25.000 / s"
          },
          {
            "label": "Com jitter",
            "value": "~5.000 / s"
          }
        ],
        "flows": [
          "retry +0,4 s",
          "retry +1,7 s",
          "Upgrade"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um chat WebSocket funciona no escritório, mas celulares em dados móveis param de receber mensagens em silêncio depois de um minuto quieto. Qual a correção mais provável?",
        "options": [
          "Mudar o servidor para HTTP/2",
          "Enviar frames de ping/pong a cada 20–30 s",
          "Usar uma janela TCP maior",
          "Abrir um socket novo para cada mensagem"
        ],
        "why": "Um middlebox derrubou a conexão ociosa sem avisar nenhum lado. Pings regulares a mantêm ativa e revelam rápido os pares mortos."
      },
      {
        "q": "Por que os clientes adicionam jitter aleatório ao atraso de reconexão?",
        "options": [
          "Para deixar o handshake WebSocket mais seguro",
          "Para que milhares de clientes cortados no mesmo momento não reconectem todos no mesmo instante",
          "Porque navegadores bloqueiam reconexões antes de 5 s",
          "Para manter a conexão presa ao servidor antigo"
        ],
        "why": "Clientes desconectados juntos tentariam juntos. A aleatoriedade espalha a manada no tempo, para o servidor novo não cair."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Fazendo streaming de uma resposta, e backpressure",
    "summary": "Um servidor faz streaming de um arquivo de 4 GB para um celular que lê 2 MB/s; sem backpressure a memória dele sobe para 2 GB, com backpressure a memória fica estável.",
    "nodes": {
      "file": {
        "label": "Arquivo de backup",
        "sub": "4 GB · disco 500 MB/s"
      },
      "app": {
        "label": "Servidor de download",
        "sub": "memória: 50 MB"
      },
      "buf": {
        "label": "Buffer do socket",
        "sub": "kernel · ~4 MB"
      },
      "ana": {
        "label": "Celular da Ana",
        "sub": "lê 2 MB/s no 4G"
      }
    },
    "edges": {
      "f-a": "lê 64 KB",
      "a-b": "escreve",
      "b-p": "dados",
      "p-b": "ACKs",
      "b-a": "cheio: espere"
    },
    "steps": [
      {
        "title": "Envie o body pedaço por pedaço",
        "text": [
          "A Ana baixa um backup de 4 GB. O servidor nunca o carrega inteiro: lê 64 KB, escreve no socket, lê o próximo pedaço. Isso é <b>streaming</b>.",
          "O HTTP/1.1 usa chunked transfer quando o tamanho ainda não é conhecido (os tokens de um modelo de IA); o HTTP/2 envia frames DATA. A mesma ideia."
        ],
        "metrics": [
          {
            "label": "Arquivo",
            "value": "4 GB"
          },
          {
            "label": "Memória do servidor",
            "value": "50 MB"
          }
        ],
        "flows": [
          "chunk",
          "chunk",
          "chunk"
        ]
      },
      {
        "title": "O leitor é 250× mais lento",
        "text": [
          "O disco dá 500 MB/s; o celular da Ana no 4G recebe 2 MB/s. A <b>janela de recepção</b> do TCP diz ao servidor quanto mais o celular pode aceitar.",
          "Logo a janela está cheia e o buffer do socket no kernel, de alguns MB, também. Os dados só saem tão rápido quanto a Ana lê."
        ],
        "subs": {
          "buf": "kernel · 4 MB, cheio"
        },
        "metrics": [
          {
            "label": "Disco",
            "value": "500 MB/s"
          },
          {
            "label": "Celular",
            "value": "2 MB/s"
          }
        ],
        "flows": [
          "segmento",
          "janela: 0"
        ]
      },
      {
        "title": "Ignore isso, e a memória explode",
        "text": [
          "Um servidor ingênuo continua lendo o arquivo mesmo assim e põe cada pedaço que não consegue enviar numa <b>fila sem limite</b> na própria memória.",
          "Quatro segundos depois, 2 GB estão esperando na RAM. Dez downloads lentos como o da Ana e o processo fica sem memória e é morto."
        ],
        "subs": {
          "app": "memória: 2 GB na fila"
        },
        "metrics": [
          {
            "label": "Memória do servidor",
            "value": "2 GB"
          },
          {
            "label": "10 usuários assim",
            "value": "sem memória"
          }
        ],
        "flows": [
          "chunk",
          "bloqueado"
        ],
        "callout": "fila: 32.000 chunks e crescendo"
      },
      {
        "title": "Backpressure: o buffer cheio diz \"espere\"",
        "text": [
          "A solução é <b>backpressure</b>. Quando o buffer do socket está cheio, uma escrita bloqueia ou devolve \"agora não\" (no Node, <code>write()</code> devolve false).",
          "O servidor obedece: para de ler o arquivo até o buffer esvaziar. Nada se acumula na memória dele."
        ],
        "subs": {
          "app": "memória: 50 MB, pausado"
        },
        "metrics": [
          {
            "label": "Memória do servidor",
            "value": "50 MB"
          }
        ],
        "flows": [
          "pausa"
        ]
      },
      {
        "title": "O leitor mais lento dita o ritmo",
        "text": [
          "O celular da Ana lê, os ACKs abrem a janela, o buffer esvazia e o servidor lê os próximos 64 KB. A cadeia inteira roda a 2 MB/s, <b>de ponta a ponta</b>.",
          "A mesma cadeia vale para um stream de tokens de IA: um cliente lento freia as escritas do servidor em vez de encher a memória dele."
        ],
        "takeaway": "Nunca faça buffer sem limite: quando o leitor é lento, pause quem escreve.",
        "subs": {
          "app": "memória: 50 MB, estável",
          "buf": "kernel · ~4 MB"
        },
        "labels": {
          "b-a": "esvaziou: vai"
        },
        "metrics": [
          {
            "label": "Memória do servidor",
            "value": "50 MB, estável"
          },
          {
            "label": "Velocidade",
            "value": "2 MB/s ponta a ponta"
          }
        ],
        "flows": [
          "janela aberta",
          "esvaziou",
          "chunk",
          "chunk"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um proxy lê de um backend rápido e escreve para clientes lentos. A memória dele cresce até ele cair. O que está faltando?",
        "options": [
          "Uma janela TCP inicial maior",
          "Backpressure: parar de ler do backend enquanto o socket do cliente está cheio",
          "Chunked transfer encoding",
          "Mais threads de trabalho"
        ],
        "why": "O proxy continua aceitando dados que não consegue repassar. Pausar o lado da leitura quando o lado da escrita está cheio mantém a memória limitada."
      }
    ]
  }
});
