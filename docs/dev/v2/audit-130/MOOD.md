# Audyt klimatu i dramaturgii - Danganronpa RPG 1.2.130

Wersja: 1.2.130 (main, 18aa599c). Data: 28.11.2026. Zakres: czy moduł buduje napięcie i klimat gatunku przy stole - nie poprawność ani wygoda (inne audyty). Dane maszynowe: `MOOD.json` obok.

## Podsumowanie

Moduł ma bardzo dobry szkielet dramaturgiczny: jeden silnik sekwencji pełnoekranowych (tablica dnia, wejście i wyjście z Class Trial, cut-in werdyktu, podsumowanie sprawy), kierunkowe gesty kurtyny witrażowej, ciszę zamiast muzyki po odkryciu ciała i konsekwentną tajność (muzyka morderstwa tylko u uczestników, śmierć niewidoczna do ogłoszenia). Tam, gdzie jest sekwencja, moment ma wagę - zrzuty tablicy dnia, tytułu CLASS TRIAL i werdyktu w 1920x1080 wyglądają spójnie i w duchu gatunku w obu motywach. Słabe miejsca są gdzie indziej: dwa szczyty gatunku nie mają własnego beatu (egzekucja to jedna karta w rogu, Objection to karta z cicho dopisywanym dowodem), a karta werdyktu w rogu zdradza wynik, zanim cut-in dojdzie do stempla. Ogłoszenie Monokumy z okna GM-a wygląda jak systemowa informacja, a przy zasadzie, że moduł nie mówi głosem Monokumy (V2/DB1), to jedyny kanał tego głosu. Wiele kart w kluczowych momentach kończy się zdaniami reguł albo nawigacji po UI ("Wszystkie tokeny stoją teraz w pokoju z ciałem", "Moduł niczego nie zabiera", "It is in your inventory"). Moduł nie ma żadnego audio i nie podpowiada, które z ok. 70 slotów są kluczowe, więc bez pracy GM-a cała staranna synchronizacja dźwięku nie działa. Nie znalazłem blokera; 5 znalezisk major, 14 minor, 7 nit. Wszystkie dotyczą odbioru, więc wiele trzeba potwierdzić przy prawdziwym stole.

## Metoda

- Kod prezentacji przeczytany w trzech równoległych przeglądach (dzień, Eclipse, Monokuma i cele; morderstwo, ciało, śmierć i Investigation; Class Trial) oraz przeze mnie: `sequence.mjs`, `transitions.mjs`, `sfx.mjs`, `music-states.mjs`, katalog `SFX_EVENTS` w `config.mjs`, CSS sekwencji i Eclipse, handbook GM-a §4, §8, §12-§17, `docs/text-style.md`, `docs/glossary.json`. Najmocniejsze twierdzenia przeglądów sprawdziłem w kodzie (egzekucja, karta werdyktu, ogłoszenie Monokumy, Mastermind, motive, czaszka, zamykanie debaty, teksty PL). Przegląd Class Trial nie przeczytał w całości kilku plików (trial-scene, trial-modes, trial-speakers, case-trial, trial-floor-ui, level-up) - przeczytał ich części; to ograniczenie zakresu.
- Prawdziwy render: `audit/glass-harness.html` w Chromium (Playwright z `audit/harness`), 1920x1080, motyw Stained Glass i Monokuma Legacy, PL i EN. Na stronie harnessu wstawiłem tablicę dnia i cut-in werdyktu prawdziwymi funkcjami `sequence.mjs` (`dayBoardElement`, `verdictBoardElement`) z prawdziwymi tekstami z `lang/`; tytuł wejścia do Class Trial odtworzyłem jego klasami CSS w wariancie "lids" (na desku pod Stained Glass prawdziwa kurtyna to szyby, nie powieki). To kadry nieruchome: animacji, czasu i dźwięku nie da się tak ocenić.
- Harness jsdom nie był użyty do wniosków o odbiorze (nie ma layoutu, dźwięku ani animacji).
- Fakt (co robi kod, z `plik:linia`) oddzielam od opinii o odbiorze; opinie są oznaczone w znaleziskach jako "Wpływ (opinia)".

## Zalety - co już działa dramaturgicznie

