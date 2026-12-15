// Español: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start y AIMD",
    "summary": "Diez emisores comparten un enlace de 100 Mbit/s y a nadie le dicen su parte: cada uno tantea con slow start, luego suma un poco y divide a la mitad ante una pérdida.",
    "nodes": {
      "you": { "label": "Tu subida", "sub": "RTT 50 ms" },
      "others": { "label": "9 emisores más", "sub": "mismo enlace" },
      "rtr": { "label": "Cuello de botella", "sub": "100 Mbit/s · cola vacía", "tag": "router" },
      "srv": { "label": "Servidor", "sub": "203.0.113.80", "tag": "servidor" },
      "cwnd": { "label": "Tu cwnd", "sub": "10 segmentos" },
      "rule": { "label": "ventana = min(cwnd, rwnd)", "sub": "rwnd: lo que permite el receptor" }
    },
    "edges": {
      "y-r": "tus datos",
      "o-r": "sus datos",
      "r-s": "100 Mbit/s"
    },
    "steps": [
      {
        "title": "Diez emisores, un enlace, sin árbitro",
        "text": [
          "Tú y otros 9 suben datos por un enlace de 100 Mbit/s. Lo justo son 10 Mbit/s para cada uno, pero nadie te lo dice.",
          "Cada emisor TCP mantiene una <b>congestion window</b> (cwnd): su propia estimación de cuántos datos puede tener en vuelo."
        ],
        "metrics": [
          { "label": "Enlace", "value": "100 Mbit/s" },
          { "label": "Parte justa", "value": "10 Mbit/s" }
        ],
        "flows": [ "tú", "otros", "mezcla" ]
      },
      {
        "title": "Slow start: duplica en cada viaje",
        "text": [
          "Una conexión nueva empieza con un cwnd pequeño, normalmente 10 segmentos, y lo duplica cada RTT: 10, 20, 40, 80.",
          "Este <b>slow start</b> solo es lento al principio de todo; crece de forma exponencial y encuentra el límite en pocos viajes de ida y vuelta."
        ],
        "subs": { "cwnd": "10 → 20 → 40 → 80" },
        "metrics": [
          { "label": "Tras 3 RTTs", "value": "80 segmentos" },
          { "label": "Tiempo", "value": "150 ms" }
        ],
        "flows": [ "cwnd ×2" ]
      },
      {
        "title": "La cola se desborda: a la mitad",
        "text": [
          "Con 80 segmentos (unos 19 Mbit/s) tú más los demás superan el enlace. La cola del router se llena y descarta tu paquete.",
          "TCP interpreta la pérdida como congestión y corta cwnd a la mitad, a 40: <b>multiplicative decrease</b>. (Reno divide a la mitad; CUBIC, el de Linux por defecto, corta al 70%.)"
        ],
        "subs": {
          "rtr": "100 Mbit/s · cola llena",
          "cwnd": "80 → 40"
        },
        "metrics": [
          { "label": "Pérdida", "value": "1 paquete" },
          { "label": "cwnd", "value": "40" }
        ],
        "flows": [ "segmento", "descartado" ]
      },
      {
        "title": "Luego crece uno por viaje",
        "text": [
          "Tras una pérdida TCP tantea con suavidad: <b>additive increase</b>, un segmento extra por RTT. 40, 41, 42…",
          "Llegar a 60 toma 20 viajes de ida y vuelta, un segundo entero, en vez de una sola duplicación."
        ],
        "subs": {
          "rtr": "100 Mbit/s · cola corta",
          "cwnd": "40 → 41 → … → 60"
        },
        "metrics": [
          { "label": "Crecimiento", "value": "+1 / RTT" },
          { "label": "40 → 60", "value": "1 s" }
        ],
        "flows": [ "+1", "datos" ]
      },
      {
        "title": "El diente de sierra reparte el enlace",
        "text": [
          "Sube de uno en uno, divide a la mitad ante una pérdida, repite: cwnd dibuja un diente de sierra entre unos 30 y 60 segmentos, que promedia cerca de 10 Mbit/s con 50 ms de RTT.",
          "Los diez emisores siguen esta regla <b>AIMD</b>, así que sus partes tienden a igualarse sin ninguna coordinación."
        ],
        "takeaway": "AIMD: suma 1 por RTT, divide a la mitad ante una pérdida. Muchos emisores acaban cerca de una parte justa.",
        "subs": {
          "cwnd": "diente de sierra 30 ↔ 60",
          "rtr": "100 Mbit/s · compartido"
        },
        "metrics": [
          { "label": "Tu parte", "value": "≈10 Mbit/s" },
          { "label": "Uso del enlace", "value": "alto" }
        ],
        "flows": [ "≈10 Mbit/s", "≈10 cada uno", "100 Mbit/s" ]
      },
      {
        "title": "Dos límites, gana el menor",
        "text": [
          "cwnd protege la red; el rwnd del receptor protege al receptor. TCP no envía más que el menor de los dos: la <b>ventana efectiva</b>.",
          "Si el servidor solo anuncia 30 segmentos, tu ventana es 30 aunque cwnd sea 60."
        ],
        "takeaway": "Ventana = min(cwnd, rwnd): la red y el receptor votan los dos.",
        "subs": { "cwnd": "cwnd 60, rwnd 30 → 30" },
        "callout": "rwnd = 30 segmentos"
      }
    ],
    "quiz": [
      {
        "q": "El cwnd de un emisor es 64 segmentos cuando detecta una pérdida con ACKs duplicados. Con AIMD clásico, ¿cuánto vale cwnd un RTT después del corte?",
        "options": [ "33", "1", "65", "128" ],
        "why": "El multiplicative decrease lo divide a 32, y luego el additive increase suma un segmento por RTT: 33."
      },
      {
        "q": "¿Por qué se llama \"slow\" start si duplica en cada viaje de ida y vuelta?",
        "options": [
          "Porque de verdad es más lento que AIMD",
          "Es lento comparado con enviar una ventana entera de golpe, que es lo que hacía el TCP antiguo",
          "Porque espera un segundo antes de cada duplicación"
        ],
        "why": "Antes del slow start, los emisores soltaban una ventana completa de inmediato y provocaban colapsos. Empezar pequeño es \"lento\" en comparación, aunque el crecimiento sea exponencial."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: cuando las colas grandes hacen daño",
    "summary": "Una subida de fotos llena el buffer enorme de un router de casa: la subida no va más rápido, pero cada paquete espera 600 ms y la videollamada se cae a pedazos, hasta que AQM mantiene la cola corta.",
    "nodes": {
      "lap": { "label": "Laptop", "sub": "sube 2 GB de fotos" },
      "ph": { "label": "Móvil de Ana", "sub": "videollamada" },
      "rtr": { "label": "Router de casa", "sub": "cola: vacía", "tag": "router" },
      "net": { "label": "Internet", "sub": "cloud · otro extremo" },
      "aqm": { "label": "AQM: CoDel", "sub": "descarta si esperan > 5 ms" }
    },
    "edges": {
      "l-r": "fotos",
      "p-r": "llamada",
      "r-n": "subida 10 Mbit/s"
    },
    "steps": [
      {
        "title": "Una red tranquila: 20 ms",
        "text": [
          "Ana está en una videollamada con la conexión de casa, que sube a 10 Mbit/s. Los paquetes cruzan directo la <b>cola</b> del router porque está vacía.",
          "Round trip time: 20 ms. La llamada va fluida."
        ],
        "metrics": [
          { "label": "RTT", "value": "20 ms" },
          { "label": "Subida", "value": "10 Mbit/s" }
        ],
        "flows": [ "video", "video" ]
      },
      {
        "title": "Una subida llena el enlace",
        "text": [
          "Alguien empieza a subir 2 GB de fotos. TCP agranda su ventana hasta tener más datos en vuelo de los que la subida puede llevar.",
          "Lo que sobra espera en el router: se forma una <b>cola permanente</b>."
        ],
        "subs": { "rtr": "cola: creciendo" },
        "metrics": [ { "label": "Subida", "value": "10 Mbit/s" } ],
        "flows": [ "fotos", "fotos" ]
      },
      {
        "title": "Un buffer enorme: 600 ms de espera",
        "text": [
          "Este router puede almacenar unos 725 KB. A 10 Mbit/s eso tarda 580 ms en vaciarse, y TCP solo frena cuando el buffer está lleno y se descarta un paquete.",
          "Así que la cola sigue llena: el RTT salta de 20 ms a 600 ms. Eso es el <b>bufferbloat</b>."
        ],
        "subs": { "rtr": "cola: 725 KB = 580 ms" },
        "metrics": [
          { "label": "RTT", "value": "600 ms" },
          { "label": "Subida", "value": "10 Mbit/s" }
        ],
        "flows": [ "fotos", "fotos" ]
      },
      {
        "title": "La llamada espera detrás de las fotos",
        "text": [
          "Los paquetes de video de Ana entran en la misma cola, detrás de 580 ms de fotos. Su voz llega al otro lado con más de medio segundo de retraso y la imagen se congela.",
          "La subida <b>no fue más rápida</b>; el buffer grande solo añadió retardo para todos."
        ],
        "subs": { "ph": "videollamada · congelada" },
        "metrics": [ { "label": "Retardo", "value": "+580 ms" } ],
        "flows": [ "fotos", "video", "video (tarde)" ],
        "callout": "\"¿Me oyes? …¿hola?\""
      },
      {
        "title": "AQM: descarta pronto, mantén la cola corta",
        "text": [
          "El <b>active queue management</b> descarta (o marca) paquetes antes de que el buffer se llene. CoDel actúa cuando los paquetes llevan más de 100 ms esperando más de 5 ms.",
          "La subida frena un poco, la cola se queda en unos pocos ms y la llamada vuelve a ir fluida con la subida a toda velocidad."
        ],
        "takeaway": "Una cola llena añade retardo, no velocidad. Mantén las colas cortas y descarta pronto.",
        "subs": {
          "rtr": "cola: ~5 ms",
          "ph": "videollamada · fluida"
        },
        "metrics": [
          { "label": "RTT", "value": "~25 ms" },
          { "label": "Subida", "value": "10 Mbit/s" }
        ],
        "flows": [ "fotos", "video", "mezcla" ]
      }
    ],
    "quiz": [
      {
        "q": "Una subida de 20 Mbit/s está detrás de un router con 2.5 MB de datos en cola. ¿Cuánto retardo añade, más o menos, una cola llena?",
        "options": [
          "Alrededor de 1 segundo",
          "Alrededor de 125 ms",
          "Alrededor de 10 ms",
          "Nada, el enlace es rápido"
        ],
        "why": "2.5 MB = 20 Mbit; a 20 Mbit/s eso tarda 1 s en vaciarse. Cada paquete de la fila espera ese tiempo."
      },
      {
        "q": "¿Por qué un buffer de router más grande no hace más rápida la subida?",
        "options": [
          "La velocidad del enlace limita el throughput; el buffer extra solo retiene los paquetes más tiempo",
          "Los buffers grandes descartan más paquetes",
          "TCP ignora los buffers"
        ],
        "why": "Una vez que el enlace está ocupado todo el tiempo, el throughput es igual a la velocidad del enlace. Una cola más profunda solo alarga la espera."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Ancho de banda × retardo: por qué un enlace rápido puede ir lento",
    "summary": "Un enlace de 1 Gbit/s con 150 ms de ida y vuelta necesita 18.75 MB en vuelo para estar ocupado; una ventana de 64 KB usa el 0.35%, y las transferencias pequeñas las dominan los viajes de ida y vuelta, no el ancho de banda.",
    "nodes": {
      "a": { "label": "Data center A", "sub": "198.51.100.0/24", "tag": "servidor" },
      "b": { "label": "Data center B", "sub": "203.0.113.0/24", "tag": "servidor" },
      "fl": { "label": "Datos en vuelo", "sub": "necesarios: ?" },
      "ana": { "label": "Ana", "sub": "carga una página de 50 KB" },
      "near": { "label": "Servidor cercano", "sub": "misma página · 15 ms RTT", "tag": "servidor" }
    },
    "edges": {
      "a-b": "1 Gbit/s",
      "b-a": "ACKs",
      "ana-b": "página",
      "ana-n": "página"
    },
    "steps": [
      {
        "title": "Un tubo rápido y largo",
        "text": [
          "Dos data centers separados por un océano: 1 Gbit/s entre ellos y 150 ms de ida y vuelta. Imagina el enlace como un tubo: el ancho de banda es su anchura, el retardo su longitud.",
          "Los datos que caben dentro son el <b>bandwidth-delay product</b> (BDP)."
        ],
        "metrics": [
          { "label": "Ancho de banda", "value": "1 Gbit/s" },
          { "label": "RTT", "value": "150 ms" }
        ],
        "flows": [ "datos", "ACK" ]
      },
      {
        "title": "Debe haber 18.75 MB en vuelo",
        "text": [
          "Para mantener lleno el tubo, el emisor necesita un viaje de ida y vuelta completo de datos fuera antes de que vuelva el primer ACK: 1 Gbit/s × 0.15 s = 150 Mbit = <b>18.75 MB</b>.",
          "Cualquier ventana menor deja el tubo medio vacío."
        ],
        "takeaway": "BDP = ancho de banda × RTT: los bytes que deben estar sin confirmar a la vez.",
        "subs": { "fl": "necesarios: 18.75 MB" },
        "metrics": [ { "label": "BDP", "value": "18.75 MB" } ],
        "flows": [ "18.75 MB" ]
      },
      {
        "title": "Una ventana de 64 KB: el 0.35% del enlace",
        "text": [
          "Con una ventana antigua de 64 KB el emisor se detiene tras 64 KB y espera 150 ms los ACKs. 64 KB ÷ 0.15 s ≈ 3.5 Mbit/s.",
          "Es una <b>long fat network</b>: necesita window scaling y buffers de socket grandes, o el gigabit se queda ocioso."
        ],
        "subs": { "fl": "64 KB de 18.75 MB" },
        "metrics": [
          { "label": "Throughput", "value": "3.5 Mbit/s" },
          { "label": "Enlace usado", "value": "0.35%" }
        ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Transferencias pequeñas: gana la latencia",
        "text": [
          "Ana carga una página de 50 KB del data center B, también a 150 ms. Enviar 50 KB a 1 Gbit/s tarda 0.4 ms, pero el handshake TCP y el request cuestan dos viajes de ida y vuelta: 300 ms.",
          "Las transferencias pequeñas están <b>limitadas por la latencia</b>."
        ],
        "subs": { "ana": "50 KB · 300 ms" },
        "metrics": [
          { "label": "Transmitir 50 KB", "value": "0.4 ms" },
          { "label": "Ida y vuelta", "value": "300 ms" }
        ],
        "flows": [ "SYN…", "GET" ]
      },
      {
        "title": "¿Enlace más rápido o viaje más corto?",
        "text": [
          "Sube a 10 Gbit/s y Ana ahorra unos 0.36 ms. Sirve la página desde 15 ms de distancia y ahorra unos 270 ms.",
          "Las transferencias grandes necesitan una ventana al menos tan grande como el BDP; las pequeñas necesitan viajes <b>menos numerosos y más cortos</b>."
        ],
        "takeaway": "Los datos masivos los limita ventana ÷ RTT; los requests pequeños, el número de viajes de ida y vuelta.",
        "subs": {
          "fl": "ventana ≥ 18.75 MB",
          "ana": "50 KB · 30 ms"
        },
        "metrics": [
          { "label": "10× ancho de banda", "value": "−0.36 ms" },
          { "label": "10× más cerca", "value": "−270 ms" }
        ],
        "flows": [ "30 ms", "18.75 MB" ]
      }
    ],
    "quiz": [
      {
        "q": "Un camino de 100 Mbit/s tiene 80 ms de RTT. ¿Cuál es su bandwidth-delay product?",
        "options": [ "1 MB", "8 MB", "100 KB", "12.5 MB" ],
        "why": "100 Mbit/s × 0.08 s = 8 Mbit = 1 MB. Eso debe estar en vuelo para mantener ocupado el camino."
      },
      {
        "q": "Una respuesta de API de 20 KB tarda 400 ms en llegar por un enlace de 1 Gbit/s con 200 ms de RTT. ¿Qué ayudaría más?",
        "options": [
          "Un enlace de 10 Gbit/s",
          "Una ventana TCP más grande",
          "Reutilizar una conexión abierta o un servidor más cerca del cliente"
        ],
        "why": "Los 20 KB en sí tardan microsegundos en enviarse. El tiempo son dos viajes de ida y vuelta; quitar uno o acortarlo es la única gran mejora."
      }
    ]
  }
});
