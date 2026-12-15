// Español: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Paquetes perdidos y retransmisión",
    "summary": "La laptop de Ana envía cinco segmentos y el tercero se descarta: el receptor sigue pidiendo el 3, salta un timer y un reenvío llena el hueco.",
    "nodes": {
      "snd": { "label": "Laptop de Ana", "sub": "sube un archivo" },
      "rcv": { "label": "Servidor", "sub": "198.51.100.20", "tag": "servidor" },
      "s1": { "label": "1" },
      "s2": { "label": "2" },
      "s3": { "label": "3" },
      "s4": { "label": "4" },
      "s5": { "label": "5" },
      "r1": { "label": "1" },
      "r2": { "label": "2" },
      "r3": { "label": "3" },
      "r4": { "label": "4" },
      "r5": { "label": "5" }
    },
    "edges": {
      "data": "segmentos",
      "ack": "ACKs"
    },
    "groups": {
      "sbuf": "Emisor: copias hasta el ACK",
      "rbuf": "Receptor: lo que ha llegado"
    },
    "steps": [
      {
        "title": "Envía, guarda una copia, espera el ACK",
        "text": [
          "Ana sube un archivo en cinco segmentos (de juguete). TCP guarda una copia de cada uno hasta que el receptor lo confirma con un <b>acknowledgment</b> (ACK).",
          "En nuestra numeración de juguete, \"ACK n\" significa \"tengo todo lo anterior a n; envía n\"."
        ],
        "metrics": [
          { "label": "Enviados", "value": "5 segmentos" },
          { "label": "RTT", "value": "100 ms" }
        ],
        "flows": [ "1–5" ]
      },
      {
        "title": "El segmento 3 se descarta",
        "text": [
          "Un router saturado en el camino descarta el segmento 3. Llegan los segmentos 1, 2, 4 y 5.",
          "El receptor ahora tiene un <b>hueco</b>: no puede entregar 4 y 5 a la app antes del 3, así que los retiene."
        ],
        "metrics": [ { "label": "Falta", "value": "segmento 3" } ],
        "flows": [ "1", "2", "3 perdido", "4", "5" ]
      },
      {
        "title": "El receptor sigue pidiendo el 3",
        "text": [
          "Tras el 1 y el 2 el receptor responde ACK 2, luego ACK 3. Cuando llegan el 4 y el 5 solo puede repetir ACK 3: dos <b>ACKs duplicados</b>.",
          "El emisor ya puede borrar sus copias de 1 y 2. Todavía guarda 3, 4 y 5."
        ],
        "flows": [ "ACK 2", "ACK 3", "ACK 3 (dup)", "ACK 3 (dup)" ],
        "callout": "ACK 3, ACK 3, ACK 3… ¿dónde está el 3?"
      },
      {
        "title": "Se agota el timer",
        "text": [
          "Cada segmento enviado arranca un <b>retransmission timeout</b> (RTO). TCP lo fija a partir del RTT medido más un margen por su variación; aquí 300 ms de juguete para un RTT de 100 ms.",
          "No llega a tiempo ningún ACK más allá del 3, así que salta el timer."
        ],
        "subs": { "snd": "expiró el timer del 3" },
        "metrics": [
          { "label": "RTT medido", "value": "100 ms" },
          { "label": "RTO (juguete)", "value": "300 ms" }
        ]
      },
      {
        "title": "Reenvía el 3; un ACK lo cubre todo",
        "text": [
          "El emisor reenvía el segmento 3 desde su copia. El receptor llena el hueco, entrega del 1 al 5 a la app y responde ACK 6.",
          "Ese único <b>ACK acumulativo</b> confirma 3, 4 y 5 de una vez."
        ],
        "subs": { "snd": "los 5 confirmados" },
        "labels": { "data": "reenvía 3" },
        "metrics": [
          { "label": "Entregados", "value": "5 de 5" },
          { "label": "Reenvíos", "value": "1" }
        ],
        "flows": [ "3 otra vez", "ACK 6" ]
      },
      {
        "title": "Más rápido: tres duplicados, reenvía ya",
        "text": [
          "En una transferencia más larga, los segmentos 6 y 7 vendrían detrás y traerían dos ACK 3 más. Tras <b>tres ACKs duplicados</b> TCP reenvía de inmediato sin esperar al timer: fast retransmit.",
          "Con solo cinco segmentos hubo apenas dos duplicados, así que tuvo que hacerlo el timer."
        ],
        "takeaway": "Guarda copias, espera ACKs, reenvía por timeout o con 3 ACKs duplicados.",
        "flows": [ "ACK 3 dup", "reenvía 3" ],
        "callout": "3 ACKs duplicados → reenvía ya, sin esperar el timeout"
      }
    ],
    "quiz": [
      {
        "q": "Un emisor envía los segmentos 1–10 y se pierde el 4. Todo lo demás llega. ¿Qué responde el receptor tras llegar el segmento 7 (de juguete, \"ACK n = envía n\")?",
        "options": [
          "ACK 8",
          "ACK 4",
          "ACK 7",
          "Nada hasta que llegue el 4"
        ],
        "why": "Los ACKs son acumulativos: el receptor solo puede confirmar hasta el primer hueco, así que cada segmento posterior a la pérdida provoca otro ACK 4."
      },
      {
        "q": "¿Por qué TCP basa su retransmission timeout en el RTT medido en vez de un segundo fijo?",
        "options": [
          "Un valor fijo es demasiado lento en caminos cortos y reenvía demasiado pronto en los largos",
          "El RFC prohíbe los números redondos",
          "Para que el receptor diga al emisor cuánto esperar"
        ],
        "why": "Los caminos van de 1 ms a cientos de ms. Un timeout que sigue el RTT real reacciona rápido sin saltar mientras los ACKs aún vienen en camino."
      }
    ]
  },
  "sliding-window": {
    "title": "Ventanas deslizantes",
    "summary": "Enviar un segmento por viaje de ida y vuelta deja un enlace de 100 Mbit/s casi ocioso; una ventana de segmentos en vuelo lo arregla, y ventana ÷ RTT fija el límite de velocidad.",
    "nodes": {
      "snd": { "label": "Emisor", "sub": "archivo grande", "tag": "servidor" },
      "rcv": { "label": "Receptor", "sub": "laptop de Ana" },
      "c1": { "label": "1" },
      "c2": { "label": "2" },
      "c3": { "label": "3" },
      "c4": { "label": "4" },
      "c5": { "label": "5" },
      "c6": { "label": "6" },
      "c7": { "label": "7" },
      "c8": { "label": "8" }
    },
    "edges": {
      "data": "enlace 100 Mbit/s",
      "ack": "ACKs"
    },
    "groups": {
      "w1": "ventana = 4",
      "w2": "ventana = 4, movida 2"
    },
    "steps": [
      {
        "title": "Stop-and-wait: un segmento por viaje",
        "text": [
          "El emisor fiable más simple envía un segmento (1,460 bytes) y espera su ACK antes del siguiente. Eso es <b>stop-and-wait</b>.",
          "Con un RTT de 100 ms mueve 1,460 bytes cada 100 ms: unos 0.12 Mbit/s."
        ],
        "metrics": [
          { "label": "RTT", "value": "100 ms" },
          { "label": "Throughput", "value": "0.12 Mbit/s" }
        ],
        "flows": [ "1", "ACK" ]
      },
      {
        "title": "El enlace está ocioso el 99.9% del tiempo",
        "text": [
          "Poner 1,460 bytes en un enlace de 100 Mbit/s tarda unos 0.12 ms. Luego el enlace queda <b>ocioso</b> el resto de los 100 ms del viaje de ida y vuelta.",
          "El cuello de botella no es el enlace. Es la espera."
        ],
        "subs": { "snd": "esperando el ACK…" },
        "metrics": [
          { "label": "Enlace ocupado", "value": "0.1%" },
          { "label": "Enlace ocioso", "value": "99.9%" }
        ],
        "flows": [ "2" ]
      },
      {
        "title": "Una ventana: muchos segmentos en vuelo",
        "text": [
          "Una <b>ventana deslizante</b> deja que el emisor tenga varios segmentos sin confirmar en vuelo. Con una ventana de 4 (de juguete), los segmentos 1–4 salen uno tras otro.",
          "El emisor solo espera cuando los 4 han salido y ninguno tiene ACK todavía."
        ],
        "subs": { "snd": "4 en vuelo" },
        "metrics": [ { "label": "En vuelo", "value": "4 segmentos" } ],
        "flows": [ "1–4" ]
      },
      {
        "title": "Cada ACK desliza la ventana",
        "text": [
          "Vuelven los ACKs del 1 y el 2, así que la ventana se <b>desliza</b> dos posiciones: los segmentos 5 y 6 pueden salir ya.",
          "La ventana siempre cubre el segmento sin ACK más antiguo más los siguientes."
        ],
        "subs": { "snd": "3–6 en vuelo" },
        "flows": [ "ACK 1, 2", "5, 6" ]
      },
      {
        "title": "Límite de velocidad: ventana ÷ RTT",
        "text": [
          "Como mucho se envía una ventana por viaje de ida y vuelta, así que <b>throughput ≤ ventana ÷ RTT</b>. Una ventana clásica de 64 KB sobre 100 ms da 640 KB/s, unos 5 Mbit/s.",
          "Ese es el tope incluso en un enlace de 100 Mbit/s."
        ],
        "takeaway": "Throughput ≤ ventana ÷ RTT, sea cual sea la velocidad del enlace.",
        "subs": { "snd": "ventana 64 KB" },
        "metrics": [
          { "label": "Ventana", "value": "64 KB" },
          { "label": "Throughput", "value": "~5 Mbit/s" }
        ],
        "flows": [ "64 KB", "ACKs" ]
      },
      {
        "title": "Llenar el enlace pide una ventana mayor",
        "text": [
          "Para llenar 100 Mbit/s con 100 ms de RTT, debe haber 1.25 MB en vuelo. El campo de ventana de TCP es de 16 bits (máx. 64 KB), así que la opción <b>window scale</b> lo multiplica, hasta 1 GB aprox.",
          "Los sistemas modernos la activan por defecto."
        ],
        "takeaway": "Ventana ≥ velocidad del enlace × RTT, o el enlace espera.",
        "subs": { "snd": "ventana 1.25 MB" },
        "metrics": [
          { "label": "Ventana", "value": "1.25 MB" },
          { "label": "Throughput", "value": "100 Mbit/s" }
        ],
        "flows": [ "1.25 MB", "ACKs" ]
      }
    ],
    "quiz": [
      {
        "q": "Una transferencia usa una ventana de 32 KB en un camino con 200 ms de RTT. ¿Cuál es, más o menos, su velocidad máxima?",
        "options": [
          "160 KB/s (unos 1.3 Mbit/s)",
          "32 KB/s",
          "6.4 MB/s",
          "La que tenga el enlace"
        ],
        "why": "Una ventana por viaje de ida y vuelta: 32 KB ÷ 0.2 s = 160 KB/s, sin importar lo rápido que sea el enlace."
      },
      {
        "q": "¿Qué hace lento a stop-and-wait en un camino largo?",
        "options": [
          "Los segmentos son demasiado grandes",
          "El emisor queda ocioso un RTT completo tras cada segmento",
          "Los ACKs son más grandes que los datos"
        ],
        "why": "Enviar tarda una fracción de milisegundo; el resto de cada viaje se pasa esperando. Una ventana llena esa espera con más segmentos."
      }
    ]
  },
  "flow-control": {
    "title": "Control de flujo: no inundes al receptor",
    "summary": "Un servidor rápido envía una descarga grande a una app lenta del móvil: el móvil anuncia cuánto buffer tiene libre, y en cero el servidor se detiene y sondea.",
    "nodes": {
      "srv": { "label": "Servidor", "sub": "puede enviar 50 MB/s", "tag": "servidor" },
      "buf": { "label": "Buffer de recepción", "sub": "0 de 64 KB usados", "tag": "TCP" },
      "app": { "label": "App de podcasts", "sub": "lee despacio" },
      "probe": { "label": "Window probe", "sub": "1 byte: \"¿sigue en cero?\"" }
    },
    "edges": {
      "data": "datos",
      "ack": "ACK",
      "read": "la app lee"
    },
    "groups": {
      "ph": "Móvil de Ana"
    },
    "steps": [
      {
        "title": "Emisor rápido, lector lento",
        "text": [
          "Un servidor envía al móvil de Ana un podcast de 200 MB. Los datos que llegan esperan en el <b>buffer de recepción</b> del móvil hasta que la app los lee.",
          "La app está ocupada y lee solo 16 KB a la vez. El buffer aguanta 64 KB."
        ],
        "metrics": [
          { "label": "Buffer", "value": "64 KB" },
          { "label": "Libre", "value": "64 KB" }
        ],
        "flows": [ "datos", "16 KB" ]
      },
      {
        "title": "Cada ACK dice cuánto espacio queda",
        "text": [
          "Cada ACK lleva la <b>receive window</b> (rwnd): el espacio libre en el buffer. El emisor nunca tiene en vuelo más datos sin ACK que eso.",
          "Los datos se acumulan: 40 KB usados, así que rwnd = 24 KB."
        ],
        "subs": { "buf": "40 de 64 KB usados" },
        "labels": { "ack": "ACK, rwnd" },
        "metrics": [ { "label": "Libre", "value": "24 KB" } ],
        "flows": [ "datos", "rwnd 24 KB" ]
      },
      {
        "title": "Buffer lleno: rwnd = 0",
        "text": [
          "El buffer se llena. El móvil responde con rwnd = 0, una <b>zero window</b>: \"para, no tengo espacio\".",
          "El servidor se pausa. No se pierde nada; los bytes simplemente esperan en el emisor."
        ],
        "subs": {
          "buf": "64 de 64 KB usados",
          "srv": "en pausa"
        },
        "metrics": [
          { "label": "Libre", "value": "0 KB" },
          { "label": "Envío", "value": "en pausa" }
        ],
        "flows": [ "rwnd 0" ]
      },
      {
        "title": "La app lee; la ventana se reabre",
        "text": [
          "La app lee 16 KB. El móvil envía un <b>window update</b>: rwnd = 16 KB.",
          "El servidor envía exactamente 16 KB más, no más rápido de lo que la app vacía el buffer."
        ],
        "subs": {
          "buf": "48 → 64 de 64 KB",
          "srv": "envía 16 KB"
        },
        "metrics": [ { "label": "Libre", "value": "16 KB → 0" } ],
        "flows": [ "16 KB", "rwnd 16 KB", "16 KB" ]
      },
      {
        "title": "Si se pierde el update: sondea",
        "text": [
          "Si ese window update se perdiera, ambos lados podrían esperar para siempre. Así que mientras rwnd es 0, el emisor mantiene un timer y envía un <b>window probe</b> diminuto; la respuesta lleva el rwnd actual.",
          "Los probes se repiten con pausas crecientes hasta que la ventana se abre."
        ],
        "takeaway": "Control de flujo: el receptor marca el ritmo anunciando su buffer libre.",
        "subs": {
          "buf": "32 de 64 KB usados",
          "srv": "sondeando"
        },
        "flows": [ "probe", "rwnd 32 KB" ]
      }
    ],
    "quiz": [
      {
        "q": "Un receptor anuncia rwnd = 8 KB. El emisor tiene 1 MB en cola y un enlace rápido. ¿Cuántos datos nuevos puede tener en vuelo?",
        "options": [
          "1 MB",
          "8 KB",
          "64 KB",
          "Nada hasta que rwnd sea 0"
        ],
        "why": "El emisor limita los datos sin confirmar a la ventana anunciada por el receptor, tenga lo que tenga en cola."
      },
      {
        "q": "¿Por qué un emisor sigue sondeando cuando rwnd es 0?",
        "options": [
          "Para medir el RTT",
          "Porque el update que reabre la ventana podría perderse, y nada más provocaría una respuesta",
          "Para mantener caliente el buffer de recepción"
        ],
        "why": "Un window update es un ACK simple sin datos, así que nadie lo reenvía si se pierde. Los probes hacen que el receptor repita su ventana actual."
      }
    ]
  }
});
