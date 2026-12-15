// Português (Brasil): lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "O DHCP te dá um endereço",
    "summary": "O notebook da Ana entra no Wi-Fi do café sem endereço; quatro mensagens DHCP (Discover, Offer, Request, Ack) lhe dão um endereço IP, máscara, gateway e servidor DNS por 24 horas.",
    "nodes": {
      "ana": {
        "label": "Notebook da Ana",
        "sub": "IP: nenhum (0.0.0.0)"
      },
      "srv": {
        "label": "Router do café",
        "sub": "servidor DHCP · 192.168.50.1"
      },
      "lease": {
        "label": "Lease",
        "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 h"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "No Wi-Fi, mas sem endereço",
        "text": [
          "A Ana entra no Wi-Fi do café. O notebook dela já pode enviar frames, mas não tem endereço IP, nem gateway, nem servidor DNS.",
          "Ele recebe tudo isso do <b>DHCP</b> (Dynamic Host Configuration Protocol), em geral rodando no router do café."
        ],
        "metrics": [
          {
            "label": "Endereço IP",
            "value": "nenhum"
          },
          {
            "label": "Gateway / DNS",
            "value": "desconhecido"
          }
        ]
      },
      {
        "title": "1. Discover: \"Tem algum servidor DHCP?\"",
        "text": [
          "O notebook não sabe a quem perguntar, então faz broadcast de um <b>DHCPDISCOVER</b> de 0.0.0.0 porta 68 para 255.255.255.255 porta 67.",
          "Ele inclui seu endereço MAC, para a resposta achar o caminho de volta."
        ],
        "flows": [
          "DISCOVER"
        ],
        "callout": "de 0.0.0.0:68 para 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Pode ficar com o .23\"",
        "text": [
          "O router escolhe um endereço livre do seu pool e envia um <b>DHCPOFFER</b>: 192.168.50.23, máscara /24, gateway 192.168.50.1, DNS 192.168.50.1, lease de 24 horas."
        ],
        "metrics": [
          {
            "label": "Pool",
            "value": ".20 – .200"
          }
        ],
        "flows": [
          "OFFER .23"
        ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 h"
      },
      {
        "title": "3. Request: \"Eu fico com ele\"",
        "text": [
          "O notebook responde com um <b>DHCPREQUEST</b> para 192.168.50.23, ainda em broadcast.",
          "O broadcast importa quando vários servidores DHCP fizeram ofertas: os que não foram escolhidos ouvem e devolvem suas ofertas ao pool."
        ],
        "flows": [
          "REQUEST .23"
        ]
      },
      {
        "title": "4. Ack: \"É seu por 24 horas\"",
        "text": [
          "O router registra o <b>lease</b> e confirma com um DHCPACK.",
          "O notebook se configura: endereço 192.168.50.23/24, gateway padrão .1, DNS .1. Quatro mensagens, bem menos de um segundo."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": {
          "ana": "IP: 192.168.50.23/24"
        },
        "metrics": [
          {
            "label": "Endereço IP",
            "value": "192.168.50.23"
          },
          {
            "label": "Lease",
            "value": "24 h"
          }
        ],
        "flows": [
          "registra",
          "ACK"
        ]
      },
      {
        "title": "Leases são renovados, ou expiram",
        "text": [
          "Um endereço é <b>emprestado</b>, não seu. Depois de 12 horas (metade do lease) o notebook pede direto ao router para estendê-lo: um Request, um Ack.",
          "Se a Ana vai embora e nunca renova, o lease acaba e o .23 volta ao pool para o próximo cliente."
        ],
        "takeaway": "O DHCP entrega endereço, máscara, gateway e DNS, com prazo.",
        "subs": {
          "lease": "192.168.50.23 · renovado · 24 h de novo"
        },
        "metrics": [
          {
            "label": "Renova em",
            "value": "12 h (50%)"
          }
        ],
        "flows": [
          "REQUEST (renova)",
          "ACK"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Por que a primeira mensagem DHCP é um broadcast?",
        "options": [
          "Para economizar bateria",
          "O notebook ainda não tem endereço e não sabe o endereço do servidor",
          "Broadcasts são criptografados",
          "Routers só respondem a broadcasts"
        ],
        "why": "Sem configuração IP, o único jeito de alcançar um servidor desconhecido no link é enviar para todos."
      },
      {
        "q": "Qual destes o DHCP normalmente NÃO dá a um notebook?",
        "options": [
          "Seu endereço IP e máscara",
          "Seu gateway padrão",
          "Seu servidor DNS",
          "Seu endereço MAC"
        ],
        "why": "O endereço MAC vem gravado na placa de rede. O DHCP fornece as configurações de nível IP: endereço, máscara, gateway e DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: muitos dispositivos atrás de um endereço",
    "summary": "Os cinco dispositivos de uma família dividem um endereço IPv4 público: o router de casa reescreve os endereços e portas de origem na saída, mantém uma tabela para mapear as respostas de volta e descarta o que não tem entrada.",
    "nodes": {
      "ana": {
        "label": "Notebook da Ana",
        "sub": "192.168.1.20"
      },
      "fam": {
        "label": "Mais 4 dispositivos",
        "sub": "celulares, TV, NAS .50"
      },
      "rtr": {
        "label": "Router de casa",
        "sub": "público 203.0.113.7"
      },
      "tbl": {
        "label": "Tabela NAT",
        "sub": "(vazia)"
      },
      "shop": {
        "label": "shop.example",
        "sub": "203.0.113.10:443"
      },
      "scan": {
        "label": "Alguém de fora",
        "sub": "um estranho escaneando"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "Cinco dispositivos, um endereço público",
        "text": [
          "Uma família tem cinco dispositivos online. O ISP lhes dá um único endereço IPv4 público, 203.0.113.7.",
          "Dentro de casa, os dispositivos usam <b>endereços privados</b> como 192.168.1.20. Eles se repetem em milhões de casas, então a internet não os roteia."
        ],
        "metrics": [
          {
            "label": "Dispositivos",
            "value": "5"
          },
          {
            "label": "IPv4 público",
            "value": "1"
          }
        ]
      },
      {
        "title": "Saída: reescreva a origem",
        "text": [
          "O notebook da Ana envia de 192.168.1.20:51000 para a loja. O router troca a origem pela sua: 203.0.113.7:40001.",
          "Ele anota o par na sua <b>tabela NAT</b>. Isso é tradução de endereço (e porta) de rede."
        ],
        "subs": {
          "tbl": "40001 ↔ 192.168.1.20:51000"
        },
        "flows": [
          "de .20:51000",
          "registra",
          "de 203.0.113.7:40001"
        ]
      },
      {
        "title": "As respostas são mapeadas de volta",
        "text": [
          "A loja responde para 203.0.113.7:40001; ela nunca vê o endereço privado da Ana. O router procura a porta 40001 na tabela.",
          "Ele reescreve o destino de volta para 192.168.1.20:51000 e o deixa entrar. Para os dois lados, simplesmente <b>funciona</b>."
        ],
        "flows": [
          "para 203.0.113.7:40001",
          "consulta",
          "para .20:51000"
        ]
      },
      {
        "title": "Todos dividem o endereço por porta",
        "text": [
          "Os celulares e a TV saem do mesmo jeito, cada conexão com sua própria porta pública: 40002, 40003 e assim por diante.",
          "Um endereço oferece cerca de 64.000 portas, de sobra para uma casa. A tabela tem uma entrada por <b>conexão</b>."
        ],
        "subs": {
          "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311"
        },
        "metrics": [
          {
            "label": "Entradas",
            "value": "3"
          },
          {
            "label": "Portas por IP",
            "value": "~64.000"
          }
        ],
        "flows": [
          "Ana",
          "TV, celulares",
          "tudo de 203.0.113.7"
        ]
      },
      {
        "title": "Entrada não solicitada: sem entrada, descartada",
        "text": [
          "Um estranho envia um pacote para 203.0.113.7 porta 22. Ninguém de dentro começou essa conversa, então a tabela <b>não tem entrada</b>.",
          "O router não sabe para qual dispositivo ele é, então o descarta. O NAT bloqueia novas conexões de entrada como efeito colateral."
        ],
        "flows": [
          "para :22",
          "sem match"
        ],
        "callout": "porta 22? sem entrada → descarta"
      },
      {
        "title": "Port forwarding: uma entrada fixa",
        "text": [
          "Para acessar o NAS da família de fora, eles adicionam um <b>port forward</b>: tudo que chega em 203.0.113.7:8080 vai para 192.168.1.50:80.",
          "Agora pacotes de entrada para a porta 8080 têm uma entrada, e entram."
        ],
        "takeaway": "O NAT reescreve endereços na saída e mantém uma tabela para as respostas; a entrada precisa de uma entrada correspondente.",
        "subs": {
          "tbl": "fixa: 8080 → 192.168.1.50:80",
          "scan": "Ana, do trabalho"
        },
        "flows": [
          "para :8080",
          "para .50:80"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Chega ao router de casa uma resposta para 203.0.113.7:40002. Como o router sabe qual dispositivo a recebe?",
        "options": [
          "Faz broadcast para todos os dispositivos",
          "Procura a porta 40002 na sua tabela NAT",
          "O pacote leva o endereço privado dentro",
          "Pergunta ao ISP"
        ],
        "why": "A porta pública foi atribuída quando o dispositivo enviou seu primeiro pacote; a tabela a mapeia de volta ao endereço e porta privados."
      },
      {
        "q": "Por que um estranho na internet não consegue abrir uma conexão com um notebook atrás de NAT (sem port forwarding)?",
        "options": [
          "Endereços privados são criptografados",
          "O router não tem entrada na tabela para uma conexão de entrada que ninguém de dentro começou",
          "Notebooks recusam todas as conexões",
          "O ISP bloqueia a porta 22 em todo lugar"
        ],
        "why": "Entradas NAT são criadas pelo tráfego de saída. Um pacote de entrada novo não bate com nada, então o router não consegue entregá-lo."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, e por que você não alcança seu servidor de casa",
    "summary": "O port forward da Ana para a câmera de casa não faz nada porque o ISP dela adiciona um segundo NAT; STUN e hole punching ainda deixam a câmera e o celular dela se conectarem direto.",
    "nodes": {
      "cam": {
        "label": "Câmera de casa",
        "sub": "192.168.1.50"
      },
      "home": {
        "label": "Router de casa",
        "sub": "WAN 100.64.12.34"
      },
      "cg": {
        "label": "CGNAT do ISP",
        "sub": "público 203.0.113.7"
      },
      "ana": {
        "label": "Celular da Ana",
        "sub": "no trabalho, 4G"
      },
      "stun": {
        "label": "Servidor STUN",
        "sub": "diz o que vê"
      }
    },
    "edges": {},
    "steps": [
      {
        "title": "O port forward que não faz nada",
        "text": [
          "A Ana configurou um <b>port forward</b> no router de casa: porta 8080 → a câmera. Do trabalho, o celular dela tenta se conectar ao endereço de casa.",
          "Nada responde. A regra do router de casa está certa, então onde o pacote morre?"
        ],
        "metrics": [
          {
            "label": "Câmera alcançável",
            "value": "não"
          }
        ],
        "flows": [
          "conectar?"
        ]
      },
      {
        "title": "O endereço \"público\" do seu router não é público",
        "text": [
          "O endereço externo do router de casa é 100.64.12.34. Ele está em 100.64.0.0/10, um bloco reservado para uso interno dos ISPs.",
          "O ISP ficou sem endereços IPv4, então põe milhares de casas atrás de um segundo NAT próprio: o <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [
          {
            "label": "Casas por IP público",
            "value": "dezenas"
          }
        ],
        "callout": "100.64.12.34: espaço compartilhado, não roteável"
      },
      {
        "title": "A entrada morre no primeiro NAT",
        "text": [
          "O pacote do celular chega ao endereço público do CGNAT. Ele não tem entrada na tabela para isso, e a Ana não pode adicionar uma: a caixa é do ISP.",
          "O pacote é descartado um NAT antes de o router de casa sequer vê-lo. O forward dela está <b>uma camada fundo demais</b>."
        ],
        "flows": [
          "para 203.0.113.7:8080"
        ],
        "callout": "sem entrada → descarta"
      },
      {
        "title": "A saída ainda funciona, pelos dois NATs",
        "text": [
          "Sair funciona. Quando a câmera envia um pacote, cada NAT adiciona uma entrada: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Respostas para <b>esse</b> endereço e porta públicos voltam para dentro. O truque é começar de dentro."
        ],
        "subs": {
          "cg": "203.0.113.7:62001 → casa"
        },
        "flows": [
          "de :5000",
          "de :41000"
        ]
      },
      {
        "title": "STUN: \"como eu pareço de fora?\"",
        "text": [
          "A câmera pergunta a um servidor <b>STUN</b> na internet: \"com que endereço e porta você me vê?\" Resposta: 203.0.113.7:62001.",
          "O celular faz o mesmo pelo NAT da sua própria operadora. O servidor do app da câmera passa a cada lado o endereço e a porta públicos do outro."
        ],
        "flows": [
          "quem sou eu?",
          "203.0.113.7:62001",
          "quem sou eu?"
        ]
      },
      {
        "title": "Hole punching: os dois enviam juntos",
        "text": [
          "Agora a câmera e o celular enviam pacotes para o endereço público um do outro <b>no mesmo instante</b>. Cada pacote de saída abre uma entrada no seu próprio NAT.",
          "Então, quando chega o pacote do outro lado, ele bate e entra: uma conexão direta. Se os NATs forem rígidos demais, os apps recorrem a um servidor de relay (TURN)."
        ],
        "takeaway": "Atrás de CGNAT ninguém consegue ligar para dentro; em vez disso, os dois lados ligam para fora ao mesmo tempo.",
        "metrics": [
          {
            "label": "Câmera alcançável",
            "value": "sim, direto"
          }
        ],
        "flows": [
          "punch",
          null,
          "vídeo",
          "punch"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Seu router mostra o endereço WAN 100.72.5.9. O que isso te diz?",
        "options": [
          "Você tem um endereço IPv4 público",
          "Seu ISP usa CGNAT: você está atrás de um segundo NAT",
          "Seu router está mal configurado",
          "Você está em IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) é espaço de endereços compartilhado para carrier-grade NAT, então o ISP traduz de novo antes da internet."
      },
      {
        "q": "Por que o hole punching precisa que os dois lados enviem mais ou menos ao mesmo tempo?",
        "options": [
          "Para dobrar a velocidade",
          "O pacote de saída de cada lado cria a entrada NAT que deixa o pacote do outro lado entrar",
          "Servidores STUN só respondem a pares",
          "Para criptografar a conexão"
        ],
        "why": "NATs só aceitam pacotes de entrada que batem com uma entrada criada pelo tráfego de saída, então cada lado precisa enviar primeiro para abrir sua própria porta."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: por quê, e o que muda",
    "summary": "Um ISP dá a uma casa um /56 de IPv6; cada dispositivo configura seu próprio endereço global com SLAAC, o NAT desaparece, e o firewall do router ainda precisa bloquear tráfego não convidado.",
    "nodes": {
      "isp": {
        "label": "ISP",
        "sub": "distribui /56s"
      },
      "rtr": {
        "label": "Router de casa",
        "sub": "esperando um prefixo"
      },
      "ana": {
        "label": "Notebook da Ana",
        "sub": "ainda sem IPv6"
      },
      "srv": {
        "label": "shop.example",
        "sub": "2001:db8:5::10"
      },
      "scan": {
        "label": "Estranho",
        "sub": "tenta conectar"
      }
    },
    "edges": {
      "i-r": "prefixo"
    },
    "steps": [
      {
        "title": "O IPv4 acabou",
        "text": [
          "O IPv4 tem endereços de 32 bits, cerca de 4,3 bilhões, e os registros regionais distribuíram seus últimos blocos livres entre 2011 e 2019. NAT e CGNAT são os remendos.",
          "O <b>IPv6</b> usa endereços de 128 bits: cerca de 3,4 × 10³⁸, o bastante para nunca mais racionar."
        ],
        "metrics": [
          {
            "label": "IPv4",
            "value": "2³² ≈ 4,3 × 10⁹"
          },
          {
            "label": "IPv6",
            "value": "2¹²⁸ ≈ 3,4 × 10³⁸"
          }
        ]
      },
      {
        "title": "O ISP dá à casa um /56",
        "text": [
          "Em vez de um endereço, o ISP delega um bloco inteiro ao router de casa: <code>2001:db8:4a00:1200::/56</code>.",
          "O router pode cortá-lo em 256 <b>sub-redes /64</b>, uma por rede da casa. Cada /64 sozinha tem 2⁶⁴ endereços."
        ],
        "subs": {
          "rtr": "2001:db8:4a00:1200::/56"
        },
        "metrics": [
          {
            "label": "Sub-redes da casa",
            "value": "256 × /64"
          }
        ],
        "flows": [
          "/56"
        ]
      },
      {
        "title": "SLAAC: dispositivos se configuram sozinhos",
        "text": [
          "O router anuncia \"este link é <code>2001:db8:4a00:1201::/64</code>\" num router advertisement. O notebook da Ana adiciona seu próprio interface ID de 64 bits, em geral aleatório.",
          "Isso é o <b>SLAAC</b> (stateless address autoconfiguration): nenhum servidor DHCP necessário."
        ],
        "subs": {
          "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14"
        },
        "flows": [
          "prefixo …:1201::/64"
        ]
      },
      {
        "title": "Todo dispositivo é endereçável globalmente",
        "text": [
          "O endereço do notebook é <b>global</b>: a loja vê exatamente esse endereço, e as respostas voltam direto. Sem tradução, sem tabela NAT.",
          "Dois dispositivos podem se conectar direto, sem STUN nem truques de hole punching."
        ],
        "metrics": [
          {
            "label": "NAT",
            "value": "nenhum"
          }
        ],
        "flows": [
          "de …:7b14",
          "mesmo endereço",
          "resposta"
        ]
      },
      {
        "title": "Mas você ainda precisa de um firewall",
        "text": [
          "Sem NAT, nada impede um estranho de enviar para o endereço do notebook. Por isso routers de casa rodam um <b>firewall stateful</b>: respostas a conexões iniciadas dentro são permitidas, novas conexões de entrada são bloqueadas por padrão."
        ],
        "takeaway": "O NAT nunca foi um recurso de segurança; o firewall é.",
        "subs": {
          "rtr": "firewall: entrada bloqueada"
        },
        "flows": [
          "para …:7b14"
        ],
        "callout": "não responde a nada → bloqueia"
      },
      {
        "title": "Dual stack: os dois ao mesmo tempo",
        "text": [
          "A mudança é gradual. A maioria dos dispositivos roda <b>dual stack</b>: um endereço IPv4 e um IPv6 lado a lado.",
          "O DNS devolve os dois (registros A e AAAA), e o dispositivo prefere IPv6 quando funciona. Hoje uma boa parte do tráfego para grandes sites, perto da metade, já vai por IPv6."
        ],
        "takeaway": "IPv6: endereços enormes, autoconfiguração, sem NAT; mantenha o firewall; rode os dois por enquanto.",
        "subs": {
          "rtr": "IPv6 /56 + IPv4 NAT",
          "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20"
        },
        "flows": [
          "IPv6",
          "IPv4 (NAT)"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Uma casa recebe um prefixo IPv6 /56. Quantas sub-redes /64 ela pode criar?",
        "options": [
          "8",
          "56",
          "256",
          "65.536"
        ],
        "why": "De /56 para /64 são mais 8 bits: 2⁸ = 256 sub-redes."
      },
      {
        "q": "Com IPv6 e sem NAT, o que impede estranhos de se conectarem ao seu notebook?",
        "options": [
          "Nada; endereços IPv6 são secretos",
          "O firewall stateful do router, que bloqueia novas conexões de entrada por padrão",
          "O SLAAC os rejeita",
          "Endereços IPv6 são longos demais para escanear, então não é preciso proteção"
        ],
        "why": "Todo dispositivo é alcançável em princípio; um firewall que só permite respostas a conexões de saída é o que mantém o tráfego não convidado de fora."
      }
    ]
  }
});
