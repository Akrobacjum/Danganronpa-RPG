# Audyt stabilności i wydajności - Danganronpa RPG 1.2.130

Commit `18aa599c` (wydanie, gałąź main), 28.11.2026. To jeden z sześciu równoległych audytów.

Stół docelowy:
- Forge: Foundry 14.370, Daggerheart 2.12.8;
- moduły: avclient-livekit 0.6.8, Dice So Nice, isometric-perspective;
- 4 graczy i 2 GM-ów, przeglądarki Chrome, Firefox i Opera.

Kodu modułu nie zmieniałem. Zapisałem tylko ten raport, `STABILITY.json` i próby w `probes/`. Dane znalezisk i zalet są w
`STABILITY.json`, a sekcje "Zalety" i "Znaleziska" poniżej są z niego wygenerowane.

Raport ma dwa przejścia:
- **Pierwsze** (ST-01..ST-27) to cztery przeglądy tematyczne i wybrane scenariusze.
- **Drugie** (ST-28..ST-60) zrobiłem na prośbę właściciela przekazaną przez koordynatora: "w całości, bez wyrywkowo".
  - Przeczytałem każdy z 278 plików modułu w `scripts/` (250 081 linii). Pracowało nad tym 8 agentów, każdy na kopii bez
    komentarzy z oryginalną numeracją linii; tam, gdzie komentarz mógł wyjaśniać podejrzane miejsce, czytałem też oryginał.
  - Uruchomiłem każdy scenariusz CI i suite w ośmiu shardach.
  - Pokrycie jest w tabelach na końcu raportu.

## Podsumowanie

**Ocena ogólna.** Moduł jest w tym zakresie zbudowany starannie:
- wybór głównego GM-a liczy się od gotowości świata;
- prośby graczy przeżywają przeładowanie głównego GM-a bez podwójnego wykonania, a most odporny jest na pojedynczy zły pakiet;
- najważniejsze procedury mają zapis po każdym kroku i dają się dokończyć: werdykt, koniec rozdziału, reset sezonu,
  wejście do Class Trial i Reroll;
- błąd jednej funkcji przy starcie nie zatrzymuje reszty.

**Wyniki uruchomień.** Każdy z 55 scenariuszy CI przeszedł bez czerwonej kontroli. Jedyny wyjątek to jednorazowa czerwień
10-murder F3, zielona w powtórce. Suite w 8 shardach jest zielony (4195 passed, 0 failed, 27 skipped, 0 red). S6 na Forge przeszło dwie godziny bez
wyjątku modułu.

**Liczba znalezisk.** Jest ich 60: 0 blokujących, 3 poważne, 41 drobnych, 16 kosmetycznych.

**Poważne:**
- **ST-01 i ST-28** dotyczą D2-28, czyli czekania świateł Eclipse na rzut otwarcia. Oba odtworzyłem tutaj.
  - Wystarczy przeładowanie GM-a (ST-01) albo samo drugie naciśnięcie End the Eclipse (ST-28).
  - Zabójca słyszy wtedy nieprawdę ("refused"), Eclipse gaśnie przed wynikiem otwarcia, a zegar przeskakuje porę dnia
    albo otwiera się drugi incydent.
  - Obie biorą się z tego samego miejsca w kodzie: pierwszy krok końca Eclipse ocenia deklaracje od nowa i nie pilnuje,
    że jeden koniec już trwa.
- **ST-02** jest znane z Forge: sprawa żyje tylko w przeglądarkach GM-ów. 1.2.130 lepiej o tym mówi, ale miejsca
  przechowywania nie zmienia.

**Drobne.** Pełne czytanie dodało głównie dwa powtarzające się wzorce:
- **Kolejność zapisów** (ST-06, ST-36..ST-38, ST-46, ST-49, ST-51..ST-54). Znacznik "zrobione" jest zapisywany przed
  skutkiem, albo wiersz usuwany przed sprzątnięciem. Przerwanie albo nieudany zapis zostawia wtedy trwały zły stan bez
  śladu.
- **Czytaj-zmień-zapisz** (ST-09, ST-30, ST-32, ST-33, ST-45). Całe obiekty albo listy są zapisywane z kopii jednej
  przeglądarki, bez kolejki po stronie głównego GM-a.

Każde z tych miejsc z osobna wymaga wąskiego okna albo rzadkiego błędu zapisu. Razem pokazują, że poza silnikiem kroków
(`steps.mjs`) moduł nie ma jednej reguły na kolejność "skutek, potem znacznik".

**Czego ten audyt nie dowodzi.**
- Wynik około 2 MB/h z długiej sesji pochodzi w większości ze stron w tle (ST-16).
- Nic nie było sprawdzone na prawdziwym v14 przy tej wersji. Co wymaga stołu, ma `needsTable: true`.

## Co uruchomiłem tutaj (headless, 4 rdzenie, 28.11.2026, commit 18aa599c)

| Co | Wynik |
| --- | --- |
| `npm run quick` (lint, 26 części `tools/check.mjs`, self-test bramy), także po dodaniu raportu | zielone |
| 55 scenariuszy CI, każdy raz (tabela pokrycia niżej) | 54 bez czerwonych; 10-murder F3 czerwone raz (44/45), w powtórce 45/45; wszystkie oczekiwane czerwone to opisane ograniczenia Foundry |
| suite w 8 shardach i `suite-merge.mjs` | zielone: 8 z 8 shardów, `suite-merge.mjs` 4195 passed, 0 failed, 27 skipped, 0 red (1953 testów tier 2 na liście) |
| tier 2 `--only E40-T5`, trzy razy | 3 z 3 zielone |
| tier 1 `--only R9223 R9224 R9225 R9038` (przegląd A2) | 5 passed |
| próby `probes/eclipse-lights-reload.mjs`, `eclipse-lights-reload-failed.mjs` (ST-01) i `eclipse-double-end.mjs` (ST-28) | odtworzone |
| próba `probes/primary-reload-poll.mjs` (przegląd A1, dwa przebiegi) | 53 odczyty co 50 ms, nigdy dwóch głównych GM-ów naraz ani żadnego |

W logach jest wiele wpisów "Could not build the fog texture: renderer.render is not a function". To skutek braku płótna
w harness (jsdom), a nie błąd modułu. Przy okazji widać, że błąd mgły jest łapany i nie zatrzymuje reszty.

Próby to pliki `.mjs` w `probes/`, czyli scenariusze harness. Uruchamia się je w `audit/harness` poleceniem
`node cluster.mjs ../../docs/dev/v2/audit-130/probes/<plik>`.
- Ich jedyna kontrola, "A3 probe ran", jest zawsze zielona z założenia: to sonda, nie test.
- Odczyt jest w szczegółach tej kontroli albo w linii `A3EVIDENCE` w logu.
- Nie należy ich przenosić do `scenarios/` bez przepisania na prawdziwe kontrole (reguła 4 kontraktu testów).

## Zalety

- **Wybór głównego GM-a liczony od gotowości świata, nie od połączenia (PRIM-03).** GM liczy się jako główny dopiero po swoim pakiecie bridge.gmReady (z limitem 90 s); każda przeglądarka liczy siebie od własnego ready. Podczas przeładowania głównego drugi GM prowadzi stół, więc znika 17-sekundowa luka zmierzona na Forge w S3. Kod sam opisuje, co zostaje: chwilowa niezgodność przeglądarek przy przekazaniu roli (zmierzona w harness: 8 z 1128 próbek, po jednej przy każdej zmianie roli). *Dowód:* scripts/utils.mjs:541-605 (komentarz WHAT IT LEAVES); scenariusz 97-two-gms 68/68 tutaj (28.11.2026, 132 s); próba docs/dev/v2/audit-130/probes/primary-reload-poll.mjs: 53 odczyty co 50 ms bez stanu 'dwóch głównych' ani 'żadnego'
- **Prośby graczy przeżywają przeładowanie głównego GM-a i nie wykonują się dwa razy przy ponownym wysłaniu.** Ponowne wysłanie zachowuje identyfikator prośby (najwyżej 3 razy, przeładowanie głównego liczone raz, CALLS-06); karty prośby odnajdywane po znaczniku rid na karcie, a nie z pamięci; zakup Calla deduplikowany po nonce zapisanym w świecie; potwierdzenie kolejki wysyłane w chwili przyjęcia. *Dowód:* scripts/bridge-guards.mjs:1835, 1850, 2135-2157, 2236-2242, 2280-2290; scripts/call-gm.mjs:155-171; scripts/bridge-runs-records.mjs:586-587
- **Jeden silnik kroków z zapisem po każdym kroku dla werdyktu, końca rozdziału i resetu sezonu.** runSteps zapisuje rekord po każdym kroku, krok oznaczony jako zrobiony jest pomijany przy Finish, błąd zapisu zatrzymuje resztę. Koniec rozdziału nie startuje bez zapisanego rekordu, zatrzymuje się, gdy ta przeglądarka przestaje być główna, a TRIAL-01 (koniec przerwany przeładowaniem niewidoczny dla drugiego GM-a) jest naprawiony przez znacznik halted. Wejście i wyjście z Class Trial mają dziennik kroków; budżet akcji oznaczany started przed wykonaniem, więc nie jest wydawany drugi raz. *Dowód:* scripts/steps.mjs:20-30, 61-140; scripts/chapter.mjs:625-685, 1075-1141; scripts/clock.mjs:1100-1232; scripts/verdict-claim.mjs:30-48; scripts/season-wipe.mjs:840-1000
- **Magazyn GM-ów: scalanie pole po polu z zegarem hybrydowym, nagrobkami i znakiem resetu.** Zapis stemplowany powyżej tego, co klucz już ma, a stemple z przyszłości przycięte do 10 minut, więc GM z przestawionym zegarem nie skasuje cudzych zapisów. Jeden zapis do localStorage naraz, z dołączeniem tego, co zapisała inna karta. Pełny localStorage nie gubi danych w pamięci i jest zgłaszany. Kopia na serwerze nigdy nie jest nadpisywana pustą (zapis dopiero po wysłuchaniu innych GM-ów i scaleniu wszystkich kopii z folderu). Przywracanie nie przyjmuje znaku resetu z pliku i odrzuca usunięcia z innego świata. *Dowód:* scripts/gm-store.mjs:33-60, 520-552, 730-776, 820-897; scripts/case-copy.mjs:20-25, 174-205; tier 1 --only R9223 R9224 R9225 R9038: 5 passed (przegląd A2)
- **Migracje: odczyt przed usunięciem, stempel tylko po pełnym sukcesie.** Żaden stempel migracji nie jest zapisywany, gdy klauzula rzuci albo gdy przeglądarka w trakcie straciła rolę głównej; dane świata usuwane dopiero po odczytaniu nowej kopii; klauzula czekająca na kopie innego GM-a rzuca i ponawia się przy następnym wczytaniu. *Dowód:* scripts/migrate.mjs:1244-1246, 1300-1305, 1862-1893; scripts/truth-bullets.mjs:2142-2160
- **Izolacja błędów przy starcie.** Każda rejestracja w module.mjs jest owinięta w safely(), żadna z owiniętych funkcji nie jest asynchroniczna, a asynchroniczna praca uruchamiana w ready kończy się .catch(error). Błąd jednej funkcji nie zatrzymuje pozostałych. W harness widać to wprost: brak prawdziwego renderera rzuca w fog.mjs przy każdym przerysowaniu (100 razy w scenariuszu 61), a scenariusz idzie dalej. *Dowód:* scripts/module.mjs:163-169, 178-383, 460-588; log scenariusza 61-gmstore-case tutaj ('Could not build the fog texture', złapane w fog.mjs:3432)
- **Brak narastających hooków i pętli bez końca.** Przegląd espree: 701 miejsc Hooks.on/once/off; każde poza funkcjami register* ma flagę jednorazowości albo jest zdejmowane. Pętla witrażu działa tylko przy zamontowanej kurtynie, pomija ukryte strony, ogranicza puls do 66 ms i rysuje tylko przy zmianie wypełnienia; drift mgły zdejmowany przy demontażu; interwały okien same się czyszczą po odłączeniu elementu. Magazyny w pamięci mają limity (historia powiadomień, 500 kart prywatnych, 300 wpisów konsoli, 50 pomiarów, dziennik błędów). *Dowód:* scripts/glass.mjs:2128-2171, 2279-2290, 3811-3819; scripts/fog.mjs:4068-4074, 4403; scripts/notice-history.mjs:133-137, 696-711; scripts/secret.mjs:160, 944, 1843; S6 na Forge: 1,7-2,5 MB/h przez 2 h, 0 wyjątków w 266 krokach (docs/dev/v2/F3-forge-PC-2.md)
- **Koszt jednego zdarzenia jest mierzony i trzymany przez scenariusz.** 86-frame-work (GM i czterech graczy, 16 żetonów, 30 Remnants, oba motywy) liczy pracę modułu w spoczynku i dla ruchu, zapisu Despair, zegara i księgi; ruch innego gracza kosztuje pozostałe przeglądarki tylko odświeżenie tego żetonu. Tutaj 105/105 kontroli, 179 s. *Dowód:* audit/harness/scenarios/86-frame-work.mjs; wynik tutaj 28.11.2026; game.drpg.fps() i game.drpg.counters() do pomiaru przy stole
- **Zgodność sprawdzana w czasie działania, a nie tylko numerem wersji.** Rejestr kontraktów (patches.mjs, 63 wiersze) sprawdza każde nadpisanie przy każdym wczytaniu; rysowanie rzutów przez GM-a zakłada się tylko na buildzie Daggerheart, którego kształt rozpoznaje, a w innym wypadku rzuty idą jak w 1.2.66 i GM dostaje jedną informację na wersję; Dice So Nice wołane tylko przez publiczne, sprawdzane typeof wywołania; brak przestarzałych operatorów -=key (forcedDeletion). *Dowód:* scripts/patches.mjs; scripts/roll-draw.mjs:42-48, 170-205; scripts/requirements.mjs:286-417; scripts/dice-sync.mjs:651
- **Głos: przełączenia po kolei, potwierdzane, z ograniczonymi ponowieniami.** Zmiana pokoju jedna naraz, każda potwierdzana GM-owi, ponowienia 2/6/12 s i potem bicie co 60 s; nikt nie jest przełączany w połowie przeciągania żetonu; brak avclient-livekit albo wyłączone A/V obsłużone. Na Forge (S5): jedno połączenie na przejście, 0 toastów LiveKit w trzech przebiegach i przez 2 h S6. *Dowód:* scripts/voice.mjs:80-83, 241-276, 2250; scripts/voice-client.mjs:648-664; docs/dev/v2/F3-forge-PC-2.md S5, S6
- **Most graczy do GM-a jest odporny na pojedynczy zły pakiet i na ponowienia.** Wyjątek w obsłudze prośby zamienia się w odmowę dla pytającego z prawdziwym błędem w logu, a każda kolejka połyka odrzucenie poprzednika, więc jeden zły pakiet nie zatrzymuje mostu. Rzuty są oceniane przed oznaczeniem i między ostatnim sprawdzeniem a znacznikiem nie ma await, więc duplikat ani ponowienie nie rozliczą rzutu dwa razy. Ponowienie po przeładowaniu odnajduje oryginalną kartę po znaczniku, zamiast stawiać drugą. *Dowód:* scripts/bridge-guards.mjs:1718-1730, 1813-1875; scripts/call-gm.mjs:117-168 (drugie przejście, grupa 1)
- **Dzienniki kroków tam, gdzie stawka jest najwyższa: Reroll, reset sezonu, blokada mikrofonu na procesie.** Reroll zapisuje fazy (paying, paid, rolled, replaying) w magazynie GM-ów i przy odejściu albo przeładowaniu GM-a oddaje albo zgłasza GM-om zależnie od fazy. Reset sezonu trzyma rekord kroków związany z zegarem i zatrzymuje się, gdy przeglądarka przestaje być główną. Blokada mikrofonu procesu zapisuje wiersz przed zmianą uprawnienia i usuwa go dopiero po przywróceniu. Słowo bezpieczeństwa nie zależy od odpowiedzi GM-a: po czasie przeglądarka gracza sama stawia kartę, a główny usuwa duplikaty. *Dowód:* scripts/reroll.mjs:622-715, 892-998; scripts/season-wipe.mjs:801-808, 874-952; scripts/voice.mjs:1795-1797, 1826-1831; scripts/safeword.mjs:252-269, 317-322, 343-362 (drugie przejście, grupy 6 i 8)
- **Zapis porównywany z tym, co okno narysowało, i CAS na stanie incydentu.** Okna sprawy porównują każdy zapis z wartością, którą narysowały, więc dwaj GM-owie edytujący sprawę nie nadpiszą się po cichu - zmiana pod spodem jest oznaczana i odrzucana. Stan incydentu jest pisany z warunkiem expect wszędzie, a cofnięcie Rerolla odmawia, gdy incydent poszedł dalej. Ukrycie (hide) zamiata żetony z flagą bez wiersza przy każdym ready - wzór, którego brakuje maskom (ST-06) i barykadom (ST-49). *Dowód:* scripts/key-remnants.mjs:1034-1043; scripts/investigation.mjs:2828-2891; scripts/live.mjs:863-882; scripts/murder-rules.mjs:2253-2457, 3356, 3572, 3805; scripts/hide.mjs:313-324, 384 (drugie przejście, grupy 4 i 5)
- **Rejestr kontraktów sprawdza każdą wewnętrzną zależność od Foundry, Daggerheart i LiveKit przy każdym wczytaniu.** Każda sonda jest w try/catch, a porażki są mówione GM-om raz na wczytanie; prywatny backend ruchu (_identifyEdges) jest osłonięty - jeśli cięcie zawiedzie, ściana zostaje cała i jest jedno ostrzeżenie. Kroki hooków mgły są izolowane pojedynczo, łącznie z odrzuceniami asynchronicznymi. *Dowód:* scripts/patches.mjs:1434-1529; scripts/passages.mjs:475-536; scripts/fog.mjs:495-509 (drugie przejście, grupy 3 i 5)

