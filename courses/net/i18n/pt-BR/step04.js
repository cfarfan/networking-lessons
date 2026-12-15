// Português (Brasil): lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector e count to infinity",
    "summary": "Quatro routers em fila contam aos vizinhos \"alcanço X em N saltos\"; quando o link de X falha, dois deles ficam rebatendo notícias velhas até a contagem chegar a 16.",
    "nodes": {
      "x": {
        "label": "Rede X",
        "sub": "10.1.0.0/16"
      },
      "r1": {
        "label": "R1",
        "sub": "X: 1 salto (direto)"
      },
      "r2": {
        "label": "R2",
        "sub": "X: ?"
      },
      "r3": {
        "label": "R3",
        "sub": "X: ?"
      },
      "r4": {
        "label": "R4",
        "sub": "X: ?"
      },
      "rule": {
        "label": "Split horizon",
        "sub": "nunca conte a um vizinho uma rota que aprendeu com ele"
      }
    },
    "edges": {
      "x-1": "link"
    },
    "steps": [
      {
        "title": "Cada router só conhece os vizinhos",
        "text": [
          "Quatro routers estão em fila. O R1 está ligado à Rede X; os outros nunca ouviram falar dela.",
          "No roteamento <b>distance vector</b> (o RIP é o clássico), cada router avisa os vizinhos periodicamente: \"alcanço X em N saltos\"."
        ],
        "metrics": [
          {
            "label": "Atualiza a cada",
            "value": "30 s (RIP)"
          }
        ]
      },
      {
        "title": "A notícia anda um salto por rodada",
        "text": [
          "O R1 diz ao R2 \"X em 1\". O R2 soma um salto para si: \"X em 2, via R1\", e conta ao R3, que conta ao R4.",
          "Nenhum router vê a rede inteira. Cada um confia na <b>distância do vizinho</b> e soma 1."
        ],
        "subs": {
          "r2": "X: 2 via R1",
          "r3": "X: 3 via R2",
          "r4": "X: 4 via R3"
        },
        "flows": [
          "X em 1",
          "X em 2",
          "X em 3"
        ]
      },
      {
        "title": "O link para X falha",
        "text": [
          "O cabo entre o R1 e X é cortado. O R1 marca X como inalcançável.",
          "Mas antes que o R1 possa avisar, chega a atualização periódica do R2: \"X em 2\". O R1 não sabe que essa rota passa por ele mesmo, então acredita: X em 3, via R2. Nasce um <b>loop de roteamento</b>."
        ],
        "subs": {
          "r1": "X: 3 via R2 (errado)"
        },
        "flows": [
          "X em 2"
        ],
        "callout": "X sumiu… ah, o R2 tem em 2!"
      },
      {
        "title": "A má notícia sobe: 3, 4, 5…",
        "text": [
          "O R1 diz ao R2 \"X em 3\". A rota do R2 era via R1, então ele atualiza: X em 4. O R1 ouve 4 e vai para 5, e assim por diante.",
          "Pacotes para X ficam num pingue-pongue entre R1 e R2 o tempo todo. Isso é o <b>count to infinity</b>."
        ],
        "subs": {
          "r1": "X: 5 via R2",
          "r2": "X: 6 via R1",
          "r3": "X: 7 via R2",
          "r4": "X: 8 via R3"
        },
        "metrics": [
          {
            "label": "Saltos",
            "value": "3 → 4 → 5 …"
          }
        ],
        "flows": [
          "X em 3",
          "X em 4",
          "X em 5"
        ]
      },
      {
        "title": "16 significa \"inalcançável\"",
        "text": [
          "O RIP para a subida com um teto: 16 saltos contam como <b>infinito</b>. Quando a contagem chega a 16, todos finalmente descartam a rota.",
          "Com atualizações a cada 30 segundos, chegar lá pode levar minutos. É também por isso que o RIP só serve para redes com menos de 16 saltos de ponta a ponta."
        ],
        "subs": {
          "r1": "X: 16 = inalcançável",
          "r2": "X: 16 = inalcançável",
          "r3": "X: 16 = inalcançável",
          "r4": "X: 16 = inalcançável"
        },
        "metrics": [
          {
            "label": "Infinito (RIP)",
            "value": "16"
          },
          {
            "label": "Tempo p/ concordar",
            "value": "minutos"
          }
        ],
        "flows": [
          "X em 16",
          null,
          null
        ]
      },
      {
        "title": "Split horizon acaba com o pingue-pongue",
        "text": [
          "A solução para esse caso: <b>split horizon</b>. O R2 aprendeu X com o R1, então nunca anuncia X de volta ao R1 (ou, com poison reverse, envia \"X em 16\").",
          "Quando o link falha, o R1 não ouve nada de volta, mantém X inalcançável, e a má notícia se espalha de uma vez."
        ],
        "takeaway": "Distance vector é simples, mas demora a ouvir más notícias; split horizon e um máximo de 16 mantêm os loops curtos.",
        "subs": {
          "r1": "X: inalcançável",
          "r2": "X: inalcançável",
          "r3": "X: inalcançável",
          "r4": "X: inalcançável"
        },
        "flows": [
          "X inalcançável",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "No roteamento distance vector, o que um router envia aos vizinhos?",
        "options": [
          "Um mapa de todos os links da rede",
          "Sua lista de destinos e quantos saltos precisa para chegar a cada um",
          "Só as rotas que mudaram, por flooding para todos os routers",
          "Os pacotes que não conseguiu entregar"
        ],
        "why": "Cada router compartilha sua própria distância até cada destino (seu \"vetor\") só com os vizinhos diretos."
      },
      {
        "q": "O R2 aprendeu sua rota para X com o R1. Com split horizon, o que o R2 diz ao R1 sobre X?",
        "options": [
          "Sua distância total até X",
          "Nada (ou \"X em 16\" com poison reverse)",
          "A distância do próprio R1 mais um",
          "Que X mudou de lugar"
        ],
        "why": "Anunciar uma rota de volta ao router com quem você a aprendeu é o que deixa os dois rebaterem notícias velhas; o split horizon suprime isso."
      }
    ]
  },
  "link-state": {
    "title": "Link state: todos recebem o mapa",
    "summary": "Cinco routers fazem flooding dos custos dos seus próprios links até todos terem o mesmo mapa, e então cada um roda Dijkstra; quando um link falha, refazem o flooding e recalculam em instantes.",
    "nodes": {
      "a": {
        "label": "Router A",
        "sub": "conhece: B 2, C 5"
      },
      "b": {
        "label": "Router B",
        "sub": "conhece: A, C, D"
      },
      "c": {
        "label": "Router C",
        "sub": "conhece: A, B, E"
      },
      "d": {
        "label": "Router D",
        "sub": "conhece: B, E"
      },
      "e": {
        "label": "Router E",
        "sub": "conhece: C, D"
      }
    },
    "edges": {
      "ab": "2",
      "ac": "5",
      "bc": "1",
      "bd": "3",
      "de": "2",
      "ce": "6"
    },
    "steps": [
      {
        "title": "Cada router conhece seus links",
        "text": [
          "Cinco routers numa rede de empresa. Cada link tem um <b>custo</b>, definido pelo admin: menor significa mais rápido ou mais barato.",
          "No começo, cada router só conhece os próprios links. O router A sabe: B com custo 2, C com custo 5."
        ],
        "metrics": [
          {
            "label": "Routers",
            "value": "5"
          },
          {
            "label": "Links",
            "value": "6"
          }
        ]
      },
      {
        "title": "Espalhe seus links para todos",
        "text": [
          "Cada router empacota seus links num <b>link-state advertisement</b> (LSA) e o envia aos vizinhos, que o repassam sem mudanças aos deles.",
          "O LSA do A, \"A–B 2, A–C 5\", chega a todos os routers em milissegundos."
        ],
        "flows": [
          "LSA do A",
          null,
          null,
          null
        ]
      },
      {
        "title": "Todos têm o mesmo mapa",
        "text": [
          "Depois que o LSA de cada router se espalha, os cinco têm o mesmo <b>banco de dados link-state</b>: 5 routers, 6 links, todos os custos.",
          "Diferente do distance vector, ninguém depende da opinião de um vizinho; cada um vê o quadro inteiro."
        ],
        "takeaway": "Link state: compartilhe fatos sobre seus links e deixe cada um calcular.",
        "subs": {
          "a": "mapa: 5 routers, 6 links",
          "b": "mapa: 5 routers, 6 links",
          "c": "mapa: 5 routers, 6 links",
          "d": "mapa: 5 routers, 6 links",
          "e": "mapa: 5 routers, 6 links"
        }
      },
      {
        "title": "Cada um roda Dijkstra no mapa",
        "text": [
          "O router A roda o <b>algoritmo de Dijkstra</b>: expande os caminhos mais baratos a partir de si. Para chegar a E: A–B–D–E custa 2 + 3 + 2 = 7, mais barato que A–B–C–E (9) ou A–C–E (11).",
          "O A envia os pacotes para E ao B. Cada router calcula sua própria árvore do mesmo jeito."
        ],
        "subs": {
          "a": "para E: via B · custo 7"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "custo 7"
          }
        ],
        "flows": [
          "para E",
          null,
          null
        ]
      },
      {
        "title": "Um link falha: flooding de novo",
        "text": [
          "O link B–D cai. B e D percebem em um segundo e espalham LSAs novos sem esse link.",
          "Cada router atualiza o mapa e roda Dijkstra de novo. Não há vai e vem lento: os fatos chegam e a conta é refeita. Essa recuperação rápida se chama <b>convergência</b>."
        ],
        "subs": {
          "a": "mapa: 5 routers, 5 links",
          "b": "mapa: 5 routers, 5 links",
          "c": "mapa: 5 routers, 5 links",
          "d": "mapa: 5 routers, 5 links",
          "e": "mapa: 5 routers, 5 links"
        },
        "flows": [
          "B–D caiu",
          null,
          "B–D caiu",
          null
        ]
      },
      {
        "title": "Um novo melhor caminho, em instantes",
        "text": [
          "O novo caminho mais curto do A até E é A–B–C–E: 2 + 1 + 6 = 9. O tráfego muda assim que os LSAs novos chegam.",
          "É assim que o <b>OSPF</b> funciona dentro da maioria das redes de empresas e ISPs."
        ],
        "takeaway": "Espalhe fatos dos links, calcule caminhos mais curtos localmente, espalhe de novo quando algo muda: rápido e sem loops quando os mapas concordam.",
        "subs": {
          "a": "para E: via B · custo 9"
        },
        "metrics": [
          {
            "label": "A → E",
            "value": "custo 9"
          },
          {
            "label": "Recuperação",
            "value": "< 1 s típico"
          }
        ],
        "flows": [
          "para E",
          null,
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "O que um router link-state envia nos seus anúncios?",
        "options": [
          "Sua distância até cada destino",
          "O custo de cada um dos seus links, por flooding para todos os routers",
          "Sua tabela de roteamento completa, só para os vizinhos",
          "Só o caminho mais curto que calculou"
        ],
        "why": "Cada router descreve só os próprios links; o flooding leva isso a todos, e cada um monta o mapa completo e roda Dijkstra sozinho."
      },
      {
        "q": "Links: A–B 1, B–E 8, A–C 4, C–E 3. Qual é o caminho mais barato do A até E?",
        "options": [
          "A–B–E, custo 9",
          "A–C–E, custo 7",
          "A–B–C–E",
          "Custam o mesmo"
        ],
        "why": "A–C–E = 4 + 3 = 7 vence A–B–E = 1 + 8 = 9. Dijkstra compara o custo total do caminho, não o primeiro salto."
      }
    ]
  },
  "bgp": {
    "title": "BGP: como as redes se alcançam",
    "summary": "Um banco anuncia seu /24 com BGP, o ISP da Ana escolhe um caminho por uma rede de trânsito, a Mallory desvia o tráfego com um /25 mais específico, e o RPKI faz o ISP rejeitá-lo.",
    "nodes": {
      "isp": {
        "label": "ISP da Ana",
        "sub": "AS64500"
      },
      "tr": {
        "label": "Trânsito",
        "sub": "AS64503"
      },
      "cl": {
        "label": "Nuvem",
        "sub": "AS64501"
      },
      "bank": {
        "label": "Banco",
        "sub": "AS64502 · 198.51.100.0/24"
      },
      "mal": {
        "label": "Mallory",
        "sub": "AS64511",
        "tag": "atacante"
      },
      "roa": {
        "label": "Registro RPKI (ROA)",
        "sub": "198.51.100.0/24 · máx. /24 · AS64502"
      }
    },
    "edges": {
      "b-t": "anuncia",
      "m-c": "anuncia"
    },
    "steps": [
      {
        "title": "A internet é uma rede de redes",
        "text": [
          "Cada ISP, nuvem e grande empresa roda sua própria rede, um <b>sistema autônomo</b> (AS) com um número como AS64500. Por dentro, roteiam como quiserem.",
          "Entre eles, falam um único protocolo: o BGP. Aqui: o ISP da Ana, um provedor de trânsito, uma nuvem e um banco."
        ],
        "metrics": [
          {
            "label": "ASes na internet",
            "value": "~75.000"
          }
        ]
      },
      {
        "title": "O banco anuncia seu bloco",
        "text": [
          "O banco diz ao vizinho: \"198.51.100.0/24 é alcançável por mim\", com <b>AS path</b> <code>64502</code>.",
          "O Trânsito põe seu próprio número na frente e repassa: <code>64503 64502</code>. A Nuvem adiciona o seu e também avisa o ISP."
        ],
        "subs": {
          "isp": "AS64500 · 2 caminhos até o banco"
        },
        "flows": [
          "path 64502",
          "64503 64502",
          null,
          "64501 64503 64502"
        ]
      },
      {
        "title": "O ISP escolhe um caminho",
        "text": [
          "O ISP tem duas rotas para o mesmo bloco. O BGP aplica primeiro a <b>política</b> (por exemplo, preferir caminhos que rendem ou custam menos dinheiro), depois o AS path mais curto.",
          "Aqui a política é neutra, então o caminho de 2 ASes via Trânsito vence. O tráfego da Ana para o banco segue por ali."
        ],
        "takeaway": "O BGP escolhe caminhos primeiro por política, depois pelo tamanho do AS path, não pela velocidade.",
        "subs": {
          "isp": "AS64500 · via 64503 64502"
        },
        "flows": [
          "Ana → banco",
          null
        ]
      },
      {
        "title": "A Mallory anuncia um bloco mais específico",
        "text": [
          "A rede da Mallory, AS64511, anuncia <code>198.51.100.0/25</code> com origem AS64511: metade do /24 do banco. Muitas redes descartam rotas mais longas que /24, mas a nuvem não filtra seu cliente.",
          "Isso é um <b>hijack</b>. Um anúncio errado de uma rede confusa (um route leak) causa o mesmo estrago."
        ],
        "subs": {
          "isp": "AS64500 · tem /24 e /25"
        },
        "flows": [
          "/25 path 64511",
          null
        ]
      },
      {
        "title": "A rota mais específica vence",
        "text": [
          "A Ana acessa o banco em <code>198.51.100.10</code>. Os routers do ISP dela usam <b>longest-prefix match</b>: o /25 vence o /24, seja qual for o AS path.",
          "Os pacotes dela vão para a Mallory, que pode descartá-los, lê-los ou falsificar o site."
        ],
        "metrics": [
          {
            "label": "Tráfego p/ o banco",
            "value": "sequestrado"
          }
        ],
        "flows": [
          "Ana → banco?",
          null
        ]
      },
      {
        "title": "RPKI: prova assinada de quem pode anunciar",
        "text": [
          "A solução: o banco publica um <b>ROA</b> assinado no RPKI: \"198.51.100.0/24, tamanho máximo /24, origem AS64502\".",
          "O ISP confere cada rota contra ele. O /25 da Mallory tem a origem errada e é longo demais: inválido, rejeitado. O tráfego da Ana volta a passar pelo Trânsito."
        ],
        "takeaway": "O BGP acredita em anúncios; o RPKI deixa as redes conferirem quem pode originar um prefixo.",
        "subs": {
          "isp": "AS64500 · /25 rejeitado (RPKI)"
        },
        "metrics": [
          {
            "label": "/25 da Mallory",
            "value": "rejeitado"
          }
        ],
        "flows": [
          "/25 inválido",
          "Ana → banco",
          null
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um ISP recebe duas rotas para o mesmo prefixo: AS path \"64510 64502\" e \"64509 64507 64502\". Sem política especial, qual o BGP escolhe?",
        "options": [
          "A com mais ASes, por redundância",
          "O AS path mais curto: 64510 64502",
          "A de menor latência, medida pelo BGP",
          "As duas, dividindo o tráfego 50/50"
        ],
        "why": "Depois da política (local preference), o BGP prefere o AS path mais curto. Ele não mede latência."
      },
      {
        "q": "Por que o /25 de um sequestrador puxa o tráfego de um /24 legítimo, mesmo com um AS path mais longo?",
        "options": [
          "Routers encaminham por longest-prefix match, então o /25, mais específico, vence",
          "O BGP sempre confia no anúncio mais novo",
          "O /24 expira quando o /25 aparece",
          "AS paths mais longos são preferidos"
        ],
        "why": "A seleção de caminho compara rotas do mesmo prefixo. Um /25 é um prefixo diferente e mais específico, e o encaminhamento sempre usa o match mais longo."
      }
    ]
  }
});
