// Español: lessons for roadmap step 14. Translated from lessons/step14.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "stateful-firewall": {
    "title": "Firewalls que siguen las conexiones",
    "summary": "Un router de casa deja entrar las respuestas a conexiones que Ana inició, descarta el escaneo del port 22 de un extraño y abre SSH solo a una dirección de confianza.",
    "nodes": {
      "laptop": { "label": "Laptop de Ana", "sub": "192.168.1.20" },
      "nas": { "label": "NAS de casa", "sub": "SSH en el port 22" },
      "fw": { "label": "Router de casa", "sub": "salida: sí · entrada: no", "tag": "firewall" },
      "table": { "label": "Tabla de conexiones", "sub": "(vacía)" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10:443" },
      "office": { "label": "Ana en el trabajo", "sub": "192.0.2.10" },
      "mallory": { "label": "Mallory", "sub": "198.51.100.66", "tag": "atacante" }
    },
    "edges": {
      "l-f": "sale",
      "f-s": "TCP :443",
      "f-t": "registra",
      "m-f": "SYN :22",
      "o-f": "SSH :22",
      "f-n": "permitido"
    },
    "groups": {
      "home": "Red de casa"
    },
    "steps": [
      {
        "title": "Empieza por \"denegar\"",
        "text": [
          "El router de casa de Ana también es un firewall. Su política cabe en una línea: todo lo de dentro puede salir, nada de fuera puede entrar.",
          "Esa segunda mitad es el <b>default deny</b>: un paquete se descarta salvo que alguna regla lo permita."
        ],
        "metrics": [
          { "label": "Salida", "value": "permitir" },
          { "label": "Entrada", "value": "denegar" }
        ],
        "flows": [ "SYN" ]
      },
      {
        "title": "Al salir se anota la conexión",
        "text": [
          "Ana abre shop.example. Cuando su SYN sale, el firewall registra la conexión en su <b>tabla de conexiones</b>: su dirección y port, la dirección y port del sitio, el protocolo y el estado."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 TCP" },
        "flows": [ "SYN", "SYN", "entrada nueva" ]
      },
      {
        "title": "Las respuestas coinciden con una entrada, así que entran",
        "text": [
          "El SYN-ACK del sitio y cada paquete posterior llegan desde fuera. Lo entrante se deniega por defecto, pero estos coinciden exactamente con la entrada, así que pasan.",
          "Eso es lo que hace al firewall <b>stateful</b> (con estado): decide usando lo que recuerda, no solo el paquete que tiene delante."
        ],
        "subs": { "table": ".20:51515 ↔ 203.0.113.10:443 ESTABLISHED" },
        "flows": [ "SYN-ACK", "coincide", "SYN-ACK" ]
      },
      {
        "title": "Un escaneo no encuentra nada",
        "text": [
          "Mallory escanea internet buscando SSH y envía un SYN a la dirección pública de Ana en el port 22. Ninguna entrada coincide: nadie de dentro empezó esto.",
          "Tampoco hay regla que lo permita, así que el firewall lo <b>descarta</b> sin responder. Para Mallory, la dirección parece vacía."
        ],
        "metrics": [ { "label": "Resultado", "value": "sin respuesta" } ],
        "flows": [ "SYN :22", "sin match" ],
        "callout": "→ :22 · sin entrada, sin regla: descartado"
      },
      {
        "title": "Abre una puerta, para una dirección",
        "text": [
          "Ana quiere SSH a su NAS desde el trabajo. Añade una <b>regla</b> por port y dirección: permitir TCP 22 solo desde 192.0.2.10, reenviado al NAS.",
          "Su oficina pasa. Mallory, desde cualquier otra dirección, sigue descartada."
        ],
        "takeaway": "Un firewall con estado deja entrar las respuestas a lo que tú iniciaste, más solo lo que una regla nombra. Todo lo demás se descarta.",
        "subs": { "fw": "permitir tcp/22 desde 192.0.2.10" },
        "flows": [ "SSH", "SSH", "SYN :22" ]
      }
    ],
    "quiz": [
      {
        "q": "La laptop de Ben, detrás de un firewall con estado, recibe música en streaming por UDP. ¿Por qué entran los paquetes de música, aunque la entrada esté denegada?",
        "options": [
          "UDP nunca se filtra",
          "El firewall registró su flujo UDP saliente y deja entrar los paquetes que coinciden con él",
          "El servidor de música está en una lista permitida por defecto",
          "El firewall solo filtra el port TCP 22"
        ],
        "why": "Los firewalls con estado también siguen los flujos UDP: un paquete saliente crea una entrada, y las respuestas desde esa dirección y port coinciden con ella hasta que caduca."
      },
      {
        "q": "Una regla permite TCP 443 desde cualquier sitio hacia un servidor web, y el default deny cubre el resto. ¿Qué paquete entrante se descarta?",
        "options": [
          "Un SYN al port 443 desde 198.51.100.5",
          "Un SYN al port 3306 (MySQL) desde 198.51.100.5",
          "Una respuesta a una conexión que inició el servidor web",
          "Un SYN al port 443 desde 203.0.113.9"
        ],
        "why": "El port 3306 no coincide con ninguna regla ni conexión existente, así que el default deny lo descarta."
      }
    ]
  },
  "dos-floods": {
    "title": "Inundaciones de denegación de servicio",
    "summary": "Un servidor de juegos cae dos veces: un SYN flood llena su tabla de conexiones semiabiertas hasta que las SYN cookies lo arreglan, y luego un ataque de amplificación DNS llena su enlace hasta que un scrubbing upstream lo absorbe.",
    "nodes": {
      "players": { "label": "Jugadores", "sub": "5,000 en línea" },
      "bots": { "label": "Botnet", "sub": "20,000 hosts", "tag": "atacante" },
      "server": { "label": "Server de juego", "sub": "203.0.113.40" },
      "table": { "label": "Tabla semiabiertas", "sub": "12 / 1,024 huecos" },
      "dns": { "label": "Resolvers abiertos", "sub": "responden a todos" },
      "scrub": { "label": "Red de scrubbing", "sub": "anycast, muchos sitios" }
    },
    "edges": {
      "p-s": "juega",
      "b-s": "SYN flood",
      "s-t": "semiabierta",
      "b-d": "consultas mínimas",
      "d-s": "respuestas enormes",
      "d-x": "respuestas enormes",
      "p-x": "juega",
      "x-s": "solo lo limpio"
    },
    "steps": [
      {
        "title": "Una noche normal",
        "text": [
          "Un servidor de juegos aloja a 5,000 jugadores. Cada uno entra por TCP, así que cada conexión nueva empieza con el SYN, SYN-ACK, ACK de siempre.",
          "Entre el SYN-ACK y el ACK final, el servidor guarda una nota de la conexión <b>semiabierta</b>. Tiene espacio para 1,024."
        ],
        "metrics": [
          { "label": "Jugadores", "value": "5,000" },
          { "label": "Semiabiertas", "value": "12 / 1,024" },
          { "label": "Enlace", "value": "10 Gbit/s" }
        ],
        "flows": [ "SYN", "nota" ]
      },
      {
        "title": "SYN flood: llena la tabla de fantasmas",
        "text": [
          "La botnet de Mallory envía 100,000 SYNs por segundo desde direcciones falsas. El servidor responde a cada uno y espera un ACK que nunca llega.",
          "En una fracción de segundo los 1,024 huecos están llenos. Los SYNs de los jugadores reales no encuentran sitio y se descartan. Eso es un <b>SYN flood</b>."
        ],
        "subs": { "table": "1,024 / 1,024 huecos" },
        "metrics": [
          { "label": "Inundación", "value": "100,000 SYN/s" },
          { "label": "Semiabiertas", "value": "1,024 / 1,024" }
        ],
        "flows": [ "SYN (falso)", "llena", "SYN" ]
      },
      {
        "title": "SYN cookies: no recuerdes nada",
        "text": [
          "Con <b>SYN cookies</b> el servidor no guarda ninguna nota. Empaqueta los datos de la conexión, firmados con un secreto, en el número de secuencia de su SYN-ACK.",
          "El ACK de un jugador real trae ese número de vuelta, así que el servidor puede reconstruir la conexión en ese momento. Los SYNs falsos no le cuestan nada de memoria."
        ],
        "subs": { "table": "0 guardadas · estado en la cookie" },
        "metrics": [
          { "label": "Semiabiertas guardadas", "value": "0" },
          { "label": "Jugadores", "value": "entrando" }
        ],
        "flows": [ "SYN (falso)", "ACK + cookie" ]
      },
      {
        "title": "Amplificación: usa el ancho de banda de otro",
        "text": [
          "Después Mallory envía consultas DNS pequeñas, de unos 60 bytes, a resolvers abiertos, con la dirección de origen falsificada como la del servidor de juegos.",
          "Cada resolver envía al servidor una respuesta de 3,000 bytes: unas 50× más. Eso es <b>amplificación</b>. Servidores memcached mal usados han llegado a decenas de miles de ×."
        ],
        "subs": { "server": "enlace 100% lleno" },
        "metrics": [
          { "label": "Mallory envía", "value": "1 Gbit/s" },
          { "label": "Llega", "value": "~50 Gbit/s" }
        ],
        "flows": [ "60 B, de .40", "3 KB" ]
      },
      {
        "title": "Absórbelo upstream",
        "text": [
          "El enlace se llena antes de que el servidor vea un solo paquete, así que la defensa debe estar upstream. Una <b>red de scrubbing</b> anuncia la dirección del servidor por anycast desde muchos sitios.",
          "Cada sitio toma una parte de la inundación, descarta las respuestas DNS que nadie pidió y reenvía solo el tráfico limpio del juego."
        ],
        "takeaway": "Las inundaciones agotan una tabla o un enlace. No guardes estado para extraños (SYN cookies) y absorbe el volumen upstream.",
        "subs": { "server": "enlace al 3%" },
        "metrics": [
          { "label": "Absorbido", "value": "50 Gbit/s" },
          { "label": "Llega al servidor", "value": "0.3 Gbit/s" }
        ],
        "flows": [ "3 KB", "juega", "limpio" ]
      }
    ],
    "quiz": [
      {
        "q": "¿Por qué los ataques de amplificación necesitan falsificar la dirección de origen?",
        "options": [
          "Para ocultar la botnet del antivirus",
          "Para que las respuestas grandes vayan a la víctima en vez de volver al atacante",
          "Porque DNS rechaza las direcciones reales",
          "Para hacer los paquetes más pequeños"
        ],
        "why": "UDP no tiene handshake, así que un resolver responde a la dirección de origen que diga la consulta. Falsificar la dirección de la víctima manda allí las respuestas amplificadas."
      },
      {
        "q": "Un servidor bajo SYN flood tiene CPU y ancho de banda de sobra, pero los usuarios nuevos no pueden conectar. ¿Qué está lleno?",
        "options": [
          "El disco",
          "La tabla de conexiones semiabiertas",
          "La cache DNS",
          "La cache de sesiones TLS"
        ],
        "why": "Cada SYN falso reserva un hueco mientras el servidor espera un ACK que nunca llega. Las SYN cookies evitan guardar esos huecos."
      }
    ]
  }
});
