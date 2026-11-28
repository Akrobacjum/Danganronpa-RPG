# Audyt quality of life - Danganronpa RPG 1.2.130

Wersja 1.2.130, commit `18aa599c` (main), 28.11.2026. Stół: 2 GM-ów, 4 graczy. Pełne dane: `QOL.json` obok (każde znalezisko z dowodem plik:linia i notatką weryfikatora).

## Podsumowanie

Przeszedłem siedem obszarów codziennej pracy (przygotowanie, dzień i prośby, Eclipse z Investigation, proces i koniec rozdziału, akcje gracza, komunikacja i powrót po F5, ustawienia i naprawy), czytając handlery przycisków, teksty z `lang/` i handbooki; każde znalezisko sprawdził potem osobny weryfikator, którego zadaniem było je obalić. Ze zgłoszonych 72 jedno odrzucono (duplikat FORGE-01, już obsłużony w T4), dwa scalono, zostaje **70: 0 blocker, 5 major, 46 minor, 19 nit**; weryfikator obniżył wagę 15 z nich, najczęściej dlatego, że opisane zachowanie jest świadomą decyzją właściciela. Nie znalazłem niczego, co uniemożliwia typową sesję, a moduł w wielu miejscach już oszczędza pracę konkretnie: lista Season checklist z linią Next, samo przypisanie kont do uczniów po nazwie, realizacja sprawy jednym przebiegiem z bezpiecznym Undo, zwroty akcji po odmowie i Withdraw. Pięć wad o wadze major to: cichy powrót statystyk do zera przy resecie sezonu, gdy GM nacisnął "Give the starting resources" przed rozdaniem statystyk (QL-01); zakończenie procesu przez "End the chapter", które nie zbiera żywych do pokoju (QL-02); dodatkowe, zablokowane okno rzutu Daggerheart przy każdej akcji, przy Pick the Lock i Tail dwa (QL-03); oraz język - osobno w każdej przeglądarce, domyślnie angielski, a język dokumentów świata zapisuje się po cichu jako angielski przy pierwszym starcie (QL-04, QL-05). Wśród drobniejszych powtarza się kilka wzorów: okna, które zamykają się i otwierają przy każdym kroku (lista sezonu, konsola procesu, głosowanie), formularze gubiące wpisany tekst (nazwa projektu, Dynamic po F5, szkic czatu), brak skrótów klawiszowych, prośby dzwoniące u obu GM-ów bez podziału pracy oraz diagnostyka dostępna tylko z konsoli F12. Część tarcia wynika z celowych decyzji (runda "The players first", karty wyskakujące na środku, autopsja bez blokady) - tam rekomendacja jest pytaniem do właściciela, nie poprawką błędu, i tak to oznaczam. Nic nie było mierzone na prawdziwym Foundry v14 ani na Forge: liczby kliknięć to odczyt kodu, a 20 znalezisk wymaga sprawdzenia przy stole.

## Jak czytać

- **Waga**: blocker - uniemożliwia typową sesję albo regularnie niszczy pracę; major - wyraźne tarcie co sesję albo poważna strata przy pomyłce; minor - odczuwalne, ale rzadkie lub omijalne; nit - drobiazg.
- **Pewność** high/medium/low dotyczy faktu w kodzie i jego skutku; **stół: tak** znaczy, że skutek trzeba potwierdzić na prawdziwym Foundry v14.
- Liczby kliknięć są policzone z kodu handlerów, nie zmierzone (harness nie był uruchamiany - jsdom nie ma layoutu, a konto jest blisko limitu).
- Opinie są nazwane opiniami; fakty mają plik:linia. Przy znaleziskach skorygowanych podaję notatkę weryfikatora.

## Zalety - co już oszczędza pracę

### Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives)

- **Lista kontrolna, która nie chowa pominiętych kroków, i linia Next prowadząca do pierwszego braku.** Każdy wiersz zostaje na ekranie ze swoim stanem: tick, krzyżyk albo kreska. Wiersze o uczniach czekają na obsadę, zamiast od razu się zaliczać. Linia Next w panelu GM-a pisze 'To set up:' z pierwszym wymaganym wierszem i nie proponuje Eclipse, dopóki wymagane wiersze nie są spełnione. Lista sama odświeża się, gdy świat się zmienia, także gdy inny GM coś zapisze. _Dowód: season-setup.mjs:9-15 (celowo nie kreator krok po kroku), 356-360 (waiting), 863-865 (firstOutstandingStep), 1180-1210 (followChecklist); gm-handbook.en.md sekcja 1.1 (The Next line) i sekcja 2_
- **Konto gracza dostaje ucznia samo, gdy nazwy się zgadzają.** Główny GM sam przypisuje kontu Player lub Trusted Player ucznia o dokładnie tej samej nazwie i daje mu Owner. Dzięki temu nie trzeba otwierać User Configuration ani okna Ownership dla każdego gracza. Gdy dopasowanie się nie uda, GM-owie dostają kartę w rogu. _Dowód: user-match.mjs:1-30 (zasada dopasowania), 286-288 (gmPopup); season-setup.mjs:396-401 (wiersz players)_
- **Jedno Apply w Room setup rozstrzyga wszystkie nazwane regiony.** Region nazwany, ale jeszcze nierozstrzygnięty, ma przełącznik 'This is a room' domyślnie włączony jako propozycję. Jedno Apply oznacza więc wszystkie pokoje naraz, bez klikania każdego wiersza. Check the rooms on this scene objaśnia każdy rodzaj błędu i ma Show on map. Konwersja tajnych drzwi Foundry to jeden przycisk. _Dowód: room-setup.mjs:298-309 (isRoomNow = possible, gdy region nierozstrzygnięty); season-setup.mjs:703-707 (convertDoorsStep); gm-handbook.en.md sekcja 2 (raport Check the rooms)_
- **Realizacja sprawy jednym przebiegiem, z podglądem i bezpiecznym Undo.** Preview realization nic nie zmienia. Run realization rozstawia wszystkie zaplanowane Key Remnants, a opcjonalnie także Planned Remnants i Truth Bullets, każdy w pokoju zaplanowanym dla niego. Undo cofa tylko to, czego nikt jeszcze nie znalazł. Zaplanowane Autopsje idą do żyjących same, przy znalezieniu ciała. To zdejmuje z GM-a kilkanaście okien Place. _Dowód: case-realize.mjs:1-22; gm-handbook.en.md sekcja 14.5 (What to realize, Planned Autopsies)_
- **Rozsądne wartości domyślne i naprawy jednym kliknięciem dla całej obsady.** Nowa postać dostaje od razu domyślne uprawnienie Observer (anonimowość) i zablokowany obrót tokenu. Give the starting resources ustawia maksima Health i Sanity oraz Hope wszystkim uczniom naraz, ale tylko tym poniżej wartości startowych, więc nie cofa awansów. Split evenly w Despair Flow sam rozdziela uczniów między pule obu GM-ów. _Dowód: anonymity.mjs:799-808; movement.mjs:2734-2738; season-setup.mjs:238-247 (fixResources), character.mjs:16-33 (needsStartingResources); assignments.mjs:133 (dealPools)_
- **Reset sezonu pamięta wyjątki i rozstawia obsadę.** 30 grup resetu, z których każdą można odznaczyć. Okno pamięta, co GM ostatnio wyłączył, i pokazuje to odznaczone przy następnym resecie, więc stół nie musi decydować od nowa. Obsadę można od razu przenieść do sypialni albo do wybranego pokoju jednym ruchem. _Dowód: season-exceptions.mjs:19-24, 45-60; season-wipe.mjs:582-632 (placeCast)_

### Dzień, zegar, prośby graczy, dwóch GM-ów

- **Linia Next: jedno polecenie i przycisk, który je wykonuje.** Panel liczy najpilniejszy krok z 11 stanów: incydent, otwarta runda (także cudza, z imieniem GM-a), Eclipse, przerwany koniec rozdziału, rozprawa, ciało, lista kontrolna, aktorzy z akcjami. Przycisk obok wykonuje ten krok, więc GM nie musi pamiętać kolejności dnia ani szukać kafelka. _Dowód: gm-panel.mjs:948-1155 (nextStep), gm-panel.mjs:957-967 (runda innego GM-a nazwana z imieniem); gm-handbook.en.md sekcja 3, lista 1-11_
- **Panel wraca sam po każdym kafelku.** Kafelek zamyka panel, otwiera swoje okno, a po jego zamknięciu panel się otwiera z zachowanymi rozwiniętymi sekcjami. Kilka czynności z rzędu nie wymaga za każdym razem szukania przycisku w rogu. _Dowód: gm-panel.mjs:640-690 (keptFolds, openGmPanel po item.run, wyjątek RAISED)_
- **Dwóch GM-ów: widać, kto rozstrzyga, i można przejąć kartę.** Kopia karty u drugiego GM-a mówi, kto ją trzyma i od kiedy, i ma przycisk Take over the card. Blokada wygasa po 2 minutach. Powiadomienie 'Waiting on your ruling' znika u wszystkich GM-ów, gdy ktoś rozstrzygnie kartę, więc nikt nie otwiera rzeczy już załatwionej. _Dowód: card-takeover.mjs:145-206, messenger-app.mjs:1034-1035, popup.mjs:1291-1297 (followSettled), config.mjs:548 claimHoldMs 120000; gm-handbook.en.md 6.3 'Taking a card over'_
- **Cofanie pomyłek zegara z pytaniem i 5-minutowym zwrotem.** Lewa strzałka pyta, z której pory na którą cofa i co odda (Cancel domyślne). W ciągu 5 minut od granicy cofnięcie oddaje też akcje, Free Move, tokeny Search i pieczęcie. End without advancing robi to samo dla Eclipse. Pomyłka przy zegarze jest tania. _Dowód: undo-confirm.mjs:1-30; gm-handbook.en.md sekcja 4 'Rewinding' i 12.3 'End without advancing'_
- **Wszystkie czekające karty w jednym miejscu, z przyciskami.** Oś czasu ma listę 'Waiting for a decision' ze wszystkich wątków, z przyciskami decyzji i filtrem na jednego gracza. Okno Uczniowie ma kolumnę Waiting z liczbą kart na ucznia. Start rozprawy wylicza karty, które jeszcze czekają. _Dowód: messenger-gm.mjs:95-96, 198-210 (waitingCards), gm-students.mjs:732, trial-floor-ui.mjs:235_
- **Prośba gracza nie przepada razem z wpisanym tekstem.** Opis Dynamic Action zostaje zapamiętany, więc po 'Nobody answered in time' gracz nie pisze go od nowa. Okno trudności u GM-a odlicza czas, jaki gracz jeszcze czeka. _Dowód: action-dynamic.mjs:80 (keptWords), action-dynamic.mjs:355 i 383-400 (timeLeftText, keepTimeLeft)_

### Eclipse, morderstwo, Investigation

- **Linia Dalej prowadzi GM-a po ciele krok po kroku.** Po zamknięciu okna po incydencie linia Dalej na panelu GM-a sama mówi, co zostało, w kolejności z handbooka: najpierw brakujące Key Remnanty (liczone z mapy przez keysToPlace), potem start Investigation, a po starcie autopsja. Każda linia ma przycisk otwierający właściwe okno, więc GM nie musi pamiętać listy. _Dowód: scripts/gm-panel.mjs:1022-1053 (holding, announced, keysToPlace, nextBodyFound, nextAutopsy); lang/en.json:5550-5555_
- **Eclipse i osąd morderstwa bez ręcznej księgowości.** Na starcie Eclipse moduł sam odnawia akcje i Free Moves oraz zdejmuje pieczęcie i barykady. Gdy każdy przeszedł i powiedział Done, Eclipse kończy się sam. Zaparkowane Direct Murder są osądzane przy świetle według tego, gdzie kto stoi (dokładnie jedna osoba w pokoju). Odmowa oddaje akcję. GM nie liczy niczego ręcznie, a na nierozstrzygniętą deklarację dostaje jedno okno z gotowymi przyciskami statystyki. _Dowód: scripts/eclipse.mjs:1300-1313 (judge przy świetle), 1330-1360 (askAtTheLights); gm-handbook.en.md sekcje 12.1 i 12.3_
- **Odkrycie ciała czeka na słowo GM-a i pamięta kontekst.** Dwóch świadków nie ogłasza ciała samo. Każdy pełny GM dostaje okno 'Students found a body' z domyślnym 'Not yet', więc Enter niczego nie ogłasza. Odkrycie, na które ktoś czeka, przeżywa przeładowanie strony, a formularz 'Body found' otwiera się na jego pokoju i ciele: jedno kliknięcie do ogłoszenia. Ciało na mapie to kafel zakładany i zdejmowany automatycznie. _Dowód: scripts/body.mjs:1338-1347 (pendingBodyDiscoveries jako wybór), 1387-1398; scripts/body-tile.mjs:10-16; gm-handbook.en.md 13.4 'The module asks before it announces'_
- **Opis znaleziska dzielony między dwóch GM-ów, z zegarem.** Okno opisu otwiera się u każdego pełnego GM-a, a liczą się pierwsze wpisane słowa. Drugi GM dostaje kartę 'Write it here'. Po 180 s znalezisko wychodzi pod nazwą podpowiedzianą, a GM dostaje informację, że słowa trzeba dopisać w oknie Investigation. Gracz nie czeka w nieskończoność, a przy dwóch GM-ach praca się rozkłada. _Dowód: scripts/observe.mjs:1326-1345; lang/en.json:3877-3889 (describeWaiting, describeHere, describeTimedOut)_
- **Okno Investigation nie gubi pracy.** Każde zamknięcie okna (X, Escape, Close, przyciski w stopce) zapisuje zmiany. Mapa zapisuje każdą zmianę od razu, a pole zmienione w tym czasie przez drugiego GM-a jest oznaczone, nie nadpisane. 'Give a Truth Bullet' ma zakładkę 'From a Remnant' i wybór kilku uczniów (Picked students), więc ręczne rozdanie jednego tropu kilku osobom to jedno okno. _Dowód: gm-handbook.en.md 14.2 ('Save' i zamknięcie), 14.3; scripts/gm-items.mjs:1615-1630_

### Class Trial, werdykt, koniec rozdziału

- **Jedna tabela 'nastepnego kroku' dla konsoli, panelu GM i okna glosowania.** Pierwsza linia konsoli, przycisk glowny (Enter) i linia Next w panelu GM czytaja te sama uporzadkowana liste krokow. GM nie musi pamietac kolejnosci procesu. Kroki nieodwracalne (End the trial, End the chapter, Final Trial) stoja po lewej i nigdy nie sa domyslne. _Dowód: scripts/trial-floor.mjs:192-231 (TRIAL_NEXT_STEPS, trialNextStep); scripts/trial-floor-ui.mjs:1574-1595 (trialFooter, consoleFooter); scripts/gm-panel.mjs:1005; lang/en.json:1649-1665 (DRPG.Floor.next.*)_
- **Debata ponownie bez okna, budzet zapamietany.** Po wymianie Objection/Rebuttal nastepnym krokiem jest 'Open the debate again' z tym samym pytaniem i budzetem, jednym kliknieciem i bez okna. Okno nowej debaty proponuje ostatnio uzyty budzet, wiec go nie wpisujesz od nowa. _Dowód: scripts/trial-floor-ui.mjs:366 (remembered = debateSeconds(trialProgress().seconds ...)), 514-535 (reopenDebate), 1466-1473 (openAgain/reopen w stopce)_
- **Mikrofony w procesie bez recznego pilnowania.** Zmarli (takze nieznaleziona smierc) sa wyciszani na otwarciu, a w trybach z mowca wyciszani sa wszyscy poza trzymajacym glos. Kazda droga wyjscia oddaje blokady, a blokad GM-a modul nie rusza. GM nie robi tego recznie w kafelku glosu. _Dowód: docs/handbooks/gm-handbook.en.md sekcja 15 krok 1 i 'Microphones in the modes'; scripts/trial-floor-ui.mjs:142-165 (lines.rule/lines.voices w oknie startu)_
- **Koniec rozdzialu jako jedno okno z policzonymi polami, domyslnie zaznaczonymi.** Reveal, zebranie Truth Bulletow, Faint, Klucze, zamkniecie procesu, nastepny rozdzial, sesja i poranek sa w jednym oknie, kazde z liczba tego, co zrobi. Pole z liczba 0 jest wylaczone z powodem. Zatrzymany koniec da sie dokonczyc albo porzucic, a gracze dostaja karte, co zaczyna sie od nowa. _Dowód: scripts/chapter.mjs:316-385 (chapterEndForm), 768-918 (CHAPTER_END_STEPS, krok 'players' 906-917); docs/handbooks/gm-handbook.en.md 16.1_
- **Level Upy klasy w jednym oknie.** Po trafnym werdykcie wszystkie Level Upy ocalalych sa w jednym oknie z wierszem na ucznia. 'Hand them out' jest domyslne, a wybor gracza jest wstepnie zaznaczony, gdy gracz jest polaczony. Reinforced Level Up Blackened czeka na nastepny trafny werdykt bez dodatkowej roboty GM-a. _Dowód: scripts/level-up.mjs:1233 (runAdvancementBatch), 1333; docs/handbooks/gm-handbook.en.md 15 'The Level Ups'_
- **Tryb startowany z wezla schematu z gotowym planem.** Wezel schematu w konsoli z przypisanym trybem ma przycisk startu. Pytanie, odpowiedzi stref, teza i zestaw Logic Dive przygotowane w Investigation wypelniaja okno startu, wiec GM wciska tylko Start. _Dowód: scripts/case-trial.mjs:168-182 (startFromNode z plan); scripts/trial-zones-ui.mjs:303 (openZonePicker({ plan }))_

### Akcje gracza, rzuty, ruch, karta

- **Kafel mówi z góry, czemu jest zamknięty, tymi samymi słowami co odmowa.** Jedna tabela allowed-now.mjs decyduje i o kaflu, i o przycisku. Kafel jest przyciemniony, a tooltip podaje powód: Eclipse, incydent, rozprawa, brak akcji, a dla akcji z łańcuchem ceny zdanie tego łańcucha. Search jest wygaszony, gdy w pokoju nie ma już żetonów albo pokój jest zapieczętowany. Gracz nie musi klikać, żeby dostać 'nie'. _Dowód: sheet-actions.mjs:1286-1290 (allowedNow), :1356-1370 (note: lock, offTurn, cannotAfford/priced.blocked); sheet-actions.mjs:1004-1010 (Search: sealed/exhausted); handbook gracza sekcja 16 'a tile you cannot use or pay for now is dark with a dashed edge'_
- **Budżet widać bez otwierania okien.** Pierwszy wiersz panelu akcji podaje, ile akcji zostało, czy Free Move jest wolny, odłożony Burst i darmowe przejścia, a w Eclipse także przejścia Eclipse. Pasek statusu nad tacką projektów pokazuje akcje, Move i Hope, również przy zamkniętej karcie. Klik w pasek otwiera wyjaśnienie ze stanem 'teraz'. _Dowód: sheet-actions.mjs:529-560 (budgetLine); player-status.mjs:1-20 (uzasadnienie), :523-535 (stopy Move z tooltipem 'To move to another room, drag your token there.'); explain.mjs:360-410 (openStatusExplainer)_
- **Nic nie jest płacone przed decyzją, a wycofanie się nic nie kosztuje.** Cena jest pobierana dopiero po wszystkich wyborach. Żeton Search jest brany dopiero po rzucie. Zamknięcie okna rzutu oddaje akcję (abort), także jako Burst. Gracz, który przegrał wyścig o ostatni żeton Search, dostaje akcję z powrotem (DAY-05, naprawione). Bez połączonego GM-a rzut jest odmawiany przed ceną. _Dowód: action-search.mjs:497-531 (wybór, potem spendAction), :571-575 (claim po rzucie); action-pipeline.mjs:1009-1012 (abort -> refundAction); action-rolls.mjs:120-123 (DRPG.Rolls.waitsForGm przed ceną)_
- **Czekanie na GM-a ma czas, stan i Withdraw, a słowa nie przepadają.** Karta czekania przy Dynamic Action, statystyce do zatwierdzenia i Hope Callu podaje, do kiedy prośba jest otwarta i że 'GM czyta'. Ma Withdraw, który od razu kończy czekanie bez kosztu (CALLS-09/EXP-PL-12, zamknięte w 1.2.130). Opis Dynamic Action i statystyka z prośby, na którą nikt nie odpowiedział, wracają w polu przy następnej próbie. _Dowód: ask-withdraw.mjs:26-60 (waitingFor, withdrawAsk); action-dynamic.mjs:75-77 (value: keptWords), :103-104 (showWaiting z waitingFor); trait-ruling.mjs:330-331_
- **Reroll mówi, co cofa, a Rest wyszarza rzędy z powodem.** Potwierdzenie Rerolla nazywa rzut, który zostanie cofnięty ('Your Search roll: 11 with Hope.'), więc gracz nie wydaje 3 Hope w ciemno. W oknie Facilities odpoczynek, którego nie da się wziąć, jest wyszarzony z powodem: już wzięty, Insomnia, nie tutaj, brak akcji. Okno otwiera się też wtedy, gdy wszystkie rzędy są zamknięte (showShut). _Dowód: calls.mjs:569-586 (opis rzutu w potwierdzeniu Rerolla); rest.mjs:247-285 (restVariants: disabled + why); action-menus.mjs:226-231 (showShut)_