- **Tablica dnia z pamięcią o zmarłych.** Pełnoekranowa tablica 'Dzień N' / 'Koniec dnia N': rozdział, pora, licznik 'Przy życiu: 5/6', twarze obsady wjeżdżające co 140 ms, zmarli wyszarzeni na swoim miejscu z dopiskiem 'pamiętamy', nigdy przekreśleni, potem 'NASTRÓJ SZKOŁY' i ogłoszenie poranne. To najmocniejszy rytuał dnia: licznik żywych i szare twarze robią więcej niż każdy tekst. (`scripts/sequence.mjs:957-994, SEQUENCE_TIMES.dayStart :75; zrzuty 1920x1080 obu motywów, PL i EN`)
- **Nastrój szkoły jako miernik grozy.** Jedno słowo (Spokój / Niepokój / Na krawędzi) liczone z Hope i Despair, bez liczb. Gracz czuje trend, nie widzi matematyki. (`scripts/sequence.mjs:1127-1134; lang pl DRPG.Sequence.mood.*`)
- **Cut-in werdyktu.** Pasek, portret skazanego, 'GŁOSY POLICZONE' wiersz po wierszu z paskami i progiem większości, potem stempel 'WINNY' / 'NIEWINNY' w 1.7 s na dźwięku. Przy błędnym werdykcie stempel 'NIEWINNY' ląduje na portrecie niewinnie skazanego - mocny, gorzki obraz. Czytelny w obu motywach. (`scripts/sequence.mjs:742-797, SEQUENCE_TIMES.verdictCut :86; zrzuty verdictGuilty/verdictWrong`)
- **Wejście i wyjście z Class Trial.** Kurtyna się zamyka, tytuł 'CLASS TRIAL' na różowym pasku z podtytułem 'Rozdział N · Wszyscy do sali rozpraw' ląduje w 1.4 s z dźwiękiem, kurtyna czeka, aż przeglądarka narysuje salę (do 15 s), więc nikt nie widzi przeskoku sceny. Wyjście lustrzane: 'KONIEC ROZPRAWY'. Tytuł stoi nad oknami, kurtyna pod nimi. (`scripts/sequence.mjs:66-71, 319, 392-401, 497-505; zrzut title-glass-pl`)
- **Ciało: cisza zamiast muzyki.** Stan muzyki 'A body has been found' domyślnie jest ciszą: to, co grało, zostaje wstrzymane (nie zatrzymane), więc popołudnie wraca od miejsca, gdzie stanęło. Do tego migotanie szwów kurtyny 4 razy co 450 ms na każdym ekranie, dźwięk odkrycia i wyśrodkowana karta 'ZNALEZIONO CIAŁO'. To bardzo dobra decyzja dramaturgiczna. (`scripts/music-states.mjs:245-262; scripts/transitions.mjs:46, 235-251; scripts/body.mjs:365-387`)
- **GM decyduje o ogłoszeniu ciała.** Dwóch świadków nie uruchamia niczego automatycznie: GM dostaje okno 'Ogłosić znalezienie teraz?' z domyślnym 'Jeszcze nie'. Samotny znalazca dowiaduje się prywatnie. Automatyka nie zabiera GM-owi momentu. (`scripts/body.mjs:885-887, 1060-1087; incident-store.mjs:1425-1431`)
- **Muzyka morderstwa tylko dla uczestników.** Utwór morderstwa gra wyłącznie w przeglądarkach uczestników i GM-ów, ten sam utwór dla wszystkich w jednym zabójstwie; postronni słyszą popołudnie jak dotąd. Napięcie bez zdradzania zbrodni reszcie stołu. (`scripts/murder-music.mjs:85-95, 142-202; scripts/music-states.mjs:150-176 (komentarz do wiersza murder)`)
- **Śmierć ofiary: szarzenie witraży.** Na ekranie ofiary witraż szarzeje w 5 falach (0-2400 ms), krawędzie migoczą, ekran zostaje szary; osobny dźwięk 'Death fade' tylko dla niej. Pod Legacy 4 grupy. Reszta stołu nie wie nic do odkrycia ciała. (`scripts/death-fade.mjs:21-90; scripts/spectator-dead.mjs:497-508`)
- **Gramatyka wejścia dowodu.** Karty dowodów nie pojawiają się, tylko wjeżdżają z boku z przestrzeleniem i twardym zatrzymaniem; dwie mogą stać obok siebie, żeby Objection odpowiadało prezentacji. Karta Objection stoi nad wszystkimi oknami, dopóki ktoś jej nie dotknie. (`scripts/popup.mjs:1069-1088, 1178-1197, 720-732`)
- **Karta do głosowania.** 'Kto to zrobił?' / 'Kto to zrobił?' bez zaznaczonej domyślnie odpowiedzi ('a pre-selected ballot is a vote nobody cast'), 'Twój głos idzie tylko do GM-ów', a GM widzi wynik pierwszy i sam decyduje 'Ogłoś' albo 'Jeszcze nie'. (`scripts/vote.mjs:852-941; scripts/trial-floor-ui.mjs:2160-2179`)
- **Błędny werdykt ma zęby i zostaje tajny.** Anonimowa karta 'New Killing Game Rule', odłożony Level Up Blackened (nikt nie widzi skoku maksimów), Monocuby dostają 'Sprawca chodzi wolno...'. Podsumowanie sprawy przy błędnym głosie ukrywa rozwiązanie. (`scripts/verdict.mjs:394-440, 1008-1018; scripts/level-up.mjs:1180-1192; scripts/sequence.mjs:860`)
- **Kierunek gestu kurtyny.** Każda zmiana ma swój gest: godzina naprzód od góry, nowy dzień od dołu, Eclipse od środka na zewnątrz w fiolecie, Investigation sześcioma błyskami szyb w nierównych odstępach (z limitem 3 błysków na sekundę). Mapa przygasa przy Eclipse (brightness 0.45). (`scripts/transitions.mjs:43-94; styles/danganronpa.css:1725-1727; styles/stained-glass.css:283-284`)
- **Dobre zdania świata.** 'Gasną światła.' (Eclipse), 'Coś tu nie gra' (rzut ofiary pułapki), 'Ktoś próbował cię zabić, ale mu się nie udało.', 'Nigdy nie mówisz żywym tego, co wiedzą tylko zmarli' (zasada Monocuba), 'This is the last Class Trial. Everything the students have been told about this place is on trial, and so is whoever told them.' (Final Trial), PL '{name} nie żyje. Ciało leży w pokoju {room}.' (`lang/en.json, lang/pl.json; scripts/eclipse.mjs:369-378; scripts/murder-rules.mjs:747, 4748; scripts/monocub.mjs:515-541; scripts/mastermind.mjs:480-485`)
- **Szacunek dla ograniczeń stołu.** Każda sekwencja ma kadr nieruchomy tej samej długości pod reduced motion (zamiast znikać), Esc ją kończy na danym ekranie, przełącznik stołu 'Full-screen sequences', a spóźniona przeglądarka w ciągu 10 minut dogrywa ostatnią sekwencję. Dźwięki przed pierwszym kliknięciem są porzucane, a nie kolejkowane, więc nie ma salwy sześciu dźwięków naraz. (`scripts/sequence.mjs:1-44, 183-289, 1245-1286; scripts/sfx.mjs:55-70`)

## Kluczowe momenty

