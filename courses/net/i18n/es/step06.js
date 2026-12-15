// Español: lessons for roadmap step 6. Translated from lessons/step06.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "ports-sockets": {
    "title": "Ports y sockets",
    "summary": "La laptop de Ana corre a la vez un navegador, un juego y una app de correo: la dirección IP lleva los paquetes a la laptop, el número de port lleva cada uno al programa correcto.",
    "nodes": {
      "web": { "label": "Navegador", "sub": "shop.example" },
      "game": { "label": "Juego", "sub": "partida en vivo" },
      "mail": { "label": "App de correo", "sub": "revisa el inbox" },
      "os": { "label": "Stack de red del SO", "sub": "una dirección IP", "tag": "kernel" },
      "shop": { "label": "Servidor web", "sub": "203.0.113.10", "tag": "servidor" },
      "gsrv": { "label": "Server de juego", "sub": "198.51.100.7", "tag": "servidor" },
      "msrv": { "label": "Server de correo", "sub": "203.0.113.25", "tag": "servidor" }
    },
    "edges": {
      "o-s": "TCP",
      "o-g": "UDP",
      "o-m": "TCP"
    },
    "groups": {
      "lap": "Laptop de Ana · 192.0.2.10"
    },
    "steps": [
      {
        "title": "Tres programas, una dirección",
        "text": [
          "La laptop de Ana tiene una dirección IP, 192.0.2.10. Ahora mismo un navegador, un juego y una app de correo hablan con internet a la vez.",
          "IP lleva cada paquete a la laptop. Pero ¿qué <b>programa</b> debe recibir cada uno?"
        ],
        "metrics": [
          { "label": "Direcciones IP", "value": "1" },
          { "label": "Programas en línea", "value": "3" }
        ],
        "flows": [ "paquete", "paquete", "paquete" ]
      },
      {
        "title": "Los servidores esperan en ports conocidos",
        "text": [
          "Un <b>port</b> es un número de 16 bits (0–65535) que nombra un programa en una máquina. Los servidores escuchan en números acordados.",
          "HTTPS usa el 443 y el correo IMAP seguro usa el 993. El servidor de este juego simplemente eligió el 27015."
        ],
        "subs": {
          "shop": "203.0.113.10 :443",
          "gsrv": "198.51.100.7 :27015",
          "msrv": "203.0.113.25 :993"
        },
        "labels": {
          "o-s": "TCP :443",
          "o-g": "UDP :27015",
          "o-m": "TCP :993"
        },
        "metrics": [
          { "label": "Tamaño port", "value": "16 bits" },
          { "label": "HTTPS", "value": ":443" }
        ]
      },
      {
        "title": "Cada app recibe un port temporal",
        "text": [
          "Cuando una app abre una conexión, el SO le da un <b>port efímero</b> libre de un rango alto (49152–65535 según la regla de IANA).",
          "El navegador recibe el 51000, el juego el 51001, la app de correo el 51002. Cada paquete que envía Ana lleva ese número como port de origen."
        ],
        "subs": {
          "web": "port 51000",
          "game": "port 51001",
          "mail": "port 51002"
        },
        "flows": [ ":51000", ":51001", ":51002" ]
      },
      {
        "title": "El port elige el programa",
        "text": [
          "Llega una respuesta del servidor de correo dirigida a 192.0.2.10, port 51002. El SO lee el port y entrega los datos solo a la app de correo.",
          "Repartir los paquetes entrantes a los programas según el port se llama <b>demultiplexación</b>."
        ],
        "takeaway": "IP encuentra la máquina; el port encuentra el programa.",
        "flows": [ "a :51002", "correo nuevo" ],
        "callout": "port destino 51002 → app de correo"
      },
      {
        "title": "Un socket y su 5-tupla",
        "text": [
          "El extremo de una conversación del lado del programa es un <b>socket</b>. El SO distingue los sockets por cinco valores: IP de origen, port de origen, IP de destino, port de destino y protocolo.",
          "Abre una segunda pestaña a la misma tienda y solo cambia el port de origen (51003), lo cual basta."
        ],
        "takeaway": "Cambia uno solo de los cinco valores y es otra conexión.",
        "subs": { "web": "ports 51000, 51003" },
        "metrics": [ { "label": "Valores por conexión", "value": "5" } ],
        "flows": [ "pestaña 1", "pestaña 2", ":51000", ":51003" ],
        "callout": "TCP 192.0.2.10:51003 → 203.0.113.10:443"
      }
    ],
    "quiz": [
      {
        "q": "La laptop de Ben tiene dos videollamadas al mismo servidor, ambas por UDP al port 3478. ¿Cómo distingue su SO las dos llamadas?",
        "options": [
          "Por el port de destino",
          "Por el port de origen que recibió cada llamada",
          "Por la dirección IP del servidor",
          "No puede: solo funciona una llamada por servidor"
        ],
        "why": "La IP de destino, el port de destino y el protocolo son iguales, así que el port de origen es lo que hace distintas las dos 5-tuplas."
      },
      {
        "q": "Un paquete llega a 192.0.2.10 con port de destino 993. ¿Qué decide qué programa lo lee?",
        "options": [
          "El router antes de la laptop",
          "La dirección IP",
          "El SO, que busca el socket ligado al port 993 (y al resto de la 5-tupla)"
        ],
        "why": "Los routers solo usan la dirección IP. Una vez que el paquete está en la máquina, el SO asocia el port (y los otros valores de la tupla) con un socket."
      }
    ]
  },
  "udp": {
    "title": "UDP: envía y ojalá llegue",
    "summary": "La llamada de voz de Ana y su juego envían por UDP: sin handshake, sin reenvío, sin orden, y un paquete perdido simplemente se salta porque uno tardío no serviría de nada.",
    "nodes": {
      "ana": { "label": "Móvil de Ana", "sub": "llamada de voz" },
      "net": { "label": "Internet", "sub": "best effort" },
      "ben": { "label": "Móvil de Ben", "sub": "reproduce el audio" },
      "hdr": { "label": "Header UDP · 8 bytes", "sub": "port orig. · port dest. · longitud · checksum" },
      "game": { "label": "Server de juego", "sub": "30 updates / s", "tag": "servidor" }
    },
    "edges": {
      "a-n": "UDP",
      "n-b": "UDP",
      "g-a": "posiciones"
    },
    "steps": [
      {
        "title": "Sin handshake: solo envía",
        "text": [
          "Ana llama a Ben. Su móvil convierte cada 20 ms de sonido en un <b>datagrama</b> y lo envía por UDP al instante.",
          "No hay preparación ni conexión: el primer paquete ya lleva voz."
        ],
        "metrics": [
          { "label": "Paquetes", "value": "50 / s" },
          { "label": "Setup", "value": "0 ms" }
        ],
        "flows": [ "#1", "#1" ]
      },
      {
        "title": "Un header diminuto",
        "text": [
          "El <b>header UDP</b> son solo 8 bytes: port de origen, port de destino, longitud y checksum, 2 bytes cada uno.",
          "El header de TCP ocupa al menos 20 bytes. UDP añade a IP ports y un checksum, y nada más."
        ],
        "metrics": [
          { "label": "Header UDP", "value": "8 bytes" },
          { "label": "Header TCP", "value": "≥ 20 bytes" }
        ],
        "flows": [ "8 B + voz" ]
      },
      {
        "title": "El 2% de los paquetes nunca llega",
        "text": [
          "La red es <b>best effort</b>: puede descartar paquetes. En esta llamada se pierde el 2%, un paquete de cada cincuenta.",
          "UDP no lo nota ni reenvía. La app de Ben disimula cada hueco de 20 ms suavizándolo."
        ],
        "subs": { "ben": "hueco: 20 ms saltados" },
        "metrics": [
          { "label": "Pérdida", "value": "2%" },
          { "label": "Reenvíos", "value": "0" }
        ],
        "flows": [ "#7", "#8 perdido", "#7" ]
      },
      {
        "title": "Tarde no sirve",
        "text": [
          "¿Por qué no reenviar? El móvil de Ben reproduce el sonido con solo unos 60 ms de buffer. Un reenvío necesitaría un viaje de ida y vuelta más un timeout, así que llegaría cuando su momento ya sonó.",
          "En audio en vivo, un paquete que llega <b>demasiado tarde</b> es tan malo como uno perdido."
        ],
        "takeaway": "Cuando los datos viejos no valen nada, reenviar solo añade retardo.",
        "flows": [ "¿#8 de nuevo?" ],
        "callout": "#8 tocaba hace 100 ms: descártalo"
      },
      {
        "title": "Tampoco hay orden: decide la app",
        "text": [
          "UDP entrega los datagramas a la app en el orden en que lleguen. Un servidor de juego envía 30 updates de posición por segundo; si se pierde el update 41, el 42 lo reemplaza 33 ms después.",
          "Las apps a las que les importa añaden sus propios <b>números de secuencia</b> e ignoran todo lo que sea más viejo de lo que ya tienen."
        ],
        "subs": { "ana": "llamada + juego" },
        "metrics": [ { "label": "Update cada", "value": "33 ms" } ],
        "flows": [ "pos 41", "pos 42" ]
      },
      {
        "title": "Donde gana UDP",
        "text": [
          "UDP encaja con preguntas cortas y datos en vivo: una consulta <b>DNS</b> es un datagrama de ida y uno de vuelta, y la app simplemente pregunta otra vez si hay timeout. Voz, videollamadas y juegos lo usan porque lo fresco gana a lo completo."
        ],
        "takeaway": "UDP: ports y un checksum. Orden, reenvíos y ritmo quedan a cargo de la app.",
        "flows": [ "voz", "voz", "pos 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Un stream deportivo en vivo por UDP pierde el frame 900. El espectador ya está viendo el frame 960. ¿Qué debe hacer el reproductor?",
        "options": [
          "Pedir al servidor que reenvíe el frame 900",
          "Pausar hasta que llegue el frame 900",
          "Saltarlo y seguir reproduciendo los frames más nuevos",
          "Cambiar a un header UDP más grande"
        ],
        "why": "El frame 900 ya es pasado. En datos en vivo, saltar un hueco cuesta menos que esperar un reenvío."
      },
      {
        "q": "¿Qué tamaño tiene un header UDP?",
        "options": [ "8 bytes", "20 bytes", "40 bytes" ],
        "why": "Cuatro campos de 2 bytes: port de origen, port de destino, longitud, checksum. TCP necesita al menos 20 bytes."
      }
    ]
  },
  "tcp-handshake": {
    "title": "El three-way handshake de TCP",
    "summary": "La laptop de Ana en Lima abre una conexión TCP a un servidor en Virginia, a 120 ms: tres segmentos, un viaje de ida y vuelta, antes de un solo byte de datos.",
    "nodes": {
      "ana": { "label": "Laptop de Ana", "sub": "Lima" },
      "srv": { "label": "shop.example", "sub": "Virginia · :443" },
      "tl": { "label": "Línea de tiempo", "sub": "t = 0 ms" }
    },
    "edges": {
      "a-s": "al servidor",
      "s-a": "a Ana"
    },
    "steps": [
      {
        "title": "De Lima a Virginia: 120 ms ida y vuelta",
        "text": [
          "Ana quiere una página de un servidor en Virginia. Un paquete tarda unos 60 ms en cada sentido, así que un <b>round trip time</b> (RTT) son 120 ms.",
          "TCP no enviará datos hasta que ambos lados acuerden que existe una conexión."
        ],
        "metrics": [
          { "label": "RTT", "value": "120 ms" },
          { "label": "Un sentido", "value": "60 ms" }
        ]
      },
      {
        "title": "SYN: \"hablemos, empiezo en 8152\"",
        "text": [
          "La laptop de Ana envía un segmento <b>SYN</b>. Lleva su número de secuencia inicial, un valor aleatorio de 32 bits; aquí un 8152 de juguete.",
          "Los números de inicio aleatorios evitan que encajen segmentos perdidos de una conexión vieja, o los de un atacante a ciegas."
        ],
        "subs": { "tl": "t = 60 ms: llega el SYN" },
        "labels": { "a-s": "SYN" },
        "flows": [ "SYN seq=8152" ],
        "callout": "SYN, seq = 8152 (de juguete; los reales son aleatorios)"
      },
      {
        "title": "SYN-ACK: \"recibido, empiezo en 30117\"",
        "text": [
          "El servidor responde con un solo segmento <b>SYN-ACK</b>: su propio inicio aleatorio (30117 de juguete) y ack = 8153, que significa \"recibí tu SYN, envía el byte 8153 después\".",
          "Llega a Ana 120 ms después de que empezó."
        ],
        "subs": { "tl": "t = 120 ms: llega el SYN-ACK" },
        "labels": { "s-a": "SYN-ACK" },
        "flows": [ "SYN-ACK" ],
        "callout": "SYN-ACK, seq = 30117, ack = 8153"
      },
      {
        "title": "ACK, y los datos justo detrás",
        "text": [
          "Ana envía el <b>ACK</b> final (ack = 30118) y puede poner su request en el mismo envío. El handshake costó un RTT completo antes de que se moviera ningún dato.",
          "El request llega a los 180 ms; el primer byte de la respuesta llega a Ana a los 240 ms."
        ],
        "takeaway": "Una conexión TCP nueva cuesta un viaje de ida y vuelta antes de los datos.",
        "subs": { "tl": "t = 240 ms: primer byte" },
        "labels": {
          "a-s": "ACK + request",
          "s-a": "datos"
        },
        "metrics": [
          { "label": "Handshake", "value": "120 ms" },
          { "label": "Primer byte", "value": "240 ms" }
        ],
        "flows": [ "ACK + GET", "página" ]
      },
      {
        "title": "Cierre: un FIN por sentido",
        "text": [
          "Cuando Ana termina, cada lado envía un <b>FIN</b> (\"no envío más datos\") y el otro le responde con ACK: hasta cuatro segmentos, a menudo tres cuando un ACK viaja junto con un FIN.",
          "El lado que cerró primero espera un rato en TIME-WAIT para que mueran los segmentos rezagados."
        ],
        "takeaway": "Abrir: SYN, SYN-ACK, ACK. Cerrar: un FIN y un ACK en cada sentido.",
        "subs": { "tl": "cerrada · Ana en TIME-WAIT" },
        "labels": {
          "a-s": "FIN",
          "s-a": "ACK, FIN"
        },
        "flows": [ "FIN", "ACK + FIN" ]
      }
    ],
    "quiz": [
      {
        "q": "Un móvil en Madrid abre una conexión TCP nueva a un servidor a 80 ms (ida y vuelta) y envía un request justo después del handshake. ¿Cuándo llega, como pronto, el primer byte de la respuesta?",
        "options": [ "80 ms", "160 ms", "240 ms", "40 ms" ],
        "why": "Un RTT para SYN/SYN-ACK, luego un RTT para request y respuesta: 2 × 80 ms = 160 ms (sin contar el tiempo del servidor)."
      },
      {
        "q": "¿Por qué cada lado elige un número de secuencia inicial aleatorio en vez de empezar en 0?",
        "options": [
          "Para comprimir el header",
          "Para que sea improbable que segmentos de una conexión vieja o de un atacante a ciegas encajen en la nueva",
          "Para que el handshake sea más rápido"
        ],
        "why": "Un segmento solo se acepta si su número de secuencia cae en la ventana esperada. Los puntos de inicio aleatorios hacen que los segmentos viejos o falsificados casi siempre fallen."
      }
    ]
  }
});
