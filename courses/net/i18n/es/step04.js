// Español: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector y count to infinity",
    "summary": "Cuatro routers en fila comparten \"llego a X en N saltos\" con sus vecinos; cuando falla el enlace de X, dos de ellos se rebotan noticias viejas hasta que la cuenta llega a 16.",
    "nodes": {
      "x": { "label": "Red X", "sub": "10.1.0.0/16" },
      "r1": { "label": "R1", "sub": "X: 1 salto (directo)" },
      "r2": { "label": "R2", "sub": "X: ?" },
      "r3": { "label": "R3", "sub": "X: ?" },
      "r4": { "label": "R4", "sub": "X: ?" },
      "rule": { "label": "Split horizon", "sub": "nunca anuncies a un vecino una ruta que aprendiste de él" }
    },
    "edges": {
      "x-1": "enlace"
    },
    "steps": [
      {
        "title": "Cada router solo conoce a sus vecinos",
        "text": [
          "Cuatro routers están en fila. R1 está conectado a la Red X; los demás nunca han oído de ella.",
          "En el routing <b>distance vector</b> (RIP es el clásico), cada router dice a sus vecinos con regularidad: \"Llego a X en N saltos\"."
        ],
        "metrics": [ { "label": "Update cada", "value": "30 s (RIP)" } ]
      },
      {
        "title": "La noticia avanza un salto por ronda",
        "text": [
          "R1 dice a R2 \"X en 1\". R2 suma un salto por sí mismo: \"X en 2, vía R1\", y se lo dice a R3, que se lo dice a R4.",
          "Ningún router ve toda la red. Cada uno confía en la <b>distancia del vecino</b> y le suma 1."
        ],
        "subs": {
          "r2": "X: 2 vía R1",
          "r3": "X: 3 vía R2",
          "r4": "X: 4 vía R3"
        },
        "flows": [ "X en 1", "X en 2", "X en 3" ]
      },
      {
        "title": "Falla el enlace a X",
        "text": [
          "Se corta el cable entre R1 y X. R1 marca X como inalcanzable.",
          "Pero antes de que R1 pueda decirlo, llega el update regular de R2: \"X en 2\". R1 no sabe que esa ruta pasa por el propio R1, así que se lo cree: X en 3, vía R2. Nace un <b>bucle de routing</b>."
        ],
        "subs": { "r1": "X: 3 vía R2 (mal)" },
        "flows": [ "X en 2" ],
        "callout": "X ya no está… ¡ah, R2 lo tiene en 2!"
      },
      {
        "title": "La mala noticia sube: 3, 4, 5…",
        "text": [
          "R1 dice a R2 \"X en 3\". La ruta de R2 era vía R1, así que actualiza: X en 4. R1 oye 4 y pasa a 5, y así sigue.",
          "Mientras tanto, los paquetes para X rebotan entre R1 y R2. Esto es el <b>count to infinity</b>."
        ],
        "subs": {
          "r1": "X: 5 vía R2",
          "r2": "X: 6 vía R1",
          "r3": "X: 7 vía R2",
          "r4": "X: 8 vía R3"
        },
        "metrics": [ { "label": "Saltos", "value": "3 → 4 → 5 …" } ],
        "flows": [ "X en 3", "X en 4", "X en 5" ]
      },
      {
        "title": "16 significa \"inalcanzable\"",
        "text": [
          "RIP frena la subida con un tope: 16 saltos cuenta como <b>infinito</b>. Cuando la cuenta llega a 16, todos descartan por fin la ruta.",
          "Con updates cada 30 segundos, llegar ahí puede tardar minutos. Por eso RIP solo sirve para redes de menos de 16 saltos de ancho."
        ],
        "subs": {
          "r1": "X: 16 = inalcanzable",
          "r2": "X: 16 = inalcanzable",
          "r3": "X: 16 = inalcanzable",
          "r4": "X: 16 = inalcanzable"
        },
        "metrics": [
          { "label": "Infinito (RIP)", "value": "16" },
          { "label": "Tiempo en acordar", "value": "minutos" }
        ],
        "flows": [ "X en 16", null, null ]
      },
      {
        "title": "Split horizon frena el ping-pong",
        "text": [
          "La solución para este caso: <b>split horizon</b>. R2 aprendió X de R1, así que nunca le anuncia X de vuelta a R1 (o, con poison reverse, le envía \"X en 16\").",
          "Cuando falla el enlace, R1 no oye nada de vuelta, mantiene X inalcanzable y la mala noticia sale en una sola pasada."
        ],
        "takeaway": "Distance vector es simple pero lento con las malas noticias; split horizon y un máximo de 16 acortan los bucles.",
        "subs": {
          "r1": "X: inalcanzable",
          "r2": "X: inalcanzable",
          "r3": "X: inalcanzable",
          "r4": "X: inalcanzable"
        },
        "flows": [ "X inalcanzable", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "En routing distance vector, ¿qué envía un router a sus vecinos?",
        "options": [
          "Un mapa de todos los enlaces de la red",
          "Su lista de destinos y cuántos saltos necesita para llegar a cada uno",
          "Solo las rutas que cambiaron, inundadas a todos los routers",
          "Los paquetes que no pudo entregar"
        ],
        "why": "Cada router comparte su propia distancia a cada destino (su \"vector\") solo con sus vecinos directos."
      },
      {
        "q": "R2 aprendió su ruta a X de R1. Con split horizon, ¿qué le dice R2 a R1 sobre X?",
        "options": [
          "Su distancia completa a X",
          "Nada (o \"X en 16\" con poison reverse)",
          "La distancia del propio R1 más uno",
          "Que X se movió"
        ],
        "why": "Anunciar una ruta de vuelta al router del que la aprendiste es lo que permite a los dos rebotarse noticias viejas; split horizon lo suprime."
      }
    ]
  },
  "link-state": {
    "title": "Link state: todos reciben el mapa",
    "summary": "Cinco routers inundan los costos de sus propios enlaces hasta que todos tienen el mismo mapa, y luego cada uno corre Dijkstra; cuando falla un enlace, reinundan y recalculan en un momento.",
    "nodes": {
      "a": { "label": "Router A", "sub": "conoce: B 2, C 5" },
      "b": { "label": "Router B", "sub": "conoce: A, C, D" },
      "c": { "label": "Router C", "sub": "conoce: A, B, E" },
      "d": { "label": "Router D", "sub": "conoce: B, E" },
      "e": { "label": "Router E", "sub": "conoce: C, D" }
    },
    "edges": {
      "ab": "2",
      "ac": "5",
      "bc": "1",
      "bd": "3",
      "de": "2",
      "ce": "6"
    },
    "steps": [
      {
        "title": "Cada router conoce sus propios enlaces",
        "text": [
          "Cinco routers en la red de una empresa. Cada enlace tiene un <b>costo</b>, que fija el admin: menor significa más rápido o más barato.",
          "Al principio, cada router solo conoce sus propios enlaces. El router A sabe: B con costo 2, C con costo 5."
        ],
        "metrics": [
          { "label": "Routers", "value": "5" },
          { "label": "Enlaces", "value": "6" }
        ]
      },
      {
        "title": "Inunda tus enlaces a todos",
        "text": [
          "Cada router empaqueta sus enlaces en un <b>link-state advertisement</b> (LSA) y lo envía a sus vecinos, que lo pasan sin cambios a los suyos.",
          "El LSA de A, \"A–B 2, A–C 5\", llega a todos los routers en milisegundos."
        ],
        "flows": [ "LSA de A", null, null, null ]
      },
      {
        "title": "Todos tienen el mismo mapa",
        "text": [
          "Cuando el LSA de cada router se ha extendido, los cinco tienen la misma <b>base de datos link-state</b>: 5 routers, 6 enlaces, cada costo.",
          "A diferencia de distance vector, nadie depende de la opinión de un vecino; cada uno ve el cuadro completo."
        ],
        "takeaway": "Link state: comparte hechos sobre tus enlaces y deja que todos calculen.",
        "subs": {
          "a": "mapa: 5 routers, 6 enlaces",
          "b": "mapa: 5 routers, 6 enlaces",
          "c": "mapa: 5 routers, 6 enlaces",
          "d": "mapa: 5 routers, 6 enlaces",
          "e": "mapa: 5 routers, 6 enlaces"
        }
      },
      {
        "title": "Cada uno corre Dijkstra sobre el mapa",
        "text": [
          "El router A corre el <b>algoritmo de Dijkstra</b>: hace crecer los caminos más baratos desde sí mismo. Para llegar a E: A–B–D–E cuesta 2 + 3 + 2 = 7, más barato que A–B–C–E (9) o A–C–E (11).",
          "A envía los paquetes para E a B. Cada router calcula su propio árbol de la misma forma."
        ],
        "subs": { "a": "a E: vía B · costo 7" },
        "metrics": [ { "label": "A → E", "value": "costo 7" } ],
        "flows": [ "a E", null, null ]
      },
      {
        "title": "Falla un enlace: inunda de nuevo",
        "text": [
          "El enlace B–D se cae. B y D lo notan en menos de un segundo e inundan LSAs nuevos sin ese enlace.",
          "Cada router actualiza su mapa y vuelve a correr Dijkstra. No hay un ida y vuelta lento: llegan los hechos y se rehacen las cuentas. Esta recuperación rápida se llama <b>convergencia</b>."
        ],
        "subs": {
          "a": "mapa: 5 routers, 5 enlaces",
          "b": "mapa: 5 routers, 5 enlaces",
          "c": "mapa: 5 routers, 5 enlaces",
          "d": "mapa: 5 routers, 5 enlaces",
          "e": "mapa: 5 routers, 5 enlaces"
        },
        "flows": [ "B–D caído", null, "B–D caído", null ]
      },
      {
        "title": "Un nuevo mejor camino, en un momento",
        "text": [
          "El nuevo camino más corto de A a E es A–B–C–E: 2 + 1 + 6 = 9. El tráfico se mueve en cuanto llegan los LSAs nuevos.",
          "Así funciona <b>OSPF</b> dentro de la mayoría de las redes de empresas e ISPs."
        ],
        "takeaway": "Inunda hechos de enlaces, calcula caminos más cortos localmente, reinunda ante cambios: rápido y sin bucles una vez que los mapas coinciden.",
        "subs": { "a": "a E: vía B · costo 9" },
        "metrics": [
          { "label": "A → E", "value": "costo 9" },
          { "label": "Recuperación", "value": "< 1 s típico" }
        ],
        "flows": [ "a E", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "¿Qué envía un router link-state en sus anuncios?",
        "options": [
          "Su distancia a cada destino",
          "El costo de cada uno de sus propios enlaces, inundado a todos los routers",
          "Su tabla de routing completa, solo a los vecinos",
          "Solo el camino más corto que calculó"
        ],
        "why": "Cada router describe solo sus propios enlaces; la inundación los lleva a todos, y cada uno arma el mapa completo y corre Dijkstra por su cuenta."
      },
      {
        "q": "Enlaces: A–B 1, B–E 8, A–C 4, C–E 3. ¿Cuál es el camino más barato de A a E?",
        "options": [
          "A–B–E, costo 9",
          "A–C–E, costo 7",
          "A–B–C–E",
          "Cuestan lo mismo"
        ],
        "why": "A–C–E = 4 + 3 = 7 le gana a A–B–E = 1 + 8 = 9. Dijkstra compara el costo total del camino, no el primer salto."
      }
    ]
  },
  "bgp": {
    "title": "BGP: cómo se alcanzan las redes entre sí",
    "summary": "Un banco anuncia su /24 con BGP, el ISP de Ana elige un camino por una red de tránsito, Mallory se lleva el tráfico con un /25 más específico, y RPKI hace que el ISP lo rechace.",
    "nodes": {
      "isp": { "label": "ISP de Ana", "sub": "AS64500" },
      "tr": { "label": "Tránsito", "sub": "AS64503" },
      "cl": { "label": "Cloud", "sub": "AS64501" },
      "bank": { "label": "Banco", "sub": "AS64502 · 198.51.100.0/24" },
      "mal": { "label": "Mallory", "sub": "AS64511", "tag": "atacante" },
      "roa": { "label": "Registro RPKI (ROA)", "sub": "198.51.100.0/24 · máx /24 · AS64502" }
    },
    "edges": {
      "b-t": "anuncia",
      "m-c": "anuncia"
    },
    "steps": [
      {
        "title": "Internet es una red de redes",
        "text": [
          "Cada ISP, cloud y gran empresa opera su propia red, un <b>sistema autónomo</b> (AS) con un número como AS64500. Dentro, enrutan como quieren.",
          "Entre ellos hablan un solo protocolo: BGP. Aquí: el ISP de Ana, un proveedor de tránsito, un cloud y un banco."
        ],
        "metrics": [ { "label": "ASes en internet", "value": "~75,000" } ]
      },
      {
        "title": "El banco anuncia su bloque",
        "text": [
          "El banco le dice a su vecino: \"198.51.100.0/24 se alcanza a través de mí\", con <b>AS path</b> <code>64502</code>.",
          "Tránsito pone su propio número delante y lo pasa: <code>64503 64502</code>. Cloud añade el suyo y también se lo dice al ISP."
        ],
        "subs": { "isp": "AS64500 · 2 caminos al banco" },
        "flows": [ "path 64502", "64503 64502", null, "64501 64503 64502" ]
      },
      {
        "title": "El ISP elige un camino",
        "text": [
          "El ISP tiene dos rutas para el mismo bloque. BGP aplica primero la <b>política</b> (por ejemplo, preferir caminos que dan o cuestan menos dinero) y luego el AS path más corto.",
          "Aquí la política es neutral, así que gana el camino de 2 AS vía Tránsito. El tráfico de Ana al banco va por ahí."
        ],
        "takeaway": "BGP elige caminos primero por política y luego por longitud del AS path, no por velocidad.",
        "subs": { "isp": "AS64500 · vía 64503 64502" },
        "flows": [ "Ana → banco", null ]
      },
      {
        "title": "Mallory anuncia un bloque más específico",
        "text": [
          "La red de Mallory, AS64511, anuncia <code>198.51.100.0/25</code> con origen AS64511: la mitad del /24 del banco. Muchas redes descartan rutas más largas que /24, pero el cloud no filtra a su cliente.",
          "Esto es un <b>hijack</b>. Un anuncio equivocado de una red confundida (un route leak) hace el mismo daño."
        ],
        "subs": { "isp": "AS64500 · tiene /24 y /25" },
        "flows": [ "/25 path 64511", null ]
      },
      {
        "title": "Gana la ruta más específica",
        "text": [
          "Ana visita el banco en <code>198.51.100.10</code>. Los routers de su ISP usan <b>longest-prefix match</b>: el /25 le gana al /24, sea cual sea el AS path.",
          "Sus paquetes van a Mallory, que puede descartarlos, leerlos o falsificar el sitio."
        ],
        "metrics": [ { "label": "Tráfico al banco", "value": "secuestrado" } ],
        "flows": [ "¿Ana → banco?", null ]
      },
      {
        "title": "RPKI: prueba firmada de quién puede anunciar",
        "text": [
          "La solución: el banco publica un <b>ROA</b> firmado en RPKI: \"198.51.100.0/24, longitud máx. /24, origen AS64502\".",
          "El ISP revisa cada ruta contra él. El /25 de Mallory tiene el origen equivocado y es demasiado largo: inválido, rechazado. El tráfico de Ana vuelve vía Tránsito."
        ],
        "takeaway": "BGP se cree los anuncios; RPKI permite a las redes comprobar quién puede originar un prefijo.",
        "subs": { "isp": "AS64500 · /25 rechazado (RPKI)" },
        "metrics": [ { "label": "/25 de Mallory", "value": "rechazado" } ],
        "flows": [ "/25 inválido", "Ana → banco", null ]
      }
    ],
    "quiz": [
      {
        "q": "Un ISP recibe dos rutas para el mismo prefijo: AS path \"64510 64502\" y \"64509 64507 64502\". Sin política especial, ¿cuál elige BGP?",
        "options": [
          "La que tiene más AS, por redundancia",
          "El AS path más corto: 64510 64502",
          "La de menor latencia, medida por BGP",
          "Ambas, repartiendo el tráfico 50/50"
        ],
        "why": "Tras la política (local preference), BGP prefiere el AS path más corto. No mide la latencia."
      },
      {
        "q": "¿Por qué el /25 de un atacante se lleva el tráfico de un /24 legítimo, incluso con un AS path más largo?",
        "options": [
          "Los routers reenvían por longest-prefix match, así que gana el /25, más específico",
          "BGP siempre confía en el anuncio más nuevo",
          "El /24 caduca cuando aparece el /25",
          "Se prefieren los AS paths más largos"
        ],
        "why": "La selección de camino compara rutas del mismo prefijo. Un /25 es un prefijo distinto y más específico, y el forwarding siempre toma la coincidencia más larga."
      }
    ]
  }
});
