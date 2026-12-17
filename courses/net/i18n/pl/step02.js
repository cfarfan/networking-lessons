// Polski: lessons for roadmap step 2. Translated from lessons/step02.js; see scripts/i18n.js (course net).
Object.assign(FR_I18N.lessons, {
  "learning-switch": {
    "title": "Switch uczy się, gdzie są urządzenia",
    "summary": "4-portowy switch startuje z pustą tabelą, uczy się MAC i portu każdego nadawcy, zalewa tylko, gdy nie wie, i szybko wysyła każdą ramkę na jeden port.",
    "nodes": {
      "sw": { "label": "Switch", "sub": "4 porty" },
      "tbl": { "label": "Tabela MAC", "sub": "(pusta)" },
      "ana": { "label": "Ana", "sub": "a4:5e… · port 1" },
      "ben": { "label": "Ben", "sub": "f0:18… · port 2" },
      "prn": { "label": "Drukarka", "sub": "00:1b… · port 3" },
      "nas": { "label": "Serwer plików", "sub": "3c:7d… · port 4" }
    },
    "edges": { "a-s": "port 1", "s-b": "port 2", "s-p": "port 3", "s-n": "port 4" },
    "steps": [
      {
        "title": "Nowy switch nic nie wie",
        "text": [
          "Biuro podłącza cztery urządzenia do 4-portowego <b>switcha</b>. W przeciwieństwie do wspólnego łącza switch może wysłać ramkę tylko jednym portem.",
          "Żeby to zrobić, musi wiedzieć, który adres MAC siedzi za którym portem. Jego tabela startuje pusta."
        ],
        "metrics": [ { "label": "Wpisy w tabeli", "value": "0" } ]
      },
      {
        "title": "Ucz się od nadawcy",
        "text": [
          "Ana wysyła ramkę do Bena. Wchodzi ona na port 1, z MAC <code>a4:5e…</code>.",
          "Switch to zapisuje: <b>źródłowy MAC → port</b>. Teraz wie, gdzie jest Ana, tylko patrząc, jak nadaje."
        ],
        "subs": { "tbl": "a4:5e… → port 1" },
        "metrics": [ { "label": "Wpisy w tabeli", "value": "1" } ],
        "flows": [ "do f0:18…", "zapisz" ]
      },
      {
        "title": "Nieznany cel: zalej",
        "text": [
          "Gdzie jest <code>f0:18…</code> Bena? Jeszcze nie w tabeli. Switch więc <b>zalewa</b> (flood): kopiuje ramkę na każdy port oprócz tego, którym przyszła.",
          "Ben ją zatrzymuje; drukarka i serwer plików odrzucają."
        ],
        "metrics": [ { "label": "Wysłane kopie", "value": "3" } ],
        "flows": [ "kopia", "kopia", "kopia" ]
      },
      {
        "title": "Odpowiedź uczy drugiej strony",
        "text": [
          "Ben odpowiada. Jego ramka wchodzi na port 2, więc switch uczy się <code>f0:18…</code> → port 2.",
          "Cel, Ana, jest już w tabeli, więc ta ramka wychodzi tylko portem 1: to <b>przekazywanie</b> (forwarding)."
        ],
        "subs": { "tbl": "a4:5e… → port 1 · f0:18… → port 2" },
        "metrics": [ { "label": "Wpisy w tabeli", "value": "2" }, { "label": "Wysłane kopie", "value": "1" } ],
        "flows": [ "do a4:5e…", "zapisz", "tylko port 1" ]
      },
      {
        "title": "Teraz ramki idą na jeden port",
        "text": [
          "Od teraz Ana → Ben wchodzi portem 1 i wychodzi portem 2, nigdzie indziej. Drukarka i serwer plików nawet tego nie widzą.",
          "Każdy port dostaje <b>tylko swój ruch</b>, więc dwie pary mogą rozmawiać z pełną prędkością w tym samym czasie."
        ],
        "takeaway": "Zapisz źródło, sprawdź cel, wyślij na jeden port; zalewaj tylko, gdy nie wiesz.",
        "metrics": [ { "label": "Wysłane kopie", "value": "1 (było 3)" } ],
        "flows": [ "do Bena", "tylko port 2" ]
      },
      {
        "title": "Wpisy wygasają",
        "text": [
          "Urządzenia się przenoszą i odłączają, więc każdy wpis ma timer, zwykle 300 sekund. MAC, który tak długo milczy, jest <b>usuwany</b> (aging).",
          "Potem następna ramka do niego znów jest zalewana, a switch uczy się od nowa kilka ramek później."
        ],
        "takeaway": "Tabela switcha to cache, który wypełnia, słuchając.",
        "subs": { "tbl": "każdy wpis: timer 300 s" },
        "metrics": [ { "label": "Czas życia", "value": "300 s" } ],
        "flows": [ "wygasa" ]
      }
    ],
    "quiz": [
      {
        "q": "Switch nigdy nie widział, żeby MAC 3c:7d… coś wysłał. Ramka do 3c:7d… przychodzi na port 1. Co robi switch?",
        "options": [
          "Odrzuca ją",
          "Wysyła ją każdym portem oprócz portu 1",
          "Odsyła ją z powrotem portem 1",
          "Pyta router, gdzie jest 3c:7d…"
        ],
        "why": "Nieznany cel jest zalewany na wszystkie inne porty. Switch pozna port 3c:7d…, gdy to urządzenie pierwszy raz coś wyśle."
      },
      {
        "q": "Skąd switch wie, na którym porcie jest Ana?",
        "options": [
          "Z docelowego MAC ramek wysyłanych do Any",
          "Ze źródłowego MAC ramek, które wysyła Ana",
          "Z adresu IP Any",
          "Wpisuje to admin"
        ],
        "why": "Każda ramka niesie MAC nadawcy, a switch wie, którym portem przyszła: ta para trafia do tabeli."
      }
    ]
  },
  "vlans": {
    "title": "VLAN-y: jeden switch, osobne sieci",
    "summary": "Małe biuro dzieli jeden switch na VLAN pracowników i VLAN gości, więc broadcasty gości zostają u gości, a Mallory dotrze do serwera plików tylko przez router.",
    "nodes": {
      "sw": { "label": "Switch biura", "sub": "porty 1–5" },
      "ana": { "label": "Ana", "sub": "pracownik · port 1" },
      "files": { "label": "Serwer plików", "sub": "pracownicy · port 2" },
      "phone": { "label": "Telefon gościa", "sub": "gość · port 3" },
      "mal": { "label": "Mallory", "sub": "gość · port 4", "tag": "atakujący" },
      "rtr": { "label": "Router", "sub": "reguły między VLAN-ami" }
    },
    "edges": { "s-r": "trunk · port 5" },
    "groups": { "g10": "VLAN 10 · pracownicy", "g20": "VLAN 20 · goście" },
    "steps": [
      {
        "title": "Pracownicy i goście na jednym switchu",
        "text": [
          "Małe biuro ma jeden switch. Są na nim laptopy pracowników i serwer plików, a także Wi-Fi dla gości.",
          "Jako jedna sieć każdy broadcast gościa dociera do maszyn pracowników, a Mallory, gość, może wysyłać ramki prosto do serwera plików. Jeden switch to jedna <b>domena broadcastowa</b>."
        ],
        "metrics": [ { "label": "Sieci", "value": "1" } ],
        "flows": [ "do serwera plików", null ]
      },
      {
        "title": "Przypisz każdy port do VLAN-u",
        "text": [
          "Admin przypisuje porty do <b>VLAN-ów</b> (wirtualnych LAN-ów): porty 1–2 do VLAN 10 dla pracowników, porty 3–4 do VLAN 20 dla gości.",
          "Switch zachowuje się teraz jak dwa osobne switche. Ramka z portu VLAN 20 wychodzi tylko portami VLAN 20."
        ],
        "subs": { "sw": "VLAN 10: 1–2 · VLAN 20: 3–4" },
        "metrics": [ { "label": "Sieci", "value": "2" } ],
        "flows": [ "do serwera plików" ],
        "callout": "port 2 to VLAN 10: nie dla ciebie"
      },
      {
        "title": "Broadcasty zostają w środku",
        "text": [
          "Telefon gościa wysyła broadcast. Switch zalewa nim tylko drugi port VLAN 20, port Mallory.",
          "Ana i serwer plików nigdy go nie widzą. Każdy VLAN to osobna <b>domena broadcastowa</b>."
        ],
        "takeaway": "VLAN dzieli jeden fizyczny switch na osobne sieci.",
        "flows": [ "broadcast", null ]
      },
      {
        "title": "Trunk niesie otagowane ramki",
        "text": [
          "Żeby wyjść ze swojego VLAN-u, ramka musi przejść przez router. Jeden kabel do routera niesie oba VLAN-y: to <b>trunk</b>.",
          "Na trunku każda ramka dostaje 4-bajtowy tag 802.1Q z numerem VLAN-u (12 bitów, więc do 4094 VLAN-ów)."
        ],
        "metrics": [ { "label": "Rozmiar tagu", "value": "4 B" }, { "label": "ID VLAN-ów", "value": "1–4094" } ],
        "flows": [ "ramka", "tag 10" ],
        "callout": "tag 802.1Q: VLAN 10"
      },
      {
        "title": "Router decyduje, kto przejdzie",
        "text": [
          "Mallory próbuje znowu. Jej ramka dociera do routera z tagiem 20. Router ma regułę: goście mogą do internetu, nie do VLAN 10.",
          "Odrzuca jej pakiet. Przejście między VLAN-ami to teraz <b>decyzja routingu</b> z regułami, a nie przypadek."
        ],
        "takeaway": "Ten sam VLAN: dostarcza switch. Inny VLAN: tylko przez router, według jego reguł.",
        "subs": { "rtr": "goście → pracownicy: nie" },
        "metrics": [ { "label": "Mallory → pliki", "value": "zablokowane" } ],
        "flows": [ "do serwera plików", "tag 20" ]
      }
    ],
    "quiz": [
      {
        "q": "Na jednym switchu bez trunku porty 1–2 to VLAN 10, a porty 3–4 to VLAN 20. Urządzenie na porcie 3 wysyła broadcast. Które porty go dostaną?",
        "options": [ "1, 2 i 4", "Tylko 4", "Żaden", "Wszystkie, bo broadcasty idą wszędzie" ],
        "why": "Broadcast jest zalewany tylko w obrębie swojego VLAN-u. (Gdyby trunk też niósł VLAN 20, router dostałby otagowaną kopię.)"
      },
      {
        "q": "Po co trunk dodaje do każdej ramki tag 802.1Q?",
        "options": [
          "Żeby zaszyfrować ramkę",
          "Żeby druga strona wiedziała, do którego VLAN-u należy ramka",
          "Żeby ramka zmieściła się w MTU",
          "Żeby zastąpić adresy MAC"
        ],
        "why": "Jeden kabel niesie kilka VLAN-ów; 12-bitowe ID VLAN-u w tagu mówi odbiorcy, w której sieci jest każda ramka."
      }
    ]
  },
  "spanning-tree": {
    "title": "Spanning tree: czemu pętla topi sieć",
    "summary": "Trzy switche połączone w trójkąt łapią jeden broadcast w niekończącą się pętlę; spanning tree blokuje jeden port, żeby ją przerwać, i otwiera go znowu, gdy łącze padnie.",
    "nodes": {
      "s1": { "label": "Switch 1", "sub": "ID 4096" },
      "s2": { "label": "Switch 2", "sub": "ID 8192" },
      "s3": { "label": "Switch 3", "sub": "ID 32768" },
      "ana": { "label": "Ana", "sub": "na switchu 2" },
      "ben": { "label": "Ben", "sub": "na switchu 3" }
    },
    "edges": { "2-1": "kabel A", "1-3": "kabel B", "3-2": "kabel zapasowy" },
    "steps": [
      {
        "title": "Zapasowy kabel tworzy trójkąt",
        "text": [
          "Biuro łączy trzy switche. Żeby przetrwać awarię kabla, ktoś dodaje trzeci kabel między switchami 2 i 3.",
          "Teraz między każdymi dwoma switchami są dwie ścieżki: <b>pętla</b>."
        ],
        "metrics": [ { "label": "Ścieżki między switchami", "value": "2" } ]
      },
      {
        "title": "Jeden broadcast krąży w kółko",
        "text": [
          "Ana wysyła jeden broadcast. Switch 2 zalewa nim switche 1 i 3. Każdy przekazuje go dalej do drugiego, który odsyła go do switcha 2.",
          "Ramki Ethernet nie mają licznika hopów, więc nic ich nigdy nie zabija: to <b>pętla broadcastu</b>."
        ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Burza broadcastowa",
        "text": [
          "Każde okrążenie robi więcej kopii, a każda kopia znów jest zalewana. W ciągu sekundy łącza są pełne: to <b>burza broadcastowa</b>.",
          "Switche widzą MAC Any na różnych portach i ciągle przepisują swoje tabele. Ruch Bena nie może się przebić."
        ],
        "metrics": [ { "label": "Użycie łącza", "value": "100%" }, { "label": "Zgubione ramki", "value": "większość" } ],
        "flows": [ "kopie", null, null ]
      },
      {
        "title": "Spanning tree blokuje jeden port",
        "text": [
          "Z <b>protokołem spanning tree</b> switche wymieniają małe wiadomości (BPDU) i wybierają korzeń (root): najniższe ID, switch 1.",
          "Każdy switch zostawia swoją najlepszą ścieżkę do korzenia. Na kablu zapasowym port switcha 3 przegrywa i jest blokowany: nie przechodzą przez niego ramki z danymi. Pętli nie ma."
        ],
        "takeaway": "Spanning tree zamienia pętlę w drzewo, wyłączając tylko tyle portów, ile trzeba.",
        "subs": { "s1": "ID 4096 · root", "s3": "ID 32768 · 1 port zablok." },
        "labels": { "3-2": "zablokowany" },
        "callout": "najniższe ID wygrywa: jestem root"
      },
      {
        "title": "Każdy broadcast przechodzi każde łącze raz",
        "text": [
          "Broadcast Any idzie teraz switch 2 → switch 1 → switch 3 → Ben i się zatrzymuje. Nic nie wraca.",
          "Kabel zapasowy stoi bezczynnie jako ścieżka <b>w rezerwie</b>."
        ],
        "metrics": [ { "label": "Kopie na broadcast", "value": "1 na łącze" } ],
        "flows": [ "broadcast", null, null, null ]
      },
      {
        "title": "Kabel pada: zapas się otwiera",
        "text": [
          "Kabel A zostaje przecięty. Switche zauważają brak BPDU, przeliczają drzewo, a switch 3 <b>odblokowuje</b> swój port.",
          "Rapid spanning tree robi to w około sekundę; oryginalny protokół potrzebował 30–50 sekund."
        ],
        "takeaway": "Zapasowe kable są bezpieczne tylko ze spanning tree: jedna ścieżka w użyciu, reszta w rezerwie.",
        "subs": { "s3": "ID 32768 · wszystko działa" },
        "labels": { "3-2": "teraz przekazuje" },
        "metrics": [ { "label": "Powrót (RSTP)", "value": "~1 s" }, { "label": "Klasyczny STP", "value": "30–50 s" } ],
        "flows": [ "broadcast", null, null, null ]
      }
    ],
    "quiz": [
      {
        "q": "Dlaczego broadcast może krążyć w pętli switchy bez końca, a pakiet IP w pętli routingu w końcu ginie?",
        "options": [
          "Switche są szybsze od routerów",
          "Ramki Ethernet nie mają TTL ani licznika hopów; pakiety IP mają",
          "Broadcasty są większe",
          "Routery odrzucają wszystkie broadcasty"
        ],
        "why": "Każdy router zmniejsza TTL pakietu IP i odrzuca go przy 0. Switch przekazuje ramki bez zmian, więc ramka w pętli nigdy nie wygasa."
      },
      {
        "q": "Cztery switche połączono w pierścień (cztery kable). Ile kabli normalnie niesie dane, gdy działa spanning tree?",
        "options": [ "4", "3", "2", "1" ],
        "why": "Drzewo łączące 4 switche ma 3 łącza. Spanning tree blokuje jeden port, odcinając czwarty kabel, który czeka jako zapas."
      }
    ]
  }
});