| Moment | Co jest (fakt) | Ocena (opinia) | Propozycja |
| --- | --- | --- | --- |
| Początek dnia | Tablica pełnoekranowa 5.35 s: dzień, rozdział, pora, żywi/wszyscy, twarze (zmarli szarzy, "pamiętamy"), nastrój szkoły, ogłoszenie poranne; dźwięk dayStart od razu; Esc pomija; kadr nieruchomy pod reduced motion (`sequence.mjs:75, 957-994`) | Najmocniejszy rytuał modułu. Linia poranna kruche miejsce (MD-10); przy Morning Eclipse za dużo naraz (MD-11) | Pole linii porannej przy przejściu do Morning i karta z nią po tablicy; kolejka zamiast stosu |
| Zmiana pory dnia | Obrót kurtyny (Stained Glass) 1150 ms, karta pory w rogu z "Rozdział · Dzień · Sesja" i bilansem, bez dźwięku z decyzji właściciela (`transitions.mjs:27, 90-94`; `clock.mjs:968-1016`) | Gest kurtyny dobry; karta to księgowość (MD-12) | Jedno zdanie świata, bilans drobnym drukiem |
| Ogłoszenia Monokumy (okno GM-a) | Karta z glifem circle-info w rogu, bez dźwięku; do pokoju i ucznia przez DM komunikatora (`announce.mjs:70-107`) | Głos gospodarza gry wygląda jak notka systemowa (MD-04) | Własny baner, slot SFX, opcja wyśrodkowania i pełnego ekranu, pokój jako karta w pokoju |
| Zapadanie Eclipse | Kurtyna od środka w fiolecie 1400 ms, mapa przygasa (brightness 0.45), dźwięk eclipseStart, karta "Gasną światła." z regułami, szept z przejściami, stan muzyki eclipse (`transitions.mjs:76`; `danganronpa.css:1725`; `eclipse.mjs:369-391`) | Dobry gest i pierwsze zdanie, potem reguły w tej samej karcie (MD-12) | Reguły tylko w szepcie |
| Powrót świateł | Kurtyna do środka 1400 ms, dźwięk eclipseEnd na karcie pory dnia, bez własnych słów (`eclipse.mjs:524-534`) | Brak beatu tekstowego; przy Nocy tablica końca dnia daje wagę | "Światła wracają." jako pierwsza linia |
| Morderstwo i rzut otwarcia | GM otwiera z okna, reszta automatycznie; prywatne tytuły ("Coś tu nie gra"), wynik na środku ekranu uczestników, muzyka morderstwa tylko u nich; każda tura na środku do zamknięcia (`murder-rules.mjs:686-747, 4594-4664`; `murder-music.mjs`) | Tajność i napięcie bardzo dobre; tury i powtarzane zdanie o Hope zamieniają walkę w klikanie (MD-18, MD-19) | Jedna karta na incydent, reguły raz |
| Śmierć ucznia | U ofiary szarzenie witraży 3.6 s i Death fade; potem karta "Ofiara nie żyje. Zabójca jest Blackened."; postronni nic nie wiedzą (`death-fade.mjs:39-90`; `murder-rules.mjs:3123`) | Szarzenie najlepszym beatem śmierci; tekst po nim jak rejestr (MD-13) | Linia dla ofiary w 2. osobie, bez reguł |
| Co widzi martwy | Spectator: od razu wszystkie odkryte pokoje, tokeny, projekty (także tajne), bez czatu; zaproszenie do Monocubów z mocną zasadą (`spectator.mjs:79-108`; `monocub.mjs:515-541`) | Brak zdania, które wprowadza w nową rolę (MD-14) | Karta lub plansza "teraz patrzysz" |
| Odkrycie ciała | Prywatne powiadomienia znalazców, okno GM-a z domyślnym "Jeszcze nie", migotanie kurtyny 4x co 450 ms, zebranie wszystkich, wyśrodkowana karta "ZNALEZIONO CIAŁO", dźwięk, cisza w muzyce, potem tablice dnia (`body.mjs:248-418`; `transitions.mjs:235-251`) | Bardzo dobrze zbudowane; karta kończy się samouczkiem i "tokenami" (MD-06, MD-07) | Skrócić do zdań świata |
| Investigation | Sześć błysków szyb z dźwiękiem w nierównych odstępach do 2.4 s, stan muzyki search, karta w rogu; Observe i Analyze z wyśrodkowanymi wynikami i dźwiękami (`transitions.mjs:43, 218-227`; `observe.mjs`; `analyze.mjs`) | Wizualnie mocny start, suchy podpis (MD-25) | Zdanie świata na karcie |
| Wejście do Class Trial | Kurtyna się zamyka, "CLASS TRIAL" w 1.4 s z dźwiękiem, czeka na scenę sali do 15 s, otwiera się do 3.4 s; karta w rogu (`sequence.mjs:66-71, 522-640`) | Mocne, spójne z gatunkiem (zrzut title-glass-pl) | - |
| Debata, Objection, Truth Bullets | Present: karta dowodu wjeżdża z przestrzeleniem i dźwiękiem; Objection: mały przycisk, karta "OBJECTION!" dwa razy, dowód dopisany cicho, rebuttal bez karty; GM otwiera debatę po każdej wymianie (`trial.mjs:1094-1194`; `floor-machine.mjs:440-442`) | Present działa; Objection bez własnego beatu (MD-03), tempo GM-a (MD-20, MD-21) | Krótki cut-in Objection, dowód jako wejście karty |
| Głosowanie | Karta "GŁOSOWANIE OTWARTE" z dźwiękiem, okno "Kto to zrobił?" bez domyślnej odpowiedzi, GM widzi wynik pierwszy i ogłasza (`vote.mjs:512-941`; `trial-floor-ui.mjs:2160-2179`) | Dobre; GM trzyma tempo liczenia | - |
| Ogłoszenie werdyktu | Karta "WERDYKT" w rogu z "Klasa trafiła/się pomyliła" i cut-in 3.7 s ze stemplem w 1.7 s (`verdict.mjs:781-799`; `sequence.mjs:763-797`) | Cut-in bardzo dobry, ale karta w rogu zdradza wynik (MD-02); brak stanu muzyki po werdykcie (MD-08) | Wstrzymać powiadomienie do końca cut-inu |
| Egzekucja | Przy End the trial: ciche zabicie, jedna karta "EGZEKUCJA" z dźwiękiem, szept "Twoja postać nie żyje", od razu kurtyna wyjścia i dźwięk trialClose (`trial-progress.mjs:258-332`; `trial-floor-ui.mjs:711-745`) | Szczyt gatunku zredukowany do notki (MD-01) | Własna sekwencja egzekucji i cisza przed wyjściem |
| Koniec rozdziału | Kurtyna "KONIEC ROZPRAWY", obie tablice dnia po kolei, karta "Rozdział N się zaczyna" z listą co zostaje (`transitions.mjs:211-221`; `chapter.mjs:902-929`) | Zamknięcie niesie kurtyna i tablice; karta graczy jak różnica inwentarza | Zdanie świata na karcie, lista niżej |
| Cele graczy | Monokuma Motive: karta z banerem i dźwiękiem, ukryty wariant "nikt nie wie, co mówi", termin; Personal/Relationship: szept "zajrzyj do zakładki" (`rules.mjs:179-325`; `motives.mjs:270`) | Ukryty Motive dobry; meta-zdanie na terminie (MD-09); cele osobiste bez ujawnienia (MD-15) | Treść celu w prywatnej karcie |
| Mastermind i Final Trial | Gracz Masterminda nie dostaje widocznej wiadomości; karta Final Trial bez dźwięku (`mastermind.mjs:202-214, 480-485`) | Moment obsadzenia pusty (MD-16), kulminacja cicha (MD-17) | Prywatna karta, dźwięk i sekwencja |

## Znaleziska według wagi

### Blocker

Brak.

### Major

#### MD-01 - Egzekucja to jedna karta w rogu, bez sekwencji, a zaraz po niej kurtyna i drugi dźwięk