### Komunikator, notatki, F5, gracz martwy

- **Nieudane wysłanie nie gubi tekstu i mówi, co wiadomo.** W czasie wysyłania pole jest zablokowane, a czyści się dopiero, gdy wiadomość dotrze. Gracz dostaje jeden z trzech komunikatów: nie wysłano, może wyszło (najpierw sprawdź wątek), albo powód podany już wcześniej. Dzięki temu nie trzeba przepisywać tekstu i nie powstają podwójne wiadomości. _Dowód: scripts/messenger-app.mjs:521-548; lang/en.json DRPG.Messenger.sendUnsure/sendFailed; player-handbook.en.md:1016_
- **Odpowiedź przy zamkniętym oknie: karta, 1 klik do rozmowy, licznik nieprzeczytanych.** Gdy okno jest zamknięte albo zasłonięte, odpowiedź GM-a pojawia się jako karta, której kliknięcie otwiera rozmowę. Karta trafia też do historii powiadomień z linkiem. Launcher ma licznik nieprzeczytanych (do 99+). Wiadomość liczy się jako przeczytana dopiero wtedy, gdy okno jest na wierzchu, na Czacie i karta przeglądarki jest widoczna. _Dowód: scripts/messenger-app.mjs:743-751 (showPopup z onClick: openMessenger), :1895-1906 (badge), :579-582 (seesThread)_
- **Szkice przeżywają przełączanie zakładek.** Tekst wpisany w Czacie lub w Notatce jest odczytywany przed przerysowaniem okna i wstawiany z powrotem. Notatka zachowuje też wersję, od której zaczęto pisać, więc Save wykryje zmianę wprowadzoną w międzyczasie przez GM-a. _Dowód: scripts/messenger-app.mjs:479-501, :204_
- **Czekanie na GM-a ma zegar, Wycofaj i jasny koniec po przeładowaniu.** Karta czekania pokazuje, ile czasu zostało, ma Withdraw (nic nie jest pobierane) i komunikat "A GM is reading your request.". Po F5 karta kończy się u wszystkich zdaniem "The page was reloaded...", zamiast wisieć z żywymi przyciskami. Opis Dynamic Action, na który nikt nie odpowiedział, jest proponowany ponownie przy następnym otwarciu okna. _Dowód: scripts/ask-withdraw.mjs:28-41, :218-245; lang/en.json:5399; scripts/action-dynamic.mjs:78-80_
- **Spóźniony albo przeładowany gracz zobaczy kluczowe sekwencje.** Po wczytaniu strony odtwarza się raz najnowsza z czterech sekwencji (wejście do Class Trial, werdykt, plansza początku dnia, podsumowanie sprawy), jeśli jest młodsza niż 10 minut. _Dowód: scripts/sequence.mjs:12-17, :1277-1297_
- **Truth Bullety pogrupowane według tego, co dotyczy teraz.** Do wyboru są dwa tryby grupowania (rozdział albo pokój). Grupa bieżąca jest rozwinięta, pozostałe zwinięte z licznikiem, a w każdej najnowsze dowody są na górze. Gdy gracz zmienia kopię, dostaje wiadomość (EXP-PL-08 naprawione). _Dowód: scripts/sheet-inventory.mjs:25-41, :725-776; player-handbook.en.md:686, :690_

### Ustawienia, naprawy, konsola

- **Zapis tylko tego, co zmieniono, i wiersze nadążają za drugim GM-em.** Przy 2 GM-ach okno Ustawień gry nie nadpisuje świeższej wartości, którą zapisał drugi GM. Pole nieruszone nie jest zapisywane (untouchedField), a dopóki okno stoi otwarte, nieruszone wiersze same pokazują nową wartość ze świata (updateSetting/createSetting/clientSettingChanged). Zmiana zrobiona przez GM-a zostaje do Save. _Dowód: scripts/settings-window.mjs:32-42 (nagłówek), :393-428 followSettingRows, :492-525 saveSettings (pomija untouchedField i zapis bez zmiany wartości); handbook GM 1.3 (l.84)_
- **Okno Repairs zastępuje konsolę dla 12 typowych zacięć.** Każdy wiersz ma objaw, opis działania i przycisk. Przed wykonaniem pada pytanie z Cancel jako domyślnym (Enter nie odpali naprawy), a po wykonaniu GM dostaje komunikat z wynikiem, np. ile Observe zapomniano. Przycisk jest wyszarzany w trakcie, więc nie da się go wcisnąć dwa razy. Wiersze tylko dla głównego GM-a pokazują jego imię. Uzupełnianie akcji stoi ostatnie i z ostrzeżeniem. To zamyka PANEL-01 z TRIAGE-3. _Dowód: scripts/repair-window.mjs:29-48 askFirst, :113-133 REPAIRS, :141-155 repairState, :195-210 wireRepairs, :219-244 runRepair; gm-panel.mjs:418 kafelek; handbook GM 20.3 tabela Repairs (l.1950-1963)_
- **Cudze okna powitalne i ustawienia klienta trzymane dla całego stołu jednym przełącznikiem.** Okno powitalne Isometric Perspective, dziennik powitalny Daggerheart, osobna karta LiveKit i przeglądarka plików graczy są ustawiane na każdej z 6 przeglądarek przy starcie. GM nie musi prosić każdego gracza o odznaczenie pola. Pole znika z Configure Settings gracza, a całość cofa się przyciskiem Give them back. _Dowód: scripts/enforced.mjs:1-60 (nagłówek, D19); settings.mjs:1641-1693 (cztery przełączniki world, domyślnie on, onChange applyEnforced); handbook GM 1.2 tabela (l.57-71)_
- **Wiersz ustawienia mówi, czyje jest i dlaczego jest wyłączony.** Każdy wiersz ma ikonę zakresu: "This browser only" albo "The whole table". Pierwsze zdanie podpowiedzi stoi pod polem, reszta jest w dymku. Ustawienie drugiego motywu zostaje na miejscu, wyszarzone, z powodem w tytule, i nie znika. Okno ma stałą wysokość niezależnie od sekcji. _Dowód: scripts/settings-window.mjs:216-237 settingRowHtml (scope, firstSentence/restOf, THEME_WORDS), :350-366 holdSectionHeight; lang/en.json DRPG.SettingsWindow.scopeClient/scopeWorld_
- **Migracja danych bez udziału GM-a, z bezpiecznikami.** Migracja uruchamia się sama u głównego GM-a, gdy zmieni się wersja. Jest idempotentna. Przy porażce zostawia trwały komunikat i powtarza się przy następnym wczytaniu. Build testowy w świecie bez "qa" w nazwie nie migruje niczego. Ręczne ponowienie jest przyciskiem w Repairs, nie tylko w konsoli. _Dowód: scripts/migrate.mjs:1881-1883 (permanent: true), :2010-2026 (testBuild/noVersion); repair-window.mjs:129-131 wiersz migrate; handbook GM 20.5 (l.2018-2022)_
- **Okno ustawień postaci Daggerheart przycięte do tego, czego moduł używa.** Scars, Proficiency i Max Evasion Increase są ukryte, ale nie usunięte, więc zapis formularza nie zmienia ich wartości. GM nie musi pamiętać, które pola gra ignoruje. _Dowód: scripts/dh-settings.mjs:14-31_

## Znaleziska wg wagi

### Major (5)

#### QL-01 - Give the starting resources zapamiętuje arkusz startowy sezonu z chwili naciśnięcia, więc późniejszy reset sezonu może wyzerować statystyki

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | S | high | nie |

- **Gdzie:** character.mjs:119, 139-162 (stampStartingSheet), 226-236 (restoreStartingSheet); season-setup.mjs:434-463 (kolejność wierszy)
- **Dowód:** Fakt z kodu. initCharacter na końcu zawsze wywołuje stampStartingSheet (character.mjs:119). Ta funkcja zapisuje bieżące statystyki i doświadczenia jako sheetAtStart (character.mjs:152-161). Reset sezonu zapisuje te wartości z powrotem w system.traits (character.mjs:232-236). Stempla nie odświeża nic poza initCharacter (grep sheetAtStart). Po pierwszym przebiegu needsStartingResources jest fałszywe, więc ani wiersz, ani różdżka na arkuszu nie uruchamiają initCharacter drugi raz (season-setup.mjs:240-241). Na liście wiersz 'Starting Health, Sanity and Hope' stoi przed Ultimate i Experiences, a wiersza o statystykach nie ma wcale. Podpowiedź wiersza, 'Without them a character is Wounded and in Breakdown at once' (lang/en.json DRPG.Season.hint.resources), zachęca, żeby nacisnąć go od razu. Handbook GM-a w sekcji 16.2 nie mówi, że Advancement przywraca statystyki z tej chwili. Weryfikacja (potwierdzone): Sprawdzone. initCharacter zawsze stempluje (character.mjs:119). Stempel zapisuja tylko trzy miejsca: fixResources, ktore dziala tylko przy needsStartingResources, wand na arkuszu i reset (season-wipe.mjs:523, po restore). W pierwszym sezonie nic go nie odswieza, wiec statystyki wpisane po nacisnieciu wiersza wracaja przy Advancement do wartosci z tej chwili. Handbook 16.2 (linia 1734) i 22.2 (linia 2137) o tym milcza. To w gruncie rzeczy cicha utrata danych, nie tylko QoL, wiec waga major jest uzasadniona.
- **Przepływ:** Lista od góry do dołu: 1) utwórz 4 uczniów, 2) naciśnij Give the starting resources, 3) wpisz statystyki +2/+1/+1/0/0/-1 na arkuszach, 4) zagraj sezon, 5) Reset the season z zaznaczonym Advancement. Statystyki wracają do 0, czyli do stanu z kroku 2. To 5 kroków, bez ostrzeżenia.
- **Skutek:** Przy naturalnej kolejności, zgodnej z listą, reset sezonu po cichu kasuje rozkład statystyk wszystkich uczniów. GM musi wpisać ok. 24 liczby jeszcze raz i pamiętać, kto miał co. Zauważy to dopiero gracz przy pierwszym rzucie w nowym sezonie.
- **Propozycja:** Brać stempel wtedy, gdy sezon się zaczyna (seasonUnderway albo pierwsze Eclipse), albo odświeżać go, dopóki sezon się nie zaczął. Druga możliwość: wiersz 'statystyki rozdane', postawiony przed wierszem zasobów, który blokuje fix albo ostrzega. Okno resetu powinno pokazywać, do jakich wartości wrócą statystyki (np. 'Ania: wszystkie 0').

#### QL-02 - Zakonczenie procesu przez 'End the chapter' nie zbiera zywych do pokoju

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Class Trial, werdykt, koniec rozdziału | S | high | nie |

- **Gdzie:** scripts/chapter.mjs:833-838; scripts/trial-floor-ui.mjs:691-699; scripts/trial-scene.mjs:745-758
- **Dowód:** Krok 'trial' konca rozdzialu wola closeTrial() bez sceneId i room (chapter.mjs:838). Komentarz w trial-floor-ui.mjs:699 mowi wprost: 'The chapter end hands nothing and moves nobody'. W leaveTrialScene zbieranie uruchamia sie tylko przy pokoju wybranym w End the trial (trial-scene.mjs:758: `const gathered = chosen ? await returnTheLiving(...) : null`). Handbook GM 15 'Ending the trial': 'Every other road out of the trial moves nobody'. Tymczasem po werdykcie i podsumowaniu konsola proponuje jako nastepny krok wlasnie End the chapter (trial-floor.mjs:213, lang/en.json:1664), a krok 5 handbooka dodaje: 'The chapter-end screen can do the second for you'. Handbook gracza:890 obiecuje: 'the living who took part go to a room the GM picks'. Weryfikacja (potwierdzone): Sprawdzone: krok 'trial' wola closeTrial() bez argumentow, setTrialExit nie jest wtedy wolany, wiec leaveTrialScene ma exit=null, chosen=null i gathered=null. Komentarz 699 i handbook GM 1598 ('Every other road out of the trial moves nobody') mowia, ze to celowe. Mimo to luka QoL jest prawdziwa: TRIAL_NEXT_STEPS prowadzi po podsumowaniu do chapterEnd, a krok 5 handbooka (1511) mowi 'The chapter-end screen can do the second for you'. Handbook gracza 890 obiecuje pokoj od GM-a. W TRIAGE-3, F1-blind-* i F3-forge-* tego nie ma.
- **Przepływ:** Sala polaczona. Werdykt (2 klikniecia), Show summary i Send (2), End the chapter (1), okno z zaznaczonym 'Close the trial and return everyone to Daily Life', potwierdzenie (1). Stol wraca do szkoly, ale tokeny zywych stoja tam, gdzie zostawil je incydent. Zeby je zebrac, trzeba najpierw nacisnac End the trial z lewej strony (wybor pokoju, 2 klikniecia), a dopiero potem End the chapter.
- **Skutek:** Domyslna sciezka zostawia GM-owi reczne przesuwanie 4-6 tokenow po kazdym procesie. Etykieta pola mowi 'return everyone', wiec GM nie wie, ze wybral gorsza droge.
- **Propozycja:** Gdy sala jest polaczona i proces trwa, dodac w oknie konca rozdzialu wybor pokoju przy polu 'Close the trial' i przekazac go do closeTrial({ sceneId, room }). Ewentualnie po podsumowaniu wstawic End the trial jako krok przed End the chapter.

#### QL-03 - Każdy rzut akcji otwiera drugie okno, w którym gracz nie może nic zmienić, a akcje z dwoma rzutami otwierają dwa takie okna

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Akcje gracza, rzuty, ruch, karta | M | medium | tak |

- **Gdzie:** scripts/action-pipeline.mjs:267; scripts/roll-dialog.mjs:357-360, :887-905; scripts/action-doors.mjs:156,166-169; scripts/action-tail.mjs:140-144; :1049-1052
- **Dowód:** FAKT: rollTrait zawsze wymusza okno konfiguracji Daggerheart (`dialog: { configure: !suiteRolling() }`). Ustawienie lockRollDialog ma domyślnie true (settings.mjs:3264), a dla gracza lockControls blokuje kości, statystykę, przewagę, doświadczenia, bonus i tryb (roll-dialog.mjs:891-905). Handbook gracza, sekcja 1 'Rolling': 'The roll window is locked for players ... What you can touch is what the action lets you choose'. Okno akcji ma już przycisk 'Roll' (DRPG.Action.roll, np. action-search.mjs:675, Pick the Lock action-doors.mjs:156). Pick the Lock i Tail rzucają dwa razy, więc otwierają dwa zablokowane okna (action-doors.mjs:166-169, action-tail.mjs:140-144). Zamknięcie drugiego okna po pierwszym rzucie zostawia akcję zapłaconą (spentAfterRoll, action-pipeline.mjs:1049-1052). Weryfikacja (skorygowane): Fakty się zgadzają: `configure: !suiteRolling()` jest jedynym wywołaniem configure w scripts/, lockRollDialog ma domyślnie true, lockControls blokuje kości, statystykę, przewagę, bonus i tryb. Pick the Lock/Tail to dwa okna rzutu, a zamknięcie drugiego daje spentAfterRoll. W TRIAGE-3, F1-* i DECISIONS nie ma tego zamkniętego. Poprawki: okno nie jest zawsze całe wyszarzone, bo przy uzbrojonym Callu experience i Resolve zostają odblokowane (lockExperiences :709-720, lockTrait). Okno pokazuje też narzuconą przewagę i bonus z miejsca/Calla, więc ma wartość informacyjną. Handbook gracza:88 opisuje je jako zamierzone, a kości rzuca GM (handbook:90), więc rekomendację configure:false trzeba sprawdzić na drodze rzutu przez GM-a. Waga major jest uzasadniona częstotliwością (każda akcja), pewność obniżona do medium przez ryzyko rekomendacji.
- **Przepływ:** Search na Eye: kafel, kategoria, 'Roll' (okno akcji), 'Roll' (okno rzutu, wszystko wyszarzone), X. Na jedno kliknięcie, które coś zmienia, przypada jedno kliknięcie w pustym oknie. Pick the Lock: 3 przyciski 'Roll' w trzech oknach.
- **Skutek:** Przy 2 akcjach na porę dnia i 4 graczach to kilkadziesiąt zbędnych okien na sesję. Przycisk 'Roll' w oknie akcji nie rzuca, więc nowy gracz klika dwa razy i nie wie, który przycisk rzuca. Pomyłkowe zamknięcie drugiego okna w akcji z dwoma rzutami kosztuje akcję. OPINIA: to największe powtarzalne tarcie w tym obszarze.
- **Propozycja:** Gdy blokada jest włączona, nie ma uzbrojonego Calla ani Resolve i nie ma żadnego wyboru, rzucać bez okna (configure: false). Okno zostawić, gdy coś je uzasadnia: Call, Resolve, Talent, Loaded Die. Ewentualnie dać ustawienie gracza 'rzucaj od razu'. Przycisk w oknie akcji nazwać zgodnie z tym, co robi ('Dalej', gdy po nim otwiera się okno rzutu).

#### QL-04 - Język modułu: osobno w każdej przeglądarce, domyślnie angielski, bez domyślnego języka świata i bez pytania

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Ustawienia, naprawy, konsola | S | high | nie |

- **Gdzie:** scripts/settings.mjs:1797-1813; scripts/settings-window.mjs:98; docs/handbooks/player-handbook.en.md:1089; gm-handbook.en.md:1814
- **Dowód:** Language ma scope "client", default "en" i requiresReload. Komentarz mówi wprost "deliberately NOT Foundry's core language". Moduł nie pyta o język przy pierwszym starcie (sprawdzone grepem: brak wiersza w Season checklist, startHereText milczy o języku). Okno, w którym się go zmienia, jest dla polskiego gracza po angielsku. Weryfikacja (potwierdzone): Potwierdzone: scope client, default "en", requiresReload, komentarz "deliberately NOT Foundry's core language". Brak pytania o język przy starcie (grep). Okno klienta ma 4 sekcje i Look jest pierwsza, więc kliknięć jest mniej więcej tyle, ile podano. Ciekawy kontrast: okno Requirements bierze już język Foundry jako fallback (gm-handbook.en.md:2092), więc wariant minimalny ma precedens w kodzie. Nie jest zamknięte w TRIAGE-3/F1/F3.
- **Przepływ:** Polski stół, 6 kont: każdy klika zębatkę, wybiera Language, Polski, Save changes i potwierdza reload, czyli 5 kliknięć i przeładowanie na osobę, razem 30 kliknięć i 6 przeładowań. Nowa przeglądarka albo wyczyszczony localStorage znaczy powtórkę.
- **Skutek:** Pierwsza sesja każdego polskiego stołu zaczyna się od instruowania 4 graczy przez głos, gdzie w angielskim oknie jest przełącznik. Gracz, który go nie znajdzie, gra cały wieczór po angielsku.
- **Propozycja:** Bez łamania decyzji "nie język rdzenia": dodać w Ustawieniach gry "Domyślny język stołu" (world), czytany, dopóki przeglądarka nie wybrała własnego. Albo przy pierwszym starcie przeglądarki zadać jedno pytanie EN/PL z dwoma przyciskami. Wariant minimalny: domyślnie język rdzenia Foundry, jeśli jest w LANGUAGES.

#### QL-05 - Język dokumentów zapisuje się po cichu jako angielski przy pierwszym starcie GM-a i handbook o nim milczy

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Ustawienia, naprawy, konsola | S | high | nie |

- **Gdzie:** scripts/i18n.mjs:135-149 seedDocumentLanguage; scripts/settings.mjs:1815-1834; scripts/settings-window.mjs:113; lang/en.json:476 ("gm": "Map")
- **Dowód:** Przy ready główny GM zapisuje do pustego documentLanguage swój pageLanguage(). Ten zaś przy domyślnym Language daje "en" (settings.mjs:4416-4423). Rejestracja nie ma onChange. Wiersz stoi w sekcji Ustawień gry nazwanej "Map", obok mgły i sekwencji. W docs/handbooks/gm-handbook.en.md nie ma ani jednego wystąpienia "Document language" ani "documentLanguage". Weryfikacja (potwierdzone): Potwierdzone: seedDocumentLanguage zapisuje pageLanguage() u głównego GM-a przy ready, a przy pierwszym starcie daje to zawsze "en", bo Language nie da się ustawić przed pierwszym ready. Wiersz stoi w sekcji "gm", która ma etykietę "Map". W gm-handbook.en.md nie ma ani "Document language", ani "documentLanguage". Podpowiedź (en.json:376) mówi "Set at the primary GM's first start", ale nie mówi, że wychodzi angielski.
- **Przepływ:** GM instaluje moduł i wczytuje świat (Language = English, domyślnie), co zapisuje documentLanguage = en. Potem przełącza się na Polski. Teksty przedmiotów, klucze sypialni, Truth Bullety z ciała i tokeny projektów powstają odtąd po angielsku. Naprawa wymaga 7 kroków: panel, Between sessions, Settings, sekcja Map, select, Polski, Save. Tylko że GM musi wiedzieć, że takie ustawienie istnieje.
- **Skutek:** Polski stół dostaje angielskie dokumenty świata, a po wykryciu zmiana działa tylko na nowe dokumenty. Wcześniej zapisane zostają po angielsku (z braku onChange, a nie z pomiaru na stole).
- **Propozycja:** Seedować dopiero przy pierwszym zapisie dokumentu albo z ustawienia "Domyślny język stołu" z poprzedniego znaleziska. Dodać wiersz w Season checklist ("Dokumenty świata piszą się po: X") i zdanie w handbooku GM 1.3/18. Przenieść wiersz z sekcji "Map" do sekcji o języku albo do "Rules at the table".

