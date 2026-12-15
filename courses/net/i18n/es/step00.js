// Español: lessons for roadmap step 0. Translated from lessons/step00.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "packet-journey": {
    "title": "Qué pasa cuando abres una URL",
    "summary": "Ana abre shop.example en el Wi-Fi de un café: un lookup DNS, un handshake TCP, un handshake TLS y un request HTTP, cada uno una ronda de paquetes por los mismos pocos saltos.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "Wi-Fi del café" },
      "router": { "label": "Router café", "sub": "Wi-Fi a cable" },
      "isp": { "label": "ISP", "sub": "proveedor" },
      "dns": { "label": "Resolver DNS", "sub": "nombres → IP" },
      "shop": { "label": "shop.example", "sub": "servidor web" }
    },
    "edges": {
      "a-r": "Wi-Fi",
      "r-i": "cable",
      "i-s": "internet",
      "i-d": "lookup"
    },
    "steps": [
      {
        "title": "Un clic, muchos paquetes",
        "text": [
          "Ana está en un café y escribe <code>shop.example</code>. La página llega una fracción de segundo después.",
          "Por debajo, su laptop envía trozos pequeños de datos llamados <b>paquetes</b>. Cada uno salta de su laptop al router del café, al ISP, cruza internet y llega a la tienda."
        ],
        "metrics": [ { "label": "Saltos a la tienda", "value": "3 enlaces" } ],
        "flows": [ "paquete", "paquete", "paquete" ]
      },
      {
        "title": "Primero: ¿cuál es la dirección de shop.example?",
        "text": [
          "Los paquetes llevan números, no nombres. Así que la laptop primero pregunta a un <b>resolver DNS</b>: \"¿Cuál es la dirección de shop.example?\"",
          "El resolver la tiene en cache y responde <code>203.0.113.10</code>. Una pregunta pequeña, una respuesta pequeña: unos 20 ms."
        ],
        "subs": { "ana": "tiene la dirección" },
        "metrics": [
          { "label": "DNS", "value": "20 ms" },
          { "label": "Total hasta ahora", "value": "20 ms" }
        ],
        "flows": [ "¿shop.example?", null, null, "203.0.113.10", null, null ],
        "callout": "shop.example → 203.0.113.10"
      },
      {
        "title": "Luego: abrir una conexión (TCP)",
        "text": [
          "Ahora la laptop sabe adónde ir. Abre una <b>conexión TCP</b> con un handshake: sale un SYN, vuelve un SYN-ACK y luego un ACK que sale justo antes del siguiente mensaje.",
          "Eso cuesta un viaje de ida y vuelta, o RTT: 40 ms del café a la tienda y de vuelta."
        ],
        "metrics": [
          { "label": "Handshake TCP", "value": "1 RTT · 40 ms" },
          { "label": "Total hasta ahora", "value": "60 ms" }
        ],
        "flows": [ "SYN", null, null, "SYN-ACK", null, null ]
      },
      {
        "title": "Luego: acordar el cifrado (TLS)",
        "text": [
          "La tienda usa HTTPS, así que los dos lados hacen un <b>handshake TLS</b>: revisan el certificado de la tienda y acuerdan las claves.",
          "Con TLS 1.3 es un viaje de ida y vuelta más: otros 40 ms antes de que se mueva ningún dato de la página."
        ],
        "subs": { "shop": "TLS listo" },
        "metrics": [
          { "label": "TLS 1.3", "value": "1 RTT · 40 ms" },
          { "label": "Total hasta ahora", "value": "100 ms" }
        ],
        "flows": [ "ClientHello", null, null, "ServerHello + cert", null, null ]
      },
      {
        "title": "Por fin: pedir la página (HTTP)",
        "text": [
          "Solo ahora el navegador envía el <b>request HTTP</b>: <code>GET /</code>. La tienda arma la página y la devuelve en una serie de paquetes.",
          "Tiempo del servidor más transferencia: unos 120 ms."
        ],
        "subs": { "ana": "página cargada" },
        "metrics": [
          { "label": "HTTP", "value": "120 ms" },
          { "label": "Total", "value": "220 ms" }
        ],
        "flows": [ "GET /", null, null, "200 OK + HTML", null, null ]
      },
      {
        "title": "Cuatro rondas, una cadena",
        "text": [
          "DNS 20 ms, TCP 40 ms, TLS 40 ms, HTTP 120 ms. Casi la mitad de la espera, 100 de 220 ms, son <b>viajes de ida y vuelta</b> antes de que la página siquiera empiece.",
          "Este curso abre cada pieza: los enlaces, los routers, las direcciones y los protocolos de encima."
        ],
        "takeaway": "Abrir una URL = lookup DNS → handshake TCP → handshake TLS → request HTTP, todo como paquetes por los mismos saltos.",
        "metrics": [
          { "label": "Setup (DNS+TCP+TLS)", "value": "100 ms" },
          { "label": "Total", "value": "220 ms" }
        ],
        "flows": [ "paquetes", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "El viaje de ida y vuelta de Ana a una tienda lejana es de 150 ms en vez de 40 ms. ¿Qué parte de la carga de la página crece más?",
        "options": [
          "Solo el lookup DNS",
          "Todo lo que necesita un viaje de ida y vuelta: TCP, TLS y HTTP",
          "Nada: los viajes de ida y vuelta no dependen de la distancia",
          "Solo el tiempo que el servidor tarda en armar la página"
        ],
        "why": "Cada handshake y el propio request cuestan al menos un viaje de ida y vuelta, así que un RTT más largo se paga otra vez en cada ronda."
      },
      {
        "q": "¿Por qué la laptop habla con un resolver DNS antes de contactar a shop.example?",
        "options": [
          "Para revisar el certificado de la tienda",
          "Para encontrar la dirección IP de la tienda, porque los paquetes se dirigen por número",
          "Para abrir la conexión TCP más rápido"
        ],
        "why": "Los routers reenvían paquetes por dirección IP. DNS convierte primero el nombre en esa dirección."
      }
    ]
  },
  "layers-encapsulation": {
    "title": "Capas: cada capa añade su propio header",
    "summary": "El request HTTP de Ana recibe un header TCP, un header IP y un frame alrededor; cada router cambia solo el frame exterior.",
    "nodes": {
      "app": { "label": "Aplicación", "sub": "navegador · HTTP" },
      "tcp": { "label": "Transporte", "sub": "TCP · ports" },
      "ip": { "label": "Red", "sub": "IP · direcciones" },
      "link": { "label": "Enlace", "sub": "Wi-Fi / Ethernet" },
      "hana": { "label": "Ana", "sub": "laptop" },
      "r1": { "label": "Router A", "sub": "Wi-Fi → fibra" },
      "r2": { "label": "Router B", "sub": "siguiente salto" },
      "shop": { "label": "shop.example", "sub": "203.0.113.10" },
      "eth": { "label": "Hdr frame", "sub": "14 B", "tag": "enlace" },
      "iph": { "label": "Hdr IP", "sub": "20 B", "tag": "red" },
      "tcph": { "label": "Hdr TCP", "sub": "20 B", "tag": "transporte" },
      "data": { "label": "GET /", "sub": "HTTP · 400 B", "tag": "datos" },
      "fcs": { "label": "FCS", "sub": "4 B", "tag": "enlace" }
    },
    "edges": {
      "app-data": "escribe",
      "tcp-h": "+20 B",
      "ip-h": "+20 B",
      "link-h": "+18 B",
      "a-r1": "Wi-Fi",
      "r1-r2": "fibra",
      "r2-s": "Ethernet"
    },
    "steps": [
      {
        "title": "El navegador escribe un request",
        "text": [
          "El navegador de Ana quiere la página de inicio de la tienda. Escribe un request HTTP de 400 bytes: <code>GET /</code> más algunos headers.",
          "Al navegador solo le importa este texto. Hacerlo llegar es trabajo de las <b>capas</b> de debajo."
        ],
        "metrics": [ { "label": "Tamaño", "value": "400 B" } ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TCP añade ports",
        "text": [
          "La capa de transporte pone delante un <b>header TCP</b> de 20 bytes: port de origen 51000, port de destino 443, más números de secuencia para poder reenviar datos perdidos.",
          "No lee el texto HTTP. Solo lo envuelve."
        ],
        "metrics": [ { "label": "Tamaño", "value": "420 B" } ],
        "flows": [ "datos", "+20 B" ],
        "callout": "port 51000 → 443"
      },
      {
        "title": "IP añade direcciones",
        "text": [
          "La capa de red añade un <b>header IP</b> de 20 bytes: quién lo envió, adónde va (203.0.113.10) y un contador de saltos (TTL).",
          "Header + contenido ya es un paquete IP. Los routers leen este header para elegir el siguiente salto."
        ],
        "metrics": [ { "label": "Tamaño", "value": "440 B" } ],
        "flows": [ "segmento", "+20 B" ],
        "callout": "a 203.0.113.10 · TTL 64"
      },
      {
        "title": "El enlace lo envuelve en un frame",
        "text": [
          "Por último, la capa de enlace mete el paquete en un <b>frame</b>: delante un header con la dirección de hardware del siguiente dispositivo, al final un checksum de 4 bytes (FCS).",
          "Aquí con los tamaños de Ethernet: 14 + 4 bytes. Esto es lo que de verdad viaja por el aire o el cable."
        ],
        "takeaway": "Cada capa envuelve lo que recibe de arriba y nunca mira dentro.",
        "metrics": [
          { "label": "En el cable", "value": "458 B" },
          { "label": "Headers", "value": "58 B" }
        ],
        "flows": [ "paquete", "+18 B" ]
      },
      {
        "title": "Cada router cambia solo el frame",
        "text": [
          "Un frame solo vive durante un enlace. El router A quita el frame Wi-Fi, lee el header IP y mete el mismo paquete en un frame nuevo para la fibra.",
          "Los headers IP y TCP viajan todo el camino; solo el TTL baja en uno en cada router. Esto es la <b>encapsulación</b>."
        ],
        "subs": {
          "eth": "nuevo en cada enlace",
          "iph": "TTL 64 → 63"
        },
        "metrics": [
          { "label": "Frame", "value": "reemplazado" },
          { "label": "Paquete IP", "value": "se mantiene" }
        ],
        "flows": [ "frame Wi-Fi", "frame nuevo" ]
      },
      {
        "title": "El límite de 1,500 bytes",
        "text": [
          "Ethernet lleva como máximo 1,500 bytes de paquete por frame: la <b>MTU</b>. Los headers IP y TCP ocupan 40 de ellos.",
          "Así que un paquete de tamaño completo lleva como mucho 1,460 bytes de datos de la página. Una foto de 1 MB necesita unos 700 paquetes."
        ],
        "takeaway": "Datos dentro de TCP dentro de IP dentro de un frame; los routers reescriben el frame, el paquete viaja de extremo a extremo.",
        "subs": { "data": "hasta 1,460 B" },
        "metrics": [
          { "label": "MTU", "value": "1,500 B" },
          { "label": "Datos máx.", "value": "1,460 B" },
          { "label": "Costo headers", "value": "2.7%" }
        ],
        "flows": [ "paquete lleno", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Un paquete cruza 6 routers entre Ana y la tienda. ¿Cuántas veces se reescribe la dirección IP de destino?",
        "options": [
          "6 veces, una por router",
          "Nunca; en cada salto solo se reemplaza el frame (header de enlace)",
          "Dos veces: en el primer y en el último router",
          "Solo cuando el enlace cambia de Wi-Fi a fibra"
        ],
        "why": "Los routers quitan y rehacen el frame de la capa de enlace, pero el destino IP se mantiene igual de extremo a extremo (solo cambia el TTL). NAT es la excepción, se ve más adelante."
      },
      {
        "q": "Con una MTU de 1,500 bytes, ¿cuántos datos TCP caben en un paquete con headers IP y TCP de 20 bytes?",
        "options": [
          "1,500 bytes",
          "1,480 bytes",
          "1,460 bytes",
          "1,442 bytes"
        ],
        "why": "La MTU cuenta el paquete IP: 1,500 − 20 (IP) − 20 (TCP) = 1,460 bytes. El header Ethernet y el FCS quedan fuera de la MTU."
      }
    ]
  }
});