- **Obszar:** Class Trial: egzekucja
- **Gdzie:** `scripts/trial-progress.mjs:258-261, 310-332; scripts/trial-floor-ui.mjs:711-745; scripts/sequence.mjs:66-87; scripts/music-states.mjs:150-264`
- **Dowód (fakt):** Egzekucja dzieje się przy 'End the trial': killCharacter(..., silent: true) bez szarzenia i bez dźwięku śmierci, potem jedna publiczna karta 'EGZEKUCJA' / '{name} ginie w egzekucji.' z dźwiękiem 'execution' oraz szept do skazanego 'Wyrok wykonano na tobie, {name}. Twoja postać nie żyje.'. W SEQUENCE_TIMES nie ma sekwencji egzekucji, w MUSIC_STATES nie ma stanu dla werdyktu ani egzekucji. W tym samym naciśnięciu idą: setClock(dailyLife), kurtyna 'KONIEC ROZPRAWY' i karta 'The trial is over' z dźwiękiem 'trialClose'.
- **Jak odtworzyć:** Werdykt 'They got it right', potem 'End the trial' i wybór pokoju.
- **Wpływ (opinia):** Najważniejszy moment gatunku trwa tyle, co notka w rogu, a jego dźwięk może nałożyć się na 'trialClose' i kurtynę wyjścia. Skazany gracz dostaje zdanie techniczne ('Twoja postać nie żyje').
- **Propozycja:** Dodać własną, krótką sekwencję egzekucji na silniku sequence.mjs (np. portret skazanego, pasek 'EGZEKUCJA', powolne szarzenie jak death-fade, 4-6 s, Esc i reduced motion jak reszta), z wierszem stanu muzyki 'execution' (domyślnie cisza) i dopiero po niej kurtynę wyjścia (onEnd już istnieje). Szept do skazanego napisać w drugiej osobie, w tonie świata, bez słowa 'postać'. Nie kopiować egzekucji z gier serii - własny, prosty motyw (np. zgaszenie witrażu skazanego).
- **Nakład:** M · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-02 - Karta werdyktu w rogu zdradza wynik, zanim cut-in dojdzie do stempla

- **Obszar:** Class Trial: werdykt
- **Gdzie:** `scripts/verdict.mjs:781-799; scripts/sequence.mjs:86, 790-797; styles/danganronpa.css:18149; scripts/popup.mjs:1485-1500`
- **Dowód (fakt):** postVerdictCard publikuje kartę 'WERDYKT' z linią 'Klasa trafiła.' / 'Klasa się pomyliła.'; ta sama karta uruchamia cut-in (stempel w 1700 ms). popup.mjs nie wyłącza powiadomienia dla kart z flagą verdictCut, a 'body[data-drpg-sequence] #drpg-popups { z-index: 99990 }' stawia stos powiadomień nad warstwą sekwencji (99980). Wynik jest więc czytelny od 0 ms w rogu i w logu czatu.
- **Jak odtworzyć:** Werdykt w oknie GM-a; obserwować róg ekranu gracza podczas cut-inu.
- **Wpływ (opinia):** Budowa napięcia w cut-inie (głosy, potem stempel) traci sens, jeśli wynik stoi w rogu od pierwszej klatki.
- **Propozycja:** Dla karty z flagą verdictCut nie podnosić powiadomienia, dopóki cut-in gra (albo w ogóle - cut-in i log czatu wystarczą), a do logu wpuścić ją po stemplu. Linię 'Klasa trafiła / się pomyliła' zostawić tylko w cut-inie i w logu.
- **Nakład:** S · **pewność:** medium · **do sprawdzenia przy stole:** tak

#### MD-03 - Objection nie ma własnego beatu: karta, podwójny napis, cichy dowód, brak karty rebuttalu

- **Obszar:** Class Trial: debata i Objection
- **Gdzie:** `scripts/trial.mjs:581, 658, 721-730, 1094-1194, 1474-1525; scripts/hud.mjs:1515-1526; scripts/floor-machine.mjs:440; scripts/popup.mjs:1189-1190`
- **Dowód (fakt):** Przycisk OBJECTION! to 30-pikselowy przycisk z glifem dłoni na kafelku głosu. Karta wjeżdża z boku (420 ms) i ma 'OBJECTION!' w tytule i w banerze. Najpierw 'Czeka na Truth Bullet.', a do 30 s później dowód jest dopisywany w tej samej karcie bez animacji. Rebuttal (120 s) zaczyna się samym dźwiękiem, bez karty; oskarżony nie dostaje żadnej osobistej wiadomości. Objector w ok. 30 s widzi 4 powierzchnie: kartę, szept z ceną, okno wyboru z regułami ('what you paid does not come back') i 'Finish your turn now?'.
- **Jak odtworzyć:** Otworzyć debatę, nacisnąć OBJECTION!, wybrać Truth Bullet.
- **Wpływ (opinia):** Najbardziej rozpoznawalny moment debaty jest wizualnie słabszy niż przejście pory dnia; dowód, który powinien 'uderzyć', pojawia się po cichu.
- **Propozycja:** Krótki cut-in Objection (ok. 1 s, pasek z nazwiskiem objectora, dźwięk 'objection' na nim) na istniejącym silniku; dowód po wyborze jako osobne 'wejście' karty (ta sama gramatyka co Present), nie przepisanie treści; jedna linia do oskarżonego ('{objector} podważa twoje słowa'); w oknie wyboru zostawić wybór i licznik, reguły zwinąć. Usunąć powtórzony napis z tytułu albo z banera.
- **Nakład:** M · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-04 - Ogłoszenie Monokumy z okna GM-a wygląda i brzmi jak systemowa informacja

- **Obszar:** Ogłoszenia Monokumy
- **Gdzie:** `scripts/announce.mjs:70-107; scripts/config.mjs:5394-5790 (SFX_EVENTS)`
- **Dowód (fakt):** Do całej szkoły: zwykła karta czatu z glifem 'circle-info', tytuł 'Ogłoszenie Monokumy', w rogu, bez dźwięku (w katalogu SFX nie ma slotu na ogłoszenie; 'publicAnnouncement' to zgromadzenie). Do pokoju albo ucznia: karta w prywatnym wątku DM komunikatora, z jego zwykłym dźwiękiem wiadomości. Brak podglądu, wyśrodkowania, portretu, planowania.
- **Jak odtworzyć:** Panel GM-a > Announcement > tekst > Do całej szkoły > Ogłoś.
- **Wpływ (opinia):** To główne narzędzie, którym GM daje Monokumie głos (moduł z zasady V2/DB1 nie ma własnych kwestii Monokumy), a ląduje wśród powiadomień o refundach i akcjach.
- **Propozycja:** Nowy slot SFX 'Ogłoszenie Monokumy' (domyślnie pusty jak reszta); karta z własnym banerem i kolorem (jak karta ciała czy Motive), opcja 'wyśrodkuj' (CENTRED_NOTICES) i opcja 'na pełny ekran' na silniku tablic (jedna linia tekstu, 4-6 s); ogłoszenie do pokoju jako karta w pokoju (jak gatherBody), nie w DM. Głos zostaje GM-a, więc zasada V2 nie jest naruszona.
- **Nakład:** M · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-05 - Bez plików GM-a moduł jest niemy, a nic nie mówi, które z ok. 70 slotów są kluczowe