### Minor (46)

#### QL-06 - Lista kontrolna nie sprawdza rozkładu statystyk ani wartości Experiences, a gotowy walidator jest tylko w konsoli

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | S | high | nie |

- **Gdzie:** character.mjs:394-401; api.mjs:244, 342; season-setup.mjs:455-462; gm-handbook.en.md:195
- **Dowód:** validateTraitSpread porównuje statystyki z +2, +1, +1, 0, 0, -1, ale wywołuje go tylko api.mjs (grep: brak użycia w UI). Wiersz experiences sprawdza tylko liczbę doświadczeń (listExperiences(a).length >= STARTING.experiences), nie ich wartość +2, choć handbook pisze 'each worth +2' (gm-handbook.en.md sekcja 2, wiersz Everybody has their Experiences). Tabela 'Character creation numbers' w sekcji 2 podaje rozkład, a żaden wiersz listy go nie sprawdza.
- **Korekta weryfikatora** (waga major -> minor): Prawdziwe: validateTraitSpread wola tylko api.mjs, TRAIT_ARRAY nie jest uzyty w zadnym UI, a wiersz experiences liczy tylko sztuki. Najmocniejsza czesc to rozjazd z handbookiem: wiersz w tabeli mowi 'each worth +2', a kod tego nie sprawdza. Waga minor, bo GM widzi arkusz, a walidator tylko raportuje. Do rekomendacji trzeba dodac zastrzezenie: validateTraitSpread czyta przygotowane actor.system (efekty, awanse), wiec po awansie oznaczylby ucznia jako blednego. Wiersz musialby dzialac tylko przed startem sezonu albo czytac numberHeld i stempel.
- **Przepływ:** Utwórz ucznia i nie zmieniaj statystyk (wszystkie 0), dodaj 2 Experiences z wartością 0. Wszystkie wiersze o uczniu dostają tick, a linia Next przestaje pisać 'To set up'. To 3 kroki.
- **Skutek:** Uczeń z zerowymi statystykami albo z doświadczeniami za 0 przechodzi każdą kontrolę i wychodzi na pierwszą sesję. Pomyłkę widać dopiero przy rzucie, gdy trzeba ją poprawiać przy stole.
- **Propozycja:** Dodać wiersz 'Statystyki rozdane' (validateTraitSpread, z nazwiskami i rozkładem, który jest teraz), jako wymagany albo jako '!'. W wierszu Experiences sprawdzać też wartość +2. Dla Open: arkusz pierwszego ucznia z błędnym rozkładem.

#### QL-07 - Poprawienie literówki w motywie pyta 'Replace it?' i zeruje stan oraz zgłoszenie

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | S | high | nie |

- **Gdzie:** motives-ui.mjs:296-305; motives.mjs:258-264; lang/en.json DRPG.Motives.replaceQuestion
- **Dowód:** Każda zmiana tekstu albo osoby w Relationship istniejącego motywu przechodzi przez drpgConfirm 'This student already has this motive this chapter. Replace it?'. setMotiveOnPrimary zapisuje wtedy nowy obiekt ze status 'open' i pustym report (motives.mjs:263-264). Zmiany samej treści bez zmiany stanu nie da się zrobić. Pytanie nie mówi, że zgłoszony albo zaliczony stan zostanie skasowany.
- **Przepływ:** Motyw ze stanem 'reported, not passed yet'. GM w Edit motives poprawia jedno słowo, Save, Replace. Stan wraca do 'open', a tekst zgłoszenia gracza znika. To 4 kroki.
- **Skutek:** Rzadkie, ale przy pomyłce gracz musi zgłaszać ponownie, a GM traci treść zgłoszenia. Przy zaliczonym motywie stan 'passed' znika i lista Level Upów po rozprawie może to źle odczytać.
- **Propozycja:** Rozróżnić edycję treści (zachowuje stan i zgłoszenie) od nadania nowego celu. Pytanie powinno mówić, co przepadnie (np. 'zgłoszenie z 21:40', 'zaliczenie').

#### QL-08 - Wiersz o tokenach tylko pokazuje scenę, a postawienia obsady w sypialniach nie ma przy pierwszym sezonie

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | S | high | nie |

- **Gdzie:** season-setup.mjs:402-408 (tokens: open = tokenScene.view()); season-wipe.mjs:582-616 (placeCast przenosi tylko istniejące tokeny, używane tylko przy resecie)
- **Dowód:** Open w wierszu tokens tylko przełącza scenę, a podpowiedź mówi 'drag the character onto the school's scene'. placeCast umie przenieść tokeny obsady do ich sypialni (to='bedroom'), ale tylko przy resecie sezonu i tylko te, które już stoją na scenie (season-wipe.mjs:608-611).
- **Przepływ:** 4 uczniów bez tokenów: Open, przeciągnięcie 4 postaci z katalogu Actors, a potem przesunięcie każdego tokenu do jego sypialni. To ok. 9 kroków.
- **Skutek:** Niewielkie przy 4 uczniach, ale łatwo postawić token poza pokojem albo na złym piętrze, a rozstawienie na pierwszą sesję trzeba robić ręcznie.
- **Propozycja:** Dać przycisk 'Postaw brakujące tokeny w sypialniach albo w pokoju startowym', który tworzy tokeny z prototypu i używa placeCast.

#### QL-09 - Gracz nie wypełni sam statystyk ani Experiences, bo audyt arkusza je cofa, a żaden handbook nie mówi tego wprost

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | M | medium | tak |

- **Gdzie:** sheet-audit.mjs:566-567, 610-614, 1428-1431, 1464-1465; player-handbook.en.md:42, 58
- **Dowód:** Fakt z kodu. Zapis gracza w system.traits trafia do 'back', czyli jest cofany, gdy włączone jest lockPlayerResources (domyślnie włączone; sheet-audit.mjs:1464, 685-687). Nowe doświadczenie albo jego wartość też trafia do 'back', i to niezależnie od tego ustawienia (warunek '!lock' na linii 1464 obejmuje tylko traits i maksima). Handbook gracza mówi o rozkładzie 'placed where you like' (player-handbook.en.md:43), a w linii 58 'a statistic ... is put back at once'. Sekcja 2 handbooka GM-a nie mówi, kto wpisuje statystyki i doświadczenia, a podpowiedź mówi tylko 'Two at +2, set when the character is made' (DRPG.Season.hint.experiences).
- **Korekta weryfikatora** (waga major -> minor): Kod sie zgadza. traits trafia do 'back' przy wlaczonym locku. Nowe doswiadczenie albo jego wartosc trafia do 'back' zawsze, bo warunek !lock obejmuje tylko traits i LOCK_NAMED_MAX. Handbook gracza w linii 58 mowi jednak wprost, ze statystyka wraca od razu, wiec dla statystyk to nie jest brak dokumentacji. Brakuje tylko o Experiences, a linia 42 'placed where you like' wprowadza w blad. Waga minor, bo gracz dostaje komunikat i pyta GM-a. Glownie luka w dokumentacji.
- **Przepływ:** Gracz otwiera swój arkusz przed pierwszą sesją i ustawia Hand na +2. Wartość wraca, a gracz dostaje komunikat. Dodaje Experience, które też znika. To 2 kroki, po których gracz pyta GM-a.
- **Skutek:** Całe tworzenie postaci spada na GM-a: ok. 44 pola przy 4 uczniach, wpisywane podczas rozmowy przy stole albo z notatek. Pierwsza sesja zaczyna się od komunikatów 'put back', które dla gracza wyglądają na błąd.
- **Propozycja:** Zrobić okno 'tworzenie postaci' dla właściciela, aktywne do startu sezonu, i przyjmować w nim rozkład i 2 Experiences, jeśli spełniają zasady (walidator już jest). Albo co najmniej napisać w sekcji 2 handbooka GM-a i w handbooku gracza, że statystyki i doświadczenia wpisuje GM, a gracz mu je podaje.

#### QL-10 - Każdy przycisk wiersza zamyka listę i otwiera ją od nowa, a Open prowadzi tylko do pierwszego brakującego

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | M | medium | nie |

- **Gdzie:** season-setup.mjs:1319-1344 (handOff i reopen), 1180-1210 (followChecklist), 400, 454, 462 (Open tylko na [0] albo pierwszym id), 1643-1650 (fillMoreChecks przy każdym otwarciu)
- **Dowód:** Fakt z kodu. Po każdym fix albo Open lista zamyka się i otwiera ponownie (handOff ... reopen), choć followChecklist i tak przerysowuje wiersze przy zmianie aktorów, ustawień i scen. Komentarz z SEASON-02 uzasadnia rundę tym, że wiersz zmienia inne wiersze, a to pokrywa już followChecklist. Open w wierszach players, ultimate i experiences otwiera tylko pierwsze konto albo pierwszy arkusz. Każde ponowne otwarcie uruchamia od nowa preSessionReport z próbą obrazków pokoi (do 8 s na obrazek, po 3 naraz; config.mjs:639). Czterech wierszy automatycznych (resources, cursor, rulers, pings, plus opcjonalny secretDoors) nie da się uruchomić jednym przyciskiem.
- **Przepływ:** 4 uczniów bez Ultimate i Experiences: 4 x Open w Ultimate i 4 x Open w Experiences, czyli 8 rund. Do tego 3 rundy dla uprawnień (cursor, rulers, pings). Każda runda to zamknięcie i otwarcie okna oraz ponowne sprawdzanie obrazków pod spodem.
- **Skutek:** Kilkanaście mignięć okna i czekanie na 'further checks' przy każdej rundzie. GM gubi miejsce w liście, choć draft z przewinięciem jest zachowywany.
- **Propozycja:** Dla wierszy fix wykonywać akcję w miejscu, bez zamykania okna, bo followChecklist i tak odświeży wiersze. Przy wierszach na wielu uczniów pokazać listę nazw jako linki do arkuszy. Dodać 'Zrób wszystkie automatyczne' dla resources, cursor, rulers i pings. Wynik sprawdzania obrazków trzymać w pamięci przez kilka minut.

#### QL-11 - Lista nie sprawdza, czy każda Monokuma wskazuje pulę swojego GM-a, choć funkcja do tego już jest

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | S | medium | tak |

