// Español: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Frames y direcciones MAC",
    "summary": "Tres dispositivos comparten un enlace: cada frame llega a todos, y cada uno se queda solo con los frames dirigidos a su propia MAC (o a la dirección de broadcast).",
    "nodes": {
      "ana": { "label": "Ana", "sub": "a4:5e:60:01:02:03" },
      "ben": { "label": "Ben", "sub": "f0:18:98:0b:0c:0d" },
      "prn": { "label": "Impresora", "sub": "00:1b:a9:44:55:66" },
      "seg": { "label": "Enlace compartido", "sub": "un segmento" },
      "fmt": { "label": "Header del frame", "sub": "MAC destino · MAC origen · tipo" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Tres vecinos en un enlace",
        "text": [
          "La laptop de Ana, la de Ben y una impresora comparten un enlace: un canal Wi-Fi, o un viejo hub Ethernet. Todo lo que uno envía, lo reciben todos.",
          "Cada tarjeta de red tiene un nombre de hardware de 48 bits, su <b>dirección MAC</b>, escrita como seis pares hexadecimales."
        ],
        "metrics": [
          { "label": "Tamaño MAC", "value": "48 bits" },
          { "label": "MACs posibles", "value": "≈ 281 billones" }
        ]
      },
      {
        "title": "Un frame dice para quién es",
        "text": [
          "Ana envía un mensaje a Ben. Su tarjeta lo mete en un <b>frame</b> cuyo header empieza con la MAC de destino (la de Ben) y luego la MAC de origen (la suya).",
          "Aquí no se usan direcciones IP: dentro de un enlace, las MAC son los nombres."
        ],
        "flows": [ "a f0:18:98…" ],
        "callout": "a f0:18:98:0b:0c:0d · de a4:5e:60:01:02:03"
      },
      {
        "title": "Todos lo oyen, solo Ben se lo queda",
        "text": [
          "El frame llega a Ben y a la impresora. Cada tarjeta compara la MAC de destino con la suya.",
          "La de Ben coincide, así que su tarjeta pasa el frame hacia arriba. La de la impresora no, así que <b>descarta</b> el frame en silencio."
        ],
        "takeaway": "En un enlace compartido todos reciben cada frame; la MAC decide quién se lo queda.",
        "subs": { "prn": "no es mío · descartado" },
        "flows": [ "coincide", "no es mío" ]
      },
      {
        "title": "Ben responde",
        "text": [
          "Ben responde con las dos direcciones invertidas: a la MAC de Ana, desde la suya. La impresora descarta también este.",
          "Un enlace solo une <b>vecinos</b>: para llegar a algo fuera de este enlace, los frames van a un router, y eso viene después."
        ],
        "subs": { "prn": "00:1b:a9:44:55:66" },
        "flows": [ "a a4:5e:60…", null ],
        "callout": "a a4:5e:60:01:02:03 · de f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: un frame para todos",
        "text": [
          "A veces Ana no sabe a quién preguntar, así que envía a la MAC de <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code>.",
          "Todas las tarjetas del enlace se quedan con ese frame. Encontrar la MAC del router (ARP) y conseguir una dirección (DHCP) empiezan así."
        ],
        "takeaway": "MAC unicast: una tarjeta se lo queda. Broadcast ff:ff:ff:ff:ff:ff: todas se lo quedan.",
        "subs": { "prn": "broadcast · aceptado" },
        "flows": [ "a ff:ff:ff:ff:ff:ff", null, null ],
        "callout": "a ff:ff:ff:ff:ff:ff · de a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "En un canal Wi-Fi compartido, un frame para la MAC de Ben llega a la impresora. ¿Qué hace la tarjeta de la impresora?",
        "options": [
          "Lo reenvía a Ben",
          "Compara la MAC de destino, ve que no es la suya y lo descarta",
          "Responde con un frame de error",
          "Se lo queda, porque todos los dispositivos se quedan con todos los frames"
        ],
        "why": "Cada tarjeta en un enlace compartido recibe todos los frames, pero solo pasa hacia arriba los de su propia MAC o los de broadcast."
      },
      {
        "q": "¿Qué MAC de destino hace que todos los dispositivos del enlace se queden con el frame?",
        "options": [
          "00:00:00:00:00:00",
          "La propia MAC del emisor",
          "ff:ff:ff:ff:ff:ff"
        ],
        "why": "Todo unos, ff:ff:ff:ff:ff:ff, es la dirección de broadcast: todas las tarjetas del enlace la aceptan."
      }
    ]
  },
  "error-detection": {
    "title": "Detectar errores de bits",
    "summary": "El ruido invierte un bit del frame de Ana; el CRC-32 al final del frame ya no coincide, así que la tarjeta de Ben lo descarta y TCP lo envía de nuevo.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "envía 1,500 B" },
      "wire": { "label": "Cable", "sub": "lleva bits" },
      "ben": { "label": "Ben", "sub": "revisa cada frame" },
      "noise": { "label": "Ruido", "sub": "un motor cerca" },
      "tcp": { "label": "TCP", "sub": "transporte de Ana" },
      "par": { "label": "Bit de paridad (juguete)", "sub": "1011 0010 → 4 unos → paridad 0" }
    },
    "edges": {
      "a-w": "frame",
      "w-b": "frame",
      "n-w": "invierte 1 bit",
      "t-a": "reenvío"
    },
    "steps": [
      {
        "title": "Los bits pueden llegar mal",
        "text": [
          "Ana envía a Ben un frame de 1,500 bytes: 12,000 bits como voltajes u ondas de radio. Una interferencia puede convertir un 1 en un 0 por el camino.",
          "El receptor necesita una forma barata de notarlo: <b>detección de errores</b>."
        ],
        "metrics": [ { "label": "Frame", "value": "12,000 bits" } ],
        "flows": [ "frame", null ]
      },
      {
        "title": "El emisor añade un CRC",
        "text": [
          "Antes de enviar, la tarjeta de Ana pasa todo el frame por una fórmula fija, un <b>CRC-32</b>, y añade el resultado de 4 bytes como último campo del frame (el FCS).",
          "La tarjeta de Ben aplicará la misma fórmula a lo que reciba."
        ],
        "metrics": [
          { "label": "Campo de check", "value": "4 B" },
          { "label": "Overhead", "value": "0.3%" }
        ],
        "flows": [ "datos + CRC" ],
        "callout": "CRC-32 = 8f3a21c4 (ejemplo)"
      },
      {
        "title": "El ruido invierte un bit",
        "text": [
          "A mitad del cable, una ráfaga de <b>ruido</b> eléctrico cambia el bit 6,341 de 1 a 0.",
          "Nada en el cable lo puede notar. El frame sigue pareciendo un frame normal."
        ],
        "flows": [ "frame", "zap", "dañado" ]
      },
      {
        "title": "El check falla: se descarta",
        "text": [
          "La tarjeta de Ben calcula el CRC del frame que recibió: <code>1b07e95d</code>, no <code>8f3a21c4</code>. No coincide.",
          "La tarjeta no intenta repararlo; simplemente <b>descarta</b> el frame. Ethernet no devuelve ninguna queja."
        ],
        "takeaway": "Los enlaces detectan errores y tiran el frame; no lo arreglan.",
        "subs": { "ben": "CRC no coincide · descartado" },
        "metrics": [ { "label": "Frame", "value": "descartado" } ],
        "flows": [ "dañado" ],
        "callout": "llegó 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Una capa superior lo reenvía",
        "text": [
          "El TCP de Ana nunca recibe confirmación de esos datos. Tras un timeout los <b>reenvía</b>, en un frame totalmente nuevo con un CRC nuevo.",
          "Esta copia llega limpia y pasa el check."
        ],
        "subs": { "ben": "CRC ok · aceptado" },
        "metrics": [ { "label": "Frame", "value": "entregado" } ],
        "flows": [ "reenvío", "frame", "CRC ok" ]
      },
      {
        "title": "¿Por qué no un simple bit de paridad?",
        "text": [
          "El check más simple es un <b>bit de paridad</b>: contar los 1. Invierte dos bits, digamos un 0→1 y un 1→0, y la cuenta sigue en cuatro, así que la paridad dice \"todo bien\".",
          "Un CRC-32 detecta toda ráfaga de errores de hasta 32 bits, y casi todas las demás."
        ],
        "takeaway": "Un CRC es barato, detecta los errores comunes y cuesta solo 4 bytes por frame.",
        "subs": { "par": "1011 0010 → 1101 0010: siguen 4 unos → ¡pasa!" },
        "metrics": [
          { "label": "Paridad", "value": "no ve 2 cambios" },
          { "label": "CRC-32", "value": "los detecta" }
        ]
      }
    ],
    "quiz": [
      {
        "q": "La tarjeta Ethernet de Ben recibe un frame cuyo CRC no coincide. ¿Qué pasa después en la capa de enlace?",
        "options": [
          "Invierte bits hasta que el CRC coincide",
          "Descarta el frame; una capa superior (como TCP) tiene que notarlo y reenviar",
          "Pide a la tarjeta de Ana que reenvíe ese frame",
          "Pasa el frame hacia arriba con un aviso"
        ],
        "why": "Ethernet solo detecta errores: un frame malo se descarta. La recuperación queda para los protocolos de arriba, como TCP."
      },
      {
        "q": "El ruido invierte exactamente dos bits de un byte. ¿Qué check lo nota con seguridad?",
        "options": [
          "Un bit de paridad par",
          "Un CRC-32",
          "Ninguno"
        ],
        "why": "Dos cambios dejan el número de 1 par o impar como antes, así que la paridad no los ve. CRC-32 detecta todas las ráfagas de hasta 32 bits."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: turnarse en el aire",
    "summary": "Un café lleno de laptops comparte un canal Wi-Fi: cada radio escucha, espera un backoff aleatorio y espera un ACK, y cuantas más laptops hablan, menos le toca a cada una.",
    "nodes": {
      "ap": { "label": "Access point", "sub": "un canal" },
      "ana": { "label": "Ana", "sub": "quiere enviar" },
      "ben": { "label": "Ben", "sub": "quiere enviar" },
      "crowd": { "label": "18 laptops más", "sub": "todas en un canal" },
      "wall": { "label": "Pared gruesa", "sub": "Ana y Ben no se oyen" }
    },
    "edges": {
      "a-ap": "frame",
      "ap-a": "ACK",
      "b-ap": "frame",
      "c-ap": "frames"
    },
    "steps": [
      {
        "title": "Un canal, uno habla a la vez",
        "text": [
          "Veinte laptops en un café comparten un canal Wi-Fi. Si dos envían a la vez, las señales se solapan en el access point y ambos frames quedan inservibles: una <b>colisión</b>.",
          "Así que las radios deben turnarse."
        ],
        "metrics": [
          { "label": "Laptops", "value": "20" },
          { "label": "Canales", "value": "1 compartido" }
        ],
        "flows": [ "frame", "frame" ],
        "callout": "dos señales a la vez → basura"
      },
      {
        "title": "Escuchar antes de hablar",
        "text": [
          "La señal propia de una radio suena mucho más fuerte que la de cualquier otra, así que no puede oír una colisión mientras envía. Wi-Fi intenta evitarlas.",
          "Primera regla: <b>carrier sense</b>. Ben está enviando, así que Ana oye el canal ocupado y espera."
        ],
        "subs": {
          "ana": "canal ocupado · espera",
          "ben": "enviando"
        },
        "flows": [ "frame de Ben" ]
      },
      {
        "title": "Luego espera un backoff aleatorio",
        "text": [
          "Cuando el canal queda libre, todos los que esperaban saltarían a la vez. Así que cada uno elige un <b>backoff aleatorio</b>: un número de slots de 9 µs que cuenta hacia atrás.",
          "Ana saca 3 slots, Ben saca 7. La cuenta de Ana termina primero, así que ella envía; Ben la oye y pausa la suya."
        ],
        "subs": {
          "ana": "backoff 3 slots · envía",
          "ben": "backoff 7 slots · en pausa"
        },
        "metrics": [
          { "label": "Ana", "value": "3 × 9 µs" },
          { "label": "Ben", "value": "7 × 9 µs" }
        ],
        "flows": [ "frame de Ana" ]
      },
      {
        "title": "Un ACK confirma que llegó",
        "text": [
          "Como nadie puede oír las colisiones, el access point responde a cada frame bueno con un <b>ACK</b> corto.",
          "Sin ACK significa \"probablemente chocó\": Ana envía de nuevo tras una espera aleatoria más larga (la ventana de backoff se duplica, 15 → 31 → 63 slots)."
        ],
        "takeaway": "CSMA/CA: escucha, espera un backoff aleatorio, envía, espera un ACK.",
        "subs": { "ana": "recibió ACK · listo" },
        "flows": [ "frame", "ACK" ]
      },
      {
        "title": "El problema del nodo oculto",
        "text": [
          "Ana y Ben están a lados opuestos de una pared gruesa. Ambos oyen al access point, pero no se oyen entre sí.",
          "Cada uno percibe el canal libre y envía; los frames chocan en el access point. Es el <b>problema del nodo oculto</b>. Un intercambio RTS/CTS opcional pide al access point que reserve el aire primero."
        ],
        "subs": {
          "ana": "oye silencio · envía",
          "ben": "oye silencio · envía"
        },
        "flows": [ "frame", "frame" ],
        "callout": "colisión: ningún ACK"
      },
      {
        "title": "Más gente hablando, menos para cada uno",
        "text": [
          "Con las 20 laptops activas, más aire se va en backoff, colisiones y reintentos. Un enlace de 300 Mbit/s puede entregar ~150 Mbit/s en total, unos 7 Mbit/s cada una (cifras aproximadas).",
          "El aire es <b>compartido</b>: cada radio nueva frena a las demás."
        ],
        "takeaway": "La velocidad Wi-Fi es tiempo de aire compartido: cuantas más radios hablan, menor es la parte de cada una.",
        "subs": {
          "ana": "esperando su turno",
          "ben": "esperando su turno"
        },
        "metrics": [
          { "label": "Velocidad", "value": "300 Mbit/s" },
          { "label": "Total real", "value": "~150 Mbit/s" },
          { "label": "Por laptop", "value": "~7 Mbit/s" }
        ],
        "flows": [ "frames", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "¿Por qué Wi-Fi necesita un ACK por cada frame, y el Ethernet cableado clásico no?",
        "options": [
          "Los frames de radio no tienen CRC",
          "Una radio que envía no puede oír una colisión, así que necesita que el receptor confirme",
          "Los ACK hacen más rápido el Wi-Fi",
          "El Ethernet cableado nunca tiene errores"
        ],
        "why": "La propia señal de una radio tapa a las demás mientras transmite, así que no puede detectar colisiones. El ACK (o su ausencia) es cómo se entera."
      },
      {
        "q": "Dos laptops esperaban a que se liberara el canal. ¿Por qué cada una cuenta un número aleatorio de slots antes de enviar?",
        "options": [
          "Para que no empiecen las dos en cuanto el canal queda libre",
          "Para ahorrar batería",
          "Para que el access point elija un canal"
        ],
        "why": "Sin backoff aleatorio, todas las radios en espera transmitirían en el mismo instante y chocarían. Esperas aleatorias distintas las separan."
      }
    ]
  }
});
