// Español: lessons for roadmap step 10. Translated from lessons/step10.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "http-basics": {
    "title": "HTTP/1.1: request y respuesta",
    "summary": "El navegador de Ana pide /products a shop.example: sale una línea de request y headers, vuelven un código de estado, headers y un body, y una respuesta lenta retrasa la siguiente.",
    "nodes": {
      "br": { "label": "Navegador de Ana", "sub": "shop.example" },
      "srv": { "label": "shop.example", "sub": "servidor web · :443" },
      "codes": { "label": "Códigos de estado", "sub": "2xx ok · 3xx mira en otro sitio · 4xx error del cliente · 5xx error del servidor" }
    },
    "edges": {
      "req": "request",
      "res": "respuesta"
    },
    "steps": [
      {
        "title": "El request: una línea de texto y headers",
        "text": [
          "HTTP/1.1 es texto plano. El navegador envía una <b>línea de request</b> (método, ruta, versión), luego headers como Host y luego una línea vacía.",
          "Un GET no tiene body; un POST llevaría uno tras la línea vacía."
        ],
        "metrics": [ { "label": "Método", "value": "GET" } ],
        "flows": [ "GET /products" ],
        "callout": "GET /products HTTP/1.1 · Host: shop.example"
      },
      {
        "title": "La respuesta: estado, headers, body",
        "text": [
          "El servidor responde con una línea de estado, headers, una línea vacía y el <b>body</b>: aquí 18,240 bytes de HTML.",
          "Content-Type dice qué es el body; Content-Length dice dónde termina."
        ],
        "metrics": [
          { "label": "Estado", "value": "200 OK" },
          { "label": "Body", "value": "18,240 B" }
        ],
        "flows": [ "200 OK" ],
        "callout": "HTTP/1.1 200 OK · Content-Type: text/html · Content-Length: 18240"
      },
      {
        "title": "Los códigos de estado cuentan la historia",
        "text": [
          "El <b>código de estado</b> de tres dígitos es lo primero que lee un cliente. 301 Moved Permanently viene con un header Location a seguir; 404 Not Found significa que esa ruta no existe; 503 Service Unavailable significa que lo intentes más tarde."
        ],
        "metrics": [
          { "label": "301", "value": "movido" },
          { "label": "404", "value": "no existe" },
          { "label": "503", "value": "no disponible" }
        ],
        "flows": [ "301", "404", "503" ]
      },
      {
        "title": "Keep-alive: reutiliza la conexión",
        "text": [
          "Abrir una conexión TCP cuesta un viaje de ida y vuelta, así que HTTP/1.1 la mantiene abierta por defecto: una <b>conexión persistente</b>.",
          "El siguiente request, GET /logo.png, sale por la misma conexión sin handshake nuevo."
        ],
        "subs": { "br": "1 conexión, reutilizada" },
        "metrics": [ { "label": "Handshakes ahorrados", "value": "1 RTT c/u" } ],
        "flows": [ "GET /logo.png", "200 OK" ]
      },
      {
        "title": "Una respuesta lenta bloquea la fila",
        "text": [
          "Aunque el navegador envíe ambos requests seguidos (<em>pipelining</em>), HTTP/1.1 debe responder en orden. /products tarda 800 ms en armarse, así que el logo espera detrás, aunque ya esté listo.",
          "Eso es el <b>head-of-line blocking</b>."
        ],
        "subs": { "srv": "armando /products…" },
        "metrics": [ { "label": "Retraso del logo", "value": "+800 ms" } ],
        "flows": [ "/products", "/logo.png", "products (800 ms)", "logo espera" ],
        "callout": "logo listo, pero atascado detrás de /products"
      },
      {
        "title": "El parche: seis conexiones",
        "text": [
          "Los navegadores lo esquivan abriendo hasta unas <b>seis conexiones</b> por host y repartiendo los requests entre ellas.",
          "Ayuda, pero cada conexión necesita su propio handshake y su propia congestion window."
        ],
        "takeaway": "HTTP/1.1: un request a la vez por conexión, así que los navegadores abren varias.",
        "subs": {
          "br": "hasta 6 conexiones",
          "srv": "servidor web · :443"
        },
        "labels": { "req": "6 conexiones" },
        "flows": [ "conn 1", "conn 2", "conn 3", "respuestas" ]
      }
    ],
    "quiz": [
      {
        "q": "Un cliente pide /old-page y recibe \"301 Moved Permanently\" con \"Location: /new-page\". ¿Qué debe hacer?",
        "options": [
          "Mostrar una página de error",
          "Pedir /new-page en su lugar",
          "Reintentar /old-page más tarde",
          "Cerrar la conexión"
        ],
        "why": "Los códigos 3xx significan \"mira en otro sitio\"; el header Location dice dónde. Los navegadores lo siguen solos."
      },
      {
        "q": "Dos requests salen por la misma conexión HTTP/1.1. El primero necesita 2 s en el servidor, el segundo 10 ms. ¿Cuándo puede llegar la segunda respuesta?",
        "options": [
          "Tras unos 10 ms",
          "Solo después de enviarse la primera respuesta",
          "Nunca; HTTP/1.1 permite un request por conexión"
        ],
        "why": "Las respuestas en una conexión HTTP/1.1 vuelven en el orden de los requests, así que la rápida espera detrás de la lenta."
      }
    ]
  },
  "page-load-rtts": {
    "title": "Contar viajes de ida y vuelta al cargar una página",
    "summary": "Una carga en frío de shop.example con 100 ms de RTT gasta 400 ms en DNS, TCP, TLS y el request del HTML antes de que llegue contenido; un edge de CDN cercano baja los viajes de TCP, TLS y HTML de 300 ms a 30 ms.",
    "nodes": {
      "ana": { "label": "Navegador de Ana", "sub": "en frío: sin cache" },
      "dns": { "label": "Resolver DNS", "sub": "¿shop.example?", "tag": "DNS" },
      "orig": { "label": "Servidor origen", "sub": "RTT 100 ms", "tag": "servidor" },
      "cdn": { "label": "Edge de CDN", "sub": "RTT 10 ms", "tag": "CDN" }
    },
    "edges": {
      "a-d": "lookup",
      "a-o": "al origen",
      "o-a": "vuelta",
      "a-c": "todo"
    },
    "steps": [
      {
        "title": "Una carga en frío",
        "text": [
          "Ana abre shop.example por primera vez hoy. No hay nada en cache: ni dirección, ni conexión, ni claves.",
          "Para que las cuentas se vean, cuenta cada <b>viaje de ida y vuelta</b> como 100 ms (de juguete: el servidor está lejos)."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Transcurrido", "value": "0 ms" }
        ]
      },
      {
        "title": "Viaje 1: DNS",
        "text": [
          "Primero el nombre: un <b>lookup DNS</b> para saber que shop.example está en 203.0.113.10.",
          "Todavía no se ha movido ni un byte de la página."
        ],
        "subs": { "dns": "→ 203.0.113.10" },
        "metrics": [
          { "label": "Viajes", "value": "1" },
          { "label": "Transcurrido", "value": "100 ms" }
        ],
        "flows": [ "¿A?", "203.0.113.10" ]
      },
      {
        "title": "Viaje 2: handshake TCP",
        "text": [
          "Luego, un <b>handshake TCP</b>: sale el SYN, vuelve el SYN-ACK. El ACK de Ana puede viajar con el siguiente mensaje, así que cuesta un viaje de ida y vuelta."
        ],
        "labels": {
          "a-o": "SYN",
          "o-a": "SYN-ACK"
        },
        "metrics": [
          { "label": "Viajes", "value": "2" },
          { "label": "Transcurrido", "value": "200 ms" }
        ],
        "flows": [ "SYN", "SYN-ACK" ]
      },
      {
        "title": "Viaje 3: TLS 1.3",
        "text": [
          "HTTPS necesita claves. Un handshake <b>TLS 1.3</b> toma un viaje de ida y vuelta: sale el ClientHello, vuelven el ServerHello y el certificado. (TLS 1.2 necesitaba dos.)"
        ],
        "subs": { "ana": "TLS listo" },
        "labels": {
          "a-o": "ClientHello",
          "o-a": "ServerHello"
        },
        "metrics": [
          { "label": "Viajes", "value": "3" },
          { "label": "Transcurrido", "value": "300 ms" }
        ],
        "flows": [ "ClientHello", "ServerHello + cert" ]
      },
      {
        "title": "Viaje 4: el HTML, y lo que viene",
        "text": [
          "Solo ahora sale GET /. El primer byte de HTML llega a los 400 ms: el <b>time to first byte</b>.",
          "Luego el HTML nombra CSS, scripts e imágenes, que cuestan al menos otro viaje, así que el contenido aparece a los 500 ms o más."
        ],
        "labels": {
          "a-o": "GET",
          "o-a": "HTML"
        },
        "metrics": [
          { "label": "Primer byte HTML", "value": "400 ms" },
          { "label": "Página con estilo", "value": "500+ ms" }
        ],
        "flows": [ "GET /", "HTML", "CSS, JS…" ]
      },
      {
        "title": "Viajes más cortos: un edge de CDN",
        "text": [
          "Una <b>CDN</b> tiene servidores cerca de los usuarios. Los viajes de TCP, TLS y HTML de Ana van ahora a un edge a 10 ms: 30 ms en vez de 300, y el CSS y las imágenes en cache salen del mismo sitio.",
          "Menos viajes, y más cortos, le ganan a un tubo más ancho."
        ],
        "takeaway": "Cuenta primero los viajes de ida y vuelta: DNS, TCP, TLS, HTML. Cada uno cuesta un RTT completo.",
        "metrics": [
          { "label": "Origen", "value": "400 ms" },
          { "label": "Edge de CDN", "value": "~130 ms" }
        ],
        "flows": [ "TCP", "TLS", "HTML" ]
      }
    ],
    "quiz": [
      {
        "q": "Una carga HTTPS en frío (TLS 1.3) por un camino con 60 ms de RTT, y DNS también tarda 60 ms. ¿Cuándo llega el primer byte de HTML, sin contar el tiempo del servidor?",
        "options": [ "60 ms", "180 ms", "240 ms", "360 ms" ],
        "why": "Cuatro viajes: DNS, TCP, TLS 1.3 y el request del HTML. 4 × 60 ms = 240 ms."
      },
      {
        "q": "¿Qué cambio recorta más una carga en frío para usuarios lejos del origen?",
        "options": [
          "Duplicar el ancho de banda del servidor",
          "Servir desde un edge de CDN cerca de los usuarios",
          "Comprimir el HTML un 10%"
        ],
        "why": "Los handshakes y los requests cuestan viajes de ida y vuelta. Un edge cercano los hace cortos; el ancho de banda apenas importa para una página pequeña."
      }
    ]
  },
  "http2": {
    "title": "HTTP/2: muchos requests en una conexión",
    "summary": "Una página de producto necesita 40 imágenes pequeñas: HTTP/2 envía los 40 requests a la vez como streams en una conexión TCP, comprime los headers repetidos, pero frena todos los streams cuando se pierde un paquete TCP.",
    "nodes": {
      "br": { "label": "Navegador de Ana", "sub": "necesita 40 imágenes" },
      "srv": { "label": "shop.example", "sub": "servidor HTTP/2" },
      "hp": { "label": "Tabla HPACK", "sub": "user-agent, cookie, accept… (guardados una vez)" }
    },
    "edges": {
      "req": "6 conexiones",
      "res": "imágenes"
    },
    "steps": [
      {
        "title": "HTTP/1.1: 40 imágenes, 7 rondas",
        "text": [
          "Una página de producto lista 40 imágenes pequeñas. Con HTTP/1.1 el navegador puede tener 6 requests en vuelo, uno por conexión, así que necesita 7 rondas.",
          "Con 100 ms de RTT son unos 700 ms, casi todo de <b>espera</b> (de juguete: imágenes diminutas, sin tiempo de servidor)."
        ],
        "metrics": [
          { "label": "Rondas", "value": "7" },
          { "label": "Tiempo", "value": "~700 ms" }
        ],
        "flows": [ "6 requests", "6 imágenes" ]
      },
      {
        "title": "Una conexión, muchos streams",
        "text": [
          "HTTP/2 usa una conexión TCP y da a cada request su propio <b>stream</b>, numerado 1, 3, 5… (impares para el cliente).",
          "Los 40 requests salen a la vez, sin esperar ninguna respuesta."
        ],
        "subs": { "br": "40 streams abiertos" },
        "labels": { "req": "1 conexión" },
        "metrics": [
          { "label": "Conexiones", "value": "1" },
          { "label": "Requests en vuelo", "value": "40" }
        ],
        "flows": [ "stream 1", "stream 3", "stream 5", "… stream 79" ]
      },
      {
        "title": "Frames binarios, intercalados",
        "text": [
          "Todo viaja como <b>frames</b> binarios: HEADERS y DATA, cada uno marcado con su número de stream. El servidor intercala frames de muchas imágenes en la misma conexión.",
          "Las 40 llegan en más o menos un viaje de ida y vuelta más el tiempo de transferencia."
        ],
        "subs": { "br": "40 imágenes cargadas" },
        "metrics": [ { "label": "Tiempo", "value": "~100 ms + transferencia" } ],
        "flows": [ "DATA s1", "DATA s7", "DATA s3", "DATA s5" ]
      },
      {
        "title": "HPACK: los headers repetidos, una vez",
        "text": [
          "Cada request repite los mismos headers: user-agent, cookies, accept. Pueden ser 700 bytes, 40 veces.",
          "<b>HPACK</b> mantiene una tabla en ambos extremos: un header ya visto se envía como un índice corto, así que la mayoría de los requests se reducen a unas pocas decenas de bytes."
        ],
        "metrics": [
          { "label": "Primer request", "value": "~700 B" },
          { "label": "Siguientes", "value": "~30 B" }
        ],
        "flows": [ "700 B (primero)", "~30 B" ]
      },
      {
        "title": "Un paquete perdido frena todos los streams",
        "text": [
          "La trampa: debajo de HTTP/2 sigue habiendo un solo flujo de bytes TCP. Si se pierde un paquete de la imagen 4 (stream 7), TCP retiene cada byte posterior hasta que llega el reenvío.",
          "Los frames de otras imágenes que ya llegaron quedan sin entregar: el <b>head-of-line blocking</b> de TCP."
        ],
        "takeaway": "HTTP/2 arregló el head-of-line blocking en HTTP, no en el TCP de debajo.",
        "subs": { "br": "esperando 1 reenvío" },
        "metrics": [
          { "label": "Streams bloqueados", "value": "todos" },
          { "label": "Espera extra", "value": "≥ 1 RTT" }
        ],
        "flows": [ "s7 perdido", "s9 retenido", "s11 retenido" ],
        "callout": "TCP: los bytes tras el hueco esperan"
      }
    ],
    "quiz": [
      {
        "q": "¿Por qué HTTP/2 puede enviar 40 requests a la vez en una conexión y HTTP/1.1 no?",
        "options": [
          "HTTP/2 usa UDP",
          "Cada request es un stream aparte cuyos frames llevan un stream ID, así que las respuestas pueden intercalarse",
          "Los servidores HTTP/2 son más rápidos"
        ],
        "why": "Los stream IDs permiten a ambos lados mezclar frames de muchos requests en una conexión y aun así separarlos."
      },
      {
        "q": "En un enlace móvil con pérdidas, HTTP/2 a veces rinde peor que HTTP/1.1 con 6 conexiones. ¿Por qué?",
        "options": [
          "HPACK se rompe con las pérdidas",
          "Un paquete perdido bloquea todos los streams de la única conexión TCP; con 6 conexiones solo bloquea una",
          "HTTP/2 desactiva la retransmisión"
        ],
        "why": "TCP entrega los bytes en orden. Con todo en una conexión, una sola pérdida frena todos los streams."
      }
    ]
  },
  "http3-quic": {
    "title": "HTTP/3 y QUIC",
    "summary": "El móvil de Ana carga shop.example por QUIC: un viaje de ida y vuelta para conectar (cero al reanudar), un paquete perdido solo retrasa su propio stream, y la conexión sobrevive al paso del Wi-Fi del café a 4G.",
    "nodes": {
      "ph": { "label": "Móvil de Ana", "sub": "HTTP/3" },
      "wifi": { "label": "Wi-Fi del café", "sub": "el móvil es 192.0.2.44", "tag": "red" },
      "lte": { "label": "Red 4G", "sub": "el móvil es 198.51.100.77", "tag": "red" },
      "srv": { "label": "shop.example", "sub": "QUIC · UDP 443" }
    },
    "edges": {
      "p-w": "UDP",
      "w-s": "UDP",
      "p-l": "UDP",
      "l-s": "UDP"
    },
    "steps": [
      {
        "title": "QUIC: el transporte rehecho sobre UDP",
        "text": [
          "<b>QUIC</b> corre sobre UDP port 443 y hace él mismo el trabajo de transporte: entrega fiable, streams y control de congestión, todo cifrado. HTTP/3 es HTTP encima de él.",
          "Construirlo sobre UDP permitió lanzarlo en apps y navegadores sin cambiar cada router y cada kernel."
        ],
        "metrics": [
          { "label": "Corre sobre", "value": "UDP 443" },
          { "label": "Cifrado", "value": "siempre" }
        ],
        "flows": [ "QUIC", "QUIC" ]
      },
      {
        "title": "Un handshake en vez de dos",
        "text": [
          "TCP + TLS 1.3 necesita dos viajes de ida y vuelta antes de un request: uno para TCP, otro para TLS. QUIC lleva los mensajes de TLS 1.3 dentro de su propio handshake, así que conexión y claves cuestan <b>un viaje</b>."
        ],
        "metrics": [
          { "label": "TCP + TLS 1.3", "value": "2 RTT" },
          { "label": "QUIC", "value": "1 RTT" }
        ],
        "flows": [ "Initial + ClientHello", "Initial + ClientHello", "ServerHello" ]
      },
      {
        "title": "0-RTT al volver",
        "text": [
          "Ana visitó el sitio ayer, así que su móvil guardó un ticket de reanudación. Envía el GET en su primerísimo paquete: <b>0-RTT</b>.",
          "La trampa: un atacante podría repetir esos datos tempranos, así que los servidores solo los aceptan para requests seguros como GET."
        ],
        "subs": { "ph": "reanudada · 0-RTT" },
        "metrics": [ { "label": "Espera antes del request", "value": "0 RTT" } ],
        "flows": [ "hello + GET", "hello + GET", "página" ]
      },
      {
        "title": "Una pérdida solo frena su propio stream",
        "text": [
          "La página pide CSS en el stream 0, un script en el stream 4 y una imagen en el stream 8. Se pierde un paquete de la imagen.",
          "QUIC numera y reenvía por stream, así que los streams 0 y 4 se entregan de inmediato: cada stream es <b>independiente</b>. Solo la imagen espera."
        ],
        "subs": { "ph": "CSS ✓ JS ✓ imagen…" },
        "metrics": [ { "label": "Streams bloqueados", "value": "1 de 3" } ],
        "flows": [ "stream 0", "stream 4", "stream 8 perdido", "CSS, JS ✓" ]
      },
      {
        "title": "Al salir del café: la conexión sobrevive",
        "text": [
          "Ana sale; su móvil pasa a 4G y recibe una nueva dirección IP. Una conexión TCP, atada a la dirección y el port viejos, se rompería.",
          "Los paquetes QUIC llevan un <b>connection ID</b>, así que tras una comprobación rápida del nuevo camino el servidor sigue con la misma conexión."
        ],
        "takeaway": "QUIC: setup en 1 RTT, recuperación de pérdidas por stream, conexiones que sobreviven a un cambio de red.",
        "subs": {
          "wifi": "fuera de alcance",
          "ph": "misma conexión"
        },
        "metrics": [
          { "label": "IP nueva", "value": "198.51.100.77" },
          { "label": "Reconexión", "value": "ninguna" }
        ],
        "flows": [ "conn ID 7f3a", "conn ID 7f3a" ]
      }
    ],
    "quiz": [
      {
        "q": "En un camino con 100 ms de RTT, ¿cuánto falta para poder enviar el primer request HTTP en una conexión totalmente nueva?",
        "options": [
          "TCP + TLS 1.3: 100 ms; QUIC: 0 ms",
          "TCP + TLS 1.3: 200 ms; QUIC: 100 ms",
          "Ambos: 200 ms",
          "TCP + TLS 1.3: 300 ms; QUIC: 200 ms"
        ],
        "why": "TCP necesita un viaje de ida y vuelta y TLS 1.3 otro. QUIC los combina en uno. 0-RTT solo aplica al reanudar una sesión anterior."
      },
      {
        "q": "¿Por qué una conexión QUIC sobrevive al cambio de Wi-Fi a 4G y una conexión TCP no?",
        "options": [
          "Los paquetes QUIC llevan un connection ID en vez de depender de la tupla IP/port",
          "La red 4G reenvía la IP vieja",
          "QUIC reconecta tan rápido que nadie lo nota"
        ],
        "why": "TCP identifica una conexión por direcciones y ports, que cambian. QUIC encuentra la conexión por su ID y valida el nuevo camino."
      }
    ]
  }
});
