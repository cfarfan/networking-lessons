// Español: lessons for roadmap step 13. Translated from lessons/step13.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "vpn-tunnel": {
    "title": "Túneles VPN: un paquete dentro de otro",
    "summary": "Ana entra a la wiki de la oficina desde un café: su laptop envuelve cada paquete, cifrado, dentro de un paquete UDP al servidor VPN de la oficina, que lo desenvuelve por dentro.",
    "nodes": {
      "ana": { "label": "Laptop de Ana", "sub": "IP del túnel 10.0.200.5" },
      "cafe": { "label": "Wi-Fi del café", "sub": "e internet" },
      "vpn": { "label": "Servidor VPN", "sub": "203.0.113.30" },
      "wiki": { "label": "Wiki oficina", "sub": "10.0.3.20" },
      "video": { "label": "video.example", "sub": "sitio público" }
    },
    "edges": {
      "a-c": "a 10.0.3.20",
      "v-w": "paquete interior"
    },
    "groups": {
      "office": "Red de oficina 10.0.0.0/16"
    },
    "steps": [
      {
        "title": "Una dirección privada desde un café público",
        "text": [
          "Ana trabaja desde un café y necesita la wiki de la oficina en 10.0.3.20. Es una <b>dirección privada</b>: solo significa algo dentro de la red de la oficina.",
          "Enviado tal cual, el paquete no llega a ningún lado: ningún router de internet lleva tráfico para direcciones 10.x."
        ],
        "flows": [ "→ 10.0.3.20" ],
        "callout": "café: sin ruta a 10.0.0.0/16, descartado"
      },
      {
        "title": "Envuélvelo: cifra y mételo en un paquete UDP",
        "text": [
          "La VPN de la laptop, aquí WireGuard, toma el paquete entero, lo cifra y lo pone como payload de un nuevo paquete UDP al servidor VPN, 203.0.113.30 port 51820.",
          "Eso es un <b>túnel</b>: un paquete dentro de otro. El envoltorio cuesta 60 bytes por paquete sobre IPv4."
        ],
        "labels": { "a-c": "UDP 51820" },
        "metrics": [ { "label": "Overhead", "value": "+60 bytes" } ],
        "flows": [ "envuelto", "envuelto" ],
        "callout": "exterior: → 203.0.113.30 UDP · interior: cifrado"
      },
      {
        "title": "Lo que puede ver el café",
        "text": [
          "La red del café solo ve el header exterior: UDP de Ana a un servidor. Ni la dirección de la wiki, ni las páginas, ni siquiera que es una wiki.",
          "Aún puede ver <b>metadatos</b>: cuándo envía Ana, cuánto y qué servidor VPN usa."
        ],
        "flows": [ "████", "████" ],
        "callout": "el café ve: UDP → 203.0.113.30 · 1,480 bytes · ████"
      },
      {
        "title": "Desenvuelve dentro, responde igual de vuelta",
        "text": [
          "El servidor VPN comprueba que el paquete vino de la clave de Ana, lo descifra y reenvía el paquete interior, 10.0.200.5 → 10.0.3.20, a la red de la oficina.",
          "Para la wiki, Ana parece una máquina más de la oficina. Su respuesta se <b>encapsula</b> otra vez al salir."
        ],
        "flows": [ "GET /wiki", "página", "envuelto", "envuelto" ]
      },
      {
        "title": "Todo da la vuelta por la oficina",
        "text": [
          "Con un full tunnel, incluso el video de Ana va café → oficina → sitio de video → oficina → café. Esa <b>vuelta</b> añade el viaje a la oficina en ambos sentidos.",
          "Un split tunnel envía solo 10.0.0.0/16 por la VPN y deja que el resto vaya directo. Es más rápido, pero la oficina ya no ve ni filtra ese tráfico."
        ],
        "takeaway": "Una VPN envuelve cada paquete, cifrado, dentro de otro paquete hacia un servidor; los de fuera solo ven el envoltorio.",
        "metrics": [
          { "label": "Directo", "value": "20 ms" },
          { "label": "Vía oficina", "value": "65 ms" }
        ],
        "flows": [ "video", "video", "video" ]
      }
    ],
    "quiz": [
      {
        "q": "Ben usa una VPN full tunnel desde un hotel. ¿Qué puede saber todavía la red del hotel?",
        "options": [
          "Los sitios web que visita",
          "La dirección del servidor VPN y cuántos datos envía",
          "Sus contraseñas",
          "Nada en absoluto"
        ],
        "why": "El header exterior debe ser legible para entregarse, así que la dirección del servidor VPN, los tiempos y los tamaños son visibles; los paquetes interiores van cifrados."
      },
      {
        "q": "¿Por qué es el servidor VPN, y no la laptop, quien pone el paquete de Ana en la red de la oficina?",
        "options": [
          "Porque está dentro de la red de la oficina, donde las direcciones 10.x son alcanzables",
          "Porque UDP solo puede viajar un salto",
          "Porque el café bloquea TCP",
          "Porque la wiki solo acepta paquetes cifrados"
        ],
        "why": "Las direcciones privadas 10.x solo se alcanzan desde dentro. El túnel lleva el paquete a una máquina que está dentro, que lo desenvuelve y reenvía."
      }
    ]
  },
  "tailnet": {
    "title": "Tailnets: VPNs en malla",
    "summary": "La laptop de Ana, su NAS de casa tras carrier-grade NAT y su móvil en 4G se unen a una red privada: un servidor de coordinación reparte claves, y los dispositivos se conectan directo, o por un relay cuando no queda otra.",
    "nodes": {
      "coord": { "label": "Servidor coordinación", "sub": "claves y direcciones" },
      "laptop": { "label": "Laptop de Ana", "sub": "100.64.0.1 · café" },
      "nas": { "label": "NAS de casa", "sub": "100.64.0.2 · CGNAT" },
      "phone": { "label": "Móvil de Ana", "sub": "100.64.0.3 · en 4G" },
      "relay": { "label": "Relay", "sub": "no puede leer paquetes" }
    },
    "edges": {
      "c-l": "claves",
      "c-n": "claves",
      "l-n": "UDP directo",
      "p-r": "cifrado",
      "r-n": "cifrado"
    },
    "steps": [
      {
        "title": "Un servidor reparte claves, no tráfico",
        "text": [
          "Ana instala el mismo cliente en tres dispositivos. Cada uno inicia sesión en un <b>servidor de coordinación</b>, que le da una dirección privada como 100.64.0.2 y las claves públicas de los demás.",
          "Eso es todo lo que hace. Nunca lleva los datos."
        ],
        "metrics": [ { "label": "Dispositivos", "value": "3" } ],
        "flows": [ "claves", "claves", "claves" ]
      },
      {
        "title": "Aprende tu dirección exterior",
        "text": [
          "El NAS está detrás de dos capas de NAT: su router y el <b>CGNAT</b> del proveedor. Nadie de fuera puede abrirle una conexión.",
          "Así que cada dispositivo pregunta a un servidor STUN \"¿con qué dirección me ves?\" y reporta ese endpoint al servidor de coordinación, que lo comparte con los demás."
        ],
        "labels": {
          "c-l": "endpoints",
          "c-n": "endpoints"
        },
        "flows": [ "mi endpoint", "NAS en 203.0.113.50:62001" ],
        "callout": "visto desde fuera como 203.0.113.50:62001"
      },
      {
        "title": "Hole punching: ambos llaman a la vez",
        "text": [
          "La laptop y el NAS se envían paquetes UDP al endpoint del otro en el mismo momento. Cada NAT ve un paquete saliente y por eso deja entrar la respuesta que coincide.",
          "Este <b>hole punching</b> abre un camino directo. No se abrió ningún port a mano."
        ],
        "metrics": [
          { "label": "Camino", "value": "directo" },
          { "label": "Ida y vuelta", "value": "12 ms" }
        ],
        "flows": [ "toc", "toc", "hola" ]
      },
      {
        "title": "Los nombres funcionan, y solo los extremos leen",
        "text": [
          "Ana abre <code>http://nas</code>. El cliente resuelve nombres dentro de la tailnet, así que \"nas\" significa 100.64.0.2 esté donde esté.",
          "Los paquetes van cifrados con WireGuard <b>de extremo a extremo</b>, de la laptop al NAS. El servidor de coordinación nunca los ve, y no podría leerlos aunque los viera."
        ],
        "labels": { "l-n": "WireGuard" },
        "flows": [ "GET /photos", "fotos" ],
        "callout": "ve claves y endpoints, nunca tus archivos"
      },
      {
        "title": "Si el punching falla, relay",
        "text": [
          "La red 4G del móvil da a cada destino nuevo un port exterior distinto, así que las llamadas nunca coinciden y no se puede abrir el agujero.",
          "El cliente recurre a un <b>relay</b>. Este reenvía los paquetes aún cifrados: más lento, pero siempre funciona."
        ],
        "takeaway": "Una tailnet: claves centralizadas, caminos directos cifrados a través de NAT, un relay solo cuando hace falta.",
        "metrics": [
          { "label": "Directo", "value": "12 ms" },
          { "label": "Vía relay", "value": "45 ms" }
        ],
        "flows": [ "sellado", "sellado" ]
      }
    ],
    "quiz": [
      {
        "q": "En una tailnet, Ben copia un archivo de 2 GB de su laptop a su NAS. ¿Por dónde pasan los datos del archivo?",
        "options": [
          "Por el servidor de coordinación",
          "Directo entre los dos dispositivos, o por un relay si falla el NAT traversal",
          "Por el CGNAT del proveedor, descifrados",
          "Por un servidor STUN"
        ],
        "why": "El servidor de coordinación solo intercambia claves y endpoints. Los datos van de par a par, cifrados, con un relay que no puede leerlos como respaldo."
      },
      {
        "q": "¿Por qué ambos pares envían paquetes a la vez durante el hole punching?",
        "options": [
          "Para duplicar el ancho de banda",
          "Porque cada NAT solo deja entrar respuestas a tráfico que salió primero",
          "Para confundir a los atacantes",
          "Porque UDP necesita un three-way handshake"
        ],
        "why": "Un NAT descarta los paquetes entrantes no pedidos. Enviar primero hacia fuera hace que el paquete del otro lado parezca una respuesta, así que entra."
      }
    ]
  },
  "forward-proxy": {
    "title": "Forward proxies",
    "summary": "Una oficina de 200 personas envía su tráfico web por un proxy que cachea, filtra, tunela HTTPS con CONNECT y solo puede leer HTTPS si cada laptop confía en la CA propia de la oficina.",
    "nodes": {
      "staff": { "label": "Personal", "sub": "200 personas" },
      "proxy": { "label": "Forward proxy", "sub": "actúa por el personal" },
      "news": { "label": "news.example", "sub": "HTTP plano" },
      "shop": { "label": "shop.example", "sub": "HTTPS" },
      "games": { "label": "games.example", "sub": "bloqueado por política" },
      "ca": { "label": "CA de oficina", "sub": "instalada en las laptops" },
      "git": { "label": "git.example", "sub": "SSH en el port 22" }
    },
    "edges": {
      "s-p": "tráfico web",
      "p-n": "GET",
      "p-s": "túnel TCP",
      "p-g": "bloqueado",
      "ca-p": "firma certs falsos",
      "p-t": "SOCKS5"
    },
    "steps": [
      {
        "title": "Una máquina descarga para todos",
        "text": [
          "Cada navegador de la oficina está configurado para enviar sus requests a un <b>forward proxy</b>. El proxy descarga la página y la devuelve.",
          "Actúa por los clientes: news.example ve la dirección del proxy, nunca a las 200 personas detrás."
        ],
        "metrics": [
          { "label": "Personal", "value": "200" },
          { "label": "IPs vistas por los sitios", "value": "1" }
        ],
        "flows": [ "GET news", "GET", "página", "página" ]
      },
      {
        "title": "Cache: descarga una vez, sirve 200 veces",
        "text": [
          "El lunes por la mañana las 200 laptops quieren la misma actualización de 80 MB. El proxy la descarga una vez y guarda una copia: una <b>cache</b>.",
          "Los otros 199 requests se sirven desde la oficina, rápido, sin tocar el enlace a internet."
        ],
        "subs": { "proxy": "cache: update.bin" },
        "metrics": [ { "label": "Tráfico a internet", "value": "80 MB, no 16 GB" } ],
        "flows": [ "80 MB, una vez", "de la cache" ]
      },
      {
        "title": "Filtro: algunos sitios están prohibidos",
        "text": [
          "La política de la oficina bloquea los sitios de juegos. Un request a games.example nunca sale del edificio; el proxy responde él mismo <b>403 Forbidden</b>.",
          "También puede registrar quién pidió qué, que es parte de por qué las empresas tienen uno."
        ],
        "subs": { "proxy": "filtro + cache" },
        "flows": [ "GET games", "403" ]
      },
      {
        "title": "HTTPS: CONNECT abre un túnel ciego",
        "text": [
          "Para https://shop.example el navegador envía <code>CONNECT shop.example:443</code>. El proxy abre una conexión TCP y desde ahí solo copia bytes en ambos sentidos.",
          "TLS corre dentro de ese <b>túnel</b>, de extremo a extremo. El proxy conoce el nombre del host, pero no las páginas, el carrito ni la contraseña."
        ],
        "flows": [ "CONNECT :443", "TCP abierto", "bytes TLS", "bytes TLS" ],
        "callout": "ve: shop.example:443 · no ve: /cart, contraseñas"
      },
      {
        "title": "Leer HTTPS requiere la CA propia de la oficina",
        "text": [
          "Para inspeccionar HTTPS, el proxy debe terminar él mismo el TLS y mostrar a la laptop un certificado para shop.example que se inventó.",
          "Eso solo funciona porque TI instaló una <b>CA de oficina</b> en cada laptop, así que el falso es de confianza. Las apps que fijan sus certificados lo rechazan."
        ],
        "subs": { "proxy": "lee HTTPS" },
        "labels": { "p-s": "segundo TLS" },
        "flows": [ "cert de shop", "TLS al proxy", "TLS nuevo" ],
        "callout": "emisor del certificado: CA de oficina"
      },
      {
        "title": "SOCKS: un proxy para cualquier TCP",
        "text": [
          "Los proxies HTTP entienden requests web. Un proxy <b>SOCKS5</b> trabaja un nivel más abajo: el cliente indica un host y un port, y SOCKS retransmite allí cualquier conexión TCP.",
          "Así el <code>git push</code> de Ben por SSH a git.example en el port 22 puede usar la misma salida."
        ],
        "takeaway": "Un forward proxy actúa por los clientes: cachea, filtra y tunela, y solo ve dentro de HTTPS si confías en su CA.",
        "subs": { "proxy": "actúa por el personal" },
        "labels": {
          "s-p": "SOCKS5",
          "p-s": "túnel TCP"
        },
        "flows": [ "SOCKS5: git.example:22", "bytes SSH" ]
      }
    ],
    "quiz": [
      {
        "q": "A través de un proxy de oficina con CONNECT (sin interceptar TLS), ¿qué puede registrar el proxy cuando Ana visita https://bank.example/accounts?",
        "options": [
          "La URL completa /accounts",
          "Solo que se conectó a bank.example en el port 443, y cuántos datos se movieron",
          "El saldo de su cuenta",
          "Nada, ni siquiera el nombre del host"
        ],
        "why": "CONNECT indica el host y el port, y luego TLS oculta todo dentro del túnel: ruta, headers y contenido."
      },
      {
        "q": "El proxy de una empresa lee el tráfico HTTPS de los empleados sin avisos del navegador. ¿Qué debe cumplirse?",
        "options": [
          "El proxy tiene las claves privadas de los sitios",
          "La CA propia de la empresa es de confianza en las laptops",
          "Los sitios usan HTTP/1.1",
          "El proxy usa SOCKS5"
        ],
        "why": "El proxy falsifica certificados al vuelo; los navegadores los aceptan solo porque la CA de la empresa se instaló como de confianza."
      }
    ]
  },
  "reverse-proxy": {
    "title": "Reverse proxies",
    "summary": "shop.example corre una app web, una API y una app de admin detrás de una dirección pública: un reverse proxy termina TLS, enruta por host y ruta, cachea, limita la tasa y dice a las apps quién es realmente el cliente.",
    "nodes": {
      "ana": { "label": "Navegador de Ana", "sub": "198.51.100.7" },
      "mallory": { "label": "Mallory", "sub": "900 requests/s", "tag": "atacante" },
      "rp": { "label": "Reverse proxy", "sub": "203.0.113.10" },
      "web": { "label": "App web", "sub": "10.0.1.11" },
      "api": { "label": "Servicio API", "sub": "10.0.1.12" },
      "admin": { "label": "App de admin", "sub": "10.0.1.13" }
    },
    "edges": {
      "a-r": "HTTPS",
      "m-r": "inundación",
      "r-w": "/",
      "r-a": "/api",
      "r-d": "admin.shop.example"
    },
    "steps": [
      {
        "title": "Una dirección pública, muchas apps",
        "text": [
          "shop.example son tres apps en direcciones privadas 10.0.1.x. Internet solo ve una: 203.0.113.10, un <b>reverse proxy</b>.",
          "Un forward proxy actúa por los clientes; este actúa por los servidores. Ana habla con él y nunca sabe qué hay detrás."
        ],
        "metrics": [
          { "label": "IPs públicas", "value": "1" },
          { "label": "Apps detrás", "value": "3" }
        ],
        "flows": [ "GET /" ]
      },
      {
        "title": "TLS termina en el proxy",
        "text": [
          "El certificado y la clave privada de shop.example viven en el proxy. Completa el handshake TLS con Ana y descifra el request: <b>termina TLS</b>.",
          "Las apps ya no gestionan cada una sus certificados; dentro, el proxy puede hablar HTTP plano o abrir una conexión TLS nueva."
        ],
        "flows": [ "TLS hello", "certificado" ],
        "callout": "cert: shop.example, *.shop.example"
      },
      {
        "title": "Enruta por host y ruta",
        "text": [
          "Ahora el proxy puede leer el request, así que elige la app. <code>/api/cart</code> va a la API, todo lo demás bajo <code>/</code> a la app web.",
          "Los requests con <b>Host</b>: admin.shop.example van a la app de admin, y solo desde direcciones de la oficina."
        ],
        "flows": [ "GET /", "GET /api/cart", "Host: admin" ]
      },
      {
        "title": "Cachea, comprime, limita la tasa",
        "text": [
          "El proxy sirve el logo desde su cache y comprime las páginas con gzip, de 120 KB a 30 KB. Y aplica un <b>rate limit</b> de 50 requests por segundo por dirección.",
          "Mallory envía 900 por segundo. Pasado el límite recibe <code>429 Too Many Requests</code> y las apps nunca ven su tráfico."
        ],
        "metrics": [
          { "label": "Tamaño página", "value": "120 → 30 KB" },
          { "label": "Límite", "value": "50 / s por IP" }
        ],
        "flows": [ "logo (cache)", "inundación", "429" ]
      },
      {
        "title": "Dile a la app quién es el cliente",
        "text": [
          "Cada request llega ahora a la API desde la dirección del proxy, así que la app registraría al proxy, no a Ana. El proxy añade <b>X-Forwarded-For</b>: 198.51.100.7 (o el header estándar <code>Forwarded</code>).",
          "La misma caja puede repartir los requests entre muchas copias de cada app: mira <a href=\"https://cfarfan.github.io/system-design-lessons/#/l/lb-algorithms/1\">Repartir la carga</a> en System Design."
        ],
        "takeaway": "Un reverse proxy actúa por los servidores: una dirección, TLS, routing, cache y límites en un solo lugar.",
        "flows": [ "GET /api/cart", "+ X-Forwarded-For" ],
        "callout": "X-Forwarded-For: 198.51.100.7"
      }
    ],
    "quiz": [
      {
        "q": "Una app detrás de un reverse proxy registra a cada visitante como 10.0.0.2. ¿Cuál es la solución habitual?",
        "options": [
          "Dar a cada app su propia IP pública",
          "Leer la dirección del cliente del header X-Forwarded-For (o Forwarded) que añade el proxy",
          "Desactivar TLS en el proxy",
          "Usar un forward proxy en su lugar"
        ],
        "why": "La conexión TCP de la app viene del proxy. El proxy anota la dirección real del cliente en un header en el que la app puede confiar, siempre que solo el proxy pueda llegar a la app."
      },
      {
        "q": "¿Qué tarea es de un reverse proxy y no de un forward proxy?",
        "options": [
          "Bloquear a los empleados los sitios de juegos",
          "Enrutar /api a un servicio y / a otro",
          "Cachear actualizaciones de software para una oficina",
          "Ocultar qué sitios web visita una laptop"
        ],
        "why": "Un reverse proxy está delante de los servidores y decide cuál de ellos atiende un request. Las otras son tareas del lado del cliente."
      }
    ]
  }
});
