// Español: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC vs REST, y lo que añade la red",
    "summary": "Un servicio de checkout cobra una tarjeta a través del servicio de pagos; una respuesta perdida y un reintento a ciegas cobran dos veces al cliente, hasta que una idempotency key hace seguros los reintentos.",
    "nodes": {
      "style": { "label": "RPC: payments.Charge(881, 40)", "sub": "REST: POST /charges {order: 881}" },
      "checkout": { "label": "Servicio checkout", "sub": "pedido 881 · $40" },
      "pay": { "label": "Servicio de pagos", "sub": "cobra tarjetas" },
      "db": { "label": "Tabla de cobros", "sub": "vacía" }
    },
    "edges": {
      "c-p": "Charge",
      "p-c": "resultado",
      "p-d": "insert"
    },
    "steps": [
      {
        "title": "Una llamada que parece local",
        "text": [
          "Checkout necesita cobrar $40 por el pedido 881. Con <b>RPC</b> (remote procedure call) el código dice <code>payments.Charge(881, 40)</code>, como si la función viviera en el mismo programa.",
          "REST dice lo mismo como un recurso: <code>POST /charges</code>. De una forma u otra, el request cruza una red."
        ],
        "metrics": [
          { "label": "Llamada local", "value": "~50 ns" },
          { "label": "Llamada de red", "value": "~2 ms" }
        ],
        "flows": [ "Charge", "ok" ]
      },
      {
        "title": "Se pierde la respuesta",
        "text": [
          "Esta vez pagos cobra la tarjeta y lo guarda, pero la respuesta se pierde de vuelta. Tras su <b>timeout</b> de 2 s, checkout deja de esperar.",
          "¿Se perdió el request, va lento pagos, o desapareció la respuesta? Desde checkout las tres cosas se ven exactamente igual."
        ],
        "subs": { "db": "pedido 881: $40" },
        "metrics": [ { "label": "Timeout", "value": "2 s" } ],
        "flows": [ "Charge", "$40", "ok (perdido)" ],
        "callout": "timeout a los 2 s: ¿cobrado o no?"
      },
      {
        "title": "Un reintento a ciegas cobra dos veces",
        "text": [
          "Checkout reintenta la misma llamada. Pagos no tiene forma de saber que es una repetición, así que cobra la tarjeta otra vez.",
          "Una función local corre una vez; una remota puede correr <b>cero, una o dos veces</b>. El cliente ahora paga $80."
        ],
        "subs": { "db": "pedido 881: $40, $40" },
        "metrics": [ { "label": "Cobrado", "value": "$80" } ],
        "flows": [ "reintento", "$40 otra vez", "ok" ]
      },
      {
        "title": "Una idempotency key hace seguro el reintento",
        "text": [
          "Ahora checkout inventa una <b>idempotency key</b> única, 7f3c, una vez por pedido, y la envía en cada intento.",
          "Pagos guarda la key con el resultado. Cuando llega el reintento con 7f3c otra vez, devuelve el resultado guardado y no cobra nada."
        ],
        "subs": { "db": "7f3c → pedido 881: $40" },
        "labels": { "c-p": "Charge + key" },
        "metrics": [ { "label": "Cobrado", "value": "$40" } ],
        "flows": [ "reintento · key 7f3c", "¿7f3c ya visto?", "mismo resultado" ]
      },
      {
        "title": "Reintenta con backoff, dentro de un límite",
        "text": [
          "Los reintentos deben esperar más cada vez, unos 100 ms, 200 ms y luego 400 ms con algo de azar, y parar tras 3 reintentos. Eso es <b>backoff</b>.",
          "Le da a un servicio con problemas margen para recuperarse en vez de machacarlo."
        ],
        "takeaway": "Una llamada remota puede dar timeout, fallar a medias o correr dos veces: pon timeouts, reintenta con backoff y haz los reintentos idempotentes.",
        "metrics": [
          { "label": "Backoff", "value": "100 → 200 → 400 ms" },
          { "label": "Máx. reintentos", "value": "3" }
        ],
        "flows": [ "intento 1", "intento 2 (+100 ms)", "ok" ]
      }
    ],
    "quiz": [
      {
        "q": "Una llamada a \"enviar etiqueta de envío\" da timeout. ¿Qué sabe realmente quien llama?",
        "options": [
          "La etiqueta no se envió",
          "La etiqueta se envió",
          "Nada con certeza: puede que se haya ejecutado o no",
          "La red está caída"
        ],
        "why": "Un timeout solo dice que no llegó respuesta a tiempo. El request puede haberse perdido, seguir corriendo, o haber terminado con la respuesta perdida."
      },
      {
        "q": "¿Qué request es seguro reintentar a ciegas sin idempotency key?",
        "options": [
          "POST /charges (cobrar $40)",
          "GET /orders/881",
          "POST /emails (enviar un recibo)",
          "POST /transfers ($100 a Ben)"
        ],
        "why": "Leer un pedido no cambia nada, así que correrlo dos veces no hace daño. Los cobros, emails y transferencias repiten su efecto en cada ejecución."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Un servicio de pedidos llama a inventario, que llama a precios: un contrato .proto, código generado, mensajes binarios compactos sobre HTTP/2 y un deadline de 300 ms que viaja con la llamada.",
    "nodes": {
      "proto": { "label": "inventory.proto", "sub": "service Inventory { rpc Reserve }", "tag": "contrato" },
      "order": { "label": "Servicio pedidos", "sub": "escrito en Go" },
      "inv": { "label": "Inventario", "sub": "escrito en Java" },
      "price": { "label": "Precios", "sub": "escrito en Python" },
      "shapes": { "label": "unary · server stream", "sub": "client stream · bidi stream" },
      "browser": { "label": "Navegador de Ana", "sub": "shop.example" },
      "proxy": { "label": "Proxy gRPC-Web", "sub": "traduce para navegadores" }
    },
    "edges": {
      "pr-o": "client stub",
      "pr-i": "código servidor",
      "o-i": "Reserve",
      "i-p": "GetPrice",
      "b-x": "gRPC-Web",
      "x-i": "gRPC"
    },
    "steps": [
      {
        "title": "Empieza por el contrato",
        "text": [
          "Los equipos escriben un <b>archivo .proto</b>: el servicio Inventory, su método <code>Reserve</code> y los campos exactos de su request y su respuesta.",
          "Un compilador, <code>protoc</code>, genera un client stub en Go y un esqueleto de servidor en Java. Nadie escribe a mano el código de red."
        ],
        "metrics": [ { "label": "Lenguajes", "value": "Go, Java, Python" } ],
        "flows": [ "genera", "genera" ]
      },
      {
        "title": "Una llamada unary: binario sobre HTTP/2",
        "text": [
          "Pedidos llama a <code>Reserve(sku \"A-42\", qty 2)</code>. El request se codifica como <b>Protobuf</b>: 8 bytes, donde el mismo JSON serían 22.",
          "Viaja como un stream en una conexión HTTP/2 de larga vida, así que cientos de llamadas comparten esa conexión a la vez."
        ],
        "metrics": [
          { "label": "Protobuf", "value": "8 bytes" },
          { "label": "JSON", "value": "22 bytes" }
        ],
        "flows": [ "Reserve", "respuesta" ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 bytes)"
      },
      {
        "title": "Cuatro formas de llamada",
        "text": [
          "No toda llamada es un request y una respuesta. Precios ofrece <code>WatchPrice</code>, un <b>server stream</b>: un request, y luego un mensaje nuevo en cada cambio de precio.",
          "gRPC también tiene client streams (muchos mensajes de subida, una respuesta) y streams bidireccionales, todo en la misma conexión HTTP/2."
        ],
        "labels": { "i-p": "WatchPrice" },
        "flows": [ "WatchPrice", "$19.90", "$18.50" ]
      },
      {
        "title": "El deadline viaja con la llamada",
        "text": [
          "Pedidos da a toda la cadena un <b>deadline</b> de 300 ms. Inventario gasta 120 ms y luego llama a precios con solo los 180 ms que quedan.",
          "Precios va lento hoy. A los 300 ms cada salto recibe DEADLINE_EXCEEDED y deja de trabajar en una respuesta que nadie espera."
        ],
        "subs": { "price": "lento: 250 ms" },
        "labels": { "i-p": "GetPrice" },
        "metrics": [
          { "label": "Deadline", "value": "300 ms" },
          { "label": "Queda para precios", "value": "180 ms" }
        ],
        "flows": [ "300 ms", "quedan 180 ms", "DEADLINE_EXCEEDED", "DEADLINE_EXCEEDED" ]
      },
      {
        "title": "Los navegadores necesitan un traductor",
        "text": [
          "El código del navegador no puede controlar los frames y trailers de HTTP/2 como necesita gRPC. Así que el navegador de Ana habla <b>gRPC-Web</b> con un proxy, que lo convierte en gRPC real.",
          "gRPC-Web no tiene client streams ni bidireccionales; para un canal bidireccional en el navegador, los WebSockets siguen siendo lo habitual."
        ],
        "takeaway": "gRPC: un contrato .proto, código generado, mensajes binarios sobre HTTP/2, deadlines que se propagan.",
        "flows": [ "gRPC-Web", "gRPC", "respuesta" ]
      }
    ],
    "quiz": [
      {
        "q": "Un gateway llama al servicio A con un deadline de 500 ms. A trabaja 350 ms y luego llama a B. ¿Cuánto puede tardar B antes de superar el deadline?",
        "options": [
          "500 ms",
          "Unos 150 ms",
          "350 ms",
          "Sin límite: B tiene su propio deadline"
        ],
        "why": "El deadline es un instante compartido por toda la cadena. Cuando se llama a B solo quedan 150 ms."
      },
      {
        "q": "¿Por qué una página web usa gRPC-Web a través de un proxy en vez de llamar directo a un servidor gRPC?",
        "options": [
          "Los navegadores no pueden enviar datos binarios",
          "Las APIs del navegador no dan el control de bajo nivel de HTTP/2 (frames, trailers) que necesita gRPC",
          "gRPC solo funciona sobre UDP",
          "Protobuf no se puede parsear en JavaScript"
        ],
        "why": "fetch y XHR ocultan el framing y los trailers de HTTP/2. El proxy conecta un formato apto para navegadores con gRPC nativo."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Esquemas que evolucionan: Protobuf vs Thrift",
    "summary": "Durante un rolling deploy, la v1 y la v2 de dos servicios intercambian mensajes de pedidos; los campos numerados permiten que el código viejo y el nuevo se lean entre sí, hasta que alguien reutiliza un número.",
    "nodes": {
      "schema": { "label": "order.proto", "sub": "id = 1 · qty = 2", "tag": "esquema" },
      "cart": { "label": "Servicio carrito", "sub": "v1" },
      "ship": { "label": "Envíos", "sub": "v1" },
      "cartOld": { "label": "Servicio carrito", "sub": "v1, instancia vieja" },
      "shipNew": { "label": "Envíos", "sub": "v2, recién desplegado" },
      "thrift": { "label": "Thrift: 1: string id", "sub": "elige encoding y transporte por separado" }
    },
    "edges": {
      "c-s": "Mensaje Order",
      "o-n": "Order (v1)"
    },
    "steps": [
      {
        "title": "El cable lleva números, no nombres",
        "text": [
          "Carrito envía un pedido a Envíos. Su esquema, escrito en un <b>IDL</b> (interface definition language), da a cada campo un número: id = 1, qty = 2.",
          "Esos números, no los nombres, viajan con cada valor. Ese pequeño detalle es lo que permite cambiar un esquema sin riesgo."
        ],
        "flows": [ "1:\"881\" 2:3" ],
        "callout": "campo 1 = id \"881\", campo 2 = qty 3"
      },
      {
        "title": "Escritor nuevo, lector viejo: salta lo que no conoces",
        "text": [
          "El rolling deploy llega primero a Carrito. La v2 añade <code>gift_note = 3</code> y lo envía.",
          "Envíos sigue en v1 y nunca ha oído del campo 3. Cada campo lleva su tipo y su longitud, así que la v1 simplemente lo salta: un <b>campo desconocido</b>, no un error."
        ],
        "subs": {
          "schema": "id = 1 · qty = 2 · gift_note = 3",
          "cart": "v2"
        },
        "metrics": [ { "label": "v2 → v1", "value": "funciona" } ],
        "flows": [ "1 · 2 · 3:\"Felicidades\"" ],
        "callout": "¿campo 3? desconocido: salta sus 13 bytes"
      },
      {
        "title": "Escritor viejo, lector nuevo: usa el default",
        "text": [
          "Mientras tanto, una instancia de Carrito aún sin actualizar envía un pedido v1 al nuevo Envíos v2.",
          "Falta el campo 3, así que la v2 lee el <b>default</b>, una nota de regalo vacía. Ambos sentidos funcionan, así que las dos versiones pueden convivir durante todo el deploy."
        ],
        "metrics": [
          { "label": "v2 → v1", "value": "funciona" },
          { "label": "v1 → v2", "value": "funciona" }
        ],
        "flows": [ "1 · 2" ],
        "callout": "falta gift_note → \"\""
      },
      {
        "title": "Nunca reutilices un número",
        "text": [
          "Más tarde alguien borra qty y da su número 2 a un nuevo campo de texto, coupon. El Envíos viejo sigue pensando que el campo 2 es qty.",
          "Ahora llega \"SAVE10\" donde va un número: el parseo falla o los datos quedan mal en silencio. La solución es <code>reserved 2;</code> y un número nuevo, <b>coupon = 4</b>."
        ],
        "subs": { "schema": "id = 1 · coupon = 2 (¡reutilizado!)" },
        "metrics": [ { "label": "Número reutilizado", "value": "roto" } ],
        "flows": [ "2:\"SAVE10\"" ],
        "callout": "el campo 2 debería ser qty: tipo incorrecto"
      },
      {
        "title": "Thrift: mismas reglas, más perillas",
        "text": [
          "Apache Thrift usa la misma idea: <code>1: string id</code>, <code>2: i32 qty</code>. Añade campos libremente, nunca renumeres ni reutilices.",
          "La diferencia: Thrift te deja elegir el <b>encoding</b> (binario, compacto, JSON) y el transporte por separado. Protobuf tiene un solo formato binario, normalmente llevado por gRPC."
        ],
        "takeaway": "Los campos numerados dejan que el código viejo y el nuevo se hablen: añade campos, nunca los reutilices ni renumeres.",
        "subs": { "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4" },
        "labels": { "c-s": "Thrift compact" },
        "flows": [ "compact" ]
      }
    ],
    "quiz": [
      {
        "q": "El campo 5 \"discount\" ya no hace falta. ¿Cuál es el cambio seguro en el esquema?",
        "options": [
          "Borrarlo y dar el número 5 al siguiente campo nuevo",
          "Borrarlo y marcar el 5 como reserved",
          "Renumerar los campos posteriores para cerrar el hueco",
          "Renombrarlo y seguir usando el número 5 con un significado nuevo"
        ],
        "why": "El código viejo aún en servicio puede enviar o esperar el campo 5. Reservarlo impide que alguien le dé al número un significado nuevo."
      },
      {
        "q": "Un servicio v1 recibe un mensaje con el campo 9, añadido en la v2. ¿Qué pasa?",
        "options": [
          "El parseo falla con un error",
          "La v1 salta el campo 9 y lee el resto",
          "La v1 lee el campo 9 como su último campo conocido",
          "Se pide al emisor que reenvíe en formato v1"
        ],
        "why": "Cada campo lleva su número y su wire type, así que un lector sabe cuánto mide un campo desconocido y lo salta."
      }
    ]
  }
});