- **Obszar:** Dźwięk i muzyka
- **Gdzie:** `scripts/config.mjs:5394-5790; scripts/sfx.mjs:29-41; docs/handbooks/gm-handbook.en.md:1753-1800`
- **Dowód (fakt):** Moduł świadomie nie zawiera audio (sfx.mjs reguła 1, handbook 17). Katalog SFX_EVENTS ma ok. 70 zdarzeń w 6 kategoriach, każde puste; 'Music follows the game state' jest domyślnie wyłączone. Handbook opisuje wszystkie sloty równorzędnie i nie wskazuje minimum.
- **Jak odtworzyć:** Świeży świat: żadna z kluczowych scen (ciało, Class Trial, werdykt, egzekucja) nie ma dźwięku.
- **Wpływ (opinia):** Cała praca nad rytmem dźwięku (stempel w 1.7 s, dźwięk tytułu w 1.4 s, cisza po ciele) działa dopiero po ręcznym uzupełnieniu; GM łatwo skończy z kliknięciami okien zamiast z dźwiękiem ciała.
- **Propozycja:** Bez dodawania plików: w handbooku i w Season setup krok 'Minimum dźwięku' z listą ok. 10 slotów o największym efekcie (bodyFound, trialStart, objection, verdictCut, execution, eclipseStart, eclipseEnd, dayStart, death/deathFade, voteOpen) i 4 stanów muzyki (time.*, eclipse, trial.discussion, search); w oknie Effects filtr 'kluczowe'. Rozważyć włączenie 'Music follows the game state' po zmapowaniu pierwszej playlisty.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

### Minor

#### MD-06 - Karta odkrycia ciała kończy się samouczkiem, a polska wersja mówi o tokenach

- **Obszar:** Odkrycie ciała
- **Gdzie:** `scripts/body.mjs:365-387; lang/pl.json:3748 (DRPG.Chapter.bodyCalled); lang/en.json DRPG.Chapter.bodyFound*`
- **Dowód (fakt):** Po banerze 'ZNALEZIONO CIAŁO' i mocnym '{name} nie żyje. Ciało leży w pokoju {room}.' karta ciągnie: 'Wszystkie tokeny stoją teraz w pokoju z ciałem. Investigation jeszcze nie trwa. Rozpocznie je GM.' (EN: 'Everyone is gathered... Once it starts, Observe and Analyze turn up Truth Bullets for the trial, and the GM ends it by starting the Class Trial.').
- **Jak odtworzyć:** Ogłosić ciało.
- **Wpływ (opinia):** Najmocniejsza karta gry kończy się instrukcją obsługi i słowem 'tokeny', które wyrywa z fikcji.
- **Propozycja:** Zostawić baner i zdanie o ciele; resztę skrócić do jednego zdania w świecie ('Wszyscy zbierają się przy ciele.' / 'Everyone gathers by the body.'), a wyjaśnienie Investigation przenieść do karty startu Investigation albo do handbooka.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-08 - Werdykt nie ma stanu muzyki, a po nim wraca zwykła muzyka dyskusji

- **Obszar:** Dźwięk i muzyka: Class Trial
- **Gdzie:** `scripts/music-states.mjs:105-114, 150-264`
- **Dowód (fakt):** Muzyka głosowania kończy się przy verdictApplied, a lista stanów nie ma wiersza dla werdyktu, egzekucji ani końca rozdziału, więc między werdyktem a 'End the trial' gra znowu 'trial.discussion'.
- **Jak odtworzyć:** Zmapować playlisty trial.vote i trial.discussion, wydać werdykt.
- **Wpływ (opinia):** Ostatnie słowa skazanego (handbook na nie pozwala) idą pod tę samą muzykę co zwykła dyskusja.
- **Propozycja:** Wiersz 'trial.sentence' od werdyktu do końca procesu (domyślnie cisza, jak bodyFound) i opcjonalny 'chapter.end'.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-09 - Motive Monokumy: meta-zdanie na karcie terminu, 2-3 karty na jeden ruch, ciche wycofanie

- **Obszar:** Monokuma Motive
- **Gdzie:** `scripts/rules.mjs:145-156, 179-205, 310-325; scripts/calls.mjs:533-541; scripts/despair.mjs:237-239; lang en DRPG.Motive.dueNote`
- **Dowód (fakt):** Karta 'TERMIN MONOKUMA MOTIVE MINĄŁ' kończy się zdaniem dla graczy 'Karę Monokuma wykonuje ręcznie. Moduł niczego nie zabiera.'. Ustawienie motive daje kartę motive, a po niej paragon Despair Call z tekstem reguły i '{name} spent 6 Despair', gdzie {name} to nazwa konta GM-a, jeśli pula nie ma własnej etykiety. Wycofanie ('Wycofano Motive...') nie ma dźwięku, choć podpowiedź slotu 'motive' mówi, że gra też przy wycofaniu.
- **Jak odtworzyć:** Despair Call Monokuma Motive z terminem 1; przesunąć porę dnia.
- **Wpływ (opinia):** Groźba Monokumy gaśnie na zdaniu 'moduł niczego nie zabiera'; nazwa konta GM-a w fikcji łamie iluzję.
- **Propozycja:** dueNote pokazać tylko GM-om (szept), graczom zostawić żądanie i karę; paragon Despair Call dla motive złożyć z kartą motive w jedną; domyślna etykieta puli 'Monokuma', nie nazwa konta; dodać sfx do karty wycofania albo poprawić hint slotu.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-10 - Ogłoszenie poranne: pisane w Edit campaign, widoczne ok. 3 s i nie do odczytania później

- **Obszar:** Początek dnia
- **Gdzie:** `scripts/gm-campaign.mjs:30; scripts/gm-stores.mjs (morningLine); scripts/sequence.mjs:75, 973, 1046-1051, 1188-1192; scripts/transitions.mjs:221`
- **Dowód (fakt):** Pole na linię poranną jest tylko w Edit campaign (i Season setup / API), nie w oknie Next ani Eclipse. Linia stoi na tablicy od 1800 do 4900 ms, Esc ją pomija, przy wyłączonych sekwencjach nie widać jej wcale, a tablica startu dnia (inaczej niż końca) nie zostaje jako powiadomienie ani w logu.
- **Jak odtworzyć:** Wpisać linię w Edit campaign, przejść do Morning, nacisnąć Esc w pierwszej sekundzie.
- **Wpływ (opinia):** Jedyna zaplanowana 'kwestia Monokumy' dnia jest łatwa do przegapienia i nie da się do niej wrócić.
- **Propozycja:** Pole linii porannej w oknie przejścia do Morning; po tablicy publiczna karta 'Ogłoszenie poranne' z tą linią (jak tablica końca dnia trafia do historii); przy wyłączonych sekwencjach sama karta.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-11 - Poranny Eclipse zbiera naraz tablicę, dwa dźwięki, kartę Eclipse, szept i podsumowanie

