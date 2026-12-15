// Español: roadmap step titles, phases and intros. Translated from roadmap.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.roadmap, {
  "steps": {
    "step-0": {
      "title": "Inicio",
      "phase": "Inicio",
      "intro": [
        "Una red mueve paquetes pequeños entre programas. Cada viaje, incluso abrir una página web, usa las mismas pocas ideas apiladas en capas.",
        "• Cada capa resuelve un problema y añade su propio header.",
        "• El curso va de abajo arriba: enlaces, switches, IP, routing, transporte y luego las apps encima."
      ]
    },
    "step-1": {
      "title": "Enlaces",
      "phase": "Enlaces y LANs",
      "intro": [
        "Un enlace une a dos vecinos: un cable o el aire. Debe marcar dónde empieza y termina cada frame, y notar cuando los bits llegan dañados.",
        "• Los dispositivos de un enlace se nombran con direcciones MAC.",
        "• El Wi-Fi comparte el aire, así que los dispositivos se turnan."
      ]
    },
    "step-2": {
      "title": "Switches",
      "phase": "Enlaces y LANs",
      "intro": [
        "Un switch conecta muchos enlaces en una red local y reenvía cada frame solo hacia donde tiene que ir.",
        "• Aprende dónde están los dispositivos observando el tráfico.",
        "• Las VLANs dividen un switch en redes separadas; spanning tree evita los bucles."
      ]
    },
    "step-3": {
      "title": "IP",
      "phase": "Interconexión",
      "intro": [
        "IP une redes distintas en una sola internet. Cada dispositivo recibe una dirección, y cada router decide el siguiente salto con una tabla.",
        "• Las direcciones vienen en bloques (subredes) escritos como 192.168.1.0/24.",
        "• ARP encuentra la dirección MAC detrás de una dirección IP en el enlace local."
      ]
    },
    "step-4": {
      "title": "Routing",
      "phase": "Interconexión",
      "intro": [
        "Los routers arman sus tablas hablando entre ellos. Dentro de una red buscan los caminos más cortos; entre redes, BGP decide por política.",
        "• Distance vector comparte rutas con los vecinos; link state comparte el mapa completo.",
        "• Un anuncio BGP equivocado puede atraer el tráfico de otras redes al lugar equivocado."
      ]
    },
    "step-5": {
      "title": "Unirse a una red",
      "phase": "Interconexión",
      "intro": [
        "Un dispositivo nuevo necesita una dirección, un router y un servidor DNS. DHCP los reparte, y NAT deja que toda una casa comparta una dirección pública.",
        "• Muchos ISP añaden un segundo NAT (CGNAT), así que no te pueden alcanzar desde fuera.",
        "• IPv6 tiene direcciones de sobra para que NAT no haga falta."
      ]
    },
    "step-6": {
      "title": "Transporte",
      "phase": "Extremo a extremo",
      "intro": [
        "IP entrega paquetes entre máquinas; los protocolos de transporte los entregan entre programas, usando ports.",
        "• UDP envía y se olvida: rápido, pero nada está garantizado.",
        "• TCP primero abre una conexión y luego entrega cada byte en orden."
      ]
    },
    "step-7": {
      "title": "Entrega fiable",
      "phase": "Extremo a extremo",
      "intro": [
        "Los paquetes se pierden y se desordenan. TCP numera cada byte, espera confirmaciones y reenvía lo que falta.",
        "• Una ventana deslizante mantiene muchos paquetes en vuelo.",
        "• El control de flujo evita que un emisor rápido inunde a un receptor lento."
      ]
    },
    "step-8": {
      "title": "Congestión",
      "phase": "Extremo a extremo",
      "intro": [
        "Cuando demasiados emisores comparten un enlace, las colas se llenan y se descartan paquetes. Los emisores TCP frenan solos para que la red siga usable.",
        "• Slow start, luego sumar un poco y dividir a la mitad ante una pérdida (AIMD).",
        "• Las colas grandes añaden retardo sin añadir velocidad (bufferbloat)."
      ]
    },
    "step-9": {
      "title": "Nombres",
      "phase": "Aplicaciones",
      "intro": [
        "Las personas usan nombres; los paquetes necesitan direcciones. DNS convierte uno en otro mediante una cadena de servidores, y cachea las respuestas.",
        "• Cada respuesta lleva un TTL: cuánto tiempo se puede cachear.",
        "• Se pueden falsificar respuestas; DNSSEC las firma."
      ]
    },
    "step-10": {
      "title": "La web",
      "phase": "Aplicaciones",
      "intro": [
        "HTTP es un request y una respuesta. Sus versiones difieren en cuántos requests comparten una conexión y qué puede bloquear un paquete perdido.",
        "• HTTP/1.1: requests de texto, uno a la vez por conexión.",
        "• HTTP/2: muchos streams en una conexión TCP.",
        "• HTTP/3: streams sobre QUIC, sobre UDP."
      ]
    },
    "step-11": {
      "title": "Tiempo real y streaming",
      "phase": "Aplicaciones",
      "intro": [
        "HTTP simple responde una vez. Los chats, los dashboards en vivo y los streams de tokens de IA necesitan que el servidor siga enviando.",
        "• Polling, long polling y Server-Sent Events empujan novedades por HTTP.",
        "• Los WebSockets dan a ambos lados un canal bidireccional.",
        "• Un lector lento debe frenar al escritor (backpressure)."
      ]
    },
    "step-12": {
      "title": "Servicios que hablan entre sí",
      "phase": "Aplicaciones",
      "intro": [
        "Los servicios se llaman por la red como si llamaran a una función. La red puede fallar a mitad de camino, así que timeouts y reintentos son parte de cada llamada.",
        "• gRPC envía mensajes Protobuf tipados sobre HTTP/2.",
        "• Los esquemas evolucionan sin riesgo si nunca se reutilizan los números de campo."
      ]
    },
    "step-13": {
      "title": "Túneles y proxies",
      "phase": "Operar",
      "intro": [
        "Entre tú y el otro extremo suele haber un middlebox: un túnel que envuelve tus paquetes, o un proxy que habla en nombre de alguien.",
        "• Una VPN mete paquetes dentro de paquetes; una tailnet conecta dispositivos directamente.",
        "• Un forward proxy actúa por el cliente; un reverse proxy actúa por el servidor."
      ]
    },
    "step-14": {
      "title": "Seguridad de red",
      "phase": "Operar",
      "intro": [
        "Las redes están abiertas por defecto. Los firewalls deciden qué conexiones pueden empezar, y las inundaciones intentan agotar lo que un servidor aguanta.",
        "• Un firewall con estado solo deja entrar respuestas de conexiones que tú iniciaste.",
        "• Los SYN floods y la amplificación saturan con requests baratos."
      ]
    },
    "step-15": {
      "title": "Depuración",
      "phase": "Operar",
      "intro": [
        "Cuando algo va lento o está roto, busca primero la capa: nombre, ruta, conexión o aplicación.",
        "• ping y traceroute muestran la alcanzabilidad y cada salto.",
        "• Una captura de paquetes muestra exactamente qué se envió."
      ]
    }
  }
}
);
