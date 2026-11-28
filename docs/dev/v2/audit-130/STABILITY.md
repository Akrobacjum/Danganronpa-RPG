# Audyt stabilności i wydajności - Danganronpa RPG 1.2.130

Commit `18aa599c` (wydanie, gałąź main), 28.11.2026. Jeden z sześciu równoległych audytów. Stół docelowy: Forge
(Foundry 14.370, Daggerheart 2.12.8), avclient-livekit 0.6.8, Dice So Nice, isometric-perspective, 4 graczy i 2 GM-ów,
Chrome, Firefox i Opera. Moduł czytany bez zmian; jedyne zapisy to ten raport, `STABILITY.json` i próby w `probes/`.
Dane znalezisk są w `STABILITY.json`; sekcje "Zalety" i "Znaleziska" niżej są z niego wygenerowane.

## Podsumowanie

Moduł jest w tym zakresie zbudowany starannie: wybór głównego GM-a liczy się od gotowości świata, prośby graczy
przeżywają przeładowanie głównego bez podwójnego wykonania, długie procedury (werdykt, koniec rozdziału, reset sezonu,
wejście do Class Trial) mają zapis po każdym kroku, a błąd jednej funkcji przy starcie nie zatrzymuje reszty. Wszystko,
co tu uruchomiłem bez przeglądarki, jest zielone (tabela niżej), a S6 na Forge przeszło dwie godziny bez wyjątku modułu.
Znalazłem 27 rzeczy: 0 blokujących, 2 poważne, 17 drobnych, 8 kosmetycznych. Pierwsza poważna (ST-01) jest nowa i
odtworzona tutaj dwa razy: przeładowanie GM-a, gdy światła Eclipse czekają na rzut otwarcia (D2-28), sprawia, że
następne End the Eclipse mówi zabójcy nieprawdę ("refused") i kończy Eclipse przed wynikiem otwarcia albo otwiera drugi
incydent z tej samej deklaracji. Druga (ST-02) jest znana: na Forge sprawa żyje tylko w przeglądarkach GM-ów, a 1.2.130
lepiej o tym mówi, ale nie zmienia miejsca przechowywania. Większość drobnych to wąskie okna przy dwóch GM-ach i
przekazaniu roli (około jednego obiegu sieci), które kod w kilku miejscach sam opisuje jako niezmierzone przy stole,
oraz cicha zależność głosu od prywatnych pól avclient-livekit (ST-03), groźna dopiero przy aktualizacji tego modułu.
Najsłabszy dowód dotyczy długiej sesji: liczniki S6 pokazują, że strony były przez większość czasu w tle (ST-16), więc
wynik ok. 2 MB/h nie mówi wiele o sesji granej na pierwszym planie. Nic z tego nie było sprawdzone na prawdziwym v14
przy tej wersji; co wymaga stołu, ma `needsTable: true`.

## Co uruchomiłem tutaj (headless, 4 rdzenie, 28.11.2026, commit 18aa599c)

| Co | Wynik | Czas |
| --- | --- | --- |
| `npm run quick` (lint, 26 części `tools/check.mjs`, self-test bramy) | zielone | - |
| 97-two-gms | 68/68 | 132 s |
| 98-chaos | 9/9 | 20 s |
| 86-frame-work | 105/105 | 179 s |
| 61-gmstore-case | 120/120 | 377 s |
| 65-season | 59/61, 2 oczekiwane czerwone (ograniczenia Foundry), 0 błędów | 90 s |
| 76-passages | 118/119, 1 oczekiwane czerwone, 0 błędów (G, czerwone w CI przed 1.2.130, tu zielone) | 208 s |
| tier 2 `--only E40-T5`, trzy razy | 3 z 3 zielone (niestabilność nie wystąpiła) | 10-11 s każdy |
| tier 1 `--only R9223 R9224 R9225 R9038` (przegląd A2) | 5 passed | 22 s |
| próba `probes/eclipse-lights-reload.mjs` (ST-01, wariant 1) | odtworzone | 26 s |
| próba `probes/eclipse-lights-reload-failed.mjs` (ST-01, wariant 2) | odtworzone | 35 s |
| próba `probes/primary-reload-poll.mjs` (przegląd A1, dwa przebiegi) | 53 odczyty co 50 ms, bez dwóch głównych ani żadnego | - |

