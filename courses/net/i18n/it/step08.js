// Italiano: lessons for roadmap step 8. Translated from lessons/step08.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "slow-start-aimd": {
    "title": "Slow start e AIMD",
    "summary": "Dieci mittenti condividono un link da 100 Mbit/s e nessuno conosce la propria quota: ognuno sonda con lo slow start, poi aggiunge un po' e dimezza alla perdita.",
    "nodes": {
      "you": { "label": "Il tuo upload", "sub": "RTT 50 ms" },
      "others": { "label": "Altri 9 mittenti", "sub": "stesso link" },
      "rtr": { "label": "Collo di bottiglia", "sub": "100 Mbit/s · coda vuota", "tag": "router" },
      "srv": { "label": "Server", "sub": "203.0.113.80", "tag": "server" },
      "cwnd": { "label": "La tua cwnd", "sub": "10 segmenti" },
      "rule": { "label": "finestra = min(cwnd, rwnd)", "sub": "rwnd: ciò che il ricevitore permette" }
    },
    "edges": {
      "y-r": "i tuoi dati",
      "o-r": "i loro dati",
      "r-s": "100 Mbit/s"
    },
    "steps": [
      {
        "title": "Dieci mittenti, un link, nessun arbitro",
        "text": [
          "Tu e altri 9 caricate dati attraverso un link da 100 Mbit/s. Una quota equa è 10 Mbit/s a testa, ma nessuno te lo dice.",
          "Ogni mittente TCP tiene una <b>congestion window</b> (cwnd): la sua stima di quanti dati può avere in volo."
        ],
        "metrics": [
          { "label": "Link", "value": "100 Mbit/s" },
          { "label": "Quota equa", "value": "10 Mbit/s" }
        ],
        "flows": [ "tu", "altri", "mix" ]
      },
      {
        "title": "Slow start: raddoppia a ogni round trip",
        "text": [
          "Una nuova connessione parte con una cwnd piccola, di solito 10 segmenti, poi la raddoppia a ogni RTT: 10, 20, 40, 80.",
          "Questo <b>slow start</b> è lento solo all'inizio; cresce in modo esponenziale e trova il limite in pochi round trip."
        ],
        "subs": { "cwnd": "10 → 20 → 40 → 80" },
        "metrics": [
          { "label": "Dopo 3 RTT", "value": "80 segmenti" },
          { "label": "Tempo", "value": "150 ms" }
        ],
        "flows": [ "cwnd ×2" ]
      },
      {
        "title": "La coda trabocca: dimezza",
        "text": [
          "A 80 segmenti (circa 19 Mbit/s) tu più gli altri superate il link. La coda del router si riempie e scarta il tuo pacchetto.",
          "TCP interpreta la perdita come congestione e dimezza la cwnd, a 40: <b>multiplicative decrease</b>. (Reno dimezza; CUBIC, il default di Linux, taglia al 70%.)"
        ],
        "subs": { "rtr": "100 Mbit/s · coda piena", "cwnd": "80 → 40" },
        "metrics": [
          { "label": "Perdita", "value": "1 pacchetto" },
          { "label": "cwnd", "value": "40" }
        ],
        "flows": [ "segmento", "scartato" ]
      },
      {
        "title": "Poi cresci di uno a ogni round trip",
        "text": [
          "Dopo una perdita TCP sonda con delicatezza: <b>additive increase</b>, un segmento in più per RTT. 40, 41, 42…",
          "Arrivare a 60 richiede 20 round trip, un secondo intero, invece di un solo raddoppio."
        ],
        "subs": { "rtr": "100 Mbit/s · coda corta", "cwnd": "40 → 41 → … → 60" },
        "metrics": [
          { "label": "Crescita", "value": "+1 / RTT" },
          { "label": "40 → 60", "value": "1 s" }
        ],
        "flows": [ "+1", "dati" ]
      },
      {
        "title": "Il dente di sega condivide il link",
        "text": [
          "Su di uno, dimezza alla perdita, ripeti: la cwnd disegna un dente di sega tra circa 30 e 60 segmenti, che in media fa quasi 10 Mbit/s con 50 ms di RTT.",
          "Tutti e dieci i mittenti seguono questa regola <b>AIMD</b>, quindi le loro quote tendono a pareggiarsi senza alcun coordinamento."
        ],
        "takeaway": "AIMD: aggiungi 1 per RTT, dimezza alla perdita. Molti mittenti si assestano vicino a una quota equa.",
        "subs": { "cwnd": "dente di sega 30 ↔ 60", "rtr": "100 Mbit/s · condiviso" },
        "metrics": [
          { "label": "La tua quota", "value": "≈10 Mbit/s" },
          { "label": "Uso del link", "value": "alto" }
        ],
        "flows": [ "≈10 Mbit/s", "≈10 a testa", "100 Mbit/s" ]
      },
      {
        "title": "Due limiti, vince il più piccolo",
        "text": [
          "La cwnd protegge la rete; la rwnd del ricevitore protegge il ricevitore. TCP non invia più del minore dei due: la <b>finestra effettiva</b>.",
          "Se il server annuncia solo 30 segmenti, la tua finestra è 30 anche quando la cwnd è 60."
        ],
        "takeaway": "Finestra = min(cwnd, rwnd): votano sia la rete sia il ricevitore.",
        "subs": { "cwnd": "cwnd 60, rwnd 30 → 30" },
        "callout": "rwnd = 30 segmenti"
      }
    ],
    "quiz": [
      {
        "q": "La cwnd di un mittente è 64 segmenti quando rileva una perdita tramite ACK duplicati. Con l'AIMD classico, quanto vale la cwnd un RTT dopo il taglio?",
        "options": [ "33", "1", "65", "128" ],
        "why": "Il multiplicative decrease la dimezza a 32, poi l'additive increase aggiunge un segmento per RTT: 33."
      },
      {
        "q": "Perché si chiama \"slow\" start se raddoppia a ogni round trip?",
        "options": [
          "Perché è davvero più lento dell'AIMD",
          "È lento rispetto a inviare subito un'intera finestra, come faceva il primo TCP",
          "Perché aspetta un secondo prima di ogni raddoppio"
        ],
        "why": "Prima dello slow start, i mittenti sparavano subito una finestra piena e causavano il collasso. Partire piccoli è \"lento\" al confronto, anche se la crescita è esponenziale."
      }
    ]
  },
  "bufferbloat": {
    "title": "Bufferbloat: quando le code grandi fanno male",
    "summary": "Un upload di foto riempie il buffer enorme di un router di casa: l'upload non diventa più veloce, ma ogni pacchetto aspetta 600 ms e la videochiamata va a pezzi, finché l'AQM non tiene corta la coda.",
    "nodes": {
      "lap": { "label": "Laptop", "sub": "carica 2 GB di foto" },
      "ph": { "label": "Telefono di Ana", "sub": "videochiamata" },
      "rtr": { "label": "Router di casa", "sub": "coda: vuota", "tag": "router" },
      "net": { "label": "Internet", "sub": "cloud · interlocutore" },
      "aqm": { "label": "AQM: CoDel", "sub": "scarta se i pacchetti aspettano > 5 ms" }
    },
    "edges": {
      "l-r": "foto",
      "p-r": "chiamata",
      "r-n": "uplink 10 Mbit/s"
    },
    "steps": [
      {
        "title": "Una rete tranquilla: 20 ms",
        "text": [
          "Ana è in videochiamata sulla connessione di casa, che carica a 10 Mbit/s. I pacchetti passano dritti nella <b>coda</b> del router perché è vuota.",
          "Round trip time: 20 ms. La chiamata è fluida."
        ],
        "metrics": [
          { "label": "RTT", "value": "20 ms" },
          { "label": "Uplink", "value": "10 Mbit/s" }
        ],
        "flows": [ "video", "video" ]
      },
      {
        "title": "Un upload riempie il link",
        "text": [
          "Qualcuno inizia a caricare 2 GB di foto. TCP fa crescere la finestra finché ha in volo più dati di quanti l'uplink possa trasportare.",
          "L'eccesso aspetta nel router: si forma una <b>coda stabile</b>."
        ],
        "subs": { "rtr": "coda: in crescita" },
        "metrics": [ { "label": "Upload", "value": "10 Mbit/s" } ],
        "flows": [ "foto", "foto" ]
      },
      {
        "title": "Un buffer enorme: 600 ms di attesa",
        "text": [
          "Questo router può bufferizzare circa 725 KB. A 10 Mbit/s servono 580 ms per svuotarlo, e TCP rallenta solo quando il buffer è pieno e un pacchetto viene scartato.",
          "Quindi la coda resta piena: l'RTT salta da 20 ms a 600 ms. Questo è il <b>bufferbloat</b>."
        ],
        "subs": { "rtr": "coda: 725 KB = 580 ms" },
        "metrics": [
          { "label": "RTT", "value": "600 ms" },
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "foto", "foto" ]
      },
      {
        "title": "La chiamata aspetta dietro le foto",
        "text": [
          "I pacchetti video di Ana entrano nella stessa coda, dietro 580 ms di foto. La sua voce arriva dall'altra parte con oltre mezzo secondo di ritardo e l'immagine si blocca.",
          "L'upload <b>non è diventato più veloce</b>; il buffer grande ha solo aggiunto ritardo per tutti."
        ],
        "subs": { "ph": "videochiamata · bloccata" },
        "metrics": [ { "label": "Ritardo chiamata", "value": "+580 ms" } ],
        "flows": [ "foto", "video", "video (in ritardo)" ],
        "callout": "\"Mi senti? …pronto?\""
      },
      {
        "title": "AQM: scarta presto, tieni corta la coda",
        "text": [
          "L'<b>active queue management</b> scarta (o marca) i pacchetti prima che il buffer sia pieno. CoDel interviene quando i pacchetti aspettano più di 5 ms per oltre 100 ms.",
          "L'upload rallenta un po', la coda resta profonda pochi ms, e la chiamata torna fluida alla piena velocità di upload."
        ],
        "takeaway": "Una coda piena aggiunge ritardo, non velocità. Tieni corte le code e scarta presto.",
        "subs": { "rtr": "coda: ~5 ms", "ph": "videochiamata · fluida" },
        "metrics": [
          { "label": "RTT", "value": "~25 ms" },
          { "label": "Upload", "value": "10 Mbit/s" }
        ],
        "flows": [ "foto", "video", "misto" ]
      }
    ],
    "quiz": [
      {
        "q": "Un uplink da 20 Mbit/s sta dietro un router che tiene in coda 2,5 MB di dati. Più o meno quanto ritardo aggiunge una coda piena?",
        "options": [
          "Circa 1 secondo",
          "Circa 125 ms",
          "Circa 10 ms",
          "Nessuno, il link è veloce"
        ],
        "why": "2,5 MB = 20 Mbit; a 20 Mbit/s servono 1 s per svuotarla. Ogni pacchetto in fila aspetta così tanto."
      },
      {
        "q": "Perché un buffer del router più grande non rende più veloce l'upload?",
        "options": [
          "La velocità del link limita il throughput; il buffer in più tiene solo i pacchetti più a lungo",
          "I buffer più grandi scartano più pacchetti",
          "TCP ignora i buffer"
        ],
        "why": "Quando il link è sempre occupato, il throughput è pari alla velocità del link. Una coda più profonda allunga solo l'attesa."
      }
    ]
  },
  "bandwidth-delay": {
    "title": "Banda × ritardo: perché un link veloce può sembrare lento",
    "summary": "Un link da 1 Gbit/s con 150 ms di round trip ha bisogno di 18,75 MB in volo per restare occupato; una finestra di 64 KB ne usa lo 0,35%, e i trasferimenti piccoli sono dominati dai round trip, non dalla banda.",
    "nodes": {
      "a": { "label": "Data center A", "sub": "198.51.100.0/24", "tag": "server" },
      "b": { "label": "Data center B", "sub": "203.0.113.0/24", "tag": "server" },
      "fl": { "label": "Dati in volo", "sub": "necessari: ?" },
      "ana": { "label": "Ana", "sub": "carica una pagina da 50 KB" },
      "near": { "label": "Server vicino", "sub": "stessa pagina · RTT 15 ms", "tag": "server" }
    },
    "edges": {
      "a-b": "1 Gbit/s",
      "b-a": "ACK",
      "ana-b": "pagina",
      "ana-n": "pagina"
    },
    "steps": [
      {
        "title": "Un tubo veloce e lungo",
        "text": [
          "Due data center separati da un oceano: 1 Gbit/s tra loro e 150 ms di round trip. Immagina il link come un tubo: la banda è la sua larghezza, il ritardo la sua lunghezza.",
          "I dati che ci stanno dentro sono il <b>bandwidth-delay product</b> (BDP)."
        ],
        "metrics": [
          { "label": "Banda", "value": "1 Gbit/s" },
          { "label": "RTT", "value": "150 ms" }
        ],
        "flows": [ "dati", "ACK" ]
      },
      {
        "title": "Devono essere in volo 18,75 MB",
        "text": [
          "Per tenere pieno il tubo, il mittente deve avere fuori un intero round trip di dati prima che torni il primo ACK: 1 Gbit/s × 0,15 s = 150 Mbit = <b>18,75 MB</b>.",
          "Qualsiasi finestra più piccola lascia il tubo in parte vuoto."
        ],
        "takeaway": "BDP = banda × RTT: i byte che devono essere senza ACK nello stesso momento.",
        "subs": { "fl": "necessari: 18,75 MB" },
        "metrics": [ { "label": "BDP", "value": "18,75 MB" } ],
        "flows": [ "18,75 MB" ]
      },
      {
        "title": "Una finestra di 64 KB: lo 0,35% del link",
        "text": [
          "Con una finestra vecchio stile di 64 KB il mittente si blocca dopo 64 KB e aspetta 150 ms gli ACK. 64 KB ÷ 0,15 s ≈ 3,5 Mbit/s.",
          "Questa è una <b>long fat network</b>: servono window scaling e buffer di socket grandi, o il gigabit resta inattivo."
        ],
        "subs": { "fl": "64 KB di 18,75 MB" },
        "metrics": [
          { "label": "Throughput", "value": "3,5 Mbit/s" },
          { "label": "Link usato", "value": "0,35%" }
        ],
        "flows": [ "64 KB", "ACK" ]
      },
      {
        "title": "Trasferimenti piccoli: vince la latenza",
        "text": [
          "Ana carica una pagina da 50 KB dal data center B, anch'esso a 150 ms. Inviare 50 KB a 1 Gbit/s richiede 0,4 ms, ma l'handshake TCP e la richiesta costano due round trip: 300 ms.",
          "I trasferimenti piccoli sono <b>limitati dalla latenza</b>."
        ],
        "subs": { "ana": "50 KB · 300 ms" },
        "metrics": [
          { "label": "Trasmettere 50 KB", "value": "0,4 ms" },
          { "label": "Round trip", "value": "300 ms" }
        ],
        "flows": [ "SYN…", "GET" ]
      },
      {
        "title": "Link più veloce o viaggio più corto?",
        "text": [
          "Passa a 10 Gbit/s e Ana risparmia circa 0,36 ms. Servi invece la pagina da 15 ms di distanza e ne risparmia circa 270.",
          "I trasferimenti grandi hanno bisogno di una finestra grande almeno quanto il BDP; quelli piccoli di round trip <b>meno numerosi e più corti</b>."
        ],
        "takeaway": "I dati in blocco sono limitati da finestra ÷ RTT; le richieste piccole dal numero di round trip.",
        "subs": { "fl": "finestra ≥ 18,75 MB", "ana": "50 KB · 30 ms" },
        "metrics": [
          { "label": "10× banda", "value": "−0,36 ms" },
          { "label": "10× più vicino", "value": "−270 ms" }
        ],
        "flows": [ "30 ms", "18,75 MB" ]
      }
    ],
    "quiz": [
      {
        "q": "Un percorso da 100 Mbit/s ha 80 ms di RTT. Qual è il suo bandwidth-delay product?",
        "options": [ "1 MB", "8 MB", "100 KB", "12,5 MB" ],
        "why": "100 Mbit/s × 0,08 s = 8 Mbit = 1 MB. Tanto deve essere in volo per tenere occupato il percorso."
      },
      {
        "q": "Una risposta API da 20 KB impiega 400 ms ad arrivare su un link da 1 Gbit/s con 200 ms di RTT. Cosa aiuterebbe di più?",
        "options": [
          "Un link da 10 Gbit/s",
          "Una finestra TCP più grande",
          "Riusare una connessione aperta o un server più vicino al client"
        ],
        "why": "Inviare i 20 KB richiede microsecondi. Il tempo sono due round trip; eliminarne uno o accorciarlo è l'unico grande guadagno."
      }
    ]
  }
});