- **Gdzie:** season-setup.mjs:418-433 (wiersz monokumas); monokuma.mjs:394-398 (monokumasWithoutPool), 360-385 (poolOwnerOf); api.mjs:199, 1319
- **Dowód:** Wiersz monokumas daje tick, gdy istnieje jakakolwiek pula i jakakolwiek postać Monokumy. monokumasWithoutPool zwraca Monokumy bez skonfigurowanej puli, ale korzysta z niego tylko API. Przy 2 pełnych GM-ach i braku konfiguracji poolOwnerOf zgaduje z jawnego wpisu OWNER na aktorze, a gdy go nie ma, zwraca null i użyta zostaje pula GM-a, który akurat działa. Handbook w sekcji 8 każe 'Point each at one GM's pool (Despair Flow's Monokumas tab)', a za tym samym przypisaniem idzie głos w pokojach.
- **Przepływ:** GM1 tworzy obie Monokumy i nie ustawia zakładki Monokumas w Despair Flow. Lista daje tick w 'At least one Monokuma'. Despair Call z Monokumy GM2 może pójść z puli GM1, zależnie od własności aktora (to trzeba sprawdzić przy stole). To 3 kroki.
- **Skutek:** Przy stole z 2 GM-ami pule mogą się przemieszać, a głos GM-a może iść za nie tą Monokumą. Zauważa się to w trakcie sesji, nie w przygotowaniu.
- **Propozycja:** Dodać do wiersza monokumas brak monokumasWithoutPool (z nazwami) i sprawdzenie, że każda pula ma swoją Monokumę. Open powinno otwierać Despair Flow na zakładce Monokumas.

#### QL-12 - Motives co rozdział: nic nie przypomina o nowych, poprzednie znikają po cichu, a przegląd nie pokazuje ich treści

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | M | medium | nie |

- **Gdzie:** motives.mjs:107-111, 255-266; motives-ui.mjs:269-310, 313-330, 378-385, 222-228; docs/dev/v2/SPEC-MOTIVES.md:13-14, 55
- **Dowód:** Fakt z kodu. Motyw z poprzedniego rozdziału po zmianie rozdziału odczytuje się jako null (motives.mjs:104-110), a ani koniec rozdziału, ani linia Next, ani lista o tym nie mówią (grep 'motive' w chapter.mjs i gm-panel.mjs nextStep nic nie zwraca). Przegląd Motives i kolumna w Students pokazują tylko stan (np. 'open', 'reported, not passed yet'), bez treści motywu i bez treści zgłoszenia. Spec wymagał 'cele każdego ucznia, ich stan i przycisk zaliczenia'. Wpisywanie odbywa się osobnym oknem dla każdego ucznia, bez przejścia do następnego.
- **Korekta weryfikatora** (waga major -> minor): Czesciowo prawdziwe. Przeglad i komorka w Students pokazuja tylko stan, a edycja idzie osobnym oknem dla kazdego ucznia. Ale motywy 'co rozdzial' to decyzja wlasciciela (SPEC #4), cala mechanika jest opcjonalna, tresc z raportem GM widzi na arkuszu w zakladce Personal (motives-ui.mjs:93), a zgloszenie przychodzi jako szept z Pass i Reject (motives-ui.mjs:222-228). Teza 'zeby przeczytac, trzeba Edit motives' jest falszywa. Brak przypomnienia przy zmianie rozdzialu jest prawdziwy. Waga minor.
- **Przepływ:** End the chapter i Move to chapter 2. Panel i lista milczą. Zakładka Personal każdego gracza jest pusta. Żeby ustawić nowe: Motives, Edit motives, 2 pola, wybór, Save, i tak 4 razy, czyli ok. 20 kroków i 4 okna. Żeby przeczytać, co uczeń miał zrobić: Edit motives, czyli formularz edycji.
- **Skutek:** Domyślnie włączona mechanika (3 Hope i Level Up) łatwo wypada na cały rozdział, gdy GM zapomni. Przy rozstrzyganiu zgłoszenia GM nie widzi treści celu obok, a drugi GM nie ma gdzie szybko sprawdzić, co zostało nadane.
- **Propozycja:** Linia Next albo karta po Move to chapter: 'Uczniowie bez motywów w tym rozdziale: ...'. W przeglądzie pokazać tekst obu motywów i tekst zgłoszenia, a edycję zrobić jako jedną tabelę dla wszystkich uczniów z jednym Save. Opcjonalnie dać 'przenieś niezaliczone z poprzedniego rozdziału'.

#### QL-13 - Sygnał 'czeka na twoją decyzję' jest domyślnie cichy, a jego karta jest chowana pierwsza

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Dzień, zegar, prośby graczy, dwóch GM-ów | S | high | tak |

- **Gdzie:** scripts/config.mjs:5451-5455 (gmAsk bez pliku), gm-handbook.en.md:1756 ('The module ships no audio'), messenger-app.mjs:726-735 (powiadomienie nie jest sticky), popup.mjs:434-457 (trimStack chowa najpierw karty nieprzyklejone), popup.mjs:80 (MAX_VISIBLE 4, róg mieści około 2 krótkich kart)
- **Dowód:** Dźwięk gmAsk ('A player calls for a GM') nie ma przypisanego pliku, a Season checklist od E101 nie ma wiersza o dźwiękach (season-setup.mjs:545-546). Powiadomienie o prośbie nie jest sticky, więc gdy róg się zapełni, trimStack chowa je jako pierwsze pod '+N', przed przyklejonymi podsumowaniami. Prośba Dynamic czeka 180 s (config.mjs:433), potem kończy się 'Nobody answered in time'.
- **Przepływ:** Świat bez przypisanego dźwięku gmAsk. Przy starcie Eclipse w rogu GM-a stoją karty Eclipse i inne. Gracz prosi o Dynamic, powiadomienie ląduje w rogu, dwie następne karty chowają je pod '+N'. GM widzi tylko licznik na ikonie komunikatora.
- **Skutek:** Prośba może przeleżeć 3 minuty bez reakcji, a gracz musi prosić drugi raz. Jak często to się zdarza przy prawdziwym ruchu, nie da się zmierzyć bez stołu.
- **Propozycja:** Powiadomienie o prośbie przyklejone, albo chowane jako ostatnie. Wiersz w Season checklist, gdy gmAsk nie ma dźwięku (tylko informacyjny), albo dołączony domyślny krótki dźwięk.

#### QL-14 - Brak skrótów klawiszowych do czynności GM-a i do komunikatora

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Dzień, zegar, prośby graczy, dwóch GM-ów | S | high | nie |

- **Gdzie:** scripts/voice-tile.mjs:2099, safeword.mjs:462, notice-history.mjs:1304 (jedyne 3 rejestracje keybindings, wszystkie bez domyślnego klawisza); scripts/notice-history.mjs:1304; scripts/safeword.mjs:462; scripts/voice-tile.mjs:2099
- **Dowód:** grep registerKeybinding/keybindings.register: w całym scripts/ są tylko toggleMute, safeword i noticeHistory. Nie ma skrótu do panelu GM, komunikatora czy Osi czasu, linii Next ani do startu i końca Eclipse. Handbook GM-a nie wymienia żadnego skrótu dla GM-a.
- **Przepływ:** Każde otwarcie panelu to klik w przycisk w prawym dolnym rogu. Każde otwarcie Osi czasu to klik w przycisk komunikatora. W sesji kilkadziesiąt razy.
- **Skutek:** Drobne, ale ciągle powtarzane tarcie. Brak skrótów nie pozwala też szybko wrócić do Osi czasu, gdy coś zasłoni róg.
- **Propozycja:** Zarejestrować bez domyślnego klawisza (tak jak teraz): otwórz panel GM, otwórz Oś czasu, wykonaj krok z linii Next (z tym samym pytaniem), otwórz najstarszą czekającą kartę. Dla graczy: Dodać keybinding "openMessenger" (bez domyślnego klawisza, jak noticeHistory) i opisać go w sekcji 16.

#### QL-15 - Runda 'The players first' dwa razy na każdą porę dnia, bez wyłącznika

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Dzień, zegar, prośby graczy, dwóch GM-ów | M | medium | tak |

- **Gdzie:** scripts/boundary.mjs:97-127 (toggleEclipse), 517-560 (askReadiness), 566-620 (roundWindow), 326-340 (roundReading)
- **Dowód:** Przy starcie Eclipse GM odpowiada najpierw na pytanie askEclipse (Start it), a potem otwiera się runda graczy. Przy końcu Eclipse jest druga runda. Warunek ready to notDone === 0, więc nawet gdy każdy uczeń już się przestawił, każdy połączony gracz musi kliknąć Done. Nie ma ustawienia świata, które wyłącza rundę albo pomija rundę końca, gdy wszyscy się przestawili (w settings.mjs jest tylko record readyRound). gm-handbook.en.md 12.4: 'Before the clock moves on your press (the chevron, Start the Eclipse after the question, End the Eclipse, or Skip the Eclipse), every player ... gets a window'. Player handbook, linia 132.
- **Korekta weryfikatora** (waga major -> minor): Mechanika się zgadza: askEclipse, potem askReadiness('eclipseStart'); przy końcu askReadiness('eclipseEnd'); roundReading.ready = notDone===0 && unplaced puste, a notDone liczy graczy bez Done niezależnie od tego, czy ich uczeń się przestawił (moved>0 usuwa tylko z unplaced). Ustawienia wyłączającego rundę brak (settings.mjs:3114 to tylko rekord). Ale to świadomy projekt (E37-12, E37-14, Q-E37-2), a GM nie jest zablokowany: przycisk go + confirmGo ('Go on anyway') przechodzi w 2 kliknięciach. Nie ma tego w TRIAGE-3 (DAY-06 dotyczy tylko komunikatu odmowy). Major przesadzone - to tarcie dla graczy, nie blokada; minor. Rekomendacja (a) - liczyć przestawionego ucznia jako Done przy eclipseEnd - najtańsza i najsensowniejsza.
- **Przepływ:** Daily Life, 4 graczy. Start the Eclipse (1), Start it (2), runda: 4x Done albo Start it (3) + Go on (4). Ruch tokenów. End the Eclipse (5), runda: 4x Done albo End and move the clock (6) + Go on (7). Na porę dnia: GM 3-7 kliknięć, każdy gracz 2 kliknięcia Done. Na dzień (5 pór): 10 kliknięć Done na gracza, 40 na stół.
- **Skutek:** Stały koszt w każdej sesji, i to w chwili, gdy stół chce iść dalej. Druga runda dubluje informację, którą placementStatus już ma (kto się przestawił). Czekanie na ostatniego gracza w dwóch rundach na porę dnia wydłuża sesję. Czas jednej rundy nie był mierzony (LIVE-E37-02).
- **Propozycja:** (a) Przy końcu Eclipse liczyć ucznia, który się przestawił, jako Done i otwierać rundę tylko dla tych bez przejścia. (b) Pozwolić graczowi oznaczyć 'skończyłem tę porę' na HUD z wyprzedzeniem, a rundę od razu z tym oznaczeniem otwierać. (c) Ustawienie świata 'pytaj graczy: zawsze / tylko na starcie / nigdy'. (d) Połączyć pytanie Start it z oknem rundy w jedno okno.
- **Wcześniejszy raport:** F1-daily A1/A5/A12 opisują rundę jako działającą, a DAY-11 (nit, zostaje) dotyczy braku limitu czasu. Kosztu kliknięć nikt nie zgłosił.

#### QL-16 - Każda prośba dzwoni i wyskakuje u obu GM-ów, bez podziału pracy

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Dzień, zegar, prośby graczy, dwóch GM-ów | M | medium | tak |

- **Gdzie:** scripts/messenger.mjs:460-462, messenger-app.mjs:721-735, messenger-gm.mjs:95-96
- **Dowód:** Moduł zna przypisanie uczeń -> Monokuma/GM (assignments.mjs, karta Students w oknie Despair Flow), ale ani dźwięk, ani powiadomienie, ani filtr Osi czasu go nie używają (grep: assignments()/monokumaFor/studentsOf nie występują w messenger*.mjs ani popup.mjs). Filtr nie ma pozycji 'moi uczniowie' ani 'nikt jeszcze nie rozstrzyga'. Że karta jest zajęta, widać dopiero, gdy jeden GM naciśnie przycisk (claim).
- **Korekta weryfikatora** (waga minor -> minor): Prawda: dźwięk i powiadomienie gmAsk idą do każdego GM-a bez czytania assignments (assignments importują tylko api, despair-award, diagnostics, gm-team-dialog, season-setup, monokuma, mastermind, voice itd. - żaden messenger*/popup). Filtr Osi czasu: all/actions/player, bez 'moi uczniowie'. Część 'zajętość widać dopiero po claimie' pokrywa się z F1-blind-gm EXP-GM-05 (już zgłoszone) i częściowo złagodzona przez card-takeover (Take over, kto i od kiedy). Nowe jest tylko routowanie wg przypisania - to raczej feature niż QoL-fix; minor, medium.
- **Przepływ:** 2 GM-ów, 4 graczy, równoległe prośby. Każda prośba daje dwa powiadomienia, po jednym u każdego GM-a. Obaj otwierają komunikator (1 klik + okno), dopiero potem drugi widzi 'ruling since'. Przy 4 prośbach w minucie obaj dostają po 4 przerwania.
- **Skutek:** Zdublowana uwaga i wyścig o kartę. GM-owie muszą się umówić głosem, kto bierze którą prośbę, chociaż moduł zna przypisanie.
- **Propozycja:** Opcja 'powiadamiaj tylko GM-a przypisanego do ucznia, drugiego po N sekundach bez claimu'. Filtr Osi czasu 'moi uczniowie / wolne karty'. Znacznik 'X otworzył' na powiadomieniu już przy otwarciu wątku.
- **Wcześniejszy raport:** Pokrewne E-GM-93 (F1-blind-gm, częściowo). Brak routingu po przypisaniu nie był zgłaszany.

#### QL-17 - Start Eclipse i Następna pora dnia nie mówią o kartach, które czekają na decyzję

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Dzień, zegar, prośby graczy, dwóch GM-ów | S | medium | nie |

- **Gdzie:** scripts/boundary.mjs:97-110 i 142-164 (żadnego odczytu waitingCards), eclipse.mjs:152-180 (startRefusalOf sprawdza tylko ciało i incydent), gm-panel.mjs:948-1155 (nextStep bez czekających kart); dla porównania trial-floor-ui.mjs:235 (start rozprawy je wylicza)
- **Dowód:** waitingCards() czytają tylko gm-students.mjs:732 i trial-floor-ui.mjs:235. Pytanie o Eclipse, okno rundy i linia Next mówią o akcjach, rundzie i ciele, ale nie o otwartych prośbach Dynamic, Callach ani statystykach. Linia Next w Daily Life brzmi 'n students still have actions to spend' albo 'Start the Eclipse'.
- **Przepływ:** Gracz prosi o Dynamic (karta otwarta 3 min). GM, patrząc na linię Next, klika Start the Eclipse (1) i Start it (2). Nic nie przypomina o otwartej karcie. Żeby to sprawdzić, trzeba osobno otworzyć Oś czasu (1 klik + okno).
- **Skutek:** Ruch zegara nad nierozstrzygniętą prośbą. Co dokładnie dzieje się z taką prośbą po starcie Eclipse, nie sprawdziłem (w Eclipse akcje są odrzucane). W najlepszym razie to dodatkowe okno do sprawdzenia przy każdej granicy.
- **Propozycja:** W pytaniu Start it i w oknie rundy dodać wiersz 'Czeka na decyzję: n kart' z listą, tak jak przy starcie rozprawy. W linii Next drugi, cichszy wiersz z przyciskiem Otwórz Oś czasu, gdy n > 0.
- **Wcześniejszy raport:** EXP-GM-03 (lista czekających kart) zrobione tylko dla startu rozprawy (trial-floor-ui.mjs:235).

#### QL-18 - Pomyłki w decyzji na karcie nie da się poprawić, a okno trudności domyślnie daje Trivial

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Dzień, zegar, prośby graczy, dwóch GM-ów | M | medium | nie |

- **Gdzie:** scripts/action-dynamic.mjs:342-343 i 362-368 (opcje od DYNAMIC_THRESHOLDS[0], przycisk Set jako primary), config.mjs:2271-2276 (indeks 0 = 'Trivial'), call-gm.mjs:253-256 (Approve i Refuse obok siebie, bez potwierdzenia)
- **Dowód:** gm-handbook.en.md 6.3: 'Once a button is pressed the card is rewritten into a receipt in the thread, so nobody rules twice' oraz 'A ruling the player has used is not taken back'. W oknie trudności pierwsza opcja, Trivial (8-12), jest zaznaczona, a Set jest przyciskiem głównym (Enter). Approve i Refuse Calla stoją obok siebie na karcie i działają od razu.
- **Przepływ:** Karta Dynamic, Set difficulty (1), Enter: poszła trudność Trivial. Albo Approve zamiast Refuse na Callu (1 klik). Nie ma drogi poprawki poza słowną umową z graczem albo ręcznymi zmianami w arkuszu.
- **Skutek:** Rzadkie, ale nieodwracalne. Przy trudności Trivial domyślnej pośpiech działa na korzyść gracza.
- **Propozycja:** Brak domyślnie wybranej trudności (Set nieaktywny, dopóki GM nie wybierze), albo domyślnie trudność proponowana. Krótkie 'Cofnij' na pokwitowaniu, dopóki gracz nie rzucił albo nie uzbroił Calla.

#### QL-19 - Body found z okna po incydencie otwiera pusty formularz, choć pokój i ofiara są znane

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Eclipse, morderstwo, Investigation | S | high | nie |

- **Gdzie:** scripts/body.mjs:1293, 1338-1347, 1380-1398; scripts/murder-rules.mjs:3901-3912, 4093-4095
- **Dowód:** Okno po incydencie pisze 'The body is in {room}.' (lang/en.json:2988) i ma przycisk Body found, który woła openBodyDiscoveryDialog() bez argumentów. W tym momencie stan incydentu jest już wyczyszczony (komentarz murder-rules.mjs:3901), więc atIncident jest null. Pokój zostaje wtedy na '- choose -', ofiara na 'Name nobody' (lang/en.json:3519), a Announce jest wyłączony do wyboru pokoju.
- **Przepływ:** Body found (1), wybór pokoju z listy wszystkich pokoi wszystkich scen pogrupowanych po scenach (1-2), wybór ofiary (1), Announce (1): 4-5 kroków. Z przekazanym pokojem i ofiarą byłyby 2 (otwarcie i Announce).
- **Skutek:** Raz na morderstwo, ale jest to dokładnie moment, w którym GM chce ogłosić ciało szybko i przy stole. Ręczny wybór pokoju to ryzyko ogłoszenia w złym pokoju, a tego nie da się cofnąć (Announce jest destrukcyjny).
- **Propozycja:** Przekazać do openBodyDiscoveryDialog pokój, scenę i victimId z zapamiętanego stanu (afterIncident ma room i victim) i wstępnie je zaznaczyć.

#### QL-20 - Okno 'After the incident' podsuwa autopsję, zanim ciało zostanie znalezione, i dubluje automat

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Eclipse, morderstwo, Investigation | S | medium | nie |

- **Gdzie:** scripts/murder-rules.mjs:3997, 4064, 4097-4100; scripts/gm-items.mjs:1846-1925; scripts/gm-panel.mjs:1051
- **Dowód:** afterIncident zawsze dodaje linię 'The autopsy Truth Bullet has not been issued.' (lang/en.json:2994) i przycisk 'Issue Autopsy Truth Bullet'. Robi to przed odkryciem ciała, często przy śmierci, o której wiedzą tylko GM-owie. issueAutopsyDialog niczego nie sprawdza (tylko isGM i brak postaci). Tymczasem linia Dalej pokazuje autopsję dopiero w fazie Investigation (gm-panel.mjs:1051), a handbook 14.5 mówi, że zaplanowana autopsja 'goes to every living student by itself, with no click, when its body is found'.
- **Korekta weryfikatora** (waga major -> minor): Mechanizm sie zgadza: linia afterAutopsy idzie zawsze, przycisk autopsji jest zawsze, a issueAutopsyDialog nie sprawdza, czy cialo ogloszono, i oznacza zaplanowana autopsje jako wyslana. Waga jest jednak przesadzona. Handbook 14.5 (gm-handbook.en.md:1419) wprost opisuje reczne wydanie autopsji 'from ... the after-incident screen'. Komentarz w gm-items.mjs:1866 notuje decyzje wlasciciela z 13.11.2026: 'Nothing here refuses a GM another Autopsy'. Dlatego potwierdzenie przed odkryciem ciala to zmiana decyzji, nie QoL. Zostaje realna niespojnosc z linia Dalej i tekst 'has not been issued' przy autopsji zaplanowanej, ktora wyjdzie sama. Na to wystarczy zmiana tekstu.
- **Przepływ:** Zamknij incydent z ciałem, nie ogłaszając go (2 kliknięcia: End the murder + potwierdzenie). Okno po incydencie wymienia autopsję jako zaległą. Kliknięcie 'Issue Autopsy' + 'Issue' (2) daje każdemu zaznaczonemu żyjącemu uczniowi Truth Bullet o śmierci, której nikt jeszcze nie znalazł. Zaplanowana autopsja zostaje oznaczona jako wysłana, więc przy odkryciu nic już nie wychodzi.
- **Skutek:** Lista 'co teraz' zachęca do kroku w złej kolejności. Pomyłka jest nieodwracalna (gracze dostają przedmiot) i psuje ujawnienie ciała. Przy zaplanowanej autopsji ten krok i tak jest zbędny. Dotyczy każdego morderstwa w rozdziale.
- **Propozycja:** W oknie po incydencie pokazywać autopsję dopiero po ogłoszeniu ciała, tak jak linia Dalej. Gdy rozdział ma zaplanowaną autopsję, linia powinna mówić 'goes out by itself when the body is found'. issueAutopsyDialog przed odkryciem ciała powinien pytać o potwierdzenie z wyjaśnieniem.

#### QL-21 - Okno po incydencie jest jednorazowe, a linia o Key Remnantach liczy źle i nie ma przycisku

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Eclipse, morderstwo, Investigation | S | medium | nie |

- **Gdzie:** scripts/murder-rules.mjs:3994-3995; scripts/gm-panel.mjs:1040; lang/en.json:5551-5553
- **Dowód:** Linia 'n Key Remnants still to place' bierze state.keyRemnants, czyli liczbę ze sprawy, a nie to, co faktycznie leży na mapie. Linia Dalej liczy to poprawnie przez keysToPlace (gm-panel.mjs:1040). Okno nie ma przycisku do rozmieszczenia, a każdy przycisk zamyka je na stałe (komentarz 'offered once', murder-rules.mjs:3910). Tekst linii Dalej kieruje do 'Place on the map on its node ... or the Key Remnants tab', a nie do 'Preview realization', które rozmieszcza wszystkie naraz.
- **Korekta weryfikatora** (waga minor -> minor): Prawda, ze okno bierze state.keyRemnants (liczba z pasma incydentu, murder-rules.mjs:807, zapisana przez recordCaseKeys na :3787), a nie keysToPlace. Rozjazd wystepuje jednak tylko wtedy, gdy Key Remnanty polozono przed morderstwem, a to rzadkie. Szacunek okolo 20 krokow jest przesadzony. Przy ogloszeniu ciala glowny GM raz na rozdzial dostaje pytanie o podglad realizacji (handbook 14.5:1407). Tooltip notNow (en.json:2202) mowi, ze Preview realization w oknie Investigation otwiera go zawsze. Akcja linii Dalej otwiera wlasnie to okno, ze stopka Preview realization (handbook:1359). Slusznie zauwazone, ze tekst nextKeysToPlace nie wymienia realizacji.
- **Przepływ:** GM rozmieścił 5 Key Remnantów przed morderstwem, a okno i tak pisze '5 Key Remnants still to place'. GM, który odrzucił pytanie o realizację, idzie za linią Dalej: dla 5 slotów to Place, pokój, widoczność, potwierdzenie, czyli ok. 20 kroków zamiast ok. 3 przez Preview realization.
- **Skutek:** Fałszywa zaległość na liście 'co teraz' i dłuższa droga rozmieszczania w chwili, gdy stół czeka na start śledztwa.
- **Propozycja:** Liczyć tę linię z keysToPlace i dodać przycisk 'Preview realization'. W nextKeysToPlace wymienić najpierw Preview realization.

#### QL-22 - Remnanty zostawione przez akcje trzeba opisywać w trakcie gry, a nie da się ich wyfiltrować do przygotowania

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Eclipse, morderstwo, Investigation | M | medium | tak |

- **Gdzie:** scripts/investigation.mjs:458-462, 765-791; scripts/observe.mjs:1693-1701, 1748-1762
- **Dowód:** Remnanty z Search, Dynamic, sabotażu, otwarcia i akcji kryzysowych mają pustą nazwę. Przy pierwszym znalezisku przez Observe GM dostaje okno opisu z 3 polami, a gracz czeka do 180 s (TIMING.rulingMs, config.mjs:433). Zakładka Remnants filtruje tylko po kolejności, 'Left by', pokoju i rozdziale, bez filtra 'bez słów' ani 'znaleziony / nie'. Okno opisu pokazuje znalazcę, pokój, widoczność, typ i notatkę akcji, ale nie mówi, kto zostawił ślad, choć data ma sourceName (używane w body.mjs:81).
- **Korekta weryfikatora** (waga major -> minor): Brak filtra 'bez slow' i 'nie znaleziony' potwierdzony: sa tylko kolejnosc, Left by, pokoj i rozdzial. Okno opisu (describeFormBody) rzeczywiscie nie pokazuje sourceName. Opis w chwili znaleziska to jednak swiadomy projekt (komentarz observe.mjs:1748). Zegar 180 s konczy sie domyslna nazwa, a wynik dociera tez do drugiego GM-a. Czekanie gracza bez informacji to juz INV-03 w TRIAGE-3:68. Liczba '10-20' to spekulacja. Major jest za wysoko.
- **Przepływ:** Jedno morderstwo zostawia ślady: otwarcie, każda trafiona akcja kryzysowa, 2 wzmocnione ślady ofiary, do tego Prep z Searchy w rozdziale. To łatwo 10-20 nieopisanych Remnantów. Każdy oznacza okno u GM-a w trakcie Investigation i czekanie gracza. Żeby opisać je wcześniej, GM przewija całą tabelę rozdziału i wypatruje pustych placeholderów.
- **Skutek:** Największe stałe tarcie Investigation: GM pisze teksty pod presją zegara, kilku graczy naraz może czekać na kolejne okna, a po 180 s trop wychodzi jako 'Remnant - {room}' i trzeba go poprawiać później.
- **Propozycja:** Dodać do zakładki Remnants filtr i licznik 'no words yet' (oraz 'not found yet'), najlepiej z linią w Dalej po zamknięciu incydentu: 'n Remnants of this incident have no words'. W oknie opisu pokazać 'Left by' i akcję, która zostawiła ślad.
- **Wcześniejszy raport:** F1-investigation INV-01..05 (okno opisu przy dwóch GM-ach, zamknięte w T3); tutaj chodzi o brak przygotowania z wyprzedzeniem

#### QL-23 - Udane Analyze tropu bez tekstu analizy daje graczowi tylko kategorię, a GM o tym nie wie

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Eclipse, morderstwo, Investigation | S | medium | nie |

- **Gdzie:** scripts/analyze.mjs:256-262, 302-312, 321-328; scripts/observe.mjs:1748-1765
- **Dowód:** identify publikuje analyzedText i wysyła kartę tylko właścicielowi. Przy pustym tekście karta ma samą kategorię. GM dostaje kartę wyłącznie przy krytyku (analyze.mjs:328). Okno opisu nazywa pole analizy opcjonalnym ('Left empty it costs nothing', observe.mjs:1750-1765).
- **Korekta weryfikatora** (waga minor -> minor): Mechanizm potwierdzony: przy pustym analyzedText karta ma tylko kategorie, a callGm idzie tylko przy krytyku. Jest to jednak decyzja z komentarza w observe.mjs:1757-1762 ('Left empty it costs nothing: Analyze still identifies the category'). Pole mozna uzupelnic pozniej na karcie Remnantu i w dashboardzie. Nie sprawdzilem, czy GM widzi karte samego rzutu Head, wiec 'GM nie widzi nic' moze byc przesadzone.
- **Przepływ:** GM opisał znalezisko bez analizy, bo był pod zegarem. Gracz płaci akcję i rzuca Head (3 kroki), trafia i dostaje 'X is a Prep Remnant' bez treści. GM nie widzi nic, co pozwoliłoby dopisać analizę teraz.
- **Skutek:** Gracz płaci akcją za najcenniejszą część (co mówi laboratorium) i jej nie dostaje. GM nie wie, że jest dług do spłacenia.
- **Propozycja:** Gdy Analyze trafi w trop z pustym analyzedText, wysłać GM-om kartę 'Reading wanted' z polem tekstu. Odpowiedź uzupełniałaby trop i kopię gracza tą samą drogą co setRemnantPublic z propagate.

#### QL-24 - Listy wyboru z identycznymi etykietami: sprzątanie w Stage 6 i bullet w Analyze

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Eclipse, morderstwo, Investigation | S | medium | tak |

- **Gdzie:** scripts/cleanup.mjs:320, 341-348; scripts/action-tamper.mjs:140-149; scripts/action-analyze.mjs:501-505; scripts/observe.mjs:1089-1090
- **Dowód:** W Stage 6 unfiltered=true, więc copies=null. Każdy wiersz ma etykietę '{visibility} {type}', np. 'Evident Incident', także gdy zabójca ma nazwane kopie. W Analyze lista bulletów pokazuje tylko b.name, a nieopisane znaleziska dostają nazwę 'Remnant - {room}' (lang/en.json:3861). Ten sam problem dla wyboru GM-a w Focus naprawiono w H84-07 (observe.mjs:640-654: nazwa pierwsza).
- **Przepływ:** Zabójca w pokoju z 4 śladami incydentu: Tamper, 'Cover' i lista z kilkoma 'Evident Incident' do wyboru na ślepo, choć żetony widzi na mapie. Gracz z dwoma 'Remnant - Library': Analyze i dwie identyczne opcje.
- **Skutek:** Zabójca nie wybierze świadomie, który ślad usuwa albo przerabia. Gracz nie wie, który bullet analizuje. Każda pomyłka kosztuje Sanity albo akcję.
- **Propozycja:** Do etykiety dołożyć rozróżnik: w Stage 6 nazwę kopii, akcję, która zostawiła ślad, albo numer zgodny z żetonem na mapie. W Analyze pokój, dzień i porę dnia. Najlepiej podświetlać żeton po wybraniu wiersza.

#### QL-25 - Koniec Eclipse wymaga Done także od gracza, który zużył wszystkie przejścia

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Eclipse, morderstwo, Investigation | S | medium | nie |

- **Gdzie:** scripts/boundary.mjs:326-339
- **Dowód:** roundReading liczy notDone dla każdego połączonego gracza bez 'done'. Zużyty limit przejść (placementStatus.left === 0) nie oznacza Done. Każdy Eclipse to 2 okna u gracza: askStart 'Are you done with this time of day?' i askEnd 'Is your token where you want it?'.
- **Korekta weryfikatora** (waga minor -> minor): Potwierdzone: notDone liczy kazdego polaczonego gracza bez 'done', a left === 0 nic nie zmienia. Kontrargument: w Eclipse gracz bez przejsc moze wciaz miec decyzje, np. deklaracje Direct Murder parkowana w trakcie Eclipse (action-murder.mjs, osad przy swietle). Automatyczne Done mogloby mu ja odebrac. Lepszy jest wariant z jednym przyciskiem Done albo z adnotacja 'no crossings left' w oknie GM-a. Handbook 12.4 opisuje, ze po 'One moment' okno wraca juz tylko z Done.
- **Przepływ:** Gracz przeszedł 2/2 pokoje i nie może się już ruszyć, a i tak dostaje okno Done i musi kliknąć (1). GM czeka albo klika 'Go on' + potwierdzenie (2). Przy kilku Eclipse na sesję to kilka zbędnych okien na gracza.
- **Skutek:** Drobne, ale powtarzalne tarcie co porę dnia, dla 4 graczy naraz. Runda czeka na najwolniejszego.
- **Propozycja:** Na końcu Eclipse traktować ucznia z left === 0 jak Done (jego gracz nie ma już decyzji), albo pokazać mu okno z jednym przyciskiem Done, które zamyka się samo po kilku sekundach.

#### QL-26 - Deklaracja Direct Murder: dwa okna z tym samym briefingiem, akcja pobrana między nimi, bez wycofania

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Eclipse, morderstwo, Investigation | M | medium | nie |

- **Gdzie:** scripts/action-murder.mjs:358-368, 401-417, 419-421
- **Dowód:** Pierwsze okno (drpgConfirm) pokazuje briefing i 'murderSpendsAnyway'. Po 'Declare' akcja jest pobierana (spendAction), a potem otwiera się drugie okno z tym samym briefingiem na notatkę i statystykę, z closeSends: true, więc zamknięcie i tak wysyła. Zaparkowanej deklaracji gracz nie może wycofać: w eclipse.mjs i action-murder.mjs nie ma takiej drogi, zostaje tylko odmowa GM-a.
- **Korekta weryfikatora** (waga minor -> minor): Dwa okna z tym samym briefingiem i akcja pobrana miedzy nimi - potwierdzone. Natomiast closeSends: true to swiadoma poprawka DAY-08 (TRIAGE-3:22, komentarz :416). Zwrot akcji przy odmowie zalatwia EXP-PL-07 (:419). Komentarz :389 mowi, ze akcja jest pobierana 'either way' zgodnie z zasada przewodnika. Dlatego 'Withdraw' z oddaniem akcji koliduje z regula. Polaczenie okien w jedno jest zasadnym QoL. Wycofanie wymaga decyzji wlasciciela.
- **Przepływ:** Kafel Direct Murder, okno 1 'Declare' (akcja pobrana), okno 2 z notatką i statystyką, 'Send': 3 kroki i 2 okna. Zmiana zdania po kroku 2 oznacza pisanie do GM-a w messengerze z prośbą o odmowę.
- **Skutek:** Powielony briefing wydłuża kluczową decyzję w ciemności. Pobranie akcji w połowie formularza mylí. Brak wycofania zrzuca na GM-a ręczną odmowę.
- **Propozycja:** Połączyć oba okna w jedno (briefing, notatka, statystyka, 'Declare') i pobierać akcję dopiero po wysłaniu. Dodać na karcie 'murderParked' przycisk 'Withdraw' działający do świateł (odmowa we własnym imieniu, z oddaniem akcji).
- **Wcześniejszy raport:** TRIAGE-3 DAY-08 (zamknięcie wysyła - teraz okno to mówi, zamknięte w T1)

#### QL-27 - Bez wyslanego podsumowania konsola nigdy nie pokaze 'End the chapter'

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Class Trial, werdykt, koniec rozdziału | S | high | nie |

- **Gdzie:** scripts/trial-floor.mjs:212-213; scripts/trial-floor-ui.mjs:1535; scripts/case-summary.mjs:107
- **Dowód:** Krok 'caseSummary' obowiazuje, dopoki `summaryShown === null` (trial-floor.mjs:212). Przycisk End the chapter rysuje sie tylko wtedy, gdy krokiem jest 'chapterEnd' (trial-floor-ui.mjs:1535). Close w podgladzie podsumowania, domyslny (case-summary.mjs:107), niczego nie zapisuje. Tymczasem handbook 15 'Show summary' ostrzega, ze po zlym werdykcie podsumowanie zaweza krag podejrzanych, i dodaje 'sending it stays your call'.
- **Przepływ:** Zly werdykt, potem Show summary (1) i Close (1), bo GM nie chce zdradzic dowodow. Konsola i linia Next nadal mowia 'Show the case summary', a End the chapter nie ma. Obejscie: Close (1), panel GM, Edit campaign (1-2), stopka okna, End the chapter (1), czyli 3-4 klikniecia i trzeba wiedziec, gdzie szukac.
- **Skutek:** Po kazdym zlym werdykcie, przy ktorym GM swiadomie nie wysyla podsumowania, glowna konsola utyka na kroku, ktorego GM nie chce wykonac.
- **Propozycja:** Dac w podgladzie podsumowania przycisk 'Skip the summary', ktory zapisuje pominiecie, albo rysowac End the chapter jako drugorzedny, gdy krokiem jest caseSummary.
- **Wcześniejszy raport:** F1-trial A26 (bez tego zachowania)

#### QL-28 - Glosowanie wymaga dwukrotnego otwierania okna The vote, a policzenie i ogloszenie to dwa osobne okna

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Class Trial, werdykt, koniec rozdziału | S | high | nie |

- **Gdzie:** scripts/trial-floor-ui.mjs:2099-2147, 1484-1487, 1990-1993; lang/en.json (DRPG.Floor.next.vote)
- **Dowód:** Send the ballots zamyka okno (`return openVote({ restart: running })`, 2138). Close and count jest tylko w oknie glosowania (2145), a konsola ma tylko przycisk 'The vote' (1484-1487) i status 'Every ballot is in.'. Krok mowi 'When they are back, Close and count in The vote.' Close and count otwiera osobny podglad z Announce (2166-2178).
- **Przepływ:** The vote (1), Send (1), okno znika. Gdy konsola pokaze 'Every ballot is in.': The vote (1), Close and count (1), podglad i Announce (1), The verdict (1). Razem 6 klikniec i 4 okna na samo glosowanie.
- **Skutek:** Male, ale wystepuje w kazdym procesie, i to w najbardziej napietym momencie.
- **Propozycja:** Po Send zostawic okno glosowania otwarte, bo ma zywy status. Gdy wszystkie karty wrocily, pokazac w konsoli Close and count jako przycisk drugorzedny, nadal niedomyslny.
- **Wcześniejszy raport:** TRIAGE-3 EXP-GM-04 (podglad dodany w 1.2.130)

#### QL-29 - Konsola zamyka sie i otwiera przy kazdym kroku, a widok schematu wraca do 0,0 i 100%

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Class Trial, werdykt, koniec rozdziału | S | medium | tak |

- **Gdzie:** scripts/trial-floor-ui.mjs:1919-1922 (run, potem manageClassTrial), 1761-1777 (reopening), 1446 (trialSignature); scripts/case-trial.mjs:100-105
- **Dowód:** Kazdy przycisk stopki zamyka konsole i otwiera ja po akcji ('await run(); return manageClassTrial();', trial-floor-ui.mjs:1916-1917). Kazda zmiana rodziny trybu (start/koniec debaty, runda, strefy, Closing) tez zamyka i otwiera okno (trialSignature, 1446; reopening, 1765-1777). Przy kazdym montazu schematu kamera to nowe `let camera = null` i `let folded = true` (case-trial.mjs:102-108). Kamera null znaczy {x:0,y:0,z:1} (case-view.mjs:743).
- **Korekta weryfikatora** (waga major -> minor): Mechanizm sie zgadza. Kazda akcja stopki konczy DialogV2.wait, wiec po run() konsola otwiera sie od nowa. Zmiana floorFamily tez otwiera okno ponownie. camera=null i folded=true sa lokalne dla montazu, a case-view.mjs:743 daje wtedy 0,0,1. Poprawka: 1893-1918 to w wiekszosci galaz chapterEnd, a wywolanie run jest w 1919-1922. Zmiany w miejscu (glos innego GM-a, werdykt, flaga) ida przez liveFooter i niczego nie resetuja. Wage obnizam do minor: to irytacja bez utraty danych, a 6-12 razy to szacunek.
- **Przepływ:** GM przybliza i przesuwa schemat do omawianej dedukcji. Open the debate (1) daje nowe okno i schemat znow w lewym gornym rogu w 100%, rozwiniete 'Not tied to the murder' znow zwiniete. To samo przy Close Debate, The vote, kazdej rundzie i kazdym trybie stref. W typowym procesie zdarza sie to 6-12 razy.
- **Skutek:** Schemat jest glowna sciaga GM-a w procesie (zaznaczanie dedukcji, start trybow z wezla). Ustawianie widoku od nowa po kazdym kroku to tarcie przez caly proces. Pozycja i przewiniecie okna przy otwarciu nie sa zmierzone.
- **Propozycja:** Trzymac kamere i stan zwiniecia schematu poza montazem, np. w zmiennej modulu na rozdzial albo w client setting, i odtwarzac je przy mountTrialSchema. Docelowo przerysowywac konsole w miejscu takze przy zmianie rodziny trybu.

#### QL-30 - Faint Remnanty z Daily Life zostaja na mapach po koncu rozdzialu z morderstwem, odwiazac je mozna tylko recznie

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Class Trial, werdykt, koniec rozdziału | M | medium | nie |

- **Gdzie:** scripts/remnants.mjs:2499-2545 (tieChapterTraces), 3522-3525 (clearable); docs/handbooks/gm-handbook.en.md:1703
- **Dowód:** Smierc ofiary wiaze z morderstwem kazdy nierozstrzygniety slad rozdzialu (tieChapterTraces, death.mjs:369-376). 'Clear the Faint Remnants' usuwa tylko `faint && !reinforced && !tiedToCrime` (remnants.mjs:3524). Handbook 16.1: 'this also leaves that chapter's Daily Life noise until you set its Tied to crime to No in the Investigation'. W lang nie ma zbiorczego odwiazania (grep 'untie', 'bulk': nic), a okno konca pokazuje tylko '({n} would go)' (lang/en.json:3563), bez liczby tego, co zostaje.
- **Korekta weryfikatora** (waga major -> minor): Opis sie zgadza: smierc ofiary wiaze kazdy nierozstrzygniety slad rozdzialu, clearable pomija tiedToCrime, a zbiorczego odwiazania nie ma (w lang jest tylko pojedyncze tieUntied 'Not tied'). Ale to celowy projekt, bo komentarz 2502-2505 mowi 'the GM unticks the laundry instead of hunting for the murder', a handbook 1703 to opisuje. Sens ma sama strona QoL (reczne odznaczanie N sladow, brak liczby tego, co zostaje). Waga major jest przesadzona, wystarczy minor.
- **Przepływ:** Rozdzial z morderstwem. End the chapter pokazuje 'Clear the Faint Remnants (0 would go)', pole wylaczone albo z mala liczba. Zeby szum zniknal, GM otwiera Investigation i ustawia Tied to crime = No dla kazdego sladu po kolei, przed koncem rozdzialu. To N sladow razy 2-3 klikniecia.
- **Skutek:** Prawie kazdy rozdzial ma morderstwo, wiec sprzatanie jest reczne co rozdzial albo szum z poprzednich rozdzialow zostaje na mapach i rosnie przez caly sezon.
- **Propozycja:** Rozroznic slady zwiazane automatycznie przy smierci od zwiazanych przez GM-a. W oknie konca rozdzialu dodac pole 'Clear Faint Remnants tied only by the death (n)' albo dac w Investigation zbiorcze 'Not tied' na zaznaczonych wierszach.

#### QL-31 - Okno 'Your turn' wraca co 20 s przez cala ture, takze przez 300 s Closing Argument

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Class Trial, werdykt, koniec rozdziału | M | medium | tak |

- **Gdzie:** scripts/trial-prompt.mjs:50, 278-349, 215-251
- **Dowód:** KEEP_SPEAKING_MS = 20000 (50). Po Keep speaking albo X okno wraca po 20 s, dopoki tura trwa (336-339). Mowca Closing dostaje to samo okno (turnKey 92-98, mowca 300 s wg handbooka 15). Done/Pass przy ponad 5 s zostalych pytaja jeszcze 'End your turn now?' (342-349). Wnoszacy Objection dostaje na srodku osobne 'Finish your turn now?' (215-251).
- **Przepływ:** Mowca Closing przez 300 s: okno pojawia sie na starcie i potem co okolo 20 s, czyli do okolo 14 razy Keep speaking. Panic Round 15 s: Done (1) i potwierdzenie (1), a to 2 klikniecia w 15-sekundowej turze.
- **Skutek:** Mowca w trakcie argumentacji zamyka okna zamiast mowic albo patrzec na sale. Okno ma klase prompt i stoi nad arkuszem. Czy przeszkadza w praktyce, zalezy od jego polozenia i rozmiaru (niezmierzone).
- **Propozycja:** Po Keep speaking zwinac okno do malego przycisku Done/Pass na HUD albo kafelku zamiast otwierac je co 20 s. Co najmniej wydluzac przerwe przy kolejnych ukryciach.

#### QL-32 - Wybor Truth Bulletu do Objection to lista samych nazw, alfabetycznie, pod 30-sekundowym zegarem

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Class Trial, werdykt, koniec rozdziału | S | medium | nie |

- **Gdzie:** scripts/trial.mjs:1476, 1490-1500
- **Dowód:** `bullets = actor.items.filter(isTruthBullet).sort((a,b) => a.name.localeCompare(b.name))` (1476). Lista `<select>` ma opcje z sama nazwa (1494-1495), bez typu, rozdzialu i pokoju, a na arkuszu bullety sa grupowane po Chapter/Location. W tym samym oknie jest komentarz i odliczanie 30 s, po ktorym okno zamyka sie, a cena przepada (handbook gracza 12).
- **Przepływ:** Gracz z 8-12 bulletami (Faint/Final zostaja po zebraniu na koniec rozdzialu, handbook 16.1). OBJECTION! (1), odczytanie listy nazw, wybor (1), komentarz, OBJECTION! (1), wszystko w 30 s.
- **Skutek:** Pod presja czasu latwo wybrac zly bullet albo nie zdazyc, a zaplacona akcja, Sanity albo Hope nie wraca.
- **Propozycja:** Grupowac opcje w <optgroup> po rozdziale albo typie, dopisac typ w nazwie i wstepnie zaznaczac bullet ostatnio przedstawiony przez gracza albo najnowszy.

#### QL-33 - Present tylko z wiersza w arkuszu

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Class Trial, werdykt, koniec rozdziału | M | medium | nie |

- **Gdzie:** scripts/sheet-inventory.mjs:955-970; scripts/trial.mjs:151
- **Dowód:** presentDialog ma jednego wywolujacego w UI: przycisk na wierszu inwentarza arkusza (grep 'presentDialog(': tylko sheet-inventory.mjs:968). Objection ma przycisk na kafelku glosu albo HUD, Present nie ma odpowiednika.
- **Przepływ:** W sali: otwarcie arkusza (1), sekcja Truth Bullets i znalezienie wiersza (0-1), ikona Present (1), okno z komentarzem, Present (1). Arkusz zaslania sale i strefy.
- **Skutek:** Present to najczestsza czynnosc gracza w dyskusji. 3-4 klikniecia plus przelaczanie arkusza przy kazdym dowodzie.
- **Propozycja:** Dodac 'Present' obok OBJECTION! na kafelku glosu albo HUD, otwierajacy ten sam wybor bulletu co Objection (lista z komentarzem), bez otwierania arkusza.

#### QL-34 - Short Rest i Long Rest to dwa okna po kolei, a drugie nie pokazuje bieżącego Health i Sanity

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Akcje gracza, rzuty, ruch, karta | M | high | nie |

- **Gdzie:** scripts/action-rest.mjs:34-43; scripts/rest.mjs:343-346, :386-414; scripts/config.mjs:2300-2305
- **Dowód:** FAKT: performRest otwiera chooseVariant (Short, Long, akcje pokoju), a po 'Proceed' takeRest otwiera drugi drpgWindow choosePicks ('Choose {n}.'). Opcje w drugim oknie to stałe zdania z config.mjs ('Restores half your lost Health, rounded up'). Nie ma w nich bieżących wartości ani skutku. Nic nie ostrzega przed wyborem Sleep przy pełnym Health. Wynik idzie na kartę na środku (withCentre, rest.mjs:357-358), czyli jeszcze jedno X.
- **Przepływ:** Short Rest: kafel, rząd Short, 'Proceed', radio, 'Rest now', X. Razem 5 kliknięć i 2 okna dla akcji bez rzutu. Żeby wybrać rozsądnie, gracz musi przedtem odczytać paski na karcie.
- **Skutek:** Odpoczynek bywa co porę dnia. Wybór korzyści na ślepo może zmarnować akcję (Long Rest jest raz na sesję). To drobne, ale powtarzalne tarcie.
- **Propozycja:** Wybór korzyści dać jako pola rozwijane pod rzędem Short/Long w tym samym oknie (chooseVariant ma `field`/`details`). Przy każdej opcji pokazać skutek ('Health 2/4 -> 3/4', 'Hope 5/6 -> 6/6'). Wyszarzyć albo oznaczyć opcję, która nic nie da.

#### QL-35 - Propozycja projektu bez nazwy zamyka okno i gubi wpisany opis

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Akcje gracza, rzuty, ruch, karta | S | high | nie |

- **Gdzie:** scripts/action-project.mjs:391, :440-441, :474-476; scripts/action-search.mjs:697-700; scripts/action-menus.mjs:360
- **Dowód:** FAKT: opis ma strażnika w oknie (guardDescription, projects-ui.mjs:919-959 trzyma okno otwarte). Pole nazwy nie ma ani `required`, ani strażnika (action-project.mjs:391). Pusta nazwa jest sprawdzana dopiero po zamknięciu okna: `ui.notifications.warn(DRPG.Project.needsName); return null` (:474-476), więc opis (do 1000 znaków), warunek i wybory przepadają. Ten sam wzór ma Search 'Something specific' z pustym polem: okno się zamyka i trzeba zaczynać od kafla (action-search.mjs:697-700).
- **Przepływ:** Projects, Start new, Next. Wpisz opis, wybierz statystykę, rozmiar i pokój, nie wpisuj nazwy, Send. Okno znika, pojawia się 'A project needs a name.' i trzeba wszystko wpisać od nowa.
- **Skutek:** Rzadkie, ale gdy się zdarzy, ginie najdłuższy tekst, jaki gracz pisze w module.
- **Propozycja:** Sprawdzać nazwę tym samym strażnikiem co opis (albo dodać `required` do pola), a pustą nazwę dla 'own' zastępować np. pierwszymi słowami opisu. Pole 'specific' w Search trzymać tak samo w oknie.

#### QL-36 - Tail zawsze czeka na kartę GM-a, a jego rząd nie ma znaku GM

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Akcje gracza, rzuty, ruch, karta | S | high | nie |

- **Gdzie:** scripts/action-listen.mjs:78-90 (infiltrateRows, brak gmRoute); scripts/action-tail.mjs:124-125; scripts/trait-ruling.mjs:202-225, :228
- **Dowód:** FAKT: Tail ma dwie statystyki (config.mjs:2336 ['leg','shadow']), więc traitFor zawsze idzie do GM-a, chyba że gracz ma uzbrojony Resolve. Zawór automatycznego zatwierdzania (AUTO_SCOPE) obejmuje tylko Search i projekty (trait-ruling.mjs:228). Rzędy Infiltrate nie dostają gmRoute, więc w oknie nie ma chipa GM. Handbook gracza, sekcja 4: 'In a window's list, such a row wears the same small GM chip a tile wears' i 'Tail ... a GM picks it on a card'.
- **Przepływ:** Infiltrate, Tail, Next, cel i statystyka, Roll. Pojawia się karta czekania (do 180 s). Po decyzji GM-a są dwa zablokowane okna rzutu i X. Razem ok. 7 kliknięć, 4 okna i czekanie, choć rząd wyglądał na akcję bez GM-a.
- **Skutek:** Gracz nie wie z góry, że czeka. Cel w tym czasie może wyjść z pokoju (action-tail.mjs:115-119 'tail.gone'), wtedy akcja nic nie da, ale nic też nie kosztuje. GM ma kartę do rozstrzygnięcia przy każdym Tailu.
- **Propozycja:** Dać rzędowi Tail gmRoute (chip GM). Rozważyć dodanie generic 'tail' do AUTO_SCOPE przy włączonym 'statystyki bez zatwierdzania' albo przyjęcie propozycji gracza bez karty w Daily Life (decyzja właściciela).

#### QL-37 - Przejście, które kosztuje akcję, nie ma potwierdzenia, a cofnąć je może tylko GM

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Akcje gracza, rzuty, ruch, karta | M | medium | tak |

- **Gdzie:** scripts/movement.mjs:3380-3412 (chargeForCrossing), :3247-3270 (crossingsAlong); docs/handbooks/player-handbook.en.md:167, :183; docs/handbooks/gm-handbook.en.md:847; scripts/config.mjs:2076
- **Dowód:** FAKT: koszt jest pobierany przy wejściu (takeMove), bez pytania. Gdy Free Move jest wydany, przejście bierze darmowe przejście, Burst albo akcję. Trasa 'tam i z powrotem' liczy dwa przejścia (komentarz movement.mjs:3252-3254). Cofnięcie to 'Refund the last crossing' w oknie Students GM-a (gm-handbook:847). Gracz nie ma takiego przycisku. Handbook gracza:167 mówi 'The Move briefing says what the next room takes', ale okna Move nie ma od E100, a kafla Move od E103 (ACTION_GRID bez 'move'). Cenę następnego przejścia gracz zna tylko z tooltipa stóp na pasku ('Free Move used. A crossing now takes ... then an action', player-status.mjs:529-535).
- **Przepływ:** Wydaj Free Move. Przeciągnij token o pole za daleko, przez drzwi, i z powrotem. Tracisz 2 akcje (cały budżet), dostajesz 2 karty w rogu i musisz pisać do GM-a, który otwiera Students i dwa razy klika Refund (raz na przejście).
- **Skutek:** Strata połowy albo całego budżetu pory dnia przez pomyłkę dłonią. Do tego praca drugiej osoby (GM-a) i przerwa w grze. Handbook obiecuje informację, której nie ma w opisanym miejscu.
- **Propozycja:** Gdy Free Move jest już wydany, pokazać koszt przy przeciąganiu albo przy pierwszym płatnym przejściu w porze dnia. Na karcie ruchu dać graczowi 'Cofnij' przez kilka sekund, póki nic innego się nie wydarzyło (ta sama droga refundLastCrossing, przez primary). Poprawić zdanie w handbooku gracza:167.

#### QL-38 - Gracz nie ma widocznej drogi do otwarcia własnej karty postaci

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Akcje gracza, rzuty, ruch, karta | S | low | tak |

- **Gdzie:** styles/danganronpa.css:7712-7740; scripts/notice-history.mjs:1304, safeword.mjs:462, voice-tile.mjs:2099
- **Dowód:** FAKT: sidebar gracza jest ukryty w całości (`body.drpg-player #sidebar { display: none; }`), razem z zakładką Actors. Pasek statusu i HUD otwierają okna wyjaśnień, nie kartę (explain.mjs bez odwołania do karty). Moduł rejestruje skróty tylko dla historii powiadomień, safeword i mute (grep keybindings.register). Sekcja 16 handbooka opisuje przyciski w rogu (messenger, książka, ustawienia, historia), ale nigdzie nie mówi, jak otworzyć swoją kartę. OPINIA/niepewne: zostaje domyślny dwuklik Foundry na własnym tokenie, a to wymaga znalezienia tokenu na mapie.
- **Korekta weryfikatora** (waga minor -> minor): Prawda: sidebar gracza jest ukryty w całości (jawna decyzja Dawida 29.08, komentarz CSS mówi 'Their sheet is the character', ale nie mówi, jak kartę otworzyć ponownie). Moduł rejestruje tylko trzy skróty, a w scripts/ nie ma żadnego character.sheet.render dla gracza. Handbook nie opisuje ponownego otwarcia karty. Domyślny dwuklik Foundry na własnym tokenie nadal działa, więc droga istnieje, tylko nie jest widoczna. Wpływ przy stole jest niezmierzony, stąd niska pewność.
- **Przepływ:** Zamknij kartę (np. żeby zobaczyć mapę). Żeby wykonać następną akcję, trzeba znaleźć i przewinąć do swojego tokenu, potem go dwukliknąć. Nowy gracz nie wie, że tak się robi.
- **Skutek:** Wszystkie akcje, Calle, ekwipunek i motywy są na karcie, a ten krok powtarza się wiele razy na sesję.
- **Propozycja:** Przycisk 'Moja karta' w rogu (obok messengera) albo na pasku statusu, do tego skrót w Controls i zdanie w handbooku. Sprawdzić przy stole, czy dwuklik tokenu w v14 otwiera kartę graczowi z ukrytym sidebarem.

#### QL-39 - Nowa wiadomość przewija log na dół, gdy gracz czyta starsze

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Komunikator, notatki, F5, gracz martwy | S | high | nie |

- **Gdzie:** scripts/messenger-app.mjs:627-640, :558, :504-510
- **Dowód:** appendMessage zawsze wywołuje _scrollToBottom (:632), bez sprawdzania, czy czytelnik przewinął w górę. Przełączenie zakładki renderuje okno od nowa (:507-508), a _onRender znowu przewija na dół (:558), więc wyjście na Moje notatki i powrót gubi miejsce w logu.
- **Przepływ:** 1) Otworzyć wątek i przewinąć 30 bąbli w górę do starego orzeczenia. 2) Przychodzi wiadomość od GM-a, wynik rzutu albo karta. 3) Log skacze na dół i trzeba szukać od nowa. To samo po przejściu na Moje notatki, żeby coś przepisać, i powrocie na Czat.
- **Skutek:** Razem z brakiem wyszukiwania sprawia, że szukanie i przepisywanie starego tropu do notatek w trakcie aktywnej sceny jest uciążliwe.
- **Propozycja:** Przewijać na dół tylko wtedy, gdy log był przy dole (np. do 40 px), a w przeciwnym razie pokazać "Nowe wiadomości" z przyciskiem. Zapamiętać scrollTop przy przełączaniu zakładek.