Pełnego `npm test` i całego suite'u nie uruchamiałem (limit czasu); scenariusze wybrałem pod zakres audytu. W logu
scenariusza 61 jest 100 razy "Could not build the fog texture: renderer.render is not a function" - to brak płótna w
harness (jsdom), nie błąd modułu, i przy okazji pokazuje, że błąd mgły jest łapany i nie zatrzymuje reszty.

Próby: pliki `.mjs` w `probes/` to scenariusze harness (`node cluster.mjs ../../docs/dev/v2/audit-130/probes/<plik>`
w `audit/harness`). Ich jedyna kontrola "A3 probe ran" jest zawsze zielona z założenia - to sonda, nie test; wynik
jest w szczegółach tej kontroli w `audit/harness/results/<plik>.json`. Nie przenosić ich do `scenarios/` bez
przepisania na prawdziwe kontrole (reguła 4 kontraktu testów).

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

## Znaleziska według wagi

### Poważne (major) - 2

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

- **Dowód:** Każdy magazyn GM-ów to ustawienie klienta w localStorage przeglądarki GM-a; GM-owie wymieniają się tylko, gdy są online razem. Jedyna kopia na serwerze to plik wgrywany przez FilePicker, a Forge go odrzuca ('Access Unauthorized', S3, S5, S8 i każdy poziom S8). 1.2.130 mówi o tym raz na sesję, przestaje próbować i proponuje zapis pliku - tylko głównemu GM-owi, tylko przy zmianie sesji. Nic nowego nie trafia w trwałe miejsce. Forge S8: świeża przeglądarka sondy miała remnantData = null dla 198 z 198 śladów.
- **Jak odtworzyć:** Na Forge: GM1 gra sesję sam (wgrywanie odrzucone), potem czyści dane strony albo zmienia komputer. Planer, rejestr zabójcy, zachowane śmierci i ślady znikają do powrotu GM2; jeśli GM2 ich nie miał - na stałe.
- **Skutek przy stole:** Utrata tajnego stanu sprawy przez zwykłe czyszczenie przeglądarki, tryb prywatny, zmianę urządzenia albo przeglądarki (stół używa Chrome, Firefox i Opera).
- **Zalecenie:** Najpierw zmierzyć, czy przeglądarka właściciela zalogowana do Forge może wgrywać (odmowa w S0 mówiła 'sign in to The Forge'). Zmierzyć, czy ustawienie v14 o zasięgu 'user' jest niewidoczne dla graczy - byłoby trwałym miejscem po stronie serwera bez wgrywania. Do tego czasu proponować zapis pliku okresowo albo przy końcu rozdziału, na każdym GM-ie.

### Drobne (minor) - 17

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

- **Dowód:** Wracający GM1 jest główny dla siebie od własnego ready; GM2 oddaje rolę dopiero po pakiecie gmReady GM1. Prośba gracza trafiająca w tę chwilę wykonuje się na obu. Większość akcji nie ma deduplikacji po stronie wykonującego (korekta Despair, postęp projektu, głos w głosowaniu, odpowiedzi Observe i Search). Kod sam mówi, że czas trwania tego okna przy prawdziwym stole nie jest zmierzony.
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

- **Dowód:** Oryginalna nazwa, obraz i portret zabójcy są tylko w wierszu magazynu. Przeładowanie albo nieudany token.update między drop a przywróceniem zostawia żeton '?' z flagą masked i bez wiersza; nic w module nie szuka takich żetonów (brak naprawy w repair-window.mjs). Przy następnej masce tego aktora maskKiller zapisze '?' jako 'oryginalny' wygląd, więc kolejne endMask przywróci '?'. maskKiller robi odwrotnie i poprawnie (wiersz przed zapisem żetonów).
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

- **Dowód:** Ponieważ błąd jest ukryty, gałąź 'zapis się nie udał' w runSteps nie odpala dla werdyktu; applyVerdict idzie dalej bez blokady i bez rekordu applying. Przeładowanie zostawia wtedy nic do Finish, a drugi werdykt jest możliwy. Koniec rozdziału w tej samej sytuacji odmawia (chapter.mjs:1075).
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

- **Dowód:** E17-T1 zmierzył i naprawił wyścig w jednej przeglądarce; dwa zapisy z dwóch przeglądarek w jednym obiegu dalej nadpisują swoje pola. Znak resetu sezonu też żyje w zegarze (season-wipe.mjs:860).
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

