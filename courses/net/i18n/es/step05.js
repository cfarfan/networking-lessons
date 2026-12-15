// Español: lessons for roadmap step 5. Translated from lessons/step05.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dhcp": {
    "title": "DHCP te da una dirección",
    "summary": "La laptop de Ana entra al Wi-Fi del café sin dirección; cuatro mensajes DHCP (Discover, Offer, Request, Ack) le dan IP, máscara, gateway y servidor DNS por 24 horas.",
    "nodes": {
      "ana": { "label": "Laptop de Ana", "sub": "IP: ninguna (0.0.0.0)" },
      "srv": { "label": "Router café", "sub": "servidor DHCP · 192.168.50.1" },
      "lease": { "label": "Lease", "sub": "192.168.50.23/24 · gw .1 · DNS .1 · 24 h" }
    },
    "edges": {},
    "steps": [
      {
        "title": "En el Wi-Fi, pero sin dirección",
        "text": [
          "Ana se conecta al Wi-Fi del café. Su laptop ya puede enviar frames, pero no tiene dirección IP, ni gateway, ni servidor DNS.",
          "Todo eso lo obtiene de <b>DHCP</b> (Dynamic Host Configuration Protocol), que normalmente corre en el router del café."
        ],
        "metrics": [
          { "label": "Dirección IP", "value": "ninguna" },
          { "label": "Gateway / DNS", "value": "desconocido" }
        ]
      },
      {
        "title": "1. Discover: \"¿Hay un servidor DHCP?\"",
        "text": [
          "La laptop no sabe a quién preguntar, así que hace broadcast de un <b>DHCPDISCOVER</b> desde 0.0.0.0 port 68 a 255.255.255.255 port 67.",
          "Incluye su dirección MAC, para que la respuesta encuentre el camino de vuelta."
        ],
        "flows": [ "DISCOVER" ],
        "callout": "de 0.0.0.0:68 a 255.255.255.255:67"
      },
      {
        "title": "2. Offer: \"Puedes quedarte con .23\"",
        "text": [
          "El router elige una dirección libre de su pool y envía un <b>DHCPOFFER</b>: 192.168.50.23, máscara /24, gateway 192.168.50.1, DNS 192.168.50.1, lease de 24 horas."
        ],
        "metrics": [ { "label": "Pool", "value": ".20 – .200" } ],
        "flows": [ "OFFER .23" ],
        "callout": ".23 · /24 · gw .1 · DNS .1 · 24 h"
      },
      {
        "title": "3. Request: \"Me la quedo\"",
        "text": [
          "La laptop responde con un <b>DHCPREQUEST</b> para 192.168.50.23, todavía como broadcast.",
          "El broadcast importa cuando varios servidores DHCP hicieron ofertas: los no elegidos lo oyen y devuelven sus ofertas al pool."
        ],
        "flows": [ "REQUEST .23" ]
      },
      {
        "title": "4. Ack: \"Es tuya por 24 horas\"",
        "text": [
          "El router registra el <b>lease</b> y confirma con un DHCPACK.",
          "La laptop se configura: dirección 192.168.50.23/24, default gateway .1, DNS .1. Cuatro mensajes, en mucho menos de un segundo."
        ],
        "takeaway": "DORA: Discover, Offer, Request, Ack.",
        "subs": { "ana": "IP: 192.168.50.23/24" },
        "metrics": [
          { "label": "Dirección IP", "value": "192.168.50.23" },
          { "label": "Lease", "value": "24 h" }
        ],
        "flows": [ "registra", "ACK" ]
      },
      {
        "title": "Los leases se renuevan o caducan",
        "text": [
          "Una dirección se <b>presta</b>, no se posee. A las 12 horas (la mitad del lease) la laptop pide directamente al router que lo extienda: un Request, un Ack.",
          "Si Ana se va y nunca renueva, el lease se agota y .23 vuelve al pool para el siguiente cliente."
        ],
        "takeaway": "DHCP reparte dirección, máscara, gateway y DNS, con un timer.",
        "subs": { "lease": "192.168.50.23 · renovado · 24 h otra vez" },
        "metrics": [ { "label": "Renueva a las", "value": "12 h (50%)" } ],
        "flows": [ "REQUEST (renovar)", "ACK" ]
      }
    ],
    "quiz": [
      {
        "q": "¿Por qué el primer mensaje DHCP es un broadcast?",
        "options": [
          "Para ahorrar batería",
          "La laptop aún no tiene dirección y no conoce la dirección del servidor",
          "Los broadcasts van cifrados",
          "Los routers solo responden broadcasts"
        ],
        "why": "Sin configuración IP, la única forma de llegar a un servidor desconocido en el enlace es enviar a todos."
      },
      {
        "q": "¿Cuál de estas cosas normalmente NO le da DHCP a una laptop?",
        "options": [
          "Su dirección IP y máscara",
          "Su default gateway",
          "Su servidor DNS",
          "Su dirección MAC"
        ],
        "why": "La dirección MAC viene grabada en la tarjeta de red. DHCP da los ajustes a nivel IP: dirección, máscara, gateway y DNS."
      }
    ]
  },
  "nat": {
    "title": "NAT: muchos dispositivos tras una dirección",
    "summary": "Los cinco dispositivos de una familia comparten una IPv4 pública: el router de casa reescribe las direcciones y ports de origen salientes, guarda una tabla para mapear las respuestas y descarta lo que no tiene entrada.",
    "nodes": {
      "ana": { "label": "Laptop de Ana", "sub": "192.168.1.20" },
      "fam": { "label": "4 dispositivos más", "sub": "móviles, TV, NAS .50" },
      "rtr": { "label": "Router de casa", "sub": "pública 203.0.113.7" },
      "tbl": { "label": "Tabla NAT", "sub": "(vacía)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "scan": { "label": "Alguien de fuera", "sub": "un extraño escaneando" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Cinco dispositivos, una dirección pública",
        "text": [
          "Una familia tiene cinco dispositivos conectados. Su ISP les da una dirección IPv4 pública, 203.0.113.7.",
          "Dentro, los dispositivos usan <b>direcciones privadas</b> como 192.168.1.20. Esas se reutilizan en millones de casas, así que internet no las enruta."
        ],
        "metrics": [
          { "label": "Dispositivos", "value": "5" },
          { "label": "IPv4 pública", "value": "1" }
        ]
      },
      {
        "title": "Salida: reescribe el origen",
        "text": [
          "La laptop de Ana envía desde 192.168.1.20:51000 a la tienda. El router cambia el origen por el suyo: 203.0.113.7:40001.",
          "Anota el par en su <b>tabla NAT</b>. Esto es traducción de direcciones (y ports) de red."
        ],
        "subs": { "tbl": "40001 ↔ 192.168.1.20:51000" },
        "flows": [ "de .20:51000", "registra", "de 203.0.113.7:40001" ]
      },
      {
        "title": "Las respuestas se mapean de vuelta",
        "text": [
          "La tienda responde a 203.0.113.7:40001; nunca ve la dirección privada de Ana. El router busca el port 40001 en la tabla.",
          "Reescribe el destino de vuelta a 192.168.1.20:51000 y lo deja pasar. Para ambos lados, simplemente <b>funciona</b>."
        ],
        "flows": [ "a 203.0.113.7:40001", "busca", "a .20:51000" ]
      },
      {
        "title": "Todos comparten la dirección por port",
        "text": [
          "Los móviles y la TV salen igual, cada conexión con su propio port público: 40002, 40003, y así.",
          "Una dirección ofrece unos 64,000 ports, de sobra para una casa. La tabla guarda una entrada por <b>conexión</b>."
        ],
        "subs": { "tbl": "40001 → .20:51000 · 40002 → .31:49152 · 40003 → .44:53311" },
        "metrics": [
          { "label": "Entradas", "value": "3" },
          { "label": "Ports por IP", "value": "~64,000" }
        ],
        "flows": [ "Ana", "TV, móviles", "todo desde 203.0.113.7" ]
      },
      {
        "title": "Entrada no pedida: sin entrada, descartada",
        "text": [
          "Un extraño envía un paquete a 203.0.113.7 port 22. Nadie dentro empezó esa conversación, así que la tabla <b>no tiene entrada</b>.",
          "El router no sabe para qué dispositivo es, así que lo descarta. NAT bloquea conexiones entrantes nuevas como efecto secundario."
        ],
        "flows": [ "a :22", "sin match" ],
        "callout": "¿port 22? sin entrada → descarta"
      },
      {
        "title": "Port forwarding: una entrada fija",
        "text": [
          "Para llegar al NAS familiar desde fuera, añaden un <b>port forward</b>: todo lo que llegue a 203.0.113.7:8080 va a 192.168.1.50:80.",
          "Ahora los paquetes entrantes al port 8080 tienen entrada, y pasan."
        ],
        "takeaway": "NAT reescribe direcciones al salir y guarda una tabla para las respuestas; lo entrante necesita una entrada que coincida.",
        "subs": {
          "tbl": "fija: 8080 → 192.168.1.50:80",
          "scan": "Ana, desde el trabajo"
        },
        "flows": [ "a :8080", "a .50:80" ]
      }
    ],
    "quiz": [
      {
        "q": "Llega al router de casa una respuesta para 203.0.113.7:40002. ¿Cómo sabe el router a qué dispositivo dársela?",
        "options": [
          "La envía por broadcast a todos los dispositivos",
          "Busca el port 40002 en su tabla NAT",
          "El paquete lleva dentro la dirección privada",
          "Le pregunta al ISP"
        ],
        "why": "El port público se asignó cuando el dispositivo envió su primer paquete; la tabla lo mapea de vuelta a la dirección y port privados."
      },
      {
        "q": "¿Por qué un extraño en internet no puede abrir una conexión a una laptop detrás de NAT (sin port forwarding)?",
        "options": [
          "Las direcciones privadas están cifradas",
          "El router no tiene entrada para una conexión entrante que nadie de dentro empezó",
          "Las laptops rechazan todas las conexiones",
          "El ISP bloquea el port 22 en todas partes"
        ],
        "why": "Las entradas NAT las crea el tráfico saliente. Un paquete entrante nuevo no coincide con nada, así que el router no puede entregarlo."
      }
    ]
  },
  "cgnat": {
    "title": "CGNAT, y por qué no llegas a tu servidor de casa",
    "summary": "El port forward de Ana hacia su cámara de casa no hace nada porque su ISP añade un segundo NAT; STUN y el hole punching aún dejan que la cámara y su móvil se conecten directo.",
    "nodes": {
      "cam": { "label": "Cámara casa", "sub": "192.168.1.50" },
      "home": { "label": "Router de casa", "sub": "WAN 100.64.12.34" },
      "cg": { "label": "CGNAT del ISP", "sub": "pública 203.0.113.7" },
      "ana": { "label": "Móvil de Ana", "sub": "en el trabajo, 4G" },
      "stun": { "label": "Servidor STUN", "sub": "dice lo que ve" }
    },
    "edges": {},
    "steps": [
      {
        "title": "El port forward que no hace nada",
        "text": [
          "Ana configuró un <b>port forward</b> en el router de casa: port 8080 → la cámara. Desde el trabajo, su móvil intenta conectar a la dirección de su casa.",
          "Nada responde. La regla del router de casa es correcta, entonces ¿dónde muere el paquete?"
        ],
        "metrics": [ { "label": "Cámara alcanzable", "value": "no" } ],
        "flows": [ "¿conectar?" ]
      },
      {
        "title": "La dirección \"pública\" de tu router no es pública",
        "text": [
          "La dirección exterior del router de casa es 100.64.12.34. Está en 100.64.0.0/10, un bloque reservado para uso interno de los ISP.",
          "El ISP se quedó sin direcciones IPv4, así que pone miles de casas detrás de un segundo NAT propio: <b>carrier-grade NAT</b> (CGNAT)."
        ],
        "metrics": [ { "label": "Casas por IP pública", "value": "decenas" } ],
        "callout": "100.64.12.34: espacio compartido, no enrutable"
      },
      {
        "title": "Lo entrante muere en el primer NAT",
        "text": [
          "El paquete del móvil llega a la dirección pública del CGNAT. No tiene entrada en la tabla para él, y Ana no puede añadir una: esa caja es del ISP.",
          "El paquete se descarta un NAT antes de que su router de casa lo vea. Su forward está <b>una capa demasiado adentro</b>."
        ],
        "flows": [ "a 203.0.113.7:8080" ],
        "callout": "sin entrada → descarta"
      },
      {
        "title": "Lo saliente sigue funcionando, por ambos NAT",
        "text": [
          "Salir no es problema. Cuando la cámara envía un paquete, cada NAT añade una entrada: 192.168.1.50:5000 → 100.64.12.34:41000 → 203.0.113.7:62001.",
          "Las respuestas a <b>esa</b> dirección y port públicos vuelven a entrar. El truco es empezar desde dentro."
        ],
        "subs": { "cg": "203.0.113.7:62001 → casa" },
        "flows": [ "de :5000", "de :41000" ]
      },
      {
        "title": "STUN: \"¿cómo me ven desde fuera?\"",
        "text": [
          "La cámara pregunta a un servidor <b>STUN</b> en internet: \"¿con qué dirección y port me ves?\" Respuesta: 203.0.113.7:62001.",
          "El móvil hace lo mismo a través del NAT de su operador. El servidor de la app de la cámara pasa a cada lado la dirección y port públicos del otro."
        ],
        "flows": [ "¿quién soy?", "203.0.113.7:62001", "¿quién soy?" ]
      },
      {
        "title": "Hole punching: ambos envían a la vez",
        "text": [
          "Ahora la cámara y el móvil se envían paquetes a la dirección pública del otro <b>en el mismo momento</b>. Cada paquete saliente abre una entrada en su propio NAT.",
          "Así que cuando llega el paquete del otro lado, coincide y entra: una conexión directa. Si los NAT son demasiado estrictos, las apps recurren a un servidor relay (TURN)."
        ],
        "takeaway": "Detrás de CGNAT nadie puede llamar hacia dentro; en su lugar, ambos lados llaman hacia fuera a la vez.",
        "metrics": [ { "label": "Cámara alcanzable", "value": "sí, directo" } ],
        "flows": [ "punch", null, "video", "punch" ]
      }
    ],
    "quiz": [
      {
        "q": "Tu router muestra como dirección WAN 100.72.5.9. ¿Qué te dice eso?",
        "options": [
          "Tienes una dirección IPv4 pública",
          "Tu ISP usa CGNAT: estás detrás de un segundo NAT",
          "Tu router está mal configurado",
          "Estás en IPv6"
        ],
        "why": "100.64.0.0/10 (100.64.0.0–100.127.255.255) es espacio de direcciones compartido para carrier-grade NAT, así que el ISP traduce otra vez antes de internet."
      },
      {
        "q": "¿Por qué el hole punching necesita que ambos lados envíen más o menos a la vez?",
        "options": [
          "Para duplicar la velocidad",
          "El paquete saliente de cada lado crea la entrada NAT que deja pasar el paquete del otro",
          "Los servidores STUN solo responden a parejas",
          "Para cifrar la conexión"
        ],
        "why": "Los NAT solo aceptan paquetes entrantes que coinciden con una entrada creada por tráfico saliente, así que cada lado debe enviar primero para abrir su propia puerta."
      }
    ]
  },
  "ipv6": {
    "title": "IPv6: por qué, y qué cambia",
    "summary": "Un ISP da a una casa un /56 de IPv6; cada dispositivo configura su propia dirección global con SLAAC, NAT desaparece y el firewall del router aún tiene que bloquear el tráfico no invitado.",
    "nodes": {
      "isp": { "label": "ISP", "sub": "reparte /56s" },
      "rtr": { "label": "Router de casa", "sub": "esperando un prefijo" },
      "ana": { "label": "Laptop de Ana", "sub": "aún sin IPv6" },
      "srv": { "label": "shop.example", "sub": "2001:db8:5::10" },
      "scan": { "label": "Extraño", "sub": "intenta conectar" }
    },
    "edges": {
      "i-r": "prefijo"
    },
    "steps": [
      {
        "title": "IPv4 se agotó",
        "text": [
          "IPv4 tiene direcciones de 32 bits, unos 4,300 millones, y los registros regionales repartieron sus últimos bloques libres entre 2011 y 2019. NAT y CGNAT son los parches.",
          "<b>IPv6</b> usa direcciones de 128 bits: unas 3.4 × 10³⁸, suficientes para no racionar nunca más."
        ],
        "metrics": [
          { "label": "IPv4", "value": "2³² ≈ 4.3 × 10⁹" },
          { "label": "IPv6", "value": "2¹²⁸ ≈ 3.4 × 10³⁸" }
        ]
      },
      {
        "title": "El ISP da a la casa un /56",
        "text": [
          "En vez de una dirección, el ISP delega un bloque entero al router de casa: <code>2001:db8:4a00:1200::/56</code>.",
          "El router puede cortarlo en 256 <b>subredes /64</b>, una por cada red de la casa. Cada /64 por sí sola tiene 2⁶⁴ direcciones."
        ],
        "subs": { "rtr": "2001:db8:4a00:1200::/56" },
        "metrics": [ { "label": "Subredes de la casa", "value": "256 × /64" } ],
        "flows": [ "/56" ]
      },
      {
        "title": "SLAAC: los dispositivos se configuran solos",
        "text": [
          "El router anuncia \"este enlace es <code>2001:db8:4a00:1201::/64</code>\" en un router advertisement. La laptop de Ana añade su propio interface ID de 64 bits, normalmente aleatorio.",
          "Eso es <b>SLAAC</b> (stateless address autoconfiguration): no hace falta servidor DHCP."
        ],
        "subs": { "ana": "2001:db8:4a00:1201:8c3e:5f2a:91d0:7b14" },
        "flows": [ "prefijo …:1201::/64" ]
      },
      {
        "title": "Cada dispositivo tiene dirección global",
        "text": [
          "La dirección de la laptop es <b>global</b>: la tienda ve exactamente esa dirección, y las respuestas vuelven directo. Sin traducción, sin tabla NAT.",
          "Dos dispositivos pueden conectarse directamente, sin STUN ni trucos de hole punching."
        ],
        "metrics": [ { "label": "NAT", "value": "ninguno" } ],
        "flows": [ "de …:7b14", "misma dirección", "respuesta" ]
      },
      {
        "title": "Pero aún necesitas un firewall",
        "text": [
          "Sin NAT, nada impide que un extraño envíe a la dirección de la laptop. Así que los routers de casa corren un <b>firewall con estado</b>: se permiten las respuestas a conexiones iniciadas dentro, y las conexiones entrantes nuevas se bloquean por defecto."
        ],
        "takeaway": "NAT nunca fue una medida de seguridad; el firewall sí.",
        "subs": { "rtr": "firewall: entrada bloqueada" },
        "flows": [ "a …:7b14" ],
        "callout": "no responde a nada → bloquea"
      },
      {
        "title": "Dual stack: ambos a la vez",
        "text": [
          "El cambio es gradual. La mayoría de los dispositivos corren <b>dual stack</b>: una dirección IPv4 y una IPv6 lado a lado.",
          "DNS devuelve ambas (registros A y AAAA), y el dispositivo prefiere IPv6 cuando funciona. Hoy una gran parte del tráfico a los sitios grandes, cerca de la mitad, ya va por IPv6."
        ],
        "takeaway": "IPv6: direcciones enormes, autoconfiguración, sin NAT; mantén el firewall; por ahora corre ambos.",
        "subs": {
          "rtr": "IPv6 /56 + IPv4 NAT",
          "ana": "2001:db8:4a00:1201:…:7b14 + 192.168.1.20"
        },
        "flows": [ "IPv6", "IPv4 (NAT)" ]
      }
    ],
    "quiz": [
      {
        "q": "Una casa recibe un prefijo IPv6 /56. ¿Cuántas subredes /64 puede crear?",
        "options": [ "8", "56", "256", "65,536" ],
        "why": "De /56 a /64 hay 8 bits más: 2⁸ = 256 subredes."
      },
      {
        "q": "Con IPv6 y sin NAT, ¿qué impide que extraños se conecten a tu laptop?",
        "options": [
          "Nada; las direcciones IPv6 son secretas",
          "El firewall con estado del router, que bloquea por defecto las conexiones entrantes nuevas",
          "SLAAC las rechaza",
          "Las direcciones IPv6 son demasiado largas para escanear, así que no hace falta protección"
        ],
        "why": "En principio todo dispositivo es alcanzable; lo que mantiene fuera el tráfico no invitado es un firewall que solo permite respuestas a conexiones salientes."
      }
    ]
  }
});