#### QL-40 - Podręcznik: akapit o Moich notatkach rozcina wstęp do listy pytań szablonu; sekcja 16 mówi o dwóch zakładkach

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | S | high | nie |

- **Gdzie:** docs/handbooks/player-handbook.en.md:1022, :1078; docs/handbooks/player-handbook.pl.md:1022, :1078
- **Dowód:** EN 1022: "The template asks 7 questions: Since 1.2.130 your own messenger window has a third tab, **My notes**, for you alone ... Nobody else reads it, no GM either. ... It holds as much as the Note.", a zaraz potem lista "- whether you plan to kill and how, - whether you are open to dying ...". PL identycznie: "Szablon zadaje 7 pytań: Od 1.2.130 ...". LINE-T2c-REPORT.md:113 potwierdza, że zdania dopisano na końcu akapitu. Sekcja 16 (1078): "has two tabs: Chat ... and Note". Do tego Moje notatki siedzą w oknie zatytułowanym "GM Chat" (en.json:6266).
- **Przepływ:** Czytając sekcję 14 po kolei, lista pytań o granice (zabójstwo, śmierć, tortury) wypada bezpośrednio pod zdaniem "no GM either".
- **Skutek:** Gracz może uznać, że pytania szablonu (granice) idą do prywatnych notatek, których GM nie czyta, i wpisać tam granice zamiast do Notatki. Sekcja 16 nie mówi, gdzie szukać Moich notatek.
- **Propozycja:** Przenieść zdania o Moich notatkach do osobnego akapitu po liście (zaktualizować fakty s14.p5) i poprawić sekcję 16 na trzy zakładki, w EN i PL.
- **Wcześniejszy raport:** EXP-PL-09 (F1-blind-player, naprawione w 1.2.130 - to skutek tej naprawy)

