// Português (Brasil): lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "Consulta DNS, passo a passo",
    "summary": "A Ana digita shop.example: o notebook dela pergunta a um resolver, que desce da raiz ao TLD e ao próprio name server da loja e traz de volta um endereço.",
    "nodes": {
      "ana": {
        "label": "Notebook da Ana",
        "sub": "stub resolver"
      },
      "res": {
        "label": "Resolver recursivo",
        "sub": "198.51.100.53",
        "tag": "ISP"
      },
      "root": {
        "label": "Servidor raiz",
        "sub": "conhece todo TLD",
        "tag": "DNS"
      },
      "tld": {
        "label": "TLD .example",
        "sub": "sabe quem cuida de shop.example",
        "tag": "DNS"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "autoritativo",
        "tag": "DNS"
      }
    },
    "edges": {
      "a-r": "pergunta",
      "r-a": "resposta",
      "r-root": "pergunta",
      "root-r": "referral",
      "r-tld": "pergunta",
      "tld-r": "referral",
      "r-auth": "pergunta",
      "auth-r": "resposta"
    },
    "steps": [
      {
        "title": "Uma pergunta a um resolver",
        "text": [
          "A Ana digita shop.example. O notebook dela roda só um minúsculo <b>stub resolver</b>: ele envia uma pergunta ao resolver recursivo que a rede lhe deu, e espera.",
          "Nada está em cache em lugar nenhum ainda."
        ],
        "metrics": [
          {
            "label": "Cache",
            "value": "vazio"
          },
          {
            "label": "Decorrido",
            "value": "5 ms"
          }
        ],
        "flows": [
          "shop.example A?"
        ]
      },
      {
        "title": "A raiz aponta para o TLD",
        "text": [
          "O resolver começa pelo topo. Um <b>servidor raiz</b> não conhece shop.example, mas sabe quem cuida de cada domínio de topo.",
          "Ele responde com um referral: \"pergunte aos servidores de .example, aqui estão os nomes e endereços\"."
        ],
        "metrics": [
          {
            "label": "Decorrido",
            "value": "35 ms"
          }
        ],
        "flows": [
          "shop.example?",
          "vá ao .example"
        ]
      },
      {
        "title": "O TLD aponta para o servidor da loja",
        "text": [
          "O <b>servidor TLD</b> de .example também não tem o endereço da loja. Ele sabe quais name servers a loja registrou: ns1.shop.example, em 203.0.113.53.",
          "Outro referral, um nível abaixo."
        ],
        "metrics": [
          {
            "label": "Decorrido",
            "value": "65 ms"
          }
        ],
        "flows": [
          "shop.example?",
          "pergunte ao ns1"
        ]
      },
      {
        "title": "O servidor autoritativo responde",
        "text": [
          "ns1.shop.example é <b>autoritativo</b>: ele mesmo guarda os registros da loja. Ele devolve um registro A (IPv4) 203.0.113.10, e um registro AAAA (IPv6) 2001:db8::10 se pedido.",
          "Essa é a primeira resposta de verdade."
        ],
        "metrics": [
          {
            "label": "Decorrido",
            "value": "95 ms"
          }
        ],
        "flows": [
          "shop.example A?",
          "203.0.113.10"
        ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Quatro servidores, uma resposta",
        "text": [
          "O resolver entrega o endereço à Ana e guarda uma cópia. O notebook dela já pode abrir uma conexão com 203.0.113.10.",
          "O resolver fez toda a caminhada: é isso que <b>recursivo</b> significa. A Ana perguntou uma vez."
        ],
        "takeaway": "Raiz → TLD → autoritativo: cada um aponta para o próximo até um saber.",
        "subs": {
          "res": "198.51.100.53 · em cache"
        },
        "metrics": [
          {
            "label": "Total",
            "value": "~100 ms"
          },
          {
            "label": "Servidores envolvidos",
            "value": "4"
          }
        ],
        "flows": [
          "203.0.113.10"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um resolver com cache vazio consulta api.bank.example. Qual servidor de fato devolve o endereço IP?",
        "options": [
          "Um servidor raiz",
          "O servidor TLD de .example",
          "O name server autoritativo de bank.example",
          "O notebook da Ana"
        ],
        "why": "Os servidores raiz e TLD só encaminham o resolver para baixo. O servidor autoritativo da zona guarda o registro ele mesmo."
      },
      {
        "q": "O que contém um referral de um servidor raiz?",
        "options": [
          "O endereço IP final",
          "Os nomes e endereços dos servidores do nível seguinte",
          "Um erro, porque a raiz não conhece o nome"
        ],
        "why": "Um referral é \"não sei, mas estes servidores são responsáveis por essa parte do nome\". O resolver o segue."
      }
    ]
  },
  "dns-ttl": {
    "title": "Cache e TTLs",
    "summary": "shop.example muda para um servidor novo: com TTL de um dia, alguns visitantes continuam indo ao endereço antigo por um dia; baixar o TTL para 300 s antes faz a troca levar minutos.",
    "nodes": {
      "ana": {
        "label": "Ana",
        "sub": "pergunta primeiro"
      },
      "ben": {
        "label": "Ben",
        "sub": "uma hora depois"
      },
      "res": {
        "label": "Cache do resolver",
        "sub": "vazio",
        "tag": "resolver"
      },
      "auth": {
        "label": "ns1.shop.example",
        "sub": "A 203.0.113.10 · TTL 86.400",
        "tag": "DNS"
      },
      "old": {
        "label": "Servidor antigo",
        "sub": "203.0.113.10",
        "tag": "servidor"
      },
      "new": {
        "label": "Servidor novo",
        "sub": "198.51.100.20",
        "tag": "servidor"
      }
    },
    "edges": {
      "ana-r": "consulta",
      "ben-r": "consulta",
      "r-auth": "pergunta",
      "ana-old": "HTTPS",
      "ben-new": "HTTPS"
    },
    "steps": [
      {
        "title": "Toda resposta vem com um TTL",
        "text": [
          "A Ana consulta shop.example. O servidor autoritativo responde 203.0.113.10 com um <b>TTL</b> (time to live) de 86.400 segundos: um dia.",
          "O TTL diz a todo resolver por quanto tempo ele pode reusar essa resposta sem perguntar de novo."
        ],
        "subs": {
          "res": "A 203.0.113.10 · faltam 86.400 s"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "86.400 s = 1 dia"
          }
        ],
        "flows": [
          "shop.example?",
          "pergunta",
          "A + TTL"
        ]
      },
      {
        "title": "Um cache hit: sem ir até a fonte",
        "text": [
          "Uma hora depois o Ben pergunta ao mesmo resolver. Ele ainda tem a resposta, com 82.800 s restantes, e responde em uns 2 ms.",
          "Esse <b>cache hit</b> nunca chega ao servidor autoritativo. O cache é o motivo de o DNS aguentar bilhões de consultas por dia."
        ],
        "subs": {
          "res": "A 203.0.113.10 · faltam 82.800 s"
        },
        "metrics": [
          {
            "label": "Tempo de resposta",
            "value": "2 ms"
          },
          {
            "label": "Consultas acima",
            "value": "0"
          }
        ],
        "flows": [
          "shop.example?",
          "do cache"
        ]
      },
      {
        "title": "A loja muda; o cache não sabe",
        "text": [
          "A loja muda para um servidor novo, 198.51.100.20, e atualiza o registro. O resolver ainda guarda a resposta antiga por até mais 23 horas e continua a entregá-la.",
          "Essa demora é o que chamam de <b>propagação de DNS</b>: na verdade, são caches expirando."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 86.400",
          "res": "A 203.0.113.10 (velho)"
        },
        "metrics": [
          {
            "label": "Velho por até",
            "value": "24 h"
          }
        ],
        "flows": [
          "IP antigo",
          "para o IP antigo"
        ]
      },
      {
        "title": "A solução: baixe o TTL antes",
        "text": [
          "Faça na ordem. Um dia antes da mudança, ponha o TTL em 300 s e <b>espere o TTL antigo vencer</b>, para que todo cache tenha o curto.",
          "Depois troque o endereço. Qualquer cache fica no máximo 5 minutos atrasado, e o Ben cai no servidor novo."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 300",
          "res": "A 198.51.100.20 · faltam 300 s"
        },
        "metrics": [
          {
            "label": "TTL",
            "value": "300 s"
          },
          {
            "label": "Velho por até",
            "value": "5 min"
          }
        ],
        "flows": [
          "renova",
          "IP novo",
          "para o IP novo"
        ]
      },
      {
        "title": "TTLs curtos custam consultas",
        "text": [
          "Com 300 s, cada resolver movimentado pergunta de novo a cada 5 minutos: até 288 vezes por dia em vez de uma, e alguns visitantes esperam uma consulta nova.",
          "Então o plano de sempre é um TTL baixo <b>temporário</b> em volta de uma mudança, e depois voltar a horas."
        ],
        "takeaway": "Uma mudança leva até o TTL antigo para chegar a todos. Baixe-o antes de mudar.",
        "metrics": [
          {
            "label": "TTL 86.400",
            "value": "1 consulta/dia"
          },
          {
            "label": "TTL 300",
            "value": "288 consultas/dia"
          }
        ],
        "flows": [
          "a cada 5 min"
        ]
      }
    ],
    "quiz": [
      {
        "q": "Um registro tem TTL de 3.600 s. Você muda o IP às 10:00. Um resolver guardou a resposta antiga às 09:50. Até quando ele ainda pode devolver o IP antigo?",
        "options": [
          "10:00",
          "10:50",
          "11:00",
          "Para sempre, até reiniciar"
        ],
        "why": "A cópia em cache vive um TTL a partir de quando foi buscada: 09:50 + 1 hora = 10:50."
      },
      {
        "q": "Você baixa um TTL de 1 dia para 300 s e muda o servidor 10 minutos depois. Por que alguns usuários ainda chegam ao servidor antigo por horas?",
        "options": [
          "Navegadores ignoram TTLs",
          "Caches que buscaram o registro antes da mudança ainda guardam o TTL antigo de 1 dia",
          "300 s é curto demais para ser válido"
        ],
        "why": "O TTL curto novo só vale quando um cache busca de novo. Você precisa esperar o TTL antigo vencer antes de o baixo estar em todo lugar."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing e DNSSEC",
    "summary": "A Mallory, no Wi-Fi do café, forja uma resposta DNS para shop.example; o DNSSEC deixa um resolver rejeitar registros forjados, e o DNS over HTTPS protege o trecho a partir do notebook da Ana.",
    "nodes": {
      "ana": {
        "label": "Notebook da Ana",
        "sub": "Wi-Fi do café"
      },
      "wifi": {
        "label": "Wi-Fi do café",
        "sub": "compartilhado, aberto",
        "tag": "rede"
      },
      "res": {
        "label": "Resolver",
        "sub": "198.51.100.53",
        "tag": "DNS"
      },
      "auth": {
        "label": "DNS de shop.example",
        "sub": "real: 203.0.113.10",
        "tag": "DNS"
      },
      "mal": {
        "label": "Mallory",
        "sub": "mesmo Wi-Fi do café",
        "tag": "atacante"
      },
      "chain": {
        "label": "Cadeia DNSSEC",
        "sub": "raiz → .example → loja"
      }
    },
    "edges": {
      "a-w": "consulta",
      "w-r": "consulta",
      "r-auth": "consulta",
      "m-a": "resposta forjada",
      "m-r": "respostas forjadas",
      "c-r": "verifica"
    },
    "steps": [
      {
        "title": "Uma consulta DNS simples, às claras",
        "text": [
          "A Ana está no Wi-Fi do café e consulta shop.example. O DNS clássico é um pacote UDP sem criptografia em cada sentido.",
          "O notebook dela escolhe um <b>transaction ID</b> aleatório de 16 bits e uma porta de origem, e aceita a primeira resposta que bate com eles."
        ],
        "metrics": [
          {
            "label": "Criptografado",
            "value": "não"
          },
          {
            "label": "Transaction ID",
            "value": "16 bits"
          }
        ],
        "flows": [
          "id 0x5c21",
          "id 0x5c21",
          "A?"
        ]
      },
      {
        "title": "A Mallory responde primeiro",
        "text": [
          "A Mallory, no mesmo Wi-Fi, vê a consulta, ID incluído. Ela responde na hora com shop.example = 192.0.2.66, o servidor dela, e chega dezenas de milissegundos antes da resposta real.",
          "O notebook da Ana aceita. Isso é <b>DNS spoofing</b>."
        ],
        "subs": {
          "ana": "shop.example = 192.0.2.66 ✗"
        },
        "flows": [
          "id 0x5c21",
          "192.0.2.66"
        ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Envenenando um cache inteiro",
        "text": [
          "A Mallory também pode mirar no resolver: enviar uma enxurrada de respostas forjadas, chutando ID e porta, enquanto ele espera a real. Um acerto e a falsa fica no cache dele pelo TTL inteiro.",
          "Esse <b>cache poisoning</b> engana todo mundo que usa o resolver."
        ],
        "subs": {
          "res": "em cache: 192.0.2.66 ✗"
        },
        "metrics": [
          {
            "label": "Chutes",
            "value": "milhares"
          },
          {
            "label": "Vítimas",
            "value": "todos os usuários"
          }
        ],
        "flows": [
          "chute"
        ]
      },
      {
        "title": "DNSSEC: registros assinados",
        "text": [
          "Com <b>DNSSEC</b> a loja assina seus registros. A zona .example garante a chave da loja, e a raiz garante a de .example.",
          "Um resolver que valida confere essa cadeia até a chave raiz em que confia. O registro da Mallory não tem assinatura válida, então é jogado fora."
        ],
        "takeaway": "O DNSSEC prova que uma resposta é genuína. Ele não a esconde.",
        "subs": {
          "res": "valida · 203.0.113.10 ✓"
        },
        "flows": [
          "forjada",
          "confere assin."
        ],
        "callout": "sem assinatura válida → rejeitada"
      },
      {
        "title": "O trecho do café: DNS over HTTPS",
        "text": [
          "O resolver agora valida, mas o trecho a partir do notebook da Ana ainda é UDP simples. O <b>DNS over HTTPS</b> põe as consultas dela dentro de uma conexão TLS com o resolver.",
          "A Mallory não consegue lê-las nem forjá-las, e o café não vê quais nomes a Ana consulta."
        ],
        "takeaway": "DNSSEC: a resposta é genuína? DoH: a rede pode vê-la ou mudá-la? Problemas diferentes.",
        "subs": {
          "ana": "shop.example = 203.0.113.10 ✓",
          "wifi": "vê só TLS"
        },
        "labels": {
          "a-w": "HTTPS :443",
          "w-r": "HTTPS :443"
        },
        "flows": [
          "criptografado",
          "criptografado",
          "forjada ✗"
        ],
        "callout": "não lê nem forja TLS"
      }
    ],
    "quiz": [
      {
        "q": "Uma empresa ativa DNSSEC na sua zona. O que isso impede?",
        "options": [
          "Que o Wi-Fi do café veja quais nomes os funcionários consultam",
          "Que resolvers que validam aceitem registros forjados dessa zona",
          "Todos os sites de phishing",
          "Consultas DNS lentas"
        ],
        "why": "O DNSSEC adiciona assinaturas que os resolvers que validam conferem. Ele não criptografa as consultas; para isso existem DoH ou DoT."
      },
      {
        "q": "Por que transaction ID aleatório + porta de origem aleatória dificultam o cache poisoning feito de fora do caminho?",
        "options": [
          "O atacante precisa acertar os dois valores para bater com a consulta real",
          "Isso criptografa a resposta",
          "Isso encurta o TTL"
        ],
        "why": "Uma resposta forjada só conta se bater com o ID e a porta da consulta. Aleatorizar os dois multiplica os chutes necessários."
      }
    ]
  }
});
