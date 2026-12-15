// Español: lessons for roadmap step 3. Translated from lessons/step03.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ip-subnets": {
    "title": "Direcciones y subredes",
    "summary": "La laptop de Ana en 192.168.1.20/24 divide cada dirección en una parte de red y una parte de host, y la usa para decidir: entregar directo o dar el paquete al router.",
    "nodes": {
      "o1": { "label": "192", "sub": "8 bits" },
      "o2": { "label": "168", "sub": "8 bits" },
      "o3": { "label": "1", "sub": "8 bits" },
      "o4": { "label": "20", "sub": "8 bits" },
      "mask": { "label": "/24 = máscara 255.255.255.0", "sub": "primeros 24 bits: red" },
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "tv": { "label": "Smart TV", "sub": "192.168.1.30" },
      "rtr": { "label": "Router de casa", "sub": "192.168.1.1 · gateway" },
      "srv": { "label": "shop.example", "sub": "203.0.113.10" }
    },
    "edges": {
      "a-t": "directo",
      "a-r": "al gateway",
      "r-s": "internet"
    },
    "groups": {
      "home": "Red de casa 192.168.1.0/24"
    },
    "steps": [
      {
        "title": "Una dirección IPv4 son 32 bits",
        "text": [
          "La laptop de Ana tiene la dirección <code>192.168.1.20</code>. Es un número de 32 bits, escrito como cuatro trozos de 8 bits (0–255) con puntos.",
          "Eso da unos 4,300 millones de <b>direcciones IPv4</b> posibles."
        ],
        "metrics": [
          { "label": "Bits", "value": "32" },
          { "label": "Direcciones", "value": "≈ 4,300 millones" }
        ]
      },
      {
        "title": "/24: la parte de red y la parte de host",
        "text": [
          "La dirección viene con una <b>longitud de prefijo</b>: <code>/24</code>. Los primeros 24 bits (<code>192.168.1</code>) nombran la red; los últimos 8 bits (<code>20</code>) nombran el dispositivo dentro de ella.",
          "La misma división a veces se escribe como máscara, 255.255.255.0."
        ],
        "subs": {
          "o1": "red",
          "o2": "red",
          "o3": "red",
          "o4": "host"
        }
      },
      {
        "title": "Un /24 = 256 direcciones",
        "text": [
          "Con 8 bits de host hay 2⁸ = 256 direcciones, de <code>.0</code> a <code>.255</code>. Ese bloque es una <b>subred</b>.",
          "<code>.0</code> nombra la red en sí y <code>.255</code> es el broadcast de la subred, así que quedan 254 para dispositivos."
        ],
        "subs": { "o4": ".0 – .255" },
        "metrics": [
          { "label": "Direcciones", "value": "256" },
          { "label": "Hosts útiles", "value": "254" }
        ]
      },
      {
        "title": "Misma subred: entrega directa",
        "text": [
          "Ana envía un video a la TV en <code>192.168.1.30</code>. Su laptop compara los primeros 24 bits: <code>192.168.1</code> = <code>192.168.1</code>.",
          "Misma subred, así que es un <b>vecino</b>: el paquete va directo por el enlace local, sin router de por medio."
        ],
        "subs": {
          "o1": "vs 192",
          "o2": "vs 168",
          "o3": "vs 1",
          "o4": "vs 30"
        },
        "flows": [ "a .30" ],
        "callout": "192.168.1 = 192.168.1 → local"
      },
      {
        "title": "Otra subred: envíalo al gateway",
        "text": [
          "Ahora Ana abre shop.example en <code>203.0.113.10</code>. Los primeros 24 bits difieren, así que no está en su enlace.",
          "Su laptop entrega el paquete a su <b>default gateway</b>, el router en <code>192.168.1.1</code>, que lo reenvía hacia internet."
        ],
        "takeaway": "Compara los bits de red: misma subred → envía directo; distinta → envía al default gateway.",
        "subs": {
          "o1": "vs 203",
          "o2": "vs 0",
          "o3": "vs 113",
          "o4": "vs 10"
        },
        "flows": [ "a 203.0.113.10", null ],
        "callout": "203.0.113 ≠ 192.168.1 → gateway"
      }
    ],
    "quiz": [
      {
        "q": "Una laptop es 10.20.30.40/24. ¿Qué dirección está en la misma subred?",
        "options": [ "10.20.31.40", "10.20.30.200", "10.21.30.40", "10.20.40.30" ],
        "why": "Con /24 los tres primeros números deben coincidir: 10.20.30.x. Solo 10.20.30.200 lo cumple."
      },
      {
        "q": "¿Cuántos dispositivos pueden recibir una dirección en una subred /24?",
        "options": [ "256", "255", "254", "24" ],
        "why": "8 bits de host dan 256 direcciones, menos la dirección de red (.0) y el broadcast (.255): 254."
      }
    ]
  },
  "arp": {
    "title": "ARP: de una dirección IP a una dirección MAC",
    "summary": "La laptop de Ana conoce la IP del router pero necesita su MAC; ARP pregunta a todo el enlace, cachea la respuesta y Mallory puede engañarlo.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "192.168.1.20" },
      "sw": { "label": "Switch de casa", "sub": "un enlace" },
      "rtr": { "label": "Router", "sub": "192.168.1.1 · 58:ef:68:00:00:01" },
      "mal": { "label": "Mallory", "sub": "192.168.1.66 · 02:66:66:66:66:66", "tag": "atacante" },
      "cache": { "label": "Cache ARP de Ana", "sub": "(vacía)" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Una dirección IP, pero sin MAC",
        "text": [
          "La laptop de Ana quiere enviar un paquete a internet, así que va al gateway <code>192.168.1.1</code>.",
          "Pero en el enlace, los frames se dirigen por MAC. La laptop necesita la <b>dirección MAC</b> del router, y su cache está vacía."
        ],
        "callout": "siguiente salto 192.168.1.1, MAC = ?"
      },
      {
        "title": "\"¿Quién tiene 192.168.1.1?\"",
        "text": [
          "La laptop hace broadcast de un <b>ARP request</b> a <code>ff:ff:ff:ff:ff:ff</code>: \"¿Quién tiene 192.168.1.1? Avisa a 192.168.1.20.\"",
          "Todos los dispositivos del enlace lo reciben, Mallory incluida."
        ],
        "flows": [ "¿quién tiene .1?", null, null ]
      },
      {
        "title": "El dueño responde",
        "text": [
          "Solo el router tiene <code>192.168.1.1</code>, así que solo él responde, directo a Ana: un <b>ARP reply</b> que dice \"192.168.1.1 está en 58:ef:68:00:00:01\".",
          "Mallory ignora el request."
        ],
        "flows": [ ".1 está en 58:ef…", null ]
      },
      {
        "title": "Cachéalo y luego envía",
        "text": [
          "La laptop guarda el par en su <b>cache ARP</b>, normalmente unos minutos, para no preguntar antes de cada paquete.",
          "Ahora cada paquete para internet va en un frame dirigido a la MAC del router."
        ],
        "takeaway": "ARP: pregunta por broadcast, cachea la respuesta unicast.",
        "subs": { "cache": "192.168.1.1 → 58:ef:68:00:00:01" },
        "flows": [ "guarda", "frame a 58:ef…", null ]
      },
      {
        "title": "ARP le cree a cualquiera",
        "text": [
          "ARP no tiene prueba de quién habla. Mallory envía a Ana una respuesta que nadie pidió: \"192.168.1.1 está en 02:66:66:66:66:66\", y la repite cada pocos segundos.",
          "La laptop de Ana sobrescribe su cache. Esto es <b>ARP spoofing</b>."
        ],
        "subs": { "cache": "192.168.1.1 → 02:66:66:66:66:66" },
        "flows": [ ".1 está en 02:66…", null, "sobrescribe" ]
      },
      {
        "title": "Mallory en medio",
        "text": [
          "Los frames de Ana ahora van a Mallory, que los lee y los pasa al router real, así que nada parece roto: un <b>man-in-the-middle</b>.",
          "Defensas: switches que comparan las respuestas ARP con los registros DHCP, y cifrado (HTTPS, VPN) para que lo que ella vea sea ilegible."
        ],
        "takeaway": "ARP confía en cualquier respuesta del enlace, así que cualquiera conectado puede desviar tu tráfico.",
        "metrics": [ { "label": "Ana nota", "value": "nada" } ],
        "flows": [ "a 02:66…", null, "reenviado" ]
      }
    ],
    "quiz": [
      {
        "q": "La laptop de Ana envía un paquete a shop.example en 203.0.113.10. ¿De quién pide la MAC por ARP?",
        "options": [
          "De 203.0.113.10",
          "Del default gateway",
          "Del servidor DNS",
          "La suya propia"
        ],
        "why": "203.0.113.10 no está en su subred, así que el frame va al siguiente salto, el gateway. ARP solo resuelve direcciones del enlace local."
      },
      {
        "q": "¿Por qué Mallory puede envenenar la cache ARP de Ana?",
        "options": [
          "Las respuestas ARP van cifradas con una clave débil",
          "ARP no tiene autenticación: los hosts aceptan respuestas de cualquiera en el enlace",
          "Mallory controla el servidor DNS",
          "El router reenvía ARP a internet"
        ],
        "why": "ARP se diseñó para enlaces de confianza. Cualquier dispositivo puede reclamar cualquier IP, y la mayoría de los hosts actualizan su cache cuando se lo dicen."
      }
    ]
  },
  "longest-prefix": {
    "title": "Longest-prefix match",
    "summary": "Un router de ISP tiene tres rutas que se solapan; para cada paquete elige la más específica que coincide, y baja el TTL del paquete en uno.",
    "nodes": {
      "in": { "label": "Clientes", "sub": "llegan paquetes" },
      "rtr": { "label": "Router del ISP", "sub": "busca cada paquete" },
      "up": { "label": "Upstream", "sub": "resto de internet" },
      "ca": { "label": "Core A", "sub": "todo 10.x" },
      "br": { "label": "Sede B", "sub": "una oficina" },
      "r0": { "label": "0.0.0.0/0 → Upstream", "sub": "ruta por defecto" },
      "r8": { "label": "10.0.0.0/8 → Core A", "sub": "deben coincidir 8 bits" },
      "r24": { "label": "10.1.2.0/24 → Sede B", "sub": "deben coincidir 24 bits" }
    },
    "edges": {
      "i-r": "paquete"
    },
    "steps": [
      {
        "title": "Una tabla con rutas solapadas",
        "text": [
          "Un router de ISP tiene una <b>tabla de forwarding</b>: bloques de direcciones y adónde enviarlos. Estos tres se solapan: 10.1.2.0/24 está dentro de 10.0.0.0/8, y /0 lo cubre todo.",
          "Así que una dirección puede coincidir con varias filas. ¿Cuál gana?"
        ],
        "metrics": [ { "label": "Rutas", "value": "3" } ]
      },
      {
        "title": "Paquete 1: solo coincide la ruta por defecto",
        "text": [
          "Llega un paquete para <code>198.51.100.7</code>. No está en 10.x, así que solo coincide <code>0.0.0.0/0</code>: la <b>ruta por defecto</b>, \"todo lo demás\".",
          "Sale hacia Upstream. El router además baja su TTL de 64 a 63."
        ],
        "metrics": [ { "label": "Coincide", "value": "/0" } ],
        "flows": [ "198.51.100.7", "TTL 63" ]
      },
      {
        "title": "Paquete 2: /8 le gana a /0",
        "text": [
          "Luego, <code>10.9.8.7</code>. Coinciden dos filas: /0 y 10.0.0.0/8. El router toma la de prefijo más largo, /8, porque dice más sobre dónde vive esta dirección.",
          "Esa regla es el <b>longest-prefix match</b>."
        ],
        "metrics": [
          { "label": "Coinciden", "value": "/0, /8" },
          { "label": "Elegida", "value": "/8" }
        ],
        "flows": [ "10.9.8.7", "TTL 63" ]
      },
      {
        "title": "Paquete 3: gana la más específica",
        "text": [
          "Por último, <code>10.1.2.50</code>. Coinciden las tres filas. La /24 es la <b>más específica</b>: 24 bits concuerdan con la dirección.",
          "Va a la Sede B, aunque la /8 también \"funcionaría\". Así se puede recortar una oficina de un bloque más grande."
        ],
        "takeaway": "De todas las rutas que coinciden, usa la de prefijo más largo.",
        "metrics": [
          { "label": "Coinciden", "value": "/0, /8, /24" },
          { "label": "Elegida", "value": "/24" }
        ],
        "flows": [ "10.1.2.50", "TTL 63" ]
      },
      {
        "title": "TTL: el contador de saltos",
        "text": [
          "Cada router baja el <b>TTL</b> en uno. Un paquete que llega con TTL 1 llegaría a 0, así que el router lo descarta y envía al emisor un mensaje ICMP \"time exceeded\".",
          "Eso mata los paquetes atrapados en un bucle de routing. Traceroute lo usa a propósito para listar cada salto."
        ],
        "takeaway": "En cada salto: búsqueda por prefijo más largo, TTL − 1, reenviar (o descartar en 0).",
        "subs": { "rtr": "TTL 1 → 0: descarta" },
        "metrics": [
          { "label": "Llegó con", "value": "TTL 1" },
          { "label": "Resultado", "value": "descartado" }
        ],
        "flows": [ "TTL 1", "time exceeded" ]
      }
    ],
    "quiz": [
      {
        "q": "Rutas: 0.0.0.0/0 → X, 172.16.0.0/12 → Y, 172.16.5.0/24 → Z. ¿Adónde va un paquete para 172.16.9.1?",
        "options": [ "X", "Y", "Z", "Se descarta" ],
        "why": "172.16.9.1 no está en 172.16.5.0/24, pero sí en 172.16.0.0/12. De las dos coincidencias (/0 y /12), la /12 es más larga."
      },
      {
        "q": "Un paquete sale con TTL 3. Está en un bucle de routing. ¿Qué pasa?",
        "options": [
          "Da vueltas para siempre",
          "Tras 3 routers su TTL llega a 0; ese router lo descarta y envía ICMP time exceeded",
          "El TCP del emisor lo detiene",
          "El primer router lo descarta"
        ],
        "why": "Cada router resta 1; el que lo deja en 0 lo descarta, así que los bucles no pueden mantener vivo un paquete."
      }
    ]
  }
});
