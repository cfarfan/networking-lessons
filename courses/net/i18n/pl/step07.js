// Polski: lessons for roadmap step 7. Translated from lessons/step07.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "retransmission": {
    "title": "Zgubione pakiety i retransmisja",
    "summary": "Laptop Any wysyła pięć segmentów, a trzeci ginie: odbiorca ciągle prosi o 3, timer się kończy, a jedno ponowienie wypełnia dziurę.",
    "nodes": {
      "snd": { "label": "Laptop Any", "sub": "wysyła plik" },
      "rcv": { "label": "Serwer", "sub": "198.51.100.20", "tag": "serwer" },
      "s1": { "label": "1" }, "s2": { "label": "2" }, "s3": { "label": "3" }, "s4": { "label": "4" }, "s5": { "label": "5" },
      "r1": { "label": "1" }, "r2": { "label": "2" }, "r3": { "label": "3" }, "r4": { "label": "4" }, "r5": { "label": "5" }
    },
    "edges": { "data": "segmenty", "ack": "ACK-i" },
    "groups": { "sbuf": "Nadawca: kopie do potwierdzenia", "rbuf": "Odbiorca: co już doszło" },
    "steps": [
      {
        "title": "Wyślij, zachowaj kopię, czekaj na ACK",
        "text": [
          "Ana wysyła plik jako pięć segmentów (w skali zabawki). TCP trzyma kopię każdego, dopóki odbiorca nie potwierdzi go <b>potwierdzeniem</b> (ACK).",
          "W naszej uproszczonej numeracji \"ACK n\" znaczy \"mam wszystko przed n; wyślij teraz n\"."
        ],
        "metrics": [ { "label": "Wysłane", "value": "5 segmentów" }, { "label": "RTT", "value": "100 ms" } ],
        "flows": [ "1–5" ]
      },
      {
        "title": "Segment 3 ginie",
        "text": [
          "Zajęty router po drodze odrzuca segment 3. Segmenty 1, 2, 4 i 5 docierają.",
          "Odbiorca ma teraz <b>dziurę</b>: nie może oddać aplikacji 4 i 5 przed 3, więc je przetrzymuje."
        ],
        "metrics": [ { "label": "Brakuje", "value": "segmentu 3" } ],
        "flows": [ "1", "2", "3 zgubiony", "4", "5" ]
      },
      {
        "title": "Odbiorca ciągle prosi o 3",
        "text": [
          "Po 1 i 2 odbiorca odpowiada ACK 2, potem ACK 3. Gdy przychodzą 4 i 5, może tylko powtórzyć ACK 3: dwa <b>zduplikowane ACK-i</b>.",
          "Nadawca może teraz wyrzucić kopie 1 i 2. Wciąż trzyma 3, 4 i 5."
        ],
        "flows": [ "ACK 2", "ACK 3", "ACK 3 (dup)", "ACK 3 (dup)" ],
        "callout": "ACK 3, ACK 3, ACK 3… gdzie jest 3?"
      },
      {
        "title": "Timer się kończy",
        "text": [
          "Każdy wysłany segment uruchamia <b>retransmission timeout</b> (RTO). TCP ustawia go z mierzonego RTT plus margines na jego wahania; tu przykładowe 300 ms przy RTT 100 ms.",
          "Żaden ACK powyżej 3 nie przychodzi na czas, więc timer się odpala."
        ],
        "subs": { "snd": "timer dla 3 minął" },
        "metrics": [ { "label": "Zmierzone RTT", "value": "100 ms" }, { "label": "RTO (przykład)", "value": "300 ms" } ]
      },
      {
        "title": "Wyślij 3 ponownie; jeden ACK pokrywa wszystko",
        "text": [
          "Nadawca wysyła segment 3 ponownie ze swojej kopii. Odbiorca wypełnia dziurę, oddaje aplikacji 1 do 5 i odpowiada ACK 6.",
          "Ten jeden <b>skumulowany ACK</b> potwierdza 3, 4 i 5 naraz."
        ],
        "subs": { "snd": "wszystkie 5 potwierdzone" },
        "labels": { "data": "ponów 3" },
        "metrics": [ { "label": "Dostarczone", "value": "5 z 5" }, { "label": "Ponowienia", "value": "1" } ],
        "flows": [ "znowu 3", "ACK 6" ]
      },
      {
        "title": "Szybciej: trzy duplikaty, ponów teraz",
        "text": [
          "W dłuższym transferze przyszłyby segmenty 6 i 7 i przyniosły dwa kolejne ACK 3. Po <b>trzech zduplikowanych ACK-ach</b> TCP od razu wysyła ponownie, bez czekania na timer: to fast retransmit.",
          "Przy tylko pięciu segmentach były tylko dwa duplikaty, więc musiał to zrobić timer."
        ],
        "takeaway": "Trzymaj kopie, czekaj na ACK-i, ponawiaj po timeoucie albo po 3 zduplikowanych ACK-ach.",
        "flows": [ "dup ACK 3", "ponów 3" ],
        "callout": "3 zduplikowane ACK-i → ponów teraz, bez timeoutu"
      }
    ],
    "quiz": [
      {
        "q": "Nadawca wysyła segmenty 1–10, a segment 4 ginie. Wszystko inne dociera. Co odbiorca odsyła po dotarciu segmentu 7 (\"ACK n = wyślij teraz n\")?",
        "options": [ "ACK 8", "ACK 4", "ACK 7", "Nic, dopóki nie dotrze 4" ],
        "why": "ACK-i są skumulowane: odbiorca może potwierdzić tylko do pierwszej dziury, więc każdy segment po stracie wywołuje kolejne ACK 4."
      },
      {
        "q": "Dlaczego TCP opiera timeout retransmisji na mierzonym RTT zamiast na stałej 1 sekundzie?",
        "options": [
          "Stała wartość jest za wolna na krótkich ścieżkach i ponawia za wcześnie na długich",
          "RFC zabrania okrągłych liczb",
          "Żeby odbiorca mógł powiedzieć nadawcy, ile czekać"
        ],
        "why": "Ścieżki mają od 1 ms do setek ms. Timeout śledzący prawdziwe RTT reaguje szybko i nie odpala się, gdy ACK-i są jeszcze w drodze."
      }
    ]
  },
  "sliding-window": {
    "title": "Przesuwane okna",
    "summary": "Wysyłanie jednego segmentu na RTT zostawia łącze 100 Mbit/s prawie bezczynne; okno segmentów w locie to naprawia, a okno ÷ RTT wyznacza limit prędkości.",
    "nodes": {
      "snd": { "label": "Nadawca", "sub": "duży plik", "tag": "serwer" },
      "rcv": { "label": "Odbiorca", "sub": "laptop Any" },
      "c1": { "label": "1" }, "c2": { "label": "2" }, "c3": { "label": "3" }, "c4": { "label": "4" },
      "c5": { "label": "5" }, "c6": { "label": "6" }, "c7": { "label": "7" }, "c8": { "label": "8" }
    },
    "edges": { "data": "łącze 100 Mbit/s", "ack": "ACK-i" },
    "groups": { "w1": "okno = 4", "w2": "okno = 4, przesunięte o 2" },
    "steps": [
      {
        "title": "Stop-and-wait: jeden segment na RTT",
        "text": [
          "Najprostszy niezawodny nadawca wysyła jeden segment (1460 bajtów), potem czeka na jego ACK przed następnym. To <b>stop-and-wait</b>.",
          "Przy RTT 100 ms przenosi 1460 bajtów co 100 ms: około 0,12 Mbit/s."
        ],
        "metrics": [ { "label": "RTT", "value": "100 ms" }, { "label": "Przepustowość", "value": "0,12 Mbit/s" } ],
        "flows": [ "1", "ACK" ]
      },
      {
        "title": "Łącze stoi bezczynnie 99,9% czasu",
        "text": [
          "Wystawienie 1460 bajtów na łącze 100 Mbit/s trwa około 0,12 ms. Potem łącze stoi <b>bezczynnie</b> przez resztę 100-ms RTT.",
          "Wąskim gardłem nie jest łącze. Jest nim czekanie."
        ],
        "subs": { "snd": "czeka na ACK…" },
        "metrics": [ { "label": "Łącze zajęte", "value": "0,1%" }, { "label": "Łącze wolne", "value": "99,9%" } ],
        "flows": [ "2" ]
      },
      {
        "title": "Okno: wiele segmentów w locie",
        "text": [
          "<b>Przesuwane okno</b> (sliding window) pozwala nadawcy mieć w locie kilka niepotwierdzonych segmentów. Przy oknie 4 (przykład) segmenty 1–4 wychodzą jeden za drugim.",
          "Nadawca czeka dopiero, gdy wszystkie 4 są wysłane, a żaden nie jest jeszcze potwierdzony."
        ],
        "subs": { "snd": "4 w locie" },
        "metrics": [ { "label": "W locie", "value": "4 segmenty" } ],
        "flows": [ "1–4" ]
      },
      {
        "title": "Każdy ACK przesuwa okno",
        "text": [
          "Wracają ACK-i dla 1 i 2, więc okno <b>przesuwa się</b> o dwa: segmenty 5 i 6 mogą wyjść od razu.",
          "Okno zawsze obejmuje najstarszy niepotwierdzony segment plus kilka następnych."
        ],
        "subs": { "snd": "3–6 w locie" },
        "flows": [ "ACK 1, 2", "5, 6" ]
      },
      {
        "title": "Limit prędkości: okno ÷ RTT",
        "text": [
          "Na jedno RTT wychodzi najwyżej jedno okno, więc <b>przepustowość ≤ okno ÷ RTT</b>. Klasyczne okno 64 KB przy 100 ms daje 640 KB/s, około 5 Mbit/s.",
          "To jest limit nawet na łączu 100 Mbit/s."
        ],
        "takeaway": "Przepustowość ≤ okno ÷ RTT, niezależnie od szybkości łącza.",
        "subs": { "snd": "okno 64 KB" },
        "metrics": [ { "label": "Okno", "value": "64 KB" }, { "label": "Przepustowość", "value": "~5 Mbit/s" } ],
        "flows": [ "64 KB", "ACK-i" ]
      },
      {
        "title": "Zapełnienie łącza wymaga większego okna",
        "text": [
          "Żeby zapełnić 100 Mbit/s przy RTT 100 ms, w locie musi być 1,25 MB. Pole okna w TCP ma 16 bitów (maks. 64 KB), więc opcja <b>window scale</b> je mnoży, do około 1 GB.",
          "Nowoczesne systemy włączają ją domyślnie."
        ],
        "takeaway": "Okno ≥ szybkość łącza × RTT, inaczej łącze czeka.",
        "subs": { "snd": "okno 1,25 MB" },
        "metrics": [ { "label": "Okno", "value": "1,25 MB" }, { "label": "Przepustowość", "value": "100 Mbit/s" } ],
        "flows": [ "1,25 MB", "ACK-i" ]
      }
    ],
    "quiz": [
      {
        "q": "Transfer używa okna 32 KB na ścieżce z RTT 200 ms. Jaka jest mniej więcej jego maksymalna prędkość?",
        "options": [ "160 KB/s (około 1,3 Mbit/s)", "32 KB/s", "6,4 MB/s", "Taka, jak szybkość łącza" ],
        "why": "Jedno okno na RTT: 32 KB ÷ 0,2 s = 160 KB/s, niezależnie od tego, jak szybkie jest łącze."
      },
      {
        "q": "Co sprawia, że stop-and-wait jest wolny na długiej ścieżce?",
        "options": [
          "Segmenty są za duże",
          "Nadawca po każdym segmencie stoi bezczynnie przez całe RTT",
          "ACK-i są większe niż dane"
        ],
        "why": "Wysyłanie trwa ułamek milisekundy; reszta każdego RTT to czekanie. Okno wypełnia to czekanie kolejnymi segmentami."
      }
    ]
  },
  "flow-control": {
    "title": "Kontrola przepływu: nie zalewaj odbiorcy",
    "summary": "Szybki serwer wysyła duży plik do wolnej aplikacji na telefonie: telefon ogłasza, ile ma wolnego bufora, a przy zerze serwer się zatrzymuje i sonduje.",
    "nodes": {
      "srv": { "label": "Serwer", "sub": "umie 50 MB/s", "tag": "serwer" },
      "buf": { "label": "Bufor odbioru", "sub": "0 z 64 KB zajęte", "tag": "TCP" },
      "app": { "label": "Aplikacja podcastów", "sub": "czyta powoli" },
      "probe": { "label": "Sonda okna", "sub": "1 bajt: \"nadal zero?\"" }
    },
    "edges": { "data": "dane", "ack": "ACK", "read": "aplikacja czyta" },
    "groups": { "ph": "Telefon Any" },
    "steps": [
      {
        "title": "Szybki nadawca, wolny czytelnik",
        "text": [
          "Serwer wysyła na telefon Any podcast 200 MB. Przychodzące dane czekają w <b>buforze odbioru</b> telefonu, aż aplikacja je przeczyta.",
          "Aplikacja jest zajęta i czyta tylko po 16 KB. Bufor mieści 64 KB."
        ],
        "metrics": [ { "label": "Bufor", "value": "64 KB" }, { "label": "Wolne", "value": "64 KB" } ],
        "flows": [ "dane", "16 KB" ]
      },
      {
        "title": "Każdy ACK mówi, ile zostało miejsca",
        "text": [
          "Każdy ACK niesie <b>okno odbioru</b> (rwnd): wolne miejsce w buforze. Nadawca nigdy nie ma w locie więcej niepotwierdzonych danych.",
          "Dane się piętrzą: 40 KB zajęte, więc rwnd = 24 KB."
        ],
        "subs": { "buf": "40 z 64 KB zajęte" },
        "labels": { "ack": "ACK, rwnd" },
        "metrics": [ { "label": "Wolne", "value": "24 KB" } ],
        "flows": [ "dane", "rwnd 24 KB" ]
      },
      {
        "title": "Bufor pełny: rwnd = 0",
        "text": [
          "Bufor się zapełnia. Telefon ACK-uje z rwnd = 0, czyli <b>zerowym oknem</b>: \"stop, nie mam miejsca\".",
          "Serwer robi pauzę. Nic nie ginie; bajty po prostu czekają u nadawcy."
        ],
        "subs": { "buf": "64 z 64 KB zajęte", "srv": "pauza" },
        "metrics": [ { "label": "Wolne", "value": "0 KB" }, { "label": "Wysyłanie", "value": "pauza" } ],
        "flows": [ "rwnd 0" ]
      },
      {
        "title": "Aplikacja czyta; okno się otwiera",
        "text": [
          "Aplikacja czyta 16 KB. Telefon wysyła <b>aktualizację okna</b>: rwnd = 16 KB.",
          "Serwer wysyła dokładnie 16 KB więcej, nie szybciej, niż aplikacja opróżnia bufor."
        ],
        "subs": { "buf": "48 → 64 z 64 KB", "srv": "wysyła 16 KB" },
        "metrics": [ { "label": "Wolne", "value": "16 KB → 0" } ],
        "flows": [ "16 KB", "rwnd 16 KB", "16 KB" ]
      },
      {
        "title": "Gdy aktualizacja zginie: sonduj",
        "text": [
          "Gdyby ta aktualizacja okna zginęła, obie strony mogłyby czekać w nieskończoność. Dlatego przy rwnd 0 nadawca trzyma timer i wysyła malutką <b>sondę okna</b> (window probe); odpowiedź niesie bieżące rwnd.",
          "Sondy się powtarzają w coraz większych odstępach, aż okno się otworzy."
        ],
        "takeaway": "Kontrola przepływu: odbiorca ustala tempo, ogłaszając swój wolny bufor.",
        "subs": { "buf": "32 z 64 KB zajęte", "srv": "sonduje" },
        "flows": [ "sonda", "rwnd 32 KB" ]
      }
    ],
    "quiz": [
      {
        "q": "Odbiorca ogłasza rwnd = 8 KB. Nadawca ma w kolejce 1 MB i szybkie łącze. Ile nowych danych może mieć w locie?",
        "options": [ "1 MB", "8 KB", "64 KB", "Nic, dopóki rwnd nie spadnie do 0" ],
        "why": "Nadawca ogranicza niepotwierdzone dane do ogłoszonego okna odbiorcy, niezależnie od tego, ile ma w kolejce."
      },
      {
        "q": "Dlaczego nadawca ciągle sonduje, gdy rwnd wynosi 0?",
        "options": [
          "Żeby zmierzyć RTT",
          "Bo aktualizacja, która otwiera okno, może zginąć, a nic innego nie wywoła odpowiedzi",
          "Żeby bufor odbioru był rozgrzany"
        ],
        "why": "Aktualizacja okna to zwykły ACK bez danych, więc nikt jej nie ponowi, gdy zginie. Sondy zmuszają odbiorcę do powtórzenia bieżącego okna."
      }
    ]
  }
});
