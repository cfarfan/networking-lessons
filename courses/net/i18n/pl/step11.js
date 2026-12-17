// Polski: lessons for roadmap step 11. Translated from lessons/step11.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "polling-sse": {
    "title": "Gdy serwer ma nowości: polling, long polling, SSE",
    "summary": "Strona śledzenia przesyłki z 10 000 oglądających przechodzi od pytania co 5 sekund do jednego otwartego strumienia, do którego pisze serwer.",
    "nodes": {
      "ana": { "label": "Przeglądarka Any", "sub": "śledzi zamówienie #881" },
      "server": { "label": "Serwer śledzenia", "sub": "10 000 oglądających" },
      "courier": { "label": "Aplikacja kuriera", "sub": "nowa pozycja co minutę" }
    },
    "edges": { "a-s": "GET /status", "s-a": "bez zmian", "c-s": "pozycja" },
    "steps": [
      {
        "title": "Polling: \"coś nowego?\" co 5 s",
        "text": [
          "Ana obserwuje paczkę. Strona używa <b>pollingu</b>: co 5 sekund wysyła nowe żądanie i pyta o status.",
          "Kurier przesuwa pinezkę tylko raz na minutę, więc 11 na 12 odpowiedzi mówi \"bez zmian\". Przy 10 000 oglądających to 2000 żądań na sekundę, głównie zmarnowanych."
        ],
        "metrics": [ { "label": "Żądania", "value": "2000 / s" }, { "label": "Z nowością", "value": "1 na 12" } ],
        "flows": [ "GET", "bez zmian" ]
      },
      {
        "title": "Nowość czeka na następny poll",
        "text": [
          "Gdy kurier wysyła pozycję, serwer nie może powiedzieć Anie. Musi czekać na jej następne żądanie, do 5 s później (średnio 2,5 s).",
          "Polling co 1 s skróciłby czekanie, ale pomnożyłby obciążenie przez pięć: 10 000 żądań na sekundę. Ten kompromis to <b>podatek od pollingu</b>."
        ],
        "labels": { "s-a": "nowa poz." },
        "metrics": [ { "label": "Opóźnienie", "value": "do 5 s" }, { "label": "Poll co 1 s", "value": "10 000 / s" } ],
        "flows": [ "poz.", "GET", "nowa poz." ]
      },
      {
        "title": "Long polling: trzymaj żądanie otwarte",
        "text": [
          "Przy <b>long pollingu</b> serwer nie odpowiada \"bez zmian\". Trzyma żądanie otwarte, aż pojawi się nowość albo minie timeout, np. 30 s.",
          "Gdy tylko Ana dostaje odpowiedź, jej strona pyta znowu. Nowości docierają prawie natychmiast, a żądań spada do około 330 na sekundę."
        ],
        "labels": { "a-s": "GET, trzymane" },
        "metrics": [ { "label": "Żądania", "value": "~330 / s" }, { "label": "Opóźnienie", "value": "~0 s" } ],
        "flows": [ "GET (trzymane)", "poz.", "nowa poz." ],
        "callout": "10 000 czekających żądań · odpowiedź przy nowości albo po 30 s"
      },
      {
        "title": "Server-Sent Events: odpowiedź, która się nie kończy",
        "text": [
          "Przy <b>Server-Sent Events</b> (SSE) przeglądarka wysyła jeden GET, a serwer odpowiada <code>text/event-stream</code> i dalej pisze.",
          "Każde zdarzenie to kilka linii tekstu z <code>id</code> i <code>data</code>. Jedno żądanie na oglądającego, póki strona jest otwarta."
        ],
        "labels": { "a-s": "GET, raz", "s-a": "strumień zdarzeń" },
        "metrics": [ { "label": "Żądania", "value": "1 na osobę" }, { "label": "Otwarte strumienie", "value": "10 000" } ],
        "flows": [ "poz.", "id: 41", "id: 42" ],
        "callout": "id: 42 · data: {\"lat\":-12.05,\"eta\":\"7 min\"}"
      },
      {
        "title": "Połączenie pada: kontynuuj, gdzie skończyłeś",
        "text": [
          "Pociąg Any wjeżdża do tunelu i strumień się zrywa. EventSource przeglądarki sam łączy się ponownie kilka sekund później.",
          "Wysyła <b>Last-Event-ID</b>: 42, więc serwer odtwarza zdarzenie 43, które Ana przegapiła, i leci dalej."
        ],
        "takeaway": "Polling pyta, long polling czeka, SSE strumieniuje. Do nowości od serwera do przeglądarki SSE to najprostsza opcja na żywo.",
        "labels": { "a-s": "połącz znowu" },
        "metrics": [ { "label": "Pominięte zdarzenia", "value": "0" } ],
        "flows": [ "Last-Event-ID: 42", "id: 43" ]
      }
    ],
    "quiz": [
      {
        "q": "Strona giełdowa odpytuje co 2 s dla 6000 oglądających, ale ceny zmieniają się raz na 20 s. Mniej więcej ile żądań na sekundę nie niesie nowości?",
        "options": [ "300", "2700", "3000", "6000" ],
        "why": "6000 oglądających / 2 s = 3000 żądań na sekundę. Tylko 1 poll na 10 widzi zmianę, więc około 2700 na sekundę wraca pustych."
      },
      {
        "q": "Strumień SSE pada po zdarzeniu 118. Co pozwala serwerowi nie zgubić zdarzeń 119 i 120?",
        "options": [
          "Przeglądarka wysyła ponownie treść ostatniego GET",
          "Przeglądarka łączy się ponownie z Last-Event-ID: 118",
          "TCP retransmituje zgubione zdarzenia po ponownym połączeniu",
          "Serwer przechodzi na long polling"
        ],
        "why": "EventSource sam łączy się ponownie i wysyła ostatnie widziane id; serwer odtwarza wszystko po nim. Nowe połączenie TCP nie może retransmitować danych ze starego."
      }
    ]
  },
  "websockets": {
    "title": "WebSockety",
    "summary": "Firmowy czat trzyma otwarte 50 000 dwukierunkowych połączeń: jeden upgrade HTTP, potem ramki w obie strony, pingi, żeby utrzymać je przy życiu, i ostrożne ponowne łączenie, gdy serwer jest wymieniany.",
    "nodes": {
      "ben": { "label": "Laptop Bena", "sub": "karta czatu otwarta" },
      "ana": { "label": "Telefon Any", "sub": "ten sam kanał" },
      "lb": { "label": "Load balancer", "sub": "jeden socket, jeden serwer" },
      "ws1": { "label": "Serwer czatu A", "sub": "25 000 otwartych socketów" },
      "ws2": { "label": "Serwer czatu A'", "sub": "nowa wersja, pusty" }
    },
    "edges": { "b-l": "GET + Upgrade", "a-l": "socket", "l-1": "ten sam socket", "l-2": "połącz znowu" },
    "steps": [
      {
        "title": "Zaczyna się jako żądanie HTTP",
        "text": [
          "Ben otwiera czat. Jego przeglądarka wysyła zwykły GET z <code>Upgrade: websocket</code>, prosząc o zmianę protokołu na tym połączeniu.",
          "Serwer zgadza się odpowiedzią <b>101 Switching Protocols</b>. Od teraz połączenie TCP nie jest już HTTP: niesie ramki WebSocket."
        ],
        "metrics": [ { "label": "Otwarte sockety", "value": "50 000" }, { "label": "Na serwer", "value": "25 000" } ],
        "flows": [ "Upgrade", "Upgrade", "101", "101" ],
        "callout": "HTTP/1.1 101 Switching Protocols"
      },
      {
        "title": "Teraz obie strony mogą mówić kiedy chcą",
        "text": [
          "Ben pisze \"deploy gotowy?\". Leci to jako jedna mała <b>ramka</b>, z headerem tylko 2–14 bajtów, bez nowego żądania.",
          "Serwer wypycha ją prosto w otwarty socket Any. Żadna strona nie musi najpierw pytać: kanał jest dwukierunkowy."
        ],
        "labels": { "b-l": "ramki" },
        "flows": [ "ramka", "ramka", "push", "push" ],
        "callout": "Ben: deploy gotowy?"
      },
      {
        "title": "Ciche sockety są ucinane, więc pinguj",
        "text": [
          "Ana czyta, ale przez minuty nic nie pisze. Pudła NAT i proxy zrywają połączenia, które wyglądają na bezczynne, często po około 60 s, i żadna strona się o tym nie dowiaduje.",
          "Dlatego serwer co 30 s wysyła ramkę <b>ping</b>, a telefon odpowiada pong. Ten ruch utrzymuje ścieżkę otwartą i dowodzi, że druga strona żyje."
        ],
        "metrics": [ { "label": "Ping co", "value": "30 s" }, { "label": "Cięcie po ciszy", "value": "~60 s" } ],
        "flows": [ "ping", "ping", "pong", "pong" ]
      },
      {
        "title": "Każdy socket jest przypięty do jednego serwera",
        "text": [
          "Czas wdrożyć serwer A. Jego 25 000 socketów żyje na tej maszynie; load balancer nie może ich przenieść na inną.",
          "A więc się <b>opróżnia</b> (drain): przestaje przyjmować nowe sockety i wysyła każdemu klientowi ramkę Close (kod 1001, \"going away\"). Nowa kopia, A', jest gotowa."
        ],
        "subs": { "ws1": "opróżnia się" },
        "metrics": [ { "label": "Klienci do przeniesienia", "value": "25 000" } ],
        "flows": [ "Close 1001", "Close", "Close" ]
      },
      {
        "title": "Łącz ponownie z backoffem i jitterem",
        "text": [
          "Jeśli 25 000 klientów połączy się ponownie w tej samej sekundzie, A' zostanie zalany. Każdy klient czeka losowe 0–5 s przed ponownym połączeniem i podwaja ten limit po każdej porażce: 10 s, 20 s…",
          "To <b>wykładniczy backoff z jitterem</b>. Ponowne połączenia się rozkładają, a A' zapełnia się płynnie."
        ],
        "takeaway": "Długo żyjące sockety potrzebują keepalive'ów, łagodnego opróżniania i ponownego łączenia z jitterem.",
        "subs": { "ws2": "25 000 otwartych socketów", "ws1": "pusty, można zatrzymać" },
        "labels": { "a-l": "połącz znowu", "b-l": "połącz znowu" },
        "metrics": [ { "label": "Wszyscy naraz", "value": "25 000 / s" }, { "label": "Z jitterem", "value": "~5000 / s" } ],
        "flows": [ "ponów +0,4 s", "ponów +1,7 s", "Upgrade" ]
      }
    ],
    "quiz": [
      {
        "q": "Czat na WebSocketach działa w biurze, ale telefony na danych mobilnych po minucie ciszy po cichu przestają dostawać wiadomości. Jaka jest najbardziej prawdopodobna poprawka?",
        "options": [
          "Przejście serwera na HTTP/2",
          "Wysyłanie ramek ping/pong co 20–30 s",
          "Większe okno TCP",
          "Nowy socket na każdą wiadomość"
        ],
        "why": "Pośrednik zerwał bezczynne połączenie, nie mówiąc żadnej stronie. Regularne pingi utrzymują je aktywne i szybko ujawniają martwe strony."
      },
      {
        "q": "Po co klienci dodają losowy jitter do opóźnienia ponownego połączenia?",
        "options": [
          "Żeby handshake WebSocket był bezpieczniejszy",
          "Żeby tysiące klientów odciętych w tej samej chwili nie łączyły się ponownie w tym samym momencie",
          "Bo przeglądarki blokują ponowne łączenie przed 5 s",
          "Żeby połączenie zostało przypięte do starego serwera"
        ],
        "why": "Klienci rozłączeni razem ponawialiby razem. Losowość rozkłada stado w czasie, więc nowy serwer się nie przewraca."
      }
    ]
  },
  "streaming-backpressure": {
    "title": "Strumieniowanie odpowiedzi i backpressure",
    "summary": "Serwer strumieniuje plik 4 GB na telefon, który czyta 2 MB/s; bez backpressure jego pamięć rośnie do 2 GB, z nim pamięć stoi w miejscu.",
    "nodes": {
      "file": { "label": "Plik kopii", "sub": "4 GB · dysk 500 MB/s" },
      "app": { "label": "Serwer pobierania", "sub": "pamięć: 50 MB" },
      "buf": { "label": "Bufor socketu", "sub": "jądro · ~4 MB" },
      "ana": { "label": "Telefon Any", "sub": "czyta 2 MB/s na 4G" }
    },
    "edges": { "f-a": "czytaj 64 KB", "a-b": "zapis", "b-p": "dane", "p-b": "ACK-i", "b-a": "pełny: czekaj" },
    "steps": [
      {
        "title": "Wysyłaj treść kawałek po kawałku",
        "text": [
          "Ana pobiera kopię zapasową 4 GB. Serwer nigdy nie ładuje jej w całości: czyta 64 KB, zapisuje do socketu, czyta następny kawałek. To <b>strumieniowanie</b> (streaming).",
          "HTTP/1.1 używa chunked transfer, gdy rozmiar nie jest jeszcze znany (tokeny modelu AI); HTTP/2 wysyła ramki DATA. Ten sam pomysł."
        ],
        "metrics": [ { "label": "Plik", "value": "4 GB" }, { "label": "Pamięć serwera", "value": "50 MB" } ],
        "flows": [ "kawałek", "kawałek", "kawałek" ]
      },
      {
        "title": "Czytelnik jest 250× wolniejszy",
        "text": [
          "Dysk daje 500 MB/s; telefon Any na 4G bierze 2 MB/s. <b>Okno odbioru</b> TCP mówi serwerowi, ile jeszcze telefon może przyjąć.",
          "Wkrótce okno jest pełne, a bufor socketu w jądrze, kilka MB, też. Dane mogą wychodzić tylko tak szybko, jak Ana czyta."
        ],
        "subs": { "buf": "jądro · 4 MB, pełny" },
        "metrics": [ { "label": "Dysk", "value": "500 MB/s" }, { "label": "Telefon", "value": "2 MB/s" } ],
        "flows": [ "segment", "okno: 0" ]
      },
      {
        "title": "Zignoruj to, a pamięć eksploduje",
        "text": [
          "Naiwny serwer i tak czyta plik dalej i każdy kawałek, którego nie może wysłać, wkłada do <b>nieograniczonej kolejki</b> we własnej pamięci.",
          "Cztery sekundy później w RAM czeka 2 GB. Dziesięć wolnych pobrań jak u Any i procesowi kończy się pamięć, więc zostaje zabity."
        ],
        "subs": { "app": "pamięć: 2 GB w kolejce" },
        "metrics": [ { "label": "Pamięć serwera", "value": "2 GB" }, { "label": "10 takich osób", "value": "brak pamięci" } ],
        "flows": [ "kawałek", "zablok." ],
        "callout": "kolejka: 32 000 kawałków i rośnie"
      },
      {
        "title": "Backpressure: pełny bufor mówi \"czekaj\"",
        "text": [
          "Rozwiązaniem jest <b>backpressure</b>. Gdy bufor socketu jest pełny, zapis blokuje się albo zwraca \"nie teraz\" (w Node <code>write()</code> zwraca false).",
          "Serwer słucha: przestaje czytać plik, aż bufor się opróżni. Nic nie piętrzy się w jego pamięci."
        ],
        "subs": { "app": "pamięć: 50 MB, pauza" },
        "metrics": [ { "label": "Pamięć serwera", "value": "50 MB" } ],
        "flows": [ "pauza" ]
      },
      {
        "title": "Najwolniejszy czytelnik ustala tempo",
        "text": [
          "Telefon Any czyta, ACK-i otwierają okno, bufor się opróżnia, a serwer czyta kolejne 64 KB. Cały łańcuch działa przy 2 MB/s, <b>od końca do końca</b>.",
          "Ten sam łańcuch dotyczy strumienia tokenów AI: wolny klient spowalnia zapisy serwera zamiast zapełniać jego pamięć."
        ],
        "takeaway": "Nigdy nie buforuj bez limitu: gdy czytelnik jest wolny, zatrzymaj piszącego.",
        "subs": { "app": "pamięć: 50 MB, stała", "buf": "jądro · ~4 MB" },
        "labels": { "b-a": "opróżniony: dalej" },
        "metrics": [ { "label": "Pamięć serwera", "value": "50 MB, stała" }, { "label": "Szybkość", "value": "2 MB/s od końca do końca" } ],
        "flows": [ "okno otwarte", "opróżniony", "kawałek", "kawałek" ]
      }
    ],
    "quiz": [
      {
        "q": "Proxy czyta z szybkiego backendu i pisze do wolnych klientów. Jego pamięć rośnie, aż się wywala. Czego brakuje?",
        "options": [
          "Większego początkowego okna TCP",
          "Backpressure: przestań czytać z backendu, gdy socket klienta jest pełny",
          "Chunked transfer encoding",
          "Więcej wątków roboczych"
        ],
        "why": "Proxy dalej przyjmuje dane, których nie może przekazać. Wstrzymanie strony czytającej, gdy strona pisząca jest pełna, trzyma pamięć w ryzach."
      }
    ]
  }
});
