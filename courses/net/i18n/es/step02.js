// Español: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Un switch aprende dónde están los dispositivos",
    "summary": "Un switch de 4 ports empieza con la tabla vacía, aprende la MAC y el port de cada emisor, inunda solo cuando no sabe, y pronto envía cada frame a un solo port.",
    "nodes": {
      "sw": { "label": "Switch", "sub": "4 ports" },
      "tbl": { "label": "Tabla MAC", "sub": "(vacía)" },
      "ana": { "label": "Ana", "sub": "a4:5e… · port 1" },
      "ben": { "label": "Ben", "sub": "f0:18… · port 2" },
      "prn": { "label": "Impresora", "sub": "00:1b… · port 3" },
      "nas": { "label": "Servidor", "sub": "3c:7d… · port 4" }
    },
    "edges": {
      "a-s": "port 1",
      "s-b": "port 2",
      "s-p": "port 3",
      "s-n": "port 4"
    },
    "steps": [
      {
        "title": "Un switch nuevo no sabe nada",
        "text": [
          "Una oficina conecta cuatro dispositivos a un <b>switch</b> de 4 ports. A diferencia de un enlace compartido, el switch puede sacar un frame por un solo port.",
          "Para eso necesita saber qué MAC está detrás de cada port. Su tabla empieza vacía."
        ],
        "metrics": [ { "label": "Entradas", "value": "0" } ]
      },
      {
        "title": "Aprende del emisor",
        "text": [
          "Ana envía un frame a Ben. Entra por el port 1, desde la MAC <code>a4:5e…</code>.",
          "El switch lo anota: <b>MAC de origen → port</b>. Ahora sabe dónde está Ana, solo con verla enviar."
        ],
        "subs": { "tbl": "a4:5e… → port 1" },
        "metrics": [ { "label": "Entradas", "value": "1" } ],
        "flows": [ "a f0:18…", "aprende" ]
      },
      {
        "title": "Destino desconocido: inunda",
        "text": [
          "¿Dónde está <code>f0:18…</code>, la de Ben? Aún no está en la tabla. Así que el switch <b>inunda</b>: copia el frame por todos los ports menos por el que entró.",
          "Ben se lo queda; la impresora y el servidor de archivos lo descartan."
        ],
        "metrics": [ { "label": "Copias enviadas", "value": "3" } ],
        "flows": [ "copia", "copia", "copia" ]
      },
      {
        "title": "La respuesta le enseña el otro lado",
        "text": [
          "Ben responde. Su frame entra por el port 2, así que el switch aprende <code>f0:18…</code> → port 2.",
          "El destino, Ana, ya está en la tabla, así que este frame sale solo por el port 1: <b>forwarding</b>."
        ],
        "subs": { "tbl": "a4:5e… → port 1 · f0:18… → port 2" },
        "metrics": [
          { "label": "Entradas", "value": "2" },
          { "label": "Copias enviadas", "value": "1" }
        ],
        "flows": [ "a a4:5e…", "aprende", "solo port 1" ]
      },
      {
        "title": "Ahora los frames van a un port",
        "text": [
          "De aquí en adelante, Ana → Ben entra por el port 1 y sale por el port 2, por ningún otro. La impresora y el servidor de archivos ni lo ven.",
          "Cada port recibe <b>solo su propio tráfico</b>, así que dos parejas pueden hablar a toda velocidad al mismo tiempo."
        ],
        "takeaway": "Aprende el origen, busca el destino, reenvía a un port; inunda solo cuando no sabes.",
        "metrics": [ { "label": "Copias enviadas", "value": "1 (antes 3)" } ],
        "flows": [ "a Ben", "solo port 2" ]
      },
      {
        "title": "Las entradas caducan",
        "text": [
          "Los dispositivos se mueven y se desconectan, así que cada entrada tiene un timer, normalmente de 300 segundos. Una MAC que calla ese tiempo <b>caduca</b>.",
          "Después, el siguiente frame para ella se inunda otra vez y el switch vuelve a aprender, unos pocos frames después."
        ],
        "takeaway": "La tabla de un switch es una cache que llena escuchando.",
        "subs": { "tbl": "cada entrada: timer de 300 s" },
        "metrics": [ { "label": "Caducidad", "value": "300 s" } ],
        "flows": [ "caduca" ]
      }
    ],
    "quiz": [
      {
        "q": "Un switch nunca ha visto enviar nada a la MAC 3c:7d…. Llega un frame para 3c:7d… por el port 1. ¿Qué hace el switch?",
        "options": [
          "Lo descarta",
          "Lo envía por todos los ports excepto el 1",
          "Lo devuelve por el port 1",
          "Pregunta al router dónde está 3c:7d…"
        ],
        "why": "Un destino desconocido se inunda por todos los demás ports. El switch aprenderá el port de 3c:7d… la primera vez que ese dispositivo envíe."
      },
      {
        "q": "¿Cómo aprende un switch en qué port está Ana?",
        "options": [
          "Por la MAC de destino de los frames enviados a Ana",
          "Por la MAC de origen de los frames que envía Ana",
          "Por la dirección IP de Ana",
          "Un admin la escribe a mano"
        ],
        "why": "Cada frame lleva la MAC de su emisor, y el switch sabe por qué port entró: ese par va a la tabla."
      }
    ]
  },
  "vlans": {
    "title": "VLANs: un switch, redes separadas",
    "summary": "Una oficina pequeña divide un switch en una VLAN de empleados y una de invitados, así los broadcasts de invitados quedan fuera y Mallory solo puede llegar al servidor de archivos a través de un router.",
    "nodes": {
      "sw": { "label": "Switch oficina", "sub": "ports 1–5" },
      "ana": { "label": "Ana", "sub": "personal · port 1" },
      "files": { "label": "Servidor", "sub": "personal · port 2" },
      "phone": { "label": "Móvil invitado", "sub": "invitado · port 3" },
      "mal": { "label": "Mallory", "sub": "invitada · port 4", "tag": "atacante" },
      "rtr": { "label": "Router", "sub": "reglas entre VLANs" }
    },
    "edges": {
      "s-r": "trunk · port 5"
    },
    "groups": {
      "g10": "VLAN 10 · personal",
      "g20": "VLAN 20 · invitados"
    },
    "steps": [
      {
        "title": "Empleados e invitados en un switch",
        "text": [
          "Una oficina pequeña tiene un switch. Las laptops del personal y el servidor de archivos están en él, y también el Wi-Fi de invitados.",
          "Siendo una sola red, cada broadcast de un invitado llega a las máquinas del personal, y Mallory, una invitada, puede enviar frames directo al servidor de archivos. Un switch significa un <b>dominio de broadcast</b>."
        ],
        "metrics": [ { "label": "Redes", "value": "1" } ],
        "flows": [ "al servidor", null ]
      },
      {
        "title": "Pon cada port en una VLAN",
        "text": [
          "El admin asigna ports a una <b>VLAN</b> (LAN virtual): los ports 1–2 a la VLAN 10 para el personal, los ports 3–4 a la VLAN 20 para invitados.",
          "El switch ahora se comporta como dos switches separados. Un frame de un port de la VLAN 20 solo sale por ports de la VLAN 20."
        ],
        "subs": { "sw": "VLAN 10: 1–2 · VLAN 20: 3–4" },
        "metrics": [ { "label": "Redes", "value": "2" } ],
        "flows": [ "al servidor" ],
        "callout": "el port 2 es VLAN 10: no es para ti"
      },
      {
        "title": "Los broadcasts se quedan dentro",
        "text": [
          "El móvil del invitado envía un broadcast. El switch lo inunda solo al otro port de la VLAN 20, el de Mallory.",
          "Ana y el servidor de archivos nunca lo ven. Cada VLAN es su propio <b>dominio de broadcast</b>."
        ],
        "takeaway": "Una VLAN divide un switch físico en redes separadas.",
        "flows": [ "broadcast", null ]
      },
      {
        "title": "Un trunk lleva frames etiquetados",
        "text": [
          "Para salir de su VLAN, un frame debe pasar por un router. Un solo cable al router lleva ambas VLANs: un <b>trunk</b>.",
          "En un trunk cada frame recibe una etiqueta 802.1Q de 4 bytes con su número de VLAN (12 bits, así que hasta 4,094 VLANs)."
        ],
        "metrics": [
          { "label": "Tamaño tag", "value": "4 B" },
          { "label": "IDs de VLAN", "value": "1–4094" }
        ],
        "flows": [ "frame", "tag 10" ],
        "callout": "tag 802.1Q: VLAN 10"
      },
      {
        "title": "El router decide quién puede cruzar",
        "text": [
          "Mallory lo intenta de nuevo. Su frame llega al router con tag 20. El router tiene una regla: los invitados pueden ir a internet, no a la VLAN 10.",
          "Descarta su paquete. Cruzar VLANs ahora es una <b>decisión de routing</b> con reglas, no un accidente."
        ],
        "takeaway": "Misma VLAN: entrega el switch. Otra VLAN: solo a través de un router, bajo sus reglas.",
        "subs": { "rtr": "invitados → personal: denegado" },
        "metrics": [ { "label": "Mallory → archivos", "value": "bloqueado" } ],
        "flows": [ "al servidor", "tag 20" ]
      }
    ],
    "quiz": [
      {
        "q": "En un switch sin trunk, los ports 1–2 son VLAN 10 y los ports 3–4 son VLAN 20. Un dispositivo en el port 3 envía un broadcast. ¿Qué ports lo reciben?",
        "options": [
          "1, 2 y 4",
          "Solo el 4",
          "Ninguno",
          "Todos, porque los broadcasts van a todas partes"
        ],
        "why": "Un broadcast se inunda solo dentro de su propia VLAN. (Si un trunk también llevara la VLAN 20, el router recibiría además una copia etiquetada.)"
      },
      {
        "q": "¿Por qué un enlace trunk añade una etiqueta 802.1Q a cada frame?",
        "options": [
          "Para cifrar el frame",
          "Para que el otro extremo sepa a qué VLAN pertenece el frame",
          "Para que el frame quepa en la MTU",
          "Para reemplazar las direcciones MAC"
        ],
        "why": "Un cable lleva varias VLANs; el VLAN ID de 12 bits en la etiqueta dice al receptor en qué red está cada frame."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: por qué un bucle derrite una red",
    "summary": "Tres switches cableados en triángulo atrapan un broadcast en un bucle sin fin; spanning tree bloquea un port para romper el bucle y lo vuelve a abrir cuando falla un enlace.",
    "nodes": {
      "s1": { "label": "Switch 1", "sub": "ID 4096" },
      "s2": { "label": "Switch 2", "sub": "ID 8192" },
      "s3": { "label": "Switch 3", "sub": "ID 32768" },
      "ana": { "label": "Ana", "sub": "en el switch 2" },
      "ben": { "label": "Ben", "sub": "en el switch 3" }
    },
    "edges": {
      "2-1": "cable A",
      "1-3": "cable B",
      "3-2": "cable de respaldo"
    },
    "steps": [
      {
        "title": "Un cable de respaldo forma un triángulo",
        "text": [
          "Una oficina enlaza tres switches. Para sobrevivir a un fallo de cable, alguien añade un tercer cable entre los switches 2 y 3.",
          "Ahora hay dos caminos entre cualquier par de switches: un <b>bucle</b>."
        ],
        "metrics": [ { "label": "Caminos entre switches", "value": "2" } ]
      },
      {
        "title": "Un broadcast da vueltas y vueltas",
        "text": [
          "Ana envía un broadcast. El switch 2 lo inunda a los switches 1 y 3. Cada uno lo inunda al otro, que lo devuelve al switch 2.",
          "Los frames Ethernet no tienen contador de saltos, así que nada los mata nunca: un <b>bucle de broadcast</b>."
        ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Tormenta de broadcast",
        "text": [
          "Cada vuelta crea más copias, y cada copia se inunda otra vez. En un segundo los enlaces están llenos: una <b>tormenta de broadcast</b>.",
          "Los switches ven llegar la MAC de Ana por ports distintos y reescriben sus tablas sin parar. El tráfico de Ben no logra pasar."
        ],
        "metrics": [
          { "label": "Uso del enlace", "value": "100%" },
          { "label": "Frames perdidos", "value": "casi todos" }
        ],
        "flows": [ "copias", null, null ]
      },
      {
        "title": "Spanning tree bloquea un port",
        "text": [
          "Con el <b>spanning tree protocol</b>, los switches intercambian mensajes pequeños (BPDUs) y eligen una raíz: el ID más bajo, el switch 1.",
          "Cada switch se queda con su mejor camino a la raíz. En el cable de respaldo, el port del switch 3 pierde y queda bloqueado: no pasan frames de datos. El bucle desaparece."
        ],
        "takeaway": "Spanning tree convierte un bucle en un árbol apagando solo los ports justos.",
        "subs": {
          "s1": "ID 4096 · raíz",
          "s3": "ID 32768 · 1 port bloqueado"
        },
        "labels": { "3-2": "bloqueado" },
        "callout": "gana el ID más bajo: soy la raíz"
      },
      {
        "title": "Cada broadcast cruza cada enlace una vez",
        "text": [
          "El broadcast de Ana ahora va switch 2 → switch 1 → switch 3 → Ben, y se detiene. No vuelve nada.",
          "El cable de respaldo queda inactivo, un camino en <b>standby</b>."
        ],
        "metrics": [ { "label": "Copias por broadcast", "value": "1 por enlace" } ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Falla un cable: se abre el respaldo",
        "text": [
          "Se corta el cable A. Los switches notan que faltan BPDUs, recalculan el árbol y el switch 3 <b>desbloquea</b> su port.",
          "Rapid spanning tree lo hace en un segundo aprox.; el protocolo original tardaba 30–50 segundos."
        ],
        "takeaway": "Los cables redundantes solo son seguros con spanning tree: un camino en uso, los demás en standby.",
        "subs": { "s3": "ID 32768 · todo reenvía" },
        "labels": { "3-2": "ahora reenvía" },
        "metrics": [
          { "label": "Recuperación (RSTP)", "value": "~1 s" },
          { "label": "STP clásico", "value": "30–50 s" }
        ],
        "flows": [ "broadcast", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "¿Por qué un broadcast puede girar para siempre en un bucle de switches, mientras que un paquete IP en un bucle de routing acaba muriendo?",
        "options": [
          "Los switches son más rápidos que los routers",
          "Los frames Ethernet no tienen TTL ni contador de saltos; los paquetes IP sí",
          "Los broadcasts son más grandes",
          "Los routers descartan todos los broadcasts"
        ],
        "why": "Cada router baja el TTL de un paquete IP y lo descarta al llegar a 0. Un switch reenvía los frames sin cambios, así que un frame en bucle nunca caduca."
      },
      {
        "q": "Cuatro switches están cableados en anillo (cuatro cables). Con spanning tree activo, ¿cuántos cables llevan datos normalmente?",
        "options": [ "4", "3", "2", "1" ],
        "why": "Un árbol que une 4 switches tiene 3 enlaces. Spanning tree bloquea un port para cortar el cuarto cable, que espera como respaldo."
      }
    ]
  }
});