- **Obszar:** Początek dnia / Eclipse
- **Gdzie:** `scripts/transitions.mjs:76, 120-155, 221; scripts/day-summary.mjs:98, 288; scripts/eclipse.mjs:369-391; scripts/config.mjs:5463-5467`
- **Dowód (fakt):** Przy Morning Eclipse jednocześnie: tablica dnia (5.35 s) z dźwiękiem dayStart, karta Eclipse z dźwiękiem eclipseStart (sloty nie ustępują sobie, yieldsTo ma tylko despairCall), szept z przejściami, a w 1400 ms wyśrodkowane, trwałe podsumowanie poprzedniej pory - w trakcie tablicy.
- **Jak odtworzyć:** Noc > Start the Eclipse (Morning Eclipse).
- **Wpływ (opinia):** Najbardziej klimatyczny moment dnia jest zagłuszony czterema powierzchniami i dwoma dźwiękami.
- **Propozycja:** Kolejka: tablica, potem (onEnd) karta Eclipse i szept, podsumowanie dopiero po nich; eclipseStart ustępuje dayStart, gdy oba przypadają w tym samym zdarzeniu.
- **Nakład:** M · **pewność:** medium · **do sprawdzenia przy stole:** tak

#### MD-12 - Eclipse: 'Gasną światła' tonie w regułach, a powrót świateł nie ma słów

- **Obszar:** Eclipse
- **Gdzie:** `scripts/eclipse.mjs:369-391, 524-534; scripts/clock.mjs:968-1016`
- **Dowód (fakt):** Karta otwarcia: 'Gasną światła.' i zaraz 'Każdy uczeń ma {n} przejść między połączonymi pokojami...' plus 'Actions refilled for N characters'. Koniec Eclipse nie ma własnej karty: dźwięk eclipseEnd jedzie na karcie pory dnia z 'Rozdział · Dzień · Sesja' i 'Every room restocked with Search Tokens'. Zwykła zmiana pory też jest kartą-księgowością bez dźwięku.
- **Jak odtworzyć:** Start i koniec dowolnego Eclipse.
- **Wpływ (opinia):** Zapadnięcie ciemności ma pierwsze zdanie, powrót światła tylko bilans; Sesja i Search Tokens to język stołu, nie szkoły.
- **Propozycja:** Karta publiczna: jedno zdanie klimatu ('Gasną światła.' / 'Światła wracają.'), reguły przejść w osobnym szepcie (już istnieje), bilans (akcje, Search Tokens) w drugiej linii drobnym drukiem albo tylko u GM-a; numer sesji zostawić HUD-owi.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-13 - Karta śmierci ofiary mówi o niej w trzeciej osobie i jak rejestr

- **Obszar:** Śmierć ucznia
- **Gdzie:** `scripts/murder-rules.mjs:2672-2674, 3121-3147; scripts/death.mjs:296-315`
- **Dowód (fakt):** Po szarzeniu ekranu ofiara czyta wyśrodkowaną kartę 'Ofiara nie żyje. Zabójca jest Blackened.', a przy wyczerpaniu Health i Sanity dodatkowo zdanie o darmowej próbie sprzątania. Karta śmierci: '{name} nie żyje od rozdziału {chapter}.'.
- **Jak odtworzyć:** Finishing Blow w incydencie; patrzeć z konta ofiary.
- **Wpływ (opinia):** Najbardziej osobisty moment gracza kończy się notatką o regułach Stage 6 i zdaniem w stylu ewidencji (także wbrew P1/P2 z docs/text-style.md §10).
- **Propozycja:** Osobna linia dla ofiary w drugiej osobie (krótka, bez reguł); informacje o Stage 6 tylko dla zabójcy i GM-a; karta śmierci jako 'Zginął(-ęła) {name}.' bez numeru rozdziału.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-14 - Martwy gracz nie dostaje ramy nowej roli i od razu widzi wszystko

- **Obszar:** Śmierć: widok martwego
- **Gdzie:** `scripts/spectator.mjs:79, 97-108; scripts/spectator-ui.mjs:67-195; scripts/gm-students.mjs:457`
- **Dowód (fakt):** Po śmierci gracz od razu widzi jako Spectator wszystkie odkryte pokoje, tokeny i projekty, także tajne; czat jest ukryty. Komunikat o przejściu w tryb widza dostaje tylko GM (toast). Nic na ekranie gracza nie mówi 'nie żyjesz, teraz patrzysz'.
- **Jak odtworzyć:** Zabić ucznia, patrzeć z jego konta.
- **Wpływ (opinia):** Przejście z gracza w widza jest techniczne; nagła wszechwiedza bez zdania wprowadzenia może odbierać ciężar śmierci.
- **Propozycja:** Jedna karta lub plansza dla zmarłego po szarzeniu: kim teraz jest, co widzi, czego nie mówi żywym (zdanie z zasady Monocuba jest gotowym wzorem), skąd zaproszenie do Monocubów.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-15 - Cele gracza nie mają momentu ujawnienia

- **Obszar:** Motives: Personal i Relationship
- **Gdzie:** `scripts/motives.mjs:270, 366-375; scripts/motives-ui.mjs:62-114`
- **Dowód (fakt):** Gracz dostaje szept bez treści: 'GM nadał ci Personal Motive. Znajdziesz go w zakładce Personal na arkuszu.'. Treść widać tylko na arkuszu. Zaliczenie: 'Your {what} is passed. You get {n} Hope.', gdzie n może być 0 przy pełnym Hope. Przycisk 'Refuse' a stan 'rejected'.
- **Jak odtworzyć:** GM nadaje Personal Motive.
- **Wpływ (opinia):** Prywatny cel, który ma pchać fabułę, przychodzi jak powiadomienie systemowe; zaliczenie z '0 Hope' to antyklimaks.
- **Propozycja:** Szept z treścią celu (prywatna karta, jak Motive Monokumy, ale tylko dla właściciela); przy 0 Hope linia bez liczby ('Cel zaliczony.'); ujednolicić Refuse/rejected.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-16 - Mastermind: gracz nie dostaje żadnej widocznej wiadomości, a polski komunikat ją obiecuje

