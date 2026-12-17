// Polski: lessons for roadmap step 12. Translated from lessons/step12.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "rpc-vs-rest": {
    "title": "RPC kontra REST i co dokłada sieć",
    "summary": "Serwis checkout obciąża kartę przez serwis płatności; zgubiona odpowiedź i ślepe ponowienie obciążają klienta dwa razy, dopóki klucz idempotencji nie sprawi, że ponowienia są bezpieczne.",
    "nodes": {
      "style": { "label": "RPC: payments.Charge(881, 40)", "sub": "REST: POST /charges {order: 881}" },
      "checkout": { "label": "Serwis checkout", "sub": "zamówienie 881 · $40" },
      "pay": { "label": "Serwis płatności", "sub": "obciąża karty" },
      "db": { "label": "Tabela obciążeń", "sub": "pusta" }
    },
    "edges": { "c-p": "Charge", "p-c": "wynik", "p-d": "insert" },
    "steps": [
      {
        "title": "Wywołanie, które wygląda na lokalne",
        "text": [
          "Checkout musi pobrać $40 za zamówienie 881. Z <b>RPC</b> (remote procedure call) kod mówi <code>payments.Charge(881, 40)</code>, jakby funkcja żyła w tym samym programie.",
          "REST mówi to samo jako zasób: <code>POST /charges</code>. Tak czy inaczej żądanie przechodzi przez sieć."
        ],
        "metrics": [ { "label": "Wywołanie lokalne", "value": "~50 ns" }, { "label": "Wywołanie sieciowe", "value": "~2 ms" } ],
        "flows": [ "Charge", "ok" ]
      },
      {
        "title": "Odpowiedź ginie",
        "text": [
          "Tym razem płatności obciążają kartę i zapisują to, ale odpowiedź ginie w drodze powrotnej. Po 2 s <b>timeoutu</b> checkout przestaje czekać.",
          "Zgubiło się żądanie, płatności są wolne, czy zniknęła odpowiedź? Ze strony checkout te trzy przypadki wyglądają identycznie."
        ],
        "subs": { "db": "zamówienie 881: $40" },
        "metrics": [ { "label": "Timeout", "value": "2 s" } ],
        "flows": [ "Charge", "$40", "ok (zgubione)" ],
        "callout": "timeout po 2 s: obciążono czy nie?"
      },
      {
        "title": "Ślepe ponowienie obciąża dwa razy",
        "text": [
          "Checkout ponawia to samo wywołanie. Płatności nie mają jak wiedzieć, że to powtórka, więc obciążają kartę znowu.",
          "Funkcja lokalna wykonuje się raz; zdalna może wykonać się <b>zero, jeden albo dwa razy</b>. Klient płaci teraz $80."
        ],
        "subs": { "db": "zamówienie 881: $40, $40" },
        "metrics": [ { "label": "Pobrano", "value": "$80" } ],
        "flows": [ "ponów", "znowu $40", "ok" ]
      },
      {
        "title": "Klucz idempotencji czyni ponowienie bezpiecznym",
        "text": [
          "Teraz checkout wymyśla unikalny <b>klucz idempotencji</b>, 7f3c, raz na zamówienie, i wysyła go z każdą próbą.",
          "Płatności zapisują klucz razem z wynikiem. Gdy przychodzi ponowienie znów z 7f3c, zwracają zapisany wynik i nic nie pobierają."
        ],
        "subs": { "db": "7f3c → zamówienie 881: $40" },
        "labels": { "c-p": "Charge + klucz" },
        "metrics": [ { "label": "Pobrano", "value": "$40" } ],
        "flows": [ "ponów · klucz 7f3c", "7f3c był?", "ten sam wynik" ]
      },
      {
        "title": "Ponawiaj z backoffem, w ramach budżetu",
        "text": [
          "Ponowienia powinny za każdym razem czekać dłużej, około 100 ms, 200 ms, potem 400 ms z odrobiną losowości, i skończyć po 3 ponowieniach. To <b>backoff</b>.",
          "Daje to zmagającemu się serwisowi czas, by się podnieść, zamiast go dobijać."
        ],
        "takeaway": "Zdalne wywołanie może dostać timeout, paść w połowie albo wykonać się dwa razy: ustaw timeouty, ponawiaj z backoffem i rób ponowienia idempotentne.",
        "metrics": [ { "label": "Backoff", "value": "100 → 200 → 400 ms" }, { "label": "Maks. ponowień", "value": "3" } ],
        "flows": [ "próba 1", "próba 2 (+100 ms)", "ok" ]
      }
    ],
    "quiz": [
      {
        "q": "Wywołanie \"wyślij etykietę wysyłki\" dostaje timeout. Co tak naprawdę wie wywołujący?",
        "options": [
          "Etykieta nie została wysłana",
          "Etykieta została wysłana",
          "Nic na pewno: mogło się wykonać albo nie",
          "Sieć nie działa"
        ],
        "why": "Timeout mówi tylko, że odpowiedź nie przyszła na czas. Żądanie mogło zginąć, wciąż trwać albo się wykonać, a zginęła odpowiedź."
      },
      {
        "q": "Które żądanie można bezpiecznie ślepo ponowić bez klucza idempotencji?",
        "options": [
          "POST /charges (pobierz $40)",
          "GET /orders/881",
          "POST /emails (wyślij potwierdzenie)",
          "POST /transfers ($100 do Bena)"
        ],
        "why": "Odczyt zamówienia niczego nie zmienia, więc dwukrotne wykonanie jest nieszkodliwe. Obciążenia, maile i przelewy powtarzają swój efekt przy każdym wykonaniu."
      }
    ]
  },
  "grpc": {
    "title": "gRPC",
    "summary": "Serwis zamówień woła magazyn, który woła wycenę: jeden kontrakt .proto, wygenerowany kod, zwięzłe binarne wiadomości przez HTTP/2 i deadline 300 ms, który podróżuje z wywołaniem.",
    "nodes": {
      "proto": { "label": "inventory.proto", "sub": "service Inventory { rpc Reserve }", "tag": "kontrakt" },
      "order": { "label": "Serwis zamówień", "sub": "napisany w Go" },
      "inv": { "label": "Magazyn", "sub": "napisany w Javie" },
      "price": { "label": "Wycena", "sub": "napisana w Pythonie" },
      "shapes": { "label": "unary · server stream", "sub": "client stream · bidi stream" },
      "browser": { "label": "Przeglądarka Any", "sub": "shop.example" },
      "proxy": { "label": "Proxy gRPC-Web", "sub": "tłumaczy dla przeglądarek" }
    },
    "edges": { "pr-o": "stub klienta", "pr-i": "kod serwera", "o-i": "Reserve", "i-p": "GetPrice", "b-x": "gRPC-Web", "x-i": "gRPC" },
    "steps": [
      {
        "title": "Zacznij od kontraktu",
        "text": [
          "Zespoły piszą jeden <b>plik .proto</b>: serwis Inventory, jego metodę <code>Reserve</code> i dokładne pola żądania i odpowiedzi.",
          "Kompilator, <code>protoc</code>, generuje stub klienta w Go i szkielet serwera w Javie. Nikt nie pisze kodu sieciowego ręcznie."
        ],
        "metrics": [ { "label": "Języki", "value": "Go, Java, Python" } ],
        "flows": [ "generuj", "generuj" ]
      },
      {
        "title": "Wywołanie unary: binarnie przez HTTP/2",
        "text": [
          "Zamówienia wołają <code>Reserve(sku \"A-42\", qty 2)</code>. Żądanie jest zakodowane jako <b>Protobuf</b>: 8 bajtów, gdzie ten sam JSON miałby 22.",
          "Leci jako jeden stream na długo żyjącym połączeniu HTTP/2, więc setki wywołań dzielą to połączenie naraz."
        ],
        "metrics": [ { "label": "Protobuf", "value": "8 bajtów" }, { "label": "JSON", "value": "22 bajty" } ],
        "flows": [ "Reserve", "odpowiedź" ],
        "callout": "0a 04 41 2d 34 32 10 02 (8 bajtów)"
      },
      {
        "title": "Cztery kształty wywołań",
        "text": [
          "Nie każde wywołanie to jedno żądanie i jedna odpowiedź. Wycena oferuje <code>WatchPrice</code>, czyli <b>server stream</b>: jedno żądanie, potem nowa wiadomość przy każdej zmianie ceny.",
          "gRPC ma też client streamy (wiele wiadomości w górę, jedna odpowiedź) i streamy dwukierunkowe, wszystko na tym samym połączeniu HTTP/2."
        ],
        "labels": { "i-p": "WatchPrice" },
        "flows": [ "WatchPrice", "$19.90", "$18.50" ]
      },
      {
        "title": "Deadline podróżuje z wywołaniem",
        "text": [
          "Zamówienia dają całemu łańcuchowi <b>deadline</b> 300 ms. Magazyn zużywa 120 ms, potem woła wycenę z pozostałymi 180 ms.",
          "Wycena jest dziś wolna. Przy 300 ms każdy hop dostaje DEADLINE_EXCEEDED i przestaje pracować nad odpowiedzią, na którą nikt nie czeka."
        ],
        "subs": { "price": "wolna: 250 ms" },
        "labels": { "i-p": "GetPrice" },
        "metrics": [ { "label": "Deadline", "value": "300 ms" }, { "label": "Zostało dla wyceny", "value": "180 ms" } ],
        "flows": [ "300 ms", "zostało 180 ms", "DEADLINE_EXCEEDED", "DEADLINE_EXCEEDED" ]
      },
      {
        "title": "Przeglądarki potrzebują tłumacza",
        "text": [
          "Kod w przeglądarce nie może sterować ramkami i trailerami HTTP/2 tak, jak potrzebuje gRPC. Dlatego przeglądarka Any mówi <b>gRPC-Web</b> do proxy, które zamienia to na prawdziwe gRPC.",
          "gRPC-Web nie ma client streamów ani dwukierunkowych; do dwukierunkowego kanału w przeglądarce zwykle wybiera się WebSockety."
        ],
        "takeaway": "gRPC: kontrakt .proto, wygenerowany kod, binarne wiadomości na HTTP/2, deadline'y, które się propagują.",
        "flows": [ "gRPC-Web", "gRPC", "odpowiedź" ]
      }
    ],
    "quiz": [
      {
        "q": "Gateway woła serwis A z deadline'em 500 ms. A pracuje 350 ms, potem woła B. Ile może trwać B, zanim deadline minie?",
        "options": [ "500 ms", "Około 150 ms", "350 ms", "Bez limitu: B ma własny deadline" ],
        "why": "Deadline to punkt w czasie wspólny dla całego łańcucha. Gdy wołane jest B, zostaje tylko 150 ms."
      },
      {
        "q": "Dlaczego strona WWW używa gRPC-Web przez proxy zamiast wołać serwer gRPC bezpośrednio?",
        "options": [
          "Przeglądarki nie umieją wysyłać danych binarnych",
          "API przeglądarki nie dają niskopoziomowej kontroli nad HTTP/2 (ramki, trailery), której potrzebuje gRPC",
          "gRPC działa tylko przez UDP",
          "Protobufu nie da się parsować w JavaScripcie"
        ],
        "why": "fetch i XHR ukrywają ramkowanie i trailery HTTP/2. Proxy tłumaczy format przyjazny przeglądarce na natywne gRPC."
      }
    ]
  },
  "protobuf-thrift": {
    "title": "Schematy, które ewoluują: Protobuf kontra Thrift",
    "summary": "Podczas rolling deployu v1 i v2 dwóch serwisów wymieniają wiadomości o zamówieniach; numerowane pola pozwalają staremu i nowemu kodowi czytać się nawzajem, dopóki ktoś nie użyje numeru ponownie.",
    "nodes": {
      "schema": { "label": "order.proto", "sub": "id = 1 · qty = 2", "tag": "schemat" },
      "cart": { "label": "Serwis koszyka", "sub": "v1" },
      "ship": { "label": "Wysyłka", "sub": "v1" },
      "cartOld": { "label": "Serwis koszyka", "sub": "v1, stara instancja" },
      "shipNew": { "label": "Wysyłka", "sub": "v2, świeżo wdrożona" },
      "thrift": { "label": "Thrift: 1: string id", "sub": "kodowanie i transport osobno" }
    },
    "edges": { "c-s": "wiadomość Order", "o-n": "Order (v1)" },
    "steps": [
      {
        "title": "Na kablu są numery, nie nazwy",
        "text": [
          "Koszyk wysyła Wysyłce zamówienie. Jego schemat, napisany w <b>IDL</b> (interface definition language), daje każdemu polu numer: id = 1, qty = 2.",
          "To te numery, nie nazwy, idą na kabel z każdą wartością. Ten drobny szczegół pozwala bezpiecznie zmieniać schemat."
        ],
        "flows": [ "1:\"881\" 2:3" ],
        "callout": "pole 1 = id \"881\", pole 2 = qty 3"
      },
      {
        "title": "Nowy piszący, stary czytający: pomiń, czego nie znasz",
        "text": [
          "Rolling deploy najpierw dociera do Koszyka. v2 dodaje <code>gift_note = 3</code> i je wysyła.",
          "Wysyłka to wciąż v1 i nigdy nie słyszała o polu 3. Każde pole niesie swój typ i długość, więc v1 po prostu je pomija: to <b>nieznane pole</b>, nie błąd."
        ],
        "subs": { "schema": "id = 1 · qty = 2 · gift_note = 3", "cart": "v2" },
        "metrics": [ { "label": "v2 → v1", "value": "działa" } ],
        "flows": [ "1 · 2 · 3:\"Happy b-day\"" ],
        "callout": "pole 3? nieznane: pomiń 13 bajtów"
      },
      {
        "title": "Stary piszący, nowy czytający: użyj domyślnej",
        "text": [
          "Tymczasem jeszcze niezaktualizowana instancja Koszyka wysyła zamówienie v1 do nowej Wysyłki v2.",
          "Brakuje pola 3, więc v2 czyta <b>wartość domyślną</b>, pusty liścik. Oba kierunki działają, więc obie wersje mogą chodzić obok siebie przez cały deploy."
        ],
        "metrics": [ { "label": "v2 → v1", "value": "działa" }, { "label": "v1 → v2", "value": "działa" } ],
        "flows": [ "1 · 2" ],
        "callout": "brak gift_note → \"\""
      },
      {
        "title": "Nigdy nie używaj numeru ponownie",
        "text": [
          "Później ktoś usuwa qty i daje jego numer 2 nowemu polu tekstowemu, coupon. Stara Wysyłka wciąż myśli, że pole 2 to qty.",
          "Teraz \"SAVE10\" przychodzi tam, gdzie powinna być liczba: parsowanie pada albo dane są po cichu złe. Poprawka to <code>reserved 2;</code> i świeży numer, <b>coupon = 4</b>."
        ],
        "subs": { "schema": "id = 1 · coupon = 2 (ponownie!)" },
        "metrics": [ { "label": "Ponowny numer", "value": "zepsute" } ],
        "flows": [ "2:\"SAVE10\"" ],
        "callout": "pole 2 to powinno być qty: zły typ"
      },
      {
        "title": "Thrift: te same zasady, więcej pokręteł",
        "text": [
          "Apache Thrift używa tego samego pomysłu: <code>1: string id</code>, <code>2: i32 qty</code>. Dodawaj pola swobodnie, nigdy nie przenumerowuj ani nie używaj ponownie.",
          "Różnica: Thrift pozwala wybrać <b>kodowanie</b> (binary, compact, JSON) i transport osobno. Protobuf ma jeden format binarny, zwykle niesiony przez gRPC."
        ],
        "takeaway": "Numerowane pola pozwalają staremu i nowemu kodowi rozmawiać: dodawaj pola, nigdy nie używaj ponownie ani nie przenumerowuj.",
        "subs": { "schema": "id = 1 · reserved 2 · gift_note = 3 · coupon = 4" },
        "labels": { "c-s": "Thrift compact" },
        "flows": [ "compact" ]
      }
    ],
    "quiz": [
      {
        "q": "Pole 5 \"discount\" nie jest już potrzebne. Jaka zmiana schematu jest bezpieczna?",
        "options": [
          "Usuń je i daj numer 5 następnemu nowemu polu",
          "Usuń je i oznacz 5 jako reserved",
          "Przenumeruj późniejsze pola, żeby zamknąć dziurę",
          "Zmień nazwę i używaj numeru 5 w nowym znaczeniu"
        ],
        "why": "Stary kod wciąż działający może wysyłać albo oczekiwać pola 5. Zarezerwowanie go nie pozwala nikomu nadać numerowi nowego znaczenia."
      },
      {
        "q": "Serwis v1 dostaje wiadomość z polem 9, dodanym w v2. Co się dzieje?",
        "options": [
          "Parsowanie kończy się błędem",
          "v1 pomija pole 9 i czyta resztę",
          "v1 czyta pole 9 jako swoje ostatnie znane pole",
          "Nadawca jest proszony o ponowne wysłanie w formacie v1"
        ],
        "why": "Każde pole niesie swój numer i typ, więc czytający wie, jak długie jest nieznane pole, i je przeskakuje."
      }
    ]
  }
});
