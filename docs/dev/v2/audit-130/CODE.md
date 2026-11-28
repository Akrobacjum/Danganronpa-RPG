# Audyt kodu 1.2.130 - błędy i jakość (CODE)

Ostatni audyt kodu przed 2.0 (D2-27). Wydanie 1.2.130, main `18aa599c`. Zakres po zmianie od koordynatora (na prośbę
właściciela): cały moduł od `v1.2.0` (`3c51cac0`) do `18aa599c`. Diff obejmuje 302 pliki `scripts/`, `styles/`, `lang/`,
czyli każdy obecny plik tych katalogów. Testy i narzędzia sprawdzano tylko pod kątem testów, które niczego nie mierzą.
Data: 28.11.2026. Wynik maszynowy jest w `CODE.json` obok. Robocze wyniki każdej porcji są w `work/*.json`, próby w
`probes/<porcja>/`, werdykty niezależnej weryfikacji w `probes/verify/`.

## Podsumowanie

Cały kod uruchamiany przy stole (278 plików `scripts/`, bez testów, ok. 250 tys. linii), 7 arkuszy CSS, oba pliki
`lang/` i 13 plików testów (ok. 242 tys. linii) przeczytało w całości 70 czytelników. Każdy czytał swoją porcję od
pierwszej do ostatniej linii (tabela pokrycia na końcu). Wyjątki są dwa i obu dotyczą plików generowanych, opisanych w
sekcji "Czego nie dało się sprawdzić".

Nie znalazłem żadnego blockera. Zostało **8 znalezisk major**. Pięć z nich to realne błędy przy stole:
- podwójne "End the Eclipse" w czasie oczekiwania na rzut otwarcia przesuwa zegar dwa razy (miejsce scalania 1.2.130,
  potwierdzone próbą);
- każdy Search na Eye czeka na GM-ie ok. 2 s (potwierdzone próbą);
- trasa przez kilka pokoi jednym ruchem zostawia ucznia jako "unlawful" (potwierdzone próbą);
- ofiara, która zauważyła pułapkę, po F5 dostaje ponownie rzut otwarcia;
- stare okno edycji projektu odsłania projekt, który inny GM zapieczętował w międzyczasie.

Do tego jedno znalezisko o tajności (akcja pokoju z zasięgiem "present" wymienia ukrytego gracza), jeden komentarz i
test, które kłamią o drugim głosie w głosowaniu, oraz jeden test tier 2, który na prawdziwym v14 zdejmuje GM-owi rolę.

Reszta to 206 minor i 210 nit. Przeważają komentarze i nagłówki niezgodne z kodem po podziałach plików i po
liniach 1.2.130, martwe eksporty, drobne wyścigi dwóch GM-ów w rzadkich oknach oraz testy, które mierzą mniej, niż
obiecuje ich nazwa. Model zaufania (D2) trzyma się dobrze. Każda akcja mostu ma straż nadawcy. Znalezione obejścia z
konsoli gracza dają małe zyski i zostały ocenione jako minor, z czego jedno jest świadomie zostawione od E31.
Miejsca scalania 1.2.130 są w większości czyste. Wyjątek to `eclipse.mjs endEclipseNow` (CD-01). Przy
`discoverOnPrimary` jest drobna strata pola `by` (minor).

Pewność: 37 znalezisk ma czerwony odczyt (próba albo harness), 384 opiera się na czytaniu kodu, a 18 wymaga stołu.
Wszystkie znaleziska major przeszły niezależną, sceptyczną weryfikację (`probes/verify/V-1..V-3`). Weryfikacja
potwierdziła 8 z nich i obniżyła 4 inne do minor. Sześć duplikatów usunąłem.

## Jak to zrobiono

- **Podział:** 35 porcji kodu (ok. 480 KB każda, pogrupowane obszarami w kolejności z instrukcji: most i guards,
  magazyny GM-ów i migracje, morderstwo, incydent i Eclipse, Investigation, Class Trial i werdykt, zegar, głos, świat),
  4 porcje CSS, 3 porcje lang i 28 porcji testów (tier 0, 1 i 2 po zakresach linii, rozszerzanych do granic testów).
- **Czytelnicy:** każdy dostał ten sam brief: tylko odczyt modułu, każdy plik w całości, każde podejrzenie najpierw
  próbować obalić, harness wyłącznie przez `flock`. Wynik zapisywali do `work/<porcja>.json` od razu, żeby przerwanie
  nie gubiło pracy.
- **Weryfikacja:** trzech niezależnych weryfikatorów sprawdziło wszystkie znaleziska major oraz znaleziska o modelu
  zaufania (V-1, V-2, V-3). T2-9-01 i duplikaty rozstrzygnął koordynator (`probes/verify/V-9-*.json`).
- **Scalanie:** `probes/merge.mjs`; CODE.md składa się z tego pliku i tabel z `probes/build-md.mjs`.
- **Sprawdzone narzędzia repo:** `npm run quick` jest zielony (lint 470 plików, 26 części `check`, self-test bramki
  62/62). Czytelnicy uruchamiali też pojedyncze części `check` (lengths, parity, css, contrast, icons, glyphs, registry,
  contract), wszystkie zielone.

## Zalety kodu (wybór; pełna lista, 200+ pozycji z dowodami, w `CODE.json`)

- **Jeden sędzia mostu.** Wszystkie deklaracje przechodzą przez jeden runner `judge`. Nadawcę bierze od Foundry,
  potwierdza dopiero po strażach, a każdy wyjątek kończy się jedną odmową (`scripts/bridge-guards.mjs:1828-1875`). Każdy
  wiersz gracza w `bridge-table.mjs` ma `knownSender`, straż widza i własności, a wiersze GM-a mają `gmOnly`.
  Obejścia przez tablicowy `kind` i klucze prototypu odpadły przy sprawdzaniu.
- **Pola z pakietu to roszczenia, a nie fakty.** `announcer` przy odkryciu ciała pochodzi od nadawcy Foundry
  (`bridge-runs-records.mjs:808-819`). GM rzuca z własnej listy (`roll-draw.mjs:1613-1640`). Pakiet gracza o śladzie jest
  budowany od nowa z faktów GM-a (`remnants.mjs:957-990`). Klucz odpowiedzi Truth Bulletów jest czytany z księgi GM-ów,
  a nie z dokumentu (`truth-bullets.mjs:344-360`).
- **Zapis "tylko to, co ruszyłeś".** Save nie nadpisuje pól, których GM nie dotknął: `untouchedKept` w
  `gm-campaign.mjs:94-110`, `untouchedRoomRow` w `room-setup.mjs:1050-1060`, `settings-window.mjs:393-500`, `setKeyPlan`
  per pole w `key-remnants.mjs:193-216`. Dwóch GM-ów nie kasuje sobie nawzajem zmian w tych oknach.
- **Kolejki z ponownym pytaniem o primary w kroku.** `serialWrite` z ponownym sprawdzeniem primary w środku kroku jest
  w `search-tokens.mjs:349-369`, `overflow.mjs:370-376` i `projects.mjs:1593-1617`. W `setClock` odczyt i zapis zegara
  są w jednym kroku (`clock.mjs:179`).
- **Migracje czytają z powrotem, zanim coś usuną.** Tak robią `liftKeyPlan` (`key-remnants.mjs:274-285`),
  `migrateRemnantToken` (`remnants.mjs:3122-3135`), `hidden-stashes.mjs:326-353` i lifty `projects-secrecy.mjs:647-686`.
  Klauzule `migrate.mjs` są idempotentne, a bramka D2-13 stoi przed odczytem stempla i nie otwiera jej `force: true`.
- **Transakcje z dziennikiem.** Reroll ma dziennik faz (`reroll.mjs:618-635`). `runSteps` zapisuje rekord po każdym
  kroku i zatrzymuje się na nieudanym zapisie (`steps.mjs:97`). Werdykt jest tabelą kroków z deduplikacją karty
  (`verdict.mjs:632-673`).
- **Ostrożność przy niezaładowanych magazynach.** Zdolność Monocuba czeka na `whenHydrated` i przy przekroczeniu czasu
  odmawia bez pobrania ceny (`monocub.mjs:1334-1386`). Śmierć zachowana przez GM-ów jest odczytywana z magazynu
  (`death.mjs:498-517`).
- **Czyszczenie HTML.** `notice-history.mjs:203-421` ma własną allowlistę, czyści treść przy zapisie i drugi raz przy
  rysowaniu, a wstawia przez `importNode`. Kafelek pokoju wstawia tekst GM-a tylko jako `textContent`
  (`room-tile.mjs`).
- **i18n bez dziur.** Każdy literalny klucz `DRPG.*` z kodu produkcyjnego ma wpis w en i pl (poza 3 kluczami samego
  Daggerhearta). Placeholdery zgadzają się w 146 rodzinach plural i w pozostałych tekstach. Formy PL
  `.one/.few/.many/.other` są komplet, z orzeczeniem dopasowanym do liczebnika. Sprawdzały to próby `keys.mjs` w
  prawie każdej porcji oraz próby `L-en`, `L-pl-*`.
- **CSS z pamięcią decyzji.** Tokeny mają zapisany kontrast i historię zmian (`danganronpa.css:38-46, 139-157`). Każda
  nieskończona animacja ma regułę reduced-motion, która ją zatrzymuje. Blok forced-colors zachowuje znaczenie stanów.
  `narrow.css` nie ma szerokości w `@media`, bo progi biorą się z `settings.mjs`.
- **Testy, które sprawdzają własną czułość.** Czytniki źródła najpierw działają na fixture z podłożonym błędem, z
  dokładną listą oczekiwanych problemów (R1b, R220, R3865, R1253, R3953 z kontrolą chi-kwadrat). Niemal każdy test stoi
  za `must(..., "this would measure nothing")`. Po każdym teście tier 2 runner wywołuje `endMurder` i `restore()` i
  porównuje `worldDump` (`tests.mjs:556-604`): przecieku świata między testami nie znalazł żaden z 14 czytelników tier 2.
- **Uczciwe komentarze tam, gdzie pomiaru nie ma.** Sekcje "NOT MEASURED HERE" w CSS i bloki "TEXT GUARD" w testach
  mówią wprost, czego nie zmierzono.

## Czego nie dało się sprawdzić

- **Nic nie biegło na prawdziwym Foundry v14.** Lokalnej bramki nie ma (brak sandboxa :30099). Odczyty czerwone pochodzą
  z harnessu jsdom i z prób node. Znaleziska oznaczone "stół potrzebny: tak" (18) zależą od zachowania v14, którego
  harness nie modeluje. Przykłady:
  - kształt trasy z waypointami przy przeciąganiu myszą (LIVE-E39-11; kształt `TokenDocument#move` jest zmierzony w
    `docs/dev/e39/CALIBRATION.md`);
  - kolejność warstw kaskady CSS na v14 (S-dr-1-04);
  - czy v14 przeładowuje stronę po ponownym połączeniu gniazda (D-invest-2-03);
  - `role` Usera jako własna właściwość (CD-08; zmierzono tylko `active`).
- **Wyglądu i kanwy nikt nie oglądał.** Mgła (dissolve, raster), kurtyna Stained Glass i animacje są sprawdzone tylko
  czytaniem i, w S-3, jedną próbą kaskady w Chromium. Głos (LiveKit) i dźwięk sprawdzono wyłącznie czytaniem kodu.
- **Pliki generowane przeczytano inaczej niż ręcznie.**
  - Blok `tools/chrome-icons.mjs` w `danganronpa.css:15742-17000`: S-dr-2 przeczytał nagłówki i każdą linię, która nie
    jest listą selektorów ani `mask-image`. Zgodność z generatorem trzyma `check glyphs`.
  - 310 rysunków SVG w `pixel-icons.css`: zdekodowała i sprawdziła je próba `probes/S-3/svg.mjs`, nie człowiek.
- **Większość znalezisk minor i nit nie ma czerwonego odczytu.** Brief kazał oszczędzać harness dla major. Wagi minor
  opierają się na czytaniu kodu przez jednego czytelnika i nie przeszły drugiej weryfikacji, poza znaleziskami o
  modelu zaufania (V-3).
- **Duplikaty usunięte tylko częściowo.** Usunąłem 6 pewnych. Wśród nitów mogą zostać pary o tym samym miejscu
  przeczytanym przez dwie porcje, np. nagłówki fasad z liczbą eksportów albo tabela w `.claude/rules/code.md`.
- **Czego nie robiłem:** nie zmieniałem modułu ani testów. Kopie modułu z mutantami powstawały wyłącznie w `probes/` i
  były usuwane po odczycie.

## Znaleziska według wagi

Liczby: **blocker 0, major 8, minor 206, nit 210** (razem 424). Kolumna "Źródło" to id czytelnika w `work/<porcja>.json` - tam jest pełny dowód, scenariusz i próba obalenia. "Odczyt": red = czerwony odczyt próby albo harnessu, read = z czytania kodu.

### Blocker

Brak.

### Major

#### CD-01 - Drugie 'Zakoncz Eclipse' w czasie, gdy swiatla czekaja na rzut otwarcia (D2-28): zegar idzie dwa razy (pora dnia przeskoczona), Eclipse konczy sie przy otwarciu wciaz w openingRoll, GM-owie dostaja 'druga deklaracja' dla otwartego morderstwa

- **Gdzie:** `scripts/eclipse.mjs:421-607 (endEclipseNow bez straży 'konczy sie juz'), 1089-1106 (pierwszy krok liczy trwajacy incydent jako potwierdzony), 1192-1195 (galaz 'Opened already ... before a GM's reload'), 1218-1228 (awaitOpening)`
- **Obszar:** scalenie T1 (EXP-PL-02, D2-28, DAY-04) x T2 (dwoch GM-ow) - eclipse.mjs endEclipseNow / judgePendingMurders; **pewność:** high; **odczyt:** red; **stół potrzebny:** nie; **źródło:** C-murder-2-01
- **Dowód:** Czerwony odczyt: docs/dev/v2/audit-130/probes/C-murder-2/second-end.mjs (cluster.mjs, jeden GM naciska dwa razy; wynik w second-end.out.txt). Start: Eclipse przed 'noon', deklaracja Aiko (approved, trait body), Aiko i Botan sami w Dorm A, rzut p1 wstrzymany. Po pierwszym endEclipse: stage openingRoll, zegar morning+eclipse. Drugi endEclipse() zwraca true: zegar noon, eclipse false, incydent dalej openingRoll, GM-owie dostali 1 karte DRPG.Action.murderSecondDeclaration, wiersz deklaracji usuniety. Po zamknieciu incydentu pierwszy endEclipse konczy swoje i przesuwa zegar drugi raz: afternoon (noon przeskoczone). Linia zabojcy (murderRefused) i zwrot akcji nie zostaly zmierzone (wordsOf na p1 nie odczytal zawoalowanej karty: 0; akcje 2/2, zwrot nie ma gdzie wejsc) - wynikaja z czytania linii 1173-1183. Przyczyna z kodu: pierwszy krok liczy `confirmed = standing?.active ? 1 : 0` (l. 1090), wiec wiersz otwartego juz morderstwa (present===1) dostaje 'second' (l. 1106); galaz z l. 1193-1195, ktora mialaby czekac na otwarcie zamiast otwierac drugi raz, jest osiagalna tylko przy verdict 'open', czyli przy braku trwajacego incydentu - po przeladowaniu albo drugim nacisnieciu nigdy. LINE-T1-REPORT.md l. 292-298 pisze: 'Otwarcie sprzed przeladowania GM-a ... nie otwiera sie drugi raz, tylko jest czekane' i 'Nie zmierzone: przeladowanie GM-a w trakcie czekania i ponowne Zakoncz Eclipse (kod to obsluguje, test tego nie przechodzi)' - odczyt mowi, ze kod tego nie obsluguje.
- **Scenariusz:** 1) Eclipse, deklaracja Direct Murder zabojcy z jedna osoba w pokoju, GM pozwala. 2) GM A: Zakoncz Eclipse; otwarcie przy swietle czeka na rzut gracza (awaitOpening, moze trwac minuty). 3) GM B (albo GM A po F5, albo drugi klik w chevron HUD - HUD dalej pokazuje 'End the Eclipse', a askReadiness zwraca round null przy incydencie przed Etapem 6) naciska Zakoncz Eclipse. 4) Drugi koniec: wiersz -> 'second', zabojca dostaje 'odmowa' i zwrot akcji, GM-owie 'druga deklaracja', zegar przesuwa sie z otwarciem w toku (wbrew D2-28). 5) Gdy rzut wyladuje, pierwszy koniec wola advance() i zegar idzie drugi raz.
- **Skutek:** Przeskoczona pora dnia (podwojny advanceTimeOfDay z kartami i dzwiekiem), zabojca z otwartym morderstwem slyszy 'GM nie pozwolil' i dostaje akcje z powrotem, GM-owie dostaja falszywa 'druga deklaracje'; po F5 GM-a w czasie czekania (realne - czekanie trwa do rzutu gracza) to samo przy kolejnym Zakoncz. Lamie D2-28 ('swiatla czekaja na rzut') i DAY-04.
- **Zalecenie:** W pierwszym kroku traktowac trwajacy incydent tego zabojcy z atLights===true (a takze wiersz z zapisanym verdict 'open' i lightsMark) jako 'open' zamiast 'second' - wtedy galaz z l. 1193 zadziala. Dodatkowo straz 'konczenie Eclipse w toku' (stan w settings/clock widoczny dla wszystkich GM-ow albo odmowa na glownym), zeby drugi endEclipseNow nie startowal, i moveTheClock odporny na isEclipse()===false (nie przesuwac zegara, gdy Eclipse juz zakonczony). Test tier 2: przeladowanie/drugi koniec w trakcie awaitOpening.
- **Weryfikacja niezależna:** Powtorzylem probe second-end.mjs pod flock (8955 ms): ten sam czerwony odczyt - drugi endEclipse zwraca true, zegar morning->noon z incydentem w openingRoll, 1 karta murderSecondDeclaration, wiersz deklaracji usuniety, po zamknieciu incydentu pierwszy koniec przesuwa zegar na afternoon. Z kodu: confirmed = standing?.active (eclipse.mjs:1090) daje 'second' (1106), wiec galaz 'Opened already ... waited for' (1192-1195) jest martwa przy trwajacym incydencie; toggleEclipse (boundary.mjs:97-128) nie ma latcha 'konczenie w toku', a HUD dalej oferuje End przy isEclipse(), wiec drugi klik, drugi GM albo F5 GM-a w czasie awaitOpening to zwykle uzycie.

#### CD-02 - Kazdy uczciwy Search gracza na Eye czeka na GM-ie 2 s na karte wyboru statystyki: wiersz `search` porownuje klucz Daggerhearta ("instinct") z kluczem modulu ("eye")

- **Gdzie:** `scripts/roll-draw.mjs:2270-2278 (TRAIT_SOURCES, wiersz search: `told === eye.trait`); scripts/roll-draw.mjs:584 (drawPacketOf: trait = options.roll.trait); scripts/action-pipeline.mjs:210,247 (rollTrait rzuca `TRAITS[k].dh`)`
- **Obszar:** rzuty / roll-draw / opoznienie przy stole; **pewność:** high; **odczyt:** red; **stół potrzebny:** nie; **źródło:** G-voice-1-01
- **Dowód:** Proba docs/dev/v2/audit-130/probes/G-voice-1/search-told.mjs (harness, flock): A) na GM expectedFor(Aiko, search) z told "eye" 4 ms, z told "instinct" 2002 ms, z null 2001 ms - za kazdym razem trait eye, traitFrom search; B) prawdziwy Search z przegladarki p1 (performAction): na GM drawTimings().drew = { written: 2010.7 ms, answered: 2017.9 ms } od pakietu do wiadomosci, rekord trait eye/traitFrom search; po stronie p1 performAction 2300 ms. Pakiet niesie `options.roll.trait`, a Daggerheart dostaje od rollTrait klucz DH (dhTrait), wiec `told` to "instinct"; claimOf i rekord przepuszczaja go przez traitKeyOf, wiersz search - nie. ACTIONS.search.traits ma szesc statystyk (config.mjs:1650), wiec warunek `listed.length < 2` nie ratuje. Test tier 2 "Search on Eye asks nobody and waits for nothing ... (E68 C6)" (tests-tier2.mjs ~43960-44010) podaje expectedFor told: "eye" recznie, czyli mierzy sciezke, ktorej zaden prawdziwy pakiet nie wybiera.
- **Scenariusz:** 1. GM i gracz polaczeni, rysowanie rzutow aktywne. 2. Gracz robi Search i zostawia proponowana statystyke Eye. 3. Rzut idzie do GM-a (roll.draw); GM wchodzi w pickArriving i czeka PICK_WAIT_MS = 2000 ms na karte, ktorej nikt nie pisze. 4. Po 600 ms gracz widzi "The GM is throwing your dice.", kosci po ~2 s.
- **Skutek:** Najczestsza akcja gry ma +2 s opoznienia przy kazdym rzucie gracza (koc. config.mjs:1647-1649 i action-search.mjs obiecuja "asks nobody and waits for nothing"). Wynik rzutu jest poprawny (Eye), wiec to nie jest blad danych, ale realna regresja odczuwalna przy stole i komentarz, ktory klamie o zachowaniu.
- **Zalecenie:** W wierszu search porownywac `traitKeyOf(told) === eye.trait` (tak jak claimOf i rekord); w tescie E68 C6 podawac told tak, jak sklada go drawPacketOf (np. "instinct", albo zbudowac pakiet przez drawnForPlayer), zeby test mierzyl prawdziwa sciezke.
- **Weryfikacja niezależna:** Uruchomiłem próbę search-told.mjs (flock): A told 'eye' 14 ms, 'instinct' 2034 ms, null 2001 ms; B prawdziwy Search z p1 - GM drawTimings written 2024 ms, rekord eye/search, p1 2470 ms. To, że pakiet niesie klucz DH, nie jest artefaktem shim-a: harness biegnie na skopiowanym dosłownie dualityRoll.mjs Daggerhearta 2.12.8, który czyta `this.data.traits[this.options.roll.trait]` (klucze DH: instinct), a action-pipeline rzuca TRAITS[k].dh; wiersz search (roll-draw.mjs:2272-2276) porównuje surowe `told` z 'eye' bez traitKeyOf, a test E68 C6 (tests-tier2.mjs ~44007) podaje told 'eye' ręcznie.