- **Obszar:** Mastermind
- **Gdzie:** `scripts/mastermind.mjs:202-214, 398-416; lang/pl.json:1538 (DRPG.Mastermind.confirmed); docs/handbooks/gm-handbook.en.md §8`
- **Dowód (fakt):** Gracz dostaje tylko cichą flagę przez socket; jedyny ślad to linia 'Your room' na arkuszu, jeśli jest kryjówka. PL toast GM-a: 'Wiadomość o tym, razem z nazwą pokoju Masterminda, dostaje tylko gracz tej postaci.'; handbook mówi o prywatnym 'you are it'.
- **Jak odtworzyć:** Wyznaczyć Mastermind.
- **Wpływ (opinia):** Moment obsadzenia złoczyńcy sezonu jest pusty, a GM jest wprowadzany w błąd, że gracz został powiadomiony.
- **Propozycja:** Prywatna, zawoalowana karta dla gracza Masterminda (jedno zdanie i pokój) albo poprawić PL toast i handbook, że GM przekazuje to sam.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-17 - Final Trial i jego werdykt są ciche

- **Obszar:** Mastermind: Final Trial
- **Gdzie:** `scripts/mastermind.mjs:480-485; docs/handbooks/gm-handbook.en.md:1785 (Silent on purpose)`
- **Dowód (fakt):** Karta 'FINAL TRIAL' z najlepszym zdaniem świata w module nie ma flagi sfx; handbook wymienia werdykt Final Trial wśród celowo cichych.
- **Jak odtworzyć:** Ogłosić Final Trial.
- **Wpływ (opinia):** Kulminacja sezonu brzmi ciszej niż zwykła Objection.
- **Propozycja:** Użyć slotu trialStart (albo nowego 'finalTrial') i sekwencji wejścia z własnym tytułem.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-18 - Każda tura walki to wyśrodkowana karta do zamknięcia i to samo zdanie o Hope

- **Obszar:** Morderstwo: incydent
- **Gdzie:** `scripts/murder-rules.mjs:4540-4552, 4594-4664; scripts/notice-centre.mjs:8-11`
- **Dowód (fakt):** announceCrisis stawia kartę na środku każdego ekranu uczestnika; czytelnik zamyka każdą ręcznie. Każda karta rzutu incydentu powtarza 'Ten rzut nie daje Hope i nie zasila Despair.'.
- **Jak odtworzyć:** Dłuższa walka (kilka tur).
- **Wpływ (opinia):** Rytm walki zamienia się w klikanie, a powtarzana reguła rozmywa napięcie.
- **Propozycja:** Kolejne tury tego samego incydentu podmieniać w jednej wyśrodkowanej karcie (albo odkładać poprzednią do historii); zdanie o Hope tylko przy pierwszym rzucie albo w briefingu.
- **Nakład:** M · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-20 - Po każdym Objection debata się zamyka i GM musi ją otwierać od nowa

- **Obszar:** Class Trial: tempo GM-a
- **Gdzie:** `scripts/floor-machine.mjs:440-442; scripts/trial-floor.mjs:763-769`
- **Dowód (fakt):** Koniec rebuttalu poza rundą to ended(cards, true): podłoga się zamyka, GM naciska 'Open the debate again' (okno z sekundami i pytaniem).
- **Jak odtworzyć:** Debata z kilkoma Objection.
- **Wpływ (opinia):** Między wymianami jest martwa przerwa na okno GM-a; dużo klikania w najszybszej części gry.
- **Propozycja:** Opcja 'po rebuttalu wróć do debaty z pozostałym czasem' (domyślnie wyłączona, żeby nie zmieniać obecnego zachowania), albo jednoklawiszowe 'wznów' na pasku GM-a bez okna.
- **Nakład:** M · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-22 - Czaszka nad ciałem od chwili śmierci, a handbook gracza mówi, że nic jej nie zdradza

- **Obszar:** Ciało przed odkryciem
- **Gdzie:** `scripts/death.mjs:206-212; scripts/body-tile.mjs:472-495; scripts/world-secrets.mjs:222-228; docs/handbooks/player-handbook.en.md:863`
- **Dowód (fakt):** Od 1.2.128 token ciała ma flagę corpse od śmierci i każda przeglądarka, która rysuje ten token, rysuje czaszkę (decyzja właściciela 23.11.2026: 'czaszka powinna byc od smierci'). Handbook gracza: 'nothing on the body says so' i 'your screen alone shows it as a body'.
- **Jak odtworzyć:** Zabić ucznia po cichu, patrzeć z konta gracza, który widzi ten token.
- **Wpływ (opinia):** Decyzja jest świadoma, ale handbook obiecuje graczom coś innego; jeśli token widzi więcej niż samotny znalazca, czaszka uprzedza moment odkrycia (zależy od mgły i widoczności, nie sprawdzone).
- **Propozycja:** Poprawić handbook gracza do stanu kodu; przy stole sprawdzić, kto przed ogłoszeniem widzi token z czaszką (LIVE).
- **Nakład:** S · **pewność:** medium · **do sprawdzenia przy stole:** tak

### Nit

#### MD-07 - Polskie 'W {room}' bez 'pokoju' w zdaniach o ciele

- **Obszar:** Teksty PL: odkrycie ciała
- **Gdzie:** `lang/pl.json:3717 (youFoundBodyWith), 3720 (pendingBody)`
- **Dowód (fakt):** 'W {room} znajdujesz ciało: {name}.' i 'W {room} leży ciało: {name}.', podczas gdy youFoundBody i bodyFound mają 'W pokoju {room}'. Nazwa pokoju stoi w mianowniku, więc 'W Stołówka...' brzmi jak błąd.
- **Jak odtworzyć:** Dwóch świadków przy ciele (PL).
- **Wpływ (opinia):** Drobny zgrzyt w momencie, który ma być cichy i ciężki.
- **Propozycja:** 'W pokoju {room} znajdujesz ciało...' i 'W pokoju {room} leży ciało...', jak w sąsiednich kluczach.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-19 - Linia ofiary na start incydentu kończy się instrukcją przycisku

- **Obszar:** Morderstwo: otwarcie
- **Gdzie:** `scripts/murder-rules.mjs:731`
- **Dowód (fakt):** '{killer} is moving on you. The incident has begun, and the first turn is yours: press Fight Back under Actions on your character sheet.'
- **Jak odtworzyć:** Udane otwarcie bezpośredniego morderstwa.
- **Wpływ (opinia):** Mocne pierwsze zdanie gaśnie na nawigacji po arkuszu.
- **Propozycja:** Dwie linie: pierwsza sama groza, druga (mniejsza) instrukcja.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-21 - Okno 'Twoja tura' wraca co 20 s w trakcie mówienia

