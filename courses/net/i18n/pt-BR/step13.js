// Português (Brasil): lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "Túneis VPN: um pacote dentro de um pacote",
    "summary": "A Ana acessa a wiki do escritório de um café: o notebook dela embrulha cada pacote, criptografado, dentro de um pacote UDP para o servidor VPN do escritório, que o desembrulha lá dentro.",
    "nodes": {
      "ana": {
        "label": "Notebook da Ana",
        "sub": "IP do túnel 10.0.200.5"
      },
      "cafe": {
        "label": "Wi-Fi do café",
        "sub": "e a internet"
      },
      "vpn": {
        "label": "Servidor VPN",
        "sub": "203.0.113.30"
      },
      "wiki": {
        "label": "Wiki do escritório",
        "sub": "10.0.3.20"
      },
      "video": {
        "label": "video.example",
        "sub": "site público"
      }
    },
    "edges": {
      "a-c": "para 10.0.3.20",
      "v-w": "pacote interno"
    },
    "groups": {
      "office": "Rede do escritório 10.0.0.0/16"
    },
    "steps": [
      {
        "title": "Um endereço privado num café público",
        "text": [
          "A Ana trabalha de um café e precisa da wiki do escritório em 10.0.3.20. Esse é um <b>endereço privado</b>: só faz sentido dentro da rede do escritório.",
          "Enviado assim, o pacote não vai a lugar nenhum: nenhum router na internet leva tráfego para endereços 10.x."
        ],
        "flows": [
          "→ 10.0.3.20"
        ],
        "callout": "café: sem rota para 10.0.0.0/16, descartado"
      },
      {
        "title": "Embrulhe: criptografe e ponha num pacote UDP",
        "text": [
          "A VPN do notebook, aqui o WireGuard, pega o pacote inteiro, criptografa e o põe como payload de um novo pacote UDP para o servidor VPN, 203.0.113.30 porta 51820.",
          "Isso é um <b>túnel</b>: um pacote dentro de um pacote. O embrulho custa 60 bytes por pacote em IPv4."
        ],
        "labels": {
          "a-c": "UDP 51820"
        },
        "metrics": [
          {
            "label": "Overhead",
            "value": "+60 bytes"
          }
        ],
        "flows": [
          "embrulhado",
          "embrulhado"
        ],
        "callout": "externo: → 203.0.113.30 UDP · interno: criptografado"
      },
      {
        "title": "O que o café consegue ver",
        "text": [
          "A rede do café vê só o header externo: UDP da Ana para um servidor. Nem o endereço da wiki, nem as páginas, nem mesmo que é uma wiki.",
          "Ela ainda vê <b>metadados</b>: quando a Ana envia, quanto, e qual servidor VPN ela usa."
        ],
        "flows": [
          "████",
          "████"
        ],
        "callout": "o café vê: UDP → 203.0.113.30 · 1.480 bytes · ████"
      },
      {
        "title": "Desembrulhe dentro, responda pelo mesmo caminho",
        "text": [
          "O servidor VPN confere que o pacote veio da chave da Ana, descriptografa e encaminha o pacote interno, 10.0.200.5 → 10.0.3.20, para a rede do escritório.",
          "Para a wiki, a Ana parece uma máquina qualquer do escritório. A resposta é <b>encapsulada</b> de novo na saída."
        ],
        "flows": [
          "GET /wiki",
          "página",
          "embrulhado",
          "embrulhado"
        ]
      },
      {
        "title": "Tudo faz a volta pelo escritório",
        "text": [
          "Com um full tunnel, até o vídeo da Ana vai café → escritório → site de vídeo → escritório → café. Esse <b>hairpin</b> soma a viagem até o escritório nos dois sentidos.",
          "Um split tunnel manda só 10.0.0.0/16 pela VPN e deixa o resto ir direto. É mais rápido, mas o escritório deixa de ver ou filtrar esse tráfego."
        ],
        "takeaway": "Uma VPN embrulha cada pacote, criptografado, dentro de outro pacote para um servidor; quem está de fora só vê o embrulho.",
        "metrics": [
          {
            "label": "Direto",
            "value": "20 ms"
          },
          {
            "label": "Via escritório",
            "value": "65 ms"
          }
        ],
        "flows": [
          "vídeo",
          "vídeo",
          "vídeo"
        ]
      }
    ],
    "quiz": [
      {
        "q": "O Ben usa uma VPN full tunnel num hotel. O que a rede do hotel ainda consegue saber?",
        "options": [
          "Os sites que ele visita",
          "O endereço do servidor VPN e quantos dados ele envia",
          "As senhas dele",
          "Absolutamente nada"
        ],
        "why": "O header externo precisa ser legível para ser entregue, então o endereço do servidor VPN, os horários e os tamanhos ficam visíveis; os pacotes internos são criptografados."
      },
      {
        "q": "Por que é o servidor VPN, e não o notebook, que põe o pacote da Ana na rede do escritório?",
        "options": [
          "Porque ele fica dentro da rede do escritório, onde endereços 10.x são alcançáveis",
          "Porque o UDP só viaja um salto",
          "Porque o café bloqueia TCP",
          "Porque a wiki só aceita pacotes criptografados"
        ],
        "why": "Endereços privados 10.x só são alcançáveis de dentro. O túnel leva o pacote até uma máquina que está dentro, que o desembrulha e encaminha."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnets: VPNs em malha",
    "summary": "O notebook da Ana, o NAS de casa atrás de carrier-grade NAT e o celular no 4G entram numa única rede privada: um servidor de coordenação distribui as chaves, e os dispositivos se conectam direto, ou por um relay quando precisam.",
    "nodes": {
      "coord": {
        "label": "Servidor de coordenação",
        "sub": "chaves e endereços"
      },
      "laptop": {
        "label": "Notebook da Ana",
        "sub": "100.64.0.1 · café"
      },
      "nas": {
        "label": "NAS de casa",
        "sub": "100.64.0.2 · CGNAT"
      },
      "phone": {
        "label": "Celular da Ana",
        "sub": "100.64.0.3 · no 4G"
      },
      "relay": {
        "label": "Relay",
        "sub": "não lê os pacotes"
      }
    },
    "edges": {
      "c-l": "chaves",
      "c-n": "chaves",
      "l-n": "UDP direto",
      "p-r": "criptografado",
      "r-n": "criptografado"
    },
    "steps": [
      {
        "title": "Um servidor distribui chaves, não tráfego",
        "text": [
          "A Ana instala o mesmo cliente em três dispositivos. Cada um faz login num <b>servidor de coordenação</b>, que lhe dá um endereço privado como 100.64.0.2 e as chaves públicas dos outros.",
          "É só isso que ele faz. Ele nunca leva os dados em si."
        ],
        "metrics": [
          {
            "label": "Dispositivos",
            "value": "3"
          }
        ],
        "flows": [
          "chaves",
          "chaves",
          "chaves"
        ]
      },
      {
        "title": "Descubra seu endereço externo",
        "text": [
          "O NAS fica atrás de duas camadas de NAT: o router dela e o <b>CGNAT</b> do provedor. Ninguém de fora consegue abrir uma conexão com ele.",
          "Então cada dispositivo pergunta a um servidor STUN \"com que endereço você me vê?\" e informa esse endpoint ao servidor de coordenação, que o compartilha com os outros."
        ],
        "labels": {
          "c-l": "endpoints",
          "c-n": "endpoints"
        },
        "flows": [
          "meu endpoint",
          "NAS em 203.0.113.50:62001"
        ],
        "callout": "visto de fora como 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: os dois batem ao mesmo tempo",
        "text": [
          "O notebook e o NAS enviam pacotes UDP para o endpoint um do outro no mesmo instante. Cada NAT vê um pacote de saída e por isso deixa entrar a resposta correspondente.",
          "Esse <b>hole punching</b> abre um caminho direto. Nenhuma porta foi aberta à mão."
        ],
        "metrics": [
          {
            "label": "Caminho",
            "value": "direto"
          },
          {
            "label": "Ida e volta",
            "value": "12 ms"
          }
        ],
        "flows": [
          "toc",
          "toc",
          "olá"
        ]
      },
      {
        "title": "Nomes funcionam, e só as pontas leem",
        "text": [
          "A Ana abre <code>http://nas</code>. O cliente resolve nomes dentro da tailnet, então \"nas\" significa 100.64.0.2 onde quer que ela esteja.",
          "Os pacotes são criptografados com WireGuard <b>de ponta a ponta</b>, do notebook ao NAS. O servidor de coordenação nunca os vê, e não conseguiria lê-los se visse."
        ],
        "labels": {
          "l-n": "WireGuard"
        },
        "flows": [
          "GET /photos",
          "fotos"
        ],
        "callout": "vê chaves e endpoints, nunca seus arquivos"
      },
      {
        "title": "Quando o punching falha, relay",
        "text": [
          "A rede 4G do celular dá a cada destino novo uma porta externa diferente, então as batidas nunca se alinham e o buraco não abre.",
          "O cliente recorre a um <b>relay</b>. Ele repassa os pacotes ainda criptografados: mais lento, mas sempre funciona."
        ],
        "takeaway": "Uma tailnet: chaves centralizadas, caminhos diretos e criptografados através do NAT, um relay só quando preciso.",
        "metrics": [
          {
            "label": "Direto",
            "value": "12 ms"
          },
          {
            "label": "Via relay",
            "value": "45 ms"
          }
        ],
        "flows": [
          "lacrado",
          "lacrado"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Numa tailnet, o Ben copia um arquivo de 2 GB do notebook para o NAS. Por onde passam os dados do arquivo?",
        "options": [
          "Pelo servidor de coordenação",
          "Direto entre os dois dispositivos, ou por um relay se a travessia do NAT falhar",
          "Pelo CGNAT do provedor, descriptografados",
          "Por um servidor STUN"
        ],
        "why": "O servidor de coordenação só troca chaves e endpoints. Os dados vão de par a par, criptografados, recorrendo a um relay que não consegue lê-los."
      },
      {
        "q": "Por que os dois pares enviam pacotes ao mesmo tempo durante o hole punching?",
        "options": [
          "Para dobrar a banda",
          "Porque cada NAT só deixa entrar respostas a tráfego que saiu antes",
          "Para confundir atacantes",
          "Porque o UDP precisa de um three-way handshake"
        ],
        "why": "Um NAT descarta pacotes de entrada não solicitados. Enviar para fora primeiro faz o pacote do outro lado parecer uma resposta, então ele entra."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxies",
    "summary": "Um escritório de 200 pessoas manda seu tráfego web por um único proxy que faz cache, filtra, tunela HTTPS com CONNECT e só consegue ler HTTPS se todo notebook confiar na CA do próprio escritório.",
    "nodes": {
      "staff": {
        "label": "Equipe",
        "sub": "200 pessoas"
      },
      "proxy": {
        "label": "Forward proxy",
        "sub": "age pela equipe"
      },
      "news": {
        "label": "news.example",
        "sub": "HTTP simples"
      },
      "shop": {
        "label": "shop.example",
        "sub": "HTTPS"
      },
      "games": {
        "label": "games.example",
        "sub": "bloqueado pela política"
      },
      "ca": {
        "label": "CA do escritório",
        "sub": "instalada em todos os notebooks"
      },
      "git": {
        "label": "git.example",
        "sub": "SSH na porta 22"
      }
    },
    "edges": {
      "s-p": "tráfego web",
      "p-n": "GET",
      "p-s": "túnel TCP",
      "p-g": "bloqueado",
      "ca-p": "assina certs falsos",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Uma máquina busca para todos",
        "text": [
          "Todo navegador do escritório está configurado para enviar suas requisições a um único <b>forward proxy</b>. O proxy busca a página e a devolve.",
          "Ele age pelos clientes: news.example vê o endereço do proxy, nunca as 200 pessoas atrás dele."
        ],
        "metrics": [
          {
            "label": "Equipe",
            "value": "200"
          },
          {
            "label": "Endereços vistos",
            "value": "1"
          }
        ],
        "flows": [
          "GET news",
          "GET",
          "página",
          "página"
        ]
      },
      {
        "title": "Cache: baixe uma vez, sirva 200 vezes",
        "text": [
          "Segunda de manhã os 200 notebooks querem o mesmo update de 80 MB. O proxy o baixa uma vez e guarda uma cópia: um <b>cache</b>.",
          "As outras 199 requisições são servidas de dentro do escritório, rápido, sem tocar o link de internet."
        ],
        "subs": {
          "proxy": "cache: update.bin"
        },
        "metrics": [
          {
            "label": "Tráfego de internet",
            "value": "80 MB, não 16 GB"
          }
        ],
        "flows": [
          "80 MB, uma vez",
          "do cache"
        ]
      },
      {
        "title": "Filtro: alguns sites são proibidos",
        "text": [
          "A política do escritório bloqueia sites de jogos. Uma requisição para games.example nunca sai do prédio; o próprio proxy responde <b>403 Forbidden</b>.",
          "Ele também pode registrar quem pediu o quê, o que é parte do motivo de as empresas terem um."
        ],
        "subs": {
          "proxy": "filtro + cache"
        },
        "flows": [
          "GET games",
          "403"
        ]
      },
      {
        "title": "HTTPS: o CONNECT abre um túnel cego",
        "text": [
          "Para https://shop.example o navegador envia <code>CONNECT shop.example:443</code>. O proxy abre uma conexão TCP e daí em diante só copia bytes nos dois sentidos.",
          "O TLS roda dentro desse <b>túnel</b>, de ponta a ponta. O proxy sabe o nome do host, mas não as páginas, o carrinho ou a senha."
        ],
        "flows": [
          "CONNECT :443",
          "TCP aberto",
          "bytes TLS",
          "bytes TLS"
        ],
        "callout": "vê: shop.example:443 · não: /cart, senhas"
      },
      {
        "title": "Ler HTTPS exige a CA do próprio escritório",
        "text": [
          "Para inspecionar HTTPS, o proxy precisa terminar o TLS ele mesmo e mostrar ao notebook um certificado de shop.example que ele inventou.",
          "Isso só funciona porque a TI instalou uma <b>CA do escritório</b> em todo notebook, então o falso é aceito. Apps que fixam seus certificados o recusam."
        ],
        "subs": {
          "proxy": "lê HTTPS"
        },
        "labels": {
          "p-s": "segundo TLS"
        },
        "flows": [
          "cert p/ shop",
          "TLS ao proxy",
          "TLS novo"
        ],
        "callout": "emissor do certificado: CA do escritório"
      },
      {
        "title": "SOCKS: um proxy para qualquer TCP",
        "text": [
          "Proxies HTTP entendem requisições web. Um proxy <b>SOCKS5</b> trabalha um nível abaixo: o cliente informa um host e uma porta, e o SOCKS repassa qualquer conexão TCP até lá.",
          "Assim o <code>git push</code> do Ben por SSH para git.example na porta 22 pode usar a mesma saída."
        ],
        "takeaway": "Um forward proxy age pelos clientes: faz cache, filtra e tunela, e só vê dentro do HTTPS se você confiar na CA dele.",
        "subs": {
          "proxy": "age pela equipe"
        },
        "labels": {
          "s-p": "SOCKS5",
          "p-s": "túnel TCP"
        },
        "flows": [
          "SOCKS5: git.example:22",
          "bytes SSH"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Por um proxy de escritório que usa CONNECT (sem interceptação de TLS), o que o proxy consegue registrar quando a Ana visita https://bank.example/accounts?",
        "options": [
          "A URL completa /accounts",
          "Só que ela se conectou a bank.example na porta 443, e quantos dados passaram",
          "O saldo da conta dela",
          "Nada, nem o nome do host"
        ],
        "why": "O CONNECT nomeia o host e a porta, e então o TLS esconde tudo dentro do túnel: caminho, headers e conteúdo."
      },
      {
        "q": "Um proxy de empresa lê o tráfego HTTPS dos funcionários sem avisos no navegador. O que precisa ser verdade?",
        "options": [
          "O proxy tem as chaves privadas dos sites",
          "A CA da própria empresa é confiável nos notebooks",
          "Os sites usam HTTP/1.1",
          "O proxy usa SOCKS5"
        ],
        "why": "O proxy forja certificados na hora; os navegadores só os aceitam porque a CA da empresa foi instalada como confiável."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxies",
    "summary": "shop.example roda um web app, uma API e um app de admin atrás de um único endereço público: um reverse proxy termina o TLS, roteia por host e caminho, faz cache, limita a taxa e conta aos apps quem é o cliente de verdade.",
    "nodes": {
      "ana": {
        "label": "Navegador da Ana",
        "sub": "198.51.100.7"
      },
      "mallory": {
        "label": "Mallory",
        "sub": "900 requisições/s",
        "tag": "atacante"
      },
      "rp": {
        "label": "Reverse proxy",
        "sub": "203.0.113.10"
      },
      "web": {
        "label": "Web app",
        "sub": "10.0.1.11"
      },
      "api": {
        "label": "Serviço de API",
        "sub": "10.0.1.12"
      },
      "admin": {
        "label": "App de admin",
        "sub": "10.0.1.13"
      }
    },
    "edges": {
      "a-r": "HTTPS",
      "m-r": "enxurrada",
      "r-w": "/",
      "r-a": "/api",
      "r-d": "admin.shop.example"
    },
    "steps": [
      {
        "title": "Um endereço público, muitos apps",
        "text": [
          "shop.example são três apps em endereços privados 10.0.1.x. A internet só vê um: 203.0.113.10, um <b>reverse proxy</b>.",
          "Um forward proxy age pelos clientes; este age pelos servidores. A Ana fala com ele e nunca descobre o que há atrás."
        ],
        "metrics": [
          {
            "label": "IPs públicos",
            "value": "1"
          },
          {
            "label": "Apps atrás",
            "value": "3"
          }
        ],
        "flows": [
          "GET /"
        ]
      },
      {
        "title": "O TLS termina no proxy",
        "text": [
          "O certificado e a chave privada de shop.example ficam no proxy. Ele completa o handshake TLS com a Ana e descriptografa a requisição: ele <b>termina o TLS</b>.",
          "Os apps não precisam mais cuidar de certificados cada um; lá dentro, o proxy pode falar HTTP simples ou abrir uma nova conexão TLS."
        ],
        "flows": [
          "TLS hello",
          "certificado"
        ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Roteie por host e caminho",
        "text": [
          "Agora o proxy consegue ler a requisição, então ele escolhe o app. <code>/api/cart</code> vai para a API, todo o resto sob <code>/</code> para o web app.",
          "Requisições com <b>Host</b>: admin.shop.example vão para o app de admin, e só de endereços do escritório."
        ],
        "flows": [
          "GET /",
          "GET /api/cart",
          "Host: admin"
        ]
      },
      {
        "title": "Cache, compressão, rate limit",
        "text": [
          "O proxy responde o logo do seu cache e comprime as páginas com gzip, de 120 KB para 30 KB. E aplica um <b>rate limit</b> de 50 requisições por segundo por endereço.",
          "A Mallory envia 900 por segundo. Passado o limite, ela recebe <code>429 Too Many Requests</code> e os apps nunca veem o tráfego dela."
        ],
        "metrics": [
          {
            "label": "Tamanho da página",
            "value": "120 → 30 KB"
          },
          {
            "label": "Limite",
            "value": "50 / s por IP"
          }
        ],
        "flows": [
          "logo (cache)",
          "enxurrada",
          "429"
        ]
      },
      {
        "title": "Conte ao app quem é o cliente",
        "text": [
          "Toda requisição agora chega à API vinda do endereço do proxy, então o app registraria o proxy, não a Ana. O proxy adiciona <b>X-Forwarded-For</b>: 198.51.100.7 (ou o header padrão <code>Forwarded</code>).",
          "A mesma caixa pode espalhar as requisições entre muitas cópias de cada app: veja <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Espalhando a carga</a> em System Design."
        ],
        "takeaway": "Um reverse proxy age pelos servidores: um endereço, TLS, roteamento, cache e limites num só lugar.",
        "flows": [
          "GET /api/cart",
          "+ X-Forwarded-For"
        ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Um app atrás de um reverse proxy registra todo visitante como 10.0.0.2. Qual é a solução de sempre?",
        "options": [
          "Dar a cada app seu próprio IP público",
          "Ler o endereço do cliente no header X-Forwarded-For (ou Forwarded) que o proxy adiciona",
          "Desligar o TLS no proxy",
          "Usar um forward proxy no lugar"
        ],
        "why": "A conexão TCP do app vem do proxy. O proxy registra o endereço real do cliente num header em que o app pode confiar, desde que só o proxy alcance o app."
      },
      {
        "q": "Qual tarefa é de um reverse proxy, não de um forward proxy?",
        "options": [
          "Impedir funcionários de acessar sites de jogos",
          "Rotear /api para um serviço e / para outro",
          "Fazer cache de updates de software para um escritório",
          "Esconder quais sites um notebook visita"
        ],
        "why": "Um reverse proxy fica na frente dos servidores e decide qual deles trata uma requisição. As outras são tarefas do lado do cliente."
      }
    ]
  }
});