#### CD-03 - Prawowita trasa jednym update (A -> przez B -> C, kształt 14.370) jest na głównym GM-ie stanem 'unlawful': postać przestaje być świadkiem i stroną trzecią

- **Gdzie:** `scripts/movement.mjs:1092-1139 (judgeArrival -> arrivalVerdict:1162-1175), skutki: lawfulRoomOf:1510, refusedOnPrimary:3163`
- **Obszar:** ruch / sędzia przybycia (judgeArrival); **pewność:** high; **odczyt:** red; **stół potrzebny:** tak; **źródło:** H-world-2-01
- **Dowód:** Czerwony odczyt w harnessie: docs/dev/v2/audit-130/probes/H-world-2/route-standing.mjs (cluster.mjs, layers probe; wynik w route-standing.result.json). Kontrola: dwa przeciągnięcia A->B, B->C - standingOf.lawful true w E39 C. Próba: jedno TokenDocument#move z waypointem w B (jak w 70-movement 'route', które sprawdza tylko pokój i akcje) - token stoi w E39 C, akcje 3->1 (dwie przeprawy zapłacone), ale standingOf(t).lawful=false, reason 'E39 C is not connected to E39 A. From here you can reach: E39 B', lawfulRoomOf(t)=null. Weto gracza (routeLegs, E40) i opłata (passedPath) czytają nogi trasy; sędzia głównego GM-a czyta tylko końce (was.last.room -> roomOfToken), a ruleOf daje null dla cannotNow bez znacznika, więc trasa zostaje 'stojąca nielegalnie'. Komentarz przy ruleOf (982) sam to przyznaje dla audytu ('a route through rooms that lands as one write reads as a jump'), ale nie dla stanu legalności.
- **Scenariusz:** Daily Life, koszt ruchu włączony, trzy pokoje w rzędzie A-B-C (C nie sąsiaduje z A). Gracz przeciąga żeton z waypointem w B (na 14.370 jeden update z passed.waypoints). Na głównym GM-ie: game.drpg / movement.mjs lawfulRoomOf(token) -> null; postać w C nie liczy się jako świadek ciała (chapter.mjs checkBodyFound) ani strona trzecia (murder-rules.mjs maybeThirdParty) dopóki nie stanie w pokoju 'osiągalnym' z A.
- **Skutek:** Przy stole na v14 każda trasa przez więcej niż jeden pokój jednym ruchem (zwykłe przeciąganie z waypointami) zostawia ucznia jako nielegalnego: nie znajdzie ciała jako świadek, nie zostanie stroną trzecią; refusedOnPrimary (3163) czyta trasę jako odrzuconą, więc moveRefused/route.stands mówią 'odrzucona' (voice.mjs nie robi natychmiastowego przejścia, passages-gm onRouteSettled nie odbiera przejść 'do wyjścia'), a GM-owie mogą dostać kartę 'unlawful arrival' (tellUnlawful; w próbie nie znalazłem karty w game.messages - nie rozstrzygnięte). Drugi GM przejmujący rolę głównego 'naprawia' to przy następnym ruchu.
- **Zalecenie:** W judgeArrival czytać trasę jak opłata: tokenDoc.movement.passed.waypoints przez roomsAlong i sprawdzać arrivalVerdict noga po nodze (tak jak routeLegs/crossingsAlong), albo przynajmniej uznać 'cannotNow' z łańcuchem sąsiadów pokrywającym passed waypoints. Dodać do 70-movement 'route' odczyt lawfulRoomOf na GM-ie.
- **Weryfikacja niezależna:** Powtórzyłem próbę route-standing.mjs (flock): kontrola dwoma update lawful w E39 C, jeden move([B, C]) - lawful false, 'E39 C is not connected to E39 A', lawfulRoom null. Kształt jednego update nie jest tylko shim-em: docs/dev/e39/CALIBRATION.md sekcja 3 (LIVE-E39-01, odczyt na 14.370) mierzy dla TokenDocument#move([w1, w2]) przez trzy pokoje 'updates per route: one' z passed.waypoints każdego kroku na każdym kliencie, a sam kod to przyznaje (movement.mjs:1619-1627 routeLegs, komentarz ruleOf ~982); LIVE-E39-10 dotyczy tylko kształtu prośby `options.movement[id]` czytanej przez weto gracza, a sędzia judgeArrival jej nie czyta - porównuje tylko was.last.room z roomOfToken. Otwarte zostaje przeciągnięcie myszą (LIVE-E39-11) i to, czy przy niezapieczętowanym rule=null idzie karta tellUnlawful (próba nie znalazła wiadomości).

#### CD-04 - Komentarz i test R9132 twierdza, ze ballotRefusal odrzuca drugi glos; nie odrzuca - drugi glos zastepuje pierwszy

- **Gdzie:** `scripts/vote.mjs:845-847 (komentarz ballotFormHtml), scripts/vote.mjs:221-229 (ballotRefusal), scripts/vote.mjs:186 i 197-199 (recordBallot), scripts/tests-tier1.mjs:73173 (R9132)`
- **Obszar:** jakosc / zaufanie (glosowanie); **pewność:** high; **odczyt:** read; **stół potrzebny:** nie; **źródło:** E-trial-2-01
- **Dowód:** Z czytania kodu: ballotRefusal sprawdza tylko otwarta runde, nadawce, duplikaty, liczbe nazw i liste kandydatow - nie ma warunku 'glos juz oddany'. recordBallot zapisuje ballotStore.patch(sender.id, ...) bezwarunkowo, a jego wlasny naglowek mowi 'a second, before the close, replaces the first'. Tymczasem komentarz nad ballotFormHtml (1.2.130, EXP-PL-16) mowi 'A vote once cast cannot be changed - `ballotRefusal` refuses a second as cast already', test R9132 powtarza to samo jako przeslanke i mierzy tylko, czy zdanie jest w formularzu, a karta glosu mowi graczowi DRPG.Vote.ballotFinal 'Once you cast your vote, you cannot change it.'
- **Scenariusz:** Glosowanie otwarte; gracz oddaje glos na A ('Your vote is in.'). Z konsoli gracza: (await import('/modules/danganronpa-rpg/scripts/gm-bridge.mjs')).requestBallotCast(<runda>, ['<id B>']). Primary przyjmuje, wiersz ballotStore gracza ma choice [B], liczenie liczy B. Uczciwy klient nie dostaje drugiego okna (ballotFor zwraca cast:true, remind/resend pomijaja oddanych), wiec zmiana jest mozliwa tylko konsola.
- **Skutek:** Komentarz i test klamia o zachowaniu, a obietnica z karty glosu nie jest egzekwowana na glownym GM-ie; gracz moze zmienic tylko wlasny glos (nie cudzy), wiec szkoda dla gry jest ograniczona, ale nastepna osoba ufajaca komentarzowi uzna to za zabezpieczone.
- **Zalecenie:** Zdecydowac: albo dodac w ballotRefusal odmowe, gdy roundBallots(progress) ma juz wiersz sender.id (z kodem z REASONS, np. jak 'cast already'), i poprawic naglowek recordBallot, albo poprawic komentarz ballotFormHtml i R9132, ze glos konsoli moze zastapic poprzedni. Test R9132 powinien wtedy mierzyc odmowe na primary, nie tylko obecnosc zdania.
- **Weryfikacja niezależna:** Potwierdzone z czytania: ballotRefusal (vote.mjs:221-229) nie ma warunku 'glos juz oddany', recordBallot patchuje bezwarunkowo, a jego naglowek (186) mowi wprost 'a second ... replaces the first'; komentarz ballotFormHtml (845-847) i przeslanka R9132 (tests-tier1.mjs:73172) twierdza odwrotnie, R9132 mierzy tylko obecnosc zdania DRPG.Vote.ballotFinal w formularzu. Ani handleBallot (bridge-runs-records.mjs:902), ani wpis ACTION_VOTE_CAST (bridge-table.mjs) nie dokladaja strazy; grep 'cast already' trafia tylko w ten komentarz. Uczciwe UI nie daje drugiego okna, wiec szkoda dla gry mala, ale to komentarz klamiacy o zachowaniu i obietnica dla gracza bez egzekucji - major wedlug briefu.

#### CD-05 - Ofiara pulapki, ktora ja zauwazyla, dostaje po F5 (swoim lub glownego GM-a) nowe zaproszenie do rzutu otwarcia - straz CASE-57 jest tylko w trackerze

- **Gdzie:** `scripts/murder-rules.mjs:918-961 (resolveVictimOpening), 4776-4812 (rollOpening), 5038-5042 (openingStillWanted); wywolujacy: scripts/bridge-runs-acts.mjs:574-591 (reaskOwedOpening)`
- **Obszar:** poprawnosc przy stole / F5; **pewność:** medium; **odczyt:** read; **stół potrzebny:** nie; **źródło:** C-murder-1-01
- **Dowód:** Z czytania kodu. Sukces rzutu ofiary pulapki zostawia stage 'openingRoll' i pisze tylko endedBy:'noticed' (murder-rules.mjs:961). 'noticed' sprawdzaja wylacznie openingThrowerStands (4821), throwForPlayer (4858) i tracker (murder-ui.mjs:490-576, 803 reaskOpening). Natomiast reaskOwedOpening (bridge-runs-acts.mjs:574-591), uruchamiany na kazde advancement.ask - czyli przy ready gracza i przy kazdym drpgPrimaryReady - sprawdza tylko state.stage === 'openingRoll' i woła rollOpening(side, state). rollOpening nie czyta endedBy: openingTraitFor zwraca zachowany openingTrait (4951), askOpeningRoll wysyla zaproszenie, a postOpeningCard (4889-4917) publikuje ponownie karte 'Ten rzut jest twoj', bo resolveVictimOpening juz wycofal notki (retireOpeningNotices, 935). Na kliencie gracza openingStillWanted (5038) tez nie czyta endedBy, wiec okno sie otwiera. resolveVictimOpening/resolveOpening (5238) takze nie maja strazy 'noticed' - expect {stage:'openingRoll', openedAt} przechodzi. Hamulec jest jeden: rysowanie GM-a odmawia drugiego murderOpening w tym incydencie (roll-draw.mjs:1165-1170, 'rollThrown'), o ile pierwszy rzut ma wiersz w rollStore. Test tier 2 '1.2.122 CASE-57 CTRL-30' (tests-tier2.mjs:9150) pilnuje tylko trackera.
- **Scenariusz:** 1) GM otwiera pulapke (indirect), ofiara rzuca i zauwaza (sukces) - incydent stoi na openingRoll z endedBy 'noticed', GM jeszcze go nie konczy (ofiara ma darmowy Move). 2) Glowny GM robi F5 (albo gracz ofiary). 3) Klient gracza wysyla advancement.ask; reaskOwedOpening woła rollOpening. 4) Gracz dostaje nowa karte 'Ten rzut jest twoj' i okno rzutu otwarcia; rysowanie odmawia ('rollThrown'), petla throwOpeningRoll powtarza okno do TIMING.openingAttempts razy z ostrzezeniem 'openingRequired', a na koniec GM-owie dostaja szept 'openingDeclined' - ze gracz odmowil rzutu. Gdyby drugi rzut przeszedl (brak wiersza pierwszego rzutu w rollStore), porazka w resolveVictimOpening uruchomilaby pulapke, ktora ofiara zauwazyla - dokladnie blad CASE-57.
- **Skutek:** Myli ofiare (prosba o rzut, ktory juz oddala), GM-owie dostaja falszywy komunikat o odmowie; w gorszym wariancie (rzut nie odrzucony przez rysowanie) zauwazona pulapka sie zamyka. Scenariusz zwykly: F5 glownego GM-a w czasie, gdy GM rozstrzyga darmowy Move ofiary.
- **Zalecenie:** Jedna straz w regulach: openingStillWanted i resolveOpening/resolveVictimOpening zwracaja false/null przy state.endedBy === 'noticed'; reaskOwedOpening (lub rollOpening na wejsciu) tez. Test tier 2: po 'noticed' reaskOwedOpening nie wysyla zaproszenia ani karty, a drugi wynik ofiary nie zmienia stage.
- **Weryfikacja niezależna:** Potwierdzone z czytania: reaskOwedOpening (bridge-runs-acts.mjs:574-591) sprawdza tylko stage 'openingRoll', rollOpening, openingStillWanted (murder-rules.mjs:5038) i resolveOpening (5238) nie czytaja endedBy 'noticed'; ACTION_OPENING_RESULT w bridge-table.mjs:538 tez nie. Hamulec w rysowaniu (roll-draw.mjs:1165-1169) jest slabszy niz czytelnik zakladal: rzut, ktory GM rzucil za nieobecnego gracza, nie jest rysowany (drawsHere zwraca false dla GM-a, roll-draw.mjs:291), wiec nie ma wiersza w rollStore, a wiersze i tak znikaja po 30 min (keepRecord, rerollWindowMinutes) - wariant 'zauwazona pulapka sie zamyka' jest osiagalny, gdy gracz ofiary wraca po rzucie GM-a za niego. Brak proby harnessu.

#### CD-06 - Akcja pokoju o zasiegu 'present'/'others' wymienia z imienia ukrytego (Hide) gracza w kartce uzytkownika

- **Gdzie:** `scripts/facilities-gm.mjs:113-129, 169-170, 240-243`
- **Obszar:** tajnosc / Hide (S0-HIDE, 1.2.128); **pewność:** medium; **odczyt:** read; **stół potrzebny:** nie; **źródło:** F-clock-2-01
- **Dowód:** Z czytania: targetsOf (facilities-gm.mjs:91-96) bierze movement.mjs occupantsOf -> othersInNamedRoom -> countsAsPresent (movement.mjs:3902-3913), ktore odrzuca tylko Spectatora, Monokume, zmarlego i Foundry `hidden` (utils.mjs hiddenByGm:446-449). Hide nie pisze Foundry `hidden` (hide.mjs naglowek: 'no Foundry hidden'), tylko wlasna flage - wiec ukryty jest celem. Linie kartki wycina tylko veiledFrom, ktore pyta mask-gm.mjs veilInsiders (mask-gm.mjs:529-534: veilStore, czyli zaslona otwarcia), oraz nameFor dla maski (isMaskedActor). Wiersza z hideStore nic nie sprawdza, a t('hope', { name }) itd. ida do odpowiedzi mostu i do tellUse. Selektory (seenHere) od 1.2.128 pomijaja ukrytych (mask-gm.mjs:874-881 isHidingToken), ta droga nie. Brak proby.
- **Scenariusz:** 1) GM w Room Setup daje kuchni akcje z efektem Hope +1, zasieg 'present'. 2) Gracz B robi Hide w kuchni. 3) Gracz A w kuchni uzywa akcji z Facilities. 4) Kartka A (i odpowiedz w oknie) zawiera linie '<imie B>: +1 Hope'.
- **Skutek:** Gracz dowiaduje sie, ze konkretna osoba ukrywa sie w tym samym pokoju - dokladnie to, co Hide ma ukryc. Efekt na ukrytym moze stac (to regula), ale jego linia nie powinna trafic do innego gracza.
- **Zalecenie:** W applyEffects wyciac linie celu, gdy ukrywa sie przed ktorymkolwiek czytelnikiem (wiersz hideStore celu i czytelnik nie jest jego wlascicielem) - tak jak dla zaslony; albo rozszerzyc veilInsiders o ukrytych. Test tier 2 na wzor '1.2.121 a room action used beside a killer veiled ...'.
- **Weryfikacja niezależna:** Przeczytałem łańcuch: targetsOf -> occupantsOf -> othersInNamedRoom -> countsAsPresent odrzuca tylko Foundry `hidden` (utils.mjs hiddenByGm:446-449), a Hide pisze tylko flagę `hiding` (hide.mjs nagłówek); w applyEffects linię wycina jedynie veiledFrom -> veilInsiders (mask-gm.mjs:529-534, wyłącznie veilStore) i nameFor (tylko maska), więc linia '<imię ukrytego>: +1 Hope' trafia do odpowiedzi mostu i tellUse. Zasięg 'present'/'others' jest w FACILITIES.scopes (config.mjs:2442), czyli osiągalny z Room Setup; żadnej straży ani testu dla hideStore w facilities*.mjs nie ma. Bez czerwonego odczytu w harnessie, stąd medium.

#### CD-07 - Okno edycji projektu (nie-żywe) zapisuje Secret i Indirect murder zawsze, nie tylko zmienione: stare okno odsłania projekt zapieczętowany w międzyczasie

- **Gdzie:** `scripts/projects-ui.mjs:1335 (indirectMurder: result.murder), 1350 (secrecyChange(project.id, result.secret || result.murder || alwaysSecret, ...)), 1694-1712 (secrecyChange: wanted false i isSecret teraz -> { reveal: true })`
- **Obszar:** projekty (UI) / sekrety, wyścig dwóch GM-ów; **pewność:** medium; **odczyt:** read; **stół potrzebny:** nie; **źródło:** H-world-2-02
- **Dowód:** Z czytania kodu, brak próby. REFR-35 (EDIT_FIELDS, 568; komentarz 1314-1318) ogranicza zapis do pól zmienionych tylko dla name/target/img/glyph/room/trait/description. indirectMurder, condition, trigger i sekretność idą zawsze, z wartości narysowanych przy otwarciu. secrecyChange przy wanted=false i projekcie, który JEST teraz sekretny, daje { reveal: true }, a krok (projects-secrecy.mjs sightChange:515 revealChange) odsłania go. Okno ma keepFresh tylko dla listy 'Which project' (1256-1269). Menedżer tego problemu nie ma: tabela jest żywa (keepLive) i readManager porównuje z narysowanym (was, roomChanged).
- **Scenariusz:** GM A otwiera Edit publicznego projektu P (pole Secret narysowane puste). GM B w menedżerze zaznacza P jako Secret (albo Indirect murder z zabójcą) i zapisuje. GM A poprawia literówkę w nazwie i klika Save. secrecyChange(P, false) -> reveal: P staje się publiczny dla wszystkich graczy, a indirectMurder wraca na false (pułapka rozbrojona).
- **Skutek:** Wyciek sekretnego projektu (nazwa, istnienie) do wszystkich graczy i cicha utrata flagi pośredniego morderstwa po zwykłej poprawce nazwy, przy dwóch GM-ach lub gdy projekt zapieczętowano inną drogą (karta, preset) w trakcie otwartego okna. Projekty 'always secret' są chronione (krok odmawia reveal).
- **Zalecenie:** Tak jak EDIT_FIELDS: pisać secret/murder/condition/trigger tylko gdy isDirty na ich polu; dla secret przekazać do kroku stan narysowany (np. { reveal: true, drawnSecret: false }) i odmówić reveal, gdy projekt był narysowany jako publiczny, a teraz jest sekretny. Test tier 2: edycja z oknem otwartym przed seal innego GM-a.
- **Weryfikacja niezależna:** Przeczytałem projects-ui.mjs:1313-1350 i 1694-1712: `mine()`/EDIT_FIELDS (568) obejmuje tylko siedem pól, a indirectMurder, condition, trigger i secrecyChange idą zawsze z wartości formularza narysowanego przy otwarciu; secrecyChange(false) przy projekcie teraz sekretnym daje { reveal: true }, a sightChange (projects-secrecy.mjs:516) robi revealChange bez porównania ze stanem narysowanym. keepFresh okna (1256-1269) odświeża tylko listę triggerTarget. Wymaga okna otwartego w trakcie seal innego GM-a (albo drugiego okna tego samego GM-a) - realny wyścig, waga major zgodnie z briefem; bez próby, stąd medium.

#### CD-08 - Test 'with no full Gamemaster...' usuwa 'role' z obiektow User (delete user.role) - na prawdziwym v14 to wlasna wlasnosc danych, wiec GM traci role na reszte przebiegu

- **Gdzie:** `scripts/tests-tier2.mjs:81735-81749`
- **Obszar:** testy tier 2 / sprzatanie; **pewność:** medium; **odczyt:** read; **stół potrzebny:** tak; **źródło:** T2-9-01
- **Dowód:** Test podstawia getter: Object.defineProperty(user, 'role', { configurable: true, get: () => ASSISTANT }) na kazdym pelnym GM (lacznie z game.user), a w finally robi 'delete user.role' bez zapisanego deskryptora. W harnessie role to getter na prototypie (audit/harness/lib/shim.mjs:1044 'get role()'), wiec delete przywraca getter i test jest zielony. Na Foundry pola schematu dokumentu (User.role) inicjalizuje DataModel#_initialize jako wlasne wlasnosci instancji, wiec delete usuwa je calkiem: user.role === undefined, isGM (hasRole) -> false dla GM-a prowadzacego tier 2, az do ponownej inicjalizacji dokumentu. Dokladnie ta klasa bledu byla juz zmierzona dla User.active w E58 L1 (docs/dev/e39/CALIBRATION.md:23: 'delete user.active removes it ... left PlayerTwo then PlayerThree reading as not connected for the rest of the session'), naprawiona przez przywracanie po deskryptorze. tests-kit.mjs:695 ma gotowy helper standIn(obj, key, value), ktorego tu nie uzyto.
- **Scenariusz:** Lokalna bramka (Foundry v14 z aktywnym Dice So Nice), tier 2: po tescie 81719 game.user.role jest undefined; kolejny test 'a full Gamemaster's dice look on an unlinked token...' pyta needs(env.primaryGm()) i restore() runnera dziala jako nie-GM.
- **Skutek:** Na prawdziwym stole/bramce: GM przestaje byc GM-em we wlasnej przegladarce do najblizszego przeladowania/ponownej inicjalizacji usera - kolejne testy pomijane albo padaja, restore moze nie przywrocic swiata. Headless tego nie widac (shim ma getter), wiec CI jest zielone.
- **Zalecenie:** Zapamietac Object.getOwnPropertyDescriptor(user, 'role') i przywrocic go (albo uzyc standIn z tests-kit), jak L1 zrobil dla 'active'. Rozwazyc w shimie modelowanie pol schematu Usera (role) jako wlasnych wlasnosci danych, jak 'active' od 93f14e01.
- **Weryfikacja niezależna:** Koordynator: docs/dev/e39/CALIBRATION.md (E58 L1, 76a582d4) zmierzył na sandboxie v14, że `active` Usera jest własną, zapisywalną właściwością danych bez niczego na prototypie, a `delete user.active` zostawiło dwóch graczy 'niepołączonych' do końca sesji. `role` jest polem tego samego schematu, więc `delete user.role` po defineProperty najpewniej zostawia GM-a bez roli (isGM false) do ponownej inicjalizacji dokumentu. Samego `role` na v14 nie odczytano - stąd medium.