- **Obszar:** Class Trial: rundy
- **Gdzie:** `scripts/trial-prompt.mjs:50 (KEEP_SPEAKING_MS = 20000), 278-305`
- **Dowód (fakt):** 'Keep speaking' chowa okno tury, które wraca po 20 s.
- **Jak odtworzyć:** Testimony z turą 60 s, mówić dalej.
- **Wpływ (opinia):** Okno wyskakujące w środku wypowiedzi wybija mówiącego z rytmu.
- **Propozycja:** Po 'Keep speaking' pokazywać tylko licznik na HUD, okno dopiero na koniec tury.
- **Nakład:** S · **pewność:** medium · **do sprawdzenia przy stole:** tak

#### MD-23 - Pierwszy dźwięk sesji może przepaść

- **Obszar:** Dźwięk
- **Gdzie:** `scripts/sfx.mjs:55-70`
- **Dowód (fakt):** Przeglądarka bez kliknięcia porzuca dźwięki (celowo, żeby nie było salwy). Tablica dnia na starcie sesji często przypada przed pierwszym kliknięciem gracza.
- **Jak odtworzyć:** Gracz ładuje stronę, GM od razu przesuwa zegar.
- **Wpływ (opinia):** Pierwszy beat sesji bywa niemy u części stołu.
- **Propozycja:** W checkliście sesji (handbook 21) jedno zdanie: poprosić graczy o kliknięcie w okno przed pierwszą sceną; ewentualnie mały wskaźnik 'kliknij, aby włączyć dźwięk' przy ikonie dźwięku.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** tak

#### MD-24 - Tablica dnia jest lekko przezroczysta, a 'pamiętamy' się tłoczy

- **Obszar:** Tablica dnia: wygląd
- **Gdzie:** `styles/danganronpa.css:18392-18404 (background 94%); scripts/sequence.mjs:971`
- **Dowód (fakt):** W zrzutach 1920x1080 przez tło tablicy prześwituje okno pod spodem (tekst czytelny pod kartą zmarłego); pod Legacy 'we remember' łamie się na 2 linie i spycha imię, imiona łamią się na 2 linie.
- **Jak odtworzyć:** Zrzuty z audit/glass-harness.html (oba motywy) z tablicą wstawioną funkcjami sequence.mjs.
- **Wpływ (opinia):** Drobny szum w kadrze, który ma być czysty i uroczysty.
- **Propozycja:** Tło tablicy 100% albo z rozmyciem; 'pamiętamy' nad imieniem jako jedna linia mniejszym krojem; szersze komórki pod Legacy.
- **Nakład:** S · **pewność:** medium · **do sprawdzenia przy stole:** tak

#### MD-25 - Start Investigation i znaleziska kończą się nawigacją po UI

- **Obszar:** Investigation
- **Gdzie:** `scripts/clock.mjs:1319-1322; scripts/observe.mjs:1200-1206`
- **Dowód (fakt):** Po sześciu błyskach szyb karta w rogu: 'The Investigation has begun. It lasts until the GM starts the Class Trial.'. Znalezisko kończy się 'It is in your inventory, under Truth Bullets.'.
- **Jak odtworzyć:** Rozpocząć Investigation, wykonać udane Observe.
- **Wpływ (opinia):** Mocny wizualny start ma suchy podpis.
- **Propozycja:** Jedno zdanie świata na karcie startu (np. 'Śledztwo trwa. Do rozprawy zostało niewiele czasu.'), wskazówka o inwentarzu drobnym drukiem albo tylko przy pierwszym znalezisku.
- **Nakład:** S · **pewność:** high · **do sprawdzenia przy stole:** nie

#### MD-26 - Polskie hybrydy w Class Trial przy napiętych momentach

- **Obszar:** Teksty PL: Class Trial
- **Gdzie:** `lang/pl.json (DRPG.Trial.*, DRPG.Floor.*); docs/glossary.json:157-167, 533-561`
- **Dowód (fakt):** Nazwy gry zostają angielskie z decyzji D33a, co daje zdania typu 'Twoje Objection przejmuje głos', 'Wycofane bez Truth Bulletu', 'Objection oddalone przez GM-a'; 'Overruled by the GM' wprost wymienia GM-a w fikcji.
- **Jak odtworzyć:** Class Trial po polsku.
- **Wpływ (opinia):** Odczucie zależy od stołu; to decyzja właściciela, nie błąd.
- **Propozycja:** Bez zmiany słownika: przebudować kilka zdań tak, by nazwa stała w mianowniku na początku ('Objection: głos ma {who}.'), a 'oddalone przez GM-a' zastąpić bezosobowym 'Objection oddalone'.
- **Nakład:** S · **pewność:** low · **do sprawdzenia przy stole:** nie

## Czego nie dało się sprawdzić

- **Dźwięk i muzyka przy stole.** Moduł nie zawiera plików; nie wiem, jak brzmią zmapowane sloty, czy `execution` i `trialClose` (MD-01) albo `dayStart` i `eclipseStart` (MD-11) się nakładają ani jak działa cisza po ciele. Do sprawdzenia przy stole.
- **Czas i animacje na żywo.** Wszystkie milisekundy w raporcie to stałe z kodu. Prawdziwe opóźnienia między naciśnięciem GM-a, kartą i sekwencją (np. migotanie przed kartą ciała) wymagają Foundry v14.
- **Kolejność warstw w Foundry.** To, że karta werdyktu stoi nad cut-inem (MD-02), wynika z reguł CSS (`#drpg-popups` 99990 nad 99980), nie z pomiaru na stole. Pod Stained Glass stos powiadomień stoi w swojej szybie; czy zasłania kadr cut-inu, trzeba zobaczyć.
- **Kurtyna witrażowa w ruchu.** Zrzuty to kadry nieruchome na stronie harnessu; prawdziwe wejście pod Stained Glass przesuwa szyby (glass.mjs), czego nie nagrywałem. Tytuł wejścia odtworzyłem w wariancie "lids".
- **Widoczność czaszki przed odkryciem** (MD-22): zależy od mgły i `visibility.mjs`, nie śledzone.
- **Wrażenie.** Czy tekst "brzmi" w klimacie, czy tablice nie nużą po kilku dniach, czy martwy gracz czuje się wykluczony - to opinie, które potwierdzi tylko sesja z graczami.
- **Mowa i LiveKit.** Celowanie Objection w mówiącego (LIVE-E79-22) i wyciszanie mikrofonów nie były sprawdzane.
- **Final Trial** poza istnieniem jego kroków i karty nie był przeglądany.
