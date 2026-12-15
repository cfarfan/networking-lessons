// Português (Brasil): roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Início",
      "phase": "Início",
      "intro": [
        "Uma rede move pequenos pacotes entre programas. Toda viagem, até abrir uma página web, usa as mesmas poucas ideias empilhadas em camadas.",
        "• Cada camada resolve um problema e adiciona seu próprio header.",
        "• O curso vai de baixo para cima: links, switches, IP, roteamento, transporte e, por fim, os apps no topo."
      ]
    },
    "step-1": {
      "title": "Links",
      "phase": "Links e LANs",
      "intro": [
        "Um link liga dois vizinhos: um cabo ou o ar. Ele precisa marcar onde cada frame começa e termina, e perceber quando os bits chegam danificados.",
        "• Os dispositivos num link são identificados por endereços MAC.",
        "• O Wi-Fi compartilha o ar, então os dispositivos se revezam."
      ]
    },
    "step-2": {
      "title": "Switches",
      "phase": "Links e LANs",
      "intro": [
        "Um switch conecta muitos links numa única rede local e encaminha cada frame só para onde ele precisa ir.",
        "• Ele aprende onde estão os dispositivos observando o tráfego.",
        "• VLANs dividem um switch em redes separadas; o spanning tree impede loops."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Interconexão",
      "intro": [
        "O IP junta redes diferentes numa única internet. Todo dispositivo recebe um endereço, e todo router decide o próximo salto por uma tabela.",
        "• Os endereços vêm em blocos (sub-redes) escritos como 192.168.1.0/24.",
        "• O ARP encontra o endereço MAC por trás de um endereço IP no link local."
      ]
    },
    "step-4": {
      "title": "Roteamento",
      "phase": "Interconexão",
      "intro": [
        "Os routers montam suas tabelas conversando entre si. Dentro de uma rede, eles acham os caminhos mais curtos; entre redes, o BGP decide por política.",
        "• Distance vector compartilha rotas com os vizinhos; link state compartilha o mapa inteiro.",
        "• Um anúncio BGP errado pode puxar o tráfego de outras redes para o lugar errado."
      ]
    },
    "step-5": {
      "title": "Entrando numa rede",
      "phase": "Interconexão",
      "intro": [
        "Um dispositivo novo precisa de um endereço, um router e um servidor DNS. O DHCP entrega tudo isso, e o NAT deixa uma casa inteira dividir um único endereço público.",
        "• Muitos provedores adicionam um segundo NAT (CGNAT), então ninguém de fora consegue te alcançar.",
        "• O IPv6 tem endereços suficientes para tornar o NAT desnecessário."
      ]
    },
    "step-6": {
      "title": "Transporte",
      "phase": "Fim a fim",
      "intro": [
        "O IP entrega pacotes entre máquinas; os protocolos de transporte os entregam entre programas, usando portas.",
        "• O UDP envia e esquece: rápido, mas nada é garantido.",
        "• O TCP abre uma conexão primeiro e depois entrega cada byte em ordem."
      ]
    },
    "step-7": {
      "title": "Entrega confiável",
      "phase": "Fim a fim",
      "intro": [
        "Pacotes se perdem e chegam fora de ordem. O TCP numera cada byte, espera confirmações e reenvia o que some.",
        "• Uma janela deslizante mantém muitos pacotes em trânsito.",
        "• O controle de fluxo impede que um remetente rápido afogue um receptor lento."
      ]
    },
    "step-8": {
      "title": "Congestionamento",
      "phase": "Fim a fim",
      "intro": [
        "Quando remetentes demais dividem um link, as filas enchem e pacotes são descartados. Os remetentes TCP desaceleram sozinhos para manter a rede utilizável.",
        "• Slow start; depois, some um pouco e corte pela metade na perda (AIMD).",
        "• Filas grandes somam atraso sem somar velocidade (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Nomes",
      "phase": "Aplicações",
      "intro": [
        "Pessoas usam nomes; pacotes precisam de endereços. O DNS transforma um no outro por uma cadeia de servidores e guarda as respostas em cache.",
        "• Toda resposta traz um TTL: por quanto tempo ela pode ficar em cache.",
        "• Respostas forjadas são possíveis; o DNSSEC as assina."
      ]
    },
    "step-10": {
      "title": "A Web",
      "phase": "Aplicações",
      "intro": [
        "HTTP é uma requisição e uma resposta. As versões diferem em quantas requisições dividem uma conexão e no que um único pacote perdido pode bloquear.",
        "• HTTP/1.1: requisições em texto, uma por vez por conexão.",
        "• HTTP/2: muitos streams numa única conexão TCP.",
        "• HTTP/3: streams sobre QUIC, sobre UDP."
      ]
    },
    "step-11": {
      "title": "Tempo real e streaming",
      "phase": "Aplicações",
      "intro": [
        "O HTTP simples responde uma vez. Chats, dashboards ao vivo e streams de tokens de IA precisam que o servidor continue enviando.",
        "• Polling, long polling e Server-Sent Events empurram novidades pelo HTTP.",
        "• WebSockets dão aos dois lados um canal de mão dupla.",
        "• Um leitor lento precisa frear quem escreve (backpressure)."
      ]
    },
    "step-12": {
      "title": "Serviços conversando entre si",
      "phase": "Aplicações",
      "intro": [
        "Serviços chamam uns aos outros pela rede como se chamassem uma função. A rede pode falhar no meio do caminho, então timeouts e retries fazem parte de toda chamada.",
        "• O gRPC envia mensagens Protobuf tipadas sobre HTTP/2.",
        "• Schemas evoluem com segurança quando números de campo nunca são reutilizados."
      ]
    },
    "step-13": {
      "title": "Túneis e proxies",
      "phase": "Operar",
      "intro": [
        "Entre você e a outra ponta muitas vezes há um middlebox: um túnel que embrulha seus pacotes, ou um proxy que fala em nome de alguém.",
        "• Uma VPN põe pacotes dentro de pacotes; uma tailnet conecta dispositivos diretamente.",
        "• Um forward proxy age pelo cliente; um reverse proxy age pelo servidor."
      ]
    },
    "step-14": {
      "title": "Segurança de rede",
      "phase": "Operar",
      "intro": [
        "Redes são abertas por padrão. Firewalls decidem quais conexões podem começar, e floods tentam esgotar o que um servidor aguenta.",
        "• Um firewall stateful só deixa entrar respostas de conexões que você iniciou.",
        "• SYN floods e amplificação sobrecarregam com requisições baratas."
      ]
    },
    "step-15": {
      "title": "Depuração",
      "phase": "Operar",
      "intro": [
        "Quando algo está lento ou quebrado, encontre a camada primeiro: nome, rota, conexão ou aplicação.",
        "• ping e traceroute mostram se o destino é alcançável e cada salto.",
        "• Uma captura de pacotes mostra exatamente o que foi enviado."
      ]
    }
  }
}
);