### Minor

| Id | Tytuł | Gdzie | Pewność | Odczyt | Źródło |
| --- | --- | --- | --- | --- | --- |
| CD-09 | SEC-T2-02 (druga polowa): falszywy card.takenOver od niegłownego GM-a nie jest dziura w kodzie, ale zaden test nie odroznia 'glowny' od 'dowolny GM' - mutant przezywa R9020 | `scripts/card-takeover.mjs:135; scripts/tests-tier1.mjs:71495-71497; audit/harness/scenario` | high | red | A-bridge-3-01 |
| CD-10 | liftMorningDraft po cichu wyrzuca szkic porannej linii GM-a, gdy magazyn ma już linię; raport nazywa to 'kept' | `scripts/migrate.mjs:1277-1282, 1290-1314; scripts/gm-stores.mjs:2156-2163` | high | red | B-gmstores-2-01 |
| CD-11 | Karta zgłoszenia celu nie jest związana ze zgłoszeniem: stara kopia (drugi GM, F5, wymieniony cel) zalicza cel, którego nie dotyczy | `scripts/motives-ui.mjs:223-258; scripts/motives.mjs:333-342` | high | red | C-murder-3-01 |
| CD-12 | murder.mjs: 1.2.130 dodał do fasady refuseParkedBetrayal; nagłówek i wiersz code.md dalej mówią 69 nazw (32 z murder-rules.mjs) | `scripts/murder.mjs:15-19, 38` | high | red | C-murder-3-07 |
| CD-13 | reachability na cyklu: węzeł bywa osiągalny, a wynik zależy od kolejności wierszy w magazynie - wbrew komentarzowi 'nor one on a cycle' | `scripts/case-schema.mjs:604-636` | high | red | D-invest-3-01 |
| CD-14 | touchesTracks nie widzi usuniecia calej przestrzeni flag modulu przez ForcedDeletion; komentarz mowi, ze kazda pisownia sie liczy | `scripts/states.mjs:117-141` | high | red | F-clock-2-05 |
| CD-15 | Druga zmiana zegara w trakcie blysku zostawia klase drpg-flicker na body na stale | `scripts/transitions.mjs:219 (clearFlashes w onClockHeard), 102-113` | high | red | I-rest-1-01 |
| CD-16 | wireKitTabs wlacza z powrotem przycisk stopki narysowany jako disabled (takze przy pierwszym rysowaniu); drpgWindow({ tabs }) nie ma zadnego wywolania produkcyjnego | `scripts/ui-kit.mjs:384-403 (footerFor: b.disabled = !mine), 422-423, 1524-1529` | high | red | I-rest-2-03 |
| CD-17 | fitAffine uznaje male panele daleko od rogu ekranu za zdegenerowane - prog nie jest niezmienniczy wzgledem skali, komentarz mowi 'wszystkie punkty na jednej prostej' | `scripts/glass-geometry.mjs:1253-1269` | high | red | I-rest-3-01 |
| CD-18 | Komentarz keepActionsResource twierdzi, ze '-=' nic nie usuwa w v14; straz przepuszcza '-=actions' | `scripts/resources.mjs:73-75,101-111` | high | red | I-rest-5-01 |
| CD-19 | Pięć ścieżek i18n zapisanych dwa razy: pierwsza wartość jest martwa, a w Season.* to stary tekst | `lang/pl.json:7376+7661, 7378+7662, 7401+7663, 7403+7664, 9661+9698; lang/en.json:7821+7858` | high | red | L-pl-2-01 |
| CD-20 | Naglowek narrow.css: 'jedyne !important w tym pliku' - jest ich 12 | `styles/narrow.css:20-22, 136; realne !important: 143-144, 258-259, 457-460, 467, 519, 521,` | high | red | S-2-01 |
| CD-21 | Pod Stained Glass powiadomienie w rogu nie mowi swojego rodzaju: odmowa wyglada jak zwykla informacja | `styles/stained-glass.css:2264-2273, 3604-3611 (por. 1781-1783, 2487-2490)` | high | red | S-3-01 |
| CD-22 | Pod Stained Glass dopasowanie nazwy kafla (--drpg-tile-text) nic nie robi; regula 'THE FITTER MAY SHRINK' jest martwa i jej komentarz klamie | `styles/stained-glass.css:3986-4001 (przegrywa z 4764-4771 i 409-411)` | high | red | S-3-02 |
| CD-23 | R81 i R86: asercja kolejnosci przez indexOf napisu, ktorego w kodzie juz nie ma - porownanie z -1 zawsze prawdziwe | `scripts/tests-tier0.mjs:4854, scripts/tests-tier0.mjs:5043` | high | red | T0-1-01 |
| CD-24 | R1196 i R1259: 'zapis wewnątrz kroku kolejki' czytany przez bodyOf bez `until`, więc zapis PO zamknięciu kroku w tej samej funkcji liczy się jako zapis w kroku | `scripts/tests-tier0.mjs:20896 (R1196), scripts/tests-tier0.mjs:21665 (R1259)` | high | red | T0-3-01 |
| CD-25 | R148: połowa o Tamper (mine:false nie oddaje pokoju) w świecie harnessu nic nie mierzy - przechodzi z usuniętą strażą bezpieczeństwa *(zweryfikowane: Potwierdzone z czytania: R148 (tests-tier1.mjs:5439-5445) porownuje mine:false z mine:true bez needs() o nieznany slad w pokoju ucznia, a cleanup.mjs:320 rozni )* | `scripts/tests-tier1.mjs:5439-5445 (R148); scripts/cleanup.mjs:320` | high | red | T1-1-01 |
| CD-26 | R3958: negatywne asercje czytaja nie te pliki - indeksy przesuniete po podziale E54, wiec powrot tamperAttemptStore/gmTamperAttempts przeszedlby niezauwazony | `scripts/tests-tier1.mjs:64599, 64609` | high | red | T1-9-01 |
| CD-27 | R5400: asercja 'the look is a copy' jest prawdziwa z konstrukcji - atrapa tokena sama klonuje w toObject() | `scripts/tests-tier1.mjs:65248-65254` | high | red | T1-9-03 |
| CD-28 | E16-T31 (Search obok otwartej kryjowki) mierzy wylacznie brak skutku i przechodzi, gdy Search w ogole sie nie wykonal | `scripts/tests-tier2.mjs:90372-90394 (petla, performAction w 90385), 90411-90413 (equal)` | high | red | T2-10-01 |
| CD-29 | E16-T25: czesc 'own' ([0, 0] kart od wlasnej akcji Dynamic GM-a) nie ma kotwicy, ze akcja doszla do okna opisu | `scripts/tests-tier2.mjs:89403-89406 (performAction i read.own), 89427 (equal)` | high | red | T2-10-02 |
| CD-30 | Test 'Students shows each acting student's actions and Free Move' nie mierzy zasianych wartosci: obie strony licza te same funkcje actions.mjs na tych samych aktorach | `scripts/tests-tier2.mjs:105903-105952 (oczekiwanie 105947-105950)` | high | red | T2-12-01 |
| CD-31 | tipPlacement 'helper' przyjmuje klucz w dowolnym pozycyjnym argumencie (poza pierwszym), nie w argumencie nazwanym w HELPERS | `scripts/tests-tips.mjs:81-87, 99` | high | red | TX-1-04 |
| CD-32 | Detektor 'prawdy z konstrukcji' (R157, check contract) przepuszcza kilka oczywistych form asercji, ktore nic nie mierza | `scripts/tests-lint.mjs:372-384 (trueByConstruction), 390-413 (vacuousAsserts), 416-430 (ne` | high | red | TX-2-01 |
| CD-33 | Crimson (#b3324a) jako kolor tekstu na Ink: 2.84:1, poza tools/contrast-pairs.json | `styles/danganronpa.css:1987-1990 (.drpg-budget-empty), 4442-4451 (.drpg-overruled-stamp), ` | medium | red | S-dr-1-06 |
| CD-34 | Asystent GM-a z konsoli przeprowadza na glownym chapter.end, body.discover i voice.reset; rola sprawdzana tylko po stronie pytajacego *(zweryfikowane: Potwierdzone: handleBodyDiscover/handleChapterEnd/handleVoiceReset (bridge-runs-records.mjs:808-852) nie czytaja sender.role, gmOnly przepuszcza Asystenta (brid)* | `scripts/bridge-table.mjs:1206-1221; scripts/bridge-runs-records.mjs:808-852; por. 866 (sea` | high | read | A-bridge-1-02 |
| CD-35 | Fasada gm-bridge.mjs dostala nowa logike i 9 nowych eksportow; wiersz w .claude/rules/code.md nieaktualny | `scripts/gm-bridge.mjs:94-263; .claude/rules/code.md wiersz scripts/gm-bridge.mjs` | high | read | A-bridge-2-02 |
| CD-36 | Komentarz reguly 'action' w allowed-now.mjs mowi, ze Analyze to jedyny klucz otwarty w trialu, a od 1.2.128 jest tez Palm | `scripts/allowed-now.mjs:58-60` | high | read | A-bridge-3-03 |
| CD-37 | Martwa sciezka szkicu i komentarz, ktory klamie: lista kontrolna nie ma pol kampanii, a komentarz mowi, ze sa czytane i malowane z powrotem | `scripts/season-setup.mjs:1005-1047 (readDraft, paintDraft), 1322-1347 (komentarz w wireSet` | high | read | B-gmstores-1-04 |
| CD-38 | Reset sezonu drugiego pelnego GM-a: sukces oglaszany tylko na ekranie glownego, naciskajacy nie dostaje nic | `scripts/season-wipe.mjs:363, 377-385, 978-987; scripts/season-setup.mjs:1473` | high | read | B-gmstores-3-01 |
| CD-39 | Komentarze i tabela code.md licza nazwy i kafelki sprzed 1.2.130 | `scripts/gm-panel.mjs:10-14, 171-172, 707, 736, 936; .claude/rules/code.md wiersze gm-panel` | high | read | B-gmstores-3-02 |
| CD-40 | Odczyt stanu wiersza (monocub/dead/unfound/alive) skopiowany trzy razy w gm-students.mjs | `scripts/gm-students.mjs:711, 830-838, 900` | high | read | B-gmstores-3-04 |
| CD-41 | Naglowek murder-rules.mjs nie zgadza sie z kodem (lista importow, eksportow i stanu) | `scripts/murder-rules.mjs:39-64` | high | read | C-murder-1-03 |
| CD-42 | Ogloszenie ciala z okna 'Uczniowie znalezli cialo' na drugim pelnym GM-ie gubi `by: "witnesses"` - stempel odkrycia zapisuje 'gm' | `scripts/body.mjs:179-182, 1106; scripts/bridge-runs-records.mjs:815-816; scripts/bridge-ta` | high | read | C-murder-2-03 |
| CD-43 | Komentarz askAtTheLights mowi, ze okno pyta po wszystkim innym, co robi koniec Eclipse - od T1 pyta przed zegarem | `scripts/eclipse.mjs:1316-1323` | high | read | C-murder-2-04 |
| CD-44 | Naglowek murder-ui.mjs nieprawdziwy po T1: 'listens to no socket and sends nothing' i 'exports nothing that murder.mjs did not'; martwy przycisk Silence now | `scripts/murder-ui.mjs:12-13, 26, 611-632, 705-707, 847-851, 940-943` | high | read | C-murder-2-05 |
| CD-45 | Poprawka słów celu w oknie Edit wymienia cel: zaliczony wraca do open i może dać drugie 3 Hope w tym samym rozdziale | `scripts/motives-ui.mjs:298-307; scripts/motives.mjs:262-264` | high | read | C-murder-3-02 |
| CD-46 | SPEC 'Przebieg zaliczenia' 2: GM nie zaliczy celu sam z panelu GM-a ani ze Students - tylko z karty postaci | `scripts/motives-ui.mjs:315-319, 377-383` | high | read | C-murder-3-04 |
| CD-47 | dice-hold.mjs paintHeld: eksport bez czytelnika, z komentarzem 'the suite's reading' | `scripts/dice-hold.mjs:146-149` | high | read | C-murder-3-08 |
| CD-48 | Trwale ostrzezenie o odrzuconym polu Save mowi 'undefined' dla pol bez wpisu w FIELD_LABELS (room, author, scene, recipient, realType, tie, zone* ...) | `scripts/investigation.mjs:608-617, 2886-2890` | high | read | D-invest-1-03 |
| CD-49 | Komentarze o cenie Tamper nadal mowia o zejsciu do znaku Sanity, gdy nie ma akcji - nieaktualne od E64 | `scripts/cleanup.mjs:70-71, 1641-1646, 1647-1650` | high | read | D-invest-2-02 |
| CD-50 | Odmowa Analyze na wlasnym kliencie GM-a nie jest nikomu powiedziana, a komentarz twierdzi, ze jest | `scripts/action-analyze.mjs:284; scripts/bridge-asks.mjs:1012-1016` | high | read | D-invest-4-01 |
| CD-51 | Naglowek voice-tile.mjs mowi, ze lista niczego nie zapisuje poza blokada GM i ze trzy przyciski kafla wysylaja - od E129 jest ich wiecej | `scripts/voice-tile.mjs:95-102` | high | read | G-voice-2-04 |
| CD-52 | openBodyLoot ocenia wiersze dla `taker`, ale takeFromBody bierze ponownie myCharacter() w chwili Take | `scripts/anonymity.mjs:371-378, 424, 529-530` | high | read | G-voice-4-03 |
| CD-53 | Komentarz w restoreSceneVisionMode twierdzi, ze `-=key` nic nie usuwa - sprzeczne z odczytem LIVE-E30-01 w CLAUDE.md | `scripts/fog.mjs:997-999` | high | read | H-world-1-02 |
| CD-54 | Naglowek sheet-audit.mjs opisuje stara regule usuniecia przedmiotu ('discard' zepsutego przedmiotu) | `scripts/sheet-audit.mjs:92-93` | high | read | H-world-3-01 |
| CD-55 | dressedHiding to zwykly Set placeable'i - trzyma zniszczone tokeny przez cala sesje | `scripts/visibility.mjs:898` | high | read | H-world-4-01 |
| CD-56 | Komentarz 'Exported for R3430' przy strokeHalo - funkcja nie jest eksportowana i R3430 jej nie nazywa | `scripts/fog-reveal.mjs:890-895` | high | read | H-world-4-03 |
| CD-57 | Naglowek tables-editor.mjs przypisuje temu plikowi addResult, editResult, dropResult, placeResultDialog | `scripts/tables-editor.mjs:5-10` | high | read | H-world-4-04 |
| CD-58 | Komentarz w transferRefusal mowi, ze Steal i Plant sa otwarte w sali Class Trial - kod je tam odrzuca | `scripts/inventory.mjs:1107-1108` | high | read | H-world-5-01 |
| CD-59 | Naglowek addDiscardButton twierdzi 'Only ever on a broken item' - od 1.2.119 przycisk jest na kazdym przedmiocie | `scripts/sheet-inventory.mjs:577-589` | high | read | H-world-5-02 |
| CD-60 | JSDoc ownershipMap opisuje mape sprzed S17-31 (NONE dla nie-widzow), kod daje wszystkim OBSERVER | `scripts/projects-secrecy.mjs:371-395` | high | read | H-world-6-02 |
| CD-61 | Komentarze mowia, ze Move prowadzi do wlasnego okna odprawy, ktorego nie ma od E100 | `scripts/config.mjs:1631-1634, 3671-3673` | high | read | I-rest-1-02 |
| CD-62 | Po odpauzowaniu pasek pauzy zostaje 'duchem' w windows i puls dalej maluje odlaczona pelnoekranowa kanwe | `scripts/glass.mjs:3895-3900 (pauseGame), 3689-3694 (pruneWindows), 2128-2129 i 2177 (pulse` | high | read | I-rest-2-01 |
| CD-63 | Komentarze SETTINGS.morningLineDraft i SETTINGS.motive opisuja stan sprzed 1.2.130 | `scripts/settings.mjs:199, 789-802, 2917` | high | read | I-rest-3-02 |
| CD-64 | Podpisy tokenow projektow nie odswiezaja sie po zmianie nazwy projektu: galaz clientSettingChanged dla projectMeta i daggerheart.Countdowns nigdy nie odpala (to ustawienia swiata) | `scripts/hover-name.mjs:345-358 (naglowek 176-180)` | high | read | I-rest-4-01 |
| CD-65 | redrawGrace: komentarz mowi, ze Reduced motion zamyka okno (beat 0), a kod zwraca wtedy 420 ms | `scripts/motion.mjs:261-265` | high | read | I-rest-4-03 |
| CD-66 | Dwa teksty diagnostyki mgły odsyłają do zakładki Doors po kolumnę „This is a room”, która jest w zakładce Rooms | `lang/en.json:7243 (DRPG.Fog.checkNoRooms.detail), lang/en.json:7253 (DRPG.Fog.notRoom.unma` | high | read | L-en-01 |
| CD-67 | Odmowa przesunięcia zegara każe nacisnąć „Move to Stage 6 in the incident tracker”, a trackera nie ma takiego przycisku | `lang/en.json:5512 (DRPG.Clock.rewindDuringIncident), lang/en.json:5573 (DRPG.Panel.advance` | high | read | L-en-02 |
| CD-68 | Vote.executionFailed odsyła do „Players window”, okno nazywa się Students | `lang/en.json:2606 (DRPG.Vote.executionFailed)` | high | read | L-en-03 |
| CD-69 | Pięć kluczy Season.* i Fog.checksScenes bez czytelnika; zapowiedziany sweep E101 zostawił je, a hint.scenes opisuje usuniętą zakładkę | `lang/en.json:6917-6918 (Season.step.sound, hint.sound), 6935-6936 (step.hallTokens, hint.h` | high | read | L-en-04 |
| CD-70 | DRPG.Rest.allowedIn czytają już tylko testy; komentarz config.mjs:1843 twierdzi, że okno nim nazywa pokoje | `lang/en.json:4380; scripts/config.mjs:1843` | high | read | L-en-05 |
| CD-71 | DRPG.Mask.card (PL) mówi, że ukrycie trwa także po końcu incydentu, a kod kończy je przy zamknięciu, gdy ofiara zginęła, i przy wyjściu z pokoju | `lang/pl.json:541` | high | read | L-pl-1-01 |
| CD-72 | Mastermind.dialogIntro (PL) gubi zasadę zgody gracza i moment wyboru | `lang/pl.json:1511` | high | read | L-pl-1-05 |
| CD-73 | Nazwa gry przetłumaczona wbrew słowniczkowi: „Dowód prawdy” za Truth Bullet, „przenoszenie ciała” za Move the Body | `lang/pl.json:5579 (Bridge.what.bullet.give), 6394-6397 (Tamper.watched)` | high | read | L-pl-2-04 |
| CD-74 | motion.css: naglowek opisuje trzy czasy i trzy petle, a jest szesc czasow, 14 nieskonczonych animacji i literalne czasy w arkuszach | `styles/motion.css:4-21, 23, 63, 68; przyklady literalow: styles/components.css:1494 (12s i` | high | read | S-2-03 |
| CD-75 | Komentarz o przypinaniu stopki opisuje mechanizm wycofany w E21 C2a (pinFooterAcrossScroll w utils.mjs) | `styles/danganronpa.css:4911-4921` | high | read | S-dr-1-01 |
| CD-76 | Token --drpg-bar-pct martwy: deklarowany i pisany, nieczytany nigdzie; dwa komentarze opisuja wycofany gradient | `styles/danganronpa.css:242-246, 9566-9578; scripts/sheet-sidebar.mjs:262; scripts/anonymit` | high | read | S-dr-1-02 |
| CD-77 | Deklaracje kolorow przegrywajace z inna regula tego pliku (martwe), niewidoczne dla check css | `styles/danganronpa.css:7870-7880, 4317-4321, 7451-7455` | high | read | S-dr-1-05 |
| CD-78 | Komentarze o siatce akcji ('zawsze piec, nigdy mniej', 'regula auto-fill nigdy nie zadzialala') przecza kaskadzie | `styles/danganronpa.css:1592-1608, 2933-2939, 11161-11163, 11204-11243` | high | read | S-dr-1-07 |
| CD-79 | Migotanie pod Monokuma Legacy celuje w nieistniejace #drpg-status - pasek statusu gracza nie rozblyska | `styles/danganronpa.css:18369` | high | read | S-dr-2-01 |
| CD-80 | Komentarze wskazuja funkcje i pliki sprzed podzialow E54/E41 | `styles/danganronpa.css:11776, 12512, 12588, 13235, 13436, 17261` | high | read | S-dr-2-03 |
| CD-81 | R30: 'lock < kill' prawdziwe z konstrukcji - killCharacter jest tylko w trial-progress.mjs, doklejonym za verdict.mjs | `scripts/tests-tier0.mjs:2550-2555` | high | read | T0-1-02 |
| CD-82 | R7: 'pole bookmarka, ktorego nic nie zapisuje' sprawdzane jako dowolny klucz obiektu w dowolnym pliku - dla 16 z 46 pol test jest praktycznie pusty | `scripts/tests-tier0.mjs:1443-1453` | high | read | T0-1-03 |
| CD-83 | R379 i R553 sklejaja kilka listenerow tego samego zdarzenia w jednej deklaracji w jeden klucz; wiersz drugiego listenera spectator-dead.mjs mowi nieprawde | `scripts/tests-tier0.mjs:10283, 10297-10299, 10182, 11760-11763, 11625; scripts/spectator-d` | high | read | T0-2-01 |
| CD-84 | R354: asercja 'grupa przed placeCast' przechodzi trywialnie dla grupy, ktorej nie ma w RESET_STEPS | `scripts/tests-tier0.mjs:13127-13132` | high | read | T0-2-02 |
| CD-85 | Liczby w nazwach, komunikatach i komentarzach testów rozjechały się z tym, co testy sprawdzają (R1252, R1256, R1159, R1157, R1254, R1059) | `scripts/tests-tier0.mjs:21284, 21358 (R1252); 21565 (R1256); 20504 (R1159); 20041-20043 (R` | high | read | T0-3-02 |
| CD-86 | R3420: wiersz 'menus' sam dopasowuje oczekiwanie do wyniku i headless nic nie mierzy | `scripts/tests-tier0.mjs:24486, :24499, :24515` | high | read | T0-4-01 |
| CD-87 | R8060: wiersze, które tylko czegoś zabraniają, przechodzą, gdy klucz zniknie albo zmieni nazwę | `scripts/tests-tier0.mjs:27477 (CORE-37), :27481 (ROLL-29), :27488 (STG-51), :27494 (STG-87` | high | read | T0-4-02 |
| CD-88 | "no localise-or-fallback that can never reach its fallback" czyta stałą listę 11 plików sprzed podziałów E34/E41/E54 i nie widzi żywego przypadku w projects-ui.mjs | `scripts/tests-tier1.mjs:1029-1047; scripts/projects-ui.mjs:1108; scripts/player-status.mjs` | high | read | T1-1-02 |
| CD-89 | "no module rule decides whether a sheet tab is shown" obiecuje każdą regułę modułu, a czyta tylko danganronpa.css | `scripts/tests-tier1.mjs:1210-1257` | high | read | T1-1-04 |
| CD-90 | R9255 obiecuje w nazwie odmowe na przegladarce gracza, a jej nie czyta | `scripts/tests-tier1.mjs:70911-70947` | high | read | T1-10-01 |
| CD-91 | Dwa testy bez warunku, ze mierzona rzecz w ogole zaszla: R8348 (`anims[0]?.finish()`) i R8874 (`named` moze byc 0) | `scripts/tests-tier1.mjs:69479-69485, 69995-70011` | high | read | T1-10-02 |
| CD-92 | R9338: polska polowa 'in both languages' jest sprawdzana tylko wtedy, gdy przegladarka gra po polsku | `scripts/tests-tier1.mjs:73776-73786` | high | read | T1-10-03 |
| CD-93 | R299: komentarz twierdzi, ze test nigdy nie byl uruchomiony, a 27.11.2026 przebiegl na The Forge i padl - porazka nieopisana w tescie *(zweryfikowane: Potwierdzone: komentarz R299 (tests-tier1.mjs:15390-15398 i klauzule b-d, f) mowi 'still has not run'/'NEVER RUN', a F3-forge-PC-2.md FORGE-09e wymienia R299 z )* | `scripts/tests-tier1.mjs:15336-15408 (komentarz R299), 15390-15398` | high | read | T1-2-01 |
| CD-94 | R115: polowa 'swiata' (dom to podlinkowana szkola, nigdy sala rozprawy) jest w harnessie spelniona z definicji | `scripts/tests-tier1.mjs:12320-12322` | high | read | T1-2-03 |
| CD-95 | Trzy tytuły testów (R-registry) obiecują stopkę Season setup / checklisty, której testy już nie mierzą - wręcz mierzą przeciwieństwo | `scripts/tests-tier1.mjs:22157 (R3532), 22636 (R3533), 22832 (R3584); docs/dev/R-REGISTRY.m` | high | read | T1-3-01 |
| CD-96 | R815 i R832 obiecują w nazwie zachowanie, którego od MURDER-03 nie ma; ich przypadki 'czekanie świadka' i 'sfałszowany voice.applied' niczego nie mierzą, a cały kod czekania świadka w voice.mjs jest martwy *(zweryfikowane: Potwierdzone z czytania: deathVoiceGone (voice.mjs:1292-1302) poza galezia zimna zwraca zawsze true, petla swiadkow pomija `row.gone !== false` (1117), wiec wai)* | `scripts/tests-tier1.mjs:27304 (R815), 27406-27445, 27554 (R832), 27629-27670; scripts/voic` | high | read | T1-4-01 |
| CD-97 | Stan stołu sprawdzany przez must() zamiast odstawienia albo podstawienia: fałszywa czerwień przy runTests() na prawdziwym stole | `scripts/tests-tier1.mjs:25325 (R619); 31799, 31841, 31896, 31931, 31971, 32006, 32059, 321` | high | read | T1-4-03 |
| CD-98 | Ten sam blok spisu tooltipów skopiowany w 9 testach | `scripts/tests-tier1.mjs:29193-29251 (R4751), 29252-29328 (R4752), 29329-29390 (R4753), 293` | high | read | T1-4-05 |
| CD-99 | R6405 i R6914 mierza to samo (cleanup.mjs report/free i destroyTools/listOf) pod dwoma numerami | `scripts/tests-tier1.mjs:41869-41885 (R6914), scripts/tests-tier1.mjs:41940-41966 (R6405)` | high | read | T1-6-01 |
| CD-100 | R1332: oczekiwana wartosc foundryTools liczona z odczytu - brak launchera ('missing') przechodzi | `scripts/tests-tier1.mjs:45587-45588, 45621, 45629` | high | read | T1-6-02 |
| CD-101 | R3576 i R3577 tna blok 'E105 FT, BATCH 3' do konca pliku, a za nim stoi juz sekcja THE TOKEN HUD | `scripts/tests-tier1.mjs:55148, 55196; styles/danganronpa.css:18454, 19060` | high | read | T1-7-01 |
| CD-102 | R1494 konczy sie FAIL, a nie skipem, gdy testy uruchamia GM niebedacy glownym | `scripts/tests-tier1.mjs:50852 (takze poza porcja: 18328, 74603)` | high | read | T1-7-02 |
| CD-103 | Tytul R1406 twierdzi, ze Monokuma Legacy zostawia tosty Foundry bez zmian, a od E105 batch 3 Legacy je ubiera | `scripts/tests-tier1.mjs:49152; styles/danganronpa.css:18478-18493` | high | read | T1-7-03 |
| CD-104 | Powielone pomocniki i jeden powielony pomiar w testach CSS i arkusza | `scripts/tests-tier1.mjs:48005-48048 i 48151-48186 (R1373, R1580); 54301-54307, 54359-54365` | high | read | T1-7-05 |
| CD-105 | R7404 obiecuje 'none `a.name`' w szesciu pickerach, a mierzy tylko, ze kazdy plik zawiera gdziekolwiek jedno nameAsSeen( | `scripts/tests-tier1.mjs:63317-63339` | high | read | T1-9-02 |
| CD-106 | lightsOnOne zwraca 'row' przeczytany po tym, jak jego wlasny finally usunal ten wiersz - polowa 'the row after the lights' w tescie T1 DAY-04 jest prawdziwa z konstrukcji | `scripts/tests-tier2.mjs:4200-4212 (helper); uzycie: scripts/tests-tier2.mjs:121072-121074` | high | read | T2-1-01 |
| CD-107 | CTRL-55: 'settles the card' mierzone regexem po zrodle, a 'the roller is whispered once' jednym nacisnieciem | `scripts/tests-tier2.mjs:9333-9360` | high | read | T2-1-02 |
| CD-108 | Martwe sprzatanie sladow: t.delete() na zamrozonych refach z remnantsOn rzuca TypeError, ktory catch polyka | `scripts/tests-tier2.mjs:88066 (E15-T3 Contribution), 90317 (E16-T30); ten sam wzorzec poza` | high | read | T2-10-03 |
| CD-109 | E51-T21 nie mierzy juz tego, co obiecuje: liczba '1 character changed' nie moze dzis wyjsc 2, a galaz ciszy nigdy sie nie wykonuje | `scripts/tests-tier2.mjs:95831-95873; scripts/gm-students.mjs:906-970` | high | read | T2-11-01 |
| CD-110 | r121-R-2: polowa testu o dwoch cyfrach nigdy sie nie wykonuje - warunek max >= 12 przy ustawieniu ograniczonym do 10, galaz else ustawia read.digits = true | `scripts/tests-tier2.mjs:117541-117550` | high | read | T2-13-01 |
| CD-111 | CTRL-80/REFR-63: polowa 'Silence now' mierzy stala - przycisk jest wylaczony na sztywno, a redraw trackera po wyciszeniu nie jest asertowany | `scripts/tests-tier2.mjs:10155-10210 (test '1.2.122 CTRL-80 REFR-63 REFR-38'); scripts/murd` | high | read | T2-2-01 |
| CD-112 | Nazwa testu S0-MASKLEFT przeczy jego asercji o drodze 'victim alive' | `scripts/tests-tier2.mjs:10212 (nazwa) vs 10260-10261, 10285-10286` | high | read | T2-2-02 |
| CD-113 | "a Fear on a neutral roll feeds the right Monokuma" liczy oczekiwany wynik funkcja modulu (readDuality), ktora czyta tez sama nagroda - przy zepsutym odczycie Fear test przechodzi jako 'nic nie nakarmiono'; komentarz o 'prawdziwym stole' nieaktualny od E58 L1 | `scripts/tests-tier2.mjs:28053-28087` | high | read | T2-3-01 |
| CD-114 | Opisy/nazwy obiecuja wiecej niz test mierzy: 'dwoch GM-ow' / 'inny GM' to w praktyce sam primary, a CORE-30 mierzy trzy z czterech okien | `scripts/tests-tier2.mjs:24494-24541, 27929-27977, 24746-24823, 20387-20470` | high | read | T2-3-02 |
| CD-115 | Trzy testy mierzą mniej, niż obiecuje ich nazwa lub komentarz | `scripts/tests-tier2.mjs:35113-35117; 36307-36308 z 36358-36361; 35901-35920` | high | read | T2-4-01 |
| CD-116 | Oczekiwanie testu liczone ta sama regula co implementacja; polowa 'Prep przed morderstwem' niemierzona w swiecie z cialem | `scripts/tests-tier2.mjs:40070-40119` | high | read | T2-5-01 |
| CD-117 | Testy tier 2, ktorych nazwa obiecuje zachowanie, a mierza regex po zrodle albo jedna galaz | `scripts/tests-tier2.mjs:47355-47373, 47696-47758, 47123-47154, 43906-43949, 41704-41727` | high | read | T2-5-03 |
| CD-118 | Komentarz w tescie przeczy CLAUDE.md o `-=key` na v14 | `scripts/tests-tier2.mjs:38177-38180 (oraz 44330, 44384, 44901, 45008)` | high | read | T2-5-05 |
| CD-119 | Test naprawy w oknie Students 'AND THE BULLETS STAY' mierzy tautologie: ok(Array.isArray(bulletsOf(victim))) | `scripts/tests-tier2.mjs:56458-56461` | high | read | T2-6-01 |
| CD-120 | Komentarz i komunikaty testu Tamper klamia po E64: mowia o Sanity, ktorej zwykly Tamper juz nie pobiera | `scripts/tests-tier2.mjs:50817-50822, 50919-50925` | high | read | T2-6-03 |
| CD-121 | Nazwa i komentarz testu 'a GM who is not the primary announces no body and is told whose it is' mowia odwrotnie niz asercja (od E128 oczekuje 0 komunikatow) | `scripts/tests-tier2.mjs:70265-70371; scripts/body.mjs:205-215` | high | read | T2-8-01 |
| CD-122 | 'the dead channel opens when the body is found': polowa asercji jest stala (deathVoiceGone zawsze true od T1 MURDER-03), a nazwa i naglowek obiecuja zaleznosc od odkrycia ciala | `scripts/tests-tier2.mjs:69201-69247; scripts/voice.mjs:1292-1302` | high | read | T2-8-02 |
| CD-123 | 'the scan at ready ages a forged message by Foundry's creation stamp' nie sprawdza, ze timestamp zostal cofniety - na prawdziwym Foundry moze nic nie mierzyc | `scripts/tests-tier2.mjs:68065-68109` | high | read | T2-8-04 |
| CD-124 | A10-7: liczba adresatow karty Find Passage porownana sama ze soba | `scripts/tests-tier2.mjs:77827-77829` | high | read | T2-9-02 |
| CD-125 | Oczekiwane wartosci brane z odczytu: pochodzenie wiersza wylomu (E15-T13) i itemId celu naprawy (E15-T15) | `scripts/tests-tier2.mjs:79506 (E15-T13), 80012 (E15-T15)` | high | read | T2-9-03 |
| CD-126 | E68 C11: element 'the reason's words' karty odmowy mierzy tylko nazwe projektu | `scripts/tests-tier2.mjs:79255` | high | read | T2-9-04 |
| CD-127 | E91 C2: komentarz opisuje odmowe przez otwarcie Class Trial, a test robi z ucznia Monocuba; 'Read' wymienia Hope i Sanity, a asercja czyta tylko akcje | `scripts/tests-tier2.mjs:77836-77895` | high | read | T2-9-05 |
| CD-128 | judge() rozstrzyga skip przed zlapana porazka: test, ktory polknal nieudane ok(), a potem trafil na falszywa sonde env.*, wychodzi jako skip, nie fail | `scripts/tests-kit.mjs:465-467` | high | read | TX-1-01 |
| CD-129 | Czytniki *Fetch rodzin i arkuszy CSS nie sprawdzaja res.ok - brakujacy plik czyta sie jako tekst 'Not Found', a straz 'pusty tekst' nigdy nie strzela | `scripts/tests-kit.mjs:1840-1842, 1888-1890, 1936-1938, 1984-1986, 2032-2034, 2080-2082, 21` | high | read | TX-1-02 |
| CD-130 | Siatka incydentu: komentarze licza niezmienniki zle (16 i 14, jest 17), a tabela INVARIANTS 'jak nazywa je porazka' nie jest czytana nigdzie | `scripts/tests-grid.mjs:6 ('sixteen invariants'), 181-200 (INVARIANTS, 'The fourteen questi` | high | read | TX-2-03 |
| CD-131 | guardArmGmYes zuzywa 'tak' GM-a przed ostatnimi odmowami; naglowek twierdzi, ze straze zmieniajace stan sa pytane ostatnie | `scripts/bridge-guards.mjs:109-113, 1150-1160; scripts/bridge-runs-records.mjs:594-604; scr` | medium | read | A-bridge-1-01 |
| CD-132 | caseMark pisany jako caly obiekt z lokalnej kopii: rownolegly zapis drugiego GM-a moze zgubic tiesSettledAt i cofnac decyzje 'not tied' | `scripts/gm-stores.mjs:2318-2321 (markCase), 2345-2352 (markUpgrade na kazdym GM-ie), 2365-` | medium | read | B-gmstores-1-01 |
| CD-133 | clearMorningLine porownuje z lokalna kopia: linia wpisana przez drugiego GM-a tuz przed czyszczeniem przepada, a komentarz obiecuje, ze zostaje | `scripts/gm-stores.mjs:2279-2291; clock.mjs:452 i 473 (odczyt w morningInputs, czyszczenie ` | medium | read | B-gmstores-1-02 |
| CD-134 | Autopsy: plan wybrany przy otwarciu okna, nieczytany ponownie przy Issue; autopsySent zapisywane jako cale pole - mozliwa druga kopia Autopsy dla kazdego ucznia | `scripts/gm-items.mjs:1866-1876, 1918-1924; scripts/case-realize.mjs:434-446` | medium | read | B-gmstores-1-03 |
| CD-135 | Despair Flow: ponowne otwarcie po zmianie drugiego GM-a gubi niezapisane zmiany przydziałów (zakładka Students), choć komentarz mówi, że niesie 'pola, które GM edytował' | `scripts/gm-team-dialog.mjs:69-80, 94-101, 104-127, 428-438` | medium | read | B-gmstores-2-02 |
| CD-136 | Pozostali GM-owie dostaja 'stan: Monocub', choc Apply wyslal tylko zaproszenie | `scripts/gm-students.mjs:943-948, 956-957, 974-978` | medium | read | B-gmstores-3-05 |
| CD-137 | Limity Hope Monocuba licza sie z Hope i maksimum dokumentu na GM, wbrew notce DESP-26 | `scripts/monocub.mjs:883 (addToPurseNow), 865 (refundCubHopeNow, czesc sakiewki), 901 (CUB_` | medium | read | C-murder-1-02 |
| CD-138 | Wiersze deklaracji innego Eclipse i wiersze zgubione przy ready nie zamykaja swoich kart GM-a (REFR-64 cofniete dla tych drog) | `scripts/eclipse.mjs:1081-1083, 1209, 1273-1285, 1294-1314` | medium | read | C-murder-2-02 |
| CD-139 | Krok Level Up za cele nie chroni wiersza w locie (E42-05): F5 między zapisem Level Upu a zapisem motivesGiven daje go drugi raz przy Finish | `scripts/motives-ui.mjs:487-493` | medium | read | C-murder-3-03 |
| CD-140 | INV-07: karta 'fee nie pobrane' pozwala na drugi, wspolbiezny chargeForUnfoundKeys na glownym GM-ie - podwojne Despair; komentarz obiecuje wiecej, niz stempel daje | `scripts/key-remnants.mjs:829-841 (nowe w 1.2.130), 737-815` | medium | read | D-invest-1-01 |
| CD-141 | missingKeyRows (lista Monokuma's Reveal) nie stosuje limitu Key Remnantow sprawy, choc keyPlanStatus i komentarz CASE-29 tak opisuja jego regule | `scripts/key-remnants.mjs:565-586 vs 598-630` | medium | read | D-invest-1-04 |
| CD-142 | coverGiveBack przyjmuje jako 'rzut ukrycia' dowolny krytyczny rzut gracza tej postaci *(zweryfikowane: Potwierdzone (cleanup.mjs:1465-1476): dla pakietu gracza sprawdzane sa tylko actorId, userId, isCritical i brak 'cover', bez rodzaju rzutu (Pick the Lock i Take)* | `scripts/cleanup.mjs:1469-1476` | medium | read | D-invest-2-01 |
| CD-143 | Relay 'action' pułapek: gracz może zgłosić nieodbytą akcję i odpalić (a tym samym rozbroić) pułapkę projektu/sabotażu z dowolnego miejsca *(zweryfikowane: Potwierdzone: RELAYED_ROOM (traps.mjs:907) nie ma 'action', guardRelayRoom przepuszcza, handleTrapEvent podaje hit i projectId wprost do onActionResolved, a ale)* | `scripts/traps.mjs:870-884, 1049-1077, 294` | medium | read | D-invest-3-02 |
| CD-144 | Darmowe powtorzenie podsluchu Listen polyka akcje, gdy GM odmowi albo glos nie dziala - brak karty i brak platnej drogi | `scripts/action-listen.mjs:274, 359-369; scripts/eavesdrop-gm.mjs:116-140` | medium | read | D-invest-4-02 |
| CD-145 | Search: pokoj oprozniony miedzy sprawdzeniem przed cena a odczytem sawFree - gracz placi i rzuca w pusty pokoj; komentarz odwraca przypadek | `scripts/action-search.mjs:502-546, 128-131` | medium | read | D-invest-4-03 |
| CD-146 | Tamper: `free` GM-a omija tylko sprawdzenie przed menu, cena i tak jest pobierana w cleanup.mjs | `scripts/action-tamper.mjs:228-244, 297` | medium | read | D-invest-4-04 |
| CD-147 | Zajęcie zatrzymanego werdyktu (TRIAL-03) nie obejmuje wszystkich dróg: drugi GM zamyka zatrzask dopiero po odpowiedzi głównego, a droga Assistant GM omija kolejkę głównego | `scripts/verdict.mjs:1130-1179 (finishVerdict), scripts/verdict.mjs:1110-1113 (finishRoute)` | medium | read | E-trial-1-01 |
| CD-148 | Konsola nie pokazuje przycisku werdyktu, dopóki wynik głosowania nie jest ogłoszony, choć spec i komentarze mówią, że werdykt na ogłoszenie nie czeka | `scripts/trial-floor.mjs:214-216; scripts/trial-floor-ui.mjs:1502-1505; komentarze scripts/` | medium | read | E-trial-1-02 |
| CD-149 | TRIAL-14: ostrzeżenie o rozłączonym objectorze jest wysyłane raz na sesję na osobę, nie raz na Objection - klucz tury nie odróżnia dwóch Objections w debacie | `scripts/trial-floor.mjs:682-685 (goneTurnOf), scripts/trial-floor.mjs:721-742 (holderGone,` | medium | read | E-trial-1-03 |
| CD-150 | Zwrot ceny Objection, ktora wygasla bez GM-a (TRIAL-09), sledzi przejecie roli glownego GM-a hookiem userConnected, nie drpgPrimaryChanged - stary wasPrimary gubi przejecie | `scripts/trial.mjs:1798-1811, 1864-1877` | medium | read | E-trial-2-02 |
| CD-151 | Sweep klucza Truth Bullet: answer key usuwany przed deleteEmbeddedDocuments; gdy usuniecie rzuci, przedmioty zostaja bez klucza, a krok 'sweep' liczy sie jako zrobiony | `scripts/chapter.mjs:244-250, 771-772` | medium | read | E-trial-2-03 |
| CD-152 | Okno wyboru strefy nie wraca po odmowie lub braku odpowiedzi na 'trial.side' | `scripts/trial-zones-ui.mjs:563-566, 595-601` | medium | read | E-trial-2-04 |
| CD-153 | Zwrot znacznika Sanity na kliencie GM-a czyta dokument, nie wartosci trzymane przez GM-ow (asymetria z zaplata i zwrotem Hope) | `scripts/price.mjs:323-328` | medium | read | E-trial-3-01 |
| CD-154 | Komentarz payPrice: dwa okna GM-a 'placa dwa rozne kroki' - przy nakladajacych sie naciśnięciach drugie dostaje null, nie nastepny krok | `scripts/price.mjs:190-198, 207, 224-231` | medium | read | E-trial-3-02 |
| CD-155 | Pytanie przed cofnieciem zegara jest liczone przy nacisku, a cofniecie czyta zegar od nowa - bez porownania; latch puszcza po 10 s, wiec mozna potwierdzic dwa pytania | `scripts/hud.mjs:1341` | medium | read | F-clock-1-01 |
| CD-156 | Work on / Sabotage: wybrany projekt, ktory zniknal z listy, po cichu zamienia sie na pierwszy z listy | `scripts/action-project.mjs:192` | medium | read | F-clock-1-02 |
| CD-157 | Briefing Tamper liczy obserwatorow bez seenHere - zdradza ukrytego (Hide) gracza i zaslonietego zabojce | `scripts/action-briefing.mjs:227-235` | medium | read | F-clock-2-02 |
| CD-158 | Odpoczynek stemplowany zegarem sprzed okna wyboru - po 'Next time of day' w trakcie okna akcja przepada, a zyski sa cofane | `scripts/rest.mjs:315, 322, 349-362` | medium | read | F-clock-2-03 |
| CD-159 | Experience z efektu czasowego przezywa reset sezonu (i bonus statystyki, gdy grupa 'advancement' odznaczona) | `scripts/timed-effects.mjs:66-88; scripts/character.mjs:176-183; scripts/gm-stores.mjs:1117` | medium | read | F-clock-2-04 |
| CD-160 | Efekt 'koniec stanu' czyta znaczniki z karty, poza meansWrite, w przeciwienstwie do Health/Sanity/Hope tej samej funkcji | `scripts/facilities-gm.mjs:210-222` | medium | read | F-clock-2-06 |
| CD-161 | CENTRED_NOTICES nie jest juz rejestrem nadawcow: opis actionResult wymienia 5 miejsc, a nazwe stawia ponad tuzin plikow (czesc pisana przez GM-a) | `scripts/notice-centre.mjs:31-41 (opis actionResult i zdanie 'Each poster names itself here` | medium | read | G-voice-1-03 |
| CD-162 | Drugi Reroll tego samego rzutu Work liczy zwrot akcji od pierwszego rzutu (versions[0]), nie od stanu po poprzednim Rerollu *(zweryfikowane: Logika potwierdzona: claimedOn czyta versions[0] (reroll.mjs:376), keepRerolledVersion dopisuje poprzednia wersje na koniec, versions[0] zostaje pierwszym rzute)* | `scripts/reroll.mjs:2173-2177 (settleActionRefund), scripts/reroll.mjs:374-383 (claimedOn)` | medium | read | G-voice-2-01 |
| CD-163 | Reroll Searcha kasuje przedmiot wskazany przez claim itemId - gracz z konsoli moze zatrzymac pierwszy znalezisko i dostac drugie *(zweryfikowane: Potwierdzone (reroll.mjs:1294-1304): bez plantu `first` to actor.items.get(bookmark.itemId), a itemId jest claimem gracza bez wiazania z rekordem Searcha. Nie p)* | `scripts/reroll.mjs:1299-1304 (settleSearch), scripts/action-pipeline.mjs:566 (ROLL_CLAIMS.` | medium | read | G-voice-2-02 |
| CD-164 | followOwnTrack w paintControls czyta micHold po raz drugi na kazdy krok mowcy - 'one hold a step' (COMM-47) juz nie jest prawda, a R8279 tego nie widzi | `scripts/voice-tile.mjs:697-718 (voiceStep), :1019-1026 (followOwnTrack), :1138-1142 (paint` | medium | read | G-voice-2-03 |
| CD-165 | Drugi GM, ktory dostal slowa karty po powrocie, podaje powracajacemu graczowi gorsze slowa niz GM-autor: bez 'lines' (linia 'ty' zamieniona na 'on') i bez czytelnikow karty zawoalowanej bez watku | `scripts/secret.mjs:1153-1159 (answerWordsRequest), 1701-1704 (onSecretPacket, galaz GM)` | medium | read | G-voice-3-01 |
| CD-166 | Okno rzutu nie zdejmuje narzuconej przewagi/niekorzysci, gdy suma zrodel spada do zera w trakcie otwarcia okna (odwrotny kierunek REFR-18) | `scripts/roll-dialog.mjs:271-272 (forceConfig), 1252-1286 (forceAdvantage), 136-146 (redraw` | medium | read | G-voice-3-02 |
| CD-167 | endMask i liftVeil kasuja wiersz GM-ow przed oddaniem wygladu tokenom - przerwanie zostawia osierocone '?' / zaslone bez zadnego sprzatania | `scripts/mask-gm.mjs:365-376, 586-597` | medium | read | G-voice-4-01 |
| CD-168 | Licznik 'czeka' przy wierszu Timeline: po przelaczeniu z widoku gracza czyta stary DOM (0), a bez okna liczy inna regula niz waitingEntry | `scripts/messenger-gm.mjs:636-645 (oraz 98-108, 288-292, 333-338)` | medium | read | G-voice-4-02 |
| CD-169 | Publiczna wiadomosc gracza z konsoli moze zagrac kazdemu dzwiek zdarzenia GM-a (death, bodyFound, execution, verdict) *(zweryfikowane: Potwierdzone (sfx-play.mjs:765-783, sfx.mjs:124-147): dla autora-gracza odcinane sa tylko klucze ignoresVolume, wiec publiczna karta z flags.sfx 'death'/'bodyFo)* | `scripts/sfx-play.mjs:765-783; scripts/sfx.mjs:124-147` | medium | read | G-voice-4-04 |
| CD-170 | Reroll Keep Watch oddaje znacznik Sanity, ktory mogl nie zostac pobrany, i czyta stres z dokumentu zamiast przez meansWrite | `scripts/infiltrate-reroll.mjs:146-156` | medium | read | G-voice-5-01 |
| CD-171 | Karta safeword napisana z konsoli gracza omija okno powtorzenia glownego GM-a *(zweryfikowane: Potwierdzone (safeword.mjs:342-363 i hook 480-497): okno powtorzenia jest tylko w hearSafeword na glownym, hook createChatMessage podnosi karte i pauzuje na kaz)* | `scripts/safeword.mjs:480-497, 342-363` | medium | read | G-voice-5-02 |
| CD-172 | Spectator oznaczony (lub odznaczony) przez GM-a, ktory nie jest primary, nie dostaje widoku tajnych projektow do przeladowania | `scripts/projects.mjs:2947-2962 (seeAsSpectators), 2929, 441-442, 399-400` | medium | read | H-world-1-01 |
| CD-173 | Token ukrywajacej sie postaci stworzony w trakcie ukrycia jest najpierw rysowany bez flagi | `scripts/hide.mjs:425, 255-267, 382` | medium | read | H-world-4-02 |
| CD-174 | Wyrzucenie usuwa caly stos (system.quantity > 1) za jeden rzut i jeden slad | `scripts/use-items.mjs:1032-1036` | medium | read | H-world-5-03 |
| CD-175 | Licznik wejsc/wyjsc warty (Keep Watch) moze zgubic krok przy dwoch rownoczesnych przejsciach | `scripts/watch-gm.mjs:160-176` | medium | read | H-world-6-01 |
| CD-176 | Tarcza Isometric Perspective bez zadnego testu; unpark zmienia kolejnosc i 'once' hookow | `scripts/iso-shield.mjs:137-144,171,178-182` | medium | read | H-world-7-05 |
| CD-177 | Powiadomienie z czatu rysowane po await, bez sprawdzenia, czy wiadomosc jeszcze istnieje | `scripts/popup.mjs:1420-1423, 1494-1506; scripts/secret.mjs:122 (WORDS_CEILING_MS = 4000)` | medium | read | I-rest-2-04 |
| CD-178 | addOverflow/takeOverflow gubia punkt, gdy primary nie odpowie, choc checkOverflow ma na to sciezke HERE | `scripts/overflow.mjs:294-301, 312-318, 376, 456` | medium | read | I-rest-3-03 |
| CD-179 | spendAction i takeMove na kliencie GM-a czytaja akcje i granty z dokumentu, nie z kolejki audytu (ROLL-26 domknal tylko granty i takeBackRefund) | `scripts/actions.mjs:200-255 (spendAction), 349-366 (takeMove)` | medium | read | I-rest-4-02 |
| CD-180 | Angielska liczba mnoga „Truth Bullets” w polskich zdaniach obok odmienianego „Truth Bullety” | `lang/pl.json:411, 412, 2379, 3528, 3689, 3690, 3699, 3705, 3713, 3714, 3764, 3783, 3827, 3` | medium | read | L-pl-1-03 |
| CD-181 | Okno Ustawienia pokoi nazywa tabele Tier „pulą globalną”, wbrew jednej nazwie z E109 (D33/D34) | `lang/pl.json:3553 (Vault.manageNote), lang/pl.json:3584 (Vault.globalPool); scripts/room-s` | medium | read | L-pl-1-04 |
| CD-182 | Znaczenie PL odbiega od EN w kilku tekstach: „drawn” jako „wylosowany”, „while it stays open”, „stood down” | `lang/pl.json:6661 (Rolls.flagsTitle), 9322 (Contract.instead.chat-content-visible), 6650 (` | medium | read | L-pl-2-05 |
| CD-183 | components.css: komentarz twierdzi, ze komunikator nie jest .drpg-panel - jest nim od E21 C6a | `styles/components.css:481-487` | medium | read | S-2-04 |
| CD-184 | Reguly pseudo-elementow <progress> (8903-8934) nieosiagalne, a dwa komentarze sobie przecza | `styles/danganronpa.css:8862-8934, 8958-8960, 9566-9587` | medium | read | S-dr-1-03 |
| CD-185 | Sprzeczne komentarze o kolejnosci warstw kaskady (modul vs system vs rdzen) - uzasadnienie wielu !important | `styles/danganronpa.css:1739-1741, 2495-2497, 3097-3104, 3738-3741, 6437-6440, 6480-6481, 6` | medium | read | S-dr-1-04 |
| CD-186 | Starsze skany zrodla bez podlogi odczytu: R3, R5, R13 (2. kierunek), R14, R15, R16, R23, R129 przechodza, gdy ich wzorzec przestanie cokolwiek trafiac | `scripts/tests-tier0.mjs:1196-1214 (R3), 1306-1333 (R5), 1844-1847 (R13), 2166-2186 (R14), ` | medium | read | T0-1-04 |
| CD-187 | R346: wiersze z werdyktem 'held' nie sa sprawdzane, a HELD dalej liczy samo judgedFor( | `scripts/tests-tier0.mjs:9826-9827, 9837-9838, 9870, 9918-9924; por. 9575-9581, 9666-9681` | medium | read | T0-2-03 |
| CD-188 | R1335, R1336, R1352 i R1357 mierzą to samo co R6750 i R6753; gałąź R1336 o przyciskach DialogV2 jest dziś nieosiągalna | `scripts/tests-tier0.mjs:22185-22229 (R1335), :22230-22296 (R1336), :22485-22527 (R1352), :` | medium | read | T0-4-03 |
| CD-189 | Kilka skanów świata bez needs(world.atLeast(...)) - na świecie bez danych przechodzą puste | `scripts/tests-tier1.mjs:1073-1131 ("every stash a character owns agrees with the room it i` | medium | read | T1-1-03 |
| CD-190 | R8928 mierzy funkcje, ktora od MURDER-03 zwraca prawie zawsze true; jedyna galaz, ktora moze dac co innego, nie jest czytana | `scripts/tests-tier1.mjs:72848-72857; scripts/voice.mjs:1292-1302` | medium | read | T1-10-04 |
| CD-191 | R3652 pada (nie skip) u kazdego GM-a, ktory kiedykolwiek przelaczyl widok Map/Table | `scripts/tests-tier1.mjs:9177` | medium | read | T1-2-02 |
| CD-192 | Wymagania swiata sprawdzane przez must() zamiast needs(world.*) - pusty swiat daje FAIL zamiast skip (regula 7 kontraktu) | `scripts/tests-tier1.mjs:10975 (R3332), 11057 (R3151), 11231 (R3152), 12256 (R114), 12404 (` | medium | read | T1-2-04 |
| CD-193 | R8839: przypadek 'a mute that rejects ... never throws' nie wykryje braku .catch | `scripts/tests-tier1.mjs:32331-32338; scripts/voice-client.mjs:974-980` | medium | read | T1-4-02 |
| CD-194 | R3821 w tier 1 moze naprawde zapisac silencedDead, gdy pierwszy student swiata jest smiercia trzymana przez GM-ow | `scripts/tests-tier1.mjs:38272-38276; scripts/incident-store.mjs:1000-1006` | medium | read | T1-5-01 |
| CD-195 | R8835 czyta i czysci rzeczywisty stan raportow sluchu modulu zamiast wlasnej mapy | `scripts/tests-tier1.mjs:32516-32532; scripts/voice.mjs:2623` | medium | read | T1-5-02 |
| CD-196 | R5431, R5432, R5434: 'same' porownuje dwa odczyty kaskady bez sprawdzenia, ze ktorykolwiek trafil w regule | `scripts/tests-tier1.mjs:57797 (R5431), 57846 (R5432), 57917 (R5434)` | medium | read | T1-8-01 |
| CD-197 | aloneTogether sprawdza fixture przez ok()/equal(), wiec 123 testy maja z gory zaliczone asercje - licznik 'measured nothing' nie zlapie testu, ktorego wlasna asercja sie nie wykona | `scripts/tests-tier2.mjs:851, 853, 858 (helper); 123 wywolan w pliku` | medium | read | T2-1-03 |
| CD-198 | Wymagania swiata/srodowiska sprawdzane przez must() zamiast needs() (regula 7: 'world requirements skip, they do not fail') | `scripts/tests-tier2.mjs:8437 (CASE-32: needs tylko sceneOnScreen, a must(placed.length >= ` | medium | read | T2-1-04 |
| CD-199 | E60-T16 na harnessie mierzy tylko kopie i odbicie zapisu gracza; droga nakladania wygladu z tytulu nie jest mierzona, 'drawn:false' nie odroznia braku rzutu od braku wygladu, a test zalezy od niepinowanego diceLookKind | `scripts/tests-tier2.mjs:100363-100503; scripts/dice-look.mjs:154-166; scripts/settings.mjs` | medium | read | T2-11-02 |
| CD-200 | E49-A8-T1 nie sprawdza, ze Details sie otworzyly - 'okno sie nie ruszylo' przechodzi trywialnie, gdy klik nic nie robi | `scripts/tests-tier2.mjs:106092-106141 (klik 106124, asercja 106129, 106140)` | medium | read | T2-12-02 |
| CD-201 | E110-T4: polowa 'the engine that plays a state runs on the primary alone' jest czytana tylko na primary i powtarza wzor z kodu - mutant bez straznika isPrimaryGm() przechodzi | `scripts/tests-tier2.mjs:113486` | medium | read | T2-13-02 |
| CD-202 | Owijki socket.emit, Hooks i ui.notifications instalowane przed try - wyciekaja, gdy fixture aloneTogether albo flushTraceDigest rzuci | `scripts/tests-tier2.mjs:15331-15383 (A11-7), 15560-15578 (PV6), 15661-15697 (PV7), 15793-1` | medium | read | T2-2-03 |
| CD-203 | 'a sound that plays is never reported as unplayable' nie sprawdza, ze dzwiek w ogole poszedl | `scripts/tests-tier2.mjs:42280-42322` | medium | read | T2-5-02 |
| CD-204 | Fixture'y z game.actors zamiast cast(n) - pierwszy 'character' moze byc Monokuma, Monocub lub zmarlym; zaleznosc od kolejnosci | `scripts/tests-tier2.mjs:39828, 40136, 40203, 41391, 42464, 42549, 47824` | medium | read | T2-5-04 |
| CD-205 | 'Analyze outside a Class Trial still costs exactly one action' nie mierzy kosztu jednej akcji; odmowa czytana tylko jako null | `scripts/tests-tier2.mjs:50763-50810` | medium | read | T2-6-02 |
| CD-206 | Test 'the old cards' rewrite that did not read back' puszcza klauzulę po całym logu czatu, a połyka tylko ChatMessage.updateDocuments; komentarz mówi, że nic nie zapisuje | `scripts/tests-tier2.mjs:62644-62700 (komentarz 62651-62652, wywołanie 62683); scripts/migr` | medium | read | T2-7-01 |
| CD-207 | Test kompaktowania nie sprawdza, że wiersz i tombstone 'pod cięciem' w ogóle były w store przed cięciem | `scripts/tests-tier2.mjs:61418-61427` | medium | read | T2-7-02 |
| CD-208 | Dwa testy pulapek 'alone' uznaja za wypalenie pulapki dowolna nowa wiadomosc na czacie, a nie firedAt | `scripts/tests-tier2.mjs:75154-75164 (a trap that waits for somebody alone counts the room ` | medium | read | T2-8-03 |
| CD-209 | E14-T3: 'tunel i ruch GM-a nie pytaja o klucz' sprawdzane tylko jako 'nie odmowione slowami klucza' | `scripts/tests-tier2.mjs:84389-84411` | medium | read | T2-9-06 |
| CD-210 | R1b (bridgeTableProblems krok 3) uznaje za straz kazda funkcje eksportowana przez bridge-guards.mjs, takze nie-straze | `scripts/tests-kit.mjs:2185, 2214-2219` | medium | read | TX-1-03 |
| CD-211 | killCharacter niszczy Truth Bullets przed zapisem flagi smierci; gdy flaga nie wejdzie, student zyje bez swoich bulletow | `scripts/death.mjs:222-228 (killCharacter), 452-466 (destroyBullets), 64-65 i 86-91 (markDe` | low | read | C-murder-1-04 |
| CD-212 | onGmLeft konczy znalezisko GM-a, ktory tylko stracil gniazdo - drugi scoring tej samej obserwacji nadpisuje wynik | `scripts/observe.mjs:1846-1849, 1500-1523, 919-941` | low | read | D-invest-2-03 |
| CD-213 | Ogon czyta tailStore bez whenHydrated przy przejsciu, Dashu i koncu dnia | `scripts/tail-gm.mjs:44-46,118-121,146-148,157-159` | low | read | H-world-7-02 |
| CD-214 | zoneCoverage probkuje na wysokosci 0, a tokenZone na wysokosci tokenu | `scripts/zone-geometry.mjs:138` | low | read | H-world-7-03 |

### Nit

| Id | Tytuł | Gdzie | Pewność | Odczyt | Źródło |
| --- | --- | --- | --- | --- | --- |
| CD-215 | Komentarze o limicie dlugosci bridge-table.mjs nieaktualne | `scripts/bridge-table.mjs:1694, 1697; .claude/rules/code.md (akapit wave 2: 'bridge-table.m` | high | red | A-bridge-1-03 |
| CD-216 | Liczba eksportow call-gm.mjs w naglowku i w wierszu code.md nieaktualna | `scripts/call-gm.mjs:19-27; .claude/rules/code.md (wiersz call-gm.mjs: '23 names exported, ` | high | red | G-voice-3-04 |
| CD-217 | Tabela w .claude/rules/code.md liczy fog.mjs na 57 wlasnych nazw, plik eksportuje 58 | `scripts/fog.mjs (eksporty) vs .claude/rules/code.md wiersz fog.mjs` | high | red | H-world-1-05 |
| CD-218 | Liczniki katalogu dzwiekow nieaktualne po dodaniu motivePassed w 1.2.130 | `scripts/config.mjs:5217, 5369-5370` | high | red | I-rest-1-04 |
| CD-219 | glass.mjs ma 3902 linie i nie podlega check lengths | `scripts/glass.mjs (caly plik); tools/check.mjs part lengths` | high | red | I-rest-2-08 |
| CD-220 | Komentarz w dh-settings.mjs powoluje sie na nieistniejacy klucz DRPG.Players.stressMax | `scripts/dh-settings.mjs:138` | high | red | I-rest-4-04 |
| CD-221 | Trzymanie zrodla regexem sprawdza obecnosc, nie strukture (ROLL-26 'queued' i podobne) | `scripts/tests-tier2.mjs:110663-110664 (ROLL-26), 109903 (CORE-34 boostTells), 108402-10840` | high | red | T2-12-03 |
| CD-222 | Czytniki CSS/okien oceniaja liste selektorow jako calosc: slowo w jednym ramieniu (albo w :not()) licencjonuje wszystkie ramiona | `scripts/tests-css.mjs:624-631 (meaningReads: named = row.words.test(where), where to cala ` | high | red | TX-2-02 |
| CD-223 | rasterOf sprawdza powrot 'H<x>' do poczatku runu, ale nie 'h-<n>': run zamkniety h-N z N rozna od szerokosci czytany jest jako pelny prostokat | `scripts/tests-glyphs.mjs:207-213` | high | red | TX-2-04 |
| CD-224 | Eksporty czytane tylko we wlasnym pliku | `scripts/bridge-guards.mjs:2318, 2321, 2335 (RELAYED_REFUSAL_PREFIXES, RELAYED_REFUSAL_KEYS` | high | read | A-bridge-1-04 |
| CD-225 | Polpauza w komentarzu | `scripts/utils.mjs:1362` | high | read | A-bridge-1-06 |
| CD-226 | Naglowek bridge-runs-records.mjs nie wymienia runow dodanych w E128 i 2.0 | `scripts/bridge-runs-records.mjs:2-13` | high | read | A-bridge-2-03 |
| CD-227 | Komentarz w events.mjs mowi o 'consequence' i 'or else' motywu, ktorych juz nie ma | `scripts/events.mjs:75-87` | high | read | A-bridge-2-04 |
| CD-228 | roundAllowed powtarza regule incidentHoldsHour, ktora plik juz importuje | `scripts/boundary.mjs:348-353` | high | read | A-bridge-3-04 |
| CD-229 | Komentarz wiersza kursora mowi o rolach GM-a, a od linii T4 licznik obejmuje kazda role | `scripts/season-setup.mjs:690-694` | high | read | B-gmstores-1-05 |
| CD-230 | Komentarz giveToEveryone mowi, ze pojedyncze Daj dzieje sie na przegladarce GM-a, ktory nacisnal; od E38 idzie do glownego | `scripts/gm-items.mjs:1680-1682` | high | read | B-gmstores-1-06 |
| CD-231 | motiveTimer i oldMotiveGone na świecie sprzed 1.1.37 dają dwa sprzeczne szepty w jednym przebiegu | `scripts/migrate.mjs:437-489, 1235-1265; lang/en.json:6586` | high | read | B-gmstores-2-03 |
| CD-232 | Raport przebiegu wstrzymanego bramką D2-13 ma 'skipped' jako napis, a zwykły raport ma tablicę | `scripts/migrate.mjs:1829, 1945 wobec 1842` | high | read | B-gmstores-2-04 |
| CD-233 | hideBodyTiles eksportowane, ale nieczytane nigdzie poza plikiem | `scripts/migrate.mjs:1343-1360` | high | read | B-gmstores-2-05 |
| CD-234 | Scalenie T4 wstawilo kolumne mikrofonu miedzy komentarz 'THE ROLE' a kod, ktory opisuje | `scripts/gm-students.mjs:342-361 (komentarz ROLE), 362-426 (kod mikrofonu T4), 428-474 (ROL` | high | read | B-gmstores-3-03 |
| CD-235 | Linia Next 'nextReadyBy' wstawia imie GM-a do innerHTML bez esc | `scripts/gm-panel.mjs:965-967, 1178` | high | read | B-gmstores-3-06 |
| CD-236 | Naglowek vault.mjs mowi o trzynastu nazwach stash-reach.mjs, re-eksportuje dwanascie | `scripts/vault.mjs:15-17` | high | read | B-gmstores-3-09 |
| CD-237 | Zdublowane importy tych samych nazw (statyczny i import()) | `scripts/handover.mjs:29, 655, 835; scripts/season-wipe.mjs:23, 379; scripts/gm-panel.mjs:5` | high | read | B-gmstores-3-10 |
| CD-238 | Wygrany Ghost Bet przy pelnej sakiewce: liczony jako wyplacony i komunikat 'wygrales 0 Hope' | `scripts/monocub.mjs:2101-2107 (settleBets)` | high | read | C-murder-1-05 |
| CD-239 | onTokenStood: parametr ms dziala tylko dla pierwszego sluchacza | `scripts/crossing-settle.mjs:114-121` | high | read | C-murder-1-06 |
| CD-240 | Drobne komentarze niezgodne z kodem: tooLong 'in characters' liczy bajty; setFinalTrial 'Announces to the table' nic nie oglasza | `scripts/motives.mjs:218-221; scripts/mastermind.mjs:885-889` | high | read | C-murder-2-06 |
| CD-241 | Zdrada w Eclipse: okno notatki po zapłacie nie mówi, że zamknięcie wysyła deklarację (DAY-08 poprawione tylko dla Direct Murder) | `scripts/action-murder.mjs:318-329` | high | read | C-murder-3-06 |
| CD-242 | death-fade.mjs: LEGACY_GROUPS i restOutOfStep eksportowane bez czytelnika poza plikiem | `scripts/death-fade.mjs:37, 329` | high | read | C-murder-3-09 |
| CD-243 | Dosłowny bajt NUL w źródle testów tier 1: grep i narzędzia tekstowe traktują cały plik jako binarny | `scripts/tests-tier1.mjs:36493` | high | read | COORD-01 |
| CD-244 | Karta 'glowny GM nie odpowiedzial' rowniez przy bledzie (failed) - takze gdy rzucil wlasny chargeForUnfoundKeys glownego | `scripts/key-remnants.mjs:837-839` | high | read | D-invest-1-02 |
| CD-245 | Trzy komentarze nie zgadzaja sie z kodem | `scripts/key-remnants.mjs:990-994, 1133-1141; scripts/investigation.mjs:343-346` | high | read | D-invest-1-05 |
| CD-246 | Martwe eksporty: caseMapAllOpen (czytany tylko w swoim pliku), archiveKeyPlan (tylko testy) - znane od audytu 1.2.118 | `scripts/investigation.mjs:1191; scripts/key-remnants.mjs:227; re-eksport investigation.mjs` | high | read | D-invest-1-06 |
| CD-247 | Drobne w wierszu 'Erased at a clean-up' i w karcie digestu | `scripts/investigation.mjs:822-825; scripts/remnants.mjs:809` | high | read | D-invest-1-07 |
| CD-248 | Martwe lub nieczytane eksporty i warunek | `scripts/truth-bullets.mjs:173, 2041; scripts/observe.mjs:1356` | high | read | D-invest-2-04 |
| CD-249 | SearchTokens.report bez pokoi na scenie wypisuje surowy magazyn wszystkich scen | `scripts/search-tokens.mjs:487-490` | high | read | D-invest-2-05 |
| CD-250 | Komentarz ringPassNow mówi 'Exported for the suite (E90-T3)', a funkcja nie jest eksportowana ani wołana przez testy | `scripts/remnant-ring.mjs:604-610` | high | read | D-invest-3-03 |
| CD-251 | Nagłówki stash-reach.mjs i vault.mjs mówią o 13 nazwach re-eksportowanych, vault.mjs re-eksportuje 12 (bez tellStashDisturbed) | `scripts/stash-reach.mjs:16-17; scripts/vault.mjs:16, 36-39` | high | read | D-invest-3-04 |
| CD-252 | Nagłówek case-schema.mjs wylicza META_FIELDS bez `shift` | `scripts/case-schema.mjs:7-8 wobec 409` | high | read | D-invest-3-05 |
| CD-253 | wireCaseCamera: komentarz 'Answers { apply, zoomBy, fit, reveal }' pomija `centre` | `scripts/case-view.mjs:720-725, 783, 844` | high | read | D-invest-3-06 |
| CD-254 | Zbędne dynamiczne importy nazw już importowanych statycznie | `scripts/cleanup-reshape.mjs:186, 369-370; scripts/frisk.mjs:360, 414, 1014, 473; scripts/c` | high | read | D-invest-3-07 |
| CD-255 | JSDoc openStashesHere: @returns {...\|null}, a funkcja zawsze zwraca tablicę | `scripts/stash-reach.mjs:224-227` | high | read | D-invest-3-09 |
| CD-256 | myEavesdrop: komentarz mowi o magazynie na GM-ie, kod na GM-ie zawsze zwraca null | `scripts/eavesdrop-gm.mjs:277-289` | high | read | D-invest-4-05 |
| CD-257 | Eksporty bez czytelnika poza wlasnym plikiem | `scripts/case-copy.mjs:63; scripts/hidden-stashes.mjs:47,50,206; scripts/eavesdrop-gm.mjs:5` | high | read | D-invest-4-06 |
| CD-258 | remnant-icons.mjs: literal 'truthBullet' obok zaimportowanego BULLET_CATEGORY | `scripts/remnant-icons.mjs:232` | high | read | D-invest-4-07 |
| CD-259 | Drobne rozjazdy: eksport paintSpectatorUi nieczytany poza plikiem; wiersz verdict.mjs w code.md podaje 18 eksportów, jest 21; pole claimedAt zapisywane i nigdzie nieczytane | `scripts/spectator-ui.mjs:47; .claude/rules/code.md wiersz scripts/verdict.mjs; scripts/ver` | high | read | E-trial-1-04 |
| CD-260 | playDayEnd wola then dwa razy, gdy rysowanie planszy rzuci | `scripts/sequence.mjs:251-257, 166, 1188` | high | read | E-trial-2-07 |
| CD-261 | caseBoardOf eksportowany, czytany tylko w swoim pliku | `scripts/sequence.mjs:827` | high | read | E-trial-2-09 |
| CD-262 | Nieaktualny komentarz: hook DEAD_SPECTATOR_HOOK opisany jako sluchany przez glass.mjs i sequence.mjs | `scripts/spectator-dead.mjs:48` | high | read | E-trial-3-03 |
| CD-263 | Lewa strzalka w czasie Eclipse nie jest przytrzymana (aria-disabled), choc nacisk jest odmawiany | `scripts/hud.mjs:1229` | high | read | F-clock-1-03 |
| CD-264 | Martwy eksport conferHudLine (uzywany tylko w pliku), znany od audytu 1.2.118 | `scripts/hud.mjs:1163` | high | read | F-clock-1-04 |
| CD-265 | Tabela .claude/rules/code.md nie zgadza sie z plikami po 1.2.128/1.2.130 (liczby eksportow i linii) | `scripts/hud.mjs:1341` | high | read | F-clock-1-05 |
| CD-266 | Docstring registerTimedEffects mowi 'At ready', a funkcja rejestruje sie przy init | `scripts/timed-effects.mjs:427` | high | read | F-clock-2-07 |
| CD-267 | initCharacter: spis 'jedyny kod, ktory pisze system.traits' z 05.10 juz nieprawdziwy | `scripts/character.mjs:57-60` | high | read | F-clock-2-08 |
| CD-268 | player-status.mjs: osierocony komentarz o imporcie i angielski literal 'Hope' w pliku UI | `scripts/player-status.mjs:35-36, 554` | high | read | F-clock-2-09 |
| CD-269 | facility-editor.mjs: await na synchronicznym projectFacilityOf | `scripts/facility-editor.mjs:276, 304` | high | read | F-clock-2-10 |
| CD-270 | restVariants: 'why' otwartego wiersza to 'Not here.' | `scripts/rest.mjs:279-283` | high | read | F-clock-2-11 |
| CD-271 | Lokalne `listOf` w unsignArmedCalls zaslania zaimportowane utils.mjs `listOf`; CENTRE_FLAG eksportowany i nieczytany | `scripts/call-effects.mjs:36 i :395; scripts/notice-centre.mjs:28` | high | read | G-voice-1-05 |
| CD-272 | callGm w galezi bez watku odpowiada true, gdy karta nie zostala utworzona | `scripts/call-gm.mjs:1022-1034` | high | read | G-voice-3-03 |
| CD-273 | Osierocony JSDoc '@param [trusted]' przed komentarzem HID_ROWS_MAX zamiast przy remember | `scripts/secret.mjs:886-893` | high | read | G-voice-3-05 |
| CD-274 | Nieaktualny komentarz i martwe `?.catch?.` przy buildBodyLoot | `scripts/anonymity.mjs:153-154` | high | read | G-voice-4-05 |
| CD-275 | Duplikacja logiki i trywialne opakowania | `scripts/calls.mjs:67-92 i 103-133; scripts/palm.mjs:292-295, 364-382, 572-593; scripts/mas` | high | read | G-voice-4-06 |
| CD-276 | Eksporty czytane tylko we wlasnym pliku | `scripts/sfx.mjs:150; scripts/messenger-gm.mjs:44` | high | read | G-voice-4-07 |
| CD-277 | Dwa eksporty music-states.mjs nieczytane poza plikiem | `scripts/music-states.mjs:63, 73` | high | read | G-voice-5-03 |
| CD-278 | Naglowek okna historii powiadomien mowi, ze plik nie pisze znacznikow, a askClear pisze <p> | `scripts/notice-history-app.mjs:30-31, 631` | high | read | G-voice-5-04 |
| CD-279 | Wybor pokoju w Callu: pokoj nazwany 'cancel' czytany jako Anuluj | `scripts/call-pickers.mjs:564, 636` | high | read | G-voice-5-05 |
| CD-280 | Drobna jakosc w projects.mjs: zbedny dynamiczny import TRAP_TRIGGERS, setProjectImage czytany tylko przez test, log 'updated' bez zmiany | `scripts/projects.mjs:2536, 2626-2629, 2657-2659` | high | read | H-world-1-04 |
| CD-281 | sheet-fit: mapa tabScrolls nigdy nie jest czyszczona | `scripts/sheet-fit.mjs:47-64` | high | read | H-world-1-06 |
| CD-282 | Fasada tables.mjs re-eksportuje tierPoolOf i tierPoolForms, których nikt nie importuje przez fasadę | `scripts/tables.mjs:24-25` | high | read | H-world-2-03 |
| CD-283 | Naglowek fog-geometry.mjs: 'Ten names are exported' i lista importerow sa nieaktualne | `scripts/fog-geometry.mjs:16-25` | high | read | H-world-3-02 |
| CD-284 | Dwie kopie testu parzystosci punktu w wielokacie (inRing i inFlatPolygons) | `scripts/fog-geometry.mjs:145-152, 274-284` | high | read | H-world-3-03 |
| CD-285 | Kod odmowy 'floor' wyboru tunelu nie ma klucza DRPG.Passage.pick.why.floor w en ani pl | `scripts/passages-gm.mjs:2779, 3020, 2898` | high | read | H-world-3-05 |
| CD-286 | onToldGms eksportowany, ale nikt spoza pliku go nie importuje | `scripts/passages-gm.mjs:390` | high | read | H-world-3-06 |
| CD-287 | Nieaktualne liczby i listy importerow w naglowkach rodzin | `scripts/room-setup.mjs:24; scripts/fog-reveal.mjs:33-38` | high | read | H-world-4-05 |
| CD-288 | Room Setup czyta liste tabel i kategorii raz przy otwarciu, mimo ze okno 'idzie za mapa' | `scripts/room-setup.mjs:1407, 1422-1423, 1435-1447` | high | read | H-world-4-07 |
| CD-289 | Zmienna `family` zaslania druga `family` w tym samym handlerze Rename | `scripts/tables-editor.mjs:1032, 1041` | high | read | H-world-4-08 |
| CD-290 | keepGearShape powtarza predykat readyForShape zamiast go wolac | `scripts/inventory.mjs:995-996 (kopia 954-956)` | high | read | H-world-5-04 |
| CD-291 | registerLockpicks: JSDoc mowi 'At ready', a funkcja rejestruje sie w init (co mowi komentarz kilka linii nizej) | `scripts/lockpick-gm.mjs:224, 238-240` | high | read | H-world-6-03 |
| CD-292 | Naglowek passages-tab: 'keepFresh on the three stores', a obserwowane sa cztery magazyny i piec hookow | `scripts/passages-tab.mjs:22 vs 425-427` | high | read | H-world-6-04 |
| CD-293 | Eksporty bez czytelnika poza plikiem | `scripts/zone-machine.mjs:67 (countsOf), 301 (conferCampOf); scripts/projects-seen.mjs:40 (` | high | read | H-world-6-05 |
| CD-294 | zoneCandidates wpisuje literal "room" zamiast ROOM_FLAG | `scripts/zone-geometry.mjs:173` | high | read | H-world-7-04 |
| CD-295 | Komentarz selfDefence opisuje klucz `critical` w failureRemnant, ktory STG-64 usunal | `scripts/config.mjs:4192-4198` | high | read | I-rest-1-03 |
| CD-296 | stepper przepuszcza atrybuty on... w attrs, w odroznieniu od pozostalych budowniczych kitu | `scripts/ui-kit.mjs:846 wobec 750-756` | high | read | I-rest-2-05 |
| CD-297 | Komentarz glassReport mija sie z uzyciem | `scripts/glass.mjs:3466-3471` | high | read | I-rest-2-06 |
| CD-298 | Komentarz 'ten plik importuje config.mjs i gm-store.mjs i nic wiecej' nieprawdziwy | `scripts/settings.mjs:4118-4120, 4241-4242` | high | read | I-rest-3-04 |
| CD-299 | Piec komentarzy w registerSettings stoi nad niewlasciwa rejestracja | `scripts/settings.mjs:1705-1718, 1865-1874, 2672-2674, 2737-2740, 3315-3316` | high | read | I-rest-3-05 |
| CD-300 | Martwy eksport HUG, zdublowane bbox/bboxOf, wcięcia 'export const' po przeniesieniu | `scripts/glass-geometry.mjs:12, 82, 104, 42-54` | high | read | I-rest-3-06 |
| CD-301 | Komentarze Overflow wyliczaja 'Despair, Silence i Fog' jako jedyne efekty bez rozmiaru | `scripts/overflow.mjs:129-131, 1224-1225` | high | read | I-rest-3-07 |
| CD-302 | glass-close.mjs: martwy warunek i rozjechane wciecia w regroup | `scripts/glass-close.mjs:281-283, 299-326, 345-346` | high | read | I-rest-4-05 |
| CD-303 | Naglowek resources.mjs wskazuje sheet.mjs jako rysujacy pipsy akcji | `scripts/resources.mjs:12-13` | high | read | I-rest-5-02 |
| CD-304 | JSDoc walkConfigProse oderwany od funkcji | `scripts/i18n-config.mjs:48-52` | high | read | I-rest-5-03 |
| CD-305 | windows.mjs: akapit W-9 powtorzony dwa razy; martwe 'root ?? document.body' | `scripts/windows.mjs:14-23,56-61,67` | high | read | I-rest-5-04 |
| CD-306 | perf-timings.mjs: lista importujacych pomija diagnostics.mjs | `scripts/perf-timings.mjs:19-20` | high | read | I-rest-5-05 |
| CD-307 | Etap po walce nazywa się raz „Tamper”, raz „Stage 6” (O14) | `lang/en.json:3156 (Murder.trackerStageSixWaits), 3489-3490 (Chapter.stageSixWhat, stageSix` | high | read | L-en-06 |
| CD-308 | Trzy brytyjskie pisownie mimo EN1 | `lang/en.json:3644 (TrialScene.zones.zonesOverlap „centre”), 7498 (Contract.instead.dice-ra` | high | read | L-en-07 |
| CD-309 | Monocub.bountyNoDespair: nienaturalne „has not the Despair” | `lang/en.json:1380` | high | read | L-en-09 |
| CD-310 | Nazwy ustawień raz w prostych apostrofach, raz w cudzysłowach typograficznych | `lang/en.json:5845, 5850, 5851, 5855 (GiveBack.*), 5903-5904 (Anonymity.audit.*), 6319-6320` | high | read | L-en-11 |
| CD-311 | Hud.roomTokensTooltip: angielskie „Search Tokens:” w polskim zdaniu (4 formy) | `lang/pl.json:760-763` | high | read | L-pl-1-06 |
| CD-312 | Monocub.bountyKept: „żadne Hope” w rodzaju nijakim, wbrew PL-b (Hope męski) | `lang/pl.json:1452` | high | read | L-pl-1-07 |
| CD-313 | Monocub.darkened: „w tej porze dnia”, a bliźniak Overflow.hopeBlocked i 35 innych tekstów: „o tej porze dnia” | `lang/pl.json:1364` | high | read | L-pl-1-08 |
| CD-314 | „Beat {n}” tłumaczone raz „Przebij”, raz „Pobij” | `lang/pl.json:3216, 3217 (Przebij) wobec 3224, 3225 (Pobij); 1003 Action.beat „przebij”` | high | read | L-pl-1-10 |
| CD-315 | Kilka placeholderów imienia/pokoju po przyimku bez rzeczownika niosącego przypadek | `lang/pl.json:2002, 2003, 3138, 3134, 3717, 3720, 3926, 4389` | high | read | L-pl-1-11 |
| CD-316 | Małe litery w nazwie mechaniki: „rebuttal” | `lang/pl.json:2155 (Tips.Trial.finishDoneTooltip), lang/pl.json:4027 (Trial.finish.body)` | high | read | L-pl-1-12 |
| CD-317 | „żeton” zamiast „token” w Project.notPlaced | `lang/pl.json:5254` | high | read | L-pl-1-13 |
| CD-318 | Drobne niespójności słownictwa i interpunkcji | `lang/pl.json:2218, 3937, 3977 (HUD), 4936, 5179, 869, 2578` | high | read | L-pl-1-14 |
| CD-319 | Liczba mnoga zamiast pojedynczej dla singular they; zaimek „go” zamiast „ją” przy pułapce | `lang/pl.json:8791 (CRISIS_ACTIONS.roleReversal.critical), 8798 (strike.failure), 8645, 864` | high | read | L-pl-2-06 |
| CD-320 | Konsola Class Trial nazywana trzema sposobami, w tym „konsola trialu” | `lang/pl.json:5900 (Panel.nextStartTrial), 5918 (Panel.goTrialButton)` | high | read | L-pl-2-07 |
| CD-321 | „żeton” zamiast słownikowego „token” | `lang/pl.json:5331, 6063, 9330, 9346, 9347 (poza zakresem także 5254)` | high | read | L-pl-2-08 |
| CD-322 | „Debug log” po angielsku w jednym komunikacie | `lang/pl.json:7780 (Failures.cleared)` | high | read | L-pl-2-10 |
| CD-323 | Słowo „karta” dla zakładki (PL-d) | `lang/pl.json:9321 (Contract.instead.chat-notify)` | high | read | L-pl-2-11 |
| CD-324 | narrow.css: nieaktualne odwolania i regula poza obietnica naglowka | `styles/narrow.css:24-25, 96, 398, 572` | high | read | S-2-02 |
| CD-325 | Banery i komentarze przeniesione z danganronpa.css nadal mowia 'this file' o tamtym pliku | `styles/components.css:1173, 1788-1796, 2026-2041, 2077` | high | read | S-2-05 |
| CD-326 | Pusta regula #drpg-foundry-tools:hover / [aria-pressed] | `styles/components.css:2105-2107` | high | read | S-2-06 |
| CD-327 | Komentarze o podlodze i skali przecza kodowi pod nimi | `styles/stained-glass.css:86-91, 101-104, 309-317` | high | read | S-3-04 |
| CD-328 | Nieaktualne odwolania w komentarzach | `styles/stained-glass.css:787-789, 2947, 2955, 3727, 1803, 5062-5073, 2803` | high | read | S-3-05 |
| CD-329 | Drobne nadmiarowe deklaracje | `styles/stained-glass.css:4370+4375, 2567-2568, 2920, 1270 vs 1273` | high | read | S-3-06 |
| CD-330 | Nieaktualne odwolania do plikow i nazw po podzialach E41/E54 oraz zly breakpoint | `styles/danganronpa.css:243, 849, 1114, 1131, 1334, 1604, 1664, 1817, 2611, 4214, 4224, 461` | high | read | S-dr-1-09 |
| CD-331 | Komentarze z kolorami i zachowaniami sprzed zmian palety i 1.2.79 | `styles/danganronpa.css:2424, 2795, 3078, 3641, 3652-3663, 4174, 5906, 5959, 6897, 7054, 73` | high | read | S-dr-1-10 |
| CD-332 | Drobne redundancje i osierocony komentarz | `styles/danganronpa.css:3017-3021, 9756-9780, 2191-2197` | high | read | S-dr-1-11 |
| CD-333 | --drpg-kit-face-ink czytane w dwoch regulach, nigdy nie ustawiane | `styles/danganronpa.css:14969, 17989` | high | read | S-dr-2-02 |
| CD-334 | 'Na koncu pliku' i liczby budzetu w komentarzach juz nieprawdziwe | `styles/danganronpa.css:12262, 14104, 14269, 18458-18462` | high | read | S-dr-2-04 |
| CD-335 | #drpg-gm-panel w regule text-wrap nie trafia w nic | `styles/danganronpa.css:17247` | high | read | S-dr-2-06 |
| CD-336 | Polpauzy w komentarzach CSS i komentarz o '#interface' bez '#interface' | `styles/danganronpa.css:11931, 15003, 14858-14859` | high | read | S-dr-2-07 |
| CD-337 | Komentarze oderwane od swoich regul | `styles/danganronpa.css:13458-13461, 14186-14188` | high | read | S-dr-2-08 |
| CD-338 | R3808: nazwa testu wymienia 'cztery funkcje sakiewki (cubHopeTotal, spendCubHope, refundCubHope, redeemHope)', a oczekiwana lista to szesc innych nazw | `scripts/tests-tier0.mjs:8589, 8615` | high | read | T0-1-05 |
| CD-339 | R309: negatywny warunek 'count pushed to the far edge' przechodzi tez wtedy, gdy regula zniknie | `scripts/tests-tier0.mjs:13874, 13883` | high | read | T0-2-04 |
| CD-340 | Skopiowane helpery geometrii w czterech testach planera | `scripts/tests-tier0.mjs:25574 (R7829 segsOf), :25877 (R8014), :25944-25983 (R8180), :26012` | high | read | T0-4-04 |
| CD-341 | Komentarze pomocnikow stoja nad nie tym kodem | `scripts/tests-tier1.mjs:74955-74976, 75472-75477` | high | read | T1-10-05 |
| CD-342 | Dwie podasercje spelnione z definicji obok prawdziwych (R298 'expected', R3911 pinned[0]) | `scripts/tests-tier1.mjs:15000-15001 (R298), 10807 (R3911)` | high | read | T1-2-05 |
| CD-343 | R8281: komentarz mówi o trzech rozstrzygnięciach naciśniętych przez runCallAction, test naciska dwa - gałąź askNotHeld przycisku setDifficulty niemierzona tutaj | `scripts/tests-tier1.mjs:18318-18345` | high | read | T1-3-02 |
| CD-344 | Zduplikowane zaplecza testowe: atrapa PIXI/tickera i silnik GM store skopiowane miedzy testami | `scripts/tests-tier1.mjs:34399-34444 (R1003), 34770-34813 (R8032), 34864-34906 (R8030); 349` | high | read | T1-5-03 |
| CD-345 | R6900: wiersz handover.mjs quotedList zalicza 'calls listOf' na samej deklaracji funkcji | `scripts/tests-tier1.mjs:41566, 41572-41573` | high | read | T1-6-03 |
| CD-346 | Drobne tautologie i niezgodne komunikaty asercji | `scripts/tests-tier1.mjs:54598/54615-54616 (R3487), 53348-53357 (R1492), 48641 (R7401), 548` | high | read | T1-7-04 |
| CD-347 | R3713 i R3700: 'nastepny Escape nie jest przejety' mierzony tylko licznikiem skip, defaultPrevented drugiego zdarzenia nie jest czytane | `scripts/tests-tier1.mjs:61983-61984, 61994 (R3713); 59683-59684 (R3700)` | high | read | T1-8-02 |
| CD-348 | Drobne martwe czesci i zdublowane pomiary w testach | `scripts/tests-tier1.mjs:55501, 55535 (R2018); 57126 (R2087); 58783-58788 wobec 59047-59053` | high | read | T1-8-03 |
| CD-349 | Drobiazgi: R7701 dubluje R7700 na predykacie napisanym w tescie; galezie 'gracz' podstawiaja stala; nazwy probek R7540 | `scripts/tests-tier1.mjs:63446-63456, 66581, 65525, 66824-66831` | high | read | T1-9-04 |
| CD-350 | Nazwa testu obiecuje wiecej niz mierzy (przyznane w komentarzu): REFR-41 CTRL-79 (polowa GM-a niebedacego glownym) i r122-D-R1 (ptaszek Key limit z oczekiwaniem wyliczonym z odczytu) | `scripts/tests-tier2.mjs:8548 (+komentarz 8553-8555); 10045, 10090` | high | read | T2-1-05 |
| CD-351 | Trzy komentarze dokumentujace oderwane od swoich funkcji | `scripts/tests-tier2.mjs:704 (doc sheetAsFound nad LEVEL_UP_POINTS i inOwnStageSix; funkcja` | high | read | T2-1-07 |
| CD-352 | r121-K-1 jest w calosci zawarty w przypadku 'trap' testu r122-C-R1 (ten sam pomiar dwa razy) | `scripts/tests-tier2.mjs:9361-9396 i 9397-9458` | high | read | T2-1-08 |
| CD-353 | Kilka testow sprzata tylko dzieki siatce runnera: incydent bez endMurder, karta kasowana poza finally, przywracanie pomija ustawienia, ktore byly null | `scripts/tests-tier2.mjs:96510-96527 (E66-T1), 94856-94860 (E51-T6), 96838, 97032, 97265, 9` | high | read | T2-11-03 |
| CD-354 | Komentarze/komunikaty niezgodne z kodem: 'Red on purpose until E131 builds it' przy tescie bez expectedRed (E131 wydany, awaitOpening istnieje); must w MOTIVES-M12 sprawdza oldMotiveFate, a mowi 'no oldMotiveGone' | `scripts/tests-tier2.mjs:120348, 123632` | high | read | T2-13-03 |
| CD-355 | Galezie zapasowe wpisujace wartosc oczekiwana (wzorzec reguly 4), martwe w harnessie, ale prawdziwe z konstrukcji gdzie indziej | `scripts/tests-tier2.mjs:116733, 123913, 123924` | high | read | T2-13-05 |
| CD-356 | Pomiary powtorzone: trzy testy uruchamiaja ten sam pelny przebieg lightsOnOne(killer, victim, {answer:'no'}) dla roznych pol; dwa testy Sound window mierza to samo (UI-17 i wariant z pointerdown) | `scripts/tests-tier2.mjs:121017-121075, 115391-115437 vs 116505-116554` | high | read | T2-13-06 |
| CD-357 | Drobne: martwe `if (...) return;` po ok(), ktore juz rzucilo; ok() jako warunek wstepny zamiast must(); dwie asercje bez wciecia; komentarz 'in the cast's order' przy posortowanej liscie | `scripts/tests-tier2.mjs:22418, 22484, 23091, 23352, 23421, 23473, 23524; 21999; 23321-2332` | high | read | T2-3-03 |
| CD-358 | Czesc testow nie odklada sama tego, co zapisala (flaga Monocuba, zasoby, otwarte morderstwo, ustawienia), polegajac na restore() runnera | `scripts/tests-tier2.mjs:21426 (Meddle), 21528-21529 (Confusion through the table), 23954 (` | high | read | T2-3-04 |
| CD-359 | Asercje prawdziwe z konstrukcji w czesci stanow, poza zasiegiem R157 | `scripts/tests-tier2.mjs:42113, 47190` | high | read | T2-5-06 |
| CD-360 | Wczesny `return` zamiast probe'a: w Zacmieniu test pada jako 'measured nothing' | `scripts/tests-tier2.mjs:48406` | high | read | T2-5-07 |
| CD-361 | Naglowek testu opisuje krok, ktorego juz nie ma | `scripts/tests-tier2.mjs:44934-44936 wobec 45000-45002` | high | read | T2-5-08 |
| CD-362 | 'the trial shuts everything but Analyze, the Objection and Palm' nie mierzy, ze Objection (ani Hope Calls, przedmioty z naglowka) zostaje otwarte | `scripts/tests-tier2.mjs:49084-49165` | high | read | T2-6-04 |
| CD-363 | Ta sama zamknieta para 'polknij zapis / oddaj settings.set' skopiowana 16 razy w tier 2 (8 w tej porcji) | `scripts/tests-tier2.mjs:56884-56891, 57501-57513, 57629-57635, 57709-57715, 57787-57793, 5` | high | read | T2-6-06 |
| CD-364 | S0-HIDEMUTE pilnuje isGM z komunikatem o primary GM | `scripts/tests-tier2.mjs:58322` | high | read | T2-6-07 |
| CD-365 | 'tieChapterTraces over 20 traces is one write' przyjmuje dwa zapisy | `scripts/tests-tier2.mjs:59758-59796 (asercja 59789)` | high | read | T2-7-03 |
| CD-366 | Drobne slabosci pomiaru: asercja na wlasnym sprzataniu, ok() jako warunek wstepny, prog > 2 | `scripts/tests-tier2.mjs:78883-78884, 81146, 81690, 81867, 80787` | high | read | T2-9-07 |
| CD-367 | Czesciowa duplikacja: S08-55 i E14-T3 mierza to samo 'opublikowana smierc otwiera sypialnie w Investigation' | `scripts/tests-tier2.mjs:82404-82459 i 84357-84491` | high | read | T2-9-08 |
| CD-368 | Sprzatanie oparte na restore() runnera: A10-18 i testy H81 nie przywracaja chargeMovement ani budzetu ucznia | `scripts/tests-tier2.mjs:78306, 78310-78311, 78684, 78749` | high | read | T2-9-09 |
| CD-369 | Czytniki rodzin to 14 skopiowanych blokow (~550 linii), niespojnych: rodziny E41 nie maja strazy pustego tekstu, ktora maja rodziny E54 | `scripts/tests-kit.mjs:1621-2147` | high | read | TX-1-05 |
| CD-370 | Drobiazgi kitu: martwe ctx.probes, ok() przyjmuje Promise jako prawde, selfCheck lintu tekstu odrzuca trzycyfrowe etapy w BASELINES | `scripts/tests-kit.mjs:110-116, 159, 440; scripts/tests-text.mjs:4230` | high | read | TX-1-06 |
| CD-371 | Kontrakt null z forcedDeletion() nie jest dotrzymany przez czesc wolajacych | `scripts/utils.mjs:1106-1125; wolajacy: scripts/dice-sync.mjs:1083, scripts/hide.mjs:293, s` | medium | read | A-bridge-1-05 |
| CD-372 | game.drpg.motives.* nie przyjmuje nazwy aktora, wbrew obietnicy API 'aktor albo id' | `scripts/api.mjs:1646-1676, 1777-1785 (idOf), 1680-1700 (opis normalise)` | medium | read | A-bridge-2-05 |
| CD-373 | Osierocony komentarz w module.mjs: opis 'Foundry's rails out of its columns (E77 C5)' stoi nad injectLauncher, a nie nad registerFoundryWindows | `scripts/module.mjs:506-512 (wywolanie, ktorego dotyczy: 517)` | medium | read | A-bridge-3-05 |
| CD-374 | Okno Students nie odswieza kolumn T4/T5 na wszystkie swoje zrodla | `scripts/gm-students.mjs:49-55, 378-380, 793-795` | medium | read | B-gmstores-3-07 |
| CD-375 | verdictMotivesStep: brak linii podsumowania, gdy nikt z żyjących nie ma celów, i liczba w podsumowaniu to zaznaczeni, nie przyznani | `scripts/motives-ui.mjs:481, 495` | medium | read | C-murder-3-05 |
| CD-376 | Drobne niespojnosci w observe.mjs i search-tokens.mjs | `scripts/observe.mjs:184, 428, 1869-1877; scripts/search-tokens.mjs:410-443` | medium | read | D-invest-2-06 |
| CD-377 | Martwe eksporty: CASE_TYPE_ORDER, CASE_KIND_ORDER, AUTOPSY_NODE | `scripts/case-map.mjs:96, 111; scripts/case-schema.mjs:43` | medium | read | D-invest-3-08 |
| CD-378 | Schemat w konsoli rozprawy przypięty do rozdziału z chwili montażu | `scripts/case-trial.mjs:165-167, 98-153` | medium | read | D-invest-3-10 |
| CD-379 | Your turn: po Done/Pass odrzuconym przez primary okno nie wraca do konca tury | `scripts/trial-prompt.mjs:282-283, 352-353` | medium | read | E-trial-2-05 |
| CD-380 | Finish konca rozdzialu: rekord zachowuje stare notRun az do ostatniego zapisu, wiec drugi GM widzi koniec 'zatrzymany' podczas jego biegu | `scripts/chapter.mjs:625-632, 1149-1153, 1233` | medium | read | E-trial-2-06 |
| CD-381 | trialSizeNow sadza ucznia przy pierwszym wlascicielu, a trialParticipants od 1.2.129 po user.character - dwie reguly miejsc rozjechaly sie | `scripts/trial-progress.mjs:793-804; scripts/vote.mjs:617-640` | medium | read | E-trial-2-08 |
| CD-382 | Komentarz przy stopPropagation mowi odwrotnie niz robi kod | `scripts/hud.mjs:1066` | medium | read | F-clock-1-06 |
| CD-383 | Zwrot w grantRolls czeka drugi raz na ten sam updateActor (do 2 s ekstra przy wartosci juz na granicy) | `scripts/roll-draw.mjs:3146-3159 wobec :776-799 (modifyFromHeld)` | medium | none | G-voice-1-04 |
| CD-384 | knowsProject liczy scene projektu bez tokenu po nazwie pokoju, ignorujac wybor sceny (roomScene) - niespojne z projectScene/standsAtProject | `scripts/projects.mjs:302-312 (vs 116-119)` | medium | read | H-world-1-03 |
| CD-385 | Puk w barykadę po trasie wielonogowej pyta tylko o pokój końcowy | `scripts/movement.mjs:1641-1643` | medium | read | H-world-2-04 |
| CD-386 | pickPrompt: step()/refuse() czytaja dialog.element bez straznika na null | `scripts/passages-gm.mjs:2884` | medium | read | H-world-3-04 |
| CD-387 | Przyciski Accept/Refuse lapowki na panelu Monocuba zostaja wylaczone po odmowie mostu | `scripts/sheet-actions.mjs:386-390` | medium | read | H-world-4-06 |
| CD-388 | tierPoolOf i tierPoolForms: re-eksportowane przez fasade tables.mjs, ale nikt nie importuje ich z zewnatrz | `scripts/tables-pools.mjs:347, 463; scripts/tables.mjs:24-25` | medium | read | H-world-5-05 |
| CD-389 | stacking.mjs eksportuje overlaps, ktorego nikt spoza pliku nie czyta | `scripts/stacking.mjs:84` | medium | read | H-world-7-06 |
| CD-390 | perf(): 'median of six' bierze gorny srodek, a ten sam plik mowi, ze mediana parzystej liczby to dolny srodek | `scripts/diagnostics.mjs:1876 vs 1933-1934` | medium | read | I-rest-1-05 |
| CD-391 | Swiat zaladowany w pauzie nie dostaje szkla na pasku pauzy | `scripts/glass.mjs:3895-3900, 3844-3845` | medium | read | I-rest-2-02 |
| CD-392 | Brak przecinka oksfordzkiego (EN2) w ręcznie pisanych wyliczeniach; Monocub.onlyTwoActions wylicza pięć kafli | `lang/en.json:1313 (Monocub.onlyTwoActions), 1407 (inviteIntro), 533 (Mask.ask), 6376 (Voic` | medium | read | L-en-08 |
| CD-393 | Teksty gracza mówią o przeglądarce GM-a (O19/T29) | `lang/en.json:1150 (Analyze.unresolved), 3879 (Observe.unresolved)` | medium | read | L-en-10 |
| CD-394 | Ten sam termin Daggerheart raz „Experience”, raz „doświadczenie” | `lang/pl.json:4480, 4483, 4633, 4760, 4768, 4776, 2268 (Experience) wobec 260, 265, 267, 29` | medium | read | L-pl-1-09 |
| CD-395 | TraitRuling.change odbiega od słowniczka (change-stat) | `lang/pl.json:5356` | medium | read | L-pl-2-09 |
| CD-396 | Drobne niespójności terminów w zakresie | `lang/pl.json:9268, 10188, 7318, 10085, 6258+6288 wobec 6292+9714, 7976 wobec 7653, 8778 wo` | medium | read | L-pl-2-12 |
| CD-397 | Panel.refilled: „pieczęcie” węższe niż EN „the Despair Calls in force” | `lang/pl.json:6038` | medium | read | L-pl-2-13 |
| CD-398 | Identyczne tokeny kolorow trybow i rodzajow schematu zapisane drugi raz pod Stained Glass | `styles/components.css:3588-3599, 3611-3628` | medium | read | S-2-07 |
| CD-399 | Pod glass 'Pracuj nad projektem' w menu ma klepsydre, a kafel Projects mlotek | `styles/pixel-icons.css:898 (fa-hammer -> --drpg-pix-hourglass) i 1432 (project -> hammer);` | medium | read | S-3-03 |
| CD-400 | Cztery rozmiary schodza do 10 px przy suwaku 0.8, pod podloge 11 px | `styles/danganronpa.css:7075, 7168, 9255, 10369` | medium | read | S-dr-1-08 |
| CD-401 | Martwe reguly na elementach ukrytych display:none !important | `styles/danganronpa.css:14163-14184 (por. 12505, 14135), 18872-18881 (por. 17129)` | medium | read | S-dr-2-05 |
| CD-402 | Dwa drobne przeciekniecia poza modul: staly transition bez reduced motion i nieograniczone button:disabled w high contrast | `styles/danganronpa.css:17941, 17406-17410` | medium | read | S-dr-2-09 |
| CD-403 | glyphMapInputs zapamiętuje odczyt na całą sesję strony, także odrzucony Promise | `scripts/tests-tier0.mjs:27998-28011` | medium | read | T0-4-05 |
| CD-404 | R8351: negatywne regexy na 'goly' prog 0.18 i 60 ms sa bardzo waskie | `scripts/tests-tier1.mjs:69560` | medium | read | T1-10-06 |
| CD-405 | R5721 mierzy brak ograniczenia (max-width 'none') bez kontroli pozytywnej - przejdzie też na kaskadzie, która nie przeczytała żadnej reguły | `scripts/tests-tier1.mjs:22509-22538` | medium | read | T1-3-03 |
| CD-406 | R1011: 'ring kept on a refresh that only moves it' sprawdzane tylko w gałęzi if (framed), ciche pominięcie | `scripts/tests-tier1.mjs:30160-30168` | medium | read | T1-4-04 |
| CD-407 | R1232 i R1317 oddaja game.settings.get przypisaniem, zostawiajac wlasna wlasciwosc na obiekcie | `scripts/tests-tier1.mjs:42569-42581 (R1232), scripts/tests-tier1.mjs:44763-44770 (R1317)` | medium | read | T1-6-04 |
| CD-408 | restore() zapisuje bezwarunkowo overflow, murderState, motive i pendingGather, ktore petla wyzej juz przywrocila tylko-gdy-zmienione | `scripts/tests-tier2.mjs:340-348 (wobec 318-327)` | medium | read | T2-1-06 |
| CD-409 | E69-T5: freeOther wpisywane jako oczekiwana stala, gdy pokoj ma jednego sasiada | `scripts/tests-tier2.mjs:111697 (oczekiwanie 111713)` | medium | read | T2-12-04 |
| CD-410 | Asercje slabsze niz tytul: REFR-17 naglowek sprawdza tylko 'zmienil sie', E47-T7 obie strony z itemIcon | `scripts/tests-tier2.mjs:108002 (REFR-17 header), 104231-104239 (E47-T7)` | medium | read | T2-12-05 |
| CD-411 | CTRL-35: 'Enter ... and the window stays' - windowStays jest w jsdom prawdziwe z konstrukcji (brak niejawnego submitu), a test nie czyta defaultPrevented wyslanego zdarzenia | `scripts/tests-tier2.mjs:115748-115750` | medium | read | T2-13-04 |
| CD-412 | Dwa testy mierza prawie to samo: 'honest sources raise no flag' (E29 C10) i (E29 C9) | `scripts/tests-tier2.mjs:10891-10952 ('a roll its window built right scores as the window b` | medium | read | T2-2-04 |
| CD-413 | Helper aloneTogether asertuje fixture przez ok()/equal(), wiec kazdy test, ktory go wola, ma 'pomiar' niezaleznie od wlasnych asercji | `scripts/tests-tier2.mjs:851-858 (definicja); uzycia m.in. 10270, 14581, 15048, 15375, 1748` | medium | read | T2-2-05 |
| CD-414 | Test 'two GMs: B's untouched field takes A's value' działa na jednej przeglądarce | `scripts/tests-tier2.mjs:37672-37737` | medium | read | T2-4-02 |
| CD-415 | Asercje w galeziach warunku srodowiska bez needs(): galaz cicho nie mierzy, a test liczy sie jako zielony | `scripts/tests-tier2.mjs:49522-49541, 56117-56122` | medium | read | T2-6-05 |
| CD-416 | Powrot linkow scen po tier 2 nie jest sprawdzany odczytem - asFound zdjeto juz po ich wyczyszczeniu | `scripts/tests.mjs:520-527, 547, 627-631, 666-673` | medium | read | TX-1-07 |
| CD-417 | claimCard: wyjatek z claim() w finally zaslania wyjatek pracy i gubi wynik rozstrzygniecia | `scripts/bridge-asks.mjs:1504-1511` | low | read | A-bridge-2-06 |
| CD-418 | Prawdziwy card.takenOver jest gubiony, gdy odbiorca w chwili przyjscia liczy glownego inaczej niz nadawca | `scripts/card-takeover.mjs:135` | low | read | A-bridge-3-02 |
| CD-419 | Przebudowa tabeli Students przy kazdym ruchu tokenu parsuje HTML kazdej oczekujacej karty watku | `scripts/gm-students.mjs:731-732, 793; scripts/messenger-gm.mjs:147-164, 201-208` | low | none | B-gmstores-3-08 |
| CD-420 | eclipse.mjs urosl w 1.2.130 z 1619 do 1831 linii, ponad 1750 akceptowane przez wlasciciela dla duzych plikow; check lengths go nie obejmuje | `scripts/eclipse.mjs (1831 linii)` | low | read | C-murder-2-07 |
| CD-421 | Para przerwanego asku Frisk zostaje w askedPairs - ponowna próba w tej porze dnia dostaje askedAlready, choć akcja wróciła | `scripts/frisk.mjs:850-866, 639-680` | low | read | D-invest-3-11 |
| CD-422 | masksAtNewTimeOfDay nie czeka na hydratacje store, w odroznieniu od endMasksBeforeTheBoard | `scripts/mask-gm.mjs:418-423 vs 409-415` | low | read | G-voice-4-08 |
| CD-423 | diagnoseDespair: import().then bez catch | `scripts/diagnostics.mjs:220-223` | low | none | I-rest-1-06 |
| CD-424 | drpgWindow ubiera okno drugi raz na zdarzeniu 'render' i nigdy nie zatrzymuje watchScroll | `scripts/ui-kit.mjs:1338-1361, 1524-1531, 1046-1061` | low | read | I-rest-2-07 |

## Pokrycie: każdy plik

Każdy plik `scripts/`, `styles/` i `lang/` z liczbą znalezisk, których pole "gdzie" zaczyna się od tego pliku. Pliki czytane w zakresach (tiery testów, `danganronpa.css`, `pl.json`) mają wypisane zakresy wszystkich porcji; zakresy zachodzą na siebie na granicach testów.

| Plik | Przeczytany | Porcje | Znaleziska |
| --- | --- | --- | --- |
| scripts/a11y.mjs | tak | I-rest-4 | 0 |
| scripts/action-analyze.mjs | tak | D-invest-4 | 1 |
| scripts/action-briefing.mjs | tak | F-clock-2 | 1 |
| scripts/action-doors.mjs | tak | F-clock-2 | 0 |
| scripts/action-dynamic.mjs | tak | F-clock-2 | 0 |
| scripts/action-facilities.mjs | tak | F-clock-2 | 0 |
| scripts/action-listen.mjs | tak | D-invest-4 | 1 |
| scripts/action-menus.mjs | tak | F-clock-1 | 0 |
| scripts/action-murder.mjs | tak | C-murder-3 | 1 |
| scripts/action-observe.mjs | tak | D-invest-4 | 0 |
| scripts/action-pipeline.mjs | tak | F-clock-1 | 0 |
| scripts/action-project.mjs | tak | F-clock-1 | 1 |
| scripts/action-report.mjs | tak | F-clock-2 | 0 |
| scripts/action-rest.mjs | tak | F-clock-2 | 0 |
| scripts/action-rolls.mjs | tak | F-clock-2 | 0 |
| scripts/action-search.mjs | tak | D-invest-4 | 1 |
| scripts/action-tail.mjs | tak | F-clock-2 | 0 |
| scripts/action-tamper.mjs | tak | D-invest-4 | 1 |
| scripts/action-watch.mjs | tak | F-clock-2 | 0 |
| scripts/actions.mjs | tak | I-rest-4 | 1 |
| scripts/allowed-now.mjs | tak | A-bridge-3 | 1 |
| scripts/analyze.mjs | tak | D-invest-4 | 0 |
| scripts/announce.mjs | tak | E-trial-3 | 0 |
| scripts/anonymity.mjs | tak | G-voice-4 | 2 |
| scripts/api.mjs | tak | A-bridge-2 | 1 |
| scripts/arrival-notices.mjs | tak | G-voice-3 | 0 |
| scripts/ask-withdraw.mjs | tak | A-bridge-3 | 0 |
| scripts/assignments.mjs | tak | F-clock-2 | 0 |
| scripts/balance-log.mjs | tak | I-rest-4 | 0 |
| scripts/bedroom-keys.mjs | tak | D-invest-4 | 0 |
| scripts/body-tile.mjs | tak | C-murder-2 | 0 |
| scripts/body.mjs | tak | C-murder-2 | 1 |
| scripts/boundary.mjs | tak | A-bridge-3 | 1 |
| scripts/bridge-asks.mjs | tak | A-bridge-2 | 1 |
| scripts/bridge-guards.mjs | tak | A-bridge-1 | 2 |
| scripts/bridge-runs-acts.mjs | tak | A-bridge-2 | 0 |
| scripts/bridge-runs-records.mjs | tak | A-bridge-2 | 1 |
| scripts/bridge-table.mjs | tak | A-bridge-1 | 2 |
| scripts/bridge-wire.mjs | tak | A-bridge-3 | 0 |
| scripts/call-effects.mjs | tak | G-voice-1 | 1 |
| scripts/call-gm.mjs | tak | G-voice-3 | 2 |
| scripts/call-pickers.mjs | tak | G-voice-5 | 1 |
| scripts/call-world.mjs | tak | G-voice-4 | 0 |
| scripts/calls.mjs | tak | G-voice-4 | 1 |
| scripts/camera-view.mjs | tak | G-voice-5 | 0 |
| scripts/card-takeover.mjs | tak | A-bridge-3 | 2 |
| scripts/case-copy.mjs | tak | D-invest-4 | 1 |
| scripts/case-hints.mjs | tak | D-invest-4 | 0 |
| scripts/case-layout.mjs | tak | D-invest-4 | 0 |
| scripts/case-map.mjs | tak | D-invest-3 | 1 |
| scripts/case-realize.mjs | tak | D-invest-4 | 0 |
| scripts/case-schema.mjs | tak | D-invest-3 | 2 |
| scripts/case-summary.mjs | tak | D-invest-4 | 0 |
| scripts/case-trial.mjs | tak | D-invest-3 | 1 |
| scripts/case-view.mjs | tak | D-invest-3 | 1 |
| scripts/chapter.mjs | tak | E-trial-2 | 2 |
| scripts/character.mjs | tak | F-clock-2 | 1 |
| scripts/chat-card.mjs | tak | G-voice-4 | 0 |
| scripts/chrome.mjs | tak | I-rest-4 | 0 |
| scripts/cleanup-reshape.mjs | tak | D-invest-3 | 1 |
| scripts/cleanup.mjs | tak | D-invest-2 | 2 |
| scripts/clock.mjs | tak | F-clock-1 | 0 |
| scripts/config.mjs | tak | I-rest-1 | 3 |
| scripts/context-loss.mjs | tak | A-bridge-3 | 0 |
| scripts/critical.mjs | tak | C-murder-3 | 0 |
| scripts/crossing-settle.mjs | tak | C-murder-1 | 1 |
| scripts/day-summary.mjs | tak | F-clock-2 | 0 |
| scripts/death-fade.mjs | tak | C-murder-3 | 1 |
| scripts/death.mjs | tak | C-murder-1 | 1 |
| scripts/despair-award.mjs | tak | C-murder-3 | 0 |
| scripts/despair.mjs | tak | C-murder-2 | 0 |
| scripts/dh-settings.mjs | tak | I-rest-4 | 1 |
| scripts/diagnostics.mjs | tak | I-rest-1 | 2 |
| scripts/dice-hold.mjs | tak | C-murder-3 | 1 |
| scripts/dice-look.mjs | tak | G-voice-5 | 0 |
| scripts/dice-sync.mjs | tak | G-voice-3 | 0 |
| scripts/doors-gm.mjs | tak | H-world-6 | 0 |
| scripts/eavesdrop-gm.mjs | tak | D-invest-4 | 1 |
| scripts/echoes-gm.mjs | tak | I-rest-4 | 0 |
| scripts/eclipse.mjs | tak | C-murder-2 | 3 |
| scripts/enforced.mjs | tak | A-bridge-3 | 0 |
| scripts/events.mjs | tak | A-bridge-2 | 1 |
| scripts/explain.mjs | tak | D-invest-4 | 0 |
| scripts/facilities-gm.mjs | tak | F-clock-2 | 2 |
| scripts/facilities.mjs | tak | F-clock-2 | 0 |
| scripts/facility-editor.mjs | tak | F-clock-2 | 1 |
| scripts/facility-uses.mjs | tak | F-clock-2 | 0 |
| scripts/float-text.mjs | tak | I-rest-4 | 0 |
| scripts/floor-machine.mjs | tak | I-rest-3 | 0 |
| scripts/fog-diagnostics.mjs | tak | H-world-6 | 0 |
| scripts/fog-doorways.mjs | tak | H-world-2 | 0 |
| scripts/fog-geometry.mjs | tak | H-world-3 | 2 |
| scripts/fog-reveal.mjs | tak | H-world-4 | 1 |
| scripts/fog.mjs | tak | H-world-1 | 1 |
| scripts/forced-roll.mjs | tak | C-murder-3 | 0 |
| scripts/foundry-windows.mjs | tak | I-rest-4 | 0 |
| scripts/frisk.mjs | tak | D-invest-3 | 1 |
| scripts/glass-blocks.mjs | tak | I-rest-4 | 0 |
| scripts/glass-close.mjs | tak | I-rest-4 | 1 |
| scripts/glass-geometry.mjs | tak | I-rest-3 | 2 |
| scripts/glass.mjs | tak | I-rest-2 | 3 |
| scripts/gm-bridge.mjs | tak | A-bridge-2 | 1 |
| scripts/gm-campaign.mjs | tak | B-gmstores-3 | 0 |
| scripts/gm-items.mjs | tak | B-gmstores-1 | 2 |
| scripts/gm-overlay.mjs | tak | B-gmstores-2 | 0 |
| scripts/gm-panel.mjs | tak | B-gmstores-3 | 2 |
| scripts/gm-store.mjs | tak | B-gmstores-2 | 0 |
| scripts/gm-stores.mjs | tak | B-gmstores-1 | 2 |
| scripts/gm-students.mjs | tak | B-gmstores-3 | 5 |
| scripts/gm-team-dialog.mjs | tak | B-gmstores-2 | 1 |
| scripts/handbooks.mjs | tak | I-rest-4 | 0 |
| scripts/handover.mjs | tak | B-gmstores-3 | 1 |
| scripts/hidden-stashes.mjs | tak | D-invest-4 | 0 |
| scripts/hide.mjs | tak | H-world-4 | 1 |
| scripts/hover-name.mjs | tak | I-rest-4 | 1 |
| scripts/hud-elapsed.mjs | tak | F-clock-2 | 0 |
| scripts/hud.mjs | tak | F-clock-1 | 5 |
| scripts/i18n-config.mjs | tak | I-rest-5 | 1 |
| scripts/i18n.mjs | tak | I-rest-4 | 0 |
| scripts/incident-store.mjs | tak | B-gmstores-2 | 0 |
| scripts/infiltrate-reroll.mjs | tak | G-voice-5 | 1 |
| scripts/inventory.mjs | tak | H-world-5 | 2 |
| scripts/investigation.mjs | tak | D-invest-1 | 3 |
| scripts/iso-shield.mjs | tak | H-world-7 | 1 |
| scripts/key-remnants.mjs | tak | D-invest-1 | 4 |
| scripts/level-up.mjs | tak | F-clock-1 | 0 |
| scripts/live.mjs | tak | I-rest-4 | 0 |
| scripts/lockpick-gm.mjs | tak | H-world-6 | 1 |
| scripts/look.mjs | tak | D-invest-2 | 0 |
| scripts/mask-gm.mjs | tak | G-voice-4 | 2 |
| scripts/mastermind.mjs | tak | C-murder-2 | 0 |
| scripts/messenger-app.mjs | tak | G-voice-2 | 0 |
| scripts/messenger-gm.mjs | tak | G-voice-4 | 1 |
| scripts/messenger.mjs | tak | G-voice-5 | 0 |
| scripts/migrate.mjs | tak | B-gmstores-2 | 4 |
| scripts/module.mjs | tak | A-bridge-3 | 1 |
| scripts/monocub.mjs | tak | C-murder-1 | 2 |
| scripts/monokuma.mjs | tak | C-murder-2 | 0 |
| scripts/motion.mjs | tak | I-rest-4 | 1 |
| scripts/motives-ui.mjs | tak | C-murder-3 | 5 |
| scripts/motives.mjs | tak | C-murder-2 | 1 |
| scripts/movement-audit.mjs | tak | H-world-5 | 0 |
| scripts/movement.mjs | tak | H-world-2 | 2 |
| scripts/murder-music.mjs | tak | C-murder-3 | 0 |
| scripts/murder-rules.mjs | tak | C-murder-1 | 2 |
| scripts/murder-ui.mjs | tak | C-murder-2 | 1 |
| scripts/murder.mjs | tak | C-murder-3 | 1 |
| scripts/music-play.mjs | tak | G-voice-3 | 0 |
| scripts/music-states.mjs | tak | G-voice-5 | 1 |
| scripts/music.mjs | tak | G-voice-5 | 0 |
| scripts/narrow.mjs | tak | I-rest-4 | 0 |
| scripts/no-scrolling-text.mjs | tak | I-rest-4 | 0 |
| scripts/notice-centre.mjs | tak | G-voice-1 | 1 |
| scripts/notice-history-app.mjs | tak | G-voice-5 | 1 |
| scripts/notice-history.mjs | tak | G-voice-3 | 0 |
| scripts/observe.mjs | tak | D-invest-2 | 2 |
| scripts/open-cost.mjs | tak | E-trial-3 | 0 |
| scripts/overflow.mjs | tak | I-rest-3 | 2 |
| scripts/own-ring.mjs | tak | H-world-6 | 0 |
| scripts/palm.mjs | tak | G-voice-4 | 0 |
| scripts/passages-gm.mjs | tak | H-world-3 | 3 |
| scripts/passages-tab.mjs | tak | H-world-6 | 1 |
| scripts/passages.mjs | tak | H-world-6 | 0 |
| scripts/patches.mjs | tak | A-bridge-1 | 0 |
| scripts/perf-counters.mjs | tak | I-rest-4 | 0 |
| scripts/perf-timings.mjs | tak | I-rest-5 | 1 |
| scripts/pick-receipt.mjs | tak | E-trial-3 | 0 |
| scripts/player-status.mjs | tak | F-clock-2 | 1 |
| scripts/popup.mjs | tak | I-rest-2 | 1 |
| scripts/pre-session-note.mjs | tak | G-voice-5 | 0 |
| scripts/price.mjs | tak | E-trial-3 | 2 |
| scripts/private-rolls.mjs | tak | G-voice-2 | 0 |
| scripts/projects-map.mjs | tak | H-world-5 | 0 |
| scripts/projects-secrecy.mjs | tak | H-world-6 | 1 |
| scripts/projects-seen.mjs | tak | H-world-6 | 0 |
| scripts/projects-tray.mjs | tak | H-world-6 | 0 |
| scripts/projects-ui.mjs | tak | H-world-2 | 1 |
| scripts/projects.mjs | tak | H-world-1 | 3 |
| scripts/relay-guard.mjs | tak | A-bridge-2 | 0 |
| scripts/remnant-ghosts.mjs | tak | D-invest-4 | 0 |
| scripts/remnant-icons.mjs | tak | D-invest-4 | 1 |
| scripts/remnant-ring.mjs | tak | D-invest-3 | 1 |
| scripts/remnants.mjs | tak | D-invest-1 | 0 |
| scripts/repair-window.mjs | tak | B-gmstores-1 | 0 |
| scripts/requirements.mjs | tak | F-clock-2 | 0 |
| scripts/reroll-receipts.mjs | tak | G-voice-5 | 0 |
| scripts/reroll.mjs | tak | G-voice-2 | 2 |
| scripts/resource-guard.mjs | tak | A-bridge-3 | 0 |
| scripts/resources.mjs | tak | I-rest-5 | 2 |
| scripts/rest.mjs | tak | F-clock-2 | 2 |
| scripts/roll-dialog.mjs | tak | G-voice-3 | 1 |
| scripts/roll-draw.mjs | tak | G-voice-1 | 2 |
| scripts/roll-marks.mjs | tak | G-voice-5 | 0 |
| scripts/room-setup.mjs | tak | H-world-4 | 2 |
| scripts/room-tile.mjs | tak | H-world-6 | 0 |
| scripts/rooms.mjs | tak | H-world-6 | 0 |
| scripts/rules.mjs | tak | F-clock-2 | 0 |
| scripts/safeword.mjs | tak | G-voice-5 | 1 |
| scripts/search-tokens.mjs | tak | D-invest-2 | 1 |
| scripts/season-exceptions.mjs | tak | B-gmstores-3 | 0 |
| scripts/season-reset.mjs | tak | B-gmstores-3 | 0 |
| scripts/season-setup.mjs | tak | B-gmstores-1 | 2 |
| scripts/season-wipe.mjs | tak | B-gmstores-3 | 1 |
| scripts/secret.mjs | tak | G-voice-3 | 2 |
| scripts/selection.mjs | tak | H-world-6 | 0 |
| scripts/sequence.mjs | tak | E-trial-2 | 2 |
| scripts/settings-window.mjs | tak | I-rest-4 | 0 |
| scripts/settings.mjs | tak | I-rest-3 | 3 |
| scripts/sfx-play.mjs | tak | G-voice-4 | 1 |
| scripts/sfx.mjs | tak | G-voice-4 | 1 |
| scripts/sheet-actions.mjs | tak | H-world-4 | 1 |
| scripts/sheet-audit.mjs | tak | H-world-3 | 1 |
| scripts/sheet-fit.mjs | tak | H-world-1 | 1 |
| scripts/sheet-header.mjs | tak | H-world-5 | 0 |
| scripts/sheet-inventory.mjs | tak | H-world-5 | 1 |
| scripts/sheet-item.mjs | tak | H-world-6 | 0 |
| scripts/sheet-mode.mjs | tak | H-world-7 | 0 |
| scripts/sheet-repaint.mjs | tak | H-world-6 | 0 |
| scripts/sheet-sidebar.mjs | tak | H-world-5 | 0 |
| scripts/sheet.mjs | tak | H-world-6 | 0 |
| scripts/sound-panel.mjs | tak | I-rest-4 | 0 |
| scripts/spectator-dead.mjs | tak | E-trial-3 | 1 |
| scripts/spectator-ui.mjs | tak | E-trial-1 | 1 |
| scripts/spectator.mjs | tak | E-trial-3 | 0 |
| scripts/stacking.mjs | tak | H-world-7 | 1 |
| scripts/stash-reach.mjs | tak | D-invest-3 | 2 |
| scripts/stat-glyphs.mjs | tak | I-rest-5 | 0 |
| scripts/state-check.mjs | tak | A-bridge-3 | 0 |
| scripts/states.mjs | tak | F-clock-2 | 1 |
| scripts/steps.mjs | tak | F-clock-1 | 0 |
| scripts/style-snapshot.mjs | tak | I-rest-3 | 0 |
| scripts/sync.mjs | tak | A-bridge-3 | 0 |
| scripts/tables-editor.mjs | tak | H-world-4 | 2 |
| scripts/tables-entries.mjs | tak | H-world-7 | 0 |
| scripts/tables-pools.mjs | tak | H-world-5 | 1 |
| scripts/tables.mjs | tak | H-world-2 | 1 |
| scripts/tail-gm.mjs | tak | H-world-7 | 1 |
| scripts/tests-css.mjs (1-1046) | tak | TX-2 | 1 |
| scripts/tests-flows.mjs (1-506) | tak | TX-2 | 0 |
| scripts/tests-glyphs.mjs (1-1497) | tak | TX-2 | 1 |
| scripts/tests-grid.mjs (1-1741) | tak | TX-2 | 1 |
| scripts/tests-kit.mjs (1-3234) | tak | TX-1 | 5 |
| scripts/tests-lint.mjs (1-677) | tak | TX-2 | 1 |
| scripts/tests-text.mjs (1-4263) | tak | TX-1 | 0 |
| scripts/tests-tier0.mjs (1-9132, 8744-14482, 14404-21697, 21632-28011) | tak | T0-1, T0-2, T0-3, T0-4 | 16 |
| scripts/tests-tier1.mjs (1-9086, 69213-75526, 9073-16757, 16563-24564, 24422-32340, 32301-40165, 40082-47744, 47596-55237, 55187-62455, 62456-69284) | tak | T1-1, T1-10, T1-2, T1-3, T1-4, T1-5, T1-6, T1-7, T1-8, T1-9 | 43 |
| scripts/tests-tier2.mjs (1-10093, 85286-94428, 94386-103470, 103471-112225, 112221-124207, 10045-19047, 18940-28382, 28348-38076, 37956-48506, 48431-58527, 58460-67903, 67849-76935, 76832-85371) | tak | T2-1, T2-10, T2-11, T2-12, T2-13, T2-2, T2-3, T2-4, T2-5, T2-6, T2-7, T2-8, T2-9 | 67 |
| scripts/tests-tips.mjs (1-132) | tak | TX-1 | 1 |
| scripts/tests-windows.mjs (1-549) | tak | TX-2 | 0 |
| scripts/tests.mjs (1-721) | tak | TX-1 | 1 |
| scripts/timed-effects.mjs | tak | F-clock-2 | 2 |
| scripts/token-hud.mjs | tak | H-world-7 | 0 |
| scripts/trait-ruling.mjs | tak | E-trial-3 | 0 |
| scripts/transitions.mjs | tak | I-rest-1 | 1 |
| scripts/traps.mjs | tak | D-invest-3 | 1 |
| scripts/trial-floor-ui.mjs | tak | E-trial-1 | 0 |
| scripts/trial-floor.mjs | tak | E-trial-1 | 2 |
| scripts/trial-modes.mjs | tak | E-trial-3 | 0 |
| scripts/trial-progress.mjs | tak | E-trial-2 | 1 |
| scripts/trial-prompt.mjs | tak | E-trial-2 | 1 |
| scripts/trial-scene.mjs | tak | E-trial-1 | 0 |
| scripts/trial-speakers.mjs | tak | E-trial-3 | 0 |
| scripts/trial-zones-ui.mjs | tak | E-trial-2 | 1 |
| scripts/trial-zones.mjs | tak | E-trial-3 | 0 |
| scripts/trial.mjs | tak | E-trial-2 | 1 |
| scripts/truth-bullets.mjs | tak | D-invest-2 | 1 |
| scripts/ui-columns.mjs | tak | I-rest-5 | 0 |
| scripts/ui-hold.mjs | tak | I-rest-5 | 0 |
| scripts/ui-kit.mjs | tak | I-rest-2 | 3 |
| scripts/undo-confirm.mjs | tak | B-gmstores-3 | 0 |
| scripts/use-items.mjs | tak | H-world-5 | 1 |
| scripts/user-match.mjs | tak | A-bridge-1 | 0 |
| scripts/utils.mjs | tak | A-bridge-1 | 2 |
| scripts/vault-store.mjs | tak | B-gmstores-2 | 0 |
| scripts/vault.mjs | tak | B-gmstores-3 | 1 |
| scripts/verdict-claim.mjs | tak | E-trial-3 | 0 |
| scripts/verdict-skips.mjs | tak | E-trial-3 | 0 |
| scripts/verdict.mjs | tak | E-trial-1 | 1 |
| scripts/visibility.mjs | tak | H-world-4 | 1 |
| scripts/voice-client.mjs | tak | G-voice-4 | 0 |
| scripts/voice-panel.mjs | tak | G-voice-4 | 0 |
| scripts/voice-tile.mjs | tak | G-voice-2 | 2 |
| scripts/voice.mjs | tak | G-voice-1 | 0 |
| scripts/vote-gone.mjs | tak | E-trial-3 | 0 |
| scripts/vote.mjs | tak | E-trial-2 | 1 |
| scripts/watch-gm.mjs | tak | H-world-6 | 1 |
| scripts/window-scale.mjs | tak | I-rest-4 | 0 |
| scripts/windows.mjs | tak | I-rest-5 | 1 |
| scripts/world-secrets.mjs | tak | B-gmstores-3 | 0 |
| scripts/zone-geometry.mjs | tak | H-world-7 | 2 |
| scripts/zone-machine.mjs | tak | H-world-6 | 1 |
| styles/base.css | tak | S-2 | 0 |
| styles/components.css | tak | S-2 | 4 |
| styles/danganronpa.css (1-11431, 11432-19256) | tak | S-dr-1, S-dr-2 | 20 |
| styles/motion.css | tak | S-2 | 1 |
| styles/narrow.css | tak | S-2 | 2 |
| styles/pixel-icons.css (1-1566) | tak | S-3 | 1 |
| styles/stained-glass.css (1-5462) | tak | S-3 | 5 |
| lang/en.json | tak | L-en | 11 |
| lang/pl.json (1-5286, 5287-10251) | tak | L-pl-1, L-pl-2 | 24 |