## Znaleziska według wagi

### Poważne (major) - 3

#### ST-01. Przeładowanie GM-a, gdy światła Eclipse czekają na rzut otwarcia (D2-28), daje graczowi fałszywą odmowę albo drugą próbę morderstwa

| | |
| --- | --- |
| Obszar | odzysk po przeładowaniu w połowie procedury (Eclipse, morderstwo) |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/eclipse.mjs:1088-1120 (pierwszy krok ocenia wiersz od nowa), 1192 (strażnik 'opened already by these lights' nieosiągalny), 1205-1207 (wiersz usuwany dopiero w finally drugiego kroku), 1219 (awaitOpening bez limitu czasu), 1290 (sprzątanie przy ready zostawia wiersze trwającej Eclipse) |

- **Dowód:** Po przeładowaniu wiersz deklaracji nadal ma verdict 'open', Eclipse trwa, incydent stoi na openingRoll. Kolejne End the Eclipse nie czyta zapisanego verdict, a trwający incydent liczy się jako potwierdzony (confirmed = 1), więc własna deklaracja zabójcy dostaje 'second'. Odtworzone bez przeglądarki dwiema próbami (docs/dev/v2/audit-130/probes/eclipse-lights-reload.mjs i eclipse-lights-reload-failed.mjs); wyniki prób w sekcji 'Odtworzenie ST-01' raportu MD.
- **Jak odtworzyć:** node cluster.mjs ../../docs/dev/v2/audit-130/probes/eclipse-lights-reload.mjs w audit/harness: GM zaczyna Eclipse, gracz deklaruje Direct Murder (zatwierdzony), End the Eclipse czeka na rzut otwarcia, GM przeładowuje stronę, potem drugie End the Eclipse. Wariant: otwarcie kończy się porażką w trakcie przeładowania (eclipse-lights-reload-failed.mjs).
- **Skutek przy stole:** Wariant 1: gracz zabójcy słyszy 'The attempt is refused. Your action comes back.', GM-owie dostają informację o drugiej deklaracji, Eclipse kończy się od razu przy incydencie na openingRoll (zegar rusza przed wynikiem otwarcia - dokładnie to, czemu D2-28 miało zapobiec), akcja jest zwracana, a potem porażka otwarcia mówi 'The action stays spent'. Wariant 2: otwiera się drugi incydent z tej samej deklaracji, drugi rzut otwarcia, a jego porażka znowu mówi ofierze 'Someone tried to kill you, and failed.' (czy ofiara dostała to też z pierwszej porażki w trakcie przeładowania, odczyt próby nie pokazuje). F5 GM-a w czasie długiego czekania na rzut gracza jest realne.
- **Zalecenie:** W pierwszym kroku użyć wiersza, który ma już verdict i lightsMark (albo go pominąć), i nie liczyć do confirmed incydentu otwartego przez tego zabójcę przy tych światłach; przy ready głównego GM-a wznowić awaitOpening dla takiego wiersza; dodać test tier 2 i część scenariusza z przeładowaniem.

#### ST-02. Na Forge sprawa (magazyny GM-ów) nadal żyje tylko w przeglądarkach GM-ów - FORGE-01 złagodzony, nie naprawiony

| | |
| --- | --- |
| Obszar | utrata danych (magazyny GM-ów, kopia sprawy) |
| Pewność | high |
| Wymaga stołu | tak |
| Gdzie | scripts/case-copy.mjs:33-44, 263-296 (refusedByHost), 345-377; scripts/gm-store.mjs:1757-1760 (magazyn to ustawienie klienta, localStorage) |

- **Dowód:** Każdy magazyn GM-ów to ustawienie klienta w localStorage przeglądarki GM-a; GM-owie wymieniają się tylko, gdy są online razem. Jedyna kopia na serwerze to plik wgrywany przez FilePicker, a Forge go odrzuca ('Access Unauthorized', S3, S5, S8 i każdy poziom S8). 1.2.130 mówi o tym raz na sesję, przestaje próbować i proponuje zapis pliku - tylko głównemu GM-owi, tylko przy zmianie sesji. Nic nowego nie trafia w trwałe miejsce. Forge S8: świeża przeglądarka sondy miała remnantData = null dla 198 z 198 śladów. DRUGIE PRZEJŚCIE: scripts/voice.mjs:1786-1833 - trialMuteStore to jedyny zapis, że BROADCAST_AUDIO=false gracza pochodzi z procesu; po utracie magazynu blockForTrial (1794) bierze to za blokadę GM-a i gracz zostaje wyciszony w danych świata między sesjami, aż GM odblokuje go ręcznie. Podobnie bariera drzwi bez wiersza (ST-49).
- **Jak odtworzyć:** Na Forge: GM1 gra sesję sam (wgrywanie odrzucone), potem czyści dane strony albo zmienia komputer. Planer, rejestr zabójcy, zachowane śmierci i ślady znikają do powrotu GM2; jeśli GM2 ich nie miał - na stałe.
- **Skutek przy stole:** Utrata tajnego stanu sprawy przez zwykłe czyszczenie przeglądarki, tryb prywatny, zmianę urządzenia albo przeglądarki (stół używa Chrome, Firefox i Opera).
- **Zalecenie:** Najpierw zmierzyć, czy przeglądarka właściciela zalogowana do Forge może wgrywać (odmowa w S0 mówiła 'sign in to The Forge'). Zmierzyć, czy ustawienie v14 o zasięgu 'user' jest niewidoczne dla graczy - byłoby trwałym miejscem po stronie serwera bez wgrywania. Do tego czasu proponować zapis pliku okresowo albo przy końcu rozdziału, na każdym GM-ie.

#### ST-28. Drugie End the Eclipse, gdy pierwsze czeka na rzut otwarcia (D2-28), przesuwa zegar dwa razy i mówi zabójcy, że jego morderstwo odrzucono - bez żadnego przeładowania

| | |
| --- | --- |
| Obszar | dwóch GM-ów, podwójne zapisy, odzysk w połowie procedury (Eclipse) |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/eclipse.mjs:405-423 (endEclipse bez strażnika trwającego końca, tylko isEclipse()), 1089-1106 (confirmed = 1 przy trwającym incydencie), 1173-1183, 1218-1228 (awaitOpening bez limitu, potem advance); scripts/boundary.mjs:348-353, 362-394, 517-527 (askReadiness zwraca go: true bez rundy w incydencie przed Stage 6); toggleEclipse boundary.mjs:113-127 |

- **Dowód:** Odtworzone tutaj próbą docs/dev/v2/audit-130/probes/eclipse-double-end.mjs (28.11.2026): poranna Eclipse, Direct Murder Aiko zatwierdzony, pierwsze End czeka na rzut; drugie End kończy Eclipse od razu (eclipse: false przy incydencie na openingRoll), gracz i GM-owie dostają "The attempt is refused. Your action comes back." i "...also declared a Direct Murder ... an incident was already open", a po porażce otwarcia "The action stays spent". Zegar: przed day 1 morning z Eclipse, po day 1 afternoon - dwa przesunięcia pory dnia (pierwsze End też wykonało advance po wyniku). Ta sama przyczyna co ST-01 (pierwszy krok ocenia wiersz od nowa), ale wyzwalacz bez przeładowania: drugi przycisk.
- **Jak odtworzyć:** node cluster.mjs ../../docs/dev/v2/audit-130/probes/eclipse-double-end.mjs w audit/harness; przy stole: GM naciska przełącznik Eclipse drugi raz (albo drugi GM go naciska), gdy światła czekają na rzut gracza.
- **Skutek przy stole:** Przy dwóch GM-ach albo niecierpliwym GM-ie realne: pora dnia przeskoczona (podwójne uzupełnienie akcji, ogłoszenia), zabójca słyszy nieprawdę, akcja zwrócona i zaraz "stays spent", Eclipse gaśnie przed wynikiem otwarcia (to, czemu D2-28 miało zapobiec).
- **Zalecenie:** Trzymać trwający koniec jako obietnicę modułu i zwracać ją przy drugim wywołaniu; odmawiać przełącznika, gdy lightsTimeOfDay() !== null albo morderstwo przy światłach stoi na openingRoll; ta sama poprawka pierwszego kroku co w ST-01.

### Drobne (minor) - 41

#### ST-03. Głos zależy od prywatnych pól avclient-livekit, a ich brak jest cichy

| | |
| --- | --- |
| Obszar | głos (LiveKit), zgodność |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/voice-client.mjs:444-446 (_liveKitClient), 461-465 (usingLiveKit), 476-479 (initState), 689-692 (breakoutRoom), 962-970 (followHold tylko dla 0.6.x, komunikat debug); scripts/voice.mjs:2443 ('unavailable' rozliczone jak ustawione); module.json: relacja avclient-livekit bez compatibility |

- **Dowód:** Brak _liveKitClient (np. zmiana nazwy w nowym avclient) daje 'unavailable', które plan GM-a uznaje za rozstrzygnięte; na wersji innej niż 0.6.x blokady mikrofonu (blokada GM-a, zmarli na procesie, zamaskowany zabójca) nie są stosowane, a jedyny ślad to debug widoczny tylko z włączonym debugowaniem. warnIfMisconfigured sprawdza tylko 'moduł aktywny' i 'A/V wyłączone'.
- **Jak odtworzyć:** W shimie harness zmienić nazwę _liveKitClient albo wersję na 0.7.0, odczytać voicePlan() i powiadomienia.
- **Skutek przy stole:** Po aktualizacji avclient-livekit gracze mogą zostać w głównym pokoju (słyszeć pokój morderstwa i rozmowy Eclipse), a GM widzi wszystkich jako ustawionych. Dziś (0.6.8) nie występuje.
- **Zalecenie:** Wiersze rejestru kontraktów dla tych pól; obie ciche ścieżki zamienić na jedno powiadomienie głównego GM-a; compatibility {minimum 0.6.0, verified 0.6.8} w relacji.

#### ST-04. Przy oddaniu roli głównego obaj GM-owie wykonują prośby przez około jeden obieg sieci

| | |
| --- | --- |
| Obszar | dwóch GM-ów, przejęcie roli, podwójne zapisy |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/bridge-table.mjs:1731 (onSocket: każdy GM, który uważa się za głównego, wykonuje); scripts/utils.mjs:571-580 |

- **Dowód:** Wracający GM1 jest główny dla siebie od własnego ready; GM2 oddaje rolę dopiero po pakiecie gmReady GM1. Prośba gracza trafiająca w tę chwilę wykonuje się na obu. Większość akcji nie ma deduplikacji po stronie wykonującego (korekta Despair, postęp projektu, głos w głosowaniu, odpowiedzi Observe i Search). Kod sam mówi, że czas trwania tego okna przy prawdziwym stole nie jest zmierzony. DRUGIE PRZEJŚCIE: scripts/despair-award.mjs:28 przyznaje Despair na każdym createChatMessage na tym, kto jest głównym, bez strażnika na wiadomość - w oknie przekazania możliwe podwójne przyznanie; scripts/remnants.mjs:889-898 sendTraceDigest mogą wysłać obaj GM-owie na tych samych wierszach.
- **Jak odtworzyć:** W harness: przeładowanie GM1 przy GM2 online, gracz wysyła korektę Despair w chwili, gdy GM1 kończy ready; policzyć zapisy na obu.
- **Skutek przy stole:** Rzadkie podwojenie +1 albo utracona zmiana, najwyżej raz na przeładowanie głównego.
- **Zalecenie:** Uzgodnienie przy oddaniu roli: GM1 nie wykonuje pakietów, dopóki nie usłyszy, że GM2 oddał rolę (albo przez krótki okres po ready); wybrać per akcja, czy lepiej zgubić, czy podwoić.

#### ST-05. Gracz wczytujący się, gdy główny GM się wczytuje, bierze go za głównego i odrzuca pakiety GM-a, który faktycznie prowadzi stół

| | |
| --- | --- |
| Obszar | rozłączenia i przeładowania, głos |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/utils.mjs:571-573 (opisane w komentarzu); filtry tylko-od-głównego po stronie gracza: scripts/voice-client.mjs:378, scripts/fog.mjs:1443, scripts/bridge-guards.mjs:2252, scripts/passages-gm.mjs:393 |

- **Dowód:** Gracz, który nie widział połączenia GM1, liczy go jako gotowego; jego prośby askForX(primaryGmId()) idą do wczytującego się GM1 i giną do jego gmReady, a plan głosu GM2 jest ignorowany.
- **Jak odtworzyć:** GM1 (główny) i P1 naciskają F5 razem przy GM2 online; obserwować pokój głosu i mgłę P1 do gmReady GM1. Harness nie zbuduje tego stanu początkowego.
- **Skutek przy stole:** Na Forge wczytanie GM-a trwa 22-50 s, gracza 19-33 s: P1 może tyle siedzieć bez pokoju głosu albo z nieaktualną mgłą.
- **Zalecenie:** Przyjmować te pakiety od GM-a, który jest głównym po stronie GM-ów, gdy GM liczony przez gracza nie wysłał gmReady od wczytania gracza; albo pytać 'kto jest głównym' raz przy ready gracza.

#### ST-06. Zdjęcie maski nie jest odporne na przerwanie: wiersz usuwany przed przywróceniem wyglądu, a następna maska zapamiętuje '?' jako wygląd

| | |
| --- | --- |
| Obszar | utrata danych, odzysk po błędzie |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/mask-gm.mjs:365-376 (endMask: maskStore.drop przed token.update i portraitBack; błąd zapisu tylko logowany), 267-272 (maskKiller bez wiersza zapisuje lookOf(token) i portraitOf(killer) bez sprawdzenia isMaskedToken) |

- **Dowód:** Oryginalna nazwa, obraz i portret zabójcy są tylko w wierszu magazynu. Przeładowanie albo nieudany token.update między drop a przywróceniem zostawia żeton '?' z flagą masked i bez wiersza; nic w module nie szuka takich żetonów (brak naprawy w repair-window.mjs). Przy następnej masce tego aktora maskKiller zapisze '?' jako 'oryginalny' wygląd, więc kolejne endMask przywróci '?'. maskKiller robi odwrotnie i poprawnie (wiersz przed zapisem żetonów). DRUGIE PRZEJŚCIE: scripts/mask-gm.mjs:915-918 - każda zmiana x/y żetonu zamaskowanego zabójcy woła maskLeftRoom i endMask bez kolejki, więc ruch wieloetapowy może uruchomić kilka endMask (pewność niska). Dla porównania scripts/hide.mjs:313-324, 384 robi to dobrze: settleHides zamiata żetony z flagą bez wiersza przy każdym ready, zegarze i utworzeniu żetonu - maski takiego zamiatania nie mają.
- **Jak odtworzyć:** W harness: zamaskować zabójcę, podmienić token.update tak, by odrzucał, wywołać endMask; potem drugi incydent z maską i jego koniec. Odczytane z kodu, nie uruchomione.
- **Skutek przy stole:** Rzadkie (przeładowanie dokładnie przy zmianie pory dnia albo odmowa zapisu żetonu), ale skutek trwały: żeton i portret zostają '?', co przy stole może zdradzać zabójcę, a GM musi poprawiać ręcznie bez wiedzy, jaki był wygląd.
- **Zalecenie:** W endMask najpierw przywrócić żetony i portret, dopiero potem drop (albo oznaczyć wiersz 'ending' i dokończyć przy ready); w maskKiller nie zapisywać wyglądu żetonu, który już nosi maskę; naprawa w oknie Repairs dla żetonów z flagą masked bez wiersza.