#### QL-41 - F5 w trakcie czekania na "Focus your gaze" zabiera akcję i rzut, a karta mówi "ask again"

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | M | medium | tak |

- **Gdzie:** scripts/action-observe.mjs:122-134; scripts/ask-withdraw.mjs:218-245; lang/en.json:5399
- **Dowód:** Observe w trybie "Focus your gaze" płaci akcję i rzuca przed pytaniem do GM-a (action-observe.mjs:122 "Paid before the dice", :123 spendAction, :125 rollTrait, :129 requestObserveTarget). Akcję zwraca tylko strona, która czekała (:134 giveBackAfterRoll). Prośba jest trzymana w observeAsks (call-gm.mjs:391, :420-446). Po F5 askerReloadedOnPrimary usuwa ją i kończy kartę tekstem settledReloaded (ask-withdraw.mjs:224, :236-244), ale nigdzie nie oddaje akcji. Komentarz przy Withdraw mówi "none of the three roads pays before the ruling" (ask-withdraw.mjs:35-36) - to dotyczy Calla, Dynamic Action i statystyki, nie Observe.
- **Przepływ:** 1) Observe, Focus your gaze, wpisać czego szukam (akcja pobrana, rzut). 2) Czekać na GM-a (do 3 min). 3) F5 (na Forge 6,5 s + 30-48 s). 4) Karta: "You can ask again." 5) Ponowne Observe kosztuje kolejną akcję.
- **Skutek:** Gracz traci akcję dnia i rzut za coś, czego nie zrobił. Komunikat zachęca do ponowienia za kolejną akcję. Odzyskanie akcji wymaga ręcznej korekty GM-a, o której nikt mu nie mówi.
- **Propozycja:** W askerReloadedOnPrimary dla observeAsks oddawać akcję na głównym GM-ie (główny widzi zapłatę) albo kończyć kartę innym tekstem, np. "akcja wraca" lub "GM może ją oddać", z przyciskiem zwrotu dla GM-a.
- **Wcześniejszy raport:** CALLS-04 (TRIAGE-3) - naprawa w 1.2.130 nie objęła zwrotu za Observe

#### QL-42 - Karty publiczne wysłane w czasie przeładowania lub nieobecności przepadają bez śladu

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | M | medium | tak |

- **Gdzie:** scripts/popup.mjs:18-41, :1271; scripts/sequence.mjs:12-17; scripts/announce.mjs:9-11; scripts/messenger.mjs:135-140
- **Dowód:** Gracz nie ma paska bocznego, więc nie widzi logu czatu (podręcznik 1058: "there is no sidebar"). Karty modułu powstają tylko na żywo, z hooka createChatMessage (popup.mjs:1271), a historia powiadomień zapisuje tylko to, co ta przeglądarka pokazała (popup.mjs:20-23). sequence.mjs:12-14: "a card in the log is not created again, so no hook plays the event there". Nadrabiane są tylko 4 sekwencje. Ogłoszenie Monokumy do szkoły to zwykła karta publiczna (announce.mjs:9-11). Okno ślepoty to ok. 6,5 s + 30-48 s ładowania (podręcznik 1252).
- **Korekta weryfikatora** (waga minor -> minor): Prawdziwe dla kart publicznych (Ogloszenie do szkoly) i szeptow poza watkiem (whisperToOwner): historia trzyma tylko to, co ta przegladarka narysowala, a gracz nie ma czatu. Zawezic: karty watku (orzeczenia, ogloszenie do pokoju i do ucznia, odpowiedzi GM-a) przetrwaja - threadMessages czyta game.messages, a launcher ma licznik nieprzeczytanych. 'Bez sladu' dotyczy wiec czesci kart, nie wszystkich do gracza.
- **Przepływ:** 1) Gracz traci sieć albo naciska F5. 2) W tym czasie GM wysyła Ogłoszenie do szkoły albo inną kartę publiczną. 3) Po załadowaniu nie ma tej karty ani w rogu, ani w historii powiadomień, a czatu gracz nie widzi.
- **Skutek:** Gracz nie wie, że coś przegapił. Ktoś przy stole musi to powtórzyć głosem. Przy 4 graczach i chwiejnym Forge (F3 S3) zdarza się to co kilka sesji.
- **Propozycja:** Przy ready przejrzeć game.messages od znacznika ostatnio widzianej karty (lokalnie, per użytkownik) i dopisać do historii karty publiczne oraz szepty modułu skierowane do gracza. Na kaflu powiadomień pokazać "N kart, gdy cię nie było".

#### QL-43 - Wątek z GM-ami to cały sezon w jednym logu: bez wyszukiwania, bez dat, bez filtra

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | M | medium | nie |

- **Gdzie:** scripts/messenger.mjs:135-140; scripts/messenger-app.mjs:821-823, :885-888, :756-760; scripts/season-wipe.mjs:738
- **Dowód:** threadMessages zwraca każdą wiadomość wątku posortowaną po czasie, bez limitu i bez podziału na sesje, a czyści je dopiero reset sezonu (season-wipe.mjs:738 chatRest). Bubel ma tylko godzinę HH:MM (bubbleTime, :821-823), bez dnia i bez separatora sesji. W wątku lądują wszystkie orzeczenia, wskazówki z Analyze, Dynamic, prośby i ogłoszenia do pokoju (podręcznik 1012). Historia powiadomień ma wyszukiwarkę, ale "A message appended to a window that is open is no card and is not kept" (:758). GM ma filtr i Oś czasu (messenger-gm.mjs:18-22), gracz nie ma nic.
- **Przepływ:** Szukam wskazówki z Analyze sprzed dwóch sesji: launcher (1), potem przewijanie dziesiątek lub setek bąbli z samymi godzinami. Alternatywa: historia (1) + More filters (1) + Messenger (1) + wpisanie tekstu - znajdzie tylko to, co przyszło jako karta przy zamkniętym oknie.
- **Skutek:** Trzeba pamiętać i przewijać, a wątek rośnie przez cały sezon (kilka rozdziałów). Śledztwo i przygotowanie do rozprawy opierają się na starych orzeczeniach.
- **Propozycja:** Dodać separator dnia lub sesji w logu (data przy pierwszym bąblu dnia) i pole wyszukiwania albo filtr "tylko orzeczenia" (kind action). Ewentualnie zapisywać do historii także bąble przeczytane w otwartym oknie.

#### QL-44 - Dwa sposoby zapisu w jednym oknie: Notatka wymaga Save, Moje notatki zapisują się same; zamknięcie gubi niezapisane

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | S | medium | nie |

- **Gdzie:** scripts/messenger-app.mjs:352-377, :417-430, :642-646, :198-204
- **Dowód:** Notatka dla GM-ów zapisuje się tylko przyciskiem Save (:352-377). Moje notatki zapisują się po 0,5 s i przy utracie fokusu (:417-430). close() zapisuje pozycję okna i usuwa instancję (:642-646), nie pyta o niezapisaną Notatkę i nie trzyma szkicu Czatu (drafts żyją w instancji, :204). Szkic Czatu przepada przy zamknięciu okna i przy F5.
- **Korekta weryfikatora** (waga minor -> minor): Fakty sie zgadzaja (Save Notatki vs autozapis Moich notatek, close() nie pyta, drafts w instancji). Ale Save Notatki jest celowy: to wyslanie do GM-ow z wykrywaniem zmiany (base, changedElsewhere), nie zwykly zapis. Realny problem QoL to brak ostrzezenia przy zamknieciu z niezapisana Notatka i utrata szkicu Czatu przy zamknieciu/F5.
- **Przepływ:** 1) Zakładka Note, uzupełnić 7 pytań szablonu. 2) Zamknąć okno krzyżykiem albo F5, bez Save. 3) Po ponownym otwarciu jest stara wersja albo pusto i żaden komunikat o tym nie mówi. Gracz, który w Moich notatkach nauczył się, że zapis jest automatyczny, łatwo popełni ten błąd.
- **Skutek:** Utrata przygotowanej przed sesją notatki z granicami (śmierć, tortury, romans, triggery), którą GM-owie planują. Do tego drobna utrata szkiców wiadomości.
- **Propozycja:** Ujednolicić zapis: Notatka też jako szkic lokalny z autozapisem i z Save jako "wyślij GM-om", albo pytanie przy zamknięciu z niezapisaną zmianą. Szkic Czatu trzymać poza instancją (Map lub localStorage per wątek).

#### QL-45 - Pełny raport i "Show again" wyciszonych ostrzeżeń są dostępne tylko z konsoli

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Ustawienia, naprawy, konsola | S | high | nie |

- **Gdzie:** scripts/diagnostics.mjs:2400-2407 diagnose(); scripts/gm-panel.mjs:333-418 (kafelki Diagnostics: failureLog, voiceReset, caseWindow, voiceRooms, repairs); scripts/requirements.mjs:398 z lang/en.json:2121; lang/en.json:6218
- **Dowód:** Handbook GM 20.1 "One report for whoever is helping you" każe uruchomić game.drpg.diagnose(). Żaden kafelek ani przycisk w scripts/ go nie woła (grep). Tylko w jego oknie jest lista wyciszonych ostrzeżeń z "Show again". Pole "nie wspominaj" w oknie nowszego Daggerheart ma dymek "The Diagnostics report can bring the warning back", ale w sekcji Diagnostics panelu takiego raportu nie ma. Szept do GM-ów o niezgodnym rzucie kończy się "game.drpg.rollFlags() lists it.", a sheetWrites() i balanceReport() też są tylko w konsoli.
- **Przepływ:** GM chce wysłać autorowi raport: F12, wpisanie game.drpg.diagnose(), Copy report. Bez konsoli nie da się tego zrobić.
- **Skutek:** Zgłoszenie błędu i przegląd zapisów audytu (rzuty, arkusze) wymagają konsoli. Dymek odsyła do miejsca, którego GM nie znajdzie.
- **Propozycja:** Dodać przycisk "Full report" w stopce Debug log, obok "Foundry and modules", albo kafelek w Diagnostics. Do szeptu rollFlags dodać przycisk otwierający listę w oknie.

#### QL-46 - Ustawienia, których Save przeładowuje cały stół, nie mówią o tym

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Ustawienia, naprawy, konsola | S | high | tak |

- **Gdzie:** scripts/settings.mjs:1573-1582 (forceDiceLook requiresReload), :1682-1693 (liveKitInFoundry requiresReload); lang/en.json:273-277 i :354-356 (podpowiedzi); scripts/settings-window.mjs:479-489 askReload({ world })
- **Dowód:** Cztery ustawienia mają requiresReload. Podpowiedzi Language i foundryToolWindows mówią o przeładowaniu ("Needs a reload", "Saving reloads every screen once you confirm"). Podpowiedzi "Dice look for the table" i "Voice inside the Foundry window for everyone" nie mówią. Oba są world, więc saveSettings woła reloadConfirm({ world: true }), czyli pytanie Foundry o przeładowanie wszystkich klientów. Wiersz w oknie nie ma żadnego znacznika przeładowania.
- **Przepływ:** GM w trakcie sesji zmienia Dice look i klika Save. Niespodziewanie pojawia się pytanie o przeładowanie 6 ekranów. "Tak" przerywa scenę (30-48 s ładowania na Forge, handbook 20.3), "Nie" zostawia stan pół-zastosowany.
- **Skutek:** Rzadkie, ale kosztowne w trakcie sesji. GM nie wie przed Save, które przełączniki są bezpieczne na żywo.
- **Propozycja:** Dopisać "Saving reloads every screen" w obu podpowiedziach. W settingRowHtml dodać ikonę przeładowania dla reg.requiresReload (z dymkiem "wszystkie ekrany" dla world).

#### QL-47 - 22 komunikaty dla GM-a odsyłają do konsoli F12, choć ten sam błąd jest w Debug log panelu

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Ustawienia, naprawy, konsola | S | medium | nie |

- **Gdzie:** lang/en.json:1231, 2722, 2726, 2730, 4069, 5408-5409, 5780, 5868, 7407, 7707, 7787, 7880-7881, 8253, 8374; Debug log: 663, 730, 3434, 5614, 6891
- **Dowód:** Przejrzałem en.json: 22 teksty widziane przez GM-a mówią "See the console" / "the console says why" / "console (F12)", a 9 innych odsyła do Debug log. Debug log (gm-panel.mjs:779-860) pokazuje każdy error() tej przeglądarki i ma Copy z pełnym stosem. Nawet nieudana naprawa w oknie Repairs, którego sensem jest omijanie konsoli, mówi "the console (F12) says why" (repair-window.mjs:236-237 woła error(), więc wpis jest w Debug log).
- **Korekta weryfikatora** (waga minor -> minor): Rzecz prawdziwa, ale liczby się nie zgadzają. Tekstów odsyłających do konsoli jest ok. 20 (37 wystąpień "console" razem z deweloperskimi i "trial console"). Do Debug log odsyła 5 tekstów, nie 9. Repair.failed (8253) faktycznie mówi "console (F12)", a runRepair woła error() (repair-window.mjs:213), więc wpis jest też w Debug log. Część tekstów widzi też gracz (np. 1231, 4559), dla nich konsola zostaje słuszna.
- **Przepływ:** Dowolna porażka, np. Give them back albo nieudana naprawa: komunikat każe otworzyć F12. Droga bez konsoli to panel, Diagnostics i Debug log (3 kliknięcia), ale komunikat jej nie podaje.
- **Skutek:** GM nie-programista nie otworzy DevTools w trakcie sesji, więc przyczyna błędu przepada, choć moduł ją zapisał w miejscu dostępnym jednym kliknięciem.
- **Propozycja:** Ujednolicić teksty dla GM-a do "Debug log (GM panel, Diagnostics) says why". Konsolę zostawić tylko w tekstach dla gracza, który Debug logu nie ma.

#### QL-48 - Naprawy i pomiary po stronie gracza tylko przez konsolę, dyktowane przez GM-a

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Ustawienia, naprawy, konsola | M | medium | nie |

- **Gdzie:** lang/en.json:8298; scripts/settings-window.mjs:150-157; docs/handbooks/gm-handbook.en.md:1959
- **Dowód:** Wiersz Repairs "Draw the fog again" działa tylko w przeglądarce GM-a. Jego opis mówi: "For a player's screen, the player runs game.drpg.repaintFog() in their own console." Okno zębatki gracza nie ma sekcji Technical (debug jest tylko dla GM). Player handbook wspomina konsolę tylko przy fps() i safeword(), o repaintFog() milczy. diagnoseFog() i diagnoseDiceLook() gracz też uruchamia w konsoli.
- **Korekta weryfikatora** (waga minor -> minor): Potwierdzone: opis wiersza fog każe graczowi wpisać repaintFog() w konsoli, a w player-handbook nie ma ani jednego "repaintFog". PANEL-01 (TRIAGE-3:97, LINE-T4-REPORT:61) zamknięto tylko po stronie GM-a, więc część gracza zostaje otwarta. Waga i czas są zawyżone: zwykle prostszą drogą jest przeładowanie (F5) u gracza, a "kilka minut na osobę" nie jest zmierzone. Pewność medium.
- **Przepływ:** Gracz widzi złą mgłę. GM otwiera Repairs i czyta, że to nie zadziała zdalnie. Potem przez głos: "wciśnij F12, zakładka Console, wpisz game.drpg.repaintFog()". To kilka minut na osobę, a w przeglądarce Firefox/Chrome trzeba jeszcze zezwolić na wklejanie.
- **Skutek:** Każde zacięcie widoku u gracza zatrzymuje stół na instruktaż konsoli. To częsta sytuacja przy 4 graczach na słabszych maszynach.
- **Propozycja:** W oknie zębatki gracza dodać sekcję "Gdy coś się zacięło" z przyciskami "Narysuj mgłę od nowa" i "Raport dla GM-a" (diagnoseFog / diagnoseDiceLook do schowka). Albo przycisk GM-a, który prosi przeglądarkę gracza o repaint przez socket.

