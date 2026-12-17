// Español: lessons for roadmap step 15. Translated from lessons/step15.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ping-traceroute": {
    "title": "ping y traceroute",
    "summary": "Desde Lima, Ana comprueba con ping que un servidor en Virginia responde, luego mapea los 9 saltos intermedios con traceroute, y aprende que * * * no es una caída.",
    "nodes": {
      "ana": { "label": "Laptop de Ana", "sub": "Lima" },
      "h1": { "label": "Router de casa", "sub": "salto 1" },
      "isp": { "label": "ISP, Lima", "sub": "saltos 2–4" },
      "mia": { "label": "Miami", "sub": "saltos 5–7" },
      "srv": { "label": "shop.example", "sub": "salto 9 · Virginia" }
    },
    "edges": {
      "e3": "cable submarino"
    },
    "steps": [
      {
        "title": "ping: ¿estás ahí, y a qué distancia?",
        "text": [
          "<code>ping shop.example</code> envía un ICMP <b>Echo Request</b>; el servidor devuelve un Echo Reply. El tiempo entre ambos es el round-trip time.",
          "Cuatro respuestas, 118 ms cada una, ninguna perdida: el servidor es alcanzable. ping no te dice nada del camino intermedio."
        ],
        "metrics": [
          { "label": "RTT", "value": "118 ms" },
          { "label": "Pérdida", "value": "0%" }
        ],
        "flows": [ "echo", "echo", "echo", "echo", "reply", "reply", "reply", "reply" ]
      },
      {
        "title": "TTL 1: el primer router se delata",
        "text": [
          "Cada paquete lleva un <b>TTL</b> (time to live). Cada router lo baja en uno y descarta el paquete cuando llega a cero, devolviendo un ICMP Time Exceeded.",
          "traceroute envía su primera sonda con TTL 1. El router de casa la descarta y responde, delatándose: salto 1, 1 ms."
        ],
        "subs": { "h1": "salto 1 · 1 ms" },
        "flows": [ "TTL 1", "Time Exceeded" ],
        "callout": "1  192.168.1.1  1.0 ms"
      },
      {
        "title": "TTL 2, 3, 4, 5…: un salto más cada vez",
        "text": [
          "Las siguientes sondas salen con TTL 2, luego 3, y así. Cada una muere un router más allá, y ese router responde.",
          "El TTL 5 llega a Miami. El tiempo salta de 8 ms a 85 ms: es el <b>cable submarino</b> desde Perú, miles de kilómetros de fibra."
        ],
        "subs": {
          "isp": "saltos 2–4 · 8 ms",
          "mia": "saltos 5–7 · 85 ms"
        },
        "metrics": [
          { "label": "Lima", "value": "8 ms" },
          { "label": "Miami", "value": "85 ms" }
        ],
        "flows": [ "TTL 5", "TTL 4", "TTL 1", "Time Exceeded" ]
      },
      {
        "title": "* * * significa \"sin respuesta\", no \"caído\"",
        "text": [
          "El salto 7 muestra <code>* * *</code>: ninguna de sus tres sondas recibió respuesta. Muchos routers limitan o ignoran estos mensajes ICMP para protegerse.",
          "Los saltos 8 y 9 sí responden, así que el tráfico claramente pasa por el salto 7. Un <b>salto silencioso</b> solo es un problema si todos los saltos posteriores también callan."
        ],
        "flows": [ "TTL 7", "TTL 8 → 9" ],
        "callout": "salto 7: * * *  ·  salto 8: 112 ms"
      },
      {
        "title": "Todo el camino, salto a salto",
        "text": [
          "La sonda con TTL 9 llega al propio servidor, que responde. traceroute se detiene: 9 saltos, 118 ms.",
          "Ahora sabes adónde va el tiempo: 8 ms dentro de Perú, unos 77 ms en el cable, el resto cruzando EE. UU. Lee un <b>traceroute</b> buscando saltos que se mantienen altos, no saltos lentos aislados."
        ],
        "takeaway": "ping: ¿está arriba y a qué distancia? traceroute: qué routers hay en medio, y adónde va el tiempo.",
        "subs": { "srv": "salto 9 · 118 ms" },
        "metrics": [
          { "label": "Saltos", "value": "9" },
          { "label": "Mayor salto", "value": "+77 ms (cable)" }
        ],
        "flows": [ "TTL 9", "TTL 9", "TTL 9", "TTL 9", "reply" ]
      }
    ],
    "quiz": [
      {
        "q": "Un traceroute muestra el salto 4 como * * *, y los saltos 5 a 12 responden normal con tiempos estables. ¿Qué concluyes?",
        "options": [
          "El salto 4 está caído",
          "El camino está bien; el salto 4 simplemente no responde a estas sondas",
          "Se pierden paquetes en el salto 4",
          "El destino es inalcanzable"
        ],
        "why": "Los saltos posteriores solo pueden responder si los paquetes pasan por el salto 4. Reenvía el tráfico pero no envía las respuestas ICMP que escucha traceroute."
      },
      {
        "q": "¿Cómo hace traceroute que cada router del camino se identifique?",
        "options": [
          "Pide a cada router su nombre por DNS",
          "Envía sondas con TTL 1, 2, 3… para que cada router, por turno, descarte una y responda con Time Exceeded",
          "Lee la ruta de la respuesta del servidor",
          "Hace ping a todos los routers de internet"
        ],
        "why": "Un router que descarta un paquete con el TTL agotado devuelve un ICMP Time Exceeded, que revela su dirección y el round-trip time hasta él."
      }
    ]
  },
  "packet-capture": {
    "title": "Leer una captura de paquetes",
    "summary": "Una llamada a la API que debería tardar 0.2 s tarda 1.6 s; una captura, línea a línea, muestra un handshake sano, un servidor rápido y tres retransmisiones en un enlace con pérdidas.",
    "nodes": {
      "app": { "label": "App de Ana", "sub": "198.51.100.7" },
      "net": { "label": "Camino de red", "sub": "35 ms ida y vuelta" },
      "api": { "label": "api.shop.example", "sub": "203.0.113.20:443" },
      "cap": { "label": "tcpdump en el router · port 443", "sub": "0.000 → SYN · 0.035 ← SYN-ACK · 0.035 → ACK" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Líneas 1–3: el handshake",
        "text": [
          "Ana captura su llamada lenta con tcpdump en el router de casa, en el lado cableado del Wi-Fi. Cada línea es un paquete: una marca de tiempo, un sentido y lo que llevaba.",
          "Sale el SYN, vuelve el SYN-ACK 35 ms después, sale el ACK. Ese hueco es el <b>round-trip time</b>: el camino funciona y no es lento."
        ],
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "SYN", "SYN", "SYN-ACK", "SYN-ACK" ]
      },
      {
        "title": "Líneas 4–6: TLS, luego datos sellados",
        "text": [
          "Luego vienen ClientHello y ServerHello: el handshake TLS, un viaje de ida y vuelta más.",
          "Después, el GET viaja como <b>Application Data</b>. La captura muestra su tamaño y sus tiempos, nunca su ruta ni sus headers, salvo que le des a Wireshark las claves de sesión."
        ],
        "subs": { "cap": "0.036 → ClientHello · 0.071 ← ServerHello · 0.110 → App Data 412 B" },
        "flows": [ "ClientHello", "ClientHello", "ServerHello", "ServerHello" ]
      },
      {
        "title": "Línea 7: el servidor recibió el request",
        "text": [
          "A los 0.145 s llega el <b>ACK</b> del servidor para el GET. Es la prueba de que el request llegó al servidor; la red no lo perdió.",
          "El servidor empieza a enviar su respuesta a los 0.180 s. Solo tardó unos 50 ms en resolverla."
        ],
        "subs": { "cap": "0.145 ← ACK · 0.180 ← App Data 1,380 B (respuesta)" },
        "metrics": [ { "label": "Tiempo servidor", "value": "~50 ms" } ],
        "flows": [ "GET (sellado)", "GET (sellado)", "ACK", "ACK" ]
      },
      {
        "title": "Líneas 8–10: el mismo paquete, tres veces más",
        "text": [
          "La respuesta nunca llega a Ana: el Wi-Fi la descarta. Sin ACK, el servidor espera y la envía de nuevo, y otra vez. Wireshark marca cada una como <b>[TCP Retransmission]</b>.",
          "Las esperas se duplican, 200, 400, 800 ms: el timer de retransmisión de TCP haciendo backoff. La cuarta copia por fin llega a los 1.58 s."
        ],
        "subs": {
          "net": "Wi-Fi descartando paquetes",
          "cap": "0.380 · 0.780 · 1.580 ← [TCP Retransmission]"
        },
        "metrics": [
          { "label": "Retransmisiones", "value": "3" },
          { "label": "Tiempo perdido", "value": "1.4 s" }
        ],
        "flows": [ "datos (perdidos)", "retransmite", "retransmite", "por fin" ]
      },
      {
        "title": "Veredicto: el enlace, no el servidor",
        "text": [
          "Leídas juntas, las líneas cuentan la historia: handshake rápido, servidor rápido, una respuesta perdida tres veces de vuelta.",
          "La solución es el Wi-Fi, no el código. Una <b>captura de paquetes</b> te deja probar qué capa es culpable en vez de adivinar."
        ],
        "takeaway": "En una captura, busca los huecos: RTT en el handshake, tiempo del servidor tras el request, retransmisiones en medio.",
        "subs": { "cap": "total 1.6 s = 0.2 s de trabajo + 1.4 s de timeouts de retransmisión" },
        "metrics": [
          { "label": "Esperado", "value": "0.2 s" },
          { "label": "Medido", "value": "1.6 s" }
        ],
        "flows": [ "respuesta", "respuesta" ]
      }
    ],
    "quiz": [
      {
        "q": "En una captura, el servidor hace ACK del request 30 ms después de enviarlo, pero el primer byte de la respuesta llega 4 s después sin retransmisiones. ¿Dónde está el problema?",
        "options": [
          "Pérdida de paquetes en la red",
          "El servidor o lo que llama (base de datos, otros servicios)",
          "El handshake TLS",
          "DNS"
        ],
        "why": "El ACK rápido muestra que el request llegó; el largo silencio sin retransmisiones significa que el servidor estaba trabajando, no que se perdieran paquetes."
      },
      {
        "q": "¿Por qué no puedes ver la URL de un request HTTPS en una captura de paquetes simple?",
        "options": [
          "tcpdump descarta los headers HTTP",
          "Viaja dentro de TLS como Application Data cifrado",
          "Las URLs se envían por UDP",
          "La URL solo está en la consulta DNS"
        ],
        "why": "Tras el handshake TLS todo, incluidos método, ruta y headers, va cifrado. Solo ves tamaños y tiempos, salvo que cargues las claves de sesión."
      }
    ]
  },
  "slow-site-interview": {
    "title": "Entrevista: \"el sitio va lento\", encuentra la capa",
    "summary": "Te preguntan por qué shop.example va lento: divides un request en DNS, conexión, TLS, espera del servidor y descarga con curl, y los números señalan al backend, no a la red.",
    "nodes": {
      "curl": { "label": "Tu laptop", "sub": "tiempos de curl -w" },
      "dns": { "label": "Lookup DNS", "sub": "nombre → dirección" },
      "tcp": { "label": "Conexión TCP", "sub": "un viaje" },
      "tls": { "label": "Handshake TLS", "sub": "claves y certificado" },
      "ttfb": { "label": "Espera 1er byte", "sub": "trabaja el servidor" },
      "dl": { "label": "Descarga", "sub": "llega el body" },
      "app": { "label": "Servidor de app", "sub": "log de requests" },
      "db": { "label": "Base de datos", "sub": "tabla de pedidos" }
    },
    "edges": {
      "w-a": "mira dentro",
      "a-db": "consulta"
    },
    "steps": [
      {
        "title": "\"El sitio va lento.\" Mide antes de adivinar",
        "text": [
          "El entrevistador dice que shop.example se siente lento. No adivines. Un request pasa por capas en orden: nombre, conexión, cifrado, servidor, transferencia.",
          "Mide cada una. <code>curl -w</code> imprime el momento en que terminó cada fase; son tiempos <b>acumulados</b>, así que resta para obtener la parte de cada capa."
        ],
        "metrics": [ { "label": "Total", "value": "2.6 s" } ],
        "flows": [ "1", "2", "3", "4", "5" ],
        "callout": "dns 0.002 · connect 0.037 · tls 0.110 · primer byte 2.510 · total 2.600"
      },
      {
        "title": "DNS: 2 ms",
        "text": [
          "El lookup del nombre tardó 2 ms: la respuesta vino de una cache cercana. DNS no es el problema.",
          "Si hubiera sido 1–2 s, mirarías el <b>resolver</b>: timeouts, un upstream lento, una cache que falta."
        ],
        "subs": { "dns": "2 ms · en cache" },
        "flows": [ "2 ms" ]
      },
      {
        "title": "Conexión 35 ms, TLS 73 ms: la red está bien",
        "text": [
          "La conexión terminó a los 37 ms, así que el handshake TCP tardó 35 ms: un <b>viaje de ida y vuelta</b> al servidor. TLS terminó a los 110 ms: dos viajes más, porque este servidor aún usa TLS 1.2 (TLS 1.3 necesita uno).",
          "Ambos encajan con un camino sano de 35 ms. Sin pérdidas, sin desvíos: la red no es el problema."
        ],
        "subs": {
          "tcp": "35 ms = 1 RTT",
          "tls": "73 ms ≈ 2 RTT"
        },
        "metrics": [ { "label": "RTT", "value": "35 ms" } ],
        "flows": [ "35 ms", "73 ms" ]
      },
      {
        "title": "Primer byte a los 2.51 s: el servidor se lo guardó",
        "text": [
          "El request salió a los 0.110 s; el primer byte de la respuesta volvió a los 2.510 s. Son 2.4 s de <b>time to first byte</b>, menos un viaje de ida y vuelta por el trayecto en sí.",
          "Durante unos 2.36 s no hubo nada en el cable. El servidor, o algo que espera, estaba ocupado."
        ],
        "subs": { "ttfb": "2.4 s" },
        "metrics": [ { "label": "Time to first byte", "value": "2.4 s" } ],
        "flows": [ "2.4 s" ]
      },
      {
        "title": "Descarga 90 ms: la transferencia está bien",
        "text": [
          "La página de 120 KB llegó luego en 90 ms. El ancho de banda no es el cuello de botella, y una CDN no ayudaría mucho: ahorra viajes de ida y vuelta, no 2.4 s de trabajo del servidor.",
          "Cuenta: 0.2 s de <b>red</b>, 2.4 s de servidor. Encontraste la capa."
        ],
        "subs": { "dl": "90 ms · 120 KB" },
        "metrics": [
          { "label": "Red", "value": "0.2 s" },
          { "label": "Servidor", "value": "2.4 s" }
        ],
        "flows": [ "90 ms" ]
      },
      {
        "title": "Ahora excava en el backend",
        "text": [
          "El siguiente paso está dentro de la app: sus logs y trazas para este request. Muestran 2.3 s gastados en una consulta a la base de datos que recorre cada fila de la tabla de pedidos.",
          "Un índice lo arregla. Tu respuesta en la entrevista: mide cada capa, encuentra la <b>capa lenta</b> y profundiza solo ahí."
        ],
        "takeaway": "¿Sitio lento? Divide el request: DNS, conexión, TLS, primer byte, descarga. El mayor hueco nombra la capa.",
        "subs": { "db": "full scan: 2.3 s" },
        "flows": [ "traza", "consulta 2.3 s" ]
      }
    ],
    "quiz": [
      {
        "q": "curl reporta: dns 0.900, connect 0.935, tls 1.010, first byte 1.060, total 1.080 (segundos). ¿Dónde está la mayor parte del tiempo?",
        "options": [
          "El servidor",
          "La resolución DNS",
          "El handshake TLS",
          "La descarga"
        ],
        "why": "Los tiempos son acumulados: DNS terminó a los 0.9 s, y cada fase posterior añadió menos de 0.1 s. Mira el resolver."
      },
      {
        "q": "La fase de conexión TCP tarda 1.03 s hacia un servidor que responde al ping en 30 ms. ¿Qué sospechas?",
        "options": [
          "La base de datos",
          "El camino de red: pérdida o retransmisiones en el handshake",
          "La cache del navegador",
          "DNS"
        ],
        "why": "Un handshake debería costar un viaje de ida y vuelta. Un segundo extra encaja con un SYN perdido y reenviado tras el timeout inicial de 1 s de TCP: un problema de red."
      }
    ]
  }
});