#### ST-07. Nieudany zapis rekordu procesu jest połykany, więc werdykt może iść bez rekordu

| | |
| --- | --- |
| Obszar | odzysk w połowie procedury (werdykt) |
| Pewność | high |
| Wymaga stołu | tak |
| Gdzie | scripts/trial-progress.mjs:731-735 (writeTrialProgressInStep łapie błąd, loguje i zwraca next); scripts/verdict.mjs:509-512, 650-655 |

- **Dowód:** Ponieważ błąd jest ukryty, gałąź 'zapis się nie udał' w runSteps nie odpala dla werdyktu; applyVerdict idzie dalej bez blokady i bez rekordu applying. Przeładowanie zostawia wtedy nic do Finish, a drugi werdykt jest możliwy. Koniec rozdziału w tej samej sytuacji odmawia (chapter.mjs:1075). DRUGIE PRZEJŚCIE: scripts/vote.mjs:1125, 1159, 1202 - zamknięcie głosowania to dwa osobne zapisy; przeładowanie głównego albo połknięty drugi zapis zostawia głosowanie zamknięte bez wyniku i bez karty, a jedyne wyjście (ponowne otwarcie) kasuje karty starej rundy (497-500).
- **Jak odtworzyć:** W harness: podmienić zapis ustawienia rekordu procesu na odrzucający i uruchomić werdykt.
- **Skutek przy stole:** Wymaga odrzuconego zapisu ustawienia świata (np. chwilowy problem serwera), wtedy możliwy podwójny werdykt albo werdykt bez możliwości dokończenia.
- **Zalecenie:** Przy nieudanym zapisie rzucić albo zwrócić null i zatrzymać werdykt jak koniec rozdziału.

#### ST-08. Pierwsze naciśnięcie Verdict nie jest rezerwowane na głównym GM-ie

| | |
| --- | --- |
| Obszar | dwóch GM-ów, podwójne zapisy (werdykt) |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/verdict.mjs:463-468, 499-512; scripts/trial-progress.mjs:588-591 |

- **Dowód:** verdictRefusal czyta lokalną kopię verdictApplied; blokada nie-głównego GM-a idzie do głównego jako zwykła łatka bez sprawdzenia. Tylko Finish dostał rezerwację (TRIAL-03, verdict-claim.mjs).
- **Jak odtworzyć:** W harness: gm i gm2 zatwierdzają werdykt w jednym obiegu; policzyć karty werdyktu i Level Upy.
- **Skutek przy stole:** Dwóch GM-ów zatwierdzających w ciągu jednego obiegu: dwie karty werdyktu i dwie paczki Level Upów. Mało prawdopodobne, bo zwykle jeden GM prowadzi werdykt.
- **Zalecenie:** Krok rezerwacji jak claimVerdict, wykonywany na głównym przed pierwszym zapisem.

#### ST-09. Zegar zapisywany całym obiektem z dwóch GM-ów: wyścig między przeglądarkami może cofnąć pole

| | |
| --- | --- |
| Obszar | dwóch GM-ów, podwójne zapisy |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/clock.mjs:179-181 ({...before, ...patch} wewnątrz serialWrite); scripts/utils.mjs:412-418 (serialWrite kolejkuje tylko w jednej przeglądarce); wołający nie kierowani do głównego: scripts/gm-campaign.mjs:511, scripts/chapter.mjs:809, scripts/clock.mjs:469, 878; ten sam wzór settings.mjs:4355, facilities-gm.mjs:83 |

- **Dowód:** E17-T1 zmierzył i naprawił wyścig w jednej przeglądarce; dwa zapisy z dwóch przeglądarek w jednym obiegu dalej nadpisują swoje pola. Znak resetu sezonu też żyje w zegarze (season-wipe.mjs:860). DRUGIE PRZEJŚCIE: Ten sam wzór (cały obiekt z kopii jednej przeglądarki): scripts/despair.mjs:309-324 (pule Despair), scripts/settings.mjs:4350-4356 (bodiesFound, bez przycinania w sezonie), scripts/sfx.mjs setSoundFor (sfxMap), scripts/call-world.mjs:154-169, 187-202 (sealedRooms i restrictions, zapisywane lokalnie, gdy główny nie jest aktywny), scripts/gm-stores.mjs:2318-2322 (caseMark; utracone tiesSettledAt uruchamia settleTieStates ponownie i zamienia decyzje tiedToCrime: false na null), scripts/trial-progress.mjs (ST-45).
- **Jak odtworzyć:** W harness: gm i gm2 wywołują setClock z różnymi polami w jednym obiegu sieci.
- **Skutek przy stole:** Cofnięte pole (np. pora dnia), w najgorszym razie zgubiony znak resetu. Okno to jeden obieg; wiele akcji i tak idzie przez głównego.
- **Zalecenie:** Zapisy zegara przez głównego GM-a albo gorące pola w osobnych kluczach.

#### ST-10. Chwilowy zanik sieci GM-a: drugi GM zwalnia jego rezerwacje kart, choć jego okno orzeczenia jest dalej otwarte

| | |
| --- | --- |
| Obszar | rozłączenia, dwóch GM-ów |
| Pewność | low |
| Wymaga stołu | tak |
| Gdzie | scripts/gm-bridge.mjs:305 (releaseClaimsOf przy każdym odejściu GM-a); scripts/call-gm.mjs:1099-1111, 1197-1207 |

- **Dowód:** GM1 bez przeładowania trzyma rezerwację w pamięci; GM2 widzi kartę wolną i ją bierze; GM1 po powrocie jako główny ma dalej swoją rezerwację i jego 'done' jest przyjmowane. Orzeczenia wykonywane w przeglądarce orzekającego (wybór cechy, Hope Cuba, efekt przedmiotu, odpowiedzi Search/Observe) sprawdzają tylko claimLostHere.
- **Jak odtworzyć:** Wymaga zerwania gniazda bez przeładowania (harness tego nie umie, LIVE-E132-21).
- **Skutek przy stole:** Możliwe podwójne orzeczenie jednej karty. Okno wąskie: Forge przeładowuje stronę po ok. 6,5 s offline (FORGE-04).
- **Zalecenie:** W gmSocketBack sprawdzić własne rezerwacje z magazynem i anulować te, których magazyn już nie pokazuje.

#### ST-11. Tak GM-a na Hope Call ginie, gdy rola głównego zmieni się między tak a uzbrojeniem

| | |
| --- | --- |
| Obszar | dwóch GM-ów, przejęcie roli |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/bridge-guards.mjs:1114, 1150-1160 (tak trzymane tylko w pamięci głównego); scripts/call-gm.mjs:603-611, 729-737 (bez sprawdzenia roli) |

