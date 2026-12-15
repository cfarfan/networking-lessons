// Italiano: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Uno switch impara dove sono i dispositivi",
    "summary": "Uno switch a 4 porte parte con una tabella vuota, impara il MAC e la porta di ogni mittente, fa flooding solo quando non sa, e presto invia ogni frame a una sola porta.",
    "nodes": {
      "sw": { "label": "Switch", "sub": "4 porte" },
      "tbl": { "label": "Tabella MAC", "sub": "(vuota)" },
      "ana": { "label": "Ana", "sub": "a4:5e… · porta 1" },
      "ben": { "label": "Ben", "sub": "f0:18… · porta 2" },
      "prn": { "label": "Stampante", "sub": "00:1b… · porta 3" },
      "nas": { "label": "File server", "sub": "3c:7d… · porta 4" }
    },
    "edges": {
      "a-s": "porta 1",
      "s-b": "porta 2",
      "s-p": "porta 3",
      "s-n": "porta 4"
    },
    "steps": [
      {
        "title": "Uno switch nuovo non sa niente",
        "text": [
          "Un ufficio collega quattro dispositivi a uno <b>switch</b> a 4 porte. A differenza di un link condiviso, lo switch può inviare un frame da una sola porta.",
          "Per farlo deve sapere quale indirizzo MAC sta dietro a quale porta. La sua tabella parte vuota."
        ],
        "metrics": [ { "label": "Voci in tabella", "value": "0" } ]
      },
      {
        "title": "Impara dal mittente",
        "text": [
          "Ana invia un frame a Ben. Entra dalla porta 1, dal MAC <code>a4:5e…</code>.",
          "Lo switch se lo annota: <b>MAC sorgente → porta</b>. Ora sa dov'è Ana, solo guardandola trasmettere."
        ],
        "subs": { "tbl": "a4:5e… → porta 1" },
        "metrics": [ { "label": "Voci in tabella", "value": "1" } ],
        "flows": [ "a f0:18…", "impara" ]
      },
      {
        "title": "Destinazione ignota: flooding",
        "text": [
          "Dov'è <code>f0:18…</code> di Ben? Non è ancora in tabella. Quindi lo switch fa <b>flooding</b>: copia il frame su ogni porta tranne quella da cui è entrato.",
          "Ben lo tiene; la stampante e il file server lo scartano."
        ],
        "metrics": [ { "label": "Copie inviate", "value": "3" } ],
        "flows": [ "copia", "copia", "copia" ]
      },
      {
        "title": "La risposta gli insegna l'altro lato",
        "text": [
          "Ben risponde. Il suo frame entra dalla porta 2, quindi lo switch impara <code>f0:18…</code> → porta 2.",
          "La destinazione, Ana, è già in tabella, quindi questo frame esce solo dalla porta 1: <b>forwarding</b>."
        ],
        "subs": { "tbl": "a4:5e… → porta 1 · f0:18… → porta 2" },
        "metrics": [
          { "label": "Voci in tabella", "value": "2" },
          { "label": "Copie inviate", "value": "1" }
        ],
        "flows": [ "a a4:5e…", "impara", "solo porta 1" ]
      },
      {
        "title": "Ora i frame vanno a una porta",
        "text": [
          "Da qui in poi, Ana → Ben entra dalla porta 1 ed esce dalla porta 2, da nessun'altra parte. La stampante e il file server non lo vedono nemmeno.",
          "Ogni porta riceve <b>solo il proprio traffico</b>, quindi due coppie possono parlare a piena velocità nello stesso momento."
        ],
        "takeaway": "Impara la sorgente, cerca la destinazione, inoltra a una porta; fai flooding solo quando non sai.",
        "metrics": [ { "label": "Copie inviate", "value": "1 (erano 3)" } ],
        "flows": [ "a Ben", "solo porta 2" ]
      },
      {
        "title": "Le voci scadono",
        "text": [
          "I dispositivi si spostano e si scollegano, quindi ogni voce ha un timer, di solito 300 secondi. Un MAC che resta in silenzio così a lungo viene <b>rimosso per età</b>.",
          "Dopo, il frame successivo per lui va di nuovo in flooding e lo switch lo reimpara, qualche frame più tardi."
        ],
        "takeaway": "La tabella di uno switch è una cache che si riempie ascoltando.",
        "subs": { "tbl": "ogni voce: timer di 300 s" },
        "metrics": [ { "label": "Aging time", "value": "300 s" } ],
        "flows": [ "scade" ]
      }
    ],
    "quiz": [
      {
        "q": "Uno switch non ha mai visto trasmettere il MAC 3c:7d…. Un frame per 3c:7d… arriva sulla porta 1. Cosa fa lo switch?",
        "options": [
          "Lo scarta",
          "Lo invia su ogni porta tranne la porta 1",
          "Lo rimanda indietro dalla porta 1",
          "Chiede al router dov'è 3c:7d…"
        ],
        "why": "Una destinazione sconosciuta va in flooding su tutte le altre porte. Lo switch imparerà la porta di 3c:7d… la prima volta che quel dispositivo trasmette."
      },
      {
        "q": "Come impara uno switch su quale porta si trova Ana?",
        "options": [
          "Dal MAC di destinazione dei frame inviati ad Ana",
          "Dal MAC sorgente dei frame che Ana invia",
          "Dall'indirizzo IP di Ana",
          "Lo inserisce un amministratore"
        ],
        "why": "Ogni frame porta il MAC del mittente, e lo switch sa da quale porta è entrato: quella coppia va in tabella."
      }
    ]
  },
  "vlans": {
    "title": "VLAN: uno switch, reti separate",
    "summary": "Un piccolo ufficio divide uno switch in una VLAN dello staff e una VLAN ospiti, così i broadcast degli ospiti restano fuori e Mallory può raggiungere il file server solo attraverso un router.",
    "nodes": {
      "sw": { "label": "Switch d'ufficio", "sub": "porte 1–5" },
      "ana": { "label": "Ana", "sub": "staff · porta 1" },
      "files": { "label": "File server", "sub": "staff · porta 2" },
      "phone": { "label": "Telefono ospite", "sub": "ospite · porta 3" },
      "mal": { "label": "Mallory", "sub": "ospite · porta 4", "tag": "attaccante" },
      "rtr": { "label": "Router", "sub": "regole tra VLAN" }
    },
    "edges": {
      "s-r": "trunk · porta 5"
    },
    "groups": {
      "g10": "VLAN 10 · staff",
      "g20": "VLAN 20 · ospiti"
    },
    "steps": [
      {
        "title": "Staff e ospiti su uno switch",
        "text": [
          "Un piccolo ufficio ha un solo switch. Ci sono collegati i laptop dello staff e il file server, e anche il Wi-Fi ospiti.",
          "Essendo un'unica rete, ogni broadcast degli ospiti raggiunge le macchine dello staff, e Mallory, un'ospite, può inviare frame direttamente al file server. Uno switch significa un solo <b>dominio di broadcast</b>."
        ],
        "metrics": [ { "label": "Reti", "value": "1" } ],
        "flows": [ "al file server", null ]
      },
      {
        "title": "Metti ogni porta in una VLAN",
        "text": [
          "L'amministratore assegna le porte a una <b>VLAN</b> (LAN virtuale): porte 1–2 alla VLAN 10 per lo staff, porte 3–4 alla VLAN 20 per gli ospiti.",
          "Ora lo switch si comporta come due switch separati. Un frame da una porta della VLAN 20 esce solo da porte della VLAN 20."
        ],
        "subs": { "sw": "VLAN 10: 1–2 · VLAN 20: 3–4" },
        "metrics": [ { "label": "Reti", "value": "2" } ],
        "flows": [ "al file server" ],
        "callout": "la porta 2 è VLAN 10: non per te"
      },
      {
        "title": "I broadcast restano dentro",
        "text": [
          "Il telefono ospite invia un broadcast. Lo switch lo inoltra solo all'altra porta della VLAN 20, quella di Mallory.",
          "Ana e il file server non lo vedono mai. Ogni VLAN è un <b>dominio di broadcast</b> a sé."
        ],
        "takeaway": "Una VLAN divide uno switch fisico in reti separate.",
        "flows": [ "broadcast", null ]
      },
      {
        "title": "Un trunk trasporta frame con tag",
        "text": [
          "Per uscire dalla sua VLAN, un frame deve passare da un router. Un solo cavo verso il router trasporta entrambe le VLAN: un <b>trunk</b>.",
          "Su un trunk ogni frame riceve un tag 802.1Q di 4 byte con il numero della VLAN (12 bit, quindi fino a 4.094 VLAN)."
        ],
        "metrics": [
          { "label": "Dimensione tag", "value": "4 B" },
          { "label": "ID VLAN", "value": "1–4094" }
        ],
        "flows": [ "frame", "tag 10" ],
        "callout": "tag 802.1Q: VLAN 10"
      },
      {
        "title": "Il router decide chi può passare",
        "text": [
          "Mallory ci riprova. Il suo frame arriva al router con tag 20. Il router ha una regola: gli ospiti possono raggiungere internet, non la VLAN 10.",
          "Scarta il suo pacchetto. Passare da una VLAN all'altra ora è una <b>decisione di routing</b> con regole, non un incidente."
        ],
        "takeaway": "Stessa VLAN: consegna lo switch. VLAN diversa: solo tramite un router, secondo le sue regole.",
        "subs": { "rtr": "ospiti → staff: negato" },
        "metrics": [ { "label": "Mallory → file", "value": "bloccato" } ],
        "flows": [ "al file server", "tag 20" ]
      }
    ],
    "quiz": [
      {
        "q": "Su uno switch senza trunk, le porte 1–2 sono VLAN 10 e le porte 3–4 sono VLAN 20. Un dispositivo sulla porta 3 invia un broadcast. Quali porte lo ricevono?",
        "options": [
          "1, 2 e 4",
          "Solo la 4",
          "Nessuna",
          "Tutte, perché i broadcast vanno ovunque"
        ],
        "why": "Un broadcast va in flooding solo dentro la propria VLAN. (Se un trunk trasportasse anche la VLAN 20, anche il router ne riceverebbe una copia con tag.)"
      },
      {
        "q": "Perché un link trunk aggiunge un tag 802.1Q a ogni frame?",
        "options": [
          "Per cifrare il frame",
          "Perché l'altro capo sappia a quale VLAN appartiene il frame",
          "Per far entrare il frame nella MTU",
          "Per sostituire gli indirizzi MAC"
        ],
        "why": "Un cavo trasporta più VLAN; l'ID VLAN di 12 bit nel tag dice al ricevitore in quale rete si trova ogni frame."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: perché un loop fonde una rete",
    "summary": "Tre switch cablati a triangolo intrappolano un broadcast in un loop infinito; lo spanning tree blocca una porta per rompere il loop e la riapre quando un link si guasta.",
    "nodes": {
      "s1": { "label": "Switch 1", "sub": "ID 4096" },
      "s2": { "label": "Switch 2", "sub": "ID 8192" },
      "s3": { "label": "Switch 3", "sub": "ID 32768" },
      "ana": { "label": "Ana", "sub": "sullo switch 2" },
      "ben": { "label": "Ben", "sub": "sullo switch 3" }
    },
    "edges": {
      "2-1": "cavo A",
      "1-3": "cavo B",
      "3-2": "cavo di riserva"
    },
    "steps": [
      {
        "title": "Un cavo di riserva crea un triangolo",
        "text": [
          "Un ufficio collega tre switch. Per sopravvivere al guasto di un cavo, qualcuno aggiunge un terzo cavo tra gli switch 2 e 3.",
          "Ora ci sono due percorsi tra due switch qualsiasi: un <b>loop</b>."
        ],
        "metrics": [ { "label": "Percorsi tra switch", "value": "2" } ]
      },
      {
        "title": "Un broadcast gira e rigira",
        "text": [
          "Ana invia un broadcast. Lo switch 2 lo inoltra agli switch 1 e 3. Ognuno lo inoltra all'altro, che lo rimanda allo switch 2.",
          "I frame Ethernet non hanno un contatore di hop, quindi niente li elimina mai: un <b>loop di broadcast</b>."
        ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Broadcast storm",
        "text": [
          "Ogni giro crea più copie, e ogni copia va di nuovo in flooding. In un secondo i link sono pieni: una <b>broadcast storm</b>.",
          "Gli switch vedono il MAC di Ana arrivare da porte diverse e continuano a riscrivere le tabelle. Il traffico di Ben non riesce a passare."
        ],
        "metrics": [
          { "label": "Uso del link", "value": "100%" },
          { "label": "Frame persi", "value": "quasi tutti" }
        ],
        "flows": [ "copie", null, null ]
      },
      {
        "title": "Lo spanning tree blocca una porta",
        "text": [
          "Con lo <b>spanning tree protocol</b>, gli switch si scambiano piccoli messaggi (BPDU) ed eleggono una radice: l'ID più basso, lo switch 1.",
          "Ogni switch tiene il suo percorso migliore verso la radice. Sul cavo di riserva, la porta dello switch 3 perde e viene bloccata: nessun frame di dati passa. Il loop è sparito."
        ],
        "takeaway": "Lo spanning tree trasforma un loop in un albero spegnendo solo le porte necessarie.",
        "subs": { "s1": "ID 4096 · radice", "s3": "ID 32768 · 1 porta bloccata" },
        "labels": { "3-2": "bloccato" },
        "callout": "vince l'ID più basso: sono la radice"
      },
      {
        "title": "Ogni broadcast attraversa ogni link una volta",
        "text": [
          "Ora il broadcast di Ana va switch 2 → switch 1 → switch 3 → Ben, e si ferma. Non torna indietro niente.",
          "Il cavo di riserva resta inattivo, un percorso di <b>standby</b>."
        ],
        "metrics": [ { "label": "Copie per broadcast", "value": "1 per link" } ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Un cavo si guasta: si apre la riserva",
        "text": [
          "Il cavo A viene tagliato. Gli switch notano i BPDU mancanti, ricalcolano l'albero e lo switch 3 <b>sblocca</b> la sua porta.",
          "Il rapid spanning tree lo fa in circa un secondo; il protocollo originale ci metteva 30–50 secondi."
        ],
        "takeaway": "I cavi ridondanti sono sicuri solo con lo spanning tree: un percorso in uso, gli altri in standby.",
        "subs": { "s3": "ID 32768 · tutto in forwarding" },
        "labels": { "3-2": "ora in forwarding" },
        "metrics": [
          { "label": "Ripristino (RSTP)", "value": "~1 s" },
          { "label": "STP classico", "value": "30–50 s" }
        ],
        "flows": [ "broadcast", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Perché un broadcast può girare per sempre in un loop di switch, mentre un pacchetto IP in un loop di routing alla fine muore?",
        "options": [
          "Gli switch sono più veloci dei router",
          "I frame Ethernet non hanno TTL né contatore di hop; i pacchetti IP sì",
          "I broadcast sono più grandi",
          "I router scartano tutti i broadcast"
        ],
        "why": "Ogni router abbassa il TTL di un pacchetto IP e lo scarta a 0. Uno switch inoltra i frame invariati, quindi un frame in loop non scade mai."
      },
      {
        "q": "Quattro switch sono collegati ad anello (quattro cavi). Con lo spanning tree attivo, quanti cavi trasportano dati normalmente?",
        "options": [
          "4",
          "3",
          "2",
          "1"
        ],
        "why": "Un albero che unisce 4 switch ha 3 link. Lo spanning tree blocca una porta per tagliare il quarto cavo, che resta come riserva."
      }
    ]
  }
});
