// Português (Brasil): lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Endereços e sub-redes",
    "summary": "O notebook da Ana em 192.168.1.20/24 divide cada endereço numa parte de rede e numa parte de host, e usa isso para decidir: entregar direto ou passar o pacote ao router.",
    "nodes": {
      "o1": {
        "label": "192",
        "sub": "8 bits"
      },
      "o2": {
        "label": "168",
        "sub": "8 bits"
      },
      "o3": {
        "label": "1",
        "sub": "8 bits"
      },
      "o4": {
        "label": "20",
        "sub": "8 bits"
      },
      "mask": {
        "label": "/24 = máscara 255.255.255.0",
        "sub": "primeiros 24 bits: rede"
      },
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "tv": {
        "label": "Smart TV",
        "sub": "192.168.1.30"
      },
      "rtr": {
        "label": "Router de casa",
        "sub": "192.168.1.1 · gateway"
      },
      "srv": {
        "label": "shop.example",
        "sub": "203.0.113.10"
      }
    },
    "edges": {
      "a-t": "direto",
      "a-r": "ao gateway",
      "r-s": "internet"
    },
    "groups": {
      "home": "Rede de casa 192.168.1.0/24"
    },
    "steps": [
      {
        "title": "Um endereço IPv4 tem 32 bits",
        "text": [
          "O notebook da Ana tem o endereço <code>192.168.1.20</code>. É um único número de 32 bits, escrito como quatro pedaços de 8 bits (0–255) separados por pontos.",
          "Isso dá cerca de 4,3 bilhões de <b>endereços IPv4</b> possíveis."
        ],
        "metrics": [
          {
            "label": "Bits",
            "value": "32"
          },
          {
            "label": "Endereços",
            "value": "≈ 4,3 bilhões"
          }
        ]
      },
      {
        "title": "/24: a parte de rede e a parte de host",
        "text": [
          "O endereço vem com um <b>tamanho de prefixo</b>: <code>/24</code>. Os primeiros 24 bits (<code>192.168.1</code>) nomeiam a rede; os últimos 8 bits (<code>20</code>) nomeiam o dispositivo nela.",
          "A mesma divisão às vezes é escrita como máscara, 255.255.255.0."
        ],
        "subs": {
          "o1": "rede",
          "o2": "rede",
          "o3": "rede",
          "o4": "host"
        }
      },
      {
        "title": "Um /24 = 256 endereços",
        "text": [
          "Com 8 bits de host há 2⁸ = 256 endereços, de <code>.0</code> a <code>.255</code>. Esse bloco é uma <b>sub-rede</b>.",
          "<code>.0</code> nomeia a própria rede e <code>.255</code> é o broadcast da sub-rede, então sobram 254 para dispositivos."
        ],
        "subs": {
          "o4": ".0 – .255"
        },
        "metrics": [
          {
            "label": "Endereços",
            "value": "256"
          },
          {
            "label": "Hosts usáveis",
            "value": "254"
          }
        ]
      },
      {
        "title": "Mesma sub-rede: entregue direto",
        "text": [
          "A Ana manda um vídeo para a TV em <code>192.168.1.30</code>. O notebook dela compara os primeiros 24 bits: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Mesma sub-rede, então é um <b>vizinho</b>: o pacote vai direto pelo link local, sem router no meio."
        ],
        "subs": {
          "o1": "vs 192",
          "o2": "vs 168",
          "o3": "vs 1",
          "o4": "vs 30"
        },
        "flows": [
          "para .30"
        ],
        "callout": "192.168.1 = 192.168.1 → local"
      },
      {
        "title": "Outra sub-rede: envie ao gateway",
        "text": [
          "Agora a Ana abre shop.example em <code>203.0.113.10</code>. Os primeiros 24 bits são diferentes, então não está no link dela.",
          "O notebook passa o pacote ao seu <b>gateway padrão</b>, o router em <code>192.168.1.1</code>, que o encaminha rumo à internet."
        ],
        "takeaway": "Compare os bits de rede: mesma sub-rede → envie direto; diferente → envie ao gateway padrão.",
        "subs": {
          "o1": "vs 203",
          "o2": "vs 0",
          "o3": "vs 113",
          "o4": "vs 10"
        },
        "flows": [
          "para 203.0.113.10",
          null
        ],
        "callout": "203.0.113 ≠ 192.168.1 → gateway"
      }
    ],
    "quiz": [
      {
        "q": "Um notebook é 10.20.30.40/24. Qual endereço está na mesma sub-rede?",
        "options": [
          "10.20.31.40",
          "10.20.30.200",
          "10.21.30.40",
          "10.20.40.30"
        ],
        "why": "Com /24 os três primeiros números precisam bater: 10.20.30.x. Só 10.20.30.200 bate."
      },
      {
        "q": "Quantos dispositivos podem receber um endereço numa sub-rede /24?",
        "options": [
          "256",
          "255",
          "254",
          "24"
        ],
        "why": "8 bits de host dão 256 endereços, menos o endereço de rede (.0) e o broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: de um endereço IP a um endereço MAC",
    "summary": "O notebook da Ana sabe o endereço IP do router, mas precisa do MAC dele; o ARP pergunta ao link inteiro, guarda a resposta em cache e pode ser enganado pela Mallory.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "192.168.1.20"
      },
      "sw": {
        "label": "Switch de casa",
        "sub": "um link"
      },
      "rtr": {
        "label": "Router",
        "sub": "192.168.1.1 · 58:ef:68:00:00:01"
      },
      "mal": {
        "label": "Mallory",
        "sub": "192.168.1.66 · 02:66:66:66:66:66",
        "tag": "atacante"
      },
      "cache": {
        "label": "Cache ARP da Ana",
        "sub": "(vazio)"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Um endereço IP, mas nenhum MAC",
        "text": [
          "O notebook da Ana quer enviar um pacote para a internet, então ele vai ao gateway <code>192.168.1.1</code>.",
          "Mas no link os frames são endereçados por MAC. O notebook precisa do <b>endereço MAC</b> do router, e o cache dele está vazio."
        ],
        "callout": "próximo salto 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"Quem tem 192.168.1.1?\"",
        "text": [
          "O notebook faz broadcast de um <b>ARP request</b> para <code>ff:ff:ff:ff:ff:ff</code>: \"Quem tem 192.168.1.1? Avise 192.168.1.20.\"",
          "Todo dispositivo no link o recebe, inclusive a Mallory."
        ],
        "flows": [
          "quem tem .1?",
          null,
          null
        ]
      },
      {
        "title": "O dono responde",
        "text": [
          "Só o router tem <code>192.168.1.1</code>, então só ele responde, direto para a Ana: um <b>ARP reply</b> dizendo \"192.168.1.1 está em 58:ef:68:00:00:01\".",
          "A Mallory ignora o pedido."
        ],
        "flows": [
          ".1 está em 58:ef…",
          null
        ]
      },
      {
        "title": "Guarde em cache e envie",
        "text": [
          "O notebook guarda o par no seu <b>cache ARP</b>, em geral por alguns minutos, para não perguntar antes de cada pacote.",
          "Agora cada pacote para a internet vai num frame endereçado ao MAC do router."
        ],
        "takeaway": "ARP: pergunte por broadcast, guarde a resposta unicast em cache.",
        "subs": {
          "cache": "192.168.1.1 → 58:ef:68:00:00:01"
        },
        "flows": [
          "guarda",
          "frame p/ 58:ef…",
          null
        ]
      },
      {
        "title": "O ARP acredita em qualquer um",
        "text": [
          "O ARP não tem prova de quem está falando. A Mallory envia à Ana uma resposta não solicitada: \"192.168.1.1 está em 02:66:66:66:66:66\", e a repete a cada poucos segundos.",
          "O notebook da Ana sobrescreve o cache. Isso é <b>ARP spoofing</b>."
        ],
        "subs": {
          "cache": "192.168.1.1 → 02:66:66:66:66:66"
        },
        "flows": [
          ".1 está em 02:66…",
          null,
          "sobrescreve"
        ]
      },
      {
        "title": "A Mallory no meio",
        "text": [
          "Os frames da Ana agora vão para a Mallory, que os lê e repassa ao router de verdade, então nada parece quebrado: um <b>man-in-the-middle</b>.",
          "Defesas: switches que conferem respostas ARP com os registros do DHCP, e criptografia (HTTPS, VPN) para que o que ela vê seja ilegível."
        ],
        "takeaway": "O ARP confia em toda resposta no link, então qualquer um nele pode desviar seu tráfego.",
        "metrics": [
          {
            "label": "A Ana percebe",
            "value": "nada"
          }
        ],
        "flows": [
          "para 02:66…",
          null,
          "repassado"
        ]
      }
    ],
    "quiz": [
      {
        "q": "O notebook da Ana envia um pacote para shop.example em 203.0.113.10. De quem é o MAC que ele pergunta via ARP?",
        "options": [
          "De 203.0.113.10",
          "Do gateway padrão",
          "Do servidor DNS",
          "O seu próprio"
        ],
        "why": "203.0.113.10 não está na sub-rede dela, então o frame vai ao próximo salto, o gateway. O ARP só resolve endereços no link local."
      },
      {
        "q": "Por que a Mallory consegue envenenar o cache ARP da Ana?",
        "options": [
          "Respostas ARP são criptografadas com uma chave fraca",
          "O ARP não tem autenticação: hosts aceitam respostas de qualquer um no link",
          "A Mallory controla o servidor DNS",
          "O router encaminha ARP para a internet"
        ],
        "why": "O ARP foi feito para links confiáveis. Qualquer dispositivo pode alegar qualquer endereço IP, e a maioria dos hosts atualiza o cache quando avisada."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-prefix match",
    "summary": "Um router de ISP tem três rotas sobrepostas; para cada pacote ele escolhe a mais específica que bate e diminui o TTL do pacote em um.",
    "nodes": {
      "in": {
        "label": "Clientes",
        "sub": "pacotes chegam"
      },
      "rtr": {
        "label": "Router do ISP",
        "sub": "consulta cada pacote"
      },
      "up": {
        "label": "Upstream",
        "sub": "resto da internet"
      },
      "ca": {
        "label": "Core A",
        "sub": "todo o 10.x"
      },
      "br": {
        "label": "Filial B",
        "sub": "um escritório"
      },
      "r0": {
        "label": "0.0.0.0/0 → Upstream",
        "sub": "rota padrão"
      },
      "r8": {
        "label": "10.0.0.0/8 → Core A",
        "sub": "8 bits devem bater"
      },
      "r24": {
        "label": "10.1.2.0/24 → Filial B",
        "sub": "24 bits devem bater"
      }
    },
    "edges": {
      "i-r": "pacote"
    },
    "steps": [
      {
        "title": "Uma tabela com rotas sobrepostas",
        "text": [
          "Um router de ISP tem uma <b>tabela de encaminhamento</b>: blocos de endereços e para onde enviá-los. Estes três se sobrepõem: 10.1.2.0/24 fica dentro de 10.0.0.0/8, e /0 cobre tudo.",
          "Então um endereço pode bater em várias linhas. Qual vence?"
        ],
        "metrics": [
          {
            "label": "Rotas",
            "value": "3"
          }
        ]
      },
      {
        "title": "Pacote 1: só a padrão bate",
        "text": [
          "Chega um pacote para <code>198.51.100.7</code>. Não está em 10.x, então só <code>0.0.0.0/0</code> bate: a <b>rota padrão</b>, \"todo o resto\".",
          "Ele sai para o Upstream. O router também diminui o TTL de 64 para 63."
        ],
        "metrics": [
          {
            "label": "Bate",
            "value": "/0"
          }
        ],
        "flows": [
          "198.51.100.7",
          "TTL 63"
        ]
      },
      {
        "title": "Pacote 2: /8 vence /0",
        "text": [
          "Depois, <code>10.9.8.7</code>. Duas linhas batem: /0 e 10.0.0.0/8. O router fica com a de prefixo mais longo, /8, porque ela diz mais sobre onde esse endereço mora.",
          "Essa regra é o <b>longest-prefix match</b>."
        ],
        "metrics": [
          {
            "label": "Batem",
            "value": "/0, /8"
          },
          {
            "label": "Escolhida",
            "value": "/8"
          }
        ],
        "flows": [
          "10.9.8.7",
          "TTL 63"
        ]
      },
      {
        "title": "Pacote 3: a mais específica vence",
        "text": [
          "Por último, <code>10.1.2.50</code>. As três linhas batem. A /24 é a <b>mais específica</b>: 24 bits coincidem com o endereço.",
          "Ele vai para a Filial B, mesmo que a /8 também \"funcionasse\". É assim que um escritório pode ser recortado de um bloco maior."
        ],
        "takeaway": "De todas as rotas que batem, use a de prefixo mais longo.",
        "metrics": [
          {
            "label": "Batem",
            "value": "/0, /8, /24"
          },
          {
            "label": "Escolhida",
            "value": "/24"
          }
        ],
        "flows": [
          "10.1.2.50",
          "TTL 63"
        ]
      },
      {
        "title": "TTL: o contador de saltos",
        "text": [
          "Todo router diminui o <b>TTL</b> em um. Um pacote que chega com TTL 1 iria a 0, então o router o descarta e envia ao remetente uma mensagem ICMP \"time exceeded\".",
          "Isso mata pacotes presos num loop de roteamento. O traceroute usa isso de propósito para listar cada salto."
        ],
        "takeaway": "A cada salto: busca pelo prefixo mais longo, TTL − 1, encaminha (ou descarta em 0).",
        "subs": {
          "rtr": "TTL 1 → 0: descarta"
        },
        "metrics": [
          {
            "label": "Chegou com",
            "value": "TTL 1"
          },
          {
            "label": "Resultado",
            "value": "descartado"
          }
        ],
        "flows": [
          "TTL 1",
          "time exceeded"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Rotas: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. Para onde vai um pacote para 172.16.9.1?",
        "options": [
          "X",
          "Y",
          "Z",
          "É descartado"
        ],
        "why": "172.16.9.1 não está em 172.16.5.0/24, mas está em 172.16.0.0/12. Das duas que batem (/0 e /12), a /12 é mais longa."
      },
      {
        "q": "Um pacote sai com TTL 3. Ele está num loop de roteamento. O que acontece?",
        "options": [
          "Fica em loop para sempre",
          "Depois de 3 routers o TTL chega a 0; esse router o descarta e envia ICMP time exceeded",
          "O TCP do remetente o interrompe",
          "O primeiro router o descarta"
        ],
        "why": "Cada router subtrai 1; o que o leva a 0 o descarta, então loops não mantêm um pacote vivo."
      }
    ]
  }
});