#### QL-49 - Ustawienia stołu rozsiane po kilku oknach, a zębatka GM-a nie prowadzi do Ustawień gry

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Ustawienia, naprawy, konsola | S | medium | nie |

- **Gdzie:** scripts/settings.mjs:2085-2105 (menu w Configure Settings otwiera tylko okno przeglądarki); scripts/settings-window.mjs:126 SOUND_WINDOW_SETTINGS, :318 (stopka DRPG.Look.note); lang/en.json:2481; scripts/gm-panel.mjs:284-285 i :327-329 (Settings w zwiniętym Between sessions)
- **Dowód:** Zębatka i przycisk modułu w Configure Settings otwierają ten sam widok, także dla GM-a, i jest w nim tylko 13 ustawień klienta. Stopka mówi "Everything in this window is this browser's own", ale nie podaje, gdzie są ustawienia stołu. Ustawienia stołu są w panelu GM, w sekcji Between sessions (zwiniętej przy każdym nowym otwarciu), na kafelku Settings. Przełącznik muzyki i Vary the sounds są w Sound window, słowo bezpieczeństwa w Season setup. Sekcja "Voice" Ustawień gry nie wspomina o muzyce.
- **Przepływ:** GM szuka "Rolls grant Despair": standardowe Configure Settings, przycisk modułu, 4 sekcje bez tego ustawienia, ślepy zaułek. Właściwa droga to launcher, Between sessions, Settings, Rules (4 kliknięcia). Muzyka: launcher, Sound i zakładka (inne okno).
- **Skutek:** GM, który jeszcze nie przeczytał handbooka 1.3, szuka w złym miejscu. Przy 2 GM-ach każdy uczy się tego osobno.
- **Propozycja:** W oknie zębatki GM-a dodać wiersz lub przycisk "Ustawienia gry (cały stół)" otwierający openGameSettingsWindow. W sekcji Voice Ustawień gry dodać link "Muzyka i efekty: okno Sound".

#### QL-50 - Zamknięcie okna ustawień krzyżykiem lub Escape po cichu porzuca zmiany

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Ustawienia, naprawy, konsola | S | medium | nie |

- **Gdzie:** scripts/settings-window.mjs:45, :545-612 (close role cancel, rejectClose: false), :407 untouchedField
- **Dowód:** Oba okna mają 5 sekcji, a okno gry 27 wierszy. Zmiany w kilku sekcjach czekają na Save. Zamknięcie inną drogą niczego nie pyta, a lista sekcji nie oznacza, gdzie są niezapisane zmiany (liczba w przycisku sekcji to liczba wierszy, :295). Funkcja untouchedField już umie rozpoznać zmienione pole.
- **Korekta weryfikatora** (waga minor -> minor): Zamknięcie faktycznie nic nie pyta. Poprawka: okno przeglądarki ma 4 sekcje (look, effects, sound, tech), a 5 sekcji i 27 wierszy ma tylko okno gry. Tak samo zachowuje się standardowe okno Foundry, więc to raczej ulepszenie niż wada. Licznik w przycisku sekcji nie wskazuje zmian, to się zgadza.
- **Przepływ:** GM zmienia 3 ustawienia w sekcjach Rules i Privacy, odruchowo wciska Escape albo X i nic nie jest zapisane. Trzeba przejść sekcje od nowa (ok. 6-8 kliknięć).
- **Skutek:** Strata kilku minut pracy, rzadka, ale irytująca. Część ustawień w oknie zębatki (głośności, głos) działa od razu, a reszta nie, co sprzyja pomyłce mimo linii liveNote.
- **Propozycja:** Przy zamknięciu, gdy któreś pole [data-drpg-setting] nie jest untouched, zapytać "Zapisać zmiany?" (Zapisz / Porzuć). W przycisku sekcji oznaczyć kropką sekcje ze zmienionym polem.

#### QL-51 - Podpowiedzi kilku ustawień gry są dla nie-programisty niejasne albo odsyłają do konsoli

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Ustawienia, naprawy, konsola | S | medium | nie |

- **Gdzie:** lang/en.json:273-277 (forceDiceLook), :310-312 (lockPlayerResources), :318-320 (balanceLog), :378-383 (moveAudit)
- **Dowód:** balanceLog: "Read it with game.drpg.balanceReport() in the console.", więc samo ustawienie zakłada konsolę. lockPlayerResources: "with this off, it is only listed", a lista to sheetWrites(), dostępne tylko w konsoli, czego tekst nie mówi. forceDiceLook: "players and Assistant GMs roll in one full Gamemaster's Dice So Nice look, fixed the first time the game runs with it on", a pierwsze zdanie nie mówi, co robi wybór "Each player's own". moveAudit: podpowiedź powtarza nazwę ("Choose what happens when someone moves a player's token through a wall") i nie mówi, że "Note it in the Debug log" znaczy wpis tylko w Debug log głównego GM-a, pusty po przeładowaniu (gm-panel.mjs:768-772, movement-audit.mjs:377-384).
- **Przepływ:** GM czyta wiersz w oknie: widzi tylko pierwsze zdanie, a resztę dopiero po najechaniu (dymek). Decyzja wymaga lektury handbooka 1.2/1.3.
- **Skutek:** Decyzje o zabezpieczeniach i rzutach podejmowane na ślepo albo po lekturze handbooka.
- **Propozycja:** Przepisać według docs/text-style.md: co zmienia i gdzie GM to zobaczy. Dla moveAudit napisać, że "log" to wpis w Debug log głównego GM-a, który znika po przeładowaniu. Dla lockPlayerResources napisać, gdzie jest lista (i dać jej okno, poprzednie znalezisko). Dla balanceLog wskazać okno albo przycisk zamiast konsoli.

### Nit (19)

#### QL-52 - Wiersz 'Everybody carries something' otwiera Give / take bez wybranego ucznia

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | S | high | nie |

- **Gdzie:** season-setup.mjs:475; gm-items.mjs:355-367
- **Dowód:** Wiersz zna brakujących (missing: roster.filter(a => !hasOpeningItem(a))), ale wywołuje openItemManager() bez argumentu. openItemManager(actor = null) przyjmuje ucznia i potrafi otworzyć się od razu na nim (gm-items.mjs:355-367).
- **Korekta weryfikatora** (waga minor -> nit): Prawdziwe: wiersz wola openItemManager() bez argumentu, a funkcja przyjmuje actor. Repro jest jednak zawyzone. Przekazanie pierwszego brakujacego oszczedza jeden wybor, nie cztery, bo przy kolejnych uczniach trzeba przelaczac i tak. Waga nit.
- **Przepływ:** Wiersz items, Open, a potem wybór ucznia w oknie. Przy 4 uczniach to 4 dodatkowe wybory, bo po każdym Give trzeba przełączyć ucznia. Do tego rundy z poprzedniego znaleziska.
- **Skutek:** Drobna strata, ale łatwo dać przedmiot nie temu uczniowi, gdy okno zostało otwarte wcześniej na innym.
- **Propozycja:** Przekazywać game.actors.get(pierwszy brakujący) do openItemManager. W Give / take pokazać listę uczniów bez przedmiotu startowego.

#### QL-53 - Akcje pokoi zawsze od zera: bez kopiowania między pokojami i bez wzorów

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Przygotowanie GM-a (sezon, uczniowie, sprawa, Motives) | S | high | nie |

- **Gdzie:** facility-editor.mjs:206-231 (editRoomActions); room-setup.mjs:323-330 (komórka facilities)
- **Dowód:** Edytor otwiera się tylko na jednym pokoju (do 8 akcji, każda z nazwą, statystyką, trudnością i do 4 efektami). Nie ma skopiowania listy z innego pokoju ani wzoru typowego pokoju (grep copy, preset i template w facility-editor.mjs i room-setup.mjs nic nie zwraca).
- **Przepływ:** Dwie łazienki i dwie sypialnie z tą samą akcją: 4 x (Edit actions, nazwa, statystyka, DC, efekt i ilość, Save), czyli ok. 24 wpisy zamiast ok. 8.
- **Skutek:** Odczuwalne tylko przy dużej szkole z powtarzalnymi pokojami, jednorazowo na sezon.
- **Propozycja:** Dodać 'Kopiuj akcje z pokoju...' w edytorze, a opcjonalnie kilka gotowych wzorów (kuchnia, łazienka, gabinet) jako punkt startu.

#### QL-54 - Każda granica pory dnia zostawia na każdym ekranie przyklejoną kartę do zamknięcia

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Dzień, zegar, prośby graczy, dwóch GM-ów | S | medium | tak |

- **Gdzie:** scripts/day-summary.mjs:84-99 (sumUp), 218-232 (pusta pora nic nie pokazuje), 288; popup.mjs:1076-1080; day-summary.mjs:117-120
- **Dowód:** Podsumowanie pory dnia jest sticky i centre, więc stoi nad oknami, dopóki ktoś nie kliknie X (komentarz popup.mjs:1076: 'A centred notice stays over the windows until its X closes it'). U GM-a to podsumowanie całego stołu (ledeGm). O północy dochodzi plansza End of day N i jej przyklejona kopia w rogu, rano plansza Day N. Zbiorcze zamknięcie (closeLoose) pomija karty przyklejone.
- **Korekta weryfikatora** (waga minor -> nit): Prawda: podsumowanie sticky+centre, stoi nad oknami do X; karta End of day sticky w historii/rogu; closeLoose pomija sticky. Ale: (1) wyśrodkowanie nad oknami to wprost decyzja właściciela z 22.11.2026 ('Maja wyskakiwac na wierzchu'), a F118 (18.11) przywrócił podsumowanie każdej pory - poza zakresem zmiany bez pytania właściciela; (2) podsumowanie pokazuje się tylko gdy pora miała wpisy (showDaySummary wraca przy !entries.length / !mine.length) i raz na porę (stamp w summaryWindow), więc nie 'każda granica'. Zostaje tarcie przy starcie Eclipse u GM-a - nit.
- **Przepływ:** Start Eclipse: na środku ekranu u każdego pojawia się podsumowanie, zakrywa mapę, na której GM śledzi ustawianie. Trzeba je zamknąć X (1). Wieczór -> Noc: podsumowanie (1) + plansza (Esc, 1) + karta End of day w rogu (1).
- **Skutek:** 5-7 zamknięć dziennie na każdą osobę. Przy GM-ie wyśrodkowana karta zasłania mapę akurat w chwili ustawiania się w Eclipse.
- **Propozycja:** Podsumowanie u GM-a w rogu albo zwinięte. Karta End of day tylko w historii powiadomień, bez stawiania jej w rogu. Zamykanie podsumowania samo przy końcu Eclipse albo przy następnej granicy.

#### QL-55 - Codzienne zdanie poranne jest schowane w oknie 'Between sessions'

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Dzień, zegar, prośby graczy, dwóch GM-ów | S | medium | nie |

- **Gdzie:** scripts/gm-panel.mjs:307-308, gm-campaign.mjs:334 (openClockDialog), api.mjs:387; gm-handbook.en.md:330, 367
- **Dowód:** Zdanie na planszę 'Day N' wpisuje się tylko w polu Next morning's line w Edit campaign, które jest na górze Season setup. Season setup to kafelek zwiniętej sekcji 'Between sessions'. Okno Edit campaign (openClockDialog) jest poza tym osiągalne tylko z API (api.mjs:387) i z konsoli rozprawy. Handbook mówi, że pole czyści się po każdym poranku ('the field is then empty for every GM'), więc trzeba je wpisywać codziennie.
- **Korekta weryfikatora** (waga minor -> nit): Prawda, że pole jest tylko w Edit campaign na górze Season setup (Between sessions) i że czyści się po poranku (handbook 367, od 1.2.130). Ale: (1) zdanie jest opcjonalne ('empty shows nothing'), więc 'trzeba wpisywać codziennie' przesadzone - tylko gdy GM chce zdanie; (2) 'osiągalne z konsoli rozprawy' nieprawda - trial-floor-ui.mjs:1534 tylko wspomina openClockDialog w komentarzu, nie otwiera go; jedyne drogi to Season setup i api editClock. Nit.
- **Przepływ:** Panel (1), rozwinięcie Between sessions (2), Season setup (3), wpisanie zdania, Save (4). Duże okno konfiguracji sezonu z resetem sezonu na dole, otwierane w środku sesji.
- **Skutek:** Czynność z każdego dnia gry kosztuje 4 kliknięcia i otwarcie okna konfiguracyjnego z niszczącym przyciskiem, a łatwo o niej zapomnieć przed Nocą.
- **Propozycja:** Pole 'Zdanie na poranek' wprost w panelu (pod linią zegara) albo w oknie rundy przed Morning Eclipse. Przypomnienie w linii Next o Wieczorze/Nocy, gdy pole jest puste.
- **Wcześniejszy raport:** DAY-01 (F1-blind-gm E-GM-03) dotyczyło szkicu w przeglądarce i jest poprawione (wspólne pole od 1.2.130). Miejsce pola nie było zgłaszane.

#### QL-56 - Okno Faint Prep po ogłoszeniu ciała opisuje tropy bez ich nazw

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Eclipse, morderstwo, Investigation | S | medium | nie |

- **Gdzie:** scripts/body.mjs:76-83; scripts/observe.mjs:640-654
- **Dowód:** Wiersz ma postać '{visibility} {type} · {room} · {sourceName} · {subject}', bez public.name, które GM nadał przy opisie. Ten sam błąd w wyborze Remnantu dla Focus naprawiono w H84-07 (observe.mjs:640-654: 'two Prep traces with no subject in one room read the same, and the GM chose between them blind').
- **Korekta weryfikatora** (waga nit -> nit): Etykieta rzeczywiscie nie ma public.name, dnia ani pory. Faint Prep to jednak czesto slady nieopisane, jeszcze bez public.name (na przyklad z Search). Nazwa pomoze wiec tylko czesci wierszy, a rozroznik dzien i pora jest wazniejszy. Nit jest wlasciwy.
- **Przepływ:** Po ogłoszeniu ciała z 3 Prep Faint z jednego pokoju i jednego autora dostajesz 3 identyczne wiersze 'Subtle Prep · Kuchnia · X' i zaznaczasz, które należą do morderstwa (1-3 kliknięcia na ślepo albo zajrzenie do okna Investigation).
- **Skutek:** Decyzja o trwałości dowodu podjęta bez treści tropu albo z dodatkowym przełączaniem okien.
- **Propozycja:** Zacząć etykietę od public.name, tak jak remnantPickLabel, i dodać dzień oraz porę dnia.

#### QL-57 - Każda tura walki z kilkoma statystykami czeka na kartę GM-a

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Eclipse, morderstwo, Investigation | M | low | tak |

- **Gdzie:** scripts/trait-ruling.mjs:70-78, 228, 235-238; scripts/settings.mjs:3300-3304
- **Dowód:** traitFor przy 2+ statystykach pyta GM-ów (askGms). Zawór auto-zatwierdzania działa tylko dla Search i projektów w Daily Life i jest wyłączony przy incydencie (autoApprovableIn: incident -> false). Większość akcji kryzysowych ma 3 statystyki (Leave a Clue, Secure a Trace, Self-Defense, Survive i inne). Handbook 13.2: 'the player proposes one and you rule on it as in section 5'.
- **Korekta weryfikatora** (waga minor -> nit): Opis kodu sie zgadza, ale zakres zaworu jest jawna decyzja z E68 C2 (DA41 = 2, DA50 = 1): 'Never a crisis action, a clean-up, an opening, a Dynamic action or Resolve'. Rozszerzenie na incydent zmienia regule, kto osadza statystyke w walce. To decyzja wlasciciela i zasad, a nie brakujace QoL. Mozna zglosic jako propozycje.
- **Przepływ:** Na każdą turę ofiary albo zabójcy: wybór akcji i propozycja statystyki, karta u GM-a 'Allow' albo 'Change to' (1 kliknięcie), potem rzut. Walka z 8-10 turami to 8-10 kart i tyle samo przerw w oczekiwaniu na GM-a.
- **Skutek:** Tempo kulminacji rozdziału zależy od reakcji GM-a. Przy dwóch GM-ach pomaga to, że kartę może wziąć każdy, ale czekanie zostaje. Gdy jedynym GM-em jest ten, kto narrację prowadzi, jest go więcej.
- **Propozycja:** Ustawienie albo przełącznik w trackerze incydentu: 'Allow the proposed statistic in this incident' (zawór jak w Daily Life, z odwołaniem w każdej chwili). Ewentualnie Allow z jednego kliknięcia na samym trackerze.

#### QL-58 - Dlugosc tury Testimony nie jest zapamietywana

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Class Trial, werdykt, koniec rozdziału | S | high | nie |

- **Gdzie:** scripts/trial-modes.mjs:35-37; scripts/trial-floor-ui.mjs:440, 366
- **Dowód:** testimonyOffer() zwraca stala z config (60), a okno rundy proponuje ja przy kazdym starcie (440). Budzet debaty jest zapamietywany (366). Handbook 15: 'Testimony's 60 s at every size of table, typed again at each start'.
- **Przepływ:** GM prowadzi Testimony po 90 s: mode picker (1), wpisanie 90 przy kazdym starcie, Start (1).
- **Skutek:** Drobne wpisywanie przy kazdej rundzie.
- **Propozycja:** Zapamietac ostatnia dlugosc tury w zapisie procesu, tak jak budzet debaty.

#### QL-59 - Komunikat o nieudanej egzekucji odsyla do nieistniejacego 'Players window'

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Class Trial, werdykt, koniec rozdziału | S | high | nie |

- **Gdzie:** lang/en.json:2606; lang/pl.json:2724
- **Dowód:** en: 'mark the death in the Players window', pl: 'oznacz smierc w oknie graczy'. Okno nazywa sie Students: lang/en.json:737, 3501, 3523, 6318 i handbook 15 ('mark that death by hand in the Students window'). W handbooku GM 'Players window' nie wystepuje ani razu.
- **Przepływ:** Egzekucja nie przejdzie, GM szuka okna 'Players', ktorego nie ma.
- **Skutek:** Chwila szukania w i tak awaryjnej sytuacji.
- **Propozycja:** Zmienic na 'Students window' / 'oknie Uczniowie' w obu plikach lang.

#### QL-60 - Okno Facilities mówi tylko 'Not here.', a handbook obiecuje listę pokoi do odpoczynku

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Akcje gracza, rzuty, ruch, karta | S | high | nie |

- **Gdzie:** scripts/rest.mjs:264-283; docs/handbooks/player-handbook.en.md:392
- **Dowód:** FAKT: od F118 rząd odpoczynku poza właściwym pokojem mówi 'Not here.' bez pokoi (decyzja właściciela opisana w rest.mjs:264-267) i jest disabled. Odmowa z listą pokoi ('No {kind} in {room}. Rooms that allow it: {rooms}', takeRest rest.mjs:333-336) jest więc z tego okna nieosiągalna, a sam kafel nie prowadzi nigdzie indziej. Handbook gracza:392: 'The window prices both rests against what you have and names the rooms that allow each.'
- **Korekta weryfikatora** (waga minor -> nit): Fakty prawdziwe, ale brak listy pokoi to jawna decyzja właściciela z F118 (komentarz rest.mjs:264-267: 'Nie chcemy tej listy pokojow w opisac restow. Wystarczy nie tutaj'). Rekomendacja z tooltipem idzie wbrew tej decyzji. Zostaje realny defekt: handbook:392 ('names the rooms that allow each') przeczy kodowi. To poprawka dokumentacji, nie QoL do zmiany w kodzie, więc waga nit.
- **Przepływ:** Stań w pokoju bez odpoczynku i otwórz Facilities. Oba rzędy mówią 'Not here.', a gracz nie dowie się z interfejsu, dokąd iść. Zostaje zapytać GM-a albo chodzić i sprawdzać, a każde przejście może kosztować akcję.
- **Skutek:** Pytanie 'gdzie mogę odpocząć' trafia do GM-a, a handbook mówi co innego niż ekran.
- **Propozycja:** Zgodnie z decyzją F118 linia rzędu może zostać krótka, ale pokoje (filtrowane do znanych, jak w takeRest) można podać w tooltipie wyszarzonego rzędu albo w briefingu. Jeśli właściciel woli bez listy, poprawić handbook:392.
- **Wcześniejszy raport:** decyzja właściciela F118 (18.11.2026) cytowana w rest.mjs:264-267

#### QL-61 - Pick the Lock i Force the Door to dwa okna wyboru, nawet gdy są jedne drzwi

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Akcje gracza, rzuty, ruch, karta | M | high | nie |