- **Dowód:** Dokończenie przy odejściu GM-a odpala też przy chwilowym rozłączeniu bez przeładowania; główny wykonuje pozostałe kroki, gdy strona piszącego jeszcze je wykonuje. Krok budżetu jest bezpieczny; szept 'deaths' i podążanie sceny powtarzają się.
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

### Kosmetyczne (nit) - 8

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

- **Dowód:** Foundry verified 14.365, a Forge i kalibracja sandboxa (docs/dev/e39/CALIBRATION.md) to 14.370. Daggerheart verified 2.12.9 przy stole 2.12.8 - w porządku (niższa, powyżej minimum 2.6.5). Dice So Nice, isometric-perspective i avclient-livekit bez compatibility.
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
| Gdzie | scripts/tests-tier2.mjs:43036 (E40-T5), 81101 (S16-02); audit/harness/scenarios/65-season.mjs:997 (LC5), 93-spectator.mjs:77-108; .github/release-notes/v1.2.130.md (## Checked) |

- **Dowód:** Szczegóły w sekcji 'Niestabilne testy' raportu MD. W skrócie: E40-T5 liczy każde game.socket.emit i każdy odczyt magazynu w oknie, a bicie zegara głównego (hud-elapsed.mjs:154-158, co 60 s) pisze do magazynu - to test, nie moduł. LC5 i 93 chat zależą od czasu (liczba rysunków HUD, chwila usunięcia wiadomości widza przez GM-a, ten drugi to znany wyciek 'foundry-spectator-chat'). S16-02 czeka 3 s na hook userConnected - możliwy realny, ale kosmetyczny wyścig (pierwszy rzut spóźnionego gracza w jego własnym wyglądzie kości). Maska zostawiona na żetonie dla następnego testu w shardzie 2 pasuje do klasy błędu ST-06 (stan maski przeżywający swój koniec), ale tego nie potwierdziłem.
- **Jak odtworzyć:** node run-tests.mjs --tier 2 --only E40-T5 kilka razy (wynik w MD); shard 2: DRPG_SUITE_SHARD=2/8 node run-all.mjs suite.
- **Skutek przy stole:** Testy, które czasem czerwienieją bez zmiany kodu, uczą ignorowania czerwieni - właśnie tego CLAUDE.md każe unikać.
- **Zalecenie:** E40-T5: wyłączyć bicie zegara na czas okna albo odfiltrować klucz clockBeat. Maskę z sharda 2: odnaleźć test i sprawdzić razem z ST-06. S16-02: sprawdzić, czy moduł wysyła wygląd kości także przy ready gracza, nie tylko przy userConnected na GM-ie.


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
- **Nie uruchomione:** pełne `npm test` (nie mieści się w limicie), tier 2 poza E40-T5, scenariusze 17, 33, 57, 58, 62,
  63; Finish przerwanego werdyktu Final Trial; przeładowanie w trakcie okna `askAtTheLights`; ścieżka
  `sweepLostDeclarations` dla wierszy "nobody" i "witnesses" (z kodu wygląda na zwrot akcji jako "lost", choć gdzie
  indziej taka akcja zostaje wydana - nie sprawdzone w działaniu, więc nie ma tego w znaleziskach).
- **Live checks** z audit/AUDIT-1.2.42.md sekcja 9 i części lokalnej bramy, które nie biegły (`audit/gate/local-gate.json`:
  osiem części sandboxa nie uruchomionych), pozostają otwarte; ten audyt ich nie zamyka.

## Jak powstał ten raport

Cztery przeglądy kodu prowadzone równolegle (A1 dwóch GM-ów i rozłączenia, A2 utrata danych i migracje, A3 odzysk w
połowie procedury i obsługa błędów, A4 wydajność, pamięć, głos i zgodność), uruchomienia w harness i własny odczyt
kodu (ST-06, niestabilne testy). Najważniejsze twierdzenia przeglądów sprawdziłem w kodzie przed wpisaniem (ST-01, ST-03,
ST-04, ST-09, ST-13, ST-20); ST-01 odtworzyłem sam. Wagi są moje; tam, gdzie przegląd dał wagę zależną od warunku
(ST-03 "major po aktualizacji avclient"), zapisałem wagę na dziś i warunek w opisie.
