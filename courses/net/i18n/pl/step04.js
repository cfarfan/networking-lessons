// Polski: lessons for roadmap step 4. Translated from lessons/step04.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "distance-vector": {
    "title": "Distance vector i liczenie do nieskończoności",
    "summary": "Cztery routery w rzędzie mówią sąsiadom \"dojdę do X w N hopach\"; gdy łącze X pada, dwa z nich odbijają nieaktualne wieści, aż licznik dojdzie do 16.",
    "nodes": {
      "x": { "label": "Sieć X", "sub": "10.1.0.0/16" },
      "r1": { "label": "R1", "sub": "X: 1 hop (bezpośr.)" },
      "r2": { "label": "R2", "sub": "X: ?" },
      "r3": { "label": "R3", "sub": "X: ?" },
      "r4": { "label": "R4", "sub": "X: ?" },
      "rule": { "label": "Split horizon", "sub": "nie mów sąsiadowi o trasie, której się od niego nauczyłeś" }
    },
    "edges": { "x-1": "łącze" },
    "steps": [
      {
        "title": "Każdy router zna tylko sąsiadów",
        "text": [
          "Cztery routery stoją w rzędzie. R1 jest podłączony do Sieci X; pozostałe nigdy o niej nie słyszały.",
          "W routingu <b>distance vector</b> (klasykiem jest RIP) każdy router regularnie mówi sąsiadom: \"dojdę do X w N hopach\"."
        ],
        "metrics": [ { "label": "Aktualizacja co", "value": "30 s (RIP)" } ]
      },
      {
        "title": "Wieść idzie o jeden hop na rundę",
        "text": [
          "R1 mówi R2 \"X w 1\". R2 dodaje jeden hop za siebie: \"X w 2, przez R1\" i mówi R3, który mówi R4.",
          "Żaden router nie widzi całej sieci. Każdy ufa <b>odległości sąsiada</b> i dodaje 1."
        ],
        "subs": { "r2": "X: 2 przez R1", "r3": "X: 3 przez R2", "r4": "X: 4 przez R3" },
        "flows": [ "X w 1", "X w 2", "X w 3" ]
      },
      {
        "title": "Łącze do X pada",
        "text": [
          "Kabel między R1 a X zostaje przecięty. R1 oznacza X jako nieosiągalną.",
          "Ale zanim R1 zdąży to ogłosić, przychodzi regularna aktualizacja R2: \"X w 2\". R1 nie wie, że ta trasa biegnie przez niego samego, więc w nią wierzy: X w 3, przez R2. Rodzi się <b>pętla routingu</b>."
        ],
        "subs": { "r1": "X: 3 przez R2 (źle)" },
        "flows": [ "X w 2" ],
        "callout": "X zniknęła… o, R2 ma ją w 2!"
      },
      {
        "title": "Zła wieść rośnie: 3, 4, 5…",
        "text": [
          "R1 mówi R2 \"X w 3\". Trasa R2 szła przez R1, więc się aktualizuje: X w 4. R1 słyszy 4 i przechodzi na 5, i tak dalej.",
          "Pakiety do X przez cały ten czas odbijają się między R1 a R2. To <b>liczenie do nieskończoności</b> (count to infinity)."
        ],
        "subs": { "r1": "X: 5 przez R2", "r2": "X: 6 przez R1", "r3": "X: 7 przez R2", "r4": "X: 8 przez R3" },
        "metrics": [ { "label": "Liczba hopów", "value": "3 → 4 → 5 …" } ],
        "flows": [ "X w 3", "X w 4", "X w 5" ]
      },
      {
        "title": "16 znaczy \"nieosiągalne\"",
        "text": [
          "RIP zatrzymuje wzrost limitem: 16 hopów to <b>nieskończoność</b>. Gdy licznik dojdzie do 16, wszyscy w końcu porzucają trasę.",
          "Przy aktualizacjach co 30 sekund może to trwać minuty. Dlatego też RIP pasuje tylko do sieci mniejszych niż 16 hopów."
        ],
        "subs": { "r1": "X: 16 = brak", "r2": "X: 16 = brak", "r3": "X: 16 = brak", "r4": "X: 16 = brak" },
        "metrics": [ { "label": "Nieskończoność (RIP)", "value": "16" }, { "label": "Czas do zgody", "value": "minuty" } ],
        "flows": [ "X w 16", null, null ]
      },
      {
        "title": "Split horizon zatrzymuje ping-ponga",
        "text": [
          "Lek na ten przypadek: <b>split horizon</b>. R2 nauczył się X od R1, więc nigdy nie ogłasza X z powrotem do R1 (albo, z poison reverse, wysyła \"X w 16\").",
          "Gdy łącze pada, R1 nic nie słyszy z powrotem, trzyma X jako nieosiągalną, a zła wieść rozchodzi się za jednym razem."
        ],
        "takeaway": "Distance vector jest prosty, ale wolno słyszy złe wieści; split horizon i limit 16 skracają pętle.",
        "subs": { "r1": "X: nieosiągalna", "r2": "X: nieosiągalna", "r3": "X: nieosiągalna", "r4": "X: nieosiągalna" },
        "flows": [ "X nieosiągalna", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Co router wysyła sąsiadom w routingu distance vector?",
        "options": [
          "Mapę każdego łącza w sieci",
          "Listę celów i ile hopów potrzebuje do każdego z nich",
          "Tylko zmienione trasy, zalewane do każdego routera",
          "Pakiety, których nie umiał dostarczyć"
        ],
        "why": "Każdy router dzieli się swoją odległością do każdego celu (swoim \"wektorem\") tylko z bezpośrednimi sąsiadami."
      },
      {
        "q": "R2 nauczył się trasy do X od R1. Co przy split horizon R2 mówi R1 o X?",
        "options": [
          "Swoją pełną odległość do X",
          "Nic (albo \"X w 16\" z poison reverse)",
          "Odległość R1 plus jeden",
          "Że X się przeniosła"
        ],
        "why": "Ogłaszanie trasy z powrotem routerowi, od którego się jej nauczyłeś, pozwala im odbijać nieaktualne wieści; split horizon to wyłącza."
      }
    ]
  },
  "link-state": {
    "title": "Link state: każdy dostaje mapę",
    "summary": "Pięć routerów zalewa koszty swoich łączy, aż każdy ma tę samą mapę, potem każdy uruchamia Dijkstrę; gdy łącze pada, zalewają ponownie i przeliczają w mgnieniu oka.",
    "nodes": {
      "a": { "label": "Router A", "sub": "zna: B 2, C 5" },
      "b": { "label": "Router B", "sub": "zna: A, C, D" },
      "c": { "label": "Router C", "sub": "zna: A, B, E" },
      "d": { "label": "Router D", "sub": "zna: B, E" },
      "e": { "label": "Router E", "sub": "zna: C, D" }
    },
    "edges": { "ab": "2", "ac": "5", "bc": "1", "bd": "3", "de": "2", "ce": "6" },
    "steps": [
      {
        "title": "Każdy router zna swoje łącza",
        "text": [
          "Pięć routerów w jednej firmowej sieci. Każde łącze ma <b>koszt</b> ustawiony przez admina: niższy znaczy szybszy albo tańszy.",
          "Na początku każdy router zna tylko swoje łącza. Router A wie: B za koszt 2, C za koszt 5."
        ],
        "metrics": [ { "label": "Routery", "value": "5" }, { "label": "Łącza", "value": "6" } ]
      },
      {
        "title": "Zalej wszystkich swoimi łączami",
        "text": [
          "Każdy router pakuje swoje łącza w <b>link-state advertisement</b> (LSA) i wysyła je sąsiadom, a ci przekazują je bez zmian dalej.",
          "LSA routera A \"A–B 2, A–C 5\" dociera do każdego routera w milisekundy."
        ],
        "flows": [ "LSA A", null, null, null ]
      },
      {
        "title": "Każdy ma tę samą mapę",
        "text": [
          "Gdy LSA każdego routera się rozejdą, wszystkie pięć ma tę samą <b>bazę link-state</b>: 5 routerów, 6 łączy, każdy koszt.",
          "W przeciwieństwie do distance vector nikt nie polega na opinii sąsiada; każdy widzi cały obraz."
        ],
        "takeaway": "Link state: dziel się faktami o swoich łączach, a liczy każdy sam.",
        "subs": { "a": "mapa: 5 routerów, 6 łączy", "b": "mapa: 5 routerów, 6 łączy", "c": "mapa: 5 routerów, 6 łączy", "d": "mapa: 5 routerów, 6 łączy", "e": "mapa: 5 routerów, 6 łączy" }
      },
      {
        "title": "Każdy uruchamia Dijkstrę na mapie",
        "text": [
          "Router A uruchamia <b>algorytm Dijkstry</b>: rozszerza najtańsze ścieżki od siebie na zewnątrz. Do E: A–B–D–E kosztuje 2 + 3 + 2 = 7, taniej niż A–B–C–E (9) albo A–C–E (11).",
          "A wysyła pakiety do E przez B. Każdy router liczy swoje drzewo tak samo."
        ],
        "subs": { "a": "do E: przez B · koszt 7" },
        "metrics": [ { "label": "A → E", "value": "koszt 7" } ],
        "flows": [ "do E", null, null ]
      },
      {
        "title": "Łącze pada: zalej znowu",
        "text": [
          "Łącze B–D pada. B i D zauważają to w ciągu sekundy i zalewają nowymi LSA bez tego łącza.",
          "Każdy router aktualizuje mapę i znów uruchamia Dijkstrę. Nie ma powolnego przerzucania się: fakty przychodzą, matematyka jest liczona od nowa. To szybkie dochodzenie do zgody to <b>konwergencja</b>."
        ],
        "subs": { "a": "mapa: 5 routerów, 5 łączy", "b": "mapa: 5 routerów, 5 łączy", "c": "mapa: 5 routerów, 5 łączy", "d": "mapa: 5 routerów, 5 łączy", "e": "mapa: 5 routerów, 5 łączy" },
        "flows": [ "B–D padło", null, "B–D padło", null ]
      },
      {
        "title": "Nowa najlepsza ścieżka, w chwilę",
        "text": [
          "Nowa najkrótsza ścieżka A do E to A–B–C–E: 2 + 1 + 6 = 9. Ruch przechodzi na nią, gdy tylko dotrą nowe LSA.",
          "Tak działa <b>OSPF</b> w większości sieci firmowych i sieci ISP."
        ],
        "takeaway": "Zalewaj fakty o łączach, licz najkrótsze ścieżki lokalnie, zalewaj ponownie przy zmianie: szybko i bez pętli, gdy mapy się zgadzają.",
        "subs": { "a": "do E: przez B · koszt 9" },
        "metrics": [ { "label": "A → E", "value": "koszt 9" }, { "label": "Powrót", "value": "zwykle < 1 s" } ],
        "flows": [ "do E", null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Co router link-state wysyła w swoich ogłoszeniach?",
        "options": [
          "Swoją odległość do każdego celu",
          "Koszt każdego ze swoich łączy, zalewany do każdego routera",
          "Swoją pełną tabelę routingu, tylko do sąsiadów",
          "Tylko najkrótszą ścieżkę, którą policzył"
        ],
        "why": "Każdy router opisuje tylko swoje łącza; zalewanie dostarcza to wszystkim, a każdy sam buduje pełną mapę i uruchamia Dijkstrę."
      },
      {
        "q": "Łącza: A–B 1, B–E 8, A–C 4, C–E 3. Jaka jest najtańsza ścieżka A do E?",
        "options": [ "A–B–E, koszt 9", "A–C–E, koszt 7", "A–B–C–E", "Kosztują tyle samo" ],
        "why": "A–C–E = 4 + 3 = 7 bije A–B–E = 1 + 8 = 9. Dijkstra porównuje łączny koszt ścieżki, nie pierwszy hop."
      }
    ]
  },
  "bgp": {
    "title": "BGP: jak sieci docierają do siebie",
    "summary": "Bank ogłasza swoje /24 przez BGP, ISP Any wybiera ścieżkę przez sieć tranzytową, Mallory ściąga ruch bardziej szczegółowym /25, a RPKI sprawia, że ISP go odrzuca.",
    "nodes": {
      "isp": { "label": "ISP Any", "sub": "AS64500" },
      "tr": { "label": "Tranzyt", "sub": "AS64503" },
      "cl": { "label": "Chmura", "sub": "AS64501" },
      "bank": { "label": "Bank", "sub": "AS64502 · 198.51.100.0/24" },
      "mal": { "label": "Mallory", "sub": "AS64511", "tag": "atakujący" },
      "roa": { "label": "Rekord RPKI (ROA)", "sub": "198.51.100.0/24 · maks. /24 · AS64502" }
    },
    "edges": { "b-t": "ogłasza", "m-c": "ogłasza" },
    "steps": [
      {
        "title": "Internet to sieć sieci",
        "text": [
          "Każdy ISP, chmura i duża firma ma własną sieć, <b>system autonomiczny</b> (AS) z numerem jak AS64500. W środku routują, jak chcą.",
          "Między sobą mówią jednym protokołem: BGP. Tu: ISP Any, dostawca tranzytu, chmura i bank."
        ],
        "metrics": [ { "label": "AS-y w internecie", "value": "~75 000" } ]
      },
      {
        "title": "Bank ogłasza swój blok",
        "text": [
          "Bank mówi sąsiadowi: \"198.51.100.0/24 jest osiągalne przeze mnie\", z <b>AS path</b> <code>64502</code>.",
          "Tranzyt dokleja z przodu swój numer i przekazuje dalej: <code>64503 64502</code>. Chmura dodaje swój i też mówi ISP."
        ],
        "subs": { "isp": "AS64500 · 2 ścieżki do banku" },
        "flows": [ "ścieżka 64502", "64503 64502", null, "64501 64503 64502" ]
      },
      {
        "title": "ISP wybiera jedną ścieżkę",
        "text": [
          "ISP ma dwie trasy do tego samego bloku. BGP najpierw stosuje <b>politykę</b> (np. wybieraj ścieżki, które przynoszą więcej albo kosztują mniej pieniędzy), potem krótszą AS path.",
          "Tu polityka jest neutralna, więc wygrywa ścieżka 2 AS-ów przez Tranzyt. Ruch Any do banku płynie tamtędy."
        ],
        "takeaway": "BGP wybiera ścieżki najpierw według polityki, potem według długości AS path, a nie według szybkości.",
        "subs": { "isp": "AS64500 · przez 64503 64502" },
        "flows": [ "Ana → bank", null ]
      },
      {
        "title": "Mallory ogłasza bardziej szczegółowy blok",
        "text": [
          "Sieć Mallory, AS64511, ogłasza <code>198.51.100.0/25</code> z originem AS64511: połowę /24 banku. Wiele sieci odrzuca trasy dłuższe niż /24, ale chmura nie filtruje swojego klienta.",
          "To <b>hijack</b>. Pomyłkowe ogłoszenie zdezorientowanej sieci (route leak) robi te same szkody."
        ],
        "subs": { "isp": "AS64500 · ma /24 i /25" },
        "flows": [ "/25 ścieżka 64511", null ]
      },
      {
        "title": "Wygrywa bardziej szczegółowa trasa",
        "text": [
          "Ana wchodzi do banku pod <code>198.51.100.10</code>. Routery jej ISP używają <b>longest-prefix match</b>: /25 bije /24, niezależnie od AS path.",
          "Jej pakiety idą do Mallory, która może je wyrzucić, przeczytać albo podrobić stronę."
        ],
        "metrics": [ { "label": "Ruch do banku", "value": "przejęty" } ],
        "flows": [ "Ana → bank?", null ]
      },
      {
        "title": "RPKI: podpisany dowód, kto może ogłaszać",
        "text": [
          "Rozwiązanie: bank publikuje w RPKI podpisany <b>ROA</b>: \"198.51.100.0/24, maks. długość /24, origin AS64502\".",
          "ISP sprawdza z nim każdą trasę. /25 Mallory ma zły origin i jest za długie: nieważne, odrzucone. Ruch Any wraca przez Tranzyt."
        ],
        "takeaway": "BGP wierzy ogłoszeniom; RPKI pozwala sieciom sprawdzić, kto może być originem prefiksu.",
        "subs": { "isp": "AS64500 · /25 odrzucone (RPKI)" },
        "metrics": [ { "label": "/25 Mallory", "value": "odrzucone" } ],
        "flows": [ "/25 nieważne", "Ana → bank", null ]
      }
    ],
    "quiz": [
      {
        "q": "ISP dostaje dwie trasy do tego samego prefiksu: AS path \"64510 64502\" i \"64509 64507 64502\". Bez specjalnej polityki, którą wybierze BGP?",
        "options": [
          "Tę z większą liczbą AS-ów, dla redundancji",
          "Krótszą AS path: 64510 64502",
          "Tę z niższym opóźnieniem, mierzonym przez BGP",
          "Obie, dzieląc ruch 50/50"
        ],
        "why": "Po polityce (local preference) BGP woli najkrótszą AS path. Nie mierzy opóźnień."
      },
      {
        "q": "Dlaczego /25 hijackera ściąga ruch z prawowitego /24, nawet przy dłuższej AS path?",
        "options": [
          "Routery przekazują według longest-prefix match, więc wygrywa bardziej szczegółowe /25",
          "BGP zawsze ufa najnowszemu ogłoszeniu",
          "/24 wygasa, gdy pojawia się /25",
          "Dłuższe AS path są preferowane"
        ],
        "why": "Wybór ścieżki porównuje trasy do tego samego prefiksu. /25 to inny, bardziej szczegółowy prefiks, a przekazywanie zawsze bierze najdłuższe dopasowanie."
      }
    ]
  }
});