- **Gdzie:** scripts/action-listen.mjs:89-96 (ROLLS_FROM_THE_ROW: pick/force mówią 'Next'); scripts/action-doors.mjs:145-160
- **Dowód:** FAKT: wybór rzędu w Infiltrate kończy się 'Next', a potem actionWindow Pick the Lock z selectem drzwi i 'Roll' otwiera się zawsze, także przy jednych drzwiach (doors.length === 1). chooseVariant obsługuje pole rzędu (`field`, action-menus.mjs:284-285), którego użyto w menu kryzysu.
- **Przepływ:** Pokój z jednymi drzwiami: Infiltrate, Pick the Lock, Next, okno drzwi (jedna opcja), Roll, okno osłony, okno rzutu, X.
- **Skutek:** Jedno okno i jedno kliknięcie więcej przy rzadziej używanych akcjach drzwi.
- **Propozycja:** Select drzwi dać jako `field` rzędu w oknie Infiltrate albo pominąć drugie okno, gdy jest jedna opcja.

#### QL-62 - Każde przejście, także darmowe, zostawia kartę w rogu do zamknięcia

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Akcje gracza, rzuty, ruch, karta | S | high | tak |

- **Gdzie:** scripts/movement.mjs:3446-3448 (whisperToOwner z ceną); docs/handbooks/player-handbook.en.md sekcja 16 'a card stays until you close it'
- **Dowód:** FAKT: chargeForCrossing po każdym przejściu wysyła kartę 'MOVE - pokój / That was your Free Move | That cost an action ...'. Karta w rogu zostaje, aż gracz ją kliknie. '+N' zamyka wszystkie naraz (popup.mjs:544-566).
- **Przepływ:** Pora dnia z Free Move, przejściem za akcję i Dashem to 3-5 kart Move w stosie, przykrywających karty, które gracz chce przeczytać.
- **Skutek:** Stos się zapełnia i karty wyników akcji spadają pod '+N'. Łatwo to obejść (+N), ale wraca co porę dnia.
- **Propozycja:** Karty Move (zwłaszcza darmowe) gasić same po kilku sekundach albo zbierać w jedną kartę ruchu na porę dnia. W historii powiadomień zostają tak czy inaczej.

#### QL-63 - Moje notatki ponad limit pokazują komunikat Notatki: "za długa, by wysłać GM-om, kliknij Zapisz"

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | S | high | nie |

- **Gdzie:** scripts/messenger-app.mjs:424-426; lang/en.json:6726; lang/pl.json:7198
- **Dowód:** _buildPrivateNote przy przekroczeniu MAX_PLAYER_BYTES (32 KB, secret.mjs:183) pokazuje DRPG.Note.tooLong: "The note is over {kb} KB, too long to send to the GMs. Shorten it and press Save again." Moje notatki nie mają przycisku Save i nie trafiają do żadnego GM-a (privateIntro, en.json:6743).
- **Przepływ:** Wkleić do Moich notatek ponad 32 KB tekstu. Status mówi o wysyłaniu GM-om i o przycisku, którego nie ma.
- **Skutek:** Sprzeczność z obietnicą prywatności i nieistniejąca instrukcja. Rzadkie.
- **Propozycja:** Osobny klucz, np. "Za długie, by zapisać (ponad {kb} KB). Ostatnia wersja jest zachowana.", w EN i PL.

#### QL-64 - Nowa wiadomość w otwartym oknie nie jest ogłaszana czytnikowi ekranu

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | S | high | tak |

- **Gdzie:** scripts/messenger-app.mjs:262-269, :627-634; scripts/popup.mjs:225-226
- **Dowód:** Karty w rogu są regionem aria-live polite (popup.mjs:225-226). Log komunikatora (.drpg-messenger-log) nie ma role="log" ani aria-live (grep w messenger-app.mjs: brak). Gdy okno jest na wierzchu, karta się nie pojawia (seesThread), a bąbel dochodzi po cichu (:627-634).
- **Przepływ:** Gracz z czytnikiem ekranu ma otwarte okno GM Chat. GM odpowiada, a czytnik nic nie mówi.
- **Skutek:** Gracz korzystający z czytnika musi co chwilę sam sprawdzać okno.
- **Propozycja:** Dać logowi role="log" (domyślnie polite) albo aria-live="polite" na kontenerze bąbli.

#### QL-65 - F5 w trakcie prośby o Dynamic Action gubi opis: po "ask again" trzeba pisać od nowa

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | S | medium | nie |

- **Gdzie:** scripts/trait-ruling.mjs:312-323; scripts/action-dynamic.mjs:78-80; docs/handbooks/player-handbook.en.md:1018
- **Dowód:** Słowa niedokończonej prośby trzyma keptByAsk, czyli Mapa w pamięci strony (trait-ruling.mjs:320-323). Podręcznik 1018: "reloading the page forgets the words". Od 1.2.130 F5 kończy prośbę (settledReloaded), więc po powrocie trzeba ponowić całą czynność.
- **Korekta weryfikatora** (waga minor -> nit): Prawda: keptByAsk to Mapa w pamieci, podrecznik mowi 'reloading the page forgets the words'. Waga nizsza: Dynamic nic nie pobiera przed orzeczeniem (ask-withdraw.mjs:35-36), opis jest w babelku watku do skopiowania, a F5 w trakcie czekania jest rzadkie.
- **Przepływ:** 1) Dynamic Action, opisać zamiar (kilka zdań) i zaproponować statystykę. 2) Czekać na trudność. 3) F5 (do ok. 55 s na Forge). 4) Otworzyć kartę, Dynamic Action, wpisać opis od nowa (lub skopiować z bąbla w wątku), wybrać statystykę i wysłać - ok. 5 czynności plus przepisanie.
- **Skutek:** Powtórna praca dokładnie w chwili, gdy gracz i tak jest sfrustrowany zerwaniem.
- **Propozycja:** Trzymać keptWords w sessionStorage lub localStorage per postać (i tak są tylko w przeglądarce gracza), żeby przetrwały F5. Zaktualizować zdanie w podręczniku.
- **Wcześniejszy raport:** CALLS-03 (słowa proponowane ponownie - nie obejmuje F5)

#### QL-66 - Panel "You are dead" nie mówi, że można pisać do GM-ów i że Truth Bullety przepadają

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | S | medium | nie |

- **Gdzie:** scripts/sheet-actions.mjs:238-255; lang/en.json:3497, :4575, :4586
- **Dowód:** Panel pokazuje deadPanelTitle, deadPanelNote ("The dead take no actions and spend no Hope. Brought back as a Monocub...") i deadStill (głos). Możliwość pisania do GM-ów (naprawa EXP-PL-10) jest tylko w DRPG.Spectator.noChat, a ten komunikat pojawia się dopiero przy próbie pisania na czacie, który Widz ma ukryty (spectator-ui.mjs:5-8). Zanikanie nie wysyła żadnej karty (death-fade.mjs:9 "nothing is written, nothing sent").
- **Korekta weryfikatora** (waga nit -> nit): Panel nie mowi o komunikatorze, noChat widac dopiero przy probie pisania. Ale launcher komunikatora zostaje, a gracz zna go z gry, wiec odkrywalnosc nie jest zerowa. Proponowany tekst o Truth Bulletach jest nieprecyzyjny: podrecznik 969 mowi 'die with you, unless the GM keeps them' - tekst nie moze twierdzic, ze zawsze przepadaja.
- **Przepływ:** Zmarły gracz po zanikaniu (3,6 s) widzi widok Widza. Żeby się dowiedzieć, że może napisać do GM-a, musi trafić na sekcję 13/14 podręcznika albo spróbować pisać na niewidocznym czacie.
- **Skutek:** Gracz zmarłej postaci, z pytaniem lub problemem, nie wie, że ma kanał do GM-ów. Rzadkie, ale w ważnym momencie sesji.
- **Propozycja:** Dodać do deadPanelNote (lub osobnej linii) "Możesz pisać do GM-ów w komunikatorze. Twoje Truth Bullety przepadły, gdy śmierć stała się znana."
- **Wcześniejszy raport:** EXP-PL-10 (naprawione; brakuje tylko informacji)

#### QL-67 - Moje notatki tylko w jednej przeglądarce: inny komputer albo wyczyszczenie danych - pusto, bez eksportu

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| gracz | Komunikator, notatki, F5, gracz martwy | S | medium | nie |

- **Gdzie:** scripts/messenger-app.mjs:1965-1988; scripts/settings.mjs:1978; docs/dev/v2/LINE-T2c-REPORT.md:218
- **Dowód:** setPrivateNote zapisuje do ustawienia klienta (client), z kluczem świat i użytkownik. Tekst intro uczciwie to mówi (en.json:6743). Zakres client to domyślny wybór, a pytanie do właściciela (client czy user) jest otwarte (LINE-T2c-REPORT.md sekcja 8, pkt 1). Nie ma przycisku eksportu ani kopiowania.
- **Przepływ:** Gracz gra raz z laptopa, raz z PC (albo z innej przeglądarki na Forge): notatki z poprzedniej sesji są niedostępne.
- **Skutek:** Teorie z kilku sesji są rozproszone lub giną. Dotyczy tylko części graczy.
- **Propozycja:** Rozstrzygnąć pytanie właściciela. Jeśli zostaje client, dodać przynajmniej "Pobierz jako .txt" i "Wczytaj".
- **Wcześniejszy raport:** EXP-PL-09 / LINE-T2c-REPORT.md sekcja 8

#### QL-68 - Biały ekran (utrata kontekstu WebGL): gracz nie dostaje nic, GM dostaje fakt bez wskazówki

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Komunikator, notatki, F5, gracz martwy | S | low | tak |

- **Gdzie:** scripts/context-loss.mjs:38-62; lang/en.json:5522; docs/handbooks/gm-handbook.en.md:2025
- **Dowód:** Utrata kontekstu trafia do logu błędów gracza i jako karta do GM-ów: "{name}'s browser lost its drawing context ({scene})." (en.json:5522). Nic nie pokazuje się graczowi, choć interfejs DOM (karty) dalej działa. Podręcznik gracza nie wspomina o białym ekranie (grep white/blank: brak). Plik mówi wprost "It PREVENTS NOTHING and repairs nothing" (:10).
- **Korekta weryfikatora** (waga minor -> nit): Czesciowo obalone: podrecznik GM-a (2025, EN i PL) ma wiersz 'A player's screen went white or blank' konczacy sie 'ask the player to reload the page (F5)'. Brakuje tylko wskazowki na samej karcie i linii w podreczniku gracza. Karta DOM u gracza jest niepewna: gdy padnie proces GPU, cala strona moze byc biala, wiec 'interfejs DOM dalej dziala' nie jest zmierzone.
- **Przepływ:** 1) U gracza pada kontekst GPU i ekran robi się biały (S0-WHITE). 2) Gracz nie wie, co robić. 3) GM widzi kartę bez sugestii działania.
- **Skutek:** Gracz czeka albo pyta głosem. GM musi sam wiedzieć, że pomaga F5.
- **Propozycja:** Na stronie gracza pokazać kartę w DOM "Mapa przestała się rysować - naciśnij F5". Do karty GM-a dodać "poproś o F5". Dodać jedną linię w sekcji 17.17 podręcznika gracza.

#### QL-69 - Interface scale: pole pokazuje mnożnik (1, 0.95), a podpowiedź i handbooki mówią o procentach

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| oba | Ustawienia, naprawy, konsola | S | high | nie |

- **Gdzie:** scripts/settings.mjs:1985-1994 i :4687 (UI_SCALE min 0.25, max 1.4, step 0.05); scripts/settings-window.mjs:208 (stepper z surową wartością); lang/en.json:426-428; player-handbook.en.md:1089
- **Dowód:** Podpowiedź mówi "from 25% to 140%", a w polu stoi 1 albo 0.95. Procent pojawia się tylko w linii pod polem ("On this screen: {total}%"). Krok 0.05 oznacza, że zejście ze 100% na 70% to 6 kliknięć minusa. Efekt widać dopiero po Save.
- **Przepływ:** Gracz chce "80%" i wpisuje 80 w pole. Wartość jest poza zakresem (max 1.4) i zostaje przycięta albo odrzucona przez wholeNumber. Albo klika minus 4 razy i Save, żeby zobaczyć efekt.
- **Skutek:** Drobna dezorientacja przy pierwszym ustawieniu, częsta u graczy na laptopach.
- **Propozycja:** Pokazywać i przyjmować w polu procenty (25-140, krok 5) i przeliczać przy zapisie. Ewentualnie podgląd na żywo bez Save.

#### QL-70 - Okno Repairs mówi językiem kodu w intro i w dwóch wierszach

| Kto | Obszar | Wysiłek | Pewność | Stół |
|---|---|---|---|---|
| GM | Ustawienia, naprawy, konsola | S | high | nie |

- **Gdzie:** lang/en.json:8249 (Repair.intro), DRPG.Repair.reclaim.*, DRPG.Repair.migrate.symptom; scripts/repair-window.mjs:150-152 (label: name)
- **Dowód:** Intro: "Each button runs the console's own repair (game.drpg) ... the console stays the second road". Wiersz reclaim: "A GM opened this world on a build before 1.2.63, which wrote a GM store's old key", a lista wyboru pokazuje wewnętrzne nazwy magazynów (value i label to ten sam handle.name). Objaw migracji: "This world's data looks as it did before an upgrade", czyli nie mówi, po czym to poznać.
- **Przepływ:** GM otwiera Repairs po raz pierwszy i czyta intro o game.drpg, a w wierszu reclaim wersje i "old key".
- **Skutek:** Niewielki: reclaim jest wyszarzony, gdy nie ma czego brać. Mimo to okno zbudowane po to, by ominąć konsolę, tłumaczy się konsolą.
- **Propozycja:** Intro: "Co zrobić, gdy coś stanęło. Każdy przycisk najpierw pyta, potem mówi, co zrobił." Dla reclaim pokazywać przyjazne nazwy magazynów. Dla migracji podać objaw rozpoznawalny przy stole albo odesłać do migrationStatus w raporcie.

## 10 propozycji o najlepszym stosunku zysku do kosztu

Wybór jest moją oceną (opinia): największa oszczędność pracy albo uniknięta strata, przy małym wysiłku i dobrze potwierdzonym fakcie. Wysiłek S/M to szacunek z odczytu kodu, nie wycena.

### Dla GM-ów

| # | Propozycja | Znalezisko | Wysiłek | Dlaczego |
|---|---|---|---|---|
| 1 | Stempel arkusza startowego brać przy starcie sezonu (albo odświeżać, dopóki sezon się nie zaczął), a okno resetu niech pokazuje, do czego wrócą statystyki | QL-01 | S | Jedyna cicha utrata danych w tym audycie; naturalna kolejność z listy kontrolnej ją wywołuje |
| 2 | "End the chapter" w trakcie procesu: wybór pokoju przy "Close the trial" i przekazanie go do `closeTrial` | QL-02 | S | Raz na rozdział, ale bez tego żywi zostają w sali rozpraw, a handbook gracza obiecuje pokój od GM-a |
| 3 | Język: ustawienie świata "domyślny język stołu" czytane, dopóki przeglądarka nie wybrała własnego; język dokumentów seedować z niego, z wierszem na Season checklist i zdaniem w handbooku | QL-04, QL-05 | S | Polski stół płaci za to w każdej przeglądarce i przy każdym nowym urządzeniu; dokumenty po cichu wychodzą po angielsku |
| 4 | Przy "Start it" (Eclipse) i przejściu pory dnia wiersz "Czeka na decyzję: n kart", jak już jest przy starcie rozprawy | QL-17 | S | Wzorzec istnieje (`trial-floor-ui.mjs:233-235`), wystarczy go powtórzyć |
| 5 | "Body found" z okna po incydencie: wstępnie wypełnić pokój i ofiarę | QL-19 | S | Dane są w stanie okna; dziś GM wybiera je drugi raz |
| 6 | Konsola procesu: "Skip the summary" zamiast martwego punktu bez wysłania podsumowania; okno głosowania zostaje otwarte po Send, a "Close and count" jest w konsoli (nadal niedomyślne) | QL-27, QL-28 | S | Dwa miejsca, gdzie GM musi znać obejście albo otwierać to samo okno dwa razy |

### Dla graczy

| # | Propozycja | Znalezisko | Wysiłek | Dlaczego |
|---|---|---|---|---|
| 7 | Gdy okno rzutu jest zablokowane i nie ma w nim żadnego wyboru (bez Calla, Resolve, Talentu, Loaded Die), rzucać bez niego | QL-03 | M | Jedno puste kliknięcie przy każdej akcji, dwa przy Pick the Lock i Tail. Trzeba sprawdzić przy stole drogę rzutu przez GM-a, stąd M i pewność medium |
| 8 | Komunikator: przewijać na dół tylko, gdy log był przy dole; inaczej "Nowe wiadomości" | QL-39 | S | Codzienne, a poprawka jest kilkulinijkowa |
| 9 | F5 w trakcie czekania na Observe: oddać akcję na głównym GM-ie albo zmienić tekst karty i dać GM-owi przycisk zwrotu | QL-41 | S-M | Dziś gracz traci akcję i rzut, a karta mówi "You can ask again" |
| 10 | Propozycja projektu: sprawdzać nazwę tym samym strażnikiem co opis, zamiast zamykać okno i gubić opis | QL-35 | S | Strażnik już jest (`guardDescription`), brakuje go dla jednego pola |

Tuż za dziesiątką: okno "Your turn" wracające co 20 s przez całą turę, także przez 300 s Closing Argument (QL-31, M), oraz pytanie "Replace it?" przy poprawce literówki w motywie, które zeruje stan i zgłoszenie (QL-07, S).

## Odrzucone przy weryfikacji

- **"Na The Forge sprawa przygotowana przez jednego GM-a nie dociera do drugiego bez Back up i Restore"** (zgłoszone jako major). Duplikat FORGE-01 (`docs/dev/v2/F3-forge-S0.md:25`), obsłużony w T4 (`docs/dev/v2/LINE-T4-REPORT.md:37`, R9223-R9225: stan "host", karta pustego planera, `offerFileAtSession`). Otwarte zostaje tylko pytanie do właściciela o zapis przez źródło forgevtt.

## Czego nie dało się sprawdzić

- **Prawdziwy stół.** Nic nie było uruchamiane na Foundry v14 ani na The Forge. Liczby kliknięć i okien to odczyt handlerów i stopek, nie pomiar; nie wiem, jak okna nakładają się na siebie, gdzie się otwierają ponownie (konsola procesu, "Your turn") ani ile trwają przejścia kurtyny i sceny. 20 znalezisk ma `needsTable: true`.
- **Harness.** Nie uruchamiałem go (jsdom nie ma layoutu, a konto jest blisko limitu), więc żaden przepływ nie został przejechany w całości przez cztery klienty.
- **Czasy oczekiwania.** Runda "The players first" przy prawdziwym stole (LIVE-E37-02), rzut losowany przez głównego GM-a (`DRAW_SIGN_MS`, odpowiedź do 30 s), okna opisu Remnantów i karty statystyk w walce przy 4 graczach i 2 GM-ach.
- **Szum powiadomień.** Ile kart naprawdę trafia do rogu GM-a w zwykłej porze dnia (od tego zależy, czy karta prośby chowa się pod "+N" - QL-13), i ile ze 156 miejsc `whisperToGms` odzywa się w typowej sesji.
- **Zachowanie Foundry v14.** `SettingsConfig.reloadConfirm({ world: true })` (kto dostaje pytanie, LIVE-E49-02), OWNER twórcy na aktorze Monokumy przy 2 GM-ach (QL-11), dwuklik własnego tokenu przy ukrytym sidebarze gracza (QL-38), tooltipy powodów na ekranach dotykowych.
- **Obszary przejrzane pobieżnie.** Final Trial (`mastermind.mjs`), strefy procesu (Straw Poll, Logic Dive, Scrum), Observe/Analyze/Palm/Tamper/Hide/Dash/Keep Watch i Hope Calle bez pełnego liczenia kroków, `migrate.mjs` po stronie klienta, gracz w innej scenie, Monocub, `foundry-windows.mjs`, polska wersja tekstów ustawień poza Language i documentLanguage, pełna lista ok. 480 funkcji `game.drpg`.
- **Wcześniejsze raporty.** Ścieżek drugiego GM-a z TRIAGE-3 (DAY-03/04, MURDER-05..12, INV-01..12) nie sprawdzałem ponownie co do zachowania - tylko znaczniki w kodzie. Zamknięte i niepowtarzane: EXP-GM-09, CTL-34, CTL-60; nadal otwarte i wspomniane: FORGE-01 (pytanie o forgevtt), EXP-GM-05 (częściowo w QL-16), PANEL-01 po stronie gracza (QL-48).

## Metoda

Siedmiu audytorów obszarowych czytało kod UI, `lang/`, handbooki i wcześniejsze raporty (F1-blind-gm, F1-blind-player, F3-forge-*, TRIAGE-3, LINE-T*-REPORT), licząc kroki z handlerów. Każdą listę dostał potem osobny weryfikator z poleceniem obalenia: otwierał wskazane linie, szukał funkcji rzekomo brakującej gdzie indziej, porównywał z handbookami i decyzjami właściciela. 41 znalezisk potwierdził bez zmian, 29 skorygował (15 z obniżeniem wagi, żadnego z podwyższeniem), 1 odrzucił. Pięć znalezisk major sprawdziłem jeszcze sam w kodzie (`character.mjs:119, 139-162`, `chapter.mjs:832-842`, `settings.mjs:1797-1834`, `i18n.mjs:135-149`, `action-pipeline.mjs:267`). Nie zmieniłem niczego w `scripts/`, `styles/`, `lang/`, `module.json` ani w handbookach.
