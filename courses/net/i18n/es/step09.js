// Español: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "Lookup DNS, paso a paso",
    "summary": "Ana escribe shop.example: su laptop pregunta a un resolver, que recorre desde la raíz al TLD y al name server de la tienda, y trae de vuelta una dirección.",
    "nodes": {
      "ana": { "label": "Laptop de Ana", "sub": "stub resolver" },
      "res": { "label": "Resolver recursivo", "sub": "198.51.100.53", "tag": "ISP" },
      "root": { "label": "Servidor raíz", "sub": "conoce cada TLD", "tag": "DNS" },
      "tld": { "label": "TLD .example", "sub": "sabe quién lleva shop.example", "tag": "DNS" },
      "auth": { "label": "ns1.shop.example", "sub": "autoritativo", "tag": "DNS" }
    },
    "edges": {
      "a-r": "pregunta",
      "r-a": "respuesta",
      "r-root": "pregunta",
      "root-r": "referral",
      "r-tld": "pregunta",
      "tld-r": "referral",
      "r-auth": "pregunta",
      "auth-r": "respuesta"
    },
    "steps": [
      {
        "title": "Una pregunta a un resolver",
        "text": [
          "Ana escribe shop.example. Su laptop solo corre un pequeño <b>stub resolver</b>: envía una pregunta al resolver recursivo que le dio su red, y espera.",
          "Aún no hay nada en cache en ningún sitio."
        ],
        "metrics": [
          { "label": "Cache", "value": "vacía" },
          { "label": "Transcurrido", "value": "5 ms" }
        ],
        "flows": [ "¿shop.example A?" ]
      },
      {
        "title": "La raíz apunta al TLD",
        "text": [
          "El resolver empieza por arriba. Un <b>servidor raíz</b> no conoce shop.example, pero sabe quién lleva cada dominio de primer nivel.",
          "Responde con un referral: \"pregunta a los servidores de .example, aquí tienes sus nombres y direcciones\"."
        ],
        "metrics": [ { "label": "Transcurrido", "value": "35 ms" } ],
        "flows": [ "¿shop.example?", "ve a .example" ]
      },
      {
        "title": "El TLD apunta al servidor de la tienda",
        "text": [
          "El <b>servidor TLD</b> de .example tampoco tiene la dirección de la tienda. Sabe qué name servers registró la tienda: ns1.shop.example, en 203.0.113.53.",
          "Otro referral, un nivel más abajo."
        ],
        "metrics": [ { "label": "Transcurrido", "value": "65 ms" } ],
        "flows": [ "¿shop.example?", "pregunta a ns1" ]
      },
      {
        "title": "Responde el servidor autoritativo",
        "text": [
          "ns1.shop.example es <b>autoritativo</b>: guarda él mismo los registros de la tienda. Devuelve un registro A (IPv4) 203.0.113.10, y un registro AAAA (IPv6) 2001:db8::10 si se lo piden.",
          "Esta es la primera respuesta de verdad."
        ],
        "metrics": [ { "label": "Transcurrido", "value": "95 ms" } ],
        "flows": [ "¿shop.example A?", "203.0.113.10" ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Cuatro servidores, una respuesta",
        "text": [
          "El resolver le da la dirección a Ana y se guarda una copia. Su laptop ya puede abrir una conexión a 203.0.113.10.",
          "El resolver hizo todo el recorrido: eso significa <b>recursivo</b>. Ana preguntó una sola vez."
        ],
        "takeaway": "Raíz → TLD → autoritativo: cada uno apunta al siguiente hasta que uno lo sabe.",
        "subs": { "res": "198.51.100.53 · en cache" },
        "metrics": [
          { "label": "Total", "value": "~100 ms" },
          { "label": "Servidores", "value": "4" }
        ],
        "flows": [ "203.0.113.10" ]
      }
    ],
    "quiz": [
      {
        "q": "Un resolver con la cache vacía busca api.bank.example. ¿Qué servidor devuelve realmente la dirección IP?",
        "options": [
          "Un servidor raíz",
          "El servidor TLD de .example",
          "El name server autoritativo de bank.example",
          "La laptop de Ana"
        ],
        "why": "Los servidores raíz y TLD solo remiten al resolver hacia abajo. El servidor autoritativo de la zona guarda el registro."
      },
      {
        "q": "¿Qué contiene un referral de un servidor raíz?",
        "options": [
          "La dirección IP final",
          "Los nombres y direcciones de los servidores del siguiente nivel",
          "Un error, porque la raíz no conoce el nombre"
        ],
        "why": "Un referral es \"no lo sé, pero estos servidores se encargan de esa parte del nombre\". El resolver lo sigue."
      }
    ]
  },
  "dns-ttl": {
    "title": "Cache y TTLs",
    "summary": "shop.example se muda a un servidor nuevo: con un TTL de un día algunos visitantes siguen yendo a la dirección vieja durante un día; bajar antes el TTL a 300 s hace que el cambio tarde minutos.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "pregunta primero" },
      "ben": { "label": "Ben", "sub": "una hora después" },
      "res": { "label": "Cache del resolver", "sub": "vacía", "tag": "resolver" },
      "auth": { "label": "ns1.shop.example", "sub": "A 203.0.113.10 · TTL 86,400", "tag": "DNS" },
      "old": { "label": "Servidor viejo", "sub": "203.0.113.10", "tag": "servidor" },
      "new": { "label": "Servidor nuevo", "sub": "198.51.100.20", "tag": "servidor" }
    },
    "edges": {
      "ana-r": "lookup",
      "ben-r": "lookup",
      "r-auth": "pregunta",
      "ana-old": "HTTPS",
      "ben-new": "HTTPS"
    },
    "steps": [
      {
        "title": "Cada respuesta trae un TTL",
        "text": [
          "Ana busca shop.example. El servidor autoritativo responde 203.0.113.10 con un <b>TTL</b> (time to live) de 86,400 segundos: un día.",
          "El TTL dice a cada resolver cuánto tiempo puede reutilizar esa respuesta sin volver a preguntar."
        ],
        "subs": { "res": "A 203.0.113.10 · quedan 86,400 s" },
        "metrics": [ { "label": "TTL", "value": "86,400 s = 1 día" } ],
        "flows": [ "¿shop.example?", "pregunta", "A + TTL" ]
      },
      {
        "title": "Un cache hit: sin viaje hacia arriba",
        "text": [
          "Una hora después Ben pregunta al mismo resolver. Aún tiene la respuesta, con 82,800 s restantes, y responde en unos 2 ms.",
          "Este <b>cache hit</b> nunca llega al servidor autoritativo. La cache es la razón por la que DNS puede responder miles de millones de lookups al día."
        ],
        "subs": { "res": "A 203.0.113.10 · quedan 82,800 s" },
        "metrics": [
          { "label": "Respuesta", "value": "2 ms" },
          { "label": "Consultas arriba", "value": "0" }
        ],
        "flows": [ "¿shop.example?", "de la cache" ]
      },
      {
        "title": "La tienda se muda; la cache no lo sabe",
        "text": [
          "La tienda se muda a un servidor nuevo, 198.51.100.20, y actualiza su registro. El resolver aún guarda la respuesta vieja hasta 23 horas más y la sigue repartiendo.",
          "Esta difusión lenta es lo que la gente llama <b>propagación DNS</b>: en realidad son caches que caducan."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 86,400",
          "res": "A 203.0.113.10 (obsoleto)"
        },
        "metrics": [ { "label": "Obsoleto hasta", "value": "24 h" } ],
        "flows": [ "IP vieja", "a IP vieja" ]
      },
      {
        "title": "La solución: baja antes el TTL",
        "text": [
          "Hazlo en orden. Un día antes de la mudanza, pon el TTL en 300 s y <b>espera a que pase el TTL viejo</b> para que todas las caches tengan el corto.",
          "Luego cambia la dirección. Cualquier cache va como mucho 5 minutos atrasada, y Ben llega al servidor nuevo."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 300",
          "res": "A 198.51.100.20 · quedan 300 s"
        },
        "metrics": [
          { "label": "TTL", "value": "300 s" },
          { "label": "Obsoleto hasta", "value": "5 min" }
        ],
        "flows": [ "refresca", "IP nueva", "a IP nueva" ]
      },
      {
        "title": "Los TTL cortos cuestan consultas",
        "text": [
          "Con 300 s, cada resolver con tráfico vuelve a preguntar cada 5 minutos: hasta 288 veces al día en vez de una, y algunos visitantes esperan un lookup nuevo.",
          "Así que el plan habitual es un TTL bajo <b>temporal</b> alrededor de un cambio, y luego volver a horas."
        ],
        "takeaway": "Un cambio tarda hasta el TTL viejo en llegar a todos. Bájalo antes de mudarte.",
        "metrics": [
          { "label": "TTL 86,400", "value": "1 consulta/día" },
          { "label": "TTL 300", "value": "288 consultas/día" }
        ],
        "flows": [ "cada 5 min" ]
      }
    ],
    "quiz": [
      {
        "q": "Un registro tiene TTL 3,600 s. Cambias la IP a las 10:00. Un resolver guardó la respuesta vieja a las 09:50. ¿Hasta cuándo puede seguir devolviendo la IP vieja?",
        "options": [
          "10:00",
          "10:50",
          "11:00",
          "Para siempre, hasta reiniciarlo"
        ],
        "why": "La copia en cache vive un TTL desde que se obtuvo: 09:50 + 1 hora = 10:50."
      },
      {
        "q": "Bajas un TTL de 1 día a 300 s y mudas el servidor 10 minutos después. ¿Por qué algunos usuarios siguen llegando al servidor viejo durante horas?",
        "options": [
          "Los navegadores ignoran los TTL",
          "Las caches que obtuvieron el registro antes del cambio aún tienen el TTL viejo de 1 día",
          "300 s es demasiado corto para ser válido"
        ],
        "why": "El nuevo TTL corto solo aplica cuando una cache vuelve a pedir el registro. Debes esperar a que pase el TTL viejo antes de que el bajo esté en todas partes."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS spoofing y DNSSEC",
    "summary": "Mallory, en el Wi-Fi del café, falsifica una respuesta DNS para shop.example; DNSSEC deja que un resolver rechace registros falsos, y DNS over HTTPS protege el tramo desde la laptop de Ana.",
    "nodes": {
      "ana": { "label": "Laptop de Ana", "sub": "Wi-Fi del café" },
      "wifi": { "label": "Wi-Fi del café", "sub": "compartido, abierto", "tag": "red" },
      "res": { "label": "Resolver", "sub": "198.51.100.53", "tag": "DNS" },
      "auth": { "label": "DNS shop.example", "sub": "real: 203.0.113.10", "tag": "DNS" },
      "mal": { "label": "Mallory", "sub": "mismo Wi-Fi", "tag": "atacante" },
      "chain": { "label": "Cadena DNSSEC", "sub": "raíz → .example → shop" }
    },
    "edges": {
      "a-w": "consulta",
      "w-r": "consulta",
      "r-auth": "consulta",
      "m-a": "respuesta falsa",
      "m-r": "respuestas falsas",
      "c-r": "verifica"
    },
    "steps": [
      {
        "title": "Una consulta DNS simple, a la vista",
        "text": [
          "Ana está en el Wi-Fi del café y busca shop.example. El DNS clásico es un paquete UDP sin cifrar en cada sentido.",
          "Su laptop elige un <b>transaction ID</b> aleatorio de 16 bits y un port de origen, y acepta la primera respuesta que coincida con ellos."
        ],
        "metrics": [
          { "label": "Cifrado", "value": "no" },
          { "label": "Transaction ID", "value": "16 bits" }
        ],
        "flows": [ "id 0x5c21", "id 0x5c21", "¿A?" ]
      },
      {
        "title": "Mallory responde primero",
        "text": [
          "Mallory, en el mismo Wi-Fi, ve la consulta, ID incluido. Responde al instante con shop.example = 192.0.2.66, su propio servidor, y le gana a la respuesta real por decenas de milisegundos.",
          "La laptop de Ana la acepta. Eso es <b>DNS spoofing</b>."
        ],
        "subs": { "ana": "shop.example = 192.0.2.66 ✗" },
        "flows": [ "id 0x5c21", "192.0.2.66" ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Envenenar toda una cache",
        "text": [
          "Mallory también puede apuntar al resolver: enviarle un aluvión de respuestas falsas, adivinando ID y port, mientras espera la real. Un acierto y lo falso queda en su cache durante todo el TTL.",
          "Ese <b>cache poisoning</b> engaña a todos los que usan el resolver."
        ],
        "subs": { "res": "en cache: 192.0.2.66 ✗" },
        "metrics": [
          { "label": "Intentos", "value": "miles" },
          { "label": "Víctimas", "value": "todos" }
        ],
        "flows": [ "adivina" ]
      },
      {
        "title": "DNSSEC: registros firmados",
        "text": [
          "Con <b>DNSSEC</b> la tienda firma sus registros. La zona .example avala la clave de la tienda, y la raíz avala a .example.",
          "Un resolver que valida revisa esa cadena hasta la clave raíz en la que confía. El registro de Mallory no tiene firma válida, así que se descarta."
        ],
        "takeaway": "DNSSEC prueba que una respuesta es auténtica. No la oculta.",
        "subs": { "res": "valida · 203.0.113.10 ✓" },
        "flows": [ "falsa", "revisa firma" ],
        "callout": "sin firma válida → rechazada"
      },
      {
        "title": "El tramo del café: DNS over HTTPS",
        "text": [
          "El resolver ya valida, pero el tramo desde la laptop de Ana sigue siendo UDP plano. <b>DNS over HTTPS</b> mete sus consultas dentro de una conexión TLS al resolver.",
          "Mallory no puede leerlas ni falsificarlas, y el café no ve qué nombres busca Ana."
        ],
        "takeaway": "DNSSEC: ¿la respuesta es auténtica? DoH: ¿la red puede verla o cambiarla? Problemas distintos.",
        "subs": {
          "ana": "shop.example = 203.0.113.10 ✓",
          "wifi": "solo ve TLS"
        },
        "labels": {
          "a-w": "HTTPS :443",
          "w-r": "HTTPS :443"
        },
        "flows": [ "cifrado", "cifrado", "falsa ✗" ],
        "callout": "no puede leer ni falsificar TLS"
      }
    ],
    "quiz": [
      {
        "q": "Una empresa despliega DNSSEC en su zona. ¿Qué impide eso?",
        "options": [
          "Que el Wi-Fi del café vea qué nombres buscan los empleados",
          "Que los resolvers que validan acepten registros falsos de esa zona",
          "Todos los sitios de phishing",
          "Los lookups DNS lentos"
        ],
        "why": "DNSSEC añade firmas que los resolvers que validan comprueban. No cifra las consultas; para eso están DoH o DoT."
      },
      {
        "q": "¿Por qué un transaction ID aleatorio + un port de origen aleatorio dificultan el cache poisoning desde fuera del camino?",
        "options": [
          "El atacante debe adivinar ambos valores para coincidir con la consulta real",
          "Cifra la respuesta",
          "Acorta el TTL"
        ],
        "why": "Una respuesta falsa solo cuenta si coincide con el ID y el port de la consulta. Aleatorizar ambos multiplica los intentos necesarios."
      }
    ]
  }
});
