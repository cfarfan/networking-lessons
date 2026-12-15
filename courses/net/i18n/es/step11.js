// Español: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Cuando el servidor tiene novedades: polling, long polling, SSE",
    "summary": "Una página de seguimiento de envíos con 10,000 espectadores pasa de preguntar cada 5 segundos a un stream abierto en el que escribe el servidor.",
    "nodes": {
      "ana": { "label": "Navegador de Ana", "sub": "sigue el pedido #881" },
      "server": { "label": "Servidor de tracking", "sub": "10,000 espectadores" },
      "courier": { "label": "App del repartidor", "sub": "posición nueva cada minuto" }
    },
    "edges": {
      "a-s": "GET /status",
      "s-a": "sin cambios",
      "c-s": "posición"
    },
    "steps": [
      {
        "title": "Polling: \"¿algo nuevo?\" cada 5 s",
        "text": [
          "Ana sigue su paquete. La página usa <b>polling</b>: cada 5 segundos envía un request nuevo y pregunta el estado.",
          "El repartidor solo mueve el pin una vez por minuto, así que 11 de cada 12 respuestas dicen \"sin cambios\". Con 10,000 espectadores son 2,000 requests por segundo, casi todos desperdiciados."
        ],
        "metrics": [
          { "label": "Requests", "value": "2,000 / s" },
          { "label": "Con novedad", "value": "1 de 12" }
        ],
        "flows": [ "GET", "sin cambios" ]
      },
      {
        "title": "La novedad espera al siguiente poll",
        "text": [
          "Cuando el repartidor sí envía una posición, el servidor no puede avisar a Ana. Debe esperar a que llegue su siguiente request, hasta 5 s después (2.5 s de media).",
          "Hacer polling cada 1 s reduciría la espera, pero multiplicaría la carga por cinco: 10,000 requests por segundo. Ese trade-off es el <b>impuesto del polling</b>."
        ],
        "labels": { "s-a": "pos nueva" },
        "metrics": [
          { "label": "Retraso", "value": "hasta 5 s" },
          { "label": "Poll cada 1 s", "value": "10,000 / s" }
        ],
        "flows": [ "pos", "GET", "pos nueva" ]
      },
      {
        "title": "Long polling: mantén el request abierto",
        "text": [
          "Con <b>long polling</b> el servidor no responde \"sin cambios\". Mantiene el request abierto hasta que hay novedad, o hasta un timeout como 30 s.",
          "En cuanto Ana recibe una respuesta, su página pregunta otra vez. Las novedades llegan casi al instante, y los requests bajan a unos 330 por segundo."
        ],
        "labels": { "a-s": "GET, retenido" },
        "metrics": [
          { "label": "Requests", "value": "~330 / s" },
          { "label": "Retraso", "value": "~0 s" }
        ],
        "flows": [ "GET (retenido)", "pos", "pos nueva" ],
        "callout": "10,000 requests esperando · responde con novedad o a los 30 s"
      },
      {
        "title": "Server-Sent Events: una respuesta que nunca termina",
        "text": [
          "Con <b>Server-Sent Events</b> (SSE) el navegador envía un GET y el servidor responde con <code>text/event-stream</code>, y sigue escribiendo.",
          "Cada evento son unas pocas líneas de texto con un <code>id</code> y <code>data</code>. Un request por espectador, mientras la página esté abierta."
        ],
        "labels": {
          "a-s": "GET, una vez",
          "s-a": "event stream"
        },
        "metrics": [
          { "label": "Requests", "value": "1 por espectador" },
          { "label": "Streams abiertos", "value": "10,000" }
        ],
        "flows": [ "pos", "id: 41", "id: 42" ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "Se cae la conexión: sigue donde lo dejaste",
        "text": [
          "El tren de Ana entra en un túnel y el stream se corta. El EventSource del navegador reconecta solo unos segundos después.",
          "Envía <b>Last-Event-ID</b>: 42, así que el servidor repite el evento 43, que Ana se perdió, y continúa."
        ],
        "takeaway": "Polling pregunta, long polling espera, SSE transmite. Para novedades del servidor al navegador, SSE es lo más simple que va en vivo.",
        "labels": { "a-s": "reconecta" },
        "metrics": [ { "label": "Eventos perdidos", "value": "0" } ],
        "flows": [ "Last-Event-ID: 42", "id: 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Una página de bolsa hace polling cada 2 s para 6,000 espectadores, pero los precios cambian una vez cada 20 s. ¿Cuántos requests por segundo, más o menos, no traen novedad?",
        "options": [ "300", "2,700", "3,000", "6,000" ],
        "why": "6,000 espectadores / 2 s = 3,000 requests por segundo. Solo 1 poll de cada 10 ve un cambio, así que unos 2,700 por segundo vuelven vacíos."
      },
      {
        "q": "Un stream SSE se corta tras el evento 118. ¿Qué permite al servidor no perder los eventos 119 y 120?",
        "options": [
          "El navegador reenvía el body de su último GET",
          "El navegador reconecta con Last-Event-ID: 118",
          "TCP retransmite los eventos perdidos tras reconectar",
          "El servidor cambia a long polling"
        ],
        "why": "EventSource reconecta solo y envía el último id que vio; el servidor repite todo lo posterior. Una conexión TCP nueva no puede retransmitir datos de la vieja."
      }
    ]
  },
  "websockets": {
    "title": "WebSockets",
    "summary": "Una app de chat de equipo mantiene abiertas 50,000 conexiones bidireccionales: un upgrade HTTP, luego frames en ambos sentidos, pings para seguir vivas y reconexiones cuidadosas cuando se reemplaza un servidor.",
    "nodes": {
      "ben": { "label": "Laptop de Ben", "sub": "pestaña de chat abierta" },
      "ana": { "label": "Móvil de Ana", "sub": "mismo canal" },
      "lb": { "label": "Load balancer", "sub": "un socket, un servidor" },
      "ws1": { "label": "Servidor chat A", "sub": "25,000 sockets abiertos" },
      "ws2": { "label": "Servidor chat A'", "sub": "versión nueva, vacío" }
    },
    "edges": {
      "b-l": "GET + Upgrade",
      "a-l": "socket",
      "l-1": "mismo socket",
      "l-2": "reconecta"
    },
    "steps": [
      {
        "title": "Empieza como un request HTTP",
        "text": [
          "Ben abre el chat. Su navegador envía un GET normal con <code>Upgrade: websocket</code>, pidiendo cambiar de protocolo en esta conexión.",
          "El servidor acepta con <b>101 Switching Protocols</b>. Desde ahí la conexión TCP ya no es HTTP: lleva frames WebSocket."
        ],
        "metrics": [
          { "label": "Sockets abiertos", "value": "50,000" },
          { "label": "Por servidor", "value": "25,000" }
        ],
        "flows": [ "Upgrade", "Upgrade", "101", "101" ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Ahora ambos lados pueden hablar cuando quieran",
        "text": [
          "Ben escribe \"¿deploy listo?\". Viaja como un <b>frame</b> pequeño, con solo 2–14 bytes de header, sin request nuevo.",
          "El servidor lo empuja directo por el socket abierto de Ana. Ningún lado tiene que preguntar primero: el canal es bidireccional."
        ],
        "labels": { "b-l": "frames" },
        "flows": [ "frame", "frame", "push", "push" ],
        "callout": "Ben: ¿deploy listo?"
      },
      {
        "title": "Los sockets callados se cortan, así que haz ping",
        "text": [
          "Ana lee pero no dice nada durante minutos. Las cajas NAT y los proxies cortan las conexiones que parecen inactivas, a menudo tras unos 60 s, sin avisar a ningún extremo.",
          "Así que el servidor envía un frame <b>ping</b> cada 30 s y el móvil responde con un pong. Ese tráfico mantiene abierto el camino y prueba que el otro lado sigue vivo."
        ],
        "metrics": [
          { "label": "Ping cada", "value": "30 s" },
          { "label": "Corte por inactividad", "value": "~60 s" }
        ],
        "flows": [ "ping", "ping", "pong", "pong" ]
      },
      {
        "title": "Cada socket está atado a un servidor",
        "text": [
          "Toca desplegar el servidor A. Sus 25,000 sockets viven en esa máquina; el load balancer no puede moverlos a otra.",
          "Así que A <b>se vacía</b>: deja de aceptar sockets nuevos y envía a cada cliente un frame Close (código 1001, \"going away\"). Una copia nueva, A', está lista."
        ],
        "subs": { "ws1": "vaciándose" },
        "metrics": [ { "label": "Clientes a mover", "value": "25,000" } ],
        "flows": [ "Close 1001", "Close", "Close" ]
      },
      {
        "title": "Reconecta con backoff y jitter",
        "text": [
          "Si 25,000 clientes reconectan en el mismo segundo, A' se inunda. Cada cliente espera un tiempo aleatorio de 0–5 s antes de reconectar, y duplica ese límite tras cada fallo: 10 s, 20 s…",
          "Eso es <b>exponential backoff con jitter</b>. Las reconexiones se reparten y A' se llena sin sobresaltos."
        ],
        "takeaway": "Los sockets de larga vida necesitan keepalives, vaciados ordenados y reconexiones con jitter.",
        "subs": {
          "ws2": "25,000 sockets abiertos",
          "ws1": "vacío, se puede parar"
        },
        "labels": {
          "a-l": "reconecta",
          "b-l": "reconecta"
        },
        "metrics": [
          { "label": "Todos a la vez", "value": "25,000 / s" },
          { "label": "Con jitter", "value": "~5,000 / s" }
        ],
        "flows": [ "reintento +0.4 s", "reintento +1.7 s", "Upgrade" ]
      }
    ],
    "quiz": [
      {
        "q": "Un chat WebSocket funciona en la oficina, pero los móviles con datos móviles dejan de recibir mensajes en silencio tras un minuto sin actividad. ¿Cuál es la solución más probable?",
        "options": [
          "Pasar el servidor a HTTP/2",
          "Enviar frames ping/pong cada 20–30 s",
          "Usar una ventana TCP más grande",
          "Abrir un socket nuevo por cada mensaje"
        ],
        "why": "Un middlebox cortó la conexión inactiva sin avisar a ningún lado. Los pings regulares la mantienen activa y revelan pronto los extremos muertos."
      },
      {
        "q": "¿Por qué los clientes añaden jitter aleatorio a su espera de reconexión?",
        "options": [
          "Para hacer más seguro el handshake WebSocket",
          "Para que miles de clientes cortados en el mismo momento no reconecten todos en el mismo instante",
          "Porque los navegadores bloquean reconectar antes de 5 s",
          "Para mantener la conexión atada al servidor viejo"
        ],
        "why": "Los clientes desconectados juntos reintentarían juntos. El azar reparte la manada en el tiempo, así que el servidor nuevo no se cae."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Transmitir una respuesta, y backpressure",
    "summary": "Un servidor transmite un archivo de 4 GB a un móvil que lee 2 MB/s; sin backpressure su memoria sube a 2 GB, con backpressure se mantiene plana.",
    "nodes": {
      "file": { "label": "Backup", "sub": "4 GB · disco 500 MB/s" },
      "app": { "label": "Servidor descargas", "sub": "memoria: 50 MB" },
      "buf": { "label": "Buffer del socket", "sub": "kernel · ~4 MB" },
      "ana": { "label": "Móvil de Ana", "sub": "lee 2 MB/s en 4G" }
    },
    "edges": {
      "f-a": "lee 64 KB",
      "a-b": "escribe",
      "b-p": "datos",
      "p-b": "ACKs",
      "b-a": "lleno: espera"
    },
    "steps": [
      {
        "title": "Envía el body trozo a trozo",
        "text": [
          "Ana descarga un backup de 4 GB. El servidor nunca lo carga entero: lee 64 KB, los escribe en el socket, lee el siguiente trozo. Eso es <b>streaming</b>.",
          "HTTP/1.1 usa chunked transfer cuando aún no se sabe el tamaño (los tokens de un modelo de IA); HTTP/2 envía frames DATA. La misma idea."
        ],
        "metrics": [
          { "label": "Archivo", "value": "4 GB" },
          { "label": "Memoria", "value": "50 MB" }
        ],
        "flows": [ "chunk", "chunk", "chunk" ]
      },
      {
        "title": "El lector es 250× más lento",
        "text": [
          "El disco da 500 MB/s; el móvil de Ana en 4G acepta 2 MB/s. La <b>receive window</b> de TCP le dice al servidor cuánto más puede aceptar el móvil.",
          "Pronto la ventana está llena y el buffer del socket del kernel, de unos pocos MB, también. Los datos solo pueden salir tan rápido como lee Ana."
        ],
        "subs": { "buf": "kernel · 4 MB, lleno" },
        "metrics": [
          { "label": "Disco", "value": "500 MB/s" },
          { "label": "Móvil", "value": "2 MB/s" }
        ],
        "flows": [ "segmento", "ventana: 0" ]
      },
      {
        "title": "Ignóralo, y la memoria explota",
        "text": [
          "Un servidor ingenuo sigue leyendo el archivo igualmente y mete cada chunk que no puede enviar en una <b>cola sin límite</b> en su propia memoria.",
          "Cuatro segundos después hay 2 GB esperando en RAM. Diez descargas lentas como la de Ana y el proceso se queda sin memoria y lo matan."
        ],
        "subs": { "app": "memoria: 2 GB en cola" },
        "metrics": [
          { "label": "Memoria", "value": "2 GB" },
          { "label": "10 usuarios así", "value": "sin memoria" }
        ],
        "flows": [ "chunk", "bloqueado" ],
        "callout": "cola: 32,000 chunks y creciendo"
      },
      {
        "title": "Backpressure: el buffer lleno dice \"espera\"",
        "text": [
          "La solución es el <b>backpressure</b>. Cuando el buffer del socket está lleno, un write se bloquea o responde \"ahora no\" (en Node, <code>write()</code> devuelve false).",
          "El servidor hace caso: deja de leer el archivo hasta que el buffer se vacía. Nada se acumula en su memoria."
        ],
        "subs": { "app": "memoria: 50 MB, pausa" },
        "metrics": [ { "label": "Memoria", "value": "50 MB" } ],
        "flows": [ "pausa" ]
      },
      {
        "title": "El lector más lento marca el ritmo",
        "text": [
          "El móvil de Ana lee, los ACKs abren la ventana, el buffer se vacía y el servidor lee los siguientes 64 KB. Toda la cadena va a 2 MB/s, <b>de extremo a extremo</b>.",
          "La misma cadena sirve para un stream de tokens de IA: un cliente lento frena las escrituras del servidor en vez de llenarle la memoria."
        ],
        "takeaway": "Nunca uses un buffer sin límite: cuando el lector es lento, pausa al escritor.",
        "subs": {
          "app": "memoria: 50 MB, plana",
          "buf": "kernel · ~4 MB"
        },
        "labels": { "b-a": "vacío: sigue" },
        "metrics": [
          { "label": "Memoria", "value": "50 MB, plana" },
          { "label": "Velocidad", "value": "2 MB/s de punta a punta" }
        ],
        "flows": [ "ventana abierta", "vacío", "chunk", "chunk" ]
      }
    ],
    "quiz": [
      {
        "q": "Un proxy lee de un backend rápido y escribe a clientes lentos. Su memoria crece hasta que se cae. ¿Qué falta?",
        "options": [
          "Una ventana inicial TCP más grande",
          "Backpressure: dejar de leer del backend mientras el socket del cliente está lleno",
          "Chunked transfer encoding",
          "Más hilos de trabajo"
        ],
        "why": "El proxy sigue aceptando datos que no puede pasar. Pausar el lado de lectura cuando el de escritura está lleno mantiene la memoria acotada."
      }
    ]
  }
});
