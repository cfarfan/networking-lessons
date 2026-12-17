// Nederlands: lessons for roadmap step 9. Translated from lessons/step09.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "dns-lookup": {
    "title": "DNS-lookup, stap voor stap",
    "summary": "Ana typt shop.example: haar laptop vraagt het aan één resolver, die van de root via de TLD naar de eigen name server van de shop loopt en één adres terugbrengt.",
    "nodes": {
      "ana": { "label": "Ana's laptop", "sub": "stub resolver" },
      "res": { "label": "Recursive resolver", "sub": "198.51.100.53", "tag": "ISP" },
      "root": { "label": "Rootserver", "sub": "kent elke TLD", "tag": "DNS" },
      "tld": { "label": ".example-TLD", "sub": "weet wie shop.example draait", "tag": "DNS" },
      "auth": { "label": "ns1.shop.example", "sub": "authoritative", "tag": "DNS" }
    },
    "edges": {
      "a-r": "vraag",
      "r-a": "antwoord",
      "r-root": "vraag",
      "root-r": "verwijzing",
      "r-tld": "vraag",
      "tld-r": "verwijzing",
      "r-auth": "vraag",
      "auth-r": "antwoord"
    },
    "steps": [
      {
        "title": "Eén vraag aan één resolver",
        "text": [
          "Ana typt shop.example. Haar laptop draait alleen een piepkleine <b>stub resolver</b>: die stuurt één vraag naar de recursive resolver die haar netwerk haar gaf, en wacht.",
          "Nog nergens staat iets in de cache."
        ],
        "metrics": [
          { "label": "Cache", "value": "leeg" },
          { "label": "Verstreken", "value": "5 ms" }
        ],
        "flows": [ "shop.example A?" ]
      },
      {
        "title": "De root wijst naar de TLD",
        "text": [
          "De resolver begint bovenaan. Een <b>rootserver</b> kent shop.example niet, maar weet wel wie elk topleveldomein beheert.",
          "Hij antwoordt met een verwijzing: \"vraag het aan de .example-servers, hier zijn hun namen en adressen\"."
        ],
        "metrics": [
          { "label": "Verstreken", "value": "35 ms" }
        ],
        "flows": [ "shop.example?", "ga naar .example" ]
      },
      {
        "title": "De TLD wijst naar de server van de shop",
        "text": [
          "De <b>TLD-server</b> voor .example heeft het adres van de shop ook niet. Hij weet welke name servers de shop registreerde: ns1.shop.example, op 203.0.113.53.",
          "Weer een verwijzing, één niveau lager."
        ],
        "metrics": [
          { "label": "Verstreken", "value": "65 ms" }
        ],
        "flows": [ "shop.example?", "vraag ns1" ]
      },
      {
        "title": "De authoritative server antwoordt",
        "text": [
          "ns1.shop.example is <b>authoritative</b>: hij heeft de records van de shop zelf. Hij geeft een A-record (IPv4) 203.0.113.10 terug, en een AAAA-record (IPv6) 2001:db8::10 als daarom gevraagd wordt.",
          "Dit is het eerste echte antwoord."
        ],
        "metrics": [
          { "label": "Verstreken", "value": "95 ms" }
        ],
        "flows": [ "shop.example A?", "203.0.113.10" ],
        "callout": "shop.example. A 203.0.113.10"
      },
      {
        "title": "Vier servers, één antwoord",
        "text": [
          "De resolver geeft Ana het adres en houdt een kopie. Haar laptop kan nu een verbinding openen met 203.0.113.10.",
          "De resolver deed al het lopen: dat is wat <b>recursive</b> betekent. Ana vroeg het één keer."
        ],
        "takeaway": "Root → TLD → authoritative: elk wijst naar de volgende tot er één het weet.",
        "subs": { "res": "198.51.100.53 · in cache" },
        "metrics": [
          { "label": "Totaal", "value": "~100 ms" },
          { "label": "Betrokken servers", "value": "4" }
        ],
        "flows": [ "203.0.113.10" ]
      }
    ],
    "quiz": [
      {
        "q": "Een resolver met een lege cache zoekt api.bank.example op. Welke server geeft het IP-adres echt terug?",
        "options": [
          "Een rootserver",
          "De .example-TLD-server",
          "De authoritative name server voor bank.example",
          "Ana's laptop"
        ],
        "why": "Root- en TLD-servers verwijzen de resolver alleen naar beneden. De authoritative server voor de zone heeft het record zelf."
      },
      {
        "q": "Wat staat er in een verwijzing van een rootserver?",
        "options": [
          "Het uiteindelijke IP-adres",
          "De namen en adressen van de servers voor het volgende niveau",
          "Een fout, omdat de root de naam niet kent"
        ],
        "why": "Een verwijzing is \"ik weet het niet, maar deze servers zijn verantwoordelijk voor dat deel van de naam\". De resolver volgt hem."
      }
    ]
  },
  "dns-ttl": {
    "title": "Caching en TTL's",
    "summary": "shop.example verhuist naar een nieuwe server: met een TTL van een dag blijven sommige bezoekers een dag lang naar het oude adres gaan; eerst de TTL naar 300 s verlagen maakt de overstap een kwestie van minuten.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "vraagt eerst" },
      "ben": { "label": "Ben", "sub": "een uur later" },
      "res": { "label": "Resolver-cache", "sub": "leeg", "tag": "resolver" },
      "auth": { "label": "ns1.shop.example", "sub": "A 203.0.113.10 · TTL 86.400", "tag": "DNS" },
      "old": { "label": "Oude server", "sub": "203.0.113.10", "tag": "server" },
      "new": { "label": "Nieuwe server", "sub": "198.51.100.20", "tag": "server" }
    },
    "edges": {
      "ana-r": "lookup",
      "ben-r": "lookup",
      "r-auth": "vraag",
      "ana-old": "HTTPS",
      "ben-new": "HTTPS"
    },
    "steps": [
      {
        "title": "Elk antwoord komt met een TTL",
        "text": [
          "Ana zoekt shop.example op. De authoritative server antwoordt 203.0.113.10 met een <b>TTL</b> (time to live) van 86.400 seconden: één dag.",
          "De TTL vertelt elke resolver hoe lang hij dat antwoord mag hergebruiken zonder opnieuw te vragen."
        ],
        "subs": { "res": "A 203.0.113.10 · nog 86.400 s" },
        "metrics": [
          { "label": "TTL", "value": "86.400 s = 1 dag" }
        ],
        "flows": [ "shop.example?", "vraag", "A + TTL" ]
      },
      {
        "title": "Een cache hit: geen reis naar boven",
        "text": [
          "Een uur later vraagt Ben dezelfde resolver. Die heeft het antwoord nog, met 82.800 s over, en antwoordt in zo'n 2 ms.",
          "Deze <b>cache hit</b> bereikt de authoritative server nooit. Caching is waarom DNS miljarden lookups per dag aankan."
        ],
        "subs": { "res": "A 203.0.113.10 · nog 82.800 s" },
        "metrics": [
          { "label": "Antwoordtijd", "value": "2 ms" },
          { "label": "Upstream-queries", "value": "0" }
        ],
        "flows": [ "shop.example?", "uit cache" ]
      },
      {
        "title": "De shop verhuist; de cache weet het niet",
        "text": [
          "De shop verhuist naar een nieuwe server, 198.51.100.20, en werkt zijn record bij. De resolver heeft nog tot 23 uur lang het oude antwoord en blijft dat uitdelen.",
          "Deze trage verspreiding noemen mensen <b>DNS-propagatie</b>: eigenlijk zijn het caches die verlopen."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 86.400",
          "res": "A 203.0.113.10 (verouderd)"
        },
        "metrics": [
          { "label": "Verouderd tot", "value": "24 u" }
        ],
        "flows": [ "oud IP", "naar oud IP" ]
      },
      {
        "title": "De oplossing: verlaag eerst de TTL",
        "text": [
          "Doe het op volgorde. Zet een dag voor de verhuizing de TTL op 300 s en <b>wacht de oude TTL uit</b>, zodat elke cache de korte heeft.",
          "Wissel dan het adres. Elke cache loopt hooguit 5 minuten achter, en Ben komt op de nieuwe server uit."
        ],
        "subs": {
          "auth": "A 198.51.100.20 · TTL 300",
          "res": "A 198.51.100.20 · nog 300 s"
        },
        "metrics": [
          { "label": "TTL", "value": "300 s" },
          { "label": "Verouderd tot", "value": "5 min" }
        ],
        "flows": [ "ververs", "nieuw IP", "naar nieuw IP" ]
      },
      {
        "title": "Korte TTL's kosten queries",
        "text": [
          "Met 300 s vraagt elke drukke resolver het om de 5 minuten opnieuw: tot 288 keer per dag in plaats van één keer, en sommige bezoekers wachten op een verse lookup.",
          "Dus het gebruikelijke plan is een <b>tijdelijk</b> lage TTL rond een wijziging, daarna weer terug naar uren."
        ],
        "takeaway": "Een wijziging doet er tot de oude TTL over om iedereen te bereiken. Verlaag hem voor je verhuist.",
        "metrics": [
          { "label": "TTL 86.400", "value": "1 query/dag" },
          { "label": "TTL 300", "value": "288 queries/dag" }
        ],
        "flows": [ "elke 5 min" ]
      }
    ],
    "quiz": [
      {
        "q": "Een record heeft TTL 3.600 s. Je wijzigt het IP om 10:00. Een resolver cachete het oude antwoord om 09:50. Tot wanneer kan hij nog het oude IP teruggeven?",
        "options": [ "10:00", "10:50", "11:00", "Voor altijd, tot een herstart" ],
        "why": "De gecachete kopie leeft één TTL vanaf het moment van ophalen: 09:50 + 1 uur = 10:50."
      },
      {
        "q": "Je verlaagt een TTL van 1 dag naar 300 s en verhuist de server 10 minuten later. Waarom bereiken sommige gebruikers nog urenlang de oude server?",
        "options": [
          "Browsers negeren TTL's",
          "Caches die het record vóór de wijziging ophaalden, hebben nog de oude TTL van 1 dag",
          "300 s is te kort om geldig te zijn"
        ],
        "why": "De nieuwe korte TTL geldt pas als een cache opnieuw ophaalt. Je moet de oude TTL uitwachten voordat de lage overal is."
      }
    ]
  },
  "dns-spoofing": {
    "title": "DNS-spoofing en DNSSEC",
    "summary": "Mallory op café-wifi vervalst een DNS-antwoord voor shop.example; met DNSSEC kan een resolver vervalste records weigeren, en DNS over HTTPS beschermt de hop vanaf Ana's laptop.",
    "nodes": {
      "ana": { "label": "Ana's laptop", "sub": "café-wifi" },
      "wifi": { "label": "Café-wifi", "sub": "gedeeld, open", "tag": "netwerk" },
      "res": { "label": "Resolver", "sub": "198.51.100.53", "tag": "DNS" },
      "auth": { "label": "DNS shop.example", "sub": "echt: 203.0.113.10", "tag": "DNS" },
      "mal": { "label": "Mallory", "sub": "zelfde café-wifi", "tag": "aanvaller" },
      "chain": { "label": "DNSSEC-keten", "sub": "root → .example → shop" }
    },
    "edges": {
      "a-w": "query",
      "w-r": "query",
      "r-auth": "query",
      "m-a": "vals antwoord",
      "m-r": "valse antwoorden",
      "c-r": "verifieer"
    },
    "steps": [
      {
        "title": "Een gewone DNS-query, in het open",
        "text": [
          "Ana zit op café-wifi en zoekt shop.example op. Klassieke DNS is één onversleuteld UDP-packet per richting.",
          "Haar laptop kiest een willekeurige <b>transaction ID</b> van 16 bits en een bronport, en accepteert het eerste antwoord dat daarop past."
        ],
        "metrics": [
          { "label": "Versleuteld", "value": "nee" },
          { "label": "Transaction ID", "value": "16 bits" }
        ],
        "flows": [ "id 0x5c21", "id 0x5c21", "A?" ]
      },
      {
        "title": "Mallory antwoordt eerst",
        "text": [
          "Mallory, op dezelfde wifi, ziet de query, inclusief ID. Ze antwoordt meteen met shop.example = 192.0.2.66, haar eigen server, en is tientallen milliseconden sneller dan het echte antwoord.",
          "Ana's laptop accepteert het. Dat is <b>DNS-spoofing</b>."
        ],
        "subs": { "ana": "shop.example = 192.0.2.66 ✗" },
        "flows": [ "id 0x5c21", "192.0.2.66" ],
        "callout": "id 0x5c21: shop.example A 192.0.2.66"
      },
      {
        "title": "Een hele cache vergiftigen",
        "text": [
          "Mallory kan ook de resolver als doelwit nemen: hem overspoelen met valse antwoorden, ID en port gokkend, terwijl hij op het echte wacht. Eén treffer en de vervalsing staat de volle TTL in zijn cache.",
          "Die <b>cache poisoning</b> misleidt iedereen die de resolver gebruikt."
        ],
        "subs": { "res": "in cache: 192.0.2.66 ✗" },
        "metrics": [
          { "label": "Gokken", "value": "duizenden" },
          { "label": "Slachtoffers", "value": "alle gebruikers" }
        ],
        "flows": [ "gok" ]
      },
      {
        "title": "DNSSEC: ondertekende records",
        "text": [
          "Met <b>DNSSEC</b> ondertekent de shop zijn records. De .example-zone staat in voor de sleutel van de shop, en de root staat in voor .example.",
          "Een validerende resolver checkt die keten tot aan de rootsleutel die hij vertrouwt. Mallory's record heeft geen geldige handtekening, dus het wordt weggegooid."
        ],
        "takeaway": "DNSSEC bewijst dat een antwoord echt is. Het verbergt het niet.",
        "subs": { "res": "valideert · 203.0.113.10 ✓" },
        "flows": [ "vals", "check sig" ],
        "callout": "geen geldige handtekening → geweigerd"
      },
      {
        "title": "De caféhop: DNS over HTTPS",
        "text": [
          "De resolver valideert nu, maar de hop vanaf Ana's laptop is nog steeds gewoon UDP. <b>DNS over HTTPS</b> stopt haar queries in een TLS-verbinding naar de resolver.",
          "Mallory kan ze niet lezen en niet vervalsen, en het café ziet niet welke namen Ana opzoekt."
        ],
        "takeaway": "DNSSEC: is het antwoord echt? DoH: kan het netwerk het zien of veranderen? Verschillende problemen.",
        "subs": {
          "ana": "shop.example = 203.0.113.10 ✓",
          "wifi": "ziet alleen TLS"
        },
        "labels": {
          "a-w": "HTTPS :443",
          "w-r": "HTTPS :443"
        },
        "flows": [ "versleuteld", "versleuteld", "vals ✗" ],
        "callout": "kan TLS niet lezen of vervalsen"
      }
    ],
    "quiz": [
      {
        "q": "Een bedrijf zet DNSSEC aan op zijn zone. Wat houdt dat tegen?",
        "options": [
          "Dat café-wifi ziet welke namen werknemers opzoeken",
          "Dat validerende resolvers vervalste records voor die zone accepteren",
          "Alle phishingsites",
          "Trage DNS-lookups"
        ],
        "why": "DNSSEC voegt handtekeningen toe die validerende resolvers checken. Het versleutelt geen queries; daar zijn DoH en DoT voor."
      },
      {
        "q": "Waarom maken een willekeurige transaction ID + willekeurige bronport off-path cache poisoning moeilijker?",
        "options": [
          "De aanvaller moet beide waarden raden om op de echte query te passen",
          "Het versleutelt het antwoord",
          "Het verkort de TTL"
        ],
        "why": "Een vals antwoord telt alleen als het past op de ID en port van de query. Beide willekeurig maken vermenigvuldigt het aantal benodigde gokken."
      }
    ]
  }
});