- **Dowód:** GM2, prowadząc stół podczas przeładowania GM1, mówi tak; gmReady GM1 dociera przed call.arm gracza; GM1 odmawia ('no GM's yes stands'), a timer GM2 pisze na karcie 'Nobody answered in time'.
- **Jak odtworzyć:** W harness: tak od gm2 w czasie przeładowania gm, potem call.arm po ready gm.
- **Skutek przy stole:** Nic nie jest pobierane, ale gracz musi prosić ponownie i dostaje mylącą informację.
- **Zalecenie:** Zapisać tak w magazynie GM-ów albo przekazać je przy drpgPrimaryChanged.

#### ST-12. Wygaśnięcie rezerwacji i kart porównuje stemple z zegarów różnych komputerów

| | |
| --- | --- |
| Obszar | dwóch GM-ów, zgodność z Forge |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/config.mjs:584 (serverNow); scripts/call-gm.mjs:180-184, 1229 (claimRanOut) |

- **Dowód:** Na Forge serverTime był czasem działania serwera, więc serverNow wraca do zegara każdego komputera (E90). Po zmianie roli nowy główny porównuje row.at i data-expires starego głównego ze swoim zegarem.
- **Jak odtworzyć:** Dwa GM-y z zegarami przesuniętymi o ponad 2 minuty, przeładowanie głównego przy trzymanej rezerwacji.
- **Skutek przy stole:** Zegar nowego głównego do przodu o ponad 2 min: każda rezerwacja od razu wygasła (ochrona przed przejęciem znika); do tyłu: karty dłużej otwarte. Przy synchronizacji NTP zwykle bez skutku.
- **Zalecenie:** Stemplować zegarem hybrydowym magazynu GM-ów albo zapisywać czas trwania i chwilę odbioru.

#### ST-13. Reset sezonu nie proponuje kopii zapasowej

| | |
| --- | --- |
| Obszar | utrata danych (reset sezonu) |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/season-wipe.mjs:197-215 (resetSeason); porównaj scripts/chapter.mjs:295, 529 (backupReminder i Back up w oknie końca rozdziału) |

- **Dowód:** Okno resetu samo mówi, że nie da się go cofnąć żadną drogą modułu; usuwa przedmioty, czat i schowki; cofnięcie części z magazynów wymaga pliku kopii sprzed resetu. backupReminder jest wołany tylko w chapter.mjs.
- **Jak odtworzyć:** Otworzyć Reset season: brak przypomnienia i przycisku Back up.
- **Skutek przy stole:** Pomyłkowo zaznaczony reset jest nie do odzyskania (poza kopią świata Forge, jeśli istnieje).
- **Zalecenie:** backupReminder() i przycisk Back up w oknie resetu oraz wskazówka o kopii świata na Forge.

#### ST-14. Wejście i wyjście z Class Trial: krok, który rzucił, trafia tylko do logu; zanik gniazda GM-a uruchamia dokończenie dwa razy

| | |
| --- | --- |
| Obszar | odzysk w połowie procedury (Class Trial) |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/clock.mjs:1170-1179 (krok oznaczony failed, log i lista błędów panelu, bez szeptu do GM-ów; phaseStepsLeft pomija go na stałe), 1229-1231 |

- **Dowód:** Dokończenie przy odejściu GM-a odpala też przy chwilowym rozłączeniu bez przeładowania; główny wykonuje pozostałe kroki, gdy strona piszącego jeszcze je wykonuje. Krok budżetu jest bezpieczny; szept 'deaths' i podążanie sceny powtarzają się. DRUGIE PRZEJŚCIE: scripts/trial-scene.mjs:162-175, 745-759 - pokój wyjścia wybrany przy End the trial jest tylko w pamięci tego GM-a; gdy kroki fazy dokańcza się po przeładowaniu (clock.mjs:1204), żywi idą do domyślnego miejsca.
- **Jak odtworzyć:** Wymaga zerwania gniazda bez przeładowania podczas wejścia do procesu.
- **Skutek przy stole:** GM może nie wiedzieć, że krok wejścia się nie wykonał; podwójne powiadomienia przy zaniku sieci.
- **Zalecenie:** Szept do GM-ów o nieudanym kroku; przed dokończeniem cudzego wiersza sprawdzić bridge.gmReady piszącego.

#### ST-15. Widoczność: pełny przebieg po każdym createToken i deleteToken bez łączenia, więc masowe usuwanie jest O(n^2) na każdym kliencie

| | |
| --- | --- |
| Obszar | wydajność przy rosnącym świecie |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/visibility.mjs:68-69 (applyAll na create/delete), 234-260 (przegląd co sekundę w ruchu), 1171-1196 (sightPass po wszystkich żetonach); masowe usuwanie: scripts/remnants.mjs:1272 (reset sezonu), scripts/chapter.mjs:287 (koniec rozdziału) |

- **Dowód:** Gracze mają już łączenie (wholePassSoon), GM nie. Druga krzywa fps S8 (spadek przy 240 śladach) jest niewyjaśniona; nic w module nie rośnie z liczbą śladów w spoczynku, więc to raczej koszt zdarzeń niż klatki.
- **Jak odtworzyć:** W harness: usunąć 200 śladów naraz i policzyć visibility.applyToToken w game.drpg.counters() na GM-ie i graczu.
- **Skutek przy stole:** Chwilowe przycięcie przy końcu rozdziału i resecie z dużą liczbą śladów; skala nieznana bez stołu.
- **Zalecenie:** Łączyć przebiegi create/delete w jednej mikrotask, także na GM-ie; zapisywać różnice counters() na każdym poziomie S8.

#### ST-16. Wynik S6 (2 MB/h przez dwie godziny) pochodzi w większości ze stron w tle

| | |
| --- | --- |
| Obszar | pamięć i wydajność w długiej sesji (dowód) |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | docs/dev/v2/F3-forge-PC-2.md S6; scripts/fog.mjs:3970-3971, 4039; scripts/glass.mjs:3813 |

- **Dowód:** P4 przez 7337 s: fog.driftTick 17 667 (ok. 2,4/s, a widoczna strona robi ok. 60/s, bo to callback tickera PIXI), glass.pulseFrame 4293 (ok. 0,6/s, a pętla nic nie robi przy document.hidden). Okna były więc przez większość czasu w tle albo zakryte; fps() mierzono tylko w kilku chwilach.
- **Jak odtworzyć:** Powtórzyć S6 z każdym oknem na wierzchu (jedno na ekran) albo zapisywać document.visibilityState przy każdej próbce.
- **Skutek przy stole:** Wzrost pamięci i liczniki zaniżają sesję graną na pierwszym planie. Samo 2 MB/h nie jest przez to błędne, ale nie dowodzi tego, co mówi.
- **Zalecenie:** Jak w repro; do tego czasu nie traktować S6 jako dowodu na długą sesję na pierwszym planie.

#### ST-17. Blokada mikrofonu gracza egzekwowana w przeglądarce tego gracza

| | |
| --- | --- |
| Obszar | głos (mute) |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/voice-tile.mjs:1139, 1779, 2194; scripts/voice-client.mjs:915-924 |

- **Dowód:** Blokada zapisuje BROADCAST_AUDIO, ale według odczytu modułu avclient 0.6.8 nie przenosi zmiany uprawnień na żywą ścieżkę, więc strona gracza sama wycisza ścieżkę (przy przerysowaniu i co 10 s). Czy serwer LiveKit odmawia publikacji, nie sprawdzone. Podręcznik mówi 'holds as far as Foundry's block does' (gm-handbook.en.md:884).
- **Jak odtworzyć:** Przy stole: zablokować mikrofon gracza i w jego konsoli odblokować ścieżkę.
- **Skutek przy stole:** Gracz z konsolą prawdopodobnie może się odciszyć (np. zamaskowany zabójca albo zmarły na procesie). Do 10 s opóźnienia blokady.
- **Zalecenie:** Sprawdzić przy stole uprawnienia tokenu avclient-livekit (canPublish).

#### ST-18. Werdykt przerwany przeładowaniem własnego GM-a może dokończyć tylko ten GM, póki jest połączony

| | |
| --- | --- |
| Obszar | odzysk w połowie procedury (werdykt), zgodność z notą wydania |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/verdict.mjs:1070 |

- **Dowód:** Gdy 'by' jest połączony i jest innym GM-em, werdykt nie liczy się jako zatrzymany; inni GM-owie czytają 'finishTaken'. Brak odpowiednika halted, którym TRIAL-01 naprawił koniec rozdziału. Właściciel zatwierdził to jako TRIAL-11 (LINE-T3-REPORT P3), ale nota wydania mówi 'Any full GM can finish a stopped verdict' bez zastrzeżenia.
- **Jak odtworzyć:** GM2 zaczyna werdykt, przeładowuje się w połowie; GM1 próbuje Finish.
- **Skutek przy stole:** Drugi GM czeka, aż pierwszy dokończy albo wyjdzie; mylące przy stole, bez utraty danych.
- **Zalecenie:** Zapisywać halted przy ready tego GM-a (jak markHaltedEnd) albo zawęzić zdanie w nocie wydania.

#### ST-19. Ok. 4,6 MB JavaScriptu (gzip) do pobrania i parsowania przy każdym wczytaniu

| | |
| --- | --- |
| Obszar | wydajność (czas wczytania) |
| Pewność | low |
| Wymaga stołu | tak |
| Gdzie | scripts/module.mjs (258 plików importowanych statycznie, 13,97 MB surowo, 4,58 MB gzip, w większości komentarze); scripts/diagnostics.mjs:684 (linia 'Module files fetched') |

- **Dowód:** Zmierzone skryptem na grafie importów (przegląd A4). Pliki testów (ok. 20 MB) nie są ładowane przy starcie. Wpływ na 19-50 s wczytania na Forge nie jest zmierzony.
- **Jak odtworzyć:** Odczytać 'Module files fetched' w diagnostyce na Forge.
- **Skutek przy stole:** Nieznany; może być częścią długiego wczytania po F5, które przy FORGE-04 wyrzuca ludzi ze stołu na 30-48 s.
- **Zalecenie:** Najpierw zmierzyć na Forge; jeśli koszt jest realny, usuwać komentarze tylko w buildzie wydania.

#### ST-29. Rekord rzutu rysowanego przez GM-a zapisywany na końcu: odejście GM-a albo wyjątek w środku daje rzut bez rekordu, a przy dwóch GM-ach drugi rzut za jedną opłaconą akcję

| | |
| --- | --- |
| Obszar | rozłączenia, podwójne zapisy (rzuty) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/roll-draw.mjs:1742 (writeDrawnMessage najpierw), 1760-1784 (dualityUpdate, handleTriggers, updateResources do 2 s, spendCallsByNonce, giveBackLoadedDie), 1785 (keepRecord), 2725-2733 (drawAgainOf szuka tylko w rekordzie), 368 (resend: true); scripts/bridge-guards.mjs:1850, 2284-2288 |

- **Dowód:** Sprawdzone w kodzie (kolejność 1742 -> 1785). Główny A pisze wiadomość, przeładowuje się przed keepRecord; prośba gracza idzie ponownie do GM-a B; again nie znajduje rekordu, a bilet płatności B nie był oznaczony jako rysowany, więc B rzuca drugi raz. Albo wyjątek po wiadomości: kości stoją, rekordu nie ma, rozliczenie i Reroll są odmawiane.
- **Jak odtworzyć:** W harness: przerwać rysowanie po writeDrawnMessage (jak cutRerollAfter) przy dwóch GM-ach.
- **Skutek przy stole:** Podwójna karta rzutu i możliwie podwójne Hope/Fear, albo rzut opłacony i pokazany, którego nic nie rozlicza. Okno od ułamka sekundy do 2 s.
- **Zalecenie:** Zapisać minimalny rekord (rollId, requestId, messageId, userId) zaraz po writeDrawnMessage i uzupełnić na końcu, jak dziennik Rerolla (reroll.mjs:622-715).

#### ST-30. Dwa Calle uzbrajane na tej samej postaci naraz: jeden znika po opłaceniu

| | |
| --- | --- |
| Obszar | podwójne zapisy (Calls) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/call-effects.mjs:442-455 (appendArmedCall: await judgedFor, potem odczyt flagi i setFlag całej listy), 531-545 (spendCallsByNonce); scripts/bridge-table.mjs:957-995 (ACTION_ARM bez queue); scripts/bridge-runs-records.mjs:599-607 (opłata w kolejce kupującego, nie celu); ten sam wzór facilities-gm.mjs:231, timed-effects.mjs:156 |

- **Dowód:** Sprawdzone w kodzie: odczyt pendingCallsRaw po await i zapis całej tablicy; flaga aktora zmienia się dopiero po odpowiedzi serwera, więc drugi zapis nadpisuje pierwszy.
- **Jak odtworzyć:** W harness: dwa judge(call.arm) od dwóch graczy na jeden cel w tym samym takcie; policzyć wpisy pendingCall.
- **Skutek przy stole:** Rzadkie (dwa Supporty na jedną osobę w 100-500 ms), ale opłacony Call znika i nikt o tym nie wie.
- **Zalecenie:** serialWrite(`armed:${actor.id}`) wokół appendArmedCall i spendCallsByNonce albo kolejka ACTION_ARM po celu.

#### ST-31. Akcje infiltracji (drzwi, Keep Watch, Tail, Dash, Hide) tracą akcję i rzut, gdy główny GM odpadnie w trakcie prośby, a GM-owie o tym nie wiedzą

| | |
| --- | --- |
| Obszar | rozłączenia i przeładowania |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/action-doors.mjs:39-43, 106-113, 162-175; action-watch.mjs:40-47; action-tail.mjs:136-171; action-listen.mjs:420-431; scripts/bridge-table.mjs:165-254, 293 (bez resend, untilPrimaryLeaves, expired); scripts/bridge-guards.mjs:2052-2059 |

- **Dowód:** Akcja wydana, rzut wykonany, przy !res.ok po prostu return null; po potwierdzeniu gracz czeka do 180 s. Dla porównania Observe i Analyze wysyłają requestResolveLost (action-observe.mjs:185-193, action-analyze.mjs:275-279), a Echoes zwraca akcję (action-listen.mjs:399).
- **Jak odtworzyć:** W harness: zerwać głównego między rollTrait a odpowiedzią door.shut.
- **Skutek przy stole:** Gracz po cichu traci akcję podczas przeładowania GM-a; GM dowiaduje się, tylko jeśli gracz powie.
- **Zalecenie:** resend: true (rolled już deduplikuje) i untilPrimaryLeaves, albo karta zgubionego rzutu jak w Observe.

#### ST-32. Opłata za klucze (Key fee) może zostać pobrana dwa razy przy dwóch naciśnięciach "charge again"

| | |
| --- | --- |
| Obszar | dwóch GM-ów, podwójne zapisy |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/key-remnants.mjs:741 (sprawdzenie keysCharged), 774 (await keyFeeOf), 786 (setTrialProgress keysCharged dopiero tu), 869-881 (przycisk na karcie u każdego GM-a); scripts/bridge-table.mjs:1199-1205 (bez queue) |

- **Dowód:** Sprawdzone w kodzie: między sprawdzeniem a stemplem jest await keyFeeOf (czeka na audyt). Dwa żądania keys.charge przechodzą sprawdzenie i oba wołają adjustDespair na każdej puli.
- **Jak odtworzyć:** W harness: dwa równoczesne chargeForUnfoundKeys() z fee.short > 0; policzyć adjustDespair.
- **Skutek przy stole:** Każda pula Monokumy dostaje podwójny Despair (np. +12 zamiast +6) - przypadek, któremu komentarz w 719-723 chce zapobiec.
- **Zalecenie:** serialWrite("keys-charge") albo kolejka mostu, albo stempel przed pierwszym await z cofnięciem przy wstrzymaniu.

#### ST-33. Dwa Take z tego samego ciała naraz zostawiają dwa ślady łupu i gubią nazwy przedmiotów

| | |
| --- | --- |
| Obszar | podwójne zapisy (śledztwo) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/handover.mjs:803-860 (markBodyDisturbed: get, await placeRemnant, patch), 463-540 (lootBody); scripts/bridge-table.mjs:928-953 (bez queue); scripts/bridge-guards.mjs:1874 |

- **Dowód:** Przenoszenie przedmiotów jest bezpieczne (inventory.mjs:1178-1179 serializuje po aktorach), ślad nie.
- **Jak odtworzyć:** W harness: dwa lootBody przez Promise.all dla dwóch biorących; policzyć ślady łupu i lootTraceStore.get(body).taken.
- **Skutek przy stole:** Dwa ślady "naruszonego ciała", pierwszy osierocony; nazwy pierwszego Take brakują w notatce.
- **Zalecenie:** Kolejka body:<bodyId> dla wpisu łupu albo serialWrite wokół markBodyDisturbed.

#### ST-34. Zasłona "przy światłach" otwarcia żyje tylko w pamięci głównego: przeładowanie albo zmiana roli zdejmuje ją w trakcie oceny

| | |
| --- | --- |
| Obszar | przeładowania, tajność zabójcy |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/mask-gm.mjs:560 (let lightsJudging = false), 657-661, 679, 700, 910-913 (settle przy ready, updateSetting, odejściu GM-a); scripts/eclipse.mjs:478 |

- **Dowód:** Nowa przeglądarka ma flagę false; settle przy ready albo przy odejściu GM-a zdejmuje zasłonę z wierszy "lights", których incydent jeszcze się nie otworzył. Ta sama klasa co ST-01 (stan oceny przy światłach w pamięci).
- **Jak odtworzyć:** W harness: veilAtTheLights, przeładowanie głównego przed lightsJudged, odczyt widoczności żetonu zabójcy u gracza.
- **Skutek przy stole:** Żeton zabójcy widoczny dla innych graczy w trakcie oceny, do otwarcia incydentu. Wyciek tajemnicy, nie awaria.
- **Zalecenie:** Trzymać stan oceny na wierszu albo w magazynie GM-ów.

#### ST-35. Okno Students, Apply: wyjątek w połowie zostawia część postaci zmienionych, bez słowa GM-owi i bez informacji dla innych GM-ów

| | |
| --- | --- |
| Obszar | obsługa błędów |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/gm-students.mjs:909-971 (pętla po aktorach bez try), 974-979 (tellOtherGms po pętli), 819-823 (wołający bez catch) |

- **Dowód:** reviveCharacter albo publishDeath rzuca przy aktorze 2: aktor 1 zmieniony, reszta nie; brak "stateSaved" i błędu, szept do innych GM-ów pominięty, odrzucenie nieobsłużone.
- **Jak odtworzyć:** W harness: podmienić publishDeath na rzucające dla drugiego aktora.
- **Skutek przy stole:** Mieszany stan gry, GM nie widzi, które wiersze weszły.
- **Zalecenie:** try/catch na aktora, lista porażek w powiadomieniu, szept o tym, co weszło.

#### ST-36. Pułapka może zostać zużyta bez karty dla GM-a albo wysłać dwie karty za jedno wyzwolenie

| | |
| --- | --- |
| Obszar | obsługa błędów, podwójne zapisy (pułapki) |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/traps.mjs:294-295 (stampFired przed kartą), 331-359 (wynik callGm pominięty), 367-375 (stampFired bez sprawdzenia firedAt), 106-135 (zbuforowany armed()); scripts/call-gm.mjs:992-1037 (callGm zwraca false przy nieudanym szepcie, nie rzuca) |

- **Dowód:** Nieudany szept: pułapka oznaczona jako wyzwolona i rozbrojona, karty brak. Dwa zdarzenia tej samej pułapki prawie naraz: oba przechodzą armedIn i oba wysyłają kartę.
- **Jak odtworzyć:** W harness: handleTrapEvent dwa razy bez await; osobno whisperToGms odrzucające.
- **Skutek przy stole:** Pułapka morderstwa cicho zużyta (wygląda, jakby nikt nie wszedł) albo podwójna karta, wbrew zasadzie "powiedz GM-owi raz".
- **Zalecenie:** W kroku serialWrite ponownie czytać firedAt; przy false z callGm cofnąć firedAt albo szepnąć "pułapka wyzwolona, karta nie wyszła".

#### ST-37. Efekty czasowe: nieudany zapis magazynu po zapisie arkusza zostawia zły arkusz i zatrzymuje pętlę końca efektów

| | |
| --- | --- |
| Obszar | obsługa błędów, magazyny GM-ów |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/timed-effects.mjs:195-196 (give przed writeList), 216-226 (writeList poza try), 237-243, 111-117, 386-399, 430-436 |

- **Dowód:** take odejmuje od bieżącej wartości (value - n), nie jest idempotentne; wiersz zostaje po nieudanym zapisie, więc następna granica odejmie drugi raz.
- **Jak odtworzyć:** Podmienić timedEffectStore.patch na jednorazowo odrzucające, dać +2 Body, przesunąć porę dnia dwa razy.
- **Skutek przy stole:** Cecha 2n w dół albo premia na stałe; tylko przy nieudanych zapisach magazynu (np. limit localStorage).
- **Zalecenie:** Wiersz przed give albo stan "pending"; writeList w try; take z zapamiętaną wartością.

#### ST-38. Undo audytu arkusza zapisane jako wykonane przed zapisem; nieudany zapis zostawia kartę "undone" bez ponowienia

| | |
| --- | --- |
| Obszar | obsługa błędów (audyt arkusza) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/sheet-audit.mjs:2874-2879 (decided przed trustedWrite/Create/Delete), 696-703 (inOrder połyka błąd), 2883, 2948, 3226 |

- **Dowód:** Komentarz mówi, że oznaczenie najpierw jest celowe (decyzja raz); nieudanego zapisu nic nie obsługuje.
- **Jak odtworzyć:** W harness: trustedCreate z keepId i kolidującym id.
- **Skutek przy stole:** GM wierzy, że niedozwolona zmiana arkusza gracza została cofnięta, a nie została.
- **Zalecenie:** Przy porażce zapisać decided.failed albo cofnąć decided i szepnąć GM-owi.

#### ST-39. Tabela przedmiotów pokoju bez losowania ze zwracaniem cicho zawodzi przy Search gracza

| | |
| --- | --- |
| Obszar | obsługa błędów, zgodność z v14 |
| Pewność | low |
| Wymaga stołu | tak |
| Gdzie | scripts/tables-pools.mjs:715-742 (drawFrom: catch { return null }), 903-957; scripts/action-search.mjs:594; moduł sam tworzy pule z replacement: true (tables-editor.mjs:154), tabel GM-a nie sprawdza |

- **Dowód:** Na tabeli bez replacement draw() Foundry oznacza wynik jako wylosowany (zapis, którego gracz nie może zrobić) albo tabela się opróżnia; błąd połknięty, Search spada do pul ogólnych.
- **Jak odtworzyć:** Przy stole: tabela pokoju z replacement wyłączonym, Search gracza.
- **Skutek przy stole:** Przygotowany łup pokoju nigdy nie wypada, nikt nie wie dlaczego.
- **Zalecenie:** draw z { replacement: true } albo roll bez zapisu; przynajmniej ostrzeżenie GM-a raz na tabelę.

#### ST-40. Nagrody za motywy nie są dawane raz na rekord: ponowienie albo wyjątek może dać Hope za Monokuma Motive dwa razy, a nagroda osobista może przepaść

| | |
| --- | --- |
| Obszar | obsługa błędów, dwóch GM-ów (motywy, 1.2.130) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/motives.mjs:423-434 (rewardMonokumaMotive: pętla bez catch i bez strażnika), 361-367 (done przed giveMotiveHope); scripts/rules.mjs:122-149 (endMotive przed wyczyszczeniem ustawienia; setMotive nie idzie przez głównego); scripts/sheet-audit.mjs:1041 |

- **Dowód:** Log wyniku deduplikuje po record.id, nagroda nie. Wyjątek przy jednym uczniu przerywa pętlę i ogłoszenie, motyw zostaje; ponowienie płaci znowu tym, którzy już dostali. Dwóch GM-ów naciska Withdraw w tej samej sekundzie - obaj płacą.
- **Jak odtworzyć:** W harness: trustedWrite rzucające dla drugiego ucznia, setMotive(null, { passed: true }) dwa razy, odczyt Hope.
- **Skutek przy stole:** Nadmiarowe Hope (do maksimum) albo utracona nagroda, cicho dla graczy.
- **Zalecenie:** Znacznik rewarded z listą zapłaconych na wierszu logu; catch na aktora; dla motywu osobistego Hope przed done albo znacznik rewardOwed.

#### ST-41. Ręcznie włączony utwór GM-a w trakcie przełączania muzyki przez głównego jest przeoczony; muzyka tła gra pod nim do przeładowania

| | |
| --- | --- |
| Obszar | dwóch GM-ów, wyścig (muzyka) |
| Pewność | low |
| Wymaga stołu | tak |
| Gdzie | scripts/music-play.mjs:52-57 (applyDepth na całą stronę), 966-989 (watchManualPlayback pomija updatePlaylistSound przy ourDoing()), 553-597 (crossfade trzyma asOurs przez await sieci), 296-309 |

- **Dowód:** Kliknięcie utworu w oknie kilkuset ms crossfade (częste zaraz po zmianie fazy) wygląda jak zapis modułu; onManualStart nie rusza, nic nie jest wstrzymane.
- **Jak odtworzyć:** Przy stole: zmiana fazy i od razu ręczne włączenie utworu przez drugiego GM-a.
- **Skutek przy stole:** Dwie muzyki naraz do przeładowania.
- **Zalecenie:** Oznaczać własne zapisy per dokument (id dźwięku/playlisty), nie licznikiem strony.

#### ST-42. Przeniesienie zmiany nazwy pokoju przerwane w połowie nigdy nie jest dokończone i mówi o tym tylko konsola

| | |
| --- | --- |
| Obszar | odzysk w połowie procedury, obsługa błędów (mgła, pokoje) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/fog.mjs:830 (tylko z hooka update), 835-866 (carryRename: catch tylko error()), 874-904 (carryRoomInWorld: wiele zapisów po kolei), 910-915 (rekordy zmiany usuwane na końcu) |

- **Dowód:** Wyjątek albo przeładowanie głównego w trakcie zatrzymuje resztę; warunek hooka już nie wystąpi; nic nie czyta pozostałych flag RENAMED_FROM przy ready; brak szeptu do GM-ów.
- **Jak odtworzyć:** W harness: carryPassageRooms rzucające albo przeładowanie głównego zaraz po zmianie nazwy.
- **Skutek przy stole:** Pokój znowu we mgle dla graczy, którzy go odkryli, karty projektów znikają z tacki, przejścia wskazują starą nazwę - GM nie wie.
- **Zalecenie:** Szept o tym, co przeniesiono, a co nie; przy ready głównego ponowić przeniesienie dla elementów z RENAMED_FROM.

#### ST-44. Użycie przedmiotu: nieudane przywrócenie i tak zużywa przedmiot, a nieudane zużycie zostawia go do ponownego użycia

| | |
| --- | --- |
| Obszar | obsługa błędów (przedmioty) |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/use-items.mjs:575-576 (useItem), 785-791 (restore łapie i zwraca {}), 816-823 (consume łapie i loguje), 1121-1122 (grantItemEffect) |

- **Dowód:** Restore rzuca, zwraca {}, consume i tak łamie albo zmniejsza przedmiot; gracz słyszy "used: nothing". Odwrotnie: restore wchodzi, consume rzuca - darmowe kolejne użycie.
- **Jak odtworzyć:** W harness: trustedWrite rzucające dla aktora, użyć zestawu Tier 1.
- **Skutek przy stole:** Stracony przedmiot albo darmowe użycie; rzadkie.
- **Zalecenie:** Zużywać tylko, gdy przywrócenie się zapisało; mówić o porażce.

#### ST-45. Rekord procesu zapisywany lokalnie przez drugiego GM-a przy braku odpowiedzi, choć główny żyje

| | |
| --- | --- |
| Obszar | dwóch GM-ów, podwójne zapisy (Class Trial) |
| Pewność | medium |
| Wymaga stołu | tak |
| Gdzie | scripts/trial-progress.mjs:668-676 (askRecord), 718-736 (zapis lokalny przy każdym wyniku nie-odmowie, także noAnswer po 8 s lub 180 s); komentarz 594-605 mówi tylko o "the primary left"; wołający verdict.mjs:518, 649, 652, 767, 879, 1166, 1174, trial-floor-ui openDebate, key-remnants.mjs:786 |

- **Dowód:** Zapis {...before, ...change} z kopii tej przeglądarki, game.settings.set zastępuje całość - głos, potwierdzenie albo Finding zapisany przez głównego w międzyczasie może zostać cofnięty; pomija recordPatchOf, więc objections albo closing może zapisać nie-główny GM.
- **Jak odtworzyć:** Wymaga głównego zbyt wolnego, by odpowiedzieć na czas (przeciążona karta, opóźnienie Forge).
- **Skutek przy stole:** Cofnięty głos lub ustalenie w procesie przy wolnym głównym.
- **Zalecenie:** Zapis lokalny tylko, gdy główny naprawdę odszedł (primaryGone albo brak aktywnego), i przez recordPatchOf.

#### ST-46. Wygasłe Objection oznaczane jako zwrócone przed zwrotem ceny

| | |
| --- | --- |
| Obszar | obsługa błędów (Class Trial, 1.2.130) |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/trial.mjs:1834-1859 (refundLapsedObjection: refunded: true najpierw, potem refundPrice), wołane z trial-floor advanceFrom 1857-1860 |

- **Dowód:** Gdy refundPrice zwróci false albo rzuci, cena przepada na stałe; tylko linia w konsoli.
- **Jak odtworzyć:** W harness: refundPrice zwracające false.
- **Skutek przy stole:** Gracz traci akcję/Sanity/Hope za Objection, którego nikt nie słyszał - dokładnie to, co 1.2.130 miało zwracać.
- **Zalecenie:** Oznaczać po zwrocie albo szepnąć GM-om o porażce.

#### ST-47. Ujawnienie Monokumy (Reveal) przerywa się przy wyjątku, a ponowne naciśnięcie może rozdać duplikaty

| | |
| --- | --- |
| Obszar | odzysk w połowie procedury (Class Trial) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/trial-modes.mjs:467-489 (revealInStep) |

- **Dowód:** Wyjątek createTruthBullet dla jednego uczestnika przerywa pętlę przed markKeyFound i recordKeyRevealed; deduplikacja tylko po row.tokenId, więc klucz bez śladu na mapie dostają drugi raz ci, którzy już go mają.
- **Jak odtworzyć:** W harness: createTruthBullet rzucające dla drugiego uczestnika, potem Reveal ponownie.
- **Skutek przy stole:** Podwójne Truth Bullety u części graczy.
- **Zalecenie:** try/catch na aktora albo pomijanie posiadających kulę o tej samej nazwie i treści.

#### ST-48. Przełączenie pokoju głosu nie ma limitu czasu: jedno zawieszone connect zamraża głos do przeładowania

| | |
| --- | --- |
| Obszar | głos (LiveKit) |
| Pewność | low |
| Wymaga stołu | tak |
| Gdzie | scripts/voice-client.mjs:388-391 (jeden łańcuch), 691-705 (await game.webrtc.connect()/disconnect() bez limitu), 294 (selfCheck wraca przy applying) |

- **Dowód:** Gdy connect nigdy się nie rozstrzygnie, applying zostaje true, kolejne przypisania czekają, samosprawdzenie i ponowne łączenie nie ruszają, kafelek pokazuje "Connecting". Czy avclient-livekit 0.6.8 ma własny limit, nie sprawdzone.
- **Jak odtworzyć:** Przy stole albo w shimie: connect, który nie wraca.
- **Skutek przy stole:** Gracz bez głosu do F5 (Forge S5 mierzył connecty 1,5-6,9 s, zawieszenia nie widział).
- **Zalecenie:** Wyścig connect z limitem ok. 30 s i wynik "failed".

#### ST-49. Publiczna flaga barykady może zostać bez wiersza magazynu, co zamyka pokój do resetu sezonu

| | |
| --- | --- |
| Obszar | obsługa błędów, magazyny GM-ów (drzwi) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/doors-gm.mjs:491-499 (endBarricade: drop wiersza, potem setRoomBarricaded(false) kawałek po kawałku, movement.mjs:127-137), 505-540 (inne zdejmowania chodzą tylko po wierszach); jedyne czyszczenie po fladze: actions.mjs:518-519 (reset sezonu) |

- **Dowód:** Ta sama kolejność co ST-06 (wiersz usuwany przed efektem). Brak wiersza w kopii głównego (ST-02) daje to samo.
- **Jak odtworzyć:** W harness: unsetFlag odrzucające podczas endBarricade.
- **Skutek przy stole:** Wejścia graczy przez drzwi tego pokoju odmawiane (barricadedFrom) do końca sezonu.
- **Zalecenie:** Najpierw zdjąć flagę, wiersz na końcu, albo zamiatać flagi bez wiersza przy zmianie pory dnia.

#### ST-50. Późniejsze kroki granicy pory dnia nie są zapisywane, a nieudany zapis jednej postaci je zatrzymuje

| | |
| --- | --- |
| Obszar | odzysk w połowie procedury (zegar) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/clock.mjs:469-475 (refilledFor przed uzupełnieniem), 914-915 (resetAllActions i SearchTokens.reset bez osłony); scripts/actions.mjs:492-496 (pętla bez catch na aktora); por. eclipse.mjs:321-333 (to samo uzupełnienie osłonięte) |

- **Dowód:** Odrzucone doc.update albo przeładowanie GM-a po setClock zostawia dalsze postacie bez akcji, pieczęcie, łapówki, nagrody i motyw nie tykają, brak ogłoszenia i SYNC; nic nie zapisuje pół-zrobionej granicy (zmiany fazy mają phaseStepStore, ta nie).
- **Jak odtworzyć:** W harness: update jednej postaci odrzucające przy advanceTimeOfDay.
- **Skutek przy stole:** Część graczy bez akcji w nowej porze dnia; naprawa ręczna (Edit campaign albo cofnięcie i Next).
- **Zalecenie:** Kroki granicy w dzienniku jak phaseSteps; catch na aktora.

#### ST-51. Zatwierdzenie przekształcenia (reshape) oznaczane przed zmianą śladu

| | |
| --- | --- |
| Obszar | obsługa błędów (sprzątanie) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/cleanup-reshape.mjs:606 (ruled), 666, 684 (reshapeTrace bez catch) |

- **Dowód:** Wyjątek w retuneRemnant/setRemnantPublic zostawia próbę "alreadyRuled" na zawsze, ślad bez zmian, gracz bez informacji.
- **Jak odtworzyć:** W harness: retuneRemnant rzucające.
- **Skutek przy stole:** Zatwierdzone przekształcenie nigdy nie wchodzi i nie da się go ponowić.
- **Zalecenie:** Oznaczać po zapisie albo czyścić ruled przy wyjątku.

#### ST-52. Użycie akcji pokoju zapisywane przed efektami, a efekty bez osłony na krok

| | |
| --- | --- |
| Obszar | obsługa błędów (udogodnienia) |
| Pewność | low |
| Wymaga stołu | nie |
| Gdzie | scripts/bridge-runs-acts.mjs:143-149 (use i closeForAll), scripts/facilities-gm.mjs:134-245 |

- **Dowód:** Wyjątek w trustedWrite, grantFreeMoves, mendWear albo giveTimed zostawia użycie wydane i część efektów; leaveTrace i tellUse nie ruszają.
- **Jak odtworzyć:** W harness: giveTimed rzucające.
- **Skutek przy stole:** Użycie stracone przy częściowym efekcie.
- **Zalecenie:** Efekty przed zapisem użycia albo dziennik kroków.

#### ST-53. publishDeath usuwa wiersz śmierci przed wypłatą tego, co śmierć jest winna

| | |
| --- | --- |
| Obszar | obsługa błędów (śmierć, łup) |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/death.mjs:567-576; scripts/handover.mjs:700-709 (payOwedLoot bez catch na łup); scripts/body.mjs:504 |

- **Dowód:** Jeden nieudany mintLootBullet przy odkryciu ciała gubi resztę należnych kul, publishLootSource i publishTiesFor, bez rekordu do ponowienia. Ta sama kolejność co ST-06 i ST-49.
- **Jak odtworzyć:** W harness: mintLootBullet rzucające dla drugiego łupu.
- **Skutek przy stole:** Brak kul łupu i powiązań po odkryciu ciała.
- **Zalecenie:** Wiersz usuwać na końcu; catch na łup.

### Kosmetyczne (nit) - 16

#### ST-20. Otwarta oś czasu GM-a rośnie bez limitu, a każdy wpis filtruje całe okno

| | |
| --- | --- |
| Obszar | pamięć w długiej sesji |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/messenger-gm.mjs:739-757 (insertByTime, settleConsole); limit CONSOLE_STREAM_LIMIT (300) tylko przy budowie okna |

- **Dowód:** Każdy wpis na żywo dodaje węzeł; settleConsole filtruje całe okno przy każdym wpisie.
- **Jak odtworzyć:** Zostawić okno GM-a otwarte przez sesję i policzyć węzły listy.
- **Skutek przy stole:** Spowolnienie okna po wielu godzinach otwarcia; bez wpływu na dane.
- **Zalecenie:** Przycinać do CONSOLE_STREAM_LIMIT po każdym wpisie.

#### ST-21. Migracja oldMotiveGone czyści klucz przed powiadomieniem GM-ów

| | |
| --- | --- |
| Obszar | migracje |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/migrate.mjs:1243-1254 |

- **Dowód:** Jeśli whisperToGms rzuci po wyczyszczeniu, następne wczytanie widzi {} i zapisuje stempel; treść starego motywu przepada bez śladu w logu. Przy dwóch GM-ach wczytujących się razem możliwy podwójny szept (klauzule są idempotentne, stempel bezpieczny; migrate.mjs:1840-1893).
- **Jak odtworzyć:** W harness: whisperToGms rzucające podczas klauzuli.
- **Skutek przy stole:** Utrata tekstu starego motywu w mało prawdopodobnym przypadku.
- **Zalecenie:** Szept (albo log z tekstem) przed czyszczeniem.

#### ST-22. Po zainstalowaniu starszej wersji magazyny GM-ów cicho przestają się zapisywać

| | |
| --- | --- |
| Obszar | migracje, utrata danych |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/gm-store.mjs:842-846 |

- **Dowód:** Gdy nowszy build zapisze format magazynu w wersji > 1, starszy trzyma zmiany tylko w pamięci i traci je przy przeładowaniu; mówi o tym jedno ostrzeżenie w konsoli. Czy 1.9.x podnosi format, nie wiadomo; brama D2-13 zakłada, że buildy testowe trafiają omyłkowo do świata kampanii.
- **Jak odtworzyć:** Ręcznie podnieść wersję formatu w localStorage i wczytać świat.
- **Skutek przy stole:** Warunkowa utrata wszystkiego, co GM zrobił w sesji po cofnięciu wersji.
- **Zalecenie:** Stałe powiadomienie w interfejsie zamiast ostrzeżenia w konsoli.

#### ST-23. Brama D2-13 dla buildów testowych dopasowuje 'qa' jako fragment

| | |
| --- | --- |
| Obszar | migracje |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/migrate.mjs:2015 (/qa/i); poza bramą: migrate.mjs:2006-2008, gm-stores.mjs:2161-2163 |

- **Dowód:** Świat o tytule 'Aquarium' albo 'Squad' przechodzi bramę; podnoszenie szkicu poranka przy hydratacji, roszczenia starych kluczy i kompaktowanie działają poza bramą (kod to mówi).
- **Jak odtworzyć:** Build 1.9.x w świecie o tytule z 'qa' w środku słowa.
- **Skutek przy stole:** Build testowy może zmigrować dane świata kampanii.
- **Zalecenie:** Granica słowa albo jawna flaga świata.

#### ST-24. module.json: verified 14.365 przy stole na 14.370, wymagane moduły bez zakresu wersji

| | |
| --- | --- |
| Obszar | zgodność z v14 |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | module.json (compatibility, relationships.requires) |

- **Dowód:** Foundry verified 14.365, a Forge i kalibracja sandboxa (docs/dev/e39/CALIBRATION.md) to 14.370. Daggerheart verified 2.12.9 przy stole 2.12.8 - w porządku (niższa, powyżej minimum 2.6.5). Dice So Nice, isometric-perspective i avclient-livekit bez compatibility. DRUGIE PRZEJŚCIE: scripts/fog.mjs:101 i scripts/fog-reveal.mjs:54 czytają foundry.canvas.animation.CanvasAnimation przy wczytaniu pliku; import jest statyczny, a module.json nie ma maximum, więc przeniesienie tej przestrzeni nazw w nowym Foundry zatrzyma wczytanie całego modułu, nie tylko mgły.
- **Jak odtworzyć:** -
- **Skutek przy stole:** Foundry pokazuje ostrzeżenie zgodności; brak sygnału przy niezgodnej wersji modułu głosu (zob. ST-03).
- **Zalecenie:** verified 14.370 po końcowym sprawdzeniu; zakresy dla wymaganych modułów.

#### ST-25. Dwa kroki werdyktu powtarzają się przy wznowieniu

| | |
| --- | --- |
| Obszar | odzysk w połowie procedury (werdykt) |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/verdict.mjs:977-985 (rule pyta ponownie o zasadę Blackened), 1008-1023 (remind szepcze Monocubom ponownie) |

- **Dowód:** Tylko gdy strona zamknie się między pracą kroku a zapisem rekordu.
- **Jak odtworzyć:** Przerwać werdykt dokładnie po kroku rule i dokończyć.
- **Skutek przy stole:** Drugie pytanie albo drugi szept; GM może anulować.
- **Zalecenie:** Zapisywać wynik kroku przed efektem ubocznym albo sprawdzać, czy już był.

#### ST-26. Zmiana roli bez połączenia ani odejścia (zmiana roli użytkownika, limit 90 s) nie sprząta kart i nie prosi graczy o ponowne wysłanie

| | |
| --- | --- |
| Obszar | dwóch GM-ów |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/gm-bridge.mjs:308-320, 331-333 |

- **Dowód:** Gdy rola trafia do GM-a przez updateUser albo limit 90 s, nie ma sweepAskCards ani ponownego wysłania; karty kończą się dopiero po naciśnięciu albo po timerze twórcy.
- **Jak odtworzyć:** Odebrać rolę GM pierwszemu GM-owi w trakcie otwartej karty.
- **Skutek przy stole:** Karta wisi do swojego czasu.
- **Zalecenie:** Sprzątać karty i wysyłać gmReady przy każdej zmianie roli, nie tylko przy połączeniu.

#### ST-27. Niestabilne testy z noty 1.2.130: większość to okno pomiaru testu, dwa warto zbadać jako możliwy wyścig w module

| | |
| --- | --- |
| Obszar | niestabilne testy |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/tests-tier2.mjs:43036 (E40-T5), 81101 (S16-02); audit/harness/scenarios/65-season.mjs:997 (LC5), 93-spectator.mjs:77-108; .github/release-notes/v1.2.130.md (## Checked); audit/harness/scenarios/10-murder.mjs:466-486 |

- **Dowód:** Szczegóły w sekcji 'Niestabilne testy' raportu MD. W skrócie: E40-T5 liczy każde game.socket.emit i każdy odczyt magazynu w oknie, a bicie zegara głównego (hud-elapsed.mjs:154-158, co 60 s) pisze do magazynu - to test, nie moduł. LC5 i 93 chat zależą od czasu (liczba rysunków HUD, chwila usunięcia wiadomości widza przez GM-a, ten drugi to znany wyciek 'foundry-spectator-chat'). S16-02 czeka 3 s na hook userConnected - możliwy realny, ale kosmetyczny wyścig (pierwszy rzut spóźnionego gracza w jego własnym wyglądzie kości). Maska zostawiona na żetonie dla następnego testu w shardzie 2 pasuje do klasy błędu ST-06 (stan maski przeżywający swój koniec), ale tego nie potwierdziłem. DRUGIE PRZEJŚCIE: Nowa niestabilność spoza listy noty: 10-murder F3 (MURDER-05, okno odkrycia ciała u każdego pełnego GM-a) czerwone w jednym przebiegu tutaj (44/45), zielone w powtórce (45/45); szczegóły kontroli ucięte w logu, a pola własne GM-a (pending, stored, jedno pytanie, liczba kart) były poprawne, więc odstaje część p2, p3 albo gm2. Kandydat: czas okna u gm2 (settle 600 + 900 ms). audit/harness/scenarios/10-murder.mjs:466-486. Suite w 8 shardach tutaj (29.11.2026): wszystkie zielone, scalenie suite-merge.mjs 4195 passed, 0 failed, 27 skipped, 0 red - w tym przebiegu ani E40-T5, ani maska z sharda 2 nie zaczerwieniły.
- **Jak odtworzyć:** node run-tests.mjs --tier 2 --only E40-T5 kilka razy (wynik w MD); shard 2: DRPG_SUITE_SHARD=2/8 node run-all.mjs suite.
- **Skutek przy stole:** Testy, które czasem czerwienieją bez zmiany kodu, uczą ignorowania czerwieni - właśnie tego CLAUDE.md każe unikać.
- **Zalecenie:** E40-T5: wyłączyć bicie zegara na czas okna albo odfiltrować klucz clockBeat. Maskę z sharda 2: odnaleźć test i sprawdzić razem z ST-06. S16-02: sprawdzić, czy moduł wysyła wygląd kości także przy ready gracza, nie tylko przy userConnected na GM-ie.

#### ST-43. Dziennik bilansu (balance log) rośnie bez limitu w localStorage każdego GM-a

| | |
| --- | --- |
| Obszar | pamięć, magazyny GM-ów |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/gm-stores.mjs:1785-1788 (bez grupy resetu i exists, kompaktowanie 2102-2104 go pomija); scripts/balance-log.mjs:66 (wiersz na każdy rysowany rzut) |

- **Dowód:** Opcjonalny (domyślnie wyłączony). Dzieli origin localStorage z resztą magazynów (ST-02); po zapełnieniu ścieżka nieudanego zapisu trafia w magazyn, który zapisze następny. Rozmiaru wiersza nie mierzono.
- **Jak odtworzyć:** Włączyć dziennik i rozegrać kilka sesji; zmierzyć rozmiar klucza.
- **Skutek przy stole:** Tylko przy włączonym dzienniku; po wielu sesjach może przybliżyć limit localStorage.
- **Zalecenie:** Przycinać albo rotować per rozdział, albo eksport i czyszczenie.

#### ST-54. Wzorzec "znacznik i skutek w złej kolejności" w kilku mniejszych miejscach

| | |
| --- | --- |
| Obszar | obsługa błędów |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/case-realize.mjs:188-215 (lista Undo zapisywana raz na końcu), 444-446 (Autopsy wysłana, potem oznaczona); scripts/doors-gm.mjs:429-435 (notatka sypialni usuwana przed szeptem); scripts/projects.mjs:415-419, 466-470, 647-651 i scripts/projects-seen.mjs:368-369 (szept, potem znacznik - powtórka przy nieudanym zapisie); scripts/remnants.mjs:889-898 (dropMany przed szeptem - utrata), 554, 650, 662-664 (żeton śladu przed wierszem - osierocony żeton); scripts/despair.mjs:943-947 (dług przed Hope); scripts/monocub.mjs:1371, 1380-1382 (opłata przed resolverem); scripts/rest.mjs:352-362 (akcja przed applyRest); scripts/movement.mjs:3655, 3686 (znak putBack zostaje po wyjątku, żeton "nigdzie" do następnego ruchu) |

- **Dowód:** Każde z osobna wąskie; razem pokazują, że poza runSteps nie ma jednej reguły "najpierw skutek albo dziennik".
- **Jak odtworzyć:** -
- **Skutek przy stole:** Powtórzone szepty, zgubione wiersze, osierocone żetony, zapłata bez efektu - każde rzadkie.
- **Zalecenie:** Jedna reguła: znacznik po skutku albo wiersz "w toku" sprzątany przy ready; dopisać do CONTRIBUTING.

#### ST-55. Asynchroniczne nasłuchy i wywołania void bez catch: błędy idą jako nieobsłużone odrzucenia, poza dziennikiem modułu

| | |
| --- | --- |
| Obszar | obsługa błędów |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/gm-bridge.mjs:414-422, 443-450 (por. 465-467); scripts/gm-students.mjs:620-645; scripts/mastermind.mjs:355-365; scripts/key-remnants.mjs:869-881; scripts/messenger-app.mjs:696-753, 1855; scripts/messenger-gm.mjs:716-726; scripts/messenger.mjs:270-287; scripts/observe.mjs:1519, 1851, 1858; scripts/popup.mjs:1404-1507; scripts/passages-gm.mjs:3341; scripts/sheet-repaint.mjs:177; scripts/sfx.mjs:831-907; scripts/sheet-audit.mjs:3390-3397; scripts/fog-diagnostics.mjs:727; scripts/safeword.mjs:466; scripts/trial-scene.mjs:1797; scripts/voice.mjs:1820; scripts/trial-progress.mjs:231; scripts/tail-gm.mjs:125-163; scripts/clock.mjs:936 (tickMotive .catch(() => {})) |

- **Dowód:** Moduł ma dobre osłony w ready i w mostach (bridge-guards.mjs:1813-1875, fog.mjs:495-509), ale nie w tych miejscach. Na safeword.mjs:466 gracz nie dostaje informacji, że okno słowa bezpieczeństwa się nie otworzyło.
- **Jak odtworzyć:** -
- **Skutek przy stole:** Błędy niewidoczne w dzienniku błędów modułu (diagnostyka GM-a ich nie pokaże); poza safeword skutek kosmetyczny.
- **Zalecenie:** Dodać .catch(err => error(...)) w tych miejscach; dla safeword dodatkowo komunikat graczowi.

#### ST-56. Drobny wzrost bez limitu w pamięci i DOM w długiej sesji

| | |
| --- | --- |
| Obszar | pamięć w długiej sesji |
| Pewność | high |
| Wymaga stołu | tak |
| Gdzie | scripts/bridge-guards.mjs:1634, 1726 (settledHere); scripts/call-gm.mjs:62 (askedByCard); scripts/popup.mjs:403-461, 876-900, 494 (zaparkowane karty powiadomień, każda z MutationObserver); scripts/visibility.mjs:898, 907-920 (dressedHiding jako Set obiektów, obok WeakSet); scripts/season-setup.mjs:1180-1216 (21 hooków listy sezonu przeżywa okno); scripts/voice.mjs:2610-2620 (hearingReports odłączonych użytkowników); scripts/gm-students.mjs:421-424 (hook updateUser zdejmowany późno) |

- **Dowód:** Każde małe (krótkie napisy, pojedyncze obiekty); sąsiednie mapy mają limity 100. Koszt zaparkowanych kart nie zmierzony.
- **Jak odtworzyć:** Długa sesja GM-a bez naciskania "+N"; policzyć węzły i obserwatory.
- **Skutek przy stole:** Powolny wzrost; razem z ST-20 może spowalniać przeglądarkę GM-a po wielu godzinach.
- **Zalecenie:** Limity jak w sąsiednich mapach, WeakSet, zdejmowanie hooków przy zamknięciu okna, ok. 50 zaparkowanych kart.

#### ST-57. Kilka czynności wykonywanych przez każdego GM-a zamiast przez głównego

| | |
| --- | --- |
| Obszar | dwóch GM-ów |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/murder-ui.mjs:963-976 i murder-rules.mjs:3643-3664, 3693-3791 (End murder u dwóch GM-ów: oba kończą incydent, błędne ostrzeżenie, dwie listy kontrolne; szkody nie zbudowano); scripts/trial-floor-ui.mjs:113 vs 192-216 (Start trial: faza sprawdzana tylko przed oknami, drugi GM nadpisuje obsadę i timeOfDayStartedAt, druga karta); scripts/trial-scene.mjs:888-905 (nameUnfinishedCarries u każdego GM-a przy wczytaniu); scripts/monocub.mjs:1994-2013 (claimBounty dla dwóch Meddle); scripts/watch-gm.mjs:165-172 (zgubiony przyrost licznika) |

- **Dowód:** Kod ma CAS na stanie incydentu (murder-rules.mjs:3805), więc dane się nie rozjeżdżają; zostaje podwójna praca i komunikaty.
- **Jak odtworzyć:** Dwóch GM-ów naciska ten sam przycisk w tej samej sekundzie.
- **Skutek przy stole:** Podwójne karty i ostrzeżenia, rzadko podwójna nagroda Bounty.
- **Zalecenie:** Kierować te przyciski przez głównego albo sprawdzać stan ponownie tuż przed zapisem.

#### ST-58. Pętle zapisu bez osłony na wiersz w oknach GM-a: częściowy zapis bez listy, co weszło

| | |
| --- | --- |
| Obszar | obsługa błędów |
| Pewność | medium |
| Wymaga stołu | nie |
| Gdzie | scripts/room-setup.mjs:1094-1265, 1619-1640 (Apply: do 9 zapisów regionu na pokój); scripts/settings-window.mjs:496-518 (zapis ustawień przerwany w połowie, okno się zamyka) |

- **Dowód:** Ponowne otwarcie okna pokazuje prawdziwy stan, więc naprawialne.
- **Jak odtworzyć:** -
- **Skutek przy stole:** GM nie wie, które pokoje lub ustawienia weszły.
- **Zalecenie:** Catch na wiersz i lista porażek.

#### ST-59. Krótkie stany tylko w pamięci głównego gubione przy zmianie roli

| | |
| --- | --- |
| Obszar | przeładowania |
| Pewność | high |
| Wymaga stołu | nie |
| Gdzie | scripts/trial-floor.mjs:679-711, 1969-1971 (czekanie na mówcę, który wyszedł, 15 s); scripts/crossing-settle.mjs:38-46, 88-107, 117-120 (timery osiadania 2 s; onTokenStood wiąże ms pierwszego wołającego) |

- **Dowód:** Zamiatania odzyskują większość (następne stanięcie, hooki zegara); tura mówcy po prostu wybiega na własnym zegarze.
- **Jak odtworzyć:** -
- **Skutek przy stole:** Tura nie przechodzi wcześniej; zdarzenia stania gubione w oknie 2 s.
- **Zalecenie:** Akceptowalne; ewentualnie sprawdzanie przy drpgPrimaryChanged.

#### ST-60. Dwa miejsca zakładają jeden rzut naraz w przeglądarce

| | |
| --- | --- |
| Obszar | wyścigi (rzuty) |
| Pewność | low |
| Wymaga stołu | tak |
| Gdzie | scripts/call-effects.mjs:130-170 (situational, own, hindrance jako pojedyncze wartości modułu; wołający action-search.mjs:534/560, action-project.mjs:661/683, 1159/1183, action-pipeline.mjs:160-179); scripts/forced-roll.mjs:197-221 (CONFIG.Dice.randomUniform podmieniany globalnie na czas await evaluate) |

- **Dowód:** Komentarze uzasadniają jeden slot dla jednego rzutu, nie dla dwóch. Na głównym, który rysuje rzuty graczy, dwa evaluate przez await mogłyby się przeplatać; awarii nie zbudowano.
- **Jak odtworzyć:** Dwa okna rzutu otwarte naraz u GM-a, albo Free Critical i drugi rzut gracza w tej samej chwili.
- **Skutek przy stole:** Kość sytuacyjna albo wymuszona ściana na niewłaściwym rzucie.
- **Zalecenie:** Przekazywać te wartości przez config rzutu zamiast stanu modułu.


## Odtworzenie ST-01 (odczyt z `audit/harness/results/`, 28.11.2026)

Obie próby: GM zaczyna Eclipse, wiersz deklaracji Direct Murder Aiko na Botan (zatwierdzony, cecha "body") wpisany do
`pendingMurderStore`, End the Eclipse czeka na rzut otwarcia (rzut Aiko wstrzymany w jej przeglądarce), strona GM-a
przeładowana (ok. 3 s), potem drugie End the Eclipse.

| Odczyt | Wariant 1 (otwarcie dalej czeka) | Wariant 2 (otwarcie przegrane w trakcie przeładowania) |
| --- | --- | --- |
| Przed przeładowaniem | Eclipse trwa, incydent `openingRoll`, wiersz `verdict: open` | to samo |
| Po przeładowaniu | Eclipse trwa, incydent `openingRoll`, wiersz nadal z `verdict: open` i `lightsMark` | to samo |
| Drugie End the Eclipse | kończy Eclipse od razu (`eclipse: false`), incydent dalej `openingRoll` | Eclipse kończy się po drugim rzucie |
| Co słyszy gracz zabójcy | "The attempt is refused. Your action comes back." | drugie "Until your opening roll the other players do not see your tokens..." i drugi rzut otwarcia |
| Co słyszą GM-owie | "Aiko Hoshino also declared a Direct Murder during the Eclipse, but an incident was already open. The attempt is refused, and the action goes back." | drugie "A killing in the dark ... The incident is open." i "The lights wait for Aiko Hoshino's opening roll" |
| Potem | otwarcie przegrane: "The action stays spent", ofiara: "Someone tried to kill you, and failed." | ofiara w drugim incydencie: "Someone tried to kill you, and failed." |

W wariancie 1 gracz dostaje dwa sprzeczne komunikaty o tej samej akcji, a zegar rusza przy otwartym rzucie otwarcia,
czyli D2-28 nie trzyma po przeładowaniu. W wariancie 2 jedna deklaracja daje dwa incydenty i dwa rzuty; czy ofiara
dostała też powiadomienie z pierwszej porażki (w trakcie przeładowania), odczyt próby nie pokazuje.

## Niestabilne testy z noty 1.2.130 - moduł czy test?

| Test | Co czyta | Ocena | Pewność |
| --- | --- | --- | --- |
| tier 2 E40-T5 "an ask whose card is gone ends nothing..." | w oknie liczy każde `game.socket.emit` i każdy odczyt/zapis magazynu GM-ów | Test. Bicie zegara głównego (`beatClock`, hud-elapsed.mjs:154-158, co 60 s) pisze do magazynu `clockBeat`; trafienie w okno daje czerwień bez błędu modułu. Nota sama mówi "the clock's minute beat in its window". Tu 3 z 3 zielone | wysoka |
| 65-season LC5 | liczba rysunków HUD (1-3) i przejść arkuszy przy jednym End of chapter | Najpewniej licznik: dodatkowy rysunek z innego zapisu w oknie 1,5 s. Gdyby to był czwarty zapis zegara, byłby to koszt wydajności, nie danych. Tu zielone w 65-season | średnia |
| 93-spectator chat | po 2 s żadna przeglądarka nie ma wiadomości wymuszonej z konsoli widza | Czas usunięcia przez GM-a. Sama wiadomość jest przez chwilę u innych - to opisany znany wyciek `foundry-spectator-chat`, nie nowy błąd | średnia |
| R809 A2 | zapis wiersza doku kamer pole po polu | Nie czytałem przyczyny niestabilności | - |
| S16-02 "a user who joins after the GM's sweep..." | 3 s czekania na wygląd kości GM-a po `userConnected` | Możliwy realny, kosmetyczny wyścig: pierwszy rzut spóźnionego gracza w jego własnym wyglądzie kości | niska |
| maska zostawiona na żetonie dla następnego testu (shard 2) | - | Pasuje do klasy ST-06 (stan maski przeżywa swój koniec); nie odnalazłem testu ani nie potwierdziłem | niska |
| 76-passages G | rekord głównego przed nadaniem drugiego GM-a | Test (czekał na złą rzecz), naprawiony w 1.2.130; tu zielone | wysoka |

## Czego nie dało się sprawdzić

- **Nic na prawdziwym Foundry v14 ani na Forge.** Kolejność `userConnected` i `bridge.gmReady`, czas, przez jaki rola
  głównego stoi na dwóch przeglądarkach naraz (ST-04), zachowanie socket.io przy krótkim zaniku sieci (ST-10, ST-14),
  zegary komputerów (ST-12), czy Forge pozwala wgrywać przeglądarce zalogowanej do Forge (ST-02), czy ustawienie o
  zasięgu `user` jest niewidoczne dla graczy, rzeczywisty limit localStorage w kampanii.
- **Głos:** zachowanie nowszego avclient-livekit (ST-03), czy serwer LiveKit egzekwuje blokadę mikrofonu (ST-17),
  przerwy przy zmianie pokoju poza tym, co zmierzył S5.
- **Wydajność przy stole:** koszt `applyToToken` na śladzie, częstość `sightRefresh` na v14, liczba sylwetek
  isometric-perspective, wpływ 4,6 MB skryptów na wczytanie (ST-19), niewyjaśniona druga krzywa fps S8, S6 z oknami
  na pierwszym planie (ST-16). Liczniki są w module (`game.drpg.counters()`, `fps()`), brakuje przebiegu.
- **Firefox i Opera:** w skryptach nie znalazłem niczego, czego Foundry 14 sam nie wymaga, ale renderowania nie
  sprawdzałem.
- **Nie uruchomione:** `npm test` jako jedno polecenie (nie mieści się w limicie; jego części - lint, check, gate, każdy
  scenariusz CI i suite w shardach - uruchomiłem osobno), 84-viewports (tylko local-gate), lokalna brama v14;
  Finish przerwanego werdyktu Final Trial; przeładowanie w trakcie okna `askAtTheLights`; ścieżka
  `sweepLostDeclarations` dla wierszy "nobody" i "witnesses" (z kodu wygląda na zwrot akcji jako "lost", choć gdzie
  indziej taka akcja zostaje wydana - nie sprawdzone w działaniu, więc nie ma tego w znaleziskach). Większość znalezisk
  ST-29..ST-60 jest z czytania kodu, nie z uruchomienia: odtworzone są ST-01 i ST-28, a ST-29, ST-30 i ST-32 sprawdziłem
  w kodzie sam; reszta ma pewność podaną przy każdym.
- **Pliki testów** (`scripts/tests*.mjs`, 13 plików, ok. 242 tys. linii) nie były czytane w całości: to kod testów, nie
  modułu; czytałem tylko testy z listy niestabilnych.
- **Live checks** z audit/AUDIT-1.2.42.md sekcja 9 i części lokalnej bramy, które nie biegły (`audit/gate/local-gate.json`:
  osiem części sandboxa nie uruchomionych), pozostają otwarte; ten audyt ich nie zamyka.

## Jak powstał ten raport

Pierwsze przejście: cztery przeglądy tematyczne prowadzone równolegle (A1 dwóch GM-ów i rozłączenia, A2 utrata danych i
migracje, A3 odzysk w połowie procedury i obsługa błędów, A4 wydajność, pamięć, głos i zgodność), wybrane scenariusze i
własny odczyt kodu (ST-06, niestabilne testy). Drugie przejście: 278 plików modułu podzielonych na 8 grup po ok. 860 KB
kodu bez komentarzy, każda czytana od początku do końca przez osobnego agenta według jednego briefu (obsługa błędów,
wyścigi i podwójne zapisy, rozłączenia i przeładowania, timery i nasłuchy, migracje i magazyny, głos i API v14), z listą
znalezisk pierwszego przejścia, żeby ich nie powtarzać; potem każdy scenariusz CI i suite w shardach. Najważniejsze
twierdzenia sprawdziłem w kodzie przed wpisaniem (ST-01, ST-03, ST-04, ST-09, ST-13, ST-20, ST-29, ST-30, ST-32), ST-01
i ST-28 odtworzyłem sam. Wagi są moje; tam, gdzie waga zależy od warunku (ST-03 "major po aktualizacji avclient"),
zapisałem wagę na dziś i warunek w opisie. Znaleziska pierwszego przejścia zachowały numery; to, co drugie przejście do
nich dodało, jest w ich polu evidence po słowach "DRUGIE PRZEJŚCIE".

## Pokrycie

### Pliki modułu (`scripts/`)

278 plików modułu, 250 081 linii, każdy przeczytany od początku do końca w drugim przejściu (kopia bez komentarzy z oryginalną numeracją, oryginał przy podejrzanych miejscach); `config.mjs` z wyjątkiem zamrożonych tabel danych, które przejrzano. 13 plików testów nie czytano w całości.

| Plik | Linie | Grupa (2. przejście) | Przeczytany w całości | Czytany też w 1. przejściu (fragmenty, pod jeden temat) |
| --- | --- | --- | --- | --- |
| scripts/a11y.mjs | 426 | 1 | tak | - |
| scripts/action-analyze.mjs | 576 | 1 | tak | - |
| scripts/action-briefing.mjs | 373 | 1 | tak | - |
| scripts/action-doors.mjs | 188 | 1 | tak | - |
| scripts/action-dynamic.mjs | 411 | 1 | tak | - |
| scripts/action-facilities.mjs | 195 | 1 | tak | - |
| scripts/action-listen.mjs | 438 | 1 | tak | - |
| scripts/action-menus.mjs | 695 | 1 | tak | - |
| scripts/action-murder.mjs | 437 | 1 | tak | - |
| scripts/action-observe.mjs | 364 | 1 | tak | - |
| scripts/action-pipeline.mjs | 1187 | 1 | tak | - |
| scripts/action-project.mjs | 1510 | 1 | tak | - |
| scripts/action-report.mjs | 481 | 1 | tak | - |
| scripts/action-rest.mjs | 44 | 1 | tak | - |
| scripts/action-rolls.mjs | 332 | 1 | tak | - |
| scripts/action-search.mjs | 723 | 1 | tak | - |
| scripts/action-tail.mjs | 182 | 1 | tak | - |
| scripts/action-tamper.mjs | 298 | 1 | tak | - |
| scripts/action-watch.mjs | 54 | 1 | tak | - |
| scripts/actions.mjs | 616 | 1 | tak | - |
| scripts/allowed-now.mjs | 146 | 1 | tak | - |
| scripts/analyze.mjs | 371 | 1 | tak | - |
| scripts/announce.mjs | 174 | 1 | tak | - |
| scripts/anonymity.mjs | 1088 | 1 | tak | - |
| scripts/api.mjs | 1785 | 1 | tak | - |
| scripts/arrival-notices.mjs | 51 | 1 | tak | - |
| scripts/ask-withdraw.mjs | 245 | 1 | tak | tak |
| scripts/assignments.mjs | 226 | 1 | tak | - |
| scripts/balance-log.mjs | 176 | 1 | tak | - |
| scripts/bedroom-keys.mjs | 50 | 1 | tak | - |
| scripts/body-tile.mjs | 546 | 1 | tak | - |
| scripts/body.mjs | 1423 | 1 | tak | - |
| scripts/boundary.mjs | 707 | 1 | tak | - |
| scripts/bridge-asks.mjs | 1550 | 1 | tak | - |
| scripts/bridge-guards.mjs | 2351 | 1 | tak | tak |
| scripts/bridge-runs-acts.mjs | 1205 | 1 | tak | - |
| scripts/bridge-runs-records.mjs | 1169 | 1 | tak | - |
| scripts/bridge-table.mjs | 1759 | 1 | tak | tak |
| scripts/bridge-wire.mjs | 260 | 1 | tak | - |
| scripts/call-effects.mjs | 1453 | 1 | tak | - |
| scripts/call-gm.mjs | 1495 | 1 | tak | tak |
| scripts/call-pickers.mjs | 637 | 1 | tak | - |
| scripts/call-world.mjs | 824 | 1 | tak | - |
| scripts/calls.mjs | 953 | 1 | tak | - |
| scripts/camera-view.mjs | 429 | 2 | tak | - |
| scripts/card-takeover.mjs | 206 | 2 | tak | tak |
| scripts/case-copy.mjs | 404 | 2 | tak | tak |
| scripts/case-hints.mjs | 76 | 2 | tak | - |
| scripts/case-layout.mjs | 213 | 2 | tak | - |
| scripts/case-map.mjs | 739 | 2 | tak | - |
| scripts/case-realize.mjs | 451 | 2 | tak | - |
| scripts/case-schema.mjs | 731 | 2 | tak | - |
| scripts/case-summary.mjs | 163 | 2 | tak | - |
| scripts/case-trial.mjs | 182 | 2 | tak | - |
| scripts/case-view.mjs | 864 | 2 | tak | - |
| scripts/chapter.mjs | 1257 | 2 | tak | tak |
| scripts/character.mjs | 407 | 2 | tak | - |
| scripts/chat-card.mjs | 89 | 2 | tak | - |
| scripts/chrome.mjs | 195 | 2 | tak | - |
| scripts/cleanup-reshape.mjs | 837 | 2 | tak | - |
| scripts/cleanup.mjs | 3207 | 2 | tak | - |
| scripts/clock.mjs | 1405 | 2 | tak | tak |
| scripts/config.mjs | 5954 | 2 | nie - każda funkcja i linia wykonywana tak, zamrożone tabele danych przejrzane | - |
| scripts/context-loss.mjs | 74 | 2 | tak | - |
| scripts/critical.mjs | 125 | 2 | tak | - |
| scripts/crossing-settle.mjs | 122 | 2 | tak | - |
| scripts/day-summary.mjs | 289 | 2 | tak | - |
| scripts/death-fade.mjs | 341 | 2 | tak | - |
| scripts/death.mjs | 863 | 2 | tak | - |
| scripts/despair-award.mjs | 380 | 2 | tak | - |
| scripts/despair.mjs | 1436 | 2 | tak | - |
| scripts/dh-settings.mjs | 223 | 2 | tak | - |
| scripts/diagnostics.mjs | 2407 | 2 | tak | - |
| scripts/dice-hold.mjs | 289 | 2 | tak | - |
| scripts/dice-look.mjs | 586 | 2 | tak | - |
| scripts/dice-sync.mjs | 1179 | 2 | tak | - |
| scripts/doors-gm.mjs | 550 | 2 | tak | - |
| scripts/eavesdrop-gm.mjs | 335 | 2 | tak | - |
| scripts/echoes-gm.mjs | 129 | 2 | tak | - |
| scripts/eclipse.mjs | 1831 | 2 | tak | tak |
| scripts/enforced.mjs | 1066 | 2 | tak | - |
| scripts/events.mjs | 1135 | 2 | tak | - |
| scripts/explain.mjs | 573 | 2 | tak | - |
| scripts/facilities-gm.mjs | 271 | 2 | tak | - |
| scripts/facilities.mjs | 464 | 2 | tak | - |
| scripts/facility-editor.mjs | 309 | 3 | tak | - |
| scripts/facility-uses.mjs | 129 | 3 | tak | - |
| scripts/float-text.mjs | 412 | 3 | tak | - |
| scripts/floor-machine.mjs | 704 | 3 | tak | - |
| scripts/fog-diagnostics.mjs | 907 | 3 | tak | - |
| scripts/fog-doorways.mjs | 1945 | 3 | tak | - |
| scripts/fog-geometry.mjs | 492 | 3 | tak | - |
| scripts/fog-reveal.mjs | 1675 | 3 | tak | - |
| scripts/fog.mjs | 5081 | 3 | tak | tak |
| scripts/forced-roll.mjs | 227 | 3 | tak | - |
| scripts/foundry-windows.mjs | 510 | 3 | tak | - |
| scripts/frisk.mjs | 1419 | 3 | tak | - |
| scripts/glass-blocks.mjs | 88 | 3 | tak | - |
| scripts/glass-close.mjs | 486 | 3 | tak | - |
| scripts/glass-geometry.mjs | 1299 | 3 | tak | - |
| scripts/glass.mjs | 3902 | 3 | tak | tak |
| scripts/gm-bridge.mjs | 480 | 3 | tak | tak |
| scripts/gm-campaign.mjs | 537 | 3 | tak | - |
| scripts/gm-items.mjs | 2109 | 3 | tak | - |
| scripts/gm-overlay.mjs | 122 | 3 | tak | - |
| scripts/gm-panel.mjs | 1432 | 3 | tak | - |
| scripts/gm-store.mjs | 1851 | 3 | tak | tak |
| scripts/gm-stores.mjs | 3501 | 3 | tak | tak |
| scripts/gm-students.mjs | 981 | 4 | tak | - |
| scripts/gm-team-dialog.mjs | 860 | 4 | tak | - |
| scripts/handbooks.mjs | 587 | 4 | tak | - |
| scripts/handover.mjs | 1106 | 4 | tak | - |
| scripts/hidden-stashes.mjs | 354 | 4 | tak | - |
| scripts/hide.mjs | 434 | 4 | tak | - |
| scripts/hover-name.mjs | 367 | 4 | tak | - |
| scripts/hud-elapsed.mjs | 343 | 4 | tak | tak |
| scripts/hud.mjs | 1701 | 4 | tak | - |
| scripts/i18n-config.mjs | 98 | 4 | tak | - |
| scripts/i18n.mjs | 150 | 4 | tak | - |
| scripts/incident-store.mjs | 1995 | 4 | tak | - |
| scripts/infiltrate-reroll.mjs | 212 | 4 | tak | - |
| scripts/inventory.mjs | 1447 | 4 | tak | - |
| scripts/investigation.mjs | 2893 | 4 | tak | - |
| scripts/iso-shield.mjs | 217 | 4 | tak | - |
| scripts/key-remnants.mjs | 1432 | 4 | tak | - |
| scripts/level-up.mjs | 1592 | 4 | tak | - |
| scripts/live.mjs | 1255 | 4 | tak | - |
| scripts/lockpick-gm.mjs | 245 | 4 | tak | - |
| scripts/look.mjs | 70 | 4 | tak | - |
| scripts/mask-gm.mjs | 967 | 4 | tak | tak |
| scripts/mastermind.mjs | 893 | 4 | tak | - |
| scripts/messenger-app.mjs | 1988 | 4 | tak | - |
| scripts/messenger-gm.mjs | 789 | 4 | tak | tak |
| scripts/messenger.mjs | 501 | 4 | tak | - |
| scripts/migrate.mjs | 2027 | 4 | tak | tak |
| scripts/module.mjs | 753 | 4 | tak | tak |
| scripts/monocub.mjs | 2149 | 4 | tak | - |
| scripts/monokuma.mjs | 435 | 4 | tak | - |
| scripts/motion.mjs | 571 | 4 | tak | - |
| scripts/motives-ui.mjs | 496 | 4 | tak | - |
| scripts/motives.mjs | 603 | 5 | tak | - |
| scripts/movement-audit.mjs | 516 | 5 | tak | - |
| scripts/movement.mjs | 4199 | 5 | tak | - |
| scripts/murder-music.mjs | 389 | 5 | tak | - |
| scripts/murder-rules.mjs | 5254 | 5 | tak | - |
| scripts/murder-ui.mjs | 1083 | 5 | tak | - |
| scripts/murder.mjs | 41 | 5 | tak | - |
| scripts/music-play.mjs | 1339 | 5 | tak | - |
| scripts/music-states.mjs | 445 | 5 | tak | - |
| scripts/music.mjs | 211 | 5 | tak | - |
| scripts/narrow.mjs | 433 | 5 | tak | - |
| scripts/no-scrolling-text.mjs | 116 | 5 | tak | - |
| scripts/notice-centre.mjs | 89 | 5 | tak | - |
| scripts/notice-history-app.mjs | 647 | 5 | tak | - |
| scripts/notice-history.mjs | 1325 | 5 | tak | - |
| scripts/observe.mjs | 1877 | 5 | tak | - |
| scripts/open-cost.mjs | 330 | 5 | tak | - |
| scripts/overflow.mjs | 1381 | 5 | tak | - |
| scripts/own-ring.mjs | 482 | 5 | tak | - |
| scripts/palm.mjs | 1074 | 5 | tak | - |
| scripts/passages-gm.mjs | 3398 | 5 | tak | - |
| scripts/passages-tab.mjs | 429 | 5 | tak | - |
| scripts/passages.mjs | 655 | 5 | tak | - |
| scripts/patches.mjs | 1657 | 5 | tak | tak |
| scripts/perf-counters.mjs | 153 | 5 | tak | - |
| scripts/perf-timings.mjs | 76 | 5 | tak | - |
| scripts/pick-receipt.mjs | 91 | 5 | tak | - |
| scripts/player-status.mjs | 684 | 5 | tak | - |
| scripts/popup.mjs | 1507 | 5 | tak | - |
| scripts/pre-session-note.mjs | 483 | 5 | tak | - |
| scripts/price.mjs | 431 | 5 | tak | - |
| scripts/private-rolls.mjs | 2078 | 6 | tak | - |
| scripts/projects-map.mjs | 1032 | 6 | tak | - |
| scripts/projects-secrecy.mjs | 737 | 6 | tak | - |
| scripts/projects-seen.mjs | 406 | 6 | tak | - |
| scripts/projects-tray.mjs | 546 | 6 | tak | - |
| scripts/projects-ui.mjs | 1878 | 6 | tak | - |
| scripts/projects.mjs | 3034 | 6 | tak | - |
| scripts/relay-guard.mjs | 1287 | 6 | tak | - |
| scripts/remnant-ghosts.mjs | 60 | 6 | tak | - |
| scripts/remnant-icons.mjs | 261 | 6 | tak | - |
| scripts/remnant-ring.mjs | 880 | 6 | tak | - |
| scripts/remnants.mjs | 3552 | 6 | tak | - |
| scripts/repair-window.mjs | 254 | 6 | tak | - |
| scripts/requirements.mjs | 419 | 6 | tak | - |
| scripts/reroll-receipts.mjs | 174 | 6 | tak | - |
| scripts/reroll.mjs | 2197 | 6 | tak | - |
| scripts/resource-guard.mjs | 371 | 6 | tak | - |
| scripts/resources.mjs | 111 | 6 | tak | - |
| scripts/rest.mjs | 549 | 6 | tak | - |
| scripts/roll-dialog.mjs | 1362 | 6 | tak | - |
| scripts/roll-draw.mjs | 3221 | 6 | tak | tak |
| scripts/roll-marks.mjs | 87 | 6 | tak | - |
| scripts/room-setup.mjs | 1644 | 6 | tak | - |
| scripts/room-tile.mjs | 794 | 6 | tak | - |
| scripts/rooms.mjs | 670 | 6 | tak | - |
| scripts/rules.mjs | 692 | 6 | tak | - |
| scripts/safeword.mjs | 508 | 6 | tak | - |
| scripts/search-tokens.mjs | 1110 | 6 | tak | - |
| scripts/season-exceptions.mjs | 189 | 6 | tak | - |
| scripts/season-reset.mjs | 169 | 6 | tak | - |
| scripts/season-setup.mjs | 1914 | 6 | tak | - |
| scripts/season-wipe.mjs | 1012 | 6 | tak | tak |
| scripts/secret.mjs | 1929 | 7 | tak | - |
| scripts/selection.mjs | 101 | 7 | tak | - |
| scripts/sequence.mjs | 1305 | 7 | tak | - |
| scripts/settings-window.mjs | 612 | 7 | tak | - |
| scripts/settings.mjs | 4918 | 7 | tak | - |
| scripts/sfx-play.mjs | 857 | 7 | tak | - |
| scripts/sfx.mjs | 909 | 7 | tak | - |
| scripts/sheet-actions.mjs | 1572 | 7 | tak | - |
| scripts/sheet-audit.mjs | 3407 | 7 | tak | - |
| scripts/sheet-fit.mjs | 464 | 7 | tak | - |
| scripts/sheet-header.mjs | 1038 | 7 | tak | - |
| scripts/sheet-inventory.mjs | 1138 | 7 | tak | - |
| scripts/sheet-item.mjs | 434 | 7 | tak | - |
| scripts/sheet-mode.mjs | 156 | 7 | tak | - |
| scripts/sheet-repaint.mjs | 395 | 7 | tak | - |
| scripts/sheet-sidebar.mjs | 1264 | 7 | tak | - |
| scripts/sheet.mjs | 302 | 7 | tak | - |
| scripts/sound-panel.mjs | 535 | 7 | tak | - |
| scripts/spectator-dead.mjs | 523 | 7 | tak | - |
| scripts/spectator-ui.mjs | 193 | 7 | tak | - |
| scripts/spectator.mjs | 144 | 7 | tak | - |
| scripts/stacking.mjs | 149 | 7 | tak | - |
| scripts/stash-reach.mjs | 902 | 7 | tak | - |
| scripts/stat-glyphs.mjs | 64 | 7 | tak | - |
| scripts/state-check.mjs | 118 | 7 | tak | - |
| scripts/states.mjs | 673 | 7 | tak | - |
| scripts/steps.mjs | 150 | 7 | tak | tak |
| scripts/style-snapshot.mjs | 202 | 7 | tak | - |
| scripts/sync.mjs | 646 | 7 | tak | - |
| scripts/tables-editor.mjs | 1699 | 7 | tak | - |
| scripts/tables-entries.mjs | 250 | 7 | tak | - |
| scripts/tables-pools.mjs | 1209 | 7 | tak | - |
| scripts/tables.mjs | 28 | 7 | tak | - |
| scripts/tail-gm.mjs | 181 | 7 | tak | - |
| scripts/timed-effects.mjs | 444 | 7 | tak | - |
| scripts/token-hud.mjs | 187 | 7 | tak | - |
| scripts/trait-ruling.mjs | 432 | 7 | tak | - |
| scripts/transitions.mjs | 262 | 7 | tak | - |
| scripts/traps.mjs | 1201 | 7 | tak | - |
| scripts/trial-floor-ui.mjs | 2179 | 7 | tak | - |
| scripts/trial-floor.mjs | 2022 | 8 | tak | - |
| scripts/trial-modes.mjs | 492 | 8 | tak | - |
| scripts/trial-progress.mjs | 804 | 8 | tak | tak |
| scripts/trial-prompt.mjs | 419 | 8 | tak | - |
| scripts/trial-scene.mjs | 1807 | 8 | tak | - |
| scripts/trial-speakers.mjs | 284 | 8 | tak | - |
| scripts/trial-zones-ui.mjs | 843 | 8 | tak | - |
| scripts/trial-zones.mjs | 441 | 8 | tak | - |
| scripts/trial.mjs | 1877 | 8 | tak | - |
| scripts/truth-bullets.mjs | 2254 | 8 | tak | - |
| scripts/ui-columns.mjs | 68 | 8 | tak | - |
| scripts/ui-hold.mjs | 56 | 8 | tak | - |
| scripts/ui-kit.mjs | 1620 | 8 | tak | - |
| scripts/undo-confirm.mjs | 43 | 8 | tak | - |
| scripts/use-items.mjs | 1132 | 8 | tak | - |
| scripts/user-match.mjs | 311 | 8 | tak | - |
| scripts/utils.mjs | 1585 | 8 | tak | tak |
| scripts/vault-store.mjs | 1695 | 8 | tak | - |
| scripts/vault.mjs | 41 | 8 | tak | - |
| scripts/verdict-claim.mjs | 48 | 8 | tak | tak |
| scripts/verdict-skips.mjs | 66 | 8 | tak | - |
| scripts/verdict.mjs | 1510 | 8 | tak | tak |
| scripts/visibility.mjs | 1438 | 8 | tak | tak |
| scripts/voice-client.mjs | 993 | 8 | tak | tak |
| scripts/voice-panel.mjs | 249 | 8 | tak | - |
| scripts/voice-tile.mjs | 2270 | 8 | tak | tak |
| scripts/voice.mjs | 2854 | 8 | tak | tak |
| scripts/vote-gone.mjs | 37 | 8 | tak | - |
| scripts/vote.mjs | 1231 | 8 | tak | - |
| scripts/watch-gm.mjs | 202 | 8 | tak | - |
| scripts/window-scale.mjs | 221 | 8 | tak | - |
| scripts/windows.mjs | 97 | 8 | tak | - |
| scripts/world-secrets.mjs | 515 | 8 | tak | - |
| scripts/zone-geometry.mjs | 175 | 8 | tak | - |
| scripts/zone-machine.mjs | 437 | 8 | tak | - |
| scripts/tests-css.mjs | 1046 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-flows.mjs | 506 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-glyphs.mjs | 1497 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-grid.mjs | 1741 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-kit.mjs | 3234 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-lint.mjs | 677 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-text.mjs | 4263 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-tier0.mjs | 28011 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-tier1.mjs | 75526 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-tier2.mjs | 124207 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-tips.mjs | 132 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests-windows.mjs | 549 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |
| scripts/tests.mjs | 721 | - | nie - kod testów, nie modułu; czytane tylko testy niestabilne (ST-27) | - |

### Scenariusze harness (`audit/harness/scenarios/`)

| Scenariusz | Uruchomiony w całości | Wynik | Czas |
| --- | --- | --- | --- |
| 00-boot | tak | 52/52 checks passed, 0 failed | 27 s |
| 01-runtests | tak, jako suite w 8 shardach (niżej) | patrz "Suite w shardach" | - |
| 10-murder | tak | 44/45 checks passed, 1 failed; powtórka: 45/45 passed, 0 failed | 44 s |
| 11-killer-secrecy | tak | 15/15 checks passed, 0 failed | 11 s |
| 12-social | tak | 29/29 checks passed, 0 failed | 21 s |
| 13-murder-signals | tak | 87/87 checks passed, 0 failed | 70 s |
| 14-quiet | tak | 8/8 checks passed, 0 failed | 7 s |
| 15-held | tak | 40/40 checks passed, 0 failed | 69 s |
| 17-assistant | tak | 47/47 checks passed, 0 failed | 139 s |
| 18-trial | tak | 94/94 checks passed, 0 failed | 44 s |
| 19-standing-cast | tak | 9/9 checks passed, 0 failed | 48 s |
| 20-crit-hope | tak | 7/7 checks passed, 0 failed | 14 s |
| 21-masked-killer | tak | 29/30 checks passed, 1 expected red (foundry-veiled-token-actor a Foundry limit), 0 failed | 31 s |
| 22-hide | tak | 10/11 checks passed, 1 expected red (foundry-hiding-token-actor a Foundry limit), 0 failed | 12 s |
| 30-security | tak | 315/317 checks passed, 2 expected red (foundry-secret-door-type a Foundry limit; foundry-masked-token-actor a Foundry limit), 0 failed | 556 s |
| 33-bridge-paths | tak | 98/100 checks passed, 2 expected red (foundry-cub-purse a Foundry limit; foundry-barricade-flag a Foundry limit), 0 failed | 224 s |
| 34-case-seal | tak | 17/17 checks passed, 0 failed | 38 s |
| 40-flow | tak | 90/90 checks passed, 0 failed | 113 s |
| 41-trial-scene | tak | 52/52 checks passed, 0 failed | 160 s |
| 50-lang | tak | 45/45 checks passed, 0 failed | 9 s |
| 51-lang-mixed | tak | 38/38 checks passed, 0 failed | 14 s |
| 57-murder-two-gms | tak | 13/13 checks passed, 0 failed | 52 s |
| 58-case-two-gms | tak | 15/15 checks passed, 0 failed | 84 s |
| 60-ledger | tak | 19/19 checks passed, 0 failed | 12 s |
| 61-gmstore-case | tak (1. przejście) | 120/120 checks passed, 0 failed | 377 s |
| 62-investigation | tak | 62/62 checks passed, 0 failed | 54 s |
| 63-class-trial | tak | 79/79 checks passed, 0 failed | 118 s |
| 65-season | tak (1. przejście) | 59/61 checks passed, 2 expected red, 0 failed | 90 s |
| 66-rooms | tak | 77/77 checks passed, 0 failed | 169 s |
| 67-trial-modes | tak | 66/67 checks passed, 1 expected red (TR30 a Foundry limit), 0 failed | 118 s |
| 68-trial-zones | tak | 50/50 checks passed, 0 failed | 102 s |
| 69-day-boards | tak | 9/9 checks passed, 0 failed | 47 s |
| 70-movement | tak | 11/11 checks passed, 0 failed | 34 s |
| 71-sheet | tak | 50/50 checks passed, 0 failed | 81 s |
| 72-canary | tak | 164/167 checks passed, 3 expected red (foundry-hidden-tokens a Foundry limit; foundry-actor-items a Foundry limit; S17-64 a Foundry limit), 0 failed | 67 s |
| 73-notice-history | tak | 39/39 checks passed, 0 failed | 64 s |
| 74-room-tile | tak | 46/46 checks passed, 0 failed | 84 s |
| 75-voice-tile | tak | 46/46 checks passed, 0 failed | 69 s |
| 76-passages | tak (1. przejście) | 118/119 checks passed, 1 expected red, 0 failed | 208 s |
| 78-death-map | tak | 38/38 checks passed, 0 failed | 43 s |
| 79-death-sounds | tak | 12/12 checks passed, 0 failed | 40 s |
| 81-render-budget | tak | 33/33 checks passed, 0 failed | 52 s |
| 83-roll-integrity | tak | 111/111 checks passed, 0 failed | 198 s |
| 84-viewports | nie - warstwa tylko local-gate (prawdziwy Chromium przy sandboksie v14), poza CI | - | - |
| 86-frame-work | tak (1. przejście) | 105/105 checks passed, 0 failed | 179 s |
| 87-messenger-sound | tak | 36/36 checks passed, 0 failed | 64 s |
| 88-flow-length | tak | 27/27 checks passed, 0 failed | 73 s |
| 89-proposal-card | tak | 12/12 checks passed, 0 failed | 16 s |
| 91-old-keys-ignored | tak | 10/10 checks passed, 0 failed | 9 s |
| 92-old-keys-honoured | tak | 10/10 checks passed, 0 failed | 8 s |
| 93-spectator | tak | 20/21 checks passed, 1 expected red (foundry-spectator-chat a Foundry limit), 0 failed | 37 s |
| 94-dead-spectator | tak | 20/20 checks passed, 0 failed | 26 s |
| 95-tooltips-drawn | tak | 4/4 checks passed, 0 failed | 208 s |
| 96-late-sequence | tak | 8/8 checks passed, 0 failed | 33 s |
| 97-two-gms | tak (1. przejście) | 68/68 checks passed, 0 failed | 132 s |
| 98-chaos | tak (1. przejście) | 9/9 checks passed, 0 failed | 20 s |
| 99-actions | tak | 23/23 checks passed, 0 failed | 219 s |

### Suite w shardach

`DRPG_SUITE_SHARD=i/8 node run-all.mjs suite`, potem `node suite-merge.mjs <katalog>`: zielone, każdy test tier 2 w swoim shardzie, tiery 0-1 w shardzie 1, pominięcia równe `skip-baseline.json`. Shard 1 za pierwszym razem przekroczył mój własny limit 1800 s (tutaj suite biegnie ok. 2,3 razy wolniej niż czasy w CLAUDE.md) i był powtórzony w osobnej kopii roboczej, równolegle z shardami 3-8.

| Shard | Wynik | Czas |
| --- | --- | --- |
| 1/8 (tiery 0-1 z częściami A i B) | 2218 passed, 0 failed, 16 skipped, 0 red | 2556 s |
| 2/8 | 284 passed, 0 failed, 0 skipped, 0 red | 775 s |
| 3/8 | 281 passed, 0 failed, 3 skipped, 0 red | 850 s |
| 4/8 | 284 passed, 0 failed, 0 skipped, 0 red | 829 s |
| 5/8 | 284 passed, 0 failed, 0 skipped, 0 red | 952 s |
| 6/8 | 281 passed, 0 failed, 3 skipped, 0 red | 742 s |
| 7/8 | 281 passed, 0 failed, 3 skipped, 0 red | 764 s |
| 8/8 | 282 passed, 0 failed, 2 skipped, 0 red | 780 s |
| razem (suite-merge) | 4195 passed, 0 failed, 27 skipped, 0 red | - |
