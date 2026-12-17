// Polski: lessons for roadmap step 1. Translated from lessons/step01.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "frames-mac": {
    "title": "Ramki i adresy MAC",
    "summary": "Trzy urządzenia dzielą jedno łącze: każda ramka trafia do wszystkich, a każde zatrzymuje tylko ramki zaadresowane do własnego MAC (albo na adres broadcast).",
    "nodes": {
      "ana": { "label": "Ana", "sub": "a4:5e:60:01:02:03" },
      "ben": { "label": "Ben", "sub": "f0:18:98:0b:0c:0d" },
      "prn": { "label": "Drukarka", "sub": "00:1b:a9:44:55:66" },
      "seg": { "label": "Wspólne łącze", "sub": "jeden segment" },
      "fmt": { "label": "Header ramki", "sub": "do MAC · od MAC · typ" }
    },
    "edges": {},
    "steps": [
      {
        "title": "Trzech sąsiadów na jednym łączu",
        "text": [
          "Laptop Any, laptop Bena i drukarka dzielą jedno łącze: jeden kanał Wi-Fi albo stary hub Ethernet. Cokolwiek jedno z nich wyśle, odbierają wszyscy.",
          "Każda karta sieciowa ma 48-bitową nazwę sprzętową, swój <b>adres MAC</b>, zapisywany jako sześć par hex."
        ],
        "metrics": [ { "label": "Rozmiar MAC", "value": "48 bitów" }, { "label": "Możliwe MAC", "value": "≈ 281 bln" } ]
      },
      {
        "title": "Ramka mówi, dla kogo jest",
        "text": [
          "Ana wysyła Benowi wiadomość. Jej karta wkłada ją do <b>ramki</b>, której header zaczyna się od docelowego MAC (Bena), potem źródłowego MAC (jej).",
          "Adresy IP nie są tu używane: na jednym łączu nazwami są MAC-i."
        ],
        "flows": [ "do f0:18:98…" ],
        "callout": "do f0:18:98:0b:0c:0d · od a4:5e:60:01:02:03"
      },
      {
        "title": "Słyszą wszyscy, zatrzymuje tylko Ben",
        "text": [
          "Ramka dociera do Bena i do drukarki. Każda karta porównuje docelowy MAC z własnym.",
          "U Bena się zgadza, więc karta przekazuje ramkę w górę. U drukarki nie, więc po cichu ją <b>odrzuca</b>."
        ],
        "takeaway": "Na wspólnym łączu każdy odbiera każdą ramkę; MAC decyduje, kto ją zatrzyma.",
        "subs": { "prn": "nie moja · odrzucona" },
        "flows": [ "zgodny", "nie moja" ]
      },
      {
        "title": "Ben odpowiada",
        "text": [
          "Ben odpowiada z zamienionymi adresami: do MAC Any, od swojego. Drukarka tę też odrzuca.",
          "Łącze łączy tylko <b>sąsiadów</b>: żeby dotrzeć gdzieś poza nie, ramki idą do routera, o czym później."
        ],
        "subs": { "prn": "00:1b:a9:44:55:66" },
        "flows": [ "do a4:5e:60…", null ],
        "callout": "do a4:5e:60:01:02:03 · od f0:18:98:0b:0c:0d"
      },
      {
        "title": "Broadcast: ramka dla wszystkich",
        "text": [
          "Czasem Ana nie wie, kogo zapytać, więc wysyła na MAC <b>broadcast</b> <code>ff:ff:ff:ff:ff:ff</code>.",
          "Każda karta na łączu zatrzymuje tę ramkę. Szukanie MAC routera (ARP) i dostawanie adresu (DHCP) zaczynają się właśnie tak."
        ],
        "takeaway": "MAC unicast: zatrzymuje go jedna karta. Broadcast ff:ff:ff:ff:ff:ff: zatrzymuje każda karta.",
        "subs": { "prn": "broadcast · zatrzymana" },
        "flows": [ "do ff:ff:ff:ff:ff:ff", null, null ],
        "callout": "do ff:ff:ff:ff:ff:ff · od a4:5e:60:01:02:03"
      }
    ],
    "quiz": [
      {
        "q": "Na wspólnym kanale Wi-Fi ramka do MAC Bena trafia też do drukarki. Co robi karta drukarki?",
        "options": [
          "Przekazuje ją Benowi",
          "Porównuje docelowy MAC, widzi, że nie jej, i ją odrzuca",
          "Odpowiada ramką błędu",
          "Zatrzymuje ją, bo każde urządzenie zatrzymuje każdą ramkę"
        ],
        "why": "Każda karta na wspólnym łączu odbiera każdą ramkę, ale w górę przekazuje tylko ramki dla własnego MAC albo broadcast."
      },
      {
        "q": "Który docelowy MAC sprawia, że każde urządzenie na łączu zatrzyma ramkę?",
        "options": [ "00:00:00:00:00:00", "Własny MAC nadawcy", "ff:ff:ff:ff:ff:ff" ],
        "why": "Same jedynki, ff:ff:ff:ff:ff:ff, to adres broadcast: przyjmuje go każda karta na łączu."
      }
    ]
  },
  "error-detection": {
    "title": "Wyłapywanie błędów bitów",
    "summary": "Szum odwraca bit w ramce Any; CRC-32 na końcu ramki przestaje się zgadzać, więc karta Bena ją odrzuca, a TCP wysyła ją ponownie.",
    "nodes": {
      "ana": { "label": "Ana", "sub": "wysyła 1500 B" },
      "wire": { "label": "Kabel", "sub": "niesie bity" },
      "ben": { "label": "Ben", "sub": "sprawdza każdą ramkę" },
      "noise": { "label": "Szum", "sub": "silnik obok" },
      "tcp": { "label": "TCP", "sub": "transport Any" },
      "par": { "label": "Bit parzystości (zabawka)", "sub": "1011 0010 → 4 jedynki → parzystość 0" }
    },
    "edges": { "a-w": "ramka", "w-b": "ramka", "n-w": "odwraca 1 bit", "t-a": "ponów" },
    "steps": [
      {
        "title": "Bity mogą dotrzeć złe",
        "text": [
          "Ana wysyła Benowi ramkę 1500 bajtów: 12 000 bitów jako napięcia albo fale radiowe. Zakłócenia mogą po drodze zmienić 1 w 0.",
          "Odbiorca potrzebuje taniego sposobu, żeby to zauważyć: <b>wykrywania błędów</b>."
        ],
        "metrics": [ { "label": "Ramka", "value": "12 000 bitów" } ],
        "flows": [ "ramka", null ]
      },
      {
        "title": "Nadawca dodaje CRC",
        "text": [
          "Przed wysłaniem karta Any przepuszcza całą ramkę przez stały wzór, <b>CRC-32</b>, i dokleja 4-bajtowy wynik jako ostatnie pole ramki (FCS).",
          "Karta Bena policzy ten sam wzór na tym, co odbierze."
        ],
        "metrics": [ { "label": "Pole kontrolne", "value": "4 B" }, { "label": "Narzut", "value": "0,3%" } ],
        "flows": [ "dane + CRC" ],
        "callout": "CRC-32 = 8f3a21c4 (przykład)"
      },
      {
        "title": "Szum odwraca jeden bit",
        "text": [
          "W połowie kabla seria elektrycznego <b>szumu</b> zmienia bit 6341 z 1 na 0.",
          "Na kablu nic tego nie widać. Ramka wciąż wygląda jak normalna ramka."
        ],
        "flows": [ "ramka", "zap", "uszkodzona" ]
      },
      {
        "title": "Kontrola nie przechodzi: odrzuć",
        "text": [
          "Karta Bena liczy CRC z otrzymanej ramki: <code>1b07e95d</code>, a nie <code>8f3a21c4</code>. Niezgodność.",
          "Karta nie próbuje jej naprawiać; po prostu ją <b>odrzuca</b>. Ethernet nie odsyła żadnej skargi."
        ],
        "takeaway": "Łącza wykrywają błędy i wyrzucają ramkę; nie naprawiają jej.",
        "subs": { "ben": "zły CRC · odrzucona" },
        "metrics": [ { "label": "Ramka", "value": "odrzucona" } ],
        "flows": [ "uszkodzona" ],
        "callout": "jest 1b07e95d ≠ 8f3a21c4"
      },
      {
        "title": "Wyższa warstwa wysyła ponownie",
        "text": [
          "TCP Any nigdy nie dostaje potwierdzenia tych danych. Po timeoucie <b>wysyła ponownie</b>, w zupełnie nowej ramce ze świeżym CRC.",
          "Ta kopia dociera czysta i przechodzi kontrolę."
        ],
        "subs": { "ben": "CRC ok · zatrzymana" },
        "metrics": [ { "label": "Ramka", "value": "dostarczona" } ],
        "flows": [ "ponów", "ramka", "CRC ok" ]
      },
      {
        "title": "Czemu nie jeden bit parzystości?",
        "text": [
          "Najprostsza kontrola to <b>bit parzystości</b>: policz jedynki. Odwróć dwa bity, np. 0→1 i 1→0, a liczba to nadal cztery, więc parzystość mówi \"w porządku\".",
          "CRC-32 łapie każdą serię błędów do 32 bitów i prawie wszystkie inne."
        ],
        "takeaway": "CRC jest tani, łapie typowe błędy i kosztuje tylko 4 bajty na ramkę.",
        "subs": { "par": "1011 0010 → 1101 0010: wciąż 4 jedynki → przechodzi!" },
        "metrics": [ { "label": "Parzystość", "value": "nie widzi 2 zmian" }, { "label": "CRC-32", "value": "łapie je" } ]
      }
    ],
    "quiz": [
      {
        "q": "Karta Ethernet Bena dostaje ramkę, której CRC się nie zgadza. Co dalej dzieje się w warstwie łącza?",
        "options": [
          "Odwraca bity, aż CRC się zgodzi",
          "Odrzuca ramkę; wyższa warstwa (jak TCP) musi to zauważyć i wysłać ponownie",
          "Prosi kartę Any o ponowne wysłanie tej ramki",
          "Przekazuje ramkę w górę z ostrzeżeniem"
        ],
        "why": "Ethernet tylko wykrywa błędy: zła ramka jest wyrzucana. Naprawę zostawia protokołom wyżej, np. TCP."
      },
      {
        "q": "Szum odwraca dokładnie dwa bity w jednym bajcie. Która kontrola na pewno to zauważy?",
        "options": [ "Bit parzystości", "CRC-32", "Żadna" ],
        "why": "Dwie zmiany zostawiają liczbę jedynek tak samo parzystą lub nieparzystą, więc parzystość ich nie widzi. CRC-32 wykrywa wszystkie serie do 32 bitów."
      }
    ]
  },
  "wifi-taking-turns": {
    "title": "Wi-Fi: na zmianę w powietrzu",
    "summary": "Kawiarnia pełna laptopów dzieli jeden kanał Wi-Fi: każde radio słucha, czeka losowy backoff i oczekuje ACK, a im więcej laptopów mówi, tym mniej dostaje każdy.",
    "nodes": {
      "ap": { "label": "Access point kawiarni", "sub": "jeden kanał" },
      "ana": { "label": "Ana", "sub": "chce wysłać" },
      "ben": { "label": "Ben", "sub": "chce wysłać" },
      "crowd": { "label": "Jeszcze 18 laptopów", "sub": "wszystkie na jednym kanale" },
      "wall": { "label": "Gruba ściana", "sub": "Ana i Ben się nie słyszą" }
    },
    "edges": { "a-ap": "ramka", "ap-a": "ACK", "b-ap": "ramka", "c-ap": "ramki" },
    "steps": [
      {
        "title": "Jeden kanał, jeden mówca naraz",
        "text": [
          "Dwadzieścia laptopów w kawiarni dzieli jeden kanał Wi-Fi. Jeśli dwa nadają naraz, sygnały nakładają się w access poincie i obie ramki to śmieci: <b>kolizja</b>.",
          "Radia muszą więc nadawać na zmianę."
        ],
        "metrics": [ { "label": "Laptopy", "value": "20" }, { "label": "Kanały", "value": "1 wspólny" } ],
        "flows": [ "ramka", "ramka" ],
        "callout": "dwa sygnały naraz → śmieci"
      },
      {
        "title": "Słuchaj, zanim zaczniesz mówić",
        "text": [
          "Własny sygnał radia jest dużo głośniejszy od cudzych, więc podczas nadawania nie usłyszy kolizji. Wi-Fi próbuje jej więc uniknąć.",
          "Pierwsza zasada: <b>carrier sense</b>. Ben nadaje, więc Ana słyszy zajęty kanał i czeka."
        ],
        "subs": { "ana": "kanał zajęty · czeka", "ben": "nadaje" },
        "flows": [ "ramka Bena" ]
      },
      {
        "title": "Potem odczekaj losowy backoff",
        "text": [
          "Gdy kanał cichnie, wszyscy czekający wskoczyliby naraz. Każdy losuje więc <b>losowy backoff</b>: liczbę 9-µs slotów do odliczenia.",
          "Ana losuje 3 sloty, Ben 7. Odliczanie Any kończy się pierwsze, więc ona nadaje; Ben ją słyszy i wstrzymuje swoje."
        ],
        "subs": { "ana": "backoff 3 sloty · nadaje", "ben": "backoff 7 slotów · stoi" },
        "metrics": [ { "label": "Ana", "value": "3 × 9 µs" }, { "label": "Ben", "value": "7 × 9 µs" } ],
        "flows": [ "ramka Any" ]
      },
      {
        "title": "ACK potwierdza, że doszło",
        "text": [
          "Skoro nikt nie słyszy kolizji, access point odpowiada na każdą dobrą ramkę krótkim <b>ACK</b>.",
          "Brak ACK oznacza \"pewnie kolizja\": Ana nadaje ponownie po dłuższym losowym czekaniu (okno backoffu się podwaja, 15 → 31 → 63 sloty)."
        ],
        "takeaway": "CSMA/CA: słuchaj, odczekaj losowy backoff, nadaj, czekaj na ACK.",
        "subs": { "ana": "jest ACK · gotowe" },
        "flows": [ "ramka", "ACK" ]
      },
      {
        "title": "Problem ukrytego węzła",
        "text": [
          "Ana i Ben siedzą po dwóch stronach grubej ściany. Oboje słyszą access point, ale nie siebie nawzajem.",
          "Każde słyszy cichy kanał i nadaje; ramki zderzają się w access poincie. To <b>problem ukrytego węzła</b>. Opcjonalna wymiana RTS/CTS prosi access point, żeby najpierw zarezerwował powietrze."
        ],
        "subs": { "ana": "cisza · nadaje", "ben": "cisza · nadaje" },
        "flows": [ "ramka", "ramka" ],
        "callout": "kolizja: żadne nie dostaje ACK"
      },
      {
        "title": "Więcej mówców, mniej dla każdego",
        "text": [
          "Gdy wszystkie 20 laptopów jest zajętych, więcej czasu antenowego idzie na backoff, kolizje i ponowienia. Łącze o nominalnych 300 Mbit/s może dać ~150 Mbit/s łącznie, czyli około 7 Mbit/s na laptop (z grubsza).",
          "Powietrze jest <b>wspólne</b>: każdy nowy mówca spowalnia pozostałych."
        ],
        "takeaway": "Szybkość Wi-Fi to wspólny czas antenowy: im więcej radiów mówi, tym mniejszy udział każdego.",
        "subs": { "ana": "czeka na kolej", "ben": "czeka na kolej" },
        "metrics": [ { "label": "Nominalnie", "value": "300 Mbit/s" }, { "label": "Realnie razem", "value": "~150 Mbit/s" }, { "label": "Na laptop", "value": "~7 Mbit/s" } ],
        "flows": [ "ramki", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Dlaczego Wi-Fi potrzebuje ACK dla każdej ramki, a klasyczny kablowy Ethernet nie?",
        "options": [
          "Ramki radiowe nie mają CRC",
          "Nadające radio nie słyszy kolizji, więc potrzebuje potwierdzenia od odbiorcy",
          "ACK-i przyspieszają Wi-Fi",
          "Kablowy Ethernet nigdy nie ma błędów"
        ],
        "why": "Podczas nadawania własny sygnał radia zagłusza inne, więc nie wykryje kolizji. ACK (albo jego brak) to sposób, by się o niej dowiedzieć."
      },
      {
        "q": "Dwa laptopy czekały na zajęty kanał. Po co każdy odlicza losową liczbę slotów przed nadawaniem?",
        "options": [
          "Żeby nie zacząć obu w chwili, gdy kanał ucichnie",
          "Żeby oszczędzać baterię",
          "Żeby access point mógł wybrać kanał"
        ],
        "why": "Bez losowego backoffu każde czekające radio nadałoby w tej samej chwili i doszłoby do kolizji. Różne losowe czekanie je rozkłada."
      }
    ]
  }
});
