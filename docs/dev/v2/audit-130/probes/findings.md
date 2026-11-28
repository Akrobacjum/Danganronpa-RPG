### CD-01 [major] Drugie 'Zakoncz Eclipse' w czasie, gdy swiatla czekaja na rzut otwarcia (D2-28): zegar idzie dwa razy (pora dnia przeskoczona), Eclipse konczy sie przy otwarciu wciaz w openingRoll, GM-owie dostaja 'druga deklaracja' dla otwartego morderstwa

- **Gdzie:** `scripts/eclipse.mjs:421-607 (endEclipseNow bez straży 'konczy sie juz'), 1089-1106 (pierwszy krok liczy trwajacy incydent jako potwierdzony), 1192-1195 (galaz 'Opened already ... before a GM's reload'), 1218-1228 (awaitOpening)` (obszar: scalenie T1 (EXP-PL-02, D2-28, DAY-04) x T2 (dwoch GM-ow) - eclipse.mjs endEclipseNow / judgePendingMurders; pewność: high; stół potrzebny: nie; odczyt: red; źródło: C-murder-2-01)
- **Dowód:** Czerwony odczyt: docs/dev/v2/audit-130/probes/C-murder-2/second-end.mjs (cluster.mjs, jeden GM naciska dwa razy; wynik w second-end.out.txt). Start: Eclipse przed 'noon', deklaracja Aiko (approved, trait body), Aiko i Botan sami w Dorm A, rzut p1 wstrzymany. Po pierwszym endEclipse: stage openingRoll, zegar morning+eclipse. Drugi endEclipse() zwraca true: zegar noon, eclipse false, incydent dalej openingRoll, GM-owie dostali 1 karte DRPG.Action.murderSecondDeclaration, wiersz deklaracji usuniety. Po zamknieciu incydentu pierwszy endEclipse konczy swoje i przesuwa zegar drugi raz: afternoon (noon przeskoczone). Linia zabojcy (murderRefused) i zwrot akcji nie zostaly zmierzone (wordsOf na p1 nie odczytal zawoalowanej karty: 0; akcje 2/2, zwrot nie ma gdzie wejsc) - wynikaja z czytania linii 1173-1183. Przyczyna z kodu: pierwszy krok liczy `confirmed = standing?.active ? 1 : 0` (l. 1090), wiec wiersz otwartego juz morderstwa (present===1) dostaje 'second' (l. 1106); galaz z l. 1193-1195, ktora mialaby czekac na otwarcie zamiast otwierac drugi raz, jest osiagalna tylko przy verdict 'open', czyli przy braku trwajacego incydentu - po przeladowaniu albo drugim nacisnieciu nigdy. LINE-T1-REPORT.md l. 292-298 pisze: 'Otwarcie sprzed przeladowania GM-a ... nie otwiera sie drugi raz, tylko jest czekane' i 'Nie zmierzone: przeladowanie GM-a w trakcie czekania i ponowne Zakoncz Eclipse (kod to obsluguje, test tego nie przechodzi)' - odczyt mowi, ze kod tego nie obsluguje.
- **Scenariusz:** 1) Eclipse, deklaracja Direct Murder zabojcy z jedna osoba w pokoju, GM pozwala. 2) GM A: Zakoncz Eclipse; otwarcie przy swietle czeka na rzut gracza (awaitOpening, moze trwac minuty). 3) GM B (albo GM A po F5, albo drugi klik w chevron HUD - HUD dalej pokazuje 'End the Eclipse', a askReadiness zwraca round null przy incydencie przed Etapem 6) naciska Zakoncz Eclipse. 4) Drugi koniec: wiersz -> 'second', zabojca dostaje 'odmowa' i zwrot akcji, GM-owie 'druga deklaracja', zegar przesuwa sie z otwarciem w toku (wbrew D2-28). 5) Gdy rzut wyladuje, pierwszy koniec wola advance() i zegar idzie drugi raz.
- **Skutek:** Przeskoczona pora dnia (podwojny advanceTimeOfDay z kartami i dzwiekiem), zabojca z otwartym morderstwem slyszy 'GM nie pozwolil' i dostaje akcje z powrotem, GM-owie dostaja falszywa 'druga deklaracje'; po F5 GM-a w czasie czekania (realne - czekanie trwa do rzutu gracza) to samo przy kolejnym Zakoncz. Lamie D2-28 ('swiatla czekaja na rzut') i DAY-04.
- **Zalecenie:** W pierwszym kroku traktowac trwajacy incydent tego zabojcy z atLights===true (a takze wiersz z zapisanym verdict 'open' i lightsMark) jako 'open' zamiast 'second' - wtedy galaz z l. 1193 zadziala. Dodatkowo straz 'konczenie Eclipse w toku' (stan w settings/clock widoczny dla wszystkich GM-ow albo odmowa na glownym), zeby drugi endEclipseNow nie startowal, i moveTheClock odporny na isEclipse()===false (nie przesuwac zegara, gdy Eclipse juz zakonczony). Test tier 2: przeladowanie/drugi koniec w trakcie awaitOpening.
- **Weryfikacja niezależna:** Powtorzylem probe second-end.mjs pod flock (8955 ms): ten sam czerwony odczyt - drugi endEclipse zwraca true, zegar morning->noon z incydentem w openingRoll, 1 karta murderSecondDeclaration, wiersz deklaracji usuniety, po zamknieciu incydentu pierwszy koniec przesuwa zegar na afternoon. Z kodu: confirmed = standing?.active (eclipse.mjs:1090) daje 'second' (1106), wiec galaz 'Opened already ... waited for' (1192-1195) jest martwa przy trwajacym incydencie; toggleEclipse (boundary.mjs:97-128) nie ma latcha 'konczenie w toku', a HUD dalej oferuje End przy isEclipse(), wiec drugi klik, drugi GM albo F5 GM-a w czasie awaitOpening to zwykle uzycie.

### CD-02 [major] Kazdy uczciwy Search gracza na Eye czeka na GM-ie 2 s na karte wyboru statystyki: wiersz `search` porownuje klucz Daggerhearta ("instinct") z kluczem modulu ("eye")

- **Gdzie:** `scripts/roll-draw.mjs:2270-2278 (TRAIT_SOURCES, wiersz search: `told === eye.trait`); scripts/roll-draw.mjs:584 (drawPacketOf: trait = options.roll.trait); scripts/action-pipeline.mjs:210,247 (rollTrait rzuca `TRAITS[k].dh`)` (obszar: rzuty / roll-draw / opoznienie przy stole; pewność: high; stół potrzebny: nie; odczyt: red; źródło: G-voice-1-01)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/G-voice-1/search-told.mjs (harness, flock): A) na GM expectedFor(Aiko, search) z told "eye" 4 ms, z told "instinct" 2002 ms, z null 2001 ms - za kazdym razem trait eye, traitFrom search; B) prawdziwy Search z przegladarki p1 (performAction): na GM drawTimings().drew = { written: 2010.7 ms, answered: 2017.9 ms } od pakietu do wiadomosci, rekord trait eye/traitFrom search; po stronie p1 performAction 2300 ms. Pakiet niesie `options.roll.trait`, a Daggerheart dostaje od rollTrait klucz DH (dhTrait), wiec `told` to "instinct"; claimOf i rekord przepuszczaja go przez traitKeyOf, wiersz search - nie. ACTIONS.search.traits ma szesc statystyk (config.mjs:1650), wiec warunek `listed.length < 2` nie ratuje. Test tier 2 "Search on Eye asks nobody and waits for nothing ... (E68 C6)" (tests-tier2.mjs ~43960-44010) podaje expectedFor told: "eye" recznie, czyli mierzy sciezke, ktorej zaden prawdziwy pakiet nie wybiera.
- **Scenariusz:** 1. GM i gracz polaczeni, rysowanie rzutow aktywne. 2. Gracz robi Search i zostawia proponowana statystyke Eye. 3. Rzut idzie do GM-a (roll.draw); GM wchodzi w pickArriving i czeka PICK_WAIT_MS = 2000 ms na karte, ktorej nikt nie pisze. 4. Po 600 ms gracz widzi "The GM is throwing your dice.", kosci po ~2 s.
- **Skutek:** Najczestsza akcja gry ma +2 s opoznienia przy kazdym rzucie gracza (koc. config.mjs:1647-1649 i action-search.mjs obiecuja "asks nobody and waits for nothing"). Wynik rzutu jest poprawny (Eye), wiec to nie jest blad danych, ale realna regresja odczuwalna przy stole i komentarz, ktory klamie o zachowaniu.
- **Zalecenie:** W wierszu search porownywac `traitKeyOf(told) === eye.trait` (tak jak claimOf i rekord); w tescie E68 C6 podawac told tak, jak sklada go drawPacketOf (np. "instinct", albo zbudowac pakiet przez drawnForPlayer), zeby test mierzyl prawdziwa sciezke.
- **Weryfikacja niezależna:** Uruchomiłem próbę search-told.mjs (flock): A told 'eye' 14 ms, 'instinct' 2034 ms, null 2001 ms; B prawdziwy Search z p1 - GM drawTimings written 2024 ms, rekord eye/search, p1 2470 ms. To, że pakiet niesie klucz DH, nie jest artefaktem shim-a: harness biegnie na skopiowanym dosłownie dualityRoll.mjs Daggerhearta 2.12.8, który czyta `this.data.traits[this.options.roll.trait]` (klucze DH: instinct), a action-pipeline rzuca TRAITS[k].dh; wiersz search (roll-draw.mjs:2272-2276) porównuje surowe `told` z 'eye' bez traitKeyOf, a test E68 C6 (tests-tier2.mjs ~44007) podaje told 'eye' ręcznie.

### CD-03 [major] Prawowita trasa jednym update (A -> przez B -> C, kształt 14.370) jest na głównym GM-ie stanem 'unlawful': postać przestaje być świadkiem i stroną trzecią

- **Gdzie:** `scripts/movement.mjs:1092-1139 (judgeArrival -> arrivalVerdict:1162-1175), skutki: lawfulRoomOf:1510, refusedOnPrimary:3163` (obszar: ruch / sędzia przybycia (judgeArrival); pewność: high; stół potrzebny: tak; odczyt: red; źródło: H-world-2-01)
- **Dowód:** Czerwony odczyt w harnessie: docs/dev/v2/audit-130/probes/H-world-2/route-standing.mjs (cluster.mjs, layers probe; wynik w route-standing.result.json). Kontrola: dwa przeciągnięcia A->B, B->C - standingOf.lawful true w E39 C. Próba: jedno TokenDocument#move z waypointem w B (jak w 70-movement 'route', które sprawdza tylko pokój i akcje) - token stoi w E39 C, akcje 3->1 (dwie przeprawy zapłacone), ale standingOf(t).lawful=false, reason 'E39 C is not connected to E39 A. From here you can reach: E39 B', lawfulRoomOf(t)=null. Weto gracza (routeLegs, E40) i opłata (passedPath) czytają nogi trasy; sędzia głównego GM-a czyta tylko końce (was.last.room -> roomOfToken), a ruleOf daje null dla cannotNow bez znacznika, więc trasa zostaje 'stojąca nielegalnie'. Komentarz przy ruleOf (982) sam to przyznaje dla audytu ('a route through rooms that lands as one write reads as a jump'), ale nie dla stanu legalności.
- **Scenariusz:** Daily Life, koszt ruchu włączony, trzy pokoje w rzędzie A-B-C (C nie sąsiaduje z A). Gracz przeciąga żeton z waypointem w B (na 14.370 jeden update z passed.waypoints). Na głównym GM-ie: game.drpg / movement.mjs lawfulRoomOf(token) -> null; postać w C nie liczy się jako świadek ciała (chapter.mjs checkBodyFound) ani strona trzecia (murder-rules.mjs maybeThirdParty) dopóki nie stanie w pokoju 'osiągalnym' z A.
- **Skutek:** Przy stole na v14 każda trasa przez więcej niż jeden pokój jednym ruchem (zwykłe przeciąganie z waypointami) zostawia ucznia jako nielegalnego: nie znajdzie ciała jako świadek, nie zostanie stroną trzecią; refusedOnPrimary (3163) czyta trasę jako odrzuconą, więc moveRefused/route.stands mówią 'odrzucona' (voice.mjs nie robi natychmiastowego przejścia, passages-gm onRouteSettled nie odbiera przejść 'do wyjścia'), a GM-owie mogą dostać kartę 'unlawful arrival' (tellUnlawful; w próbie nie znalazłem karty w game.messages - nie rozstrzygnięte). Drugi GM przejmujący rolę głównego 'naprawia' to przy następnym ruchu.
- **Zalecenie:** W judgeArrival czytać trasę jak opłata: tokenDoc.movement.passed.waypoints przez roomsAlong i sprawdzać arrivalVerdict noga po nodze (tak jak routeLegs/crossingsAlong), albo przynajmniej uznać 'cannotNow' z łańcuchem sąsiadów pokrywającym passed waypoints. Dodać do 70-movement 'route' odczyt lawfulRoomOf na GM-ie.
- **Weryfikacja niezależna:** Powtórzyłem próbę route-standing.mjs (flock): kontrola dwoma update lawful w E39 C, jeden move([B, C]) - lawful false, 'E39 C is not connected to E39 A', lawfulRoom null. Kształt jednego update nie jest tylko shim-em: docs/dev/e39/CALIBRATION.md sekcja 3 (LIVE-E39-01, odczyt na 14.370) mierzy dla TokenDocument#move([w1, w2]) przez trzy pokoje 'updates per route: one' z passed.waypoints każdego kroku na każdym kliencie, a sam kod to przyznaje (movement.mjs:1619-1627 routeLegs, komentarz ruleOf ~982); LIVE-E39-10 dotyczy tylko kształtu prośby `options.movement[id]` czytanej przez weto gracza, a sędzia judgeArrival jej nie czyta - porównuje tylko was.last.room z roomOfToken. Otwarte zostaje przeciągnięcie myszą (LIVE-E39-11) i to, czy przy niezapieczętowanym rule=null idzie karta tellUnlawful (próba nie znalazła wiadomości).

### CD-04 [major] Komentarz i test R9132 twierdza, ze ballotRefusal odrzuca drugi glos; nie odrzuca - drugi glos zastepuje pierwszy

- **Gdzie:** `scripts/vote.mjs:845-847 (komentarz ballotFormHtml), scripts/vote.mjs:221-229 (ballotRefusal), scripts/vote.mjs:186 i 197-199 (recordBallot), scripts/tests-tier1.mjs:73173 (R9132)` (obszar: jakosc / zaufanie (glosowanie); pewność: high; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-01)
- **Dowód:** Z czytania kodu: ballotRefusal sprawdza tylko otwarta runde, nadawce, duplikaty, liczbe nazw i liste kandydatow - nie ma warunku 'glos juz oddany'. recordBallot zapisuje ballotStore.patch(sender.id, ...) bezwarunkowo, a jego wlasny naglowek mowi 'a second, before the close, replaces the first'. Tymczasem komentarz nad ballotFormHtml (1.2.130, EXP-PL-16) mowi 'A vote once cast cannot be changed - `ballotRefusal` refuses a second as cast already', test R9132 powtarza to samo jako przeslanke i mierzy tylko, czy zdanie jest w formularzu, a karta glosu mowi graczowi DRPG.Vote.ballotFinal 'Once you cast your vote, you cannot change it.'
- **Scenariusz:** Glosowanie otwarte; gracz oddaje glos na A ('Your vote is in.'). Z konsoli gracza: (await import('/modules/danganronpa-rpg/scripts/gm-bridge.mjs')).requestBallotCast(<runda>, ['<id B>']). Primary przyjmuje, wiersz ballotStore gracza ma choice [B], liczenie liczy B. Uczciwy klient nie dostaje drugiego okna (ballotFor zwraca cast:true, remind/resend pomijaja oddanych), wiec zmiana jest mozliwa tylko konsola.
- **Skutek:** Komentarz i test klamia o zachowaniu, a obietnica z karty glosu nie jest egzekwowana na glownym GM-ie; gracz moze zmienic tylko wlasny glos (nie cudzy), wiec szkoda dla gry jest ograniczona, ale nastepna osoba ufajaca komentarzowi uzna to za zabezpieczone.
- **Zalecenie:** Zdecydowac: albo dodac w ballotRefusal odmowe, gdy roundBallots(progress) ma juz wiersz sender.id (z kodem z REASONS, np. jak 'cast already'), i poprawic naglowek recordBallot, albo poprawic komentarz ballotFormHtml i R9132, ze glos konsoli moze zastapic poprzedni. Test R9132 powinien wtedy mierzyc odmowe na primary, nie tylko obecnosc zdania.
- **Weryfikacja niezależna:** Potwierdzone z czytania: ballotRefusal (vote.mjs:221-229) nie ma warunku 'glos juz oddany', recordBallot patchuje bezwarunkowo, a jego naglowek (186) mowi wprost 'a second ... replaces the first'; komentarz ballotFormHtml (845-847) i przeslanka R9132 (tests-tier1.mjs:73172) twierdza odwrotnie, R9132 mierzy tylko obecnosc zdania DRPG.Vote.ballotFinal w formularzu. Ani handleBallot (bridge-runs-records.mjs:902), ani wpis ACTION_VOTE_CAST (bridge-table.mjs) nie dokladaja strazy; grep 'cast already' trafia tylko w ten komentarz. Uczciwe UI nie daje drugiego okna, wiec szkoda dla gry mala, ale to komentarz klamiacy o zachowaniu i obietnica dla gracza bez egzekucji - major wedlug briefu.

### CD-05 [major] Ofiara pulapki, ktora ja zauwazyla, dostaje po F5 (swoim lub glownego GM-a) nowe zaproszenie do rzutu otwarcia - straz CASE-57 jest tylko w trackerze

- **Gdzie:** `scripts/murder-rules.mjs:918-961 (resolveVictimOpening), 4776-4812 (rollOpening), 5038-5042 (openingStillWanted); wywolujacy: scripts/bridge-runs-acts.mjs:574-591 (reaskOwedOpening)` (obszar: poprawnosc przy stole / F5; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: C-murder-1-01)
- **Dowód:** Z czytania kodu. Sukces rzutu ofiary pulapki zostawia stage 'openingRoll' i pisze tylko endedBy:'noticed' (murder-rules.mjs:961). 'noticed' sprawdzaja wylacznie openingThrowerStands (4821), throwForPlayer (4858) i tracker (murder-ui.mjs:490-576, 803 reaskOpening). Natomiast reaskOwedOpening (bridge-runs-acts.mjs:574-591), uruchamiany na kazde advancement.ask - czyli przy ready gracza i przy kazdym drpgPrimaryReady - sprawdza tylko state.stage === 'openingRoll' i woła rollOpening(side, state). rollOpening nie czyta endedBy: openingTraitFor zwraca zachowany openingTrait (4951), askOpeningRoll wysyla zaproszenie, a postOpeningCard (4889-4917) publikuje ponownie karte 'Ten rzut jest twoj', bo resolveVictimOpening juz wycofal notki (retireOpeningNotices, 935). Na kliencie gracza openingStillWanted (5038) tez nie czyta endedBy, wiec okno sie otwiera. resolveVictimOpening/resolveOpening (5238) takze nie maja strazy 'noticed' - expect {stage:'openingRoll', openedAt} przechodzi. Hamulec jest jeden: rysowanie GM-a odmawia drugiego murderOpening w tym incydencie (roll-draw.mjs:1165-1170, 'rollThrown'), o ile pierwszy rzut ma wiersz w rollStore. Test tier 2 '1.2.122 CASE-57 CTRL-30' (tests-tier2.mjs:9150) pilnuje tylko trackera.
- **Scenariusz:** 1) GM otwiera pulapke (indirect), ofiara rzuca i zauwaza (sukces) - incydent stoi na openingRoll z endedBy 'noticed', GM jeszcze go nie konczy (ofiara ma darmowy Move). 2) Glowny GM robi F5 (albo gracz ofiary). 3) Klient gracza wysyla advancement.ask; reaskOwedOpening woła rollOpening. 4) Gracz dostaje nowa karte 'Ten rzut jest twoj' i okno rzutu otwarcia; rysowanie odmawia ('rollThrown'), petla throwOpeningRoll powtarza okno do TIMING.openingAttempts razy z ostrzezeniem 'openingRequired', a na koniec GM-owie dostaja szept 'openingDeclined' - ze gracz odmowil rzutu. Gdyby drugi rzut przeszedl (brak wiersza pierwszego rzutu w rollStore), porazka w resolveVictimOpening uruchomilaby pulapke, ktora ofiara zauwazyla - dokladnie blad CASE-57.
- **Skutek:** Myli ofiare (prosba o rzut, ktory juz oddala), GM-owie dostaja falszywy komunikat o odmowie; w gorszym wariancie (rzut nie odrzucony przez rysowanie) zauwazona pulapka sie zamyka. Scenariusz zwykly: F5 glownego GM-a w czasie, gdy GM rozstrzyga darmowy Move ofiary.
- **Zalecenie:** Jedna straz w regulach: openingStillWanted i resolveOpening/resolveVictimOpening zwracaja false/null przy state.endedBy === 'noticed'; reaskOwedOpening (lub rollOpening na wejsciu) tez. Test tier 2: po 'noticed' reaskOwedOpening nie wysyla zaproszenia ani karty, a drugi wynik ofiary nie zmienia stage.
- **Weryfikacja niezależna:** Potwierdzone z czytania: reaskOwedOpening (bridge-runs-acts.mjs:574-591) sprawdza tylko stage 'openingRoll', rollOpening, openingStillWanted (murder-rules.mjs:5038) i resolveOpening (5238) nie czytaja endedBy 'noticed'; ACTION_OPENING_RESULT w bridge-table.mjs:538 tez nie. Hamulec w rysowaniu (roll-draw.mjs:1165-1169) jest slabszy niz czytelnik zakladal: rzut, ktory GM rzucil za nieobecnego gracza, nie jest rysowany (drawsHere zwraca false dla GM-a, roll-draw.mjs:291), wiec nie ma wiersza w rollStore, a wiersze i tak znikaja po 30 min (keepRecord, rerollWindowMinutes) - wariant 'zauwazona pulapka sie zamyka' jest osiagalny, gdy gracz ofiary wraca po rzucie GM-a za niego. Brak proby harnessu.

### CD-06 [major] Akcja pokoju o zasiegu 'present'/'others' wymienia z imienia ukrytego (Hide) gracza w kartce uzytkownika

- **Gdzie:** `scripts/facilities-gm.mjs:113-129, 169-170, 240-243` (obszar: tajnosc / Hide (S0-HIDE, 1.2.128); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-01)
- **Dowód:** Z czytania: targetsOf (facilities-gm.mjs:91-96) bierze movement.mjs occupantsOf -> othersInNamedRoom -> countsAsPresent (movement.mjs:3902-3913), ktore odrzuca tylko Spectatora, Monokume, zmarlego i Foundry `hidden` (utils.mjs hiddenByGm:446-449). Hide nie pisze Foundry `hidden` (hide.mjs naglowek: 'no Foundry hidden'), tylko wlasna flage - wiec ukryty jest celem. Linie kartki wycina tylko veiledFrom, ktore pyta mask-gm.mjs veilInsiders (mask-gm.mjs:529-534: veilStore, czyli zaslona otwarcia), oraz nameFor dla maski (isMaskedActor). Wiersza z hideStore nic nie sprawdza, a t('hope', { name }) itd. ida do odpowiedzi mostu i do tellUse. Selektory (seenHere) od 1.2.128 pomijaja ukrytych (mask-gm.mjs:874-881 isHidingToken), ta droga nie. Brak proby.
- **Scenariusz:** 1) GM w Room Setup daje kuchni akcje z efektem Hope +1, zasieg 'present'. 2) Gracz B robi Hide w kuchni. 3) Gracz A w kuchni uzywa akcji z Facilities. 4) Kartka A (i odpowiedz w oknie) zawiera linie '<imie B>: +1 Hope'.
- **Skutek:** Gracz dowiaduje sie, ze konkretna osoba ukrywa sie w tym samym pokoju - dokladnie to, co Hide ma ukryc. Efekt na ukrytym moze stac (to regula), ale jego linia nie powinna trafic do innego gracza.
- **Zalecenie:** W applyEffects wyciac linie celu, gdy ukrywa sie przed ktorymkolwiek czytelnikiem (wiersz hideStore celu i czytelnik nie jest jego wlascicielem) - tak jak dla zaslony; albo rozszerzyc veilInsiders o ukrytych. Test tier 2 na wzor '1.2.121 a room action used beside a killer veiled ...'.
- **Weryfikacja niezależna:** Przeczytałem łańcuch: targetsOf -> occupantsOf -> othersInNamedRoom -> countsAsPresent odrzuca tylko Foundry `hidden` (utils.mjs hiddenByGm:446-449), a Hide pisze tylko flagę `hiding` (hide.mjs nagłówek); w applyEffects linię wycina jedynie veiledFrom -> veilInsiders (mask-gm.mjs:529-534, wyłącznie veilStore) i nameFor (tylko maska), więc linia '<imię ukrytego>: +1 Hope' trafia do odpowiedzi mostu i tellUse. Zasięg 'present'/'others' jest w FACILITIES.scopes (config.mjs:2442), czyli osiągalny z Room Setup; żadnej straży ani testu dla hideStore w facilities*.mjs nie ma. Bez czerwonego odczytu w harnessie, stąd medium.

### CD-07 [major] Okno edycji projektu (nie-żywe) zapisuje Secret i Indirect murder zawsze, nie tylko zmienione: stare okno odsłania projekt zapieczętowany w międzyczasie

- **Gdzie:** `scripts/projects-ui.mjs:1335 (indirectMurder: result.murder), 1350 (secrecyChange(project.id, result.secret || result.murder || alwaysSecret, ...)), 1694-1712 (secrecyChange: wanted false i isSecret teraz -> { reveal: true })` (obszar: projekty (UI) / sekrety, wyścig dwóch GM-ów; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-2-02)
- **Dowód:** Z czytania kodu, brak próby. REFR-35 (EDIT_FIELDS, 568; komentarz 1314-1318) ogranicza zapis do pól zmienionych tylko dla name/target/img/glyph/room/trait/description. indirectMurder, condition, trigger i sekretność idą zawsze, z wartości narysowanych przy otwarciu. secrecyChange przy wanted=false i projekcie, który JEST teraz sekretny, daje { reveal: true }, a krok (projects-secrecy.mjs sightChange:515 revealChange) odsłania go. Okno ma keepFresh tylko dla listy 'Which project' (1256-1269). Menedżer tego problemu nie ma: tabela jest żywa (keepLive) i readManager porównuje z narysowanym (was, roomChanged).
- **Scenariusz:** GM A otwiera Edit publicznego projektu P (pole Secret narysowane puste). GM B w menedżerze zaznacza P jako Secret (albo Indirect murder z zabójcą) i zapisuje. GM A poprawia literówkę w nazwie i klika Save. secrecyChange(P, false) -> reveal: P staje się publiczny dla wszystkich graczy, a indirectMurder wraca na false (pułapka rozbrojona).
- **Skutek:** Wyciek sekretnego projektu (nazwa, istnienie) do wszystkich graczy i cicha utrata flagi pośredniego morderstwa po zwykłej poprawce nazwy, przy dwóch GM-ach lub gdy projekt zapieczętowano inną drogą (karta, preset) w trakcie otwartego okna. Projekty 'always secret' są chronione (krok odmawia reveal).
- **Zalecenie:** Tak jak EDIT_FIELDS: pisać secret/murder/condition/trigger tylko gdy isDirty na ich polu; dla secret przekazać do kroku stan narysowany (np. { reveal: true, drawnSecret: false }) i odmówić reveal, gdy projekt był narysowany jako publiczny, a teraz jest sekretny. Test tier 2: edycja z oknem otwartym przed seal innego GM-a.
- **Weryfikacja niezależna:** Przeczytałem projects-ui.mjs:1313-1350 i 1694-1712: `mine()`/EDIT_FIELDS (568) obejmuje tylko siedem pól, a indirectMurder, condition, trigger i secrecyChange idą zawsze z wartości formularza narysowanego przy otwarciu; secrecyChange(false) przy projekcie teraz sekretnym daje { reveal: true }, a sightChange (projects-secrecy.mjs:516) robi revealChange bez porównania ze stanem narysowanym. keepFresh okna (1256-1269) odświeża tylko listę triggerTarget. Wymaga okna otwartego w trakcie seal innego GM-a (albo drugiego okna tego samego GM-a) - realny wyścig, waga major zgodnie z briefem; bez próby, stąd medium.

### CD-08 [major] Test 'with no full Gamemaster...' usuwa 'role' z obiektow User (delete user.role) - na prawdziwym v14 to wlasna wlasnosc danych, wiec GM traci role na reszte przebiegu

- **Gdzie:** `scripts/tests-tier2.mjs:81735-81749` (obszar: testy tier 2 / sprzatanie; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: T2-9-01)
- **Dowód:** Test podstawia getter: Object.defineProperty(user, 'role', { configurable: true, get: () => ASSISTANT }) na kazdym pelnym GM (lacznie z game.user), a w finally robi 'delete user.role' bez zapisanego deskryptora. W harnessie role to getter na prototypie (audit/harness/lib/shim.mjs:1044 'get role()'), wiec delete przywraca getter i test jest zielony. Na Foundry pola schematu dokumentu (User.role) inicjalizuje DataModel#_initialize jako wlasne wlasnosci instancji, wiec delete usuwa je calkiem: user.role === undefined, isGM (hasRole) -> false dla GM-a prowadzacego tier 2, az do ponownej inicjalizacji dokumentu. Dokladnie ta klasa bledu byla juz zmierzona dla User.active w E58 L1 (docs/dev/e39/CALIBRATION.md:23: 'delete user.active removes it ... left PlayerTwo then PlayerThree reading as not connected for the rest of the session'), naprawiona przez przywracanie po deskryptorze. tests-kit.mjs:695 ma gotowy helper standIn(obj, key, value), ktorego tu nie uzyto.
- **Scenariusz:** Lokalna bramka (Foundry v14 z aktywnym Dice So Nice), tier 2: po tescie 81719 game.user.role jest undefined; kolejny test 'a full Gamemaster's dice look on an unlinked token...' pyta needs(env.primaryGm()) i restore() runnera dziala jako nie-GM.
- **Skutek:** Na prawdziwym stole/bramce: GM przestaje byc GM-em we wlasnej przegladarce do najblizszego przeladowania/ponownej inicjalizacji usera - kolejne testy pomijane albo padaja, restore moze nie przywrocic swiata. Headless tego nie widac (shim ma getter), wiec CI jest zielone.
- **Zalecenie:** Zapamietac Object.getOwnPropertyDescriptor(user, 'role') i przywrocic go (albo uzyc standIn z tests-kit), jak L1 zrobil dla 'active'. Rozwazyc w shimie modelowanie pol schematu Usera (role) jako wlasnych wlasnosci danych, jak 'active' od 93f14e01.
- **Weryfikacja niezależna:** Koordynator: docs/dev/e39/CALIBRATION.md (E58 L1, 76a582d4) zmierzył na sandboxie v14, że `active` Usera jest własną, zapisywalną właściwością danych bez niczego na prototypie, a `delete user.active` zostawiło dwóch graczy 'niepołączonych' do końca sesji. `role` jest polem tego samego schematu, więc `delete user.role` po defineProperty najpewniej zostawia GM-a bez roli (isGM false) do ponownej inicjalizacji dokumentu. Samego `role` na v14 nie odczytano - stąd medium.

### CD-09 [minor] SEC-T2-02 (druga polowa): falszywy card.takenOver od niegłownego GM-a nie jest dziura w kodzie, ale zaden test nie odroznia 'glowny' od 'dowolny GM' - mutant przezywa R9020

- **Gdzie:** `scripts/card-takeover.mjs:135; scripts/tests-tier1.mjs:71495-71497; audit/harness/scenarios/30-security.mjs:7339-7373` (obszar: trust-model / testy; pewność: high; stół potrzebny: nie; odczyt: red; źródło: A-bridge-3-01)
- **Dowód:** Kod: straz to `senderId !== primaryGmId()` (rowność z glownym, senderId z Foundry), wiec pakiet od ag/gm2 jest odrzucany tak samo jak od gracza. Testy: R9020 podaje jako 'sfalszowanego' nadawce id 'R9020NOTPRIMARYA', ktorego nie ma w game.users; 30-security wysyla pakiet z konsoli gracza p1. Odczyt (czerwony dla testu): kopia drzewa z mutantem `if (!game.users.get(senderId)?.isGM) return false;` (kazdy GM przyjety), `DRPG_REPO=<kopia> flock ... node run-tests.mjs --tier 1 --only R9020` -> 'ok R9020', 2 passed 0 failed (7.4 s). Kontrola: mutant `if (true) return false` -> FAIL R9020, wiec przebieg naprawde ladowal kopie. 30-security z tym mutantem nie byl uruchamiany - wniosek z czytania: p1 nie jest GM-em, wiec mutant tez go odrzuca. Mutant zachowany: docs/dev/v2/audit-130/probes/A-bridge-3/card-takeover.anygm-mutant.mjs.
- **Scenariusz:** 1) W scripts/card-takeover.mjs:135 zamien warunek na `!game.users.get(senderId)?.isGM`. 2) Uruchom R9020 i 30-security: oba zielone. 3) Przy stole z dwoma GM-ami: GM A rzadzi karta (okno trudnosci otwarte), z konsoli asystenta ag: game.socket.emit('module.danganronpa-rpg', {action:'card.takenOver', messageId:<karta>, userId:<A>, by:<ag>}, {recipients:[<A>]}) - z mutantem okno A sie zamyka i A widzi 'ag took over this card'.
- **Skutek:** Dzis zaden - kod odrzuca. Ryzyko na przyszlosc: regresja oslabiajaca straz do 'dowolny GM' przejdzie przez suite i scenariusze. Skutek takiej regresji jest maly: niegłowny GM moglby po cichu przerwac cudza decyzje (zamkniete okna kitu, utracony wpisany tekst Reply, komunikat o przejeciu), bez zapisu; to samo uczciwy GM osiaga przyciskiem Take over, ale wtedy wiersz karty zmienia wlasciciela, a tu nie.
- **Zalecenie:** W R9020 dodac przypadek nadawcy, ktory JEST GM-em, ale nie glownym (np. wstrzykniete users/primary albo stub uzytkownika z isGM true i id sortujacym sie po glownym), oczekiwane [false, true, false]; albo w 33-bridge-paths (jest tam ag, a primaryGmId woli pelnego GM-a) wyslac pakiet z konsoli ag przy otwartym oknie zajecia na gm i czytac okno/claimLostHere/komunikat jak 30-security. Wtedy zamknac SEC-T2-02 w LINE-T2-REPORT.

### CD-10 [minor] liftMorningDraft po cichu wyrzuca szkic porannej linii GM-a, gdy magazyn ma już linię; raport nazywa to 'kept'

- **Gdzie:** `scripts/migrate.mjs:1277-1282, 1290-1314; scripts/gm-stores.mjs:2156-2163` (obszar: migracja / utrata danych; pewność: high; stół potrzebny: nie; odczyt: red; źródło: B-gmstores-2-01)
- **Dowód:** Próba docs/dev/v2/audit-130/probes/B-gmstores-2/p1.mjs: morningDraftLift({draft:'Mój szkic', held:'linia innego GM'}) -> {write:null, clear:true}. Szkic jest wtedy czyszczony (game.settings.set(...,'')), a wynik to {lifted:0, kept:1}. Ścieżka przy hydratacji (gm-stores.mjs:2162) nie pokazuje wyniku nikomu, a przebieg migracji jest quiet:true. Komentarz w gm-stores.mjs:2235 mówi, że przed 1.2.130 każdy GM miał własny szkic.
- **Scenariusz:** Dwóch GM-ów na 1.2.129, każdy wpisuje inny szkic porannej linii. Aktualizacja do 1.2.130. Główny GM ładuje świat jako pierwszy, a klauzula morningLineToStore zapisuje jego szkic. Drugi GM ładuje świat, jego magazyny się hydratują, liftMorningDraft widzi linię w magazynie i czyści jego szkic. Nikt nie dostaje komunikatu.
- **Skutek:** Tekst wpisany przez drugiego GM-a ginie bez śladu. Licznik 'kept' w raporcie sugeruje, że szkic zachowano, a został skasowany.
- **Zalecenie:** Gdy szkic jest niepusty i różny od linii w magazynie: przed wyczyszczeniem szepnąć GM-owi ten szkic (albo go nie czyścić i pokazać przy otwarciu Edit campaign). W raporcie zmienić 'kept' na 'dropped'.

### CD-11 [minor] Karta zgłoszenia celu nie jest związana ze zgłoszeniem: stara kopia (drugi GM, F5, wymieniony cel) zalicza cel, którego nie dotyczy

- **Gdzie:** `scripts/motives-ui.mjs:223-258; scripts/motives.mjs:333-342` (obszar: motywy, dwóch GM-ów, F5; pewność: high; stół potrzebny: nie; odczyt: red; źródło: C-murder-3-01)
- **Dowód:** rulingCardHtml niesie tylko actorId i kind (data-actor, data-kind), bez znacznika zgłoszenia (at/report). wireRulingCard nie sprawdza stanu celu przy rysowaniu i usuwa przyciski tylko lokalnie po udanym naciśnięciu. ruleRefusal przepuszcza Pass dla każdego stanu poza done - odczyt sondy probes/C-murder-3/rule.mjs: 'pass of open: null', 'pass of reported: null', 'pass of rejected: null', 'pass of done: that motive is already passed'. Komentarz nad wireRulingCard mówi: 'a second press, or a press on another GM's copy, is refused there as already passed' - to prawda tylko, gdy pierwszy GM zaliczył; po odrzuceniu kopia drugiego GM-a dalej zalicza. Wzorzec, na który powołuje się nagłówek pliku (observe.mjs wireDescribeHere, :1787-1796), usuwa przycisk zakończonej prośby także przy renderze po F5; ten nie.
- **Scenariusz:** 1) Gracz zgłasza Personal Motive; obaj GM-owie dostają kartę. 2) GM A naciska Reject i podaje powód. 3) GM B (lub GM A po F5, bo przyciski wracają) naciska Pass na swojej kopii: cel staje się done, gracz dostaje 3 Hope mimo odrzucenia. Wariant: GM wymienia cel w oknie Edit (nowy cel ma status open), stara karta Pass zalicza nowy cel bez żadnego zgłoszenia; podobnie karta z poprzedniego rozdziału zalicza cel bieżącego.
- **Skutek:** Odrzucenie jednego GM-a może zostać po cichu odwrócone przez kartę, która nie pokazuje, że stan się zmienił; nagroda 3 Hope za cel, którego nikt nie zgłosił. GM może zaliczać cele sam, więc to nie obejście zaufania, ale karta mówi co innego, niż robi.
- **Zalecenie:** Dać karcie znacznik zgłoszenia (np. motive.at po reportMotiveOnPrimary) i przekazać go w motive.rule; ruleRefusal z karty odmawia, gdy znacznik nie zgadza się z bieżącym albo stan nie jest reported. W wireRulingCard przy renderze usuwać przyciski karty, której zgłoszenie już rozstrzygnięto (jak wireDescribeHere). Poprawić komentarz nad wireRulingCard.

### CD-12 [minor] murder.mjs: 1.2.130 dodał do fasady refuseParkedBetrayal; nagłówek i wiersz code.md dalej mówią 69 nazw (32 z murder-rules.mjs)

- **Gdzie:** `scripts/murder.mjs:15-19, 38` (obszar: jakość, fasady, komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: red; źródło: C-murder-3-07)
- **Dowód:** Sonda probes/C-murder-3/facade.mjs: incident-store.mjs 34, murder-rules.mjs 33, murder-ui.mjs 3 = 70 nazw, wszystkie istnieją w źródłach. git diff 9a92dae9 18aa599c -- scripts/murder.mjs: jedyna zmiana to dopisanie refuseParkedBetrayal (czytane przez eclipse.mjs:1177 przez import('./murder.mjs')). Nagłówek: 'sixty-nine names, ... thirty-two of murder-rules.mjs's' i 'One of them came after the split' - teraz dwie; .claude/rules/code.md wiersz murder.mjs: '69 names (34 ..., 32 ..., 3 ...)'. Reguła fasady: fasada 'exports nothing new'.
- **Scenariusz:** node docs/dev/v2/audit-130/probes/C-murder-3/facade.mjs
- **Skutek:** Komentarz i reguła, które w tym repo są źródłem prawdy, mijają się z kodem; druga nazwa wbrew regule fasady.
- **Zalecenie:** Albo eclipse.mjs czyta refuseParkedBetrayal z murder-rules.mjs przez import() (bez cyklu statycznego), a fasada wraca do 69, albo nagłówek i code.md mówią 70 (33 z reguł) i wymieniają drugą nazwę.

### CD-13 [minor] reachability na cyklu: węzeł bywa osiągalny, a wynik zależy od kolejności wierszy w magazynie - wbrew komentarzowi 'nor one on a cycle'

- **Gdzie:** `scripts/case-schema.mjs:604-636` (obszar: Investigation / mapa sprawy (jakość, komentarz niezgodny z kodem); pewność: high; stół potrzebny: nie; odczyt: red; źródło: D-invest-3-01)
- **Dowód:** Próba docs/dev/v2/audit-130/probes/D-invest-3/reach-cycle.mjs (node, importuje czysty case-schema.mjs): A inputs [B,e1,e2], B inputs [A,e3,e4], e1..e4 trzymane -> A reachable 3/3, B reachable 2/3 (obie na cyklu). Ten sam graf A[B,e1,e2], B[A,e3] w dwóch kolejnościach wierszy: B przed A -> A 2/3 reachable, B 2/2 reachable; A przed B -> A 2/3 reachable, B 1/2 NIE. `visiting` zwraca false dla partnera cyklu i memoizuje częściowy wynik (out[id]) zależnie od tego, od którego węzła zaczęła pętla w linii 635.
- **Scenariusz:** 1. W planerze dwie dedukcje wzajemnie wskazujące się jako input plus dowody trzymane przez uczniów. 2. Licznik 'x/y' na mapie (investigation.mjs:1356) i podpowiedzi na rozprawie (case-hints.mjs:37) pokazują 'osiągalne' dla węzłów na cyklu, a wynik zmienia się od kolejności wierszy caseSchemaStore.
- **Skutek:** GM widzi niespójny odczyt osiągalności i podpowiedź 'hinted' na rozprawie dla węzła, którego cykl sam checkCase oznacza jako problem; komentarz (źródło prawdy w tym repo) obiecuje coś innego. Cykl jest błędem GM-a już zgłaszanym przez checkCase ('cycle'), stąd minor.
- **Zalecenie:** Przed obliczeniem wykryć silnie spójne składowe (albo przyjąć `cycle` z case-layout) i dla węzłów na cyklu ustawić reachable:false bez memoizacji częściowych wyników; albo poprawić komentarz i dodać test R3376 na cykl.

### CD-14 [minor] touchesTracks nie widzi usuniecia calej przestrzeni flag modulu przez ForcedDeletion; komentarz mowi, ze kazda pisownia sie liczy

- **Gdzie:** `scripts/states.mjs:117-141` (obszar: komentarz niezgodny z kodem / stany; pewność: high; stół potrzebny: nie; odczyt: red; źródło: F-clock-2-05)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/F-clock-2/names-flag.mjs (import states.mjs, stuby): keyForced true, keyDash true, wholeDash true, wholeForced false - `flags[MODULE_ID] = new ForcedDeletion()` daje false, bo `typeof f === 'object'` i `key in f` jest falszywe. Komentarz (linia 123-124): 'Every spelling, and the module's whole flags deleted at once, now count'. Na v14 `-=` jest przestarzale, wiec ForcedDeletion jest wlasnie ta pisownia, ktora GM uzyje.
- **Scenariusz:** GM w konsoli usuwa wszystkie flagi modulu z ucznia przez ForcedDeletion (np. przy naprawie) - uczen z deceased zdjetym nie dostaje Wounded/Breakdown do nastepnego zapisu Health/Sanity.
- **Skutek:** Rzadkie (zadna droga modulu nie usuwa calej przestrzeni); glownie komentarz przesadza. Ten sam wzorzec w voice.mjs:1978 (nie moj plik).
- **Zalecenie:** Rozpoznac instancje ForcedDeletion pod flags[MODULE_ID] (np. utils forcedDeletion()?.constructor) albo poprawic komentarz.

### CD-15 [minor] Druga zmiana zegara w trakcie blysku zostawia klase drpg-flicker na body na stale

- **Gdzie:** `scripts/transitions.mjs:219 (clearFlashes w onClockHeard), 102-113` (obszar: transitions / DOM; pewność: high; stół potrzebny: nie; odczyt: red; źródło: I-rest-1-01)
- **Dowód:** Czerwony odczyt: node --import ./register.mjs docs/dev/v2/audit-130/probes/I-rest-1/flicker-stuck.mjs (stuby importow transitions.mjs): faza -> investigation, po 30 ms (blysk z onsetu 0 zapalony, jego zdjecie za 220 ms w flashTimers) zmiana pory dnia (kind 'hour'); po 3.5 s 'flicker still on 3.5 s later: true'. flicker() dodaje klase i odklada jej zdjecie w flashTimers; clearFlashes() kasuje te timery, ale onClockHeard (inaczej niz onBodyAnnounced:248 i callback holdEscape:228) nie zdejmuje klasy. Gdy nowe przejscie nie ma wlasnych blyskow (hour, phase, newDay, eclipse*), albo gdy !on || still, nic juz jej nie zdejmie.
- **Scenariusz:** 1) GM przechodzi do Investigation (6 blyskow w 2.4 s, kazdy swieci 220 ms). 2) W ciagu ok. 220 ms od ktoregokolwiek blysku GM zmienia pore dnia lub faze (np. podwojne klikniecie Next albo poprawka). Albo: cialo ogloszone (4 blyski w 1.35 s), a w trakcie blysku GM zmienia pore dnia/faze inna niz Investigation. 3) body.drpg-flicker zostaje do nastepnego blysku.
- **Skutek:** Monokuma Legacy: HUD, status, Despair i rog powiadomien stale z filter: brightness(1.7) (danganronpa.css:18369); Stained Glass: szwy i puls kurtyny stale na opacity 0.3 (stained-glass.css:5348). Dodatkowo open-cost.mjs playingNow() czyta te klase jako 'flicker' i whenIdle nie ma limitu, wiec jesli stanie sie to w trakcie rozgrzewania, kroki rozgrzewki czekaja az do nastepnego blysku. Zwykle samo sie naprawia przy nastepnym przejsciu z blyskami, F5 czysci.
- **Zalecenie:** W onClockHeard po clearFlashes() zdjac klase (document.body.classList.remove('drpg-flicker')), albo przeniesc to zdjecie do clearFlashes(), zeby wszystkie trzy miejsca cieciia byly jednakowe; dopisac test: blysk zapalony + druga zmiana zegara -> klasa zdjeta.

### CD-16 [minor] wireKitTabs wlacza z powrotem przycisk stopki narysowany jako disabled (takze przy pierwszym rysowaniu); drpgWindow({ tabs }) nie ma zadnego wywolania produkcyjnego

- **Gdzie:** `scripts/ui-kit.mjs:384-403 (footerFor: b.disabled = !mine), 422-423, 1524-1529` (obszar: zestaw UI; pewność: high; stół potrzebny: nie; odczyt: red; źródło: I-rest-2-03)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/I-rest-2/tabs-disabled.mjs (jsdom z audit/harness): stopka footerMarkup({ primary: { action: 'go', disabled: true }, close }) -> 'drawn disabled: true'; po wireKitTabs(root, { buttons: { a: ['go'] } }) -> 'disabled = false'. footerFor ustawia disabled = !mine dla kazdego przycisku, a show(first) biegnie juz przy wiazaniu, wiec dressFooter (ui-kit.mjs:299, 'A disabled button drawn disabled') jest od razu cofany. Grep 'tabs:' w scripts/ poza testami: zadne okno nie podaje drpgWindow tabs - sciezka dressFrame->wireKitTabs zyje tylko w testach (tier1 x3, tier2 x2). Okna wiazace zakladki same (gm-items.mjs:110-122) obchodza to recznie: onSwitch odmalowuje Give ('the tabs' switch shows again').
- **Scenariusz:** Okno z zakladkami i buttons, ktorego stopka ma przycisk disabled: true (np. 'Start the Final Trial' z powodem w tooltipie) - przycisk jest klikalny od pierwszego rysowania i po kazdym przelaczeniu zakladki.
- **Skutek:** Dzis utajone (zadne okno produkcyjne nie laczy obu), ale kontrakt kitu mowi co innego niz kod; nastepne okno z zakladkami i wylaczonym przyciskiem dostanie aktywny przycisk, ktory mial czekac na warunek.
- **Zalecenie:** W footerFor zapamietac disabled ze specyfikacji (np. data-drpg-disabled przy dressFooter/footerButton) i ustawiac b.disabled = !mine || wasDisabled; dodac przypadek do testu kitu.

### CD-17 [minor] fitAffine uznaje male panele daleko od rogu ekranu za zdegenerowane - prog nie jest niezmienniczy wzgledem skali, komentarz mowi 'wszystkie punkty na jednej prostej'

- **Gdzie:** `scripts/glass-geometry.mjs:1253-1269` (obszar: kurtyna / animacja obrotu (turnPlan); pewność: high; stół potrzebny: nie; odczyt: red; źródło: I-rest-3-01)
- **Dowód:** Prog |D| < 1e-6 * max(1, sxx*syy) liczony na surowych (niecentrowanych) momentach. Proba docs/dev/v2/audit-130/probes/I-rest-3/affine-size.mjs (kwadrat 4 rogi, mapa x->2x): kwadrat ponizej 24 px boku w (683,384), 44 px w (1300,700), 64 px w (1900,1000), 81 px w (2400,1300) dostaje translacje zamiast mapy afinicznej; affine.mjs: trojkat 20 px w (2000,1300) daje [1,0,2006.67,0,1,0] zamiast [2,0,0,0,1,0]. Jedyny wywolujacy: glass.mjs:2575 (turnPlan), gdzie `err` jest liczony, ale nigdzie nieczytany.
- **Scenariusz:** node docs/dev/v2/audit-130/probes/I-rest-3/affine-size.mjs; w praktyce: recut kurtyny, w ktorym maly panel (igla 24-36 px, wypelniacz przy prawej scianie, pane voiceGap) zmienia ksztalt.
- **Skutek:** Kosmetyczny: maly panel w prawej/dolnej czesci ekranu w animacji przesuwa sie bez zmiany ksztaltu (hand-over i tak konczy w dokladnym miejscu, N(20)=identycznosc). Komentarz nad funkcja opisuje inny warunek niz kod.
- **Zalecenie:** Liczyc wyznacznik na momentach centrowanych (kowariancja punktow F) i porownywac z (var_x*var_y), albo przesunac F i T do sredniej przed dopasowaniem; ewentualnie poprawic komentarz.

### CD-18 [minor] Komentarz keepActionsResource twierdzi, ze '-=' nic nie usuwa w v14; straz przepuszcza '-=actions'

- **Gdzie:** `scripts/resources.mjs:73-75,101-111` (obszar: komentarz niezgodny z pomiarem / luka strazy; pewność: high; stół potrzebny: nie; odczyt: red; źródło: I-rest-5-01)
- **Dowód:** Linia 75: 'the old dash spelling deletes nothing in v14, R152'. CLAUDE.md i utils.mjs:1108-1112 mowia odwrotnie: na 14.370 '-=key' usuwa (LIVE-E30-01, 16.11.2026); utils.mjs wymienia poprawione notatki actions.mjs, music.mjs, fog.mjs, migrate.mjs, a resources.mjs pominieto. Proba: 'node docs/dev/v2/audit-130/probes/I-rest-5/keep-actions.mjs' -> operator: false {} (ForcedDeletion zdjete, update anulowany), dash: undefined {"system":{"resources":{"-=actions":null}}} (przepuszczone bez zmian).
- **Scenariusz:** Dowolny zapis (inny modul, konsola, przyszly Daggerheart) actor.update({"system.resources.-=actions": null}) na studencie przy Foundry 14.370: hook nic nie robi, klucz zostaje usuniety, a model Daggerheart zasiewa go ponownie z ACTIONS_DEFINITION (2/2, maksimum pory dnia stracone).
- **Skutek:** Daggerheart 2.12.8 pisze _del (audit/probe-daggerheart-2.10.5.md:293), wiec przy zwyklym uzyciu dziala; zagrozone tylko zapisy w pisowni z myslnikiem. Glowny problem: komentarz klamie o zachowaniu v14, co w tym repo jest zrodlem prawdy.
- **Zalecenie:** Poprawic linie 75 zgodnie z LIVE-E30-01 i rozwazyc, by keepActionsResource zdejmowal tez klucz '-=actions' (z ostrzezeniem w logu); dopisac przypadek do R5762.

### CD-19 [minor] Pięć ścieżek i18n zapisanych dwa razy: pierwsza wartość jest martwa, a w Season.* to stary tekst

- **Gdzie:** `lang/pl.json:7376+7661, 7378+7662, 7401+7663, 7403+7664, 9661+9698; lang/en.json:7821+7858` (obszar: i18n / lang; pewność: high; stół potrzebny: nie; odczyt: red; źródło: L-pl-2-01)
- **Dowód:** probes/L-pl-2/shadow.mjs rozwija klucze z kropką tak jak Foundry i wypisuje ścieżki, które dostają wartość dwa razy. W pl.json to DRPG.Season.step.cursor/rulers i DRPG.Season.hint.cursor/rulers. Są zapisane raz w zagnieżdżonym obiekcie "step"/"hint", gdzie leży stary tekst: „Kursor GM-ów jest prywatny (zalecane)”, „Inaczej gracze widzą twój kursor na mapie.”. Drugi raz są zapisane jako płaskie "step.cursor" itd. po obiekcie "group", z tekstem zgodnym z EN. Do tego DRPG.Case.store.facilityUses: dosłownie ten sam klucz dwa razy w jednym obiekcie "store", i to w obu plikach (en 7821 i 7858, pl 9661 i 9698). JSON.parse zostawia ostatnią wartość. Narzędzia tego nie łapią: parity podaje stray 0, a text, prose i dashes są zielone.
- **Scenariusz:** node docs/dev/v2/audit-130/probes/L-pl-2/shadow.mjs lang/pl.json lang/en.json
- **Skutek:** Na stole widać dziś właściwe teksty, o ile Foundry rozwija klucze z kropką w kolejności pliku: setProperty dla "step.cursor" nadpisuje wtedy wartość z obiektu. Kopie martwe wyglądają jak żywe. Tłumacz albo autor, który poprawi pierwszą z nich, nie zobaczy zmiany, a narzędzia nic nie powiedzą. Pierwsza EN wartość facilityUses („...in which time of day”) nigdy się nie pokazuje.
- **Zalecenie:** Usunąć martwe wpisy: pl 7376, 7378, 7401, 7403 oraz pierwszą parę facilityUses w obu plikach. Ewentualnie dodać do check.mjs parity wykrywanie ścieżki zapisanej dwa razy (ta sama logika co shadow.mjs).

### CD-20 [minor] Naglowek narrow.css: 'jedyne !important w tym pliku' - jest ich 12

- **Gdzie:** `styles/narrow.css:20-22, 136; realne !important: 143-144, 258-259, 457-460, 467, 519, 521, 526` (obszar: komentarz niezgodny z kodem / CSS; pewność: high; stół potrzebny: nie; odczyt: red; źródło: S-2-01)
- **Dowód:** Naglowek (21-22): 'the only `!important` below is there to answer one of theirs'; 136: 'THE ONE `!important` IN THIS FILE'. grep: 12 deklaracji z !important (tools/css-budget.json narrow.css important: 12, check css zielony z tym budzetem). Dwie z nich (258-259, tlo i cien #drpg-room-tile pod kurtyna) nie maja zadnego komentarza z powodem; pozostale (popupy) maja wlasny komentarz 429-437. Dodatkowo 547 mowi 'Neither rule is !important (this sheet's budget...)' - prawda o dwoch regulach #players, ale budzet arkusza to 12, nie 0.
- **Scenariusz:** grep -n '!important' styles/narrow.css | grep -v '^.*/\*\|^ *[0-9]*: *  ' ; node tools/check.mjs css
- **Skutek:** Nastepna osoba wierzy naglowkowi, ze arkusz ma jeden wyjatek, i dopisuje kolejny bez uzasadnienia; dwa obecne (258-259) juz go nie maja.
- **Zalecenie:** Poprawic naglowek i 136 na 'twelve, each answering a theme's !important: the Despair rail's two, the room tile's two under the curtain, the notice stack's eight (437)'; dopisac powod przy 257-260.

### CD-21 [minor] Pod Stained Glass powiadomienie w rogu nie mowi swojego rodzaju: odmowa wyglada jak zwykla informacja

- **Gdzie:** `styles/stained-glass.css:2264-2273, 3604-3611 (por. 1781-1783, 2487-2490)` (obszar: CSS / czytelnosc powiadomien; pewność: high; stół potrzebny: nie; odczyt: red; źródło: S-3-01)
- **Dowód:** Chromium (probes/S-3/cascade.mjs, siedem arkuszy w kolejnosci module.json, 1366x768): karta drpg-popup-info i drpg-popup-error w #drpg-popups - lewa krawedz obu 3px rgb(196,174,142) (akcent godziny), gorna 0px, tytul Bone w obu; z ramka (data-drpg-note-frame + data-drpg-notice) krawedz karty 0, a ramka rysuje inset 3px rgb(196,174,142) dla obu. Kolor rodzaju (--acc z 1781-1783) czyta tylko .drpg-popup-body b (1796). Arkusz bazowy mowi, ze info i error 'are separated by nothing but this colour' (danganronpa.css:122-126, 6191-6193); komentarz C-I (2488-2489) obiecuje, ze rodzaj mowi 'through the seam above it' - ten szew zdejmuje border: 0 z 2269.
- **Scenariusz:** Motyw Stained Glass; gracz robi akcje, ktorej GM-klient odmawia (kazda odmowa mostu -> showPopup kind 'error'); obok zwykla informacja. Obie karty w rogu maja ten sam pasek w kolorze godziny i ten sam tytul Bone.
- **Skutek:** Gracz nie odroznia na pierwszy rzut oka 'odmowiono' od 'oto aktualizacja'; jedyny sygnal to kolor pogrubionych slow, ktorych karta moze nie miec. Wysrodkowana karta (#drpg-notice-centre) kolor rodzaju zachowuje.
- **Zalecenie:** W 2270 i w ramce czytac kolor rodzaju: border-left: 3px solid var(--acc) (a --acc karty info zostawic na akcencie albo Bone), dla ramki przy jednej karcie przeniesc rodzaj na body (np. data-drpg-notice-kind) albo zostawic karcie jej lewa krawedz. Poprawic komentarz C-I.

### CD-22 [minor] Pod Stained Glass dopasowanie nazwy kafla (--drpg-tile-text) nic nie robi; regula 'THE FITTER MAY SHRINK' jest martwa i jej komentarz klamie

- **Gdzie:** `styles/stained-glass.css:3986-4001 (przegrywa z 4764-4771 i 409-411)` (obszar: CSS / martwa regula, komentarz niezgodny; pewność: high; stół potrzebny: nie; odczyt: red; źródło: S-3-02)
- **Dowód:** Chromium (probes/S-3/cascade.mjs): .drpg-action-name na karcie postaci ma 17.85px (0.85 x podloga 21px) i tyle samo przy --drpg-tile-text 0.6 i 1; .drpg-action-cost tez 17.85px. Regula 3993-4001 (0,3,1, bez !important) przegrywa z 4764-4771 (0,4,1, !important) i 409-411 (!important); kafle .drpg-action-button/.drpg-call-button rysuje tylko sheet-actions.mjs, wiec poza karta regula nie ma czego trafic. Komentarz 3986-3992 mowi, ze nazwa nigdy nie zejdzie pod podloge i ze pokretlo fitTileText (sheet-fit.mjs:305-339) dziala - oba nieprawdziwe pod tym motywem (4768-4770 celowo schodzi stopien nizej). check css liczy overridden declarations 0, bo porownuje ten sam selektor.
- **Scenariusz:** Stained Glass, waska karta postaci z dluga nazwa Calla: fitTileText ustawia --drpg-tile-text na siatce, rozmiar nazwy sie nie zmienia.
- **Skutek:** Martwy kod i komentarz, ktory opisuje zachowanie, ktorego nie ma; fitTileText liczy probke przy kazdym resize na darmo pod glass. Dlugie nazwy i tak sie zawijaja (overflow-wrap: anywhere), wiec bez widocznego bledu.
- **Zalecenie:** Usunac 3986-4001 albo wlaczyc pokretlo do 4770 (calc(var(--drpg-sg-floor) * 0.85 * var(--drpg-tile-text, 1))) i poprawic komentarz; ewentualnie pominac fitTileText pod glass.

### CD-23 [minor] R81 i R86: asercja kolejnosci przez indexOf napisu, ktorego w kodzie juz nie ma - porownanie z -1 zawsze prawdziwe

- **Gdzie:** `scripts/tests-tier0.mjs:4854, scripts/tests-tier0.mjs:5043` (obszar: testy tier 0 (kontrakt: mierzy cos); pewność: high; stół potrzebny: nie; odczyt: red; źródło: T0-1-01)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/T0-1/order-probe.mjs na tych samych cieciach: R81 spend.indexOf("adjustDespair(userId, -call.cost)") = -1 (kod despair.mjs:997 ma `adjustDespair(userId, -call.cost, { price: true })`), wiec `-1 < spend.indexOf("if (!post)")` (864) zawsze prawdziwe. R86 perform.indexOf("inFight && actionKey") = -1 (skrot walki to dzis `allowedNow(...).road === "crisis"`, action-rolls.mjs:140), wiec `gate (1072) > -1` zawsze prawdziwe. Druga proba literals.mjs: wszystkie literaly indexOf/includes w liniach 1-9137 sprawdzone wobec scripts/, styles/, lang/ - tylko te dwa sa realnymi brakami (pozostale to celowo nieobecne napisy lub dokumenty).
- **Scenariusz:** Przenies w spendDespairCall `adjustDespair(...)` za `if (!post) return true;` albo przenies bramke Monocuba nad `allowedNow(...).road === "crisis"` - R81/R86 dalej zielone.
- **Skutek:** Dwie z asercji kolejnosci nic nie mierza; dzis kolejnosc w kodzie jest poprawna (odczyt), ale regresja przeszlaby zielono. Komentarz R81 (4845-4848) mowi ponadto, ze 'co pada na defekcie to flaga: parametr, bramka wokol karty, false przy wywolaniu' - tych asercji juz w tescie nie ma (E40 je przycial), wiec R81 to dzis wylacznie asercje, ktore wg wlasnego komentarza 'przeszly na defekcie'.
- **Zalecenie:** R81: szukac `adjustDespair(userId, -call.cost` (bez nawiasu) i dodac must(index >= 0) przed porownaniem; zaktualizowac komentarz 4845-4848. R86: czytac `road === "crisis"` (albo `allowedNow(actor, actionKey`) i wymagac >0. Ogolnie: kazde porownanie indexOf w tier 0 poprzedzic asercja, ze obie strony >= 0.

### CD-24 [minor] R1196 i R1259: 'zapis wewnątrz kroku kolejki' czytany przez bodyOf bez `until`, więc zapis PO zamknięciu kroku w tej samej funkcji liczy się jako zapis w kroku

- **Gdzie:** `scripts/tests-tier0.mjs:20896 (R1196), scripts/tests-tier0.mjs:21665 (R1259)` (obszar: testy / kolejka zapisów na primary GM (dwóch GM-ów); pewność: high; stół potrzebny: nie; odczyt: red; źródło: T0-3-01)
- **Dowód:** R1196: `const inStep = bodyOf(fn, "serialWrite(READY_KEY, async () => {")` nie ma `until` ani `length`. bodyOf (tests-kit.mjs:1284-1291) czyta wtedy do końca podanego tekstu, czyli do końca funkcji. Liczba zapisów readyRound 'w kroku' to więc liczba zapisów od otwarcia kroku do końca funkcji, a nie do zamknięcia callbacku. R1259 ma ten sam kształt: `count(bodyOf(fn(name), STEP), END) === count(fn(name), END)` ze STEP = "chapterEnds.then(async () => {". Próba docs/dev/v2/audit-130/probes/T0-3/instep.mjs używa kopii bodyOf. Funkcja z zapisem readyRound wewnątrz kroku daje [1,1]. Ta sama funkcja z krokiem pustym i zapisem PO `});` (poza kolejką) też daje [1,1], czyli dokładnie to, czego R1196 oczekuje. Dla R1259 zapis chapterEnd po `chapterEnds.then(async () => {...});` jest czytany jako 'step'. Uruchomienie: `node docs/dev/v2/audit-130/probes/T0-3/instep.mjs`.
- **Scenariusz:** 1) W boundary.mjs `endRoundOnPrimary` przenieść `game.settings.set(MODULE_ID, SETTINGS.readyRound, ...)` z callbacku `serialWrite(READY_KEY, async () => {...})` na linię za nim, w tej samej funkcji. 2) R1196 dalej czyta steps [1,1] i przechodzi. 3) To samo z zapisem chapterEnd w chapter.mjs: wystarczy go wyjąć z `chapterEnds.then(async () => {...})`, zostawiając w tej samej funkcji.
- **Skutek:** Oba testy mają pilnować, żeby zapis ustawienia świata był w kroku kolejki, bo inaczej dwie odpowiedzi w jednym round tripie zgubią jedna drugą (komentarz R1196, 20879-20884). Są ślepe na najbardziej prawdopodobną regresję, czyli zapis wyjęty z callbacku w tej samej funkcji. Wykrywają tylko zapis w innej funkcji albo w innym pliku. Komentarz R1259 twierdzi 'Red on a scratch copy with a write of either moved outside its road'. To prawda tylko dla przeniesienia do innej funkcji.
- **Zalecenie:** Ograniczyć krok do jego argumentów, tak jak robią R991, R1021 i R1201: callArgs(blank, idx).close na `serialWrite(`/`.then(`. Albo bodyOf z `until` na zamknięciu callbacku. Do planted twin R1259 dopisać przypadek 'zapis po kroku w tej samej funkcji'.

### CD-25 [minor] R148: połowa o Tamper (mine:false nie oddaje pokoju) w świecie harnessu nic nie mierzy - przechodzi z usuniętą strażą bezpieczeństwa

- **Gdzie:** `scripts/tests-tier1.mjs:5439-5445 (R148); scripts/cleanup.mjs:320` (obszar: testy / bezpieczeństwo (D2, audit S05-04); pewność: high; stół potrzebny: nie; odczyt: red; źródło: T1-1-01)
- **Dowód:** Test porównuje JSON cleanableTracesForPlayer(student, {mine:false}) z {mine:true} dla ucznia, który nie sprząta. needs() pyta tylko o world.atLeast("studentTokensOnScreen"), nie o ślad w pokoju tego ucznia, którego on nie zna. W świecie harnessu oba wywołania dają [] (jedyny zasiany ślad ma room:null w ledgerze, seed.mjs:163,190), więc porównanie jest [] === []. Czerwony odczyt na kopii modułu (docs/dev/v2/audit-130/probes/T1-1/repo), cleanup.mjs:320 zmienione z `const unfiltered = !mine && isCleaner(actor);` na `const unfiltered = !mine;`, czyli dokładnie dziura S05-04: `run-tests.mjs --tier 1 --only R148` -> ok, 2 passed 0 failed. Kontrola pozytywna na tej samej kopii (removalRefusal zawsze null) -> FAIL R148, więc harness bootował kopię.
- **Scenariusz:** 1) Skopiuj moduł, w cleanup.mjs ustaw `const unfiltered = !mine;`. 2) `cd audit/harness && flock /tmp/drpg-harness.lock env DRPG_REPO=<kopia> node run-tests.mjs --tier 1 --only R148`. 3) Test przechodzi.
- **Skutek:** Nazwa testu obiecuje "Tamper lists only what you know", a ta połowa niczego nie pilnuje. Tę samą obietnicę naprawdę mierzy 30-security.mjs:604-622 (podłożony ukryty ślad w Cafeteria, w CI), więc regresja nie przejdzie niezauważona przez cały gate. Tier-1 R148 jednak liczy się jako zielony pomiar tej straży, także przy stole (runTests), gdzie scenariusza 30 nie ma.
- **Zalecenie:** Przed porównaniem trzeba stwierdzić, że lista mine:false jest niepusta albo że w pokoju ucznia leży ślad, którego on nie zna. Można to zrobić probe'em world.* w kicie albo czystą fiksturą: cleanableTracesForPlayer z podstawionym cleanableRemnants/copiedRemnants. Druga droga to jawnie oddać tę połowę 30-security i zmienić nazwę R148.
- **Weryfikacja niezależna:** Potwierdzone z czytania: R148 (tests-tier1.mjs:5439-5445) porownuje mine:false z mine:true bez needs() o nieznany slad w pokoju ucznia, a cleanup.mjs:320 rozni obie galezie tylko przy takim sladzie; czerwony odczyt czytelnika na kopii (z kontrola pozytywna) jest spojny z kodem. Waga obnizona: te sama straz realnie mierzy 30-security.mjs:604-622 (podlozony ukryty slad, kontrola zabojcy, warstwa ci), wiec regresja S05-04 nie przejdzie przez gate - zostaje falszywie zielona polowa testu tier 1, nie dziura w ochronie.

### CD-26 [minor] R3958: negatywne asercje czytaja nie te pliki - indeksy przesuniete po podziale E54, wiec powrot tamperAttemptStore/gmTamperAttempts przeszedlby niezauwazony

- **Gdzie:** `scripts/tests-tier1.mjs:64599, 64609` (obszar: tests / measures wrong file; pewność: high; stół potrzebny: nie; odczyt: red; źródło: T1-9-01)
- **Dowód:** Lista `code` to [cleanup.mjs, cleanup-reshape.mjs, gm-stores.mjs, settings.mjs, window-scale.mjs], a asercje to /tamperOverLimit/.test(code[0]), /tamperAttemptStore/.test(code[1]) (czyli cleanup-reshape.mjs, nie gm-stores.mjs), /gmTamperAttempts/.test(code[2]) (gm-stores.mjs, nie settings.mjs). settings.mjs i window-scale.mjs sa czytane i nigdy nie sprawdzane; komunikat must() nadal wymienia trzy pliki. Wyglada na przesuniecie po wstawieniu cleanup-reshape.mjs i window-scale.mjs (splity E54) bez poprawienia indeksow. Czerwony odczyt: docs/dev/v2/audit-130/probes/T1-9/r3958.mjs - z `export const tamperAttemptStore` dopisanym do gm-stores.mjs i `register(MODULE_ID, "gmTamperAttempts", ...)` dopisanym do settings.mjs odczyt testu nadal [false,false,false], czyli test zielony.
- **Scenariusz:** node docs/dev/v2/audit-130/probes/T1-9/r3958.mjs (z katalogu repo): 'as is' i 'planted' daja ten sam [false,false,false].
- **Skutek:** Test, ktory ma pilnowac decyzji wlasciciela (Tamper bez limitu na pore dnia), nie zlapie powrotu store'u ani ustawienia limitu w ich wlasnych plikach. Dzisiaj nazw nie ma nigdzie w scripts/ (grep), wiec nic nie jest zepsute - zepsuta jest tylko ochrona.
- **Zalecenie:** Czytac po nazwie pliku zamiast po indeksie (np. src.get("gm-stores.mjs") dla tamperAttemptStore, src.get("settings.mjs") dla gmTamperAttempts) albo sprawdzac kazda nazwe na wszystkich pieciu plikach; poprawic komunikat must().

### CD-27 [minor] R5400: asercja 'the look is a copy' jest prawdziwa z konstrukcji - atrapa tokena sama klonuje w toObject()

- **Gdzie:** `scripts/tests-tier1.mjs:65248-65254` (obszar: tests / tautology; pewność: high; stół potrzebny: nie; odczyt: red; źródło: T1-9-03)
- **Dowód:** tokenDoc.toObject = () => foundry.utils.deepClone(source), wiec look nigdy nie dzieli obiektow z `source`, cokolwiek robi tokenLookOf; ok(source.texture.scaleX === 1.4 ...) przechodzi takze dla mutanta bez deepClone (spectator-dead.mjs:106). Przypadek, w ktorym kopia ma znaczenie (token bez toObject, `plain`), nie jest sprawdzany na kopie. Czerwony odczyt: docs/dev/v2/audit-130/probes/T1-9/r5400.mjs - mutant bez deepClone: 'R5400's copy check: true', a token bez toObject zmieniony (false).
- **Scenariusz:** node docs/dev/v2/audit-130/probes/T1-9/r5400.mjs
- **Skutek:** Usuniecie deepClone z tokenLookOf nie zaczerwieni R5400; zmiana look (np. skali tekstury Monocuba) moglaby wtedy pisac w obiekt zrodlowy przekazany bez toObject.
- **Zalecenie:** Sprawdzac kopie na tokenie bez toObject (plain) albo dac atrapie toObject zwracajace `source` bez klonowania.

### CD-28 [minor] E16-T31 (Search obok otwartej kryjowki) mierzy wylacznie brak skutku i przechodzi, gdy Search w ogole sie nie wykonal

- **Gdzie:** `scripts/tests-tier2.mjs:90372-90394 (petla, performAction w 90385), 90411-90413 (equal)` (obszar: testy tier 2 / kryjowki, Search; pewność: high; stół potrzebny: nie; odczyt: red; źródło: T2-10-01)
- **Dowód:** Od 1.2.112 oczekiwanie to [[knife, false, []], [apple, false, []]] - rzecz nie wyjeta i zadnego sladu. To dokladnie ten sam wynik, jaki daje Search, ktory nic nie zrobil: po performAction(actor, 'search', { free: true }) test nie sprawdza zadnego pozytywnego skutku (zuzyty search token, karta, find na arkuszu, odpowiedz performAction). Jedyne must() stoja PRZED akcja (rzecz sama w kryjowce, SearchTokens.left > 0). Czerwony odczyt: kopia modulu (docs/dev/v2/audit-130/probes/T2-10/repo) z mutantem w action-rolls.mjs performAction: `if (options.free && (actionKey === "search" || actionKey === "dynamic")) return null;` - `DRPG_REPO=... node run-tests.mjs --tier 2 --only E16-T31` -> 'ok E16-T31', 8 passed, 0 failed (probes/T2-10/mutant.out.txt); oryginal tez zielony (original.out.txt).
- **Scenariusz:** 1) W kopii modulu dodac na poczatku performAction wczesny return null dla free search. 2) flock /tmp/drpg-harness.lock node run-tests.mjs --tier 2 --only E16-T31 z DRPG_REPO na kopie. 3) Test przechodzi.
- **Skutek:** Regresja, przez ktora GM-owy Search na tym road'zie jest odrzucany przed rzutem (nowa straz, wyjatek polkniety w performAction), zostawia ten test zielonym i juz nie sprawdza reguly 'Search nie siega do kryjowki'. Inne testy Searcha prawdopodobnie zlapalyby sam brak Searcha, ale ta konkretna regula przestaje byc mierzona.
- **Zalecenie:** Dodac pozytywna kotwice po performAction, np. must(SearchTokens.left(room) === przed - 1) albo must(odpowiedz performAction / karta Searcha), i dopiero potem czytac stan kryjowki.

### CD-29 [minor] E16-T25: czesc 'own' ([0, 0] kart od wlasnej akcji Dynamic GM-a) nie ma kotwicy, ze akcja doszla do okna opisu

- **Gdzie:** `scripts/tests-tier2.mjs:89403-89406 (performAction i read.own), 89427 (equal)` (obszar: testy tier 2 / Dynamic, karty GM-a; pewność: high; stół potrzebny: nie; odczyt: red; źródło: T2-10-02)
- **Dowód:** Test liczy karty z przyciskami i karty 'Awaiting a ruling.' po performAction(actor, 'dynamic', { free: true }) z rollTrait = async () => null i oczekuje [0, 0]. Nie sprawdza, ze okno opisu zostalo zadane (answerWindows zwraca handle.asked, nieczytany) ani ze performAction cos zwrocil. Ten sam mutant co w T2-10-01 (performAction dla free dynamic -> return null): 'ok E16-T25' (probes/T2-10/mutant.out.txt). Pozostale dwie czesci testu (promptForRequest, osad pakietu gracza) nadal mierza.
- **Scenariusz:** Jak w T2-10-01, --only E16-T25.
- **Skutek:** Obietnica 'wlasna akcja GM-a nie zostawia karty Awaiting a ruling.' jest sprawdzana tylko wtedy, gdy road akcji dziala; odrzucenie przed oknem daje ten sam zielony wynik.
- **Zalecenie:** must(windows.asked.some(a => /* okno opisu */)) albo sprawdzenie odpowiedzi performAction przed odczytem read.own.

### CD-30 [minor] Test 'Students shows each acting student's actions and Free Move' nie mierzy zasianych wartosci: obie strony licza te same funkcje actions.mjs na tych samych aktorach

- **Gdzie:** `scripts/tests-tier2.mjs:105903-105952 (oczekiwanie 105947-105950)` (obszar: tests/measured-nothing; pewność: high; stół potrzebny: nie; odczyt: red; źródło: T2-12-01)
- **Dowód:** Okno (gm-students.mjs:155-159) rysuje komorki z actionsLeft/actionsMax/hasFreeMove, a oczekiwane `rows` i `kinds` test liczy tymi samymi funkcjami (105947). Zasiew k % 3 akcji i co drugi freeMoveUsed nie jest nigdzie porownany z 0/1/2 ani yes/no. Proba m2: w kopii modulu setActions zwraca true bez zapisu dla 16 aktorow 'SUITE E49 A2' - test zostaje zielony (run-tests --tier 2 --only 'Students shows each acting': ok). Komentarz twierdzi, ze `kinds` lapie 'kolumne, ktora narysowala jedna wartosc dla szesnastu', ale kinds oczekiwane jest liczone z tych samych funkcji, wiec przechodzi takze, gdy funkcje/zasiew daja jedna wartosc.
- **Scenariusz:** cp modulu do probes, w actions.mjs setActions: early return dla aktorow 'SUITE E49 A2'; DRPG_REPO=<kopia> flock /tmp/drpg-harness.lock node run-tests.mjs --tier 2 --only 'Students shows each acting' -> ok
- **Skutek:** Test sprawdza tylko formatowanie i przypisanie komorki do wiersza; regresja zapisu budzetu akcji lub flagi Free Move (albo overflowBlocksFreeMove dla wszystkich) przejdzie niezauwazona, mimo ze tytul obiecuje 'seeded with 0, 1 and 2 actions'.
- **Zalecenie:** Oczekiwac wartosci z zasiewu: rows = made.map((a,k) => [`${k % 3} / ${max}`, k % 2 ? 'no' : 'yes']) (z max odczytanym przed zasiewem), albo dodac must, ze actionsLeft po zasiewie daje [0,1,2,...] i ze kinds >= 3.

### CD-31 [minor] tipPlacement 'helper' przyjmuje klucz w dowolnym pozycyjnym argumencie (poza pierwszym), nie w argumencie nazwanym w HELPERS

- **Gdzie:** `scripts/tests-tips.mjs:81-87, 99` (obszar: tests-tips / R4751-R4754, R4761; pewność: high; stół potrzebny: nie; odczyt: red; źródło: TX-1-04)
- **Dowód:** helperArg ignoruje `arg` dla argumentow pozycyjnych (`,\s*$` wystarcza). Proba docs/dev/v2/audit-130/probes/TX-1/tips.mjs: tipPlacement('stepper("minus", go, off, false, tipText("K.a"), "")', 'K.a', 'despair.mjs') -> 'helper', choc klucz stoi na pozycji `label` (despair.mjs:1406 stepper(icon, handler, disabled, ghost, label, tip)); selfCheck nadal [].
- **Scenariusz:** Przeniesc tipText(klucz) w wywolaniu stepper z 6. na 5. argument: testy rodzin tooltipow dalej zielone.
- **Skutek:** Testy tooltipow moga przejsc, gdy klucz trafia do etykiety zamiast tooltipu (dla stepper w despair.mjs; chip uzywa obiektu i jest poprawny).
- **Zalecenie:** Dla pozycyjnych liczyc indeks argumentu i porownac z pozycja `arg` w parametrach deklaracji (helperWrites juz ja czyta); dodac zasadzona pare z kluczem w zlej pozycji do TIP_PLANTS.

### CD-32 [minor] Detektor 'prawdy z konstrukcji' (R157, check contract) przepuszcza kilka oczywistych form asercji, ktore nic nie mierza

- **Gdzie:** `scripts/tests-lint.mjs:372-384 (trueByConstruction), 390-413 (vacuousAsserts), 416-430 (needsArgs)` (obszar: kontrakt testow / lint; pewność: high; stół potrzebny: nie; odczyt: red; źródło: TX-2-01)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/TX-2/lintgaps.mjs: NIE flagowane sa ok(found ?? 1), ok(found || "always"), ok(found || []), ok(!!1 || x), ok(x === x), ok(found >= 0), ok(list.length >= 0) oraz needs(env.layout() || other) (needsArgs sprawdza tylko poczatek pierwszego argumentu regexem ^(env|world)\.x\(); flagowane jest equal(a.length, a.length). trueByConstruction zna tylko `|| true|1|!0` i `?? true` na najwyzszym poziomie. Census docs/dev/v2/audit-130/probes/TX-2/census.mjs po czterech plikach TEST_FILE i tests-kit.mjs: zero prawdziwych wystapien (trafienia to celowe fixtures R154 w tests-kit.mjs:514,535 i falszywy alarm w tests-tier0.mjs:3339).
- **Scenariusz:** Dopisac do dowolnego testu tier 0 `ok(list.length >= 0, "x")` albo `ok(found || "x", "x")`, uruchomic node tools/check.mjs contract - zielony.
- **Skutek:** Dzis brak: suite nie zawiera takich asercji. Ale kontrakt mowi 'Nothing is true by construction' i jest jedyna maszynowa straza tej reguly; przyszly test tej postaci przejdzie i bedzie liczony jako passed.
- **Zalecenie:** Rozszerzyc trueByConstruction o `|| <dowolny literal>` (string, [], {}, liczba), `?? <literal truthy>`, porownanie wyrazenia z samym soba (===, ==, >=, <=) i `.length >= 0`; w needsArgs wymagac, by caly pierwszy argument byl jednym wywolaniem sondy (bez operatorow na najwyzszym poziomie). Dopisac te linie do FIXTURES.vacuousAsserts / needsArgs.

### CD-33 [minor] Crimson (#b3324a) jako kolor tekstu na Ink: 2.84:1, poza tools/contrast-pairs.json

- **Gdzie:** `styles/danganronpa.css:1987-1990 (.drpg-budget-empty), 4442-4451 (.drpg-overruled-stamp), 2519-2522 (.drpg-new-rule h3)` (obszar: css/kontrast; pewność: medium; stół potrzebny: nie; odczyt: red; źródło: S-dr-1-06)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/S-dr-1/contrast.mjs (WCAG 2): crimson na #1d1a21 = 2.84, na #171319 = 3.04; crimson-light 8+. Sam plik w tabeli 7845 zapisuje 'Crimson on Ink 2.94 fails'. --drpg-crimson ma jedna definicje (127), zaden motyw jej nie podnosi; contrast-pairs.json nie ma pary crimson-jako-tekst (jest tylko jako tlo: lg-critical). Linia budzetu 'nic do wydania' wygrywa z kit-ink (0,3,0 > 0,2,1, co komentarz 1585-1587 potwierdza).
- **Scenariusz:** Arkusz postaci pod Monokuma Legacy, wydac wszystkie akcje: linia budzetu w crimson na ciemnym panelu.
- **Skutek:** Najwazniejsza linia stanu na arkuszu ('nie masz akcji') i stempel OVERRULED ponizej AA (nawet dla duzego tekstu 3:1).
- **Zalecenie:** Uzyc --drpg-crimson-light (lub --drpg-eye-light) dla tekstu i dopisac pary do contrast-pairs.json.

### CD-34 [minor] Asystent GM-a z konsoli przeprowadza na glownym chapter.end, body.discover i voice.reset; rola sprawdzana tylko po stronie pytajacego

- **Gdzie:** `scripts/bridge-table.mjs:1206-1221; scripts/bridge-runs-records.mjs:808-852; por. 866 (season.reset) i scripts/verdict-claim.mjs:28` (obszar: model zaufania / GM niebedacy glownym; pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-1-02)
- **Dowód:** Wiersze maja tylko gmOnly (Asystent przechodzi: 'an Assistant GM is a GM', bridge-guards.mjs:1460-1463). Pytajacy filtruje role (chapter.mjs:1022, body.mjs:176, voice.mjs:2791 game.user.role === GAMEMASTER), ale run na glownym nie: handleChapterEnd/handleBodyDiscover/handleVoiceReset nie czytaja sender.role, a chapterEndHere/discoveryHere pytaja tylko isPrimaryGm() przegladarki glownego. Dla porownania handleSeasonReset (866) i claimVerdict (verdict-claim.mjs:28) odmawiaja Asystentowi na glownym. Komentarz przy wierszu: 'an Assistant GM is told' - to dzieje sie tylko w UI pytajacego. Z czytania kodu; brak proby.
- **Scenariusz:** Konsola Asystenta GM-a (nie glownego): game.socket.emit('module.<id>', {action:'chapter.end', requestId:'x', reveal:true, ...}, {recipients:[<primary>]}) -> glowny przechodzi gmOnly i wykonuje applyChapterEnd.
- **Skutek:** Male: Asystent w Foundry i tak moze pisac ustawienia swiata, wiec to nie eskalacja uprawnien; to niespojnosc reguly 'tylko pelny GM' (OWNER-128-SECOND-GM) miedzy piecioma przekazaniami - dwa ja egzekwuja na glownym, trzy nie.
- **Zalecenie:** Ujednolicic: albo strazniczy guard 'fullGmOnly' w tych wierszach (powod mapowany na gmOnly), albo zapisac w komentarzu wiersza, ze rola jest tylko kwestia UI i dlaczego season.reset/verdict.finish sa inne.
- **Weryfikacja niezależna:** Potwierdzone: handleBodyDiscover/handleChapterEnd/handleVoiceReset (bridge-runs-records.mjs:808-852) nie czytaja sender.role, gmOnly przepuszcza Asystenta (bridge-guards.mjs:1461-1463), a handleSeasonReset (875) i claimVerdict (verdict-claim.mjs:28) odmawiaja mu na glownym. Minor dobry: Asystent jest w D2 zaufany jako GM, wiec to niespojnosc reguly, nie eskalacja. Zostawiam ten wpis (wyzsza pewnosc, cytuje komentarz wiersza 'an Assistant GM is told').

### CD-35 [minor] Fasada gm-bridge.mjs dostala nowa logike i 9 nowych eksportow; wiersz w .claude/rules/code.md nieaktualny

- **Gdzie:** `scripts/gm-bridge.mjs:94-263; .claude/rules/code.md wiersz scripts/gm-bridge.mjs` (obszar: jakosc / zasada fasady; pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-2-02)
- **Dowód:** grep: 18 linii export w gm-bridge.mjs, 8 wywolan game.socket.on; code.md mowi 'five game.socket.on' i '3 names of its own' oraz 'New bridge code goes into the file of its role below, never here'. Obserwator glownego (primaryChange, notePrimary, primaryNoticeOf, tellPrimaryChange), gmSocketBack, forgetClaimsOnPrimaryMove, tellGmsPlayerReady, onPlayerReady sa nowe w fasadzie. Linia T2 sama to zapisala w LINE-T2-REPORT.md sekcja 9 pkt 1 jako poza zakresem.
- **Scenariusz:** grep -c 'game.socket.on' scripts/gm-bridge.mjs -> 8; grep -c '^export' -> 18.
- **Skutek:** Regula pliku i rzeczywistosc sie rozjechaly; nastepny autor nie wie, czy obserwator ma zostac w fasadzie. Brak wplywu na gre.
- **Zalecenie:** Decyzja wlasciciela: albo przeniesc obserwator glownego do pliku roli (np. primary-watch.mjs) i zostawic w fasadzie rejestracje, albo zaktualizowac wiersz code.md (liczby i wyjatek dla obserwatora).

### CD-36 [minor] Komentarz reguly 'action' w allowed-now.mjs mowi, ze Analyze to jedyny klucz otwarty w trialu, a od 1.2.128 jest tez Palm

- **Gdzie:** `scripts/allowed-now.mjs:58-60` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-3-03)
- **Dowód:** Linie 58-60: 'Analyze is the one key the Class Trial leaves open (T-1)'. Linia 42: TRIAL_OPEN_ACTIONS = ['analyze', 'palm'] (E129 S0-PALM, opisane w 37-40). Regula na linii 71 czyta TRIAL_OPEN_ACTIONS, wiec kod jest dobry, a komentarz stary.
- **Scenariusz:** Przeczytac linie 37-42 i 58-60.
- **Skutek:** Czytelnik komentarza (w tym repo zrodlo prawdy) uzna, ze Palm jest w trialu zamkniety.
- **Zalecenie:** Zmienic na 'Analyze and Palm are the keys the Class Trial leaves open (TRIAL_OPEN_ACTIONS: T-1, E129 S0-PALM)'.

### CD-37 [minor] Martwa sciezka szkicu i komentarz, ktory klamie: lista kontrolna nie ma pol kampanii, a komentarz mowi, ze sa czytane i malowane z powrotem

- **Gdzie:** `scripts/season-setup.mjs:1005-1047 (readDraft, paintDraft), 1322-1347 (komentarz w wireSetupSteps), 1368 i 1438 (openSeasonSetup({ draft, opened }), paintDraft w render)` (obszar: jakosc, komentarz niezgodny z kodem, martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-1-04)
- **Dowód:** Od E49 A1e wiersze listy kontrolnej sa w osobnym oknie (openSeasonChecklist), ktore nie ma pol campaignName/chapter/safeword. readDraft w wireSetupSteps czyta wiec same null, openSeasonChecklist nie wola paintDraft (uzywa tylko draft.place), a openSeasonSetup nigdy nie dostaje draft ani opened (grep: api.mjs:820, gm-panel.mjs:308 i testy wolaja bez argumentow). Komentarz 'the campaign name, the chapter and the safeword the GM had typed but not applied went with the reopen. They are read here, BEFORE the close, and painted back' i JSDoc readDraft opisuja stan sprzed E49.
- **Scenariusz:** Grep 'openSeasonSetup(' i 'paintDraft' w scripts/ i audit/.
- **Skutek:** Brak bledu przy stole; czytelnik ufa komentarzowi, ze szkic chroni wpisane pola, czego nie robi.
- **Zalecenie:** Zostawic w readDraft tylko place (albo zostawic pola dla R1524, ale poprawic komentarz), usunac draft/opened i paintDraft z openSeasonSetup, poprawic komentarz w wireSetupSteps.

### CD-38 [minor] Reset sezonu drugiego pelnego GM-a: sukces oglaszany tylko na ekranie glownego, naciskajacy nie dostaje nic

- **Gdzie:** `scripts/season-wipe.mjs:363, 377-385, 978-987; scripts/season-setup.mjs:1473` (obszar: poprawnosc przy stole / UX dwoch GM-ow (2.0 T3 TRIAL-04); pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-01)
- **Dowód:** Z czytania kodu: resetSeason na drugim GM-ie zwraca resetOnPrimary(asked), ktore oddaje res.value i nic nie mowi; wipeSeason (na glownym) wola ui.notifications.info('DRPG.Season.resetDone'/'resetDoneKept') i ui.notifications.warn(stayedLine) bezposrednio, nie przez `say` - wiec toasty pokazuja sie na ekranie glownego GM-a, ktory niczego nie nacisnal. Karta whisperToGms idzie tylko przy niepowodzeniu/pozostawionych. season-setup.mjs:1473 zwraca wynik resetSeason bez komunikatu. bridgeRequest nie mowi o sukcesie (bridge-guards.mjs:2306-2308 opisuje relay tylko dla odmow). Scenariusz 58 TRIAL-04 sprawdza brak ostrzezen na gm2 i liste cleared, nie sprawdza, ze gm2 zostal poinformowany o sukcesie.
- **Scenariusz:** 1) Dwoch pelnych GM-ow, gm2 nie jest glownym. 2) gm2: Season setup -> Reset the season, wpisuje slowo, Reset. 3) Na gm2 okno sie zamyka i nic nie pojawia; na ekranie gm (glownego) wyskakuje 'The season has been reset'.
- **Skutek:** GM, ktory wykonal nieodwracalna operacje, nie widzi potwierdzenia (moze nacisnac drugi raz albo pomyslec, ze nie zadzialalo); glowny GM dostaje niezrozumialy toast. Dane nie sa zagrozone.
- **Zalecenie:** Na drugim GM-ie po resetOnPrimary pokazac toast z res.value (cleared/kept/failed/stayed) tymi samymi kluczami; na glownym, gdy reset przyszedl z mostu, pominac toast sukcesu (np. przekazac `say`/`notify` do wipeSeason) albo wyslac karte do wszystkich GM-ow takze przy sukcesie.

### CD-39 [minor] Komentarze i tabela code.md licza nazwy i kafelki sprzed 1.2.130

- **Gdzie:** `scripts/gm-panel.mjs:10-14, 171-172, 707, 736, 936; .claude/rules/code.md wiersze gm-panel.mjs, gm-students.mjs, gm-campaign.mjs` (obszar: jakosc: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-02)
- **Dowód:** Policzone grepem '^export (async )?(function|const)': gm-panel.mjs ma 19 wlasnych eksportow (code.md: 14; przy 9a92dae9 bylo 16), gm-students.mjs 10 (code.md i naglowek gm-panel: 3), gm-campaign.mjs 15 (code.md: 13, naglowek gm-panel: 11). PANEL_SECTIONS ma teraz 5+3+4+5 = 17 kafelkow (doszly announce i motives w 'now', voiceRooms i repairs w 'fixes'), a komentarze mowia 'thirteen tiles (3 + 3 + 4 + 3, counted 21.11.2026)' (171), 'thirteen tiles redrawn' (707, 736) i 'which of the thirteen' (936).
- **Scenariusz:** grep -cE '^export (async )?(function|const)' scripts/gm-panel.mjs scripts/gm-students.mjs scripts/gm-campaign.mjs; policzyc items w PANEL_SECTIONS.
- **Skutek:** W tym repo komentarze sa zrodlem prawdy o pomiarach; liczby, ktore przestaly byc prawda, wprowadzaja w blad kolejna osobe (np. przy ocenie kosztu przerysowania kafelkow).
- **Zalecenie:** Zaktualizowac liczby z data odczytu (17 kafelkow; 19/10/15 eksportow) w naglowku gm-panel.mjs, w trzech komentarzach o kafelkach i w wierszach code.md.

### CD-40 [minor] Odczyt stanu wiersza (monocub/dead/unfound/alive) skopiowany trzy razy w gm-students.mjs

- **Gdzie:** `scripts/gm-students.mjs:711, 830-838, 900` (obszar: jakosc: duplikacja logiki; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-04)
- **Dowód:** Ta sama formula `isMonocub(a) ? 'monocub' : isDeceased(a) ? 'dead' : isDeadForGm(a) ? 'unfound' : 'alive'` w openWhoIsAliveDialog, nowym aliveStateReader (T2b EXP-GM-13) i applyAliveStates, kazda z wlasnym import(). Pytanie o wskrzeszenie (revivesAsked) zalezy od tego, by aliveStateReader liczyl dokladnie tak jak applyAliveStates.
- **Scenariusz:** Przeczytac wskazane linie.
- **Skutek:** Zmiana definicji stanu (np. nowy stan Spectator zmarlego) w jednym miejscu rozjedzie pytanie o wskrzeszenie i zapis Apply.
- **Zalecenie:** Jedna funkcja `aliveStateOf(actor)` (lub eksport aliveStateReader) uzywana we wszystkich trzech miejscach.

### CD-41 [minor] Naglowek murder-rules.mjs nie zgadza sie z kodem (lista importow, eksportow i stanu)

- **Gdzie:** `scripts/murder-rules.mjs:39-64` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-1-03)
- **Dowód:** Policzone: plik eksportuje 47 nazw (node, regex po 'export function|const|let'), murder.mjs reeksportuje 32. Naglowek: 'murder-ui.mjs, which reads five of its names (openMurder, rollOpening, passTurn, endMurder, openingInvited)' - murder-ui.mjs:41 importuje siedem (takze askWhileIncident, throwForPlayer); 'One name is exported that was not (openingInvited)' - jest wiele wiecej (np. postOpeningCard, openingThrownHere, throwForPlayer, incidentQuestionOpen, askIncidentQuestion); 'Below it are ... utils.mjs' pomija statyczne importy rooms.mjs, mask-gm.mjs, ui-kit.mjs, notice-centre.mjs (linie 73, 75, 91, 97); 'Its state:' pomija openingKeysInFlight (5002) i openingCardPosting (4887).
- **Scenariusz:** Porownac linie 39-64 z blokiem importow 67-97, z murder-ui.mjs:41 i z lista eksportow.
- **Skutek:** CLAUDE.md: komentarz, ktory przestal pasowac, jest gorszy niz brak; kto rozdziela plik (moved-only), oprze sie na nieaktualnej mapie.
- **Zalecenie:** Przepisac akapit WHERE IT SITS/WHAT IT HOLDS z aktualnymi liczbami (z data odczytu) albo odeslac do R161/R-REGISTRY zamiast wyliczac.

### CD-42 [minor] Ogloszenie ciala z okna 'Uczniowie znalezli cialo' na drugim pelnym GM-ie gubi `by: "witnesses"` - stempel odkrycia zapisuje 'gm'

- **Gdzie:** `scripts/body.mjs:179-182, 1106; scripts/bridge-runs-records.mjs:815-816; scripts/bridge-table.mjs:1208-1209` (obszar: scalenie T1 MURDER-05 x E128/T3 - body.mjs discoverOnPrimary; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-2-03)
- **Dowód:** Z czytania: od MURDER-05 okno odpowiada kazdy pelny GM (answersBodyPrompt bez primaryId, l. 968); 'Announce' na drugim GM-ie wola discoverBody({..., by: 'witnesses'}) -> sentToPrimary -> discoverOnPrimary, ktory wysyla tylko { room, victimId, sceneId } (sanitize w bridge-table.mjs tez tylko te pola), a handleBodyDiscover nie podaje `by`, wiec runDiscovery na glownym bierze domyslne 'gm' (l. 248) i tak zapisuje stempel (settings.mjs:835 opisuje pole 'witnesses' / 'gm') i payload haka drpgBodyAnnounced (l. 611). Lokalna droga `local` (l. 182) tez gubi by i say, ale biegnie tylko na glownym (bridge-guards.mjs:2008). Brak proby.
- **Scenariusz:** Dwa pelne GM-y, dwoch uczniow wchodzi na cialo, okno u obu; GM drugi klika Ogloszenie. Stempel bodiesFound: by 'gm'.
- **Skutek:** Niezgodny zapis w swiecie (kto wywolal odkrycie); dzis czytany tylko przez log i payload haka - brak skutku w regulach, ktory znalazlem.
- **Zalecenie:** Przeniesc `by` (as.oneOf('gm','witnesses')) w pakiecie body.discover i przekazac w handleBodyDiscover, albo zapisac w komentarzu settings.mjs, ze drugi GM zawsze daje 'gm'.

### CD-43 [minor] Komentarz askAtTheLights mowi, ze okno pyta po wszystkim innym, co robi koniec Eclipse - od T1 pyta przed zegarem

- **Gdzie:** `scripts/eclipse.mjs:1316-1323` (obszar: komentarz niezgodny z kodem - eclipse.mjs; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-2-04)
- **Dowód:** Z czytania: komentarz 'It BLOCKS the end of the Eclipse ... everything else `endEclipse` does has already happened by the time this runs'. Od 2.0 line T1 EXP-PL-02 askAtTheLights jest wolane w pierwszym kroku judgePendingMurders (l. 1112), przed veil, otwarciami i moveTheClock (l. 1126-1138) - zegar, karta pory dnia i reszta jeszcze sie nie wydarzyly. Komentarz judgePendingMurders (l. 1038-1046) i endEclipseNow (l. 454-470) mowia to poprawnie.
- **Scenariusz:** -
- **Skutek:** Czytelnik zalozy stara kolejnosc (zegar przed oknem) - w repo, gdzie komentarze sa zrodlem prawdy.
- **Zalecenie:** Przepisac akapit: okno pyta w pierwszym kroku, gdy Eclipse wciaz trwa; blokuje swiatla, nie 'koniec po wszystkim'.

### CD-44 [minor] Naglowek murder-ui.mjs nieprawdziwy po T1: 'listens to no socket and sends nothing' i 'exports nothing that murder.mjs did not'; martwy przycisk Silence now

- **Gdzie:** `scripts/murder-ui.mjs:12-13, 26, 611-632, 705-707, 847-851, 940-943` (obszar: komentarz niezgodny z kodem / martwy kod - murder-ui.mjs; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-2-05)
- **Dowód:** Z czytania: noteParticipantLeft (MURDER-06) wysyla whisperToGms z gmPopup i pisze stan incydentu (writeState({ openingThrower: null })); plik eksportuje 13 nazw (grep '^export'), murder.mjs reeksportuje 3 (murder.mjs:41). Od MURDER-03 `silenceNow = () => false`, wiec galaz `silence` w incidentButtons i `action === "silence"` w openIncidentTracker oraz import silenceDeadNow sa nieosiagalne z trackera (komentarz l. 847-849 mowi, ze silenceDeadNow zostaje jako API).
- **Scenariusz:** -
- **Skutek:** Naglowek wprowadza w blad co do tego, czy plik pisze/wysyla (wazne przy analizie dwoch GM-ow); martwa galaz utrzymywana bez celu.
- **Zalecenie:** Poprawic naglowek (wysyla karty GM-ow i czysci openingThrower z hooka userConnected; eksportuje funkcje dla suite'u i gm-bridge.mjs); usunac galaz Silence now z trackera albo oznaczyc jako zachowana celowo.

### CD-45 [minor] Poprawka słów celu w oknie Edit wymienia cel: zaliczony wraca do open i może dać drugie 3 Hope w tym samym rozdziale

- **Gdzie:** `scripts/motives-ui.mjs:298-307; scripts/motives.mjs:262-264` (obszar: motywy, zgodność ze SPEC #4; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-3-02)
- **Dowód:** openStudentMotives wysyła motive.set dla każdej zmiany słów lub osoby; setMotiveOnPrimary zapisuje zawsze nowy obiekt { status: 'open', report: '', reason: '' }. Jedyna osłona to pytanie DRPG.Motives.replaceQuestion ('This student already has this motive this chapter. Replace it?'), które nie mówi, że zaliczenie przepada. Okno nie ma drogi poprawienia literówki bez wymiany. Do tego: gdy Relationship Motive nazywa ucznia, który już nie żyje, nie ma go w liście opcji, select pokazuje pustą opcję, sameWith wychodzi false i okno pyta o wymianę Relationship także wtedy, gdy GM zmieniał tylko Personal (a wymiana bez osoby kończy się odmową setRefusal).
- **Scenariusz:** 1) GM daje Personal Motive, gracz zgłasza, GM zalicza (3 Hope). 2) GM otwiera Edit, poprawia literówkę, potwierdza 'Replace'. 3) Cel ma status open; gracz zgłasza ponownie, GM zalicza: kolejne 3 Hope za ten sam cel w rozdziale.
- **Skutek:** SPEC #4 (jeden Personal i jeden Relationship na gracza na rozdział) da się obejść zwykłą edycją; ekonomia Hope i lista Level Up po procesie (levelUpReading czyta status) widzą cel jako niezaliczony.
- **Zalecenie:** Rozróżnić poprawkę słów (zachowuje status, report, reason) od wymiany; albo przynajmniej w pytaniu powiedzieć, że stan i zaliczenie przepadają. Przy martwym/nieobecnym withActorId nie traktować pustego selecta jako zmiany.

### CD-46 [minor] SPEC 'Przebieg zaliczenia' 2: GM nie zaliczy celu sam z panelu GM-a ani ze Students - tylko z karty postaci

- **Gdzie:** `scripts/motives-ui.mjs:315-319, 377-383` (obszar: motywy, zgodność ze specyfikacją; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-3-04)
- **Dowód:** SPEC-MOTIVES.md:29 'GM może też zaliczyć cel sam: panel GM-a, Students', :40 'Panel GM-a, Students: cele każdego ucznia, ich stan i przycisk zaliczenia'. Komórka kolumny Students (motiveCell) ma tylko stan i Edit; okno Edit (openStudentMotives) nie ma Pass; przegląd (overviewBody) rysuje Pass tylko dla stanu reported. Pass celu open jest tylko w zakładce Personal karty (motiveBlock, :86).
- **Scenariusz:** GM otwiera Students albo kafelek Motives w panelu GM-a dla celu, którego gracz nie zgłosił: nie ma przycisku zaliczenia.
- **Skutek:** Droga z SPEC nie istnieje; GM musi otworzyć kartę ucznia.
- **Zalecenie:** W przeglądzie rysować Pass dla każdego stanu poza done (jak motiveBlock), ewentualnie Reject dla reported.

### CD-47 [minor] dice-hold.mjs paintHeld: eksport bez czytelnika, z komentarzem 'the suite's reading'

- **Gdzie:** `scripts/dice-hold.mjs:146-149` (obszar: martwy kod, komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-3-08)
- **Dowód:** grep -w paintHeld po scripts/, audit/, tools/ (z -a dla plików testów): brak użycia poza definicją; jedyne trafienia w tests-tier2.mjs to 'thenRepaintHeld' (inne słowo). Komentarz mówi, że to odczyt suity.
- **Scenariusz:** grep -rawn paintHeld scripts audit tools
- **Skutek:** Martwy eksport z nieprawdziwym komentarzem.
- **Zalecenie:** Usunąć albo użyć w teście S119-T*, który go miał czytać.

### CD-48 [minor] Trwale ostrzezenie o odrzuconym polu Save mowi 'undefined' dla pol bez wpisu w FIELD_LABELS (room, author, scene, recipient, realType, tie, zone* ...)

- **Gdzie:** `scripts/investigation.mjs:608-617, 2886-2890` (obszar: Investigation / Save dwoch GM-ow / i18n; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-1-03)
- **Dowód:** Proba: node docs/dev/v2/audit-130/probes/D-invest-1/field-labels.mjs -> 'key rows missing: author,room,scene'; 'schema missing: atBody,author,autopsies,diveSet,realType,recipient,reinforced,room,shown,tell,tie,tied,zoneA,zoneB,zoneQuestion,zoneThesis'; traces: brak brakow. writable (key-remnants.mjs:1034-1043) odrzuca pole obecne w keyRowShows (room, scene, vis, author, img), applySchemaSave (investigation.mjs:1732-1733) odrzuca kazde pole wezla, ktore ktos zmienil pod oknem. Ostrzezenie robi game.i18n.localize(FIELD_LABELS[r.field]) -> localize(undefined). Zaden test nie czyta FIELD_LABELS (grep scripts/tests-*.mjs: brak).
- **Scenariusz:** Dwoch GM-ow otwiera Investigation na Mapie; GM1 zmienia pokoj planowanego Incident Remnanta i zapisuje (zmiana pola zapisuje wezel); GM2, z oknem narysowanym wczesniej, zmienia ten sam pokoj i zamyka/zapisuje -> trwale ostrzezenie 'undefined of <wezel>: "<pokoj>"' (albo '{field} of ...', zaleznie od Localization.format). To samo dla Autor/Recipient (wartosc to surowe id aktora - refusedAs nie tlumaczy).
- **Skutek:** Jedyne miejsce, w ktorym zostaje wpisana przez GM-a wartosc (komentarz l.2883-2885), jest nieczytelne: GM nie wie, ktore pole przepisac.
- **Zalecenie:** Dodac etykiety brakujacych pol (sa juz klucze kolumn/edytora: DRPG.Investigation.room, DRPG.Remnant.authorLabel, DRPG.Items.recipient, DRPG.TruthBullet.realType, DRPG.Zones.picker.* ...) i fallback `FIELD_LABELS[r.field] ? localize(...) : r.field`; refusedAs dla author/recipient po nazwie aktora; test tier 1 zestawiajacy pola formularza z FIELD_LABELS.

### CD-49 [minor] Komentarze o cenie Tamper nadal mowia o zejsciu do znaku Sanity, gdy nie ma akcji - nieaktualne od E64

- **Gdzie:** `scripts/cleanup.mjs:70-71, 1641-1646, 1647-1650` (obszar: jakosc - komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-2-02)
- **Dowód:** tamperPriceSkip (cleanup.mjs:1388-1395) od E64 zwraca ['stress'] dla kazdego poza zabojca we wlasnym Stage 6, czyli bez akcji nie ma Tamper (tak mowi naglowek :47-51 i komentarz w :1389-1393). Tymczasem komentarz przy imporcie (:70-71) mowi 'Tamper's price is an action, or a Sanity mark when there is no action', a opis chargeTamper (:1643-1645) 'Outside it ... the chain starts at the action, and falls to a Sanity mark only when no action is left (T-1)'. @returns chargeTamper (:1648-1650) mowi, ze null jest 'by then only because the concealment's own Sanity took the point' - dla nie-zabojcy cena to akcja, ktorej ukrycie nie zabiera.
- **Scenariusz:** Przeczytac tamperPriceSkip i trzy wskazane komentarze.
- **Skutek:** Komentarze w tym repo sa traktowane jako zrodlo prawdy; ktos zmieniajacy cene Tamper przeczyta tu regule sprzed E64.
- **Zalecenie:** Przepisac trzy miejsca na regule E64: akcja, bez akcji brak Tamper; zabojca we wlasnym Stage 6 placi znak Sanity (D3).

### CD-50 [minor] Odmowa Analyze na wlasnym kliencie GM-a nie jest nikomu powiedziana, a komentarz twierdzi, ze jest

- **Gdzie:** `scripts/action-analyze.mjs:284; scripts/bridge-asks.mjs:1012-1016` (obszar: Analyze / most; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-4-01)
- **Dowód:** requestAnalyzeResolve ma `local` bez `localRun` i bez sayNotDone (bridge-asks.mjs:1012-1016), wiec createWaiter krok 1 (bridge-guards.mjs:2008-2010) rozlicza `{ ok: true, value }` z wartoscia resolvera - `{ refused: 'that bullet cannot be analysed now' }`, `{ refused: keysNotOpen }` albo null (brak pocisku) - i nic tego nie mowi. analyseBullet tylko zwraca cene (refusedBeforeScoring local) i niczego nie oglasza. Porownanie: requestStashSearch (1408-1414) i requestPassageFind (347-353) w swoich `local` wolaja sayNotDone(reasonOf(out.refused)). Komentarz action-analyze.mjs:284: 'A GM's own refused Analyze settles as done with `{ refused }` as its value, said already (E14 fix e1-G4)' - dla Analyze nieprawda. Jedyne, co GM dostaje: karta zwrotu (DRPG.Result.givenBack) i, tylko dla brakujacego klucza, szept do GM-ow z analyze.mjs:34-43. Wczesniej niz scalenie 1.2.130 (diff nie dotyka tej linii).
- **Scenariusz:** GM gra studentem (performAction na arkuszu ucznia na kliencie GM-a); pocisk, ktory w kopii GM-ow nie jest juz analizowalny (np. zablokowany w tym rozdziale po nieudanym rzucie innego GM-a, ktorego arkusz jeszcze nie odswiezyl selecta), Analyze -> rzut -> karta 'wyslano, wynik przyjdzie osobna karta' -> brak karty wyniku, tylko 'zwrocono', bez powodu.
- **Skutek:** Rzadki (GM rzucajacy za ucznia); GM nie wie, dlaczego Analyze nic nie dal; komentarz wprowadza w blad co do zachowania.
- **Zalecenie:** W `local` requestAnalyzeResolve: `if (out?.refused) sayNotDone(ACTION_ANALYZE_RESOLVE, reasonOf(out.refused))`, a dla null powod 'nothing was carried out' - tak jak dla Find Stash; albo poprawic komentarz l. 284.

### CD-51 [minor] Naglowek voice-tile.mjs mowi, ze lista niczego nie zapisuje poza blokada GM i ze trzy przyciski kafla wysylaja - od E129 jest ich wiecej

- **Gdzie:** `scripts/voice-tile.mjs:95-102` (obszar: komentarz vs kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-2-04)
- **Dowód:** Z czytania kodu: komentarz 'The list sends no socket and no packet and writes no world setting and no document but the GM's block (toggleBlock)' oraz 'Three buttons later stages put on the tile do send or write' (Reveal, Spectators, OBJECTION!). Tymczasem lista GM ma Reveal ukrytych (paintHidden :1366-1401 -> hide.mjs gmUnhide: endHide na primary albo prosba mostu mask.reveal), a kafel ma tez Stop listening (:1247, bridge listen.stop) i Reveal z Hide (:1327, mask.reveal of: 'hide').
- **Scenariusz:** Porownac naglowek z paintHidden, paintStopListening, paintUnhide.
- **Skutek:** Czytelnik (lub audytor modelu zaufania) dostaje niepelna liste drog, ktorymi kafel i lista pisza lub wysylaja.
- **Zalecenie:** Dopisac do naglowka trzy drogi E69 C6 / S0-HIDE (listen.stop, mask.reveal z kafla, gmUnhide z listy GM).

### CD-52 [minor] openBodyLoot ocenia wiersze dla `taker`, ale takeFromBody bierze ponownie myCharacter() w chwili Take

- **Gdzie:** `scripts/anonymity.mjs:371-378, 424, 529-530` (obszar: poprawnosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-03)
- **Dowód:** openBodyLoot(body, { taker = myCharacter() }) liczy lootReading(body, taker) i data-drpg-taker; potem `return takeFromBody(body, chosen)` bez taker, a takeFromBody robi `const taker = myCharacter()` (530). myCharacter zalezy od canvas.tokens.controlled (617). Wywolujacy z jawnym taker: tests-tier2.mjs:2858 (lootWindowFor), scenario 83:709.
- **Scenariusz:** Gracz z dwoma uczniami, bez przypisanej postaci: kontroluje token A przy ciele, otwiera Take from the Body (wiersze ocenione dla A); zanim nacisnie Take, klika token B; Take idzie jako B (rzut Hand B, request z takerId B), GM odmawia (zly pokoj) albo zabiera dla B.
- **Skutek:** Rzadkie: zly bohater bierze lub dostaje odmowe po wyszarzeniu liczonym dla innego; test podajacy taker sprawdza okno jednej postaci, a branie innej.
- **Zalecenie:** Przekazac taker: `takeFromBody(body, chosen, taker)`.

### CD-53 [minor] Komentarz w restoreSceneVisionMode twierdzi, ze `-=key` nic nie usuwa - sprzeczne z odczytem LIVE-E30-01 w CLAUDE.md

- **Gdzie:** `scripts/fog.mjs:997-999` (obszar: komentarz niezgodny z pomiarem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-1-02)
- **Dowód:** Komentarz: "`unsetFlag`, not a `-=` key in the same update: key deletion by that spelling silently does nothing here". CLAUDE.md: na Foundry 14.370 `-=key` usuwa (z ostrzezeniem deprecacji), odczytane 16.11.2026 na flagach aktora i tokenu; 'The module's older notes said it removes nothing; that was not what 14.370 did.' Kod (unsetFlag) jest dobry, uzasadnienie w komentarzu jest nieaktualne.
- **Scenariusz:** Przeczytac komentarz vs CLAUDE.md sekcja 'Delete a key with forcedDeletion() or unsetFlag'.
- **Skutek:** Komentarz-zrodlo-prawdy mowi cos, co zmierzono jako falsz; kolejna osoba moze powielic zle uzasadnienie.
- **Zalecenie:** Zmienic uzasadnienie na: `-=` na 14.370 usuwa, ale pisze ostrzezenie deprecacji i R152 go zabrania (LIVE-E30-01).

### CD-54 [minor] Naglowek sheet-audit.mjs opisuje stara regule usuniecia przedmiotu ('discard' zepsutego przedmiotu)

- **Gdzie:** `scripts/sheet-audit.mjs:92-93` (obszar: komentarz niezgodny z kodem (model zaufania); pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-3-01)
- **Dowód:** Naglowek: 'A module item a player deletes stands when it is a `discard` of an item broken on the GMs' copy'. Kod (2184-2186): stoi tylko przy stemplu discard, gdy przedmiot nie jest onlyCopied ORAZ jest bilet takeDiscardTrace (E51 FG5), i od 1.2.119 niezaleznie od tego, czy jest zepsuty. Komentarz w miejscu kodu i trust-model.md mowia prawde; naglowek pliku - ktory jest streszczeniem warstwy drugiej - nie.
- **Scenariusz:** Przeczytac naglowek i porownac z itemFindings, galaz deleteItem.
- **Skutek:** Czytelnik naglowka (np. przy przegladzie bezpieczenstwa) uzna, ze sam stempel discard na zepsutym przedmiocie wystarcza, czyli dokladnie te luke, ktora FG5 zamknal; i ze niezepsuty przedmiot zawsze idzie na karte.
- **Zalecenie:** Poprawic zdanie w naglowku: 'stands when it is a `discard` with the ticket the primary wrote as it placed the discard's trace (FG5), of any item but one the module only copies (1.2.119)'.

### CD-55 [minor] dressedHiding to zwykly Set placeable'i - trzyma zniszczone tokeny przez cala sesje

- **Gdzie:** `scripts/visibility.mjs:898` (obszar: jakosc / pamiec; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-4-01)
- **Dowód:** Z czytania kodu: `const dressedHiding = new Set();` (linia 898), dodawanie w dressHiding (917), usuwanie tylko gdy ten sam obiekt tokena przestanie sie ukrywac (911-912). Brak usuwania przy zniszczeniu. Sasiedni dressedSpectators (881) i hiddenByUs (1168) to WeakSet. Placeable jest tworzony na nowo przy kazdym canvasReady/przerysowaniu sceny, wiec ukryty token przerysowany N razy zostawia N zniszczonych obiektow PIXI w Secie (u wlasciciela i u kazdego GM-a). Brak proby.
- **Scenariusz:** 1. Gracz chowa sie (Hide). 2. GM i gracz kilka razy zmieniaja/przeladowuja widok sceny w tej samej porze dnia. 3. Kazdy stary placeable zostaje w dressedHiding; po koncu ukrycia nowy placeable jest usuwany, stare nigdy.
- **Skutek:** Wyciek pamieci (zniszczone Token z mesh i teksturami referencjami) ograniczony liczba ukrytych tokenow x przerysowan; bez wplywu na to, co widac.
- **Zalecenie:** Zamienic na WeakSet, jak dressedSpectators; logika has/delete/add dziala bez zmian.

### CD-56 [minor] Komentarz 'Exported for R3430' przy strokeHalo - funkcja nie jest eksportowana i R3430 jej nie nazywa

- **Gdzie:** `scripts/fog-reveal.mjs:890-895` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-4-03)
- **Dowód:** Linia 893: '... Exported for R3430.'; linia 895: `function strokeHalo(` bez export. grep 'strokeHalo' w scripts/tests*.mjs i audit/harness/scenarios: 0 trafien; R3430 (tests-tier1.mjs:59121) czyta swiatlo przez flashOutline i stand-in, nie przez strokeHalo.
- **Scenariusz:** grep -n 'export function strokeHalo' scripts/fog-reveal.mjs -> brak; grep -an strokeHalo scripts/tests*.mjs -> brak.
- **Skutek:** Czytelnik szukajacy testu tej funkcji albo uzywajacy jej z zewnatrz zostaje wprowadzony w blad; w tym repo komentarze sa zrodlem prawdy.
- **Zalecenie:** Usunac zdanie 'Exported for R3430' albo napisac, ze R3430 mierzy ja posrednio przez flashOutline/recolour/rewidth.

### CD-57 [minor] Naglowek tables-editor.mjs przypisuje temu plikowi addResult, editResult, dropResult, placeResultDialog

- **Gdzie:** `scripts/tables-editor.mjs:5-10` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-4-04)
- **Dowód:** Naglowek: 'its rows, a result added, edited, dropped or placed (`tableRowHtml`, `addResult`, `editResult`, `dropResult`, `placeResultDialog`)'. Od 1.2.122 te cztery sa w tables-entries.mjs i sa tu tylko importowane (linia 40); wiersz .claude/rules/code.md dla tables-editor.mjs mowi to poprawnie. Ten sam naglowek mowi 'nineteen names of tables-pools.mjs', a import z linii 35-39 ma 20 nazw.
- **Scenariusz:** Porownac linie 5-10 i 22 z linia 40 i 35-39.
- **Skutek:** Mylaca mapa pliku dla nastepnej zmiany; zasada fasady kaze nowy kod wpisu stawiac w tables-entries.mjs.
- **Zalecenie:** Poprawic naglowek: wpisy dodaje/edytuje/usuwa/przenosi tables-entries.mjs (1.2.122), ten plik je wola; poprawic liczbe nazw.

### CD-58 [minor] Komentarz w transferRefusal mowi, ze Steal i Plant sa otwarte w sali Class Trial - kod je tam odrzuca

- **Gdzie:** `scripts/inventory.mjs:1107-1108` (obszar: jakosc/komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-5-01)
- **Dowód:** Komentarz: 'Palm's two modes ... open in the Class Trial's hall since 1.2.128 (E129 S0-PALM, frisk.mjs personActionRefusal's palm)'. Kod: personActionRefusal(actor, other, { palm: true }) wola allowedNow(asker, 'palm', { road: 'person' }) (frisk.mjs:213), a droga person zamyka trial dla kazdego klucza spoza TRIAL_OPEN_PERSON = ['frisk'] (allowed-now.mjs:43, 77). palmHall() zwraca sale tylko w fazie classTrial (frisk.mjs:122-125), wiec w sali Steal/Plant zawsze dostaja 'that waits until the Class Trial is over'. Sam frisk.mjs:188-189 i 211-212 mowi poprawnie: w trialu Palm tylko przeszukuje (wlasciciel 23.11.2026). Z czytania kodu; brak proby.
- **Scenariusz:** Przeczytac inventory.mjs:1106-1111 obok allowed-now.mjs:75-80 i frisk.mjs:188-216.
- **Skutek:** Nastepny czytelnik transferRefusal uzna, ze kradziez/podrzucenie w trialu sa legalne, i np. usunie 'zbedne' odrzucenie albo napisze test oczekujacy ok. Brak wplywu na gre.
- **Zalecenie:** Poprawic na: 'Palm's two modes ...: the hall is one room for them (palm), and the trial shuts both (allowed-now.mjs person road; only frisk is open, TRIAL_OPEN_PERSON).'

### CD-59 [minor] Naglowek addDiscardButton twierdzi 'Only ever on a broken item' - od 1.2.119 przycisk jest na kazdym przedmiocie

- **Gdzie:** `scripts/sheet-inventory.mjs:577-589` (obszar: jakosc/komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-5-02)
- **Dowód:** JSDoc: 'Throw the ruined thing away ... Only ever on a broken item, because it is not a general delete from inventory ... one would let a killer make the murder weapon cease to exist for free.' Kod tej samej funkcji (594-599) i use-items.mjs discardBroken (904-910): dowolny przedmiot, zepsuty czy nie, poza onlyCopied i schowanymi (wlasciciel 20.11.2026). Komentarz wewnatrz funkcji mowi juz prawde, naglowek - nie. Pokrewne drobne nieaktualnosci w porcji: ITEM_FLAGS.broken mowi, ze broken sprawdzaja isUsable i isEquippable (inventory.mjs:107-109) - obie tego nie robia (use-items.mjs:60-62, 380-382; sprawdzaja equippedIn/readiedItems/useItem/toggleEquipped); naglowek inventory.mjs:8-9 'tools ... persist until used in a crime and removed' (od BROKEN_ITEMS zostaja jako zepsute); use-items.mjs:23 i sheet-sidebar.mjs:488 mowia tylko o Crime i Cleaning Tool, a EQUIPPABLE obejmuje tez 'tool' (config.mjs:975); movement-audit.mjs:14-15 'does not import it back' przy dynamicznym import('./movement.mjs') w :497 (R161 dotyczy cykli statycznych, wiec to tylko nieprecyzyjne).
- **Scenariusz:** Porownac sheet-inventory.mjs:577-589 z 594-599.
- **Skutek:** Komentarz-zrodlo prawdy przeczy zachowaniu; ktos moze 'naprawic' kod do komentarza i cofnac decyzje wlasciciela z 1.2.119.
- **Zalecenie:** Przepisac naglowek addDiscardButton na regule 1.2.119 (kazdy przedmiot poza onlyCopied, ta sama cena: rzut i slad, bilet od primary); przy okazji poprawic wymienione drobne zdania.

### CD-60 [minor] JSDoc ownershipMap opisuje mape sprzed S17-31 (NONE dla nie-widzow), kod daje wszystkim OBSERVER

- **Gdzie:** `scripts/projects-secrecy.mjs:371-395` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-6-02)
- **Dowód:** JSDoc: 'Secrecy has to be spelled out per user: an explicit NONE for every player who is not a viewer.' Cialo funkcji: map[user.id] = OBSERVER dla kazdego gracza (komentarz w srodku tlumaczy S17-31). Ten sam akapit SECRECY wyzej (355-362) zostal juz poprawiony w audycie D 173, JSDoc funkcji nie.
- **Scenariusz:** Przeczytac JSDoc ownershipMap i jej cialo.
- **Skutek:** Czytelnik bierze JSDoc jako regule tajnosci i moze uznac, ze mapa sama ukrywa projekt - a od S17-31 ukrywa go tylko tray (hideUndiscovered) i magazyn GM-ow. W tym repo komentarz jest zrodlem prawdy.
- **Zalecenie:** Przepisac JSDoc na stan po S17-31 (jedna wartosc dla kazdego gracza, kto widzi - viewers w magazynie GM), historie NONE zostawic jako zdanie o przeszlosci.

### CD-61 [minor] Komentarze mowia, ze Move prowadzi do wlasnego okna odprawy, ktorego nie ma od E100

- **Gdzie:** `scripts/config.mjs:1631-1634, 3671-3673` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-1-02)
- **Dowód:** config.mjs:1633-1634: 'performAction still dispatches it (MONOCUB.dispatchable) to the Move's own briefing'; config.mjs:3673: 'the key kept for the Move's briefing'. Kod: action-rolls.mjs:313 'case "move": return null; // a token is dragged: nothing to open (E100 item 1)', a .claude/rules/code.md mowi, ze okno odprawy Move (`briefing`) i NEEDS_OWN_BRIEFING odeszly w E100 item 1.
- **Scenariusz:** Przeczytac config.mjs:1634 i action-rolls.mjs:313.
- **Skutek:** Czytelnik (lub agent) szukajacy, czemu MONOCUB.dispatchable trzyma 'move', dostaje nieprawdziwy powod; w tym repo komentarz jest zrodlem prawdy.
- **Zalecenie:** Zmienic oba zdania: 'move' zostaje w dispatchable, bo performAction(actor, 'move') jest wywolywany (HUD, kafel) i odpowiada null - token sie przeciaga, nic sie nie otwiera (E100 item 1).

### CD-62 [minor] Po odpauzowaniu pasek pauzy zostaje 'duchem' w windows i puls dalej maluje odlaczona pelnoekranowa kanwe

- **Gdzie:** `scripts/glass.mjs:3895-3900 (pauseGame), 3689-3694 (pruneWindows), 2128-2129 i 2177 (pulseJob/pulseFrame)` (obszar: kurtyna / wydajnosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-2-01)
- **Dowód:** Z czytania kodu. Na unpause handler usuwa kanwy z #pause i wola pruneWindows() bez argumentu; pruneWindows usuwa job tylko gdy !(j.el.isConnected || j.app?.element?.isConnected). #pause zostaje w DOM (Foundry przelacza klase .paused - stained-glass.css:839 '#pause.paused'), wiec job zostaje. pulseFrame wola pulseJob dla kazdego windows z j.el.isConnected; pulseJob sprawdza tylko j.pulse/j.panes/j.el.isConnected - j.pulse to dalej stara, odlaczona kanwa pulse o rozmiarze okna (paintBand: W=clientWidth, H=clientHeight; #pause ma height:100vh, danganronpa.css:2813-2821; pulseK=1). Komentarz pulseJob mowi, ze pomijanie klatek 'seldom fires', wiec ok. 15 razy na sekunde: clearRect + do ~12 wypelnien wielokatow (windowShapes, glass-geometry.mjs:1240) na kanwie ~1920x1080, ktorej nikt nie widzi, do konca sesji. Brak testu: grep 'pauseGame' w testach glass nic nie daje. Brak proby w przegladarce.
- **Scenariusz:** Stained Glass na desktopie: GM pauzuje gre (pasek dostaje szklo), odpauzowuje; game.drpg.counters() - glass.pulseFrame.panes rosnie o liczbe szyb paska w kazdej klatce pulsu, choc paska nie ma na ekranie.
- **Skutek:** Stala, niewidoczna praca CPU/GPU na kazdym kliencie po pierwszej pauzie w sesji (pauza jest czesta przy stole); psuje odczyty 'nic w spoczynku' w fps()/scenariuszu 86.
- **Zalecenie:** Na unpause usunac job paska z windows (np. windows.splice po j.el === band) albo wyzerowac job.pulse/job.panes; dodac do R1381 przypadek pauza -> odpauza -> brak joba.

### CD-63 [minor] Komentarze SETTINGS.morningLineDraft i SETTINGS.motive opisuja stan sprzed 1.2.130

- **Gdzie:** `scripts/settings.mjs:199, 789-802, 2917` (obszar: ustawienia / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-3-02)
- **Dowód:** Linia 199: 'A GM's morning line for the next day, on that GM's browser until the day starts (E94 C1; clock.mjs advanceTimeOfDay)' - a linia 1916-1919 (zmieniona w 1.2.130) mowi, ze od 1.2.130 czyta go tylko migracja liftMorningDraft; grep: clock.mjs juz go nie czyta. Linie 789-802 i 2917: 'The motive Monokuma is running right now' / 'Monokuma's current motive' - a linia 1184 (1.2.130) mowi, ze stary `motive` czytaja tylko klauzula oldMotiveGone i reset motives.mjs; grep potwierdza: migrate.mjs:462,1248 i motives.mjs:600,603.
- **Scenariusz:** Czytanie; git diff 9a92dae9 18aa599c -- scripts/settings.mjs zmienil rejestracje i nowe opisy, ale nie te dwa naglowki kluczy.
- **Skutek:** Czytelnik kluczy dostaje sprzeczne opisy tego samego ustawienia w jednym pliku; w tym repo komentarz jest zrodlem prawdy.
- **Zalecenie:** Przepisac opisy kluczy morningLineDraft i motive na 'zamrozone od 1.2.130, czytane tylko przez migracje/reset'.

### CD-64 [minor] Podpisy tokenow projektow nie odswiezaja sie po zmianie nazwy projektu: galaz clientSettingChanged dla projectMeta i daggerheart.Countdowns nigdy nie odpala (to ustawienia swiata)

- **Gdzie:** `scripts/hover-name.mjs:345-358 (naglowek 176-180)` (obszar: poprawnosc / komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-4-01)
- **Dowód:** Z czytania kodu: registerHoverName slucha clientSettingChanged i porownuje klucz z `${MODULE_ID}.projectMeta` oraz COUNTDOWNS_KEY. projectMeta jest zarejestrowane scope:'world' (settings.mjs:3549-3551), COUNTDOWNS_KEY to 'daggerheart.Countdowns' (projects-secrecy.mjs:70), tez swiat. Foundry odpala clientSettingChanged tylko dla ustawien klienta (zapis swiata idzie przez dokument Setting -> updateSetting); tak samo modeluje to harness (audit/harness/client-entry.mjs:543, tylko w galezi klienta) i tak opisuja to live.mjs:509-519 i enforced.mjs:23. Inne okna z tymi kluczami slusza przez updateSetting (projects-ui.mjs:1268 settingKeys, projects-map.mjs:896). Nazwa tokenu projektu jest stala ('DRPG.Project.tokenName', projects-map.mjs:325), wiec updateToken jej nie odswiezy. Galaz projectSecretStore (magazyn GM = ustawienie klienta) i drpgProjectSightChanged dzialaja. Brak proby w Foundry.
- **Scenariusz:** 1) Podpisy tokenow wlaczone (domyslnie). 2) GM zmienia nazwe jawnego projektu (zapis daggerheart.Countdowns) albo jego meta. 3) Na kazdej przegladarce podpis pod tokenem projektu pokazuje stara nazwe az do ponownego narysowania tokenu (zmiana sceny, drawToken).
- **Skutek:** Nieaktualny podpis na mapie (sprzeczne z regula wlasciciela 'zawsze odswiezamy od razu'); naglowek pliku obiecuje odswiezanie na countdowns i meta, ktorego kod nie robi. Bez wycieku: shownName sam pilnuje tajnosci.
- **Zalecenie:** Dodac Hooks.on('updateSetting', s => { if ([`${MODULE_ID}.projectMeta`, COUNTDOWNS_KEY].includes(s?.key)) recaptionAll(projectIdOf); }) (i ewentualnie createSetting), a z clientSettingChanged zostawic tylko remnantSecrets i projectSecretStore; test tier 1 z prawdziwym zapisem swiata zamiast recznego Hooks.callAll.

### CD-65 [minor] redrawGrace: komentarz mowi, ze Reduced motion zamyka okno (beat 0), a kod zwraca wtedy 420 ms

- **Gdzie:** `scripts/motion.mjs:261-265` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-4-03)
- **Dowód:** Komentarz: 'Reduced motion sets the beat to 0, which closes the window as well - there is no animation to protect.' Kod: `return BEAT() || 420;` - przy BEAT()==0 wynik to 420, wiec spentSince (motion.mjs:316) nadal zwraca te sama zmiane przez 420 ms i markSpent naklada klase drpg-spent/drpg-gained na kolejne przerysowania. Odczyt logiczny (0 || 420 === 420); brak proby.
- **Scenariusz:** Wlacz Reduced motion; wydaj akcje; w ciagu 420 ms przerysuj pasek - pip dostaje znak ponownie, wbrew komentarzowi.
- **Skutek:** Skutek wizualny znikomy (animacje i tak wyzerowane), ale komentarz - w tym repo zrodlo prawdy - opisuje zachowanie, ktorego nie ma.
- **Zalecenie:** Albo `const beat = BEAT(); return reducedMotion() ? 0 : (beat || 420);`, albo poprawic komentarz: 420 to zapas na brak arkusza, nie zachowanie przy Reduced motion.

### CD-66 [minor] Dwa teksty diagnostyki mgły odsyłają do zakładki Doors po kolumnę „This is a room”, która jest w zakładce Rooms

- **Gdzie:** `lang/en.json:7243 (DRPG.Fog.checkNoRooms.detail), lang/en.json:7253 (DRPG.Fog.notRoom.unmarked)` (obszar: i18n / tekst niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-01)
- **Dowód:** room-setup.mjs:488-495: kolumna isroom jest w panelu `bedrooms` (zakładka DRPG.Vault.tabRooms „Rooms”, ROOM_SETUP_TABS room-setup.mjs:416); panel `doors` (room-setup.mjs:499-501) ma tylko locked/startlocked/broken/neighbours. Inne teksty mówią poprawnie „Rooms tab” (Season.hint.roomsMarked, Rooms.reportNote). Czytelnik: fog-diagnostics.mjs:561 i :300.
- **Scenariusz:** GM: scena bez pokoi -> Season setup / Check the rooms -> wiersz „No rooms on this scene” każe otworzyć Room setup, the Doors tab -> tam nie ma kolumny.
- **Skutek:** GM szuka przełącznika w złej zakładce; od E101 item 4 (przeniesienie kolumn do Rooms).
- **Zalecenie:** Zmienić na „the Rooms tab” w obu kluczach EN i ich bliźniakach PL.

### CD-67 [minor] Odmowa przesunięcia zegara każe nacisnąć „Move to Stage 6 in the incident tracker”, a trackera nie ma takiego przycisku

- **Gdzie:** `lang/en.json:5512 (DRPG.Clock.rewindDuringIncident), lang/en.json:5573 (DRPG.Panel.advanceDuringIncident)` (obszar: i18n / tekst niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-02)
- **Dowód:** Stopka trackera (murder-ui.mjs:740-765) ma tylko reask, throwFor, pass i destructive end („End the murder”). Etykieta DRPG.Chapter.stageSixYes „Move to Stage 6” jest użyta wyłącznie w oknie śmierci (death.mjs:642, pytanie po oznaczeniu ofiary incydentu jako zmarłej), a „End the incident” (ranOutEndNow) tylko w pytaniu murder-rules.mjs:2573. Czytelnicy odmów: clock.mjs:751, boundary.mjs:154.
- **Scenariusz:** GM: otwarty incydent w fazie incident -> Step back / Skip the Eclipse -> ostrzeżenie odsyła do nieistniejącego przycisku w Incident tracker.
- **Skutek:** GM nie znajduje drogi, którą tekst wskazuje; jedyne rzeczywiste drogi to End the murder albo okno A character dies dla ofiary.
- **Zalecenie:** Przepisać na rzeczywiste drogi (np. „End it with End the murder in the Incident tracker, or record the victim's death to move it to the Tamper stage”) w EN i PL.

### CD-68 [minor] Vote.executionFailed odsyła do „Players window”, okno nazywa się Students

- **Gdzie:** `lang/en.json:2606 (DRPG.Vote.executionFailed)` (obszar: i18n / nazwa okna; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-03)
- **Dowód:** Okno ze zmianą stanu to DRPG.Panel.whoIsAlive „Students” (en.json:5639); wszystkie inne teksty mówią „Students window” (Hud.stillToActTooltip, Chapter.keptUntilFound, Voice.trialMuteLeft, Trial.phaseBudgetCut). Grep „Players window” w en.json: tylko ten klucz.
- **Scenariusz:** Nieudana egzekucja po werdykcie -> karta GM-a każe oznaczyć śmierć w „Players window”.
- **Skutek:** GM szuka nieistniejącego okna w chwili awarii.
- **Zalecenie:** „in the Students window” (i bliźniak PL).

### CD-69 [minor] Pięć kluczy Season.* i Fog.checksScenes bez czytelnika; zapowiedziany sweep E101 zostawił je, a hint.scenes opisuje usuniętą zakładkę

- **Gdzie:** `lang/en.json:6917-6918 (Season.step.sound, hint.sound), 6935-6936 (step.hallTokens, hint.hallTokens), 6924 (hint.scenes), 7224 (Fog.checksScenes)` (obszar: martwe klucze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-04)
- **Dowód:** season-setup.mjs czyta DRPG.Season.step/hint.${step.key} (1063, 1078; gm-panel.mjs:1129); lista kluczy kroków (grep key:) nie ma 'sound' ani 'hallTokens', a krok 'scenes' ma hintKey DRPG.Season.scenesHint (season-setup.mjs:648, komentarz: „the old hint named Room setup's Scenes tab”). Fog.checksScenes: brak czytelnika (dead3.mjs). docs/dev/e101/STATUS.md:96: „One sweep removes them once the lines are merged” - Season.note, Panel.seasonChecks, Panel.checksSetup zniknęły, te zostały (Monokuma.isMonokuma z tej listy jest znów czytany, gm-students.mjs:429).
- **Scenariusz:** -
- **Skutek:** Martwe teksty (z bliźniakami PL) w obu plikach; hint.scenes twierdzi, że Room setup ma zakładkę Scenes, której nie ma od E101 item 5.
- **Zalecenie:** Usunąć 6 kluczy z en.json i pl.json w jednym commicie (oraz wpisy tools/pl-reviewed.json, jeśli check tego wymaga); zaktualizować e101/STATUS.md.

### CD-70 [minor] DRPG.Rest.allowedIn czytają już tylko testy; komentarz config.mjs:1843 twierdzi, że okno nim nazywa pokoje

- **Gdzie:** `lang/en.json:4380; scripts/config.mjs:1843` (obszar: martwy klucz / komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-05)
- **Dowód:** Od F118 rest.mjs:264-268 pokazuje DRPG.Rest.notHere zamiast listy (właściciel: „Wystarczy nie tutaj”); restRoomsSentence jest wołane w produkcji tylko z DRPG.Rest.wrongRoom (rest.mjs:334). allowedIn występuje w tests-tier1.mjs:22216/22265, tests-tier2.mjs:62335-62341 i audit/harness/scenarios/60-ledger.mjs:93 jako fikstura. Komentarz config.mjs:1843: „the dialog ... names the rooms that allow each (`DRPG.Rest.allowedIn`)”.
- **Scenariusz:** -
- **Skutek:** Tekst gracza, którego nikt nie zobaczy, utrzymywany w EN i PL; komentarz (w tym repo źródło prawdy) opisuje zachowanie sprzed F118.
- **Zalecenie:** Przełączyć testy na DRPG.Rest.wrongRoom (albo jawny klucz fikstury) i usunąć allowedIn z obu plików; poprawić komentarz config.mjs:1843.

### CD-71 [minor] DRPG.Mask.card (PL) mówi, że ukrycie trwa także po końcu incydentu, a kod kończy je przy zamknięciu, gdy ofiara zginęła, i przy wyjściu z pokoju

- **Gdzie:** `lang/pl.json:541` (obszar: i18n / tekst niezgodny z zachowaniem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-01)
- **Dowód:** PL: „Ukrycie trwa do następnej pory dnia, także po końcu incydentu.” EN: „until you reveal yourself or the time of day ends”. scripts/mask-gm.mjs:336-347 maskEndsAtClose: maska kończy się przy zamknięciu incydentu, gdy ofiara nie żyje (i wtedy gracz dostaje DRPG.Mask.endedIncident); maskLeftRoom (1.2.128) kończy ją przy wyjściu z pokoju zbrodni. DRPG.Mask.ask (lang/pl.json:538) wymienia wszystkie trzy końce poprawnie. Karta jest wysyłana przy nałożeniu maski (scripts/mask-gm.mjs:284).
- **Scenariusz:** Zabójca dostaje maskę (otwarcie z Hope), czyta kartę: „trwa ... także po końcu incydentu”; ofiara ginie, GM zamyka incydent - maska znika (endedIncident). Albo zabójca wychodzi z pokoju - maska znika (endedLeftRoom).
- **Skutek:** Zabójca dostaje sprzeczne informacje (okno Mask.ask i karta Mask.card mówią co innego); EN karta też pomija wyjście z pokoju i koniec incydentu z martwą ofiarą.
- **Zalecenie:** W obu językach dopisać do Mask.card te same trzy końce co w Mask.ask (koniec morderstwa z martwą ofiarą, wyjście z pokoju, koniec pory dnia), w PL usunąć „także po końcu incydentu” albo zawęzić do przypadku, gdy ofiara przeżyła.

### CD-72 [minor] Mastermind.dialogIntro (PL) gubi zasadę zgody gracza i moment wyboru

- **Gdzie:** `lang/pl.json:1511` (obszar: i18n / znaczenie; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-05)
- **Dowód:** EN: „Pick them before the season starts, with that player's agreement.” PL: „Wybierz, który uczeń jest Mastermindem.” Brak informacji, że wybór robi się przed sezonem i za zgodą gracza.
- **Scenariusz:** Okno Mastermind w PL.
- **Skutek:** Polski GM nie dostaje wskazówki o zgodzie gracza na rolę Masterminda (kwestia komfortu/zgody przy stole).
- **Zalecenie:** PL np. „Wybierz Masterminda przed startem sezonu, za zgodą jego gracza.”

### CD-73 [minor] Nazwa gry przetłumaczona wbrew słowniczkowi: „Dowód prawdy” za Truth Bullet, „przenoszenie ciała” za Move the Body

- **Gdzie:** `lang/pl.json:5579 (Bridge.what.bullet.give), 6394-6397 (Tamper.watched)` (obszar: i18n / słowniczek; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-04)
- **Dowód:** Bridge.what.bullet.give: EN „A Truth Bullet a GM gives”, PL „Dowód prawdy przekazany przez GM-a”. Słowniczek truth-bullet: pl „Truth Bullet”. Ten tekst jest etykietą akcji mostu, którą gracz widzi w odmowie i w notatkach. Tamper.watched one/few/many/other: EN „Unless you Move the Body”, PL „Poza przenoszeniem ciała”. Move the Body to etykieta akcji (Config.CLEANUP.actions.moveBody.label 8867, Murder.moveAction pl 2911 „Move the Body”), a PL-k każe zostawiać nazwy akcji po angielsku. W tym samym zakresie Reroll.trailStands (6581) i SFX cleanupFailed (9065) piszą „Move the Body”.
- **Scenariusz:** Tamper z kimś w pokoju: podpowiedź mówi o „przenoszeniu ciała”, a przycisk obok nazywa się „Move the Body”.
- **Skutek:** Gracz nie łączy podpowiedzi z przyciskiem. „Dowód prawdy” to termin, którego nie ma nigdzie indziej w UI.
- **Zalecenie:** „Truth Bullet przekazany przez GM-a”; „Poza Move the Body najpierw rzucasz Shadow...”.

### CD-74 [minor] motion.css: naglowek opisuje trzy czasy i trzy petle, a jest szesc czasow, 14 nieskonczonych animacji i literalne czasy w arkuszach

- **Gdzie:** `styles/motion.css:4-21, 23, 63, 68; przyklady literalow: styles/components.css:1494 (12s infinite), 3519 (160ms), 3542 (120ms)` (obszar: komentarz niezgodny z kodem / ruch; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-2-03)
- **Dowód:** Naglowek: 'Every animation in this module ... reads its timing from here, and nothing anywhere writes a number in place', 'one media query zeroes these three times', 'The three infinite animations that remain'. Stan: tokeny snap/enter/beat/turn/curtain/eclipse (6; komentarz 68 nazywa curtain 'THE SIXTH TIME', choc jest piaty w pliku), grep 'infinite' w styles/: 14 animacji z literalnymi czasami (2.4s, 1.6s, 4s, 12s, 16s, 18s, 22s) i przejscia 160ms/120ms w components.css. Kazda z nich jest zatrzymywana osobna regula body.drpg-reduced-motion (sprawdzone grepem), wiec zachowanie jest dobre - ale nie z powodu, ktory podaje naglowek (zerowanie tokenow ich nie dotyka). 63: 'motion.mjs reads these off :root' - motion.mjs tokenSource() czyta document.body ?? documentElement (motion.mjs:95-96), co jest wlasnie warunkiem dzialania body.drpg-reduced-motion.
- **Scenariusz:** grep -n 'infinite' styles/*.css; grep -n 'drpg-reduced-motion.*animation: none' styles/*.css; sed -n 95,96p scripts/motion.mjs
- **Skutek:** Plik jest deklarowanym 'jednym miejscem audytu ruchu'; ktos dodajacy nowa petle z literalnym czasem uwierzy, ze reduced motion zatrzyma ja samo, i nie dopisze reguly klasy.
- **Zalecenie:** Przepisac naglowek: szesc tokenow; petle i przejscia z literalami istnieja i kazda ma wlasna regule body.drpg-reduced-motion (z lista albo odeslaniem do testu, jesli jakis to trzyma); 63 -> 'off the body'.

### CD-75 [minor] Komentarz o przypinaniu stopki opisuje mechanizm wycofany w E21 C2a (pinFooterAcrossScroll w utils.mjs)

- **Gdzie:** `styles/danganronpa.css:4911-4921` (obszar: css/komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-01)
- **Dowód:** Komentarz: 'So the two widths are set from script instead ... see pinFooterAcrossScroll() in utils.mjs'. Grep: funkcji nie ma w scripts/; room-setup.mjs:1480 i ui-kit.mjs:1486 mowia 'retired by E21 C2a', test R1357 (tests-tier0.mjs:22413-22425) wymaga, by nazwa NIE wystepowala w skryptach. Stopka okna kitu stoi poza przewijanym body (ui-kit.mjs:1486).
- **Scenariusz:** grep -rn pinFooterAcrossScroll scripts styles
- **Skutek:** Komentarz, ktory w tym repo jest zrodlem prawdy, mowi o zachowaniu, ktorego nie ma; czytelnik szuka funkcji, ktora R1357 zabrania.
- **Zalecenie:** Przepisac akapit C-F5-8 (4894-4921): co dzis trzyma stopke (stopka kitu poza body) i czy regula sticky 4922-4936 jest jeszcze potrzebna dla okien kitu.

### CD-76 [minor] Token --drpg-bar-pct martwy: deklarowany i pisany, nieczytany nigdzie; dwa komentarze opisuja wycofany gradient

- **Gdzie:** `styles/danganronpa.css:242-246, 9566-9578; scripts/sheet-sidebar.mjs:262; scripts/anonymity.mjs:742` (obszar: css/martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-02)
- **Dowód:** grep 'var(--drpg-bar-pct' w styles/, scripts/, audit/*.html: 0 trafien. :root (246) deklaruje go 'so a bar renders empty rather than broken', naglowek 9575-9577 mowi 'the fill is a background gradient. --drpg-bar-pct comes from paintResourceBars() in sheet.mjs' - a 9589-9591 sam plik mowi, ze oba gradienty usunieto w E24 C1a, a paintResourceBars zastapilo paintReserves (sheet-sidebar.mjs:84). sheet-sidebar.mjs:262 wciaz pisze wlasciwosc na ukrytym <progress class=drpg-bar-replaced>. Jedyne inne odwolanie: lista stand-inu w tests-tier0.mjs:22632.
- **Scenariusz:** grep -rn 'drpg-bar-pct' styles scripts
- **Skutek:** Martwy token i martwy zapis stylu przy kazdym malowaniu paska; komentarze wprowadzaja w blad co do tego, jak rysowany jest pasek.
- **Zalecenie:** Usunac token z :root, zapis w paintReserveBar i removeProperty w anonymity.mjs (oraz wpis stand-inu R1440) albo przynajmniej poprawic oba komentarze.

### CD-77 [minor] Deklaracje kolorow przegrywajace z inna regula tego pliku (martwe), niewidoczne dla check css

- **Gdzie:** `styles/danganronpa.css:7870-7880, 4317-4321, 7451-7455` (obszar: css/martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-05)
- **Dowód:** (a) `.drpg-inventory-group .drpg-group-count {color: eye-light}` (7873) - ten sam selektor pozniej (7971) daje bone; (b) `#drpg-player-status .drpg-status-value` eye-light (7872) - 9665 daje bone z !important; (c) `.drpg-group-count.full` crimson-light (7878) - pod Legacy 8855-8859 ink !important, pod szklem stained-glass.css:1836; (d) `.drpg-monocub-silenced {color: crimson}` (4320) - element to <p class='notes drpg-monocub-silenced'> w .drpg-action-panel (sheet-actions.mjs:337-399), wiec `.drpg-action-panel p.notes` (1588, 0,2,1 > 0,1,0) wygrywa i notka jest w kit-ink; (e) `.drpg-safeword-button:hover, :focus-visible {background: rgba(red,.28)}` (7454) - 9645/9651 tla z !important. `node tools/check.mjs css` raportuje 'overridden declarations 0', bo widzi tylko identyczne listy selektorow.
- **Scenariusz:** Porownac specyficznosc i kolejnosc wymienionych par.
- **Skutek:** Blok 'LEGIBILITY UNDER THE RED PALETTE' opisuje kolory, ktorych ekran nie pokazuje; notka 'uciszony' Monocuba nie jest czerwona, choc regula i jej komentarz tak twierdza.
- **Zalecenie:** Usunac martwe deklaracje albo swiadomie przeniesc zwycieska wartosc w jedno miejsce; rozwazyc rozszerzenie lintu o pary selektor-w-liscie.

### CD-78 [minor] Komentarze o siatce akcji ('zawsze piec, nigdy mniej', 'regula auto-fill nigdy nie zadzialala') przecza kaskadzie

- **Gdzie:** `styles/danganronpa.css:1592-1608, 2933-2939, 11161-11163, 11204-11243` (obszar: css/komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-07)
- **Dowód:** 1608 `.drpg-action-grid {repeat(5,...) !important}` ma (0,1,0); 11239 `.application.sheet.actor .drpg-action-grid {repeat(auto-fill, minmax(max(5.75rem, ...)))) !important}` ma (0,4,0) i wygrywa na kazdym arkuszu. Komentarz 11206-11211 i 11260 mowia, ze siatka spada do 4/3 kolumn; 1592-1594 'Always five per row - never fewer, whatever the sheet width', a 11161-11163 'overrides the module's OWN auto-fill rule further down the file - that rule has never once applied'. Kazda .drpg-action-grid powstaje w sheet-actions.mjs (arkusz), wiec 1608 nie dziala nigdzie.
- **Scenariusz:** Zwezic arkusz ponizej ~5 x 5.75rem: kafle przechodza do 4 kolumn wbrew 1592.
- **Skutek:** Dwa sprzeczne opisy jednej decyzji projektowej; ktos 'naprawiajacy' wg 1592 zmieni zle miejsce.
- **Zalecenie:** Usunac martwa regule 1608 lub jej !important i przepisac 1592-1605 oraz 11150-11166 zgodnie z 11204.

### CD-79 [minor] Migotanie pod Monokuma Legacy celuje w nieistniejace #drpg-status - pasek statusu gracza nie rozblyska

- **Gdzie:** `styles/danganronpa.css:18369` (obszar: css/dead-selector; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-01)
- **Dowód:** Selektor `body.drpg-flicker:not(.drpg-theme-stained-glass) :is(#drpg-hud, #drpg-status, #drpg-despair, #drpg-notices-corner)`. Zaden skrypt nie nadaje id `drpg-status`: player-status.mjs:38 WIDGET_ID = "drpg-player-status", a `drpg-status` to tylko className pudelek w srodku (player-status.mjs:290). Proba ids2.mjs (id-y #drpg-* z zakresu bez emitera id) zwraca 18369 drpg-status. Lint css sprawdza tylko klasy i atrybuty data-drpg-*, nie id, a testy (tests-tier1 61970-62026) sprawdzaja klase na body, nie selektor.
- **Scenariusz:** Legacy, odkrycie ciala (transitions.mjs flicker/DISCOVERY_ONSETS) - zegar, Despair i przycisk rogu rozjasniaja sie, pasek statusu nie.
- **Skutek:** Komentarz 18367-18368 obiecuje cztery ramki (zegar, status, Despair, kafel), rysowane sa trzy. Kosmetyka efektu odkrycia ciala.
- **Zalecenie:** `#drpg-status` -> `#drpg-player-status`; przy okazji rozwazyc, czy 'notice tile' to #drpg-notices-corner czy #drpg-popups.

### CD-80 [minor] Komentarze wskazuja funkcje i pliki sprzed podzialow E54/E41

- **Gdzie:** `styles/danganronpa.css:11776, 12512, 12588, 13235, 13436, 17261` (obszar: comments; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-03)
- **Dowód:** 11776 `fitActionTiles` in sheet.mjs -> jest w sheet-fit.mjs; 12512 `trimItemSheet` in sheet.mjs i 12588 `lockItemDescription` in sheet.mjs -> sheet-item.mjs; 13235 `chooseVariant` in action-rolls.mjs -> action-menus.mjs:221 (fasada reeksportuje); 13436 `paintResourceBars` - zadna funkcja o tej nazwie nie istnieje, ten pasek rysuje dzis sheet-sidebar.mjs `paintReserveBar` (250-273); 17261 'the note in vault.mjs' - vault.mjs to fasada bez kodu, macierz pokoj x osoby jest w room-setup.mjs. Lint komentarzy (check comments) czyta tylko scripts/, wiec CSS nie jest trzymany.
- **Scenariusz:** Grep 'function <nazwa>' w scripts/.
- **Skutek:** Komentarze sa tu zrodlem prawdy (CLAUDE.md); nazwa, ktorej nie ma (paintResourceBars), odsyla w pustke.
- **Zalecenie:** Poprawic nazwy plikow/funkcji; rozwazyc rozszerzenie comments-lint o backtickowane nazwy w arkuszach.

### CD-81 [minor] R30: 'lock < kill' prawdziwe z konstrukcji - killCharacter jest tylko w trial-progress.mjs, doklejonym za verdict.mjs

- **Gdzie:** `scripts/tests-tier0.mjs:2550-2555` (obszar: testy tier 0 (werdykt, wyscig dwoch werdyktow); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-1-02)
- **Dowód:** voteText(..., ["verdict.mjs", "trial-progress.mjs"]) skleja pliki w tej kolejnosci; bodyOf(vote, "export async function applyVerdict") bez until czyta do konca; grep: `verdictApplied: true` w verdict.mjs:518 i 1355, `killCharacter(` tylko w trial-progress.mjs:261. Zatem lock (verdict.mjs) < kill (trial-progress.mjs) zawsze, bez wzgledu na kolejnosc w applyVerdict. Komentarz testu (2539-2542) przyznaje, ze od E70 C4 zaden werdykt nie zabija i 'kill' to carryOutSentence.
- **Scenariusz:** Przenies w applyVerdict setTrialProgress({ verdictApplied: true }) na koniec funkcji - asercja `lock < kill` dalej zielona (zostaje tylko druga: verdictRefusal() przed lockiem).
- **Skutek:** Nazwa 'a verdict is locked before it does anything' obiecuje kolejnosc, ktorej test nie mierzy; mierzy tylko, ze odmowa stoi przed lockiem.
- **Zalecenie:** Mierzyc lock wobec pierwszego kroku werdyktu w samym applyVerdict (np. runVerdict( / pierwszego zapisu), cietego fnSource(vote, "applyVerdict"), nie wobec killCharacter z innego pliku.

### CD-82 [minor] R7: 'pole bookmarka, ktorego nic nie zapisuje' sprawdzane jako dowolny klucz obiektu w dowolnym pliku - dla 16 z 46 pol test jest praktycznie pusty

- **Gdzie:** `scripts/tests-tier0.mjs:1443-1453` (obszar: testy tier 0 (Reroll); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-1-03)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/T0-1/r7.mjs (te same regexy co test): reroll.mjs czyta 46 pol bookmark.*; wzorzec `[{,]\s*pole\s*[,}:]` jest spelniony przez dowolny plik modulu, wiec np. room (104 pliki), label (130), at (87), total (62), by (58), trait (32), target (29), actionKey (27), messageId (24), itemId (22) - 16 pol pasuje w >=10 plikach, niezaleznie od tego, czy zapisuje je pisarz bookmarka.
- **Scenariusz:** Usun zapis `actionKey` albo `room` z budowy bookmarka w action-pipeline.mjs - R7 dalej zielony, bo `{ room` i `actionKey:` stoja w dziesiatkach innych plikow.
- **Skutek:** Test pilnuje dokladnie klasy bledu z E12 (bookmark.cleanup), ale dla najczestszych nazw pol nie moze sie nie udac; dla rzadkich (bandIndex, usedFor, authorsCopy) dziala.
- **Zalecenie:** Zawezic 'elsewhere' do pisarzy bookmarka (funkcje rodziny akcji, ktore buduja obiekt bookmarka / rollBookmark), albo czytac klucze z literalu przekazanego do zapisu bookmarka.

### CD-83 [minor] R379 i R553 sklejaja kilka listenerow tego samego zdarzenia w jednej deklaracji w jeden klucz; wiersz drugiego listenera spectator-dead.mjs mowi nieprawde

- **Gdzie:** `scripts/tests-tier0.mjs:10283, 10297-10299, 10182, 11760-11763, 11625; scripts/spectator-dead.mjs:516-522, 457-461` (obszar: tests / census (rule 1, komentarz niezgodny z kodem); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-2-01)
- **Dowód:** R379 sklada klucz HOOK z pliku, deklaracji, zdarzenia i nazwy albo "inline" (10283), a judge robi z wierszy Set (10298), wiec drugi listener o tym samym kluczu nie potrzebuje wiersza. R553 deduplikuje wprost (found.includes, 11762). Proba docs/dev/v2/audit-130/probes/T0-2/hookdup.mjs (regexy EVENTS/TOP z R379 na scripts/*.mjs) daje 4 klucze po 2 listenery: spectator-dead.mjs#registerDeadSpectator#createToken:inline, hover-name.mjs#registerHoverName#updateToken:inline, sheet.mjs#registerSheetTweaks#updateToken:inline, voice-tile.mjs#registerVoiceTile#updateToken:inline. Drugi createToken w spectator-dead.mjs:522 wola onWatcherMade, ktory na primary GM kasuje token (deleteEmbeddedDocuments, :460), a wiersze R379 (10182: "reads, writes nothing ... creates and deletes nothing") i R553 (11625: "the curtain's hook and the Death fade on the dead student's browser") opisuja tylko pierwszy. R432 kluczuje strzalki po numerze i ma dla tego samego listenera poprawny wiersz arrow2 (10475: "deleted, not judged"). Przy okazji: voice-tile ma w R379 dwa wiersze o identycznym kluczu (10186 i 10201), a w R553 tez (11629, 11646) - jeden z nich jest martwy, Set go zjada. Do tego Hooks.on(hook, ...) ze zmiennym zdarzeniem (sheet.mjs:174, petla po createToken/deleteToken) nie widzi zaden z R379, R432, R553 (EVENTS i HOOKS wymagaja literalu; R553 bierze 'computed' tylko w plikach FAMILY).
- **Scenariusz:** 1) Usun jeden z dwoch wierszy voice-tile w R379 (10186 albo 10201) - R379 dalej zielony. 2) Dopisz w registerDeadSpectator trzeci Hooks.on("createToken", t => t.delete()) - R379 i R553 nie zglosza miejsca bez wiersza; zglosi je tylko R432 (arrow3).
- **Skutek:** Census, ktory ma byc zrodlem prawdy o drogach pokoju/sceny i przejsc, deklaruje 'creates and deletes nothing' dla miejsca, ktore kasuje token na primary. Dzis szkoda jest w opisie (listener jest GM-only i nieszkodliwy), ale nowy listener tego samego zdarzenia w juz wymienionej deklaracji przechodzi bez wiersza i werdyktu - dokladnie to, przed czym R472 sie juz zabezpieczyl.
- **Zalecenie:** W R379 numerowac powtorzenia jak R472/R503 ("<key> (2)") albo kluczowac po nazwie handlera/ordynale jak R432; przepisac wiersze spectator-dead createToken w R379 i R553 (drugi listener kasuje token na primary), usunac zdublowany wiersz voice-tile; w komentarzu R379 napisac wprost, ze klucz to droga, nie listener (jak R534/R553), jesli tak ma zostac. Zdarzenie ze zmiennej (Hooks.on(hook, ...)) liczyc jako 'computed' we wszystkich trzech.

### CD-84 [minor] R354: asercja 'grupa przed placeCast' przechodzi trywialnie dla grupy, ktorej nie ma w RESET_STEPS

- **Gdzie:** `scripts/tests-tier0.mjs:13127-13132` (obszar: tests (asercja na -1); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-2-02)
- **Dowód:** const at = key => steps.indexOf(key); for (const key of ["deaths","items","advancement","actions","despair","stashesFound"]) ok(at(key) < at("placeCast"), ...). Dla klucza nieobecnego indexOf daje -1 < 26, wiec ok przechodzi. Druga petla (13133-13135) jest szczelna, bo -1 > placeCast pada. Dzis wszystkie szesc kluczy jest w RESET_STEPS (season-wipe.mjs:446-454), wiec szkody nie ma - luka jest ukryta. Poza tym petla sprawdza tylko 6 z ok. 25 grup przed placeCast (np. motives, rules, assignments, overflow, doors nie).
- **Scenariusz:** Zmien nazwe grupy 'stashesFound' w RESET_STEPS (albo usun ja) - pierwsza petla R354 dalej zielona, choc nie ma juz grupy, ktora ma sie wykonac przed ustawieniem obsady.
- **Skutek:** Test obiecuje 'the cast's tokens go ... after the cast's groups', a mierzy to tylko dla grup, ktore istnieja pod dokladnie ta nazwa; przemianowanie grupy (np. w kolejnym E42) przechodzi cicho.
- **Zalecenie:** ok(at(key) >= 0 && at(key) < at("placeCast")) jak w R113 (12724); rozwazyc wziecie listy grup z rejestru stanu sezonu zamiast recznej szostki.

### CD-85 [minor] Liczby w nazwach, komunikatach i komentarzach testów rozjechały się z tym, co testy sprawdzają (R1252, R1256, R1159, R1157, R1254, R1059)

- **Gdzie:** `scripts/tests-tier0.mjs:21284, 21358 (R1252); 21565 (R1256); 20504 (R1159); 20041-20043 (R1157); 21361 (R1254); 19580 (R1059)` (obszar: testy / komentarze jako źródło prawdy; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-3-02)
- **Dowód:** R1252: nazwa i komunikat mówią '`CHAPTER_END_STEPS` its nine keys' i 'is not E11's nine steps', a oczekiwana lista keys ma dziesięć kluczy, z dodanym 'players' (2.0 line T3, komentarz 21354). R1256: komunikat mówi 'the twenty the reset clears, the lifetimes do not count 20, 11 and 41', a oczekiwane są counts [21, 11, 42] i 21 kluczy season. Komentarze nad listą (21549-21563) mówią 21 i 42. R1159: komentarz '// 8 since E72 C15' stoi przy `callCount: 9`. R1157: nagłówek kończy się na '103 rows', a ALLOW ma dziś 170 wierszy; oczekiwane reasons to U 93, S 44, R 29, D 1, P 1, T 1, G 1. R1254: nazwa i komunikat mówią 'imports no more than config.mjs, utils.mjs, settings.mjs and season-exceptions.mjs', a LEAF (21373) wpuszcza też windows.mjs i window-scale.mjs. R1059: literówka 'filesthe' w nazwie testu.
- **Scenariusz:** Przeczytać wskazane linie i porównać liczby w tekście z wartościami oczekiwanymi w equal() tuż obok.
- **Skutek:** Same asercje są poprawne. Liczby w nazwie lub w komunikacie porażki wprowadzają jednak w błąd tego, kto czyta czerwony wynik albo rejestr R. Według CLAUDE.md komentarz, który przestał zgadzać się z kodem, jest gorszy niż brak komentarza.
- **Zalecenie:** Uaktualnić liczby w nazwie R1252 (R-REGISTRY generuje się z nazw), w komunikatach R1252, R1256 i R1254, w komentarzu R1159 i w nagłówku R1157 (dopisać bieżącą liczbę wierszy), a w R1059 poprawić 'filesthe'. Na przyszłość liczby w komunikatach warto wyliczać z oczekiwanej wartości, jak robi R478 (15224), zamiast je wpisywać.

### CD-86 [minor] R3420: wiersz 'menus' sam dopasowuje oczekiwanie do wyniku i headless nic nie mierzy

- **Gdzie:** `scripts/tests-tier0.mjs:24486, :24499, :24515` (obszar: tests / settings; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-4-01)
- **Dowód:** Oczekiwanie brzmi `menus: read.menus === "not modelled" ? "not modelled" : [[...drpgSettings, false]]`, a liczy się je z wartości faktycznej. Harness nie modeluje game.settings.menus: audit/harness/client-entry.mjs:504 `registerMenu() {}`, a Grep po audit/harness nie znajduje 'menus'. Wychodzi więc zawsze 'not modelled' == 'not modelled'. To ani skip przez needs(), ani pomiar. Część pokrywają odczyty źródła menuCalls i menuRestricted.
- **Scenariusz:** npm run suite headless: R3420 przechodzi niezależnie od tego, co Foundry zarejestrował jako menu (np. drugie menu albo restricted: true w runtime).
- **Skutek:** Headless nie sprawdza menu zarejestrowanych w runtime. Prawdziwy pomiar jest tylko w Foundry (tier 0 na stole).
- **Zalecenie:** Wydzielić wiersz menus do osobnej asercji za needs(env.*) jako probe 'Foundry ma game.settings.menus', albo zamodelować menus w shimie harnessu. Oczekiwanie nie powinno zależeć od odczytu.

### CD-87 [minor] R8060: wiersze, które tylko czegoś zabraniają, przechodzą, gdy klucz zniknie albo zmieni nazwę

- **Gdzie:** `scripts/tests-tier0.mjs:27477 (CORE-37), :27481 (ROLL-29), :27488 (STG-51), :27494 (STG-87), :27516 (TEXT-38), :27519 (r121-R-8), :27514 (r122-A-7)` (obszar: tests / i18n; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-4-02)
- **Dowód:** `at(code, key)` daje undefined dla brakującego klucza, a `!/re/.test(undefined)` jest true, bo regex testuje napis 'undefined'. Te wiersze nie sprawdzają, czy klucz istnieje. r122-A-7 porównuje `/Mastermind/.test(en) === /Mastermind/.test(pl)`, co daje false===false, gdy klucza brak w obu plikach. Przez node sprawdzone, że dziś wszystkie 8 kluczy istnieje w en i pl, więc dziś test mierzy. Słabość jest uśpiona. R8062, R8063, R8064 i R8070 stosują fallback ?? "" albo must(typeof === string) i tej luki nie mają.
- **Scenariusz:** Zmienić nazwę DRPG.Rolls.unexpected w obu plikach lang: R8060 wiersz ROLL-29 nadal przechodzi (parity też przejdzie, bo oba pliki się zgadzają).
- **Skutek:** Zgubienie klucza przy przeróbce tekstu nie zostanie wykryte przez strażnika tego zdania.
- **Zalecenie:** W każdym wierszu R8060 najpierw `typeof at(c, key) === "string"`, albo ogólnie: `at` rzuca dla brakującego klucza (pętla już łapie throw jako błąd wiersza).

### CD-88 [minor] "no localise-or-fallback that can never reach its fallback" czyta stałą listę 11 plików sprzed podziałów E34/E41/E54 i nie widzi żywego przypadku w projects-ui.mjs

- **Gdzie:** `scripts/tests-tier1.mjs:1029-1047; scripts/projects-ui.mjs:1108; scripts/player-status.mjs:554` (obszar: testy / i18n; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-1-02)
- **Dowód:** Komentarz testu mówi "it covers the whole module", ale lista to traps, projects, projects-secrecy, gm-panel, gm-students, gm-campaign, sheet, murder, incident-store, murder-rules, murder-ui. Dwie z tych pozycji to fasady (murder.mjs: 41 linii eksportów; sheet.mjs: rejestracja). `grep -rnE "game\.i18n\.localize\([^)]*\)\s*\|\|" scripts/` (bez testów) daje dwa trafienia poza listą: projects-ui.mjs:1108 `game.i18n.localize(`DRPG.Trap.trigger.${key}`) || def.label` (ten sam klucz DRPG.Trap.trigger, na którym test powstał) i player-status.mjs:554 `localize("DAGGERHEART.GENERAL.hope") || "Hope"`. Klucze DRPG.Trap.trigger.* istnieją dziś dla wszystkich 10 TRAP_TRIGGERS w en i pl, więc przy stole nic się nie psuje. Fallback jest martwy, a test zielony bez czytania tych plików.
- **Scenariusz:** Uruchom test: przechodzi, choć projects-ui.mjs:1108 to dokładnie wzorzec, którego test zakazuje.
- **Skutek:** Nowy wyzwalacz pułapki bez klucza pokaże surowy klucz w oknie projektu, a test tego nie zgłosi. Obietnica "cały moduł" jest fałszywa od podziału projects-ui (wave 1).
- **Zalecenie:** Czytać moduleSources()/otherSources() całe (bez testów), zamiast listy nazw. Usunąć oba martwe `|| fallback`.

### CD-89 [minor] "no module rule decides whether a sheet tab is shown" obiecuje każdą regułę modułu, a czyta tylko danganronpa.css

- **Gdzie:** `scripts/tests-tier1.mjs:1210-1257` (obszar: testy / CSS; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-1-04)
- **Dowód:** Test pobiera tylko /styles/danganronpa.css (19256 z 32668 linii). module.json ładuje 7 arkuszy: base, motion, danganronpa, stained-glass, pixel-icons, components, narrow. Próba docs/dev/v2/audit-130/probes/T1-1/tabpane.mjs puszcza ten sam regex PANE na wszystkie 7: dziś 0 naruszeń w każdym. Regułę `.tab { display: ... }` dopisaną do components.css albo stained-glass.css (oba mają reguły okien i arkusza) test by przepuścił.
- **Scenariusz:** Dopisz `.drpg-x .tab { display: flex }` do styles/components.css: test zostaje zielony.
- **Skutek:** Klasa defektu z 28.08 (pięć widocznych paneli) może wrócić przez inny arkusz bez sygnału.
- **Zalecenie:** Czytać moduleStyles() z kitu (wszystkie arkusze, komentarze wyczyszczone), jak R510 i R548.

### CD-90 [minor] R9255 obiecuje w nazwie odmowe na przegladarce gracza, a jej nie czyta

- **Gdzie:** `scripts/tests-tier1.mjs:70911-70947` (obszar: testy / announce.mjs; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-10-01)
- **Dowód:** Nazwa R9255: '... empty words, no room, a GM as the student and a player's browser are refused'. Odczyt `refused` (70938-70939) zbiera tylko empty, noRoom i noStudent. Galaz `if (!game.user?.isGM) return { refused: "notGm" }` (scripts/announce.mjs:72) nie jest wykonywana. Grep 'notGm' w scripts/tests*.mjs i audit/harness/scenarios: zaden test tej galezi announce nie czyta (jedyne trafienie, 34-case-seal:97, dotyczy innej funkcji).
- **Scenariusz:** Usunac linie 72 announce.mjs: R9255 dalej przechodzi (z czytania kodu, bez proby).
- **Skutek:** Nikt nie pilnuje strazy GM-a w announce, a nazwa testu twierdzi, ze jest pilnowana. To straz na wlasnym kliencie wywolujacego, wiec nie jest to dziura w modelu zaufania, ale obietnica testu jest falszywa.
- **Zalecenie:** Dodac odczyt pod standIn(game, 'user', { isGM: false }) z oczekiwaniem { refused: 'notGm' } albo usunac te slowa z nazwy.

### CD-91 [minor] Dwa testy bez warunku, ze mierzona rzecz w ogole zaszla: R8348 (`anims[0]?.finish()`) i R8874 (`named` moze byc 0)

- **Gdzie:** `scripts/tests-tier1.mjs:69479-69485, 69995-70011` (obszar: testy / fog.mjs, hover-name.mjs; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-10-02)
- **Dowód:** R8348: `try { b.anims[0]?.finish(); }`, a potem oczekiwanie [busy false, zadnego mixu]. Jesli swapInFog nie uruchomi dissolve (motionOff, brak renderera, rzut w try startDissolve -> catch -> finish(), fog.mjs:2417, 2422, 2359-2370), anims jest puste, mix nie powstaje i test daje [false, []] - zielony bez pomiaru. Dzis dissolve rusza (drugi swap ma outgoing C i renderer), wiec test mierzy. Mutant bez try w petli (fog.mjs:2335-2337) dalby ['mix0'], czyli czerwien - z czytania. Nie ma jednak must(anims.length === 1). R8874: must sprawdza tylko docs.length > 0. Gdy `named` == 0, oczekiwanie [0,0,0,0,0,0] spelnia tez kod, ktory nic nie rysuje i nic nie liczy.
- **Scenariusz:** R8348: dowolna zmiana, przez ktora drugi swap idzie na skrot (np. io.renderer zwraca null) - test zostaje zielony. R8874: swiat, w ktorym hoverName nie nazywa zadnego tokenu - test zielony, choc mial mierzyc koszt podpisow.
- **Skutek:** Oba testy pilnuja konkretnych poprawek (r121-F-4, koszt podpisow), ale nie trzymaja wlasnych przeslanek. Ten sam ksztalt co stackShapes z CLAUDE.md.
- **Zalecenie:** R8348: must(b.anims.length === 1, ...) przed finish i finish bez `?.`. R8874: must(named > 0, ...).

### CD-92 [minor] R9338: polska polowa 'in both languages' jest sprawdzana tylko wtedy, gdy przegladarka gra po polsku

- **Gdzie:** `scripts/tests-tier1.mjs:73776-73786` (obszar: testy / config.mjs DESPAIR_CALLS; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-10-03)
- **Dowód:** `ok(game.i18n.lang !== "pl" || (pl && pl.label === "Monokuma Motive"), ...)`. W przebiegu po angielsku (harness, typowy GM) warunek jest prawdziwy z konstrukcji, czyli faktycznie `|| true` (regula 4, ktorej R157 w tym ksztalcie nie lapie). Efekt 'together' czyta sie tylko z angielskiego row.effect. Teraz lang/pl.json DRPG.Config.DESPAIR_CALLS.motive ma label 'Monokuma Motive' i opis klasy (odczyt node), wiec dzis nic nie jest zepsute.
- **Scenariusz:** Zmienic polski label w pl.json: R9338 w angielskim przebiegu przechodzi.
- **Skutek:** Nazwa testu obiecuje oba jezyki, a mierzy jeden.
- **Zalecenie:** Czytac pl.json przez fetch, jak R8925 i R9131, zamiast game.i18n.translations zaleznego od jezyka strony.

### CD-93 [minor] R299: komentarz twierdzi, ze test nigdy nie byl uruchomiony, a 27.11.2026 przebiegl na The Forge i padl - porazka nieopisana w tescie

- **Gdzie:** `scripts/tests-tier1.mjs:15336-15408 (komentarz R299), 15390-15398` (obszar: testy / komentarz niezgodny z pomiarem; pewność: high; stół potrzebny: tak; odczyt: read; źródło: T1-2-01)
- **Dowód:** Komentarz R299: 'THIS TEST RUNS ONLY INSIDE FOUNDRY, and still has not run: at a table it is LIVE-E81-02' oraz przy klauzulach (b) C9, C10, (c), (d), (f) 'NEVER RUN'. Tymczasem docs/dev/v2/F3-forge-PC-2.md:268 (FORGE-09e, 'do triage') wymienia R299 wsrod testow geometrii, ktore na Foundry 14.370 przy 1920x1080 daly inny wynik niz oczekiwany (razem z R474, R476, R1400, R512). Linia 2.0 T4 poprawila po tym samym przebiegu R296, R505 i R508 (git diff 9a92dae9 18aa599c: zmiany w 15086-15110, 16210-16226, 16675-16689, z dopiskami 'At The Forge ... FORGE-09d/09e'), R299 nie zostal dotkniety: ani dopisku o przebiegu, ani rozstrzygniecia, czy to blad modulu, czy oczekiwania testu.
- **Scenariusz:** 1) Przeczytaj komentarz R299 (15390-15398). 2) Przeczytaj F3-forge-PC-2.md:268. 3) git diff 9a92dae9 18aa599c -- scripts/tests-tier1.mjs: brak zmian w 15336-15804.
- **Skutek:** Komentarz jest jedynym zapisem stanu tego testu i mowi, ze nie ma odczytu, a odczyt jest i jest czerwony. Kto przeczyta R299 (albo LIVE-E81-02), uzna geometrie rogu za niezmierzona zamiast 'zmierzona na prawdziwym v14 i niezgodna, nierozstrzygnieta'. To dokladnie wzorzec z CLAUDE.md ('A reason written on a bucket of known failures is not the same as a reason that was checked').
- **Zalecenie:** Dopisac w R299 (jak w R505/R508) przebieg na The Forge 27.11.2026, ktore klauzule padly i z jakimi liczbami (raport FORGE-09e ich nie zachowal - powiedziec to), i przeniesc rozstrzygniecie FORGE-09e do LIVE-E81-02 jako 'czerwony, do triage'. Nie usuwac 'NEVER RUN' bez nowego odczytu - zamienic na 'ran once at The Forge, red, not triaged'.
- **Weryfikacja niezależna:** Potwierdzone: komentarz R299 (tests-tier1.mjs:15390-15398 i klauzule b-d, f) mowi 'still has not run'/'NEVER RUN', a F3-forge-PC-2.md FORGE-09e wymienia R299 z nazwy wsrod testow geometrii z innym wynikiem na 14.370 przy 1920x1080; AUDIT-1.2.42.md poz. 184 (LIVE-E81-02) tez wciaz mowi 'nie biegly jeszcze w przegladarce'. Waga obnizona: to nieaktualny zapis, a sam czerwony wynik jest juz zarejestrowany jako FORGE-09e 'do triage' (i nie wiadomo, ktore klauzule padly), wiec nic nie ginie poza miejscem, w ktorym czytelnik testu go szuka.

### CD-94 [minor] R115: polowa 'swiata' (dom to podlinkowana szkola, nigdy sala rozprawy) jest w harnessie spelniona z definicji

- **Gdzie:** `scripts/tests-tier1.mjs:12320-12322` (obszar: testy / asercja bez danych; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-2-03)
- **Dowód:** equal([R.isTrialScene(school), !R.schoolScene() || school === R.schoolScene()], [false, true]). Harness nie ustawia sceneRoles w swiecie tier 1 (grep sceneRoles w audit/harness: tylko scenariusze 41, 68 i probe 08, nie seed ani 01-runtests), wiec schoolScene() i trialScene() sa null: drugi element to zawsze true, pierwszy zawsze false (isTrialScene bez podlinkowanej sali). Odczyt nie zalezy od homeScene() (rooms.mjs:364-373) w ogole. Brak needs(world...) o podlinkowana szkole; zrodlowa polowa testu (pierwsze dwie linie homeScene, kolejnosc w openRoomSetupDialog) mierzy naprawde.
- **Scenariusz:** node run-tests.mjs --tier 1 --only R115 w audit/harness przechodzi niezaleznie od tego, co zwraca homeScene() przy braku rol (z czytania; bez proby mutanta).
- **Skutek:** Nazwa obiecuje 'the school linked as the school is home over the active scene and the one on screen'; headless to zdanie jest mierzone tylko na zrodle. Male, bo tier 2 'a school linked as the school ...' i scenariusz 41 b czytaja to na dokumentach.
- **Zalecenie:** Albo zbudowac w tescie role na plain objects (jak R114) i zapytac homeScene z podstawionym sceneRoles, albo dodac wiersz WORLD 'linkedSchool' i needs(world.atLeast('linkedSchool')) przed odczytem swiata, zeby skip byl widoczny.

### CD-95 [minor] Trzy tytuły testów (R-registry) obiecują stopkę Season setup / checklisty, której testy już nie mierzą - wręcz mierzą przeciwieństwo

- **Gdzie:** `scripts/tests-tier1.mjs:22157 (R3532), 22636 (R3533), 22832 (R3584); docs/dev/R-REGISTRY.md:1130,1131,1159` (obszar: testy / nazwy; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-3-01)
- **Dowód:** R3532: tytuł 'openSeasonSetup's footer has a destructive `reset` named by DRPG.Season.resetTitle', a asercja (22183-22184) sprawdza `${seasonResetPart()}` w ciele okna (komentarz 22182: 'E101 (changed on purpose): out of the footer'); DRPG.Season.resetTitle nie jest czytany. R3533: tytuł 'its footer is Save, Reset the season (destructive) and Cancel', a oczekiwane footer [true,false,false,true] (22664) mówi: destructive reset NIE ma. R3584: tytuł 'with Pre-season checks (secondary) and Close in its footer; Pre-season checks opens runPreSessionChecks's window and the checklist comes back after it', a oczekiwane footer [[close,close]], checks null, asked [tylko checklista] (22894-22902), a R4052 (21794) żąda, by runPreSessionChecks nie istniał. Te same stany mierzą też R4055 (21836-21838: reset w ramce w ciele, brak 'reset' w stopce) i R4052 (footer checklisty bez Pre-season) - dublowanie pomiarów pod różnymi R przy sprzecznych opisach.
- **Scenariusz:** Przeczytać nazwę R3533/R3584 w R-REGISTRY.md i oczekiwane wartości w equal() tych testów.
- **Skutek:** Rejestr R jest źródłem, po którym audyt i commity szukają, co test obiecuje; trzy wiersze twierdzą coś odwrotnego do zachowania modułu po E101. Ktoś szukający 'czy stopka ma Reset' dostanie fałszywą odpowiedź. Same asercje są poprawne.
- **Zalecenie:** Przepisać tytuły R3532/R3533/R3584 na stan po E101 (reset w ramce w ciele - R4055; checklista bez Pre-season - R4052), zregenerować R-REGISTRY (`node tools/registry.mjs --write`); ewentualnie usunąć z R3532 klucz 'footer', który dubluje R4055.

### CD-96 [minor] R815 i R832 obiecują w nazwie zachowanie, którego od MURDER-03 nie ma; ich przypadki 'czekanie świadka' i 'sfałszowany voice.applied' niczego nie mierzą, a cały kod czekania świadka w voice.mjs jest martwy

- **Gdzie:** `scripts/tests-tier1.mjs:27304 (R815), 27406-27445, 27554 (R832), 27629-27670; scripts/voice.mjs:1112-1127, 1296-1302` (obszar: testy / głos (voice.mjs); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-4-01)
- **Dowód:** Od 2.0 line T1 MURDER-03 deathVoiceGone zwraca true dla każdej śmierci (null tylko na zimno, gdy obsada nie jest wczytana; voice.mjs:1296-1302). W placeVoices pętla świadków robi `continue`, gdy `row.gone !== false` (1117), a wiersz poległego ma gone równe true albo null (rowOf 1006-1014, jedyne wywołanie przy 1028). Dlatego `waits` jest zawsze pustą mapą i nigdy nie dochodzi do gałęzi świadków w sendInPasses (2339-2342), do czekania w answerWhoAmI (843), do waitApplied ani do WITNESS_WAIT_MS (236). Testy tak to zresztą odczytują: R815 'a witness' oczekuje waits {}, 'the passes' wysyła wszystkie 5 pokojów od razu ('forged: 5' to tylko liczba pierwszych wysyłek), wynik bez odpowiedzi ofiary jest identyczny jak z odpowiedzią; w R832 'the waits' {} i oba przypadki 'inside the wait' dają ten sam wynik. Mimo to nazwy R815 i R832 (także ich wiersze w docs/dev/R-REGISTRY.md:441, 458) nadal mówią, że martwy uczeń 'keeps the voice of the room they lie in until the incident ends, the body is found...' oraz że świadek jest wysyłany 'only after the victim's own answer or 1500 ms'. Sfałszowany voice.applied od świadka z userId ofiary był testowany tylko tutaj (grep onVoiceSocket w testach i scenariuszach). Kod nadal jest bezpieczny z konstrukcji, bo onVoiceSocket bierze senderId (voice.mjs:781), ale ten przypadek niczego już nie sprawdza. Komentarz w voiceRowFor ('Until A9's trigger the victim's row wins', ok. 1310-1316) też opisuje stan sprzed MURDER-03.
- **Scenariusz:** 1) Przeczytaj deathVoiceGone (voice.mjs:1292-1303): poza gałęzią zimną zawsze `return true`. 2) placeVoices:1117: poległy z gone true albo null robi `continue`, więc waits.set (1127) jest nieosiągalne. 3) W R815 'the passes' usuń wywołanie podrobionego onVoiceSocket (27427): wynik się nie zmienia, bo forged liczy log po pierwszym przebiegu, a przebieg i tak wysłał wszystkich.
- **Skutek:** Czytelnik rejestru i testu uwierzy, że pokój ofiary jest trzymany do wyzwalacza A9 i że okno 1500 ms świadka jest pilnowane. Oba twierdzenia są fałszywe. Martwa gałąź (waits, witnessMs, waitApplied, witness pass) zostaje w kodzie i jest 'testowana' bez efektu. Gdyby ktoś przywrócił trzymanie pokoju, przypadek sfałszowanego pakietu przeszedłby niezależnie od tego, co robi kod.
- **Zalecenie:** Przepisać nazwy R815/R832 (i wiersze rejestru przez `node tools/registry.mjs --write`) na zachowanie po MURDER-03. Usunąć przypadki 'forged' i 'no answer' albo zastąpić je testem jednostkowym ledgera/onVoiceSocket ze sfałszowanym userId. Decyzja właściciela: usunąć martwą ścieżkę czekania świadka (waits, WITNESS_WAIT_MS, gałąź świadków sendInPasses, victims w answerWhoAmI) albo opisać ją jako zachowaną celowo na powrót A9. Poprawić komentarz voiceRowFor.
- **Weryfikacja niezależna:** Potwierdzone z czytania: deathVoiceGone (voice.mjs:1292-1302) poza galezia zimna zwraca zawsze true, petla swiadkow pomija `row.gone !== false` (1117), wiec waits jest zawsze puste, a nazwy R815/R832 opisuja zachowanie sprzed MURDER-03. Waga obnizona do minor: zachowanie przy stole jest zamierzone, martwy kod niczego nie wystawia (waitApplied zyje tylko w martwej galezi, onVoiceSocket bierze senderId), a przypadki 'forged'/'no answer' nie pilnuja juz niczego zywego. Zostawiam ten wpis jako szerszy (testy, rejestr, R832); przy poprawce dolaczyc liste pieciu komentarzy z G-voice-1-02.

### CD-97 [minor] Stan stołu sprawdzany przez must() zamiast odstawienia albo podstawienia: fałszywa czerwień przy runTests() na prawdziwym stole

- **Gdzie:** `scripts/tests-tier1.mjs:25325 (R619); 31799, 31841, 31896, 31931, 31971, 32006, 32059, 32107, 32160 (R1065, R1066, R8650-R8656, R8830)` (obszar: testy / kontrakt (reguła 2); pewność: high; stół potrzebny: tak; odczyt: read; źródło: T1-4-03)
- **Dowód:** R619 robi `must(get.call(settings, MODULE_ID, "friskForce") === true, ...)`, czyli wymaga ustawienia świata friskForce = true. Na stole, gdzie GM wyłączył wymuszenie po odmowie, test pada, choć moduł działa poprawnie. Ten sam test i tak podstawia getter na false dla trzeciego okna (25314-25316), więc mógłby podstawić też true. Dziewięć testów okna GM-a robi `must(!A.gmMessengerWindow(), "... close it")`: GM, który odpala game.drpg.runTests() z otwartym oknem wiadomości, dostaje tyle czerwonych wyników. W tests-kit nie ma sondy world.* na wartość ustawienia (world: atLeast, ownedByPlayer, moduleActive, settingRegistered; tests-kit.mjs:862-883).
- **Scenariusz:** Na stole: wyłącz friskForce w ustawieniach DRPG albo otwórz okno wiadomości GM-a, potem uruchom game.drpg.runTests(). R619 albo testy okna GM-a padają jako 'failed'.
- **Skutek:** Na prawdziwym stole 'failed' przestaje znaczyć błąd modułu. CLAUDE.md wymaga failed = 0, a tu wynik zależy od tego, jak stół jest ustawiony. W harnessie jest zielono.
- **Zalecenie:** R619: podstawiać getter friskForce=true dla okien 1, 2 i 4, tak jak dla okna 3 podstawia false. Testy okna GM-a: zamykać okno na starcie i otwierać je z powrotem w finally, albo dodać sondę env.* w kit.

### CD-98 [minor] Ten sam blok spisu tooltipów skopiowany w 9 testach

- **Gdzie:** `scripts/tests-tier1.mjs:29193-29251 (R4751), 29252-29328 (R4752), 29329-29390 (R4753), 29391-29441 (R4754), 29442-29556 (R4755), 29557-29576 (R6351), 29577-29599 (R6352), 29600-29639 (R6353), 29713-29735 (R4761)` (obszar: testy / jakość; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-4-05)
- **Dowód:** Każdy z tych testów ma własne kopie: fetch en/pl, words(), mapy src z must(>500), fits() z limitem 23 słów, tipPlacementSelfCheck, HELPERS/helperWrites i filtra bad. Różnią się tylko tabelą TIPS, liczbą kluczy i drobnostkami (R6353: viaSelect). Liczby kluczy są splecione między testami (R4753: 38 + 4, licząc klucze R6352; R4754: 28 + 12 + 2 + 1, licząc R6353), więc zmiana w jednym wymaga ręcznej zmiany w innym.
- **Scenariusz:** Zmiana limitu słów albo reguły fits wymaga 9 identycznych edycji. Przeoczenie jednej daje rozjazd między rodzinami.
- **Skutek:** Ryzyko rozjazdu reguł między rodzinami. Sam pomiar jest poprawny.
- **Zalecenie:** Przenieść ciało do helpera w tests-tips.mjs (np. `tipCensus(TIPS, { family, count, extra })`) i zostawić w testach same tabele.

### CD-99 [minor] R6405 i R6914 mierza to samo (cleanup.mjs report/free i destroyTools/listOf) pod dwoma numerami

- **Gdzie:** `scripts/tests-tier1.mjs:41869-41885 (R6914), scripts/tests-tier1.mjs:41940-41966 (R6405)` (obszar: testy - duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-6-01)
- **Dowód:** Oba czytaja fnSource(cleanup, 'report'), 'resolveCleanup', 'resolveTransformRoad', 'destroyTools' i asertuja: report przyjmuje free=false i rozgalezia sie na nim, obaj wolajacy przekazuja free, destroyTools nie laczy recznie ', ' i wola listOf (te same regexy /destroyed\.join\(", "\)/ i /items: foundry\.utils\.escapeHTML\(destroyed\.join/). R6914 dodaje tylko Loot.itemQuoted, R6405 tylko liczbe wywolan (2) i roadTakesFree. Z czytania kodu; brak proby.
- **Scenariusz:** Zmiana report() lub destroyTools zawsze czerwieni oba testy naraz.
- **Skutek:** Dwa R-numery na jeden pomiar: przy zmianie trzeba poprawic dwa testy, a rejestr sugeruje dwa niezalezne pomiary. Nic nie jest niezmierzone.
- **Zalecenie:** Scalic: zostawic R6405 (mocniejszy na report) z dopisana asercja itemQuoted z R6914, R6914 oznaczyc w rejestrze jako wchloniety (numer nie wraca do puli).

### CD-100 [minor] R1332: oczekiwana wartosc foundryTools liczona z odczytu - brak launchera ('missing') przechodzi

- **Gdzie:** `scripts/tests-tier1.mjs:45587-45588, 45621, 45629` (obszar: testy - tautologia w galezi; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-6-02)
- **Dowód:** drawn.foundryTools = ftools ? [by(ftools), classed(ftools)] : (getSetting(foundryToolWindows) === false ? 'off' : 'missing'); oczekiwanie: foundryTools: ftools ? ['launcher', []] : drawn.foundryTools. Gdy launchera nie ma, obie strony to ta sama wartosc - takze 'missing', ktora oznacza blad (ustawienie wlaczone, a launcher nie zbudowany). Wtedy tez frames: drawn.frames.map(() => 'frame') przy pustej liscie i must(drawn.frames.length === 2 || !ftools) nie sprawdzaja ramek. foundry-windows.mjs:155-163 buduje launcher na GM przy wlaczonym ustawieniu, wiec w zwyklym przebiegu galaz z ftools jest ta mierzona. Z czytania; brak proby.
- **Scenariusz:** Mutacja: registerFoundryWindows przestaje wolac buildLauncher() przy wlaczonym ustawieniu -> R1332 nadal zielony (foundryTools 'missing' === 'missing', frames [] === []).
- **Skutek:** Czesc testu (launcher Foundry tools i ramki na kicie) nie mierzy nic dokladnie w przypadku, ktory ma wykryc. Lagodzi to inny test: tests-tier1.mjs:16923-16939 czyta istnienie #drpg-foundry-tools.
- **Zalecenie:** Oczekiwac 'off' tylko gdy getSetting(...) === false, a w przeciwnym razie zawsze ['launcher', []] (wtedy 'missing' czerwieni); ramki: must(drawn.frames.length === 2) gdy ustawienie wlaczone.

### CD-101 [minor] R3576 i R3577 tna blok 'E105 FT, BATCH 3' do konca pliku, a za nim stoi juz sekcja THE TOKEN HUD

- **Gdzie:** `scripts/tests-tier1.mjs:55148, 55196; styles/danganronpa.css:18454, 19060` (obszar: testy / ciecie zrodla (regula 3 kontraktu); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-7-01)
- **Dowód:** bodyOf(raw, "E105 FT, BATCH 3") bez until/length czyta do konca pliku (tests-kit.mjs bodyOf: end = text.length). Opis R3576 mowi 'one block at the file's end', ale od 1.2.120 (linia H) za blokiem jest sekcja 'THE TOKEN HUD' (danganronpa.css:19060 do 19256, 33 reguly). Asercja `clean` (brak !important i literalow kolorow) obejmuje wiec przypadkiem takze HUD tokena; dzis przechodzi (jedyne '!important' i '#e4ded8' sa w komentarzach). R3577 `mine` takze zawiera reguly HUD. Odczyt: --only R3576 --only R3577 zielone na oryginale.
- **Scenariusz:** 1) Dopisac w sekcji THE TOKEN HUD regule z !important (np. w ramach budzetu css) albo literal koloru. 2) node run-tests.mjs --tier 1 --only R3576 -> czerwony z komunikatem o bloku batch 3, choc blok batch 3 sie nie zmienil.
- **Skutek:** Falszywie przypisana czerwien (lub ukryte zalozenie, ze HUD tokena tez nie ma literalow); opis testu niezgodny ze stanem pliku.
- **Zalecenie:** bodyOf(raw, "E105 FT, BATCH 3", { until: "THE TOKEN HUD (1.2.120" }) w obu testach i poprawka 'at the file's end' w tytule R3576.

### CD-102 [minor] R1494 konczy sie FAIL, a nie skipem, gdy testy uruchamia GM niebedacy glownym

- **Gdzie:** `scripts/tests-tier1.mjs:50852 (takze poza porcja: 18328, 74603)` (obszar: testy / kontrakt (skip jako fakt srodowiska); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-7-02)
- **Dowód:** must(isPrimaryGm() && typeof SA.flagsHeldNow === "function", "this GM is not the primary ..."). must() dopisuje porazke i rzuca Precondition (tests-kit.mjs:133-137). To fakt srodowiska, dla ktorego kit ma probe env.primaryGm (tests-kit.mjs:744), uzywany przez 16 testow tier 1, np. R1496 w tej porcji (52617). runTests sprawdza tylko game.user.isGM (tests.mjs:127), wiec drugi GM przy stole moze uruchomic tiers 0-1. W harnessie (GM glowny) test przechodzi (--only R1494: ok).
- **Scenariusz:** Stol z dwoma GM-ami; drugi (nie glowny) wpisuje game.drpg.runTests() -> R1494 FAIL 'this GM is not the primary'.
- **Skutek:** Czerwien niezwiazana z kodem przy uruchomieniu przez drugiego GM-a; tez sklejenie dwoch warunkow (srodowisko i eksport) w jednym must.
- **Zalecenie:** needs(env.primaryGm(), ...) na poczatku, a must() tylko dla eksportu flagsHeldNow; to samo w 18328 i 74603.

### CD-103 [minor] Tytul R1406 twierdzi, ze Monokuma Legacy zostawia tosty Foundry bez zmian, a od E105 batch 3 Legacy je ubiera

- **Gdzie:** `scripts/tests-tier1.mjs:49152; styles/danganronpa.css:18478-18493` (obszar: testy / opis niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-7-03)
- **Dowód:** Tytul R1406: 'Monokuma Legacy leaves Foundry's toasts as they are'. danganronpa.css:18478 i 18490-18493 daje body.drpg-theme-monokuma-legacy #notifications .notification tlo i lewy brzeg wg poziomu; R3576 (FT-33 toasts, Legacy) wlasnie to sprawdza. R1406 czyta pod Legacy tylko polozenie listy (position/after), wiec przechodzi, ale jego zdanie jest falszywe.
- **Scenariusz:** Przeczytac tytul R1406 i regule danganronpa.css:18478.
- **Skutek:** Komentarz/tytul testu klamie o zachowaniu; czytelnik moze uznac zmiane tostow pod Legacy za regresje.
- **Zalecenie:** Zmienic tytul na 'under Monokuma Legacy the list keeps Foundry's placement (its toasts' dress is R3576's FT-33)'.

### CD-104 [minor] Powielone pomocniki i jeden powielony pomiar w testach CSS i arkusza

- **Gdzie:** `scripts/tests-tier1.mjs:48005-48048 i 48151-48186 (R1373, R1580); 54301-54307, 54359-54365, 54400-54406 (R2017, R3451, R3480); 52127-52141 vs 51695-51711 (R1447 vs R1484)` (obszar: testy / duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-7-05)
- **Dowód:** R1373 i R1580 kopiuja slowo w slowo THEMES, RED, custom, expand i reading (rozwijanie var() po kaskadzie); R1444 ma trzeci wariant resolve. R2017, R3451 i R3480 buduja identyczna atrape silnika GM store (createGmStoreEngine z tymi samymi 14 polami). Czesc Party R1447 (student, GM/wlasciciel/inny gracz: value, filled, toggles, numbers) jest podzbiorem odczytu R1484 dla studenta.
- **Scenariusz:** Porownac wskazane zakresy.
- **Skutek:** Poprawka w jednym czytniku kaskady (np. obsluga fallbacku var) nie trafi do drugiego; ten sam pomiar Party pod dwoma R.
- **Zalecenie:** Wyniesc rozwijanie var() i atrape silnika GM store do tests-kit.mjs; z R1447 usunac czesc Party albo odeslac do R1484.

### CD-105 [minor] R7404 obiecuje 'none `a.name`' w szesciu pickerach, a mierzy tylko, ze kazdy plik zawiera gdziekolwiek jedno nameAsSeen(

- **Gdzie:** `scripts/tests-tier1.mjs:63317-63339` (obszar: tests / promises more than it measures; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-9-02)
- **Dowód:** Tytul i komentarz: 'the six pickers of a room's people draw `nameAsSeen`, none `a.name`' oraz 'the six pickers' red is their `a.name`, which this reads as gone'. Petla robi tylko drawn[file] = src.includes("nameAsSeen(") na calym pliku; nieobecnosci a.name nikt nie czyta, a mapa `files` ma wartosc "choosePalm" dla palm.mjs, ktora nigdy nie jest uzyta (slad po zamierzonym ciecia fnSource). Grep: action-tail.mjs 4x nameAsSeen i 3x <x>.name, handover.mjs 2/1, call-pickers.mjs 1/3, monocub.mjs 1/34 - jeden nameAsSeen w pliku wystarcza, by test byl zielony niezaleznie od reszty pickerow. Obecne a.name w call-pickers.mjs:294 (pickMonocub) i monocub.mjs:1425 (projekty) to nie pickery osob w pokoju, wiec dzis nie widze przecieku - ale test by go nie zobaczyl.
- **Scenariusz:** Dopisac w action-tail.mjs drugi picker osob w pokoju z label: a.name - R7404 zostaje zielony, bo plik dalej zawiera 'nameAsSeen('.
- **Skutek:** Maska zabojcy (owner-115 item 1b) to sekret; regres, w ktorym nowy albo przerobiony picker wraca do a.name, przeszedlby przez test, ktory nazwa twierdzi, ze go pilnuje.
- **Zalecenie:** Ciac kazdy picker przez fnSource (mapa `files` juz na to wskazuje) i asertowac w nim nameAsSeen( oraz brak label: a.name / ${a.name}; albo zmienic tytul na to, co naprawde mierzy.

### CD-106 [minor] lightsOnOne zwraca 'row' przeczytany po tym, jak jego wlasny finally usunal ten wiersz - polowa 'the row after the lights' w tescie T1 DAY-04 jest prawdziwa z konstrukcji

- **Gdzie:** `scripts/tests-tier2.mjs:4200-4212 (helper); uzycie: scripts/tests-tier2.mjs:121072-121074` (obszar: testy tier 2 / helper; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-1-01)
- **Dowód:** W finally: `await S.pendingMurderStore.dropMany(ids.filter(k => S.pendingMurderStore.has(k)))` gdzie ids zawiera killer.id; po finally `return { ..., row: S.pendingMurderStore.get(killer.id) ?? null }` - zawsze null. Test 'T1 DAY-04 - a declaration outlives a reload at the lights' question' asercja `equal(stableJson([out.atWindow.map(...), out.row]), stableJson([[[true, null, true]], null]))`, a jego komentarz mowi 'then the row after the lights (dropped once judged)'. Doc helpera obiecuje 'the row after'.
- **Scenariusz:** Mutant w eclipse.mjs, ktory po osadzie nie usuwa wiersza pendingMurderStore zabojcy: drugi element asercji dalej null (usuwa go helper), test przechodzi.
- **Skutek:** Regula 'usuwac zgloszenie dopiero po osadzie' (DAY-04) jest w tym tescie mierzona tylko w polowie 'przed'. Polowe 'po' pilnuja inne testy dla wierszy betrayal (np. 7871, 7978), wiec ryzyko ograniczone.
- **Zalecenie:** Czytac wiersz przed sprzataniem w finally (np. zapisac `rowAfter` zaraz po endEclipse) i zwracac to; albo usunac `row` z odpowiedzi helpera i z asercji.

### CD-107 [minor] CTRL-55: 'settles the card' mierzone regexem po zrodle, a 'the roller is whispered once' jednym nacisnieciem

- **Gdzie:** `scripts/tests-tier2.mjs:9333-9360` (obszar: testy tier 2 / sila asercji; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-1-02)
- **Dowód:** Test woła ruleReshape raz i liczy szepty (oczekuje 1). Blad z CTRL-55 to 'Approve stayed and whispered the roller again at every press' - przy jednym wywolaniu licznik 1 nie odroznia stanu sprzed poprawki. Osadzenie karty (to, co zapobiega kolejnym naciskom) czytane jest tylko jako `/if \(applied === "gone"\) return settled(...)/.test(fnSource(src, "ruleApproveReshape"))` - linia istnieje w messenger-app.mjs:1410, ale zachowanie przycisku nie jest uruchomione.
- **Scenariusz:** Zmienic kolejnosc/ksztalt linii w ruleApproveReshape (np. `if ("gone" === applied)`) - test czerwony bez zmiany zachowania; usunac osadzenie w innym miejscu sciezki przycisku - test zielony.
- **Skutek:** Test nazwany behawioralnie mierzy tekst zrodla; refaktor daje falszywy alarm, a regresja poza ta linia przejdzie.
- **Zalecenie:** Narysowac karte z przyciskiem (jak wireCallActions w focusedGazeFixture) i nacisnac Approve dwa razy: czytac settled i liczbe szeptow po drugim nacisnieciu.

### CD-108 [minor] Martwe sprzatanie sladow: t.delete() na zamrozonych refach z remnantsOn rzuca TypeError, ktory catch polyka

- **Gdzie:** `scripts/tests-tier2.mjs:88066 (E15-T3 Contribution), 90317 (E16-T30); ten sam wzorzec poza porcja m.in. 7619, 19733, 41036, 56968, 69688, 120872 (niesprawdzane pojedynczo)` (obszar: testy tier 2 / sprzatanie; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-10-03)
- **Dowód:** remnants.mjs remnantsOn -> traceRefsOf -> traceRef (remnants.mjs:3375-3386) zwraca Object.freeze({ key, id, sceneId, parent, x, y, ..., document }) - bez metody delete. W obu testach `for (const t of left()) { try { await t.delete(); } catch {} }`, gdzie left() to remnantsOn(...).filter(...), wiec kazde wywolanie to 't.delete is not a function', polkniete. Sasiednie testy robia to poprawnie: t.document?.delete() (88012, 90401) albo R.dropRemnantSecret + token.delete (85996). Slady (token i wiersz ledgera) zostaja do runnerowego restore(snap): snap.remnants i ustawienia sa przywracane, wiec swiat wraca i worldDump nie krzyczy - dlatego to nie wychodzi w CI. Weryfikacja z czytania kodu, bez proby.
- **Scenariusz:** Uruchomic E15-T3 'a Contribution to an indirect murder...' i obejrzec, ze po jego finally slad z subject == nazwa projektu nadal stoi na scenie (do restore runnera).
- **Skutek:** Sprzatanie testu jest fikcja; test zostawia slad nastepnym krokom wewnatrz tego samego scenariusza i zalezy od restore runnera. Poza runnerem (np. przy wywolaniu testu z konsoli) slad zostaje w swiecie.
- **Zalecenie:** Zamienic na `await t.document?.delete()` plus R.dropRemnantSecret / removeRemnant(t), jak w 85996 i 90401; ewentualnie regula w scripts/tests-lint.mjs na `.delete()` wywolane na elemencie remnantsOn.

### CD-109 [minor] E51-T21 nie mierzy juz tego, co obiecuje: liczba '1 character changed' nie moze dzis wyjsc 2, a galaz ciszy nigdy sie nie wykonuje

- **Gdzie:** `scripts/tests-tier2.mjs:95831-95873; scripts/gm-students.mjs:906-970` (obszar: testy / Students window (gm-students.mjs applyAliveStates); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-11-01)
- **Dowód:** Nazwa: 'one student moved from dead to Monocub and silenced in one pass is "1 character changed"'. Od E72 C6 stan 'monocub' wysyla tylko zaproszenie (offerMonocub, gm-students.mjs:947), wiec isMonocub(actor) jest false i warunek ciszy (gm-students.mjs:967 'if (isMonocub(actor) && "silenced" in want ...') nie wchodzi - komentarz modulu sam to mowi (D 165). Do tego 'changed' to Set (gm-students.mjs:906), wiec jeden wiersz nigdy nie da 2, nawet gdyby obie galezie poszly. Test oczekuje [1, false, false, ...] (CHANGED ON PURPOSE), czyli sprawdza tylko, ze jeden wiersz to 1 - przypadek pierwotnego bledu (S10-60: stan + cisza liczone jako dwa) jest nieosiagalny, a nowego zachowania (zaproszenie w cubStore) test nie czyta.
- **Scenariusz:** Czytanie: applyAliveStates({id:{state:'monocub',silenced:true}}) -> offerMonocub -> isMonocub false -> galaz ciszy pominieta; changed.size = 1 z definicji Set.
- **Skutek:** Test ma zielony wynik pod nazwa, ktora obiecuje pomiar podwojnego liczenia i ciszy; regresja w ciszy Monocuba (np. setSilenced w zlym miejscu) albo brak zaproszenia nie bylaby widoczna. Funkcja drobna (tekst toastu), stad minor.
- **Zalecenie:** Przepisac fixture: student juz bedacy Monocubem (setMonocub lub wiersz cubStore) i w jednym przebiegu zmiana stanu + ciszy tam, gdzie to dzis mozliwe; albo zmienic nazwe na to, co mierzy, i dodac odczyt cubStore.get(id)?.invite (zaproszenie wyslane) zamiast obietnicy 'silenced'.

### CD-110 [minor] r121-R-2: polowa testu o dwoch cyfrach nigdy sie nie wykonuje - warunek max >= 12 przy ustawieniu ograniczonym do 10, galaz else ustawia read.digits = true

- **Gdzie:** `scripts/tests-tier2.mjs:117541-117550` (obszar: testy / Room setup; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-13-01)
- **Dowód:** Test 'Room setup's token count typed through a redraw lands as typed' obiecuje w nazwie: 'two digits typed over a count with a redraw between them write the number'. Ta czesc jest za `if (max >= 12)`, a w przeciwnym razie `read.digits = true`. `SearchTokens.max` (search-tokens.mjs:69-73) to `searchMax(base, ...)` <= base = ustawienie searchTokensPerRoom, zarejestrowane z `range: { min: 0, max: 10 }` (settings.mjs:1624-1632), domyslnie ROOMS.searchTokensPerRoom = 3 (config.mjs:675); harness go nie zmienia (grep po audit/harness/lib). Zatem max >= 12 nie zachodzi ani w harnessie, ani przy stole o zakresie ustawienia; druga polowa jest martwa i prawdziwa z konstrukcji (wzorzec zakazany przez regule 4 kontraktu: wartosc oczekiwana wpisana w galezi). Komentarz testu cytuje blad audytu '10 over 3 wrote 8' - 10 miesci sie w zakresie, ale test zada 12.
- **Scenariusz:** cd audit/harness && node run-tests.mjs --tier 2 --only "r121-R-2" przejdzie; w kodzie testu read.digits zawsze = true, bo max = 3.
- **Skutek:** Regresja w scalaniu dwucyfrowej liczby przez redraw (oryginalny blad '10 nad 3 zapisuje 8') nie zostalaby wykryta, a test raportuje zielone dla calej obietnicy.
- **Zalecenie:** Celowac w 10 (np. start 3, wpisac '1', redraw, '10') i warunek max >= 10, albo ustawic searchTokensPerRoom na 10 na czas testu (z przywroceniem); gdy warunek nie zachodzi - needs(env/world probe) albo must(...), nie read.digits = true.

### CD-111 [minor] CTRL-80/REFR-63: polowa 'Silence now' mierzy stala - przycisk jest wylaczony na sztywno, a redraw trackera po wyciszeniu nie jest asertowany

- **Gdzie:** `scripts/tests-tier2.mjs:10155-10210 (test '1.2.122 CTRL-80 REFR-63 REFR-38'); scripts/murder-ui.mjs:850` (obszar: testy / nazwa obiecuje wiecej; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-2-01)
- **Dowód:** murder-ui.mjs:850 `const silenceNow = () => false;` (od 2.0 T1 MURDER-03), wiec `silenceShown()` jest zawsze false. Test oczekuje {silenceAtOpen:false, silenceAfter:false} (10208) - obie wartosci sa prawdziwe niezaleznie od kodu sygnatury regionu. Linia 10195 `await until(() => drawn().length === 1 && drawn()[0] !== first, 3000)` nie jest asertowana, wiec REFR-63 ('tracker drawn again without its button') nie jest mierzony wcale. Realnie mierzy tylko CTRL-80 (toolNamed). Nazwa testu nadal obiecuje 'once another GM's Silence now has moved the voice the tracker is drawn again without its button'.
- **Scenariusz:** Zmien w kopii murder-ui.mjs sygnature trackera (883), by nie reagowala na nic po zapisie silencedDead - test dalej zielony, bo silenceAfter jest false z definicji.
- **Skutek:** Liczba 'passed' liczy pomiar odswiezenia trackera, ktorego nie ma. Galaz `action === "silence"` (murder-ui.mjs:940) i opcja `silence` w incidentButtons (703-707) sa martwe, a test to maskuje.
- **Zalecenie:** Albo zmienic nazwe i komentarz na to, co zostalo (CTRL-80: narzedzie nazwane na otwartym trackerze, plus 'Silence now nigdy nie rysowany'), albo asertowac redraw innym zapisem (np. ok(until(...))). Rozwazyc usuniecie martwej galezi silence w murder-ui.mjs albo opisanie jej jako API zostawionego celowo.

### CD-112 [minor] Nazwa testu S0-MASKLEFT przeczy jego asercji o drodze 'victim alive'

- **Gdzie:** `scripts/tests-tier2.mjs:10212 (nazwa) vs 10260-10261, 10285-10286` (obszar: testy / nazwa vs pomiar; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-2-02)
- **Dowód:** Nazwa: '...: a masked fight the GM ends with the victim alive, and one closed after the kill, leave no mask, no masked token and no mute, and tell the killer's player'. Asercja: alive: { row: true, masked: true, muted: true, told: null } - maska zostaje (D2-06, komentarz 10222-10223 i 10260). Ten sam tytul na poczatku mowi '(since 2.0 line T1 D2-06: not while the victim lives)', wiec jest wewnetrznie sprzeczny.
- **Scenariusz:** Przeczytac nazwe i oczekiwany obiekt na 10285-10289.
- **Skutek:** Ktos szukajacy w rejestrze/raporcie testu 'maska schodzi, gdy GM konczy walke z zywa ofiara' znajdzie test, ktory mierzy dokladnie odwrotnie. W tym repo nazwa testu jest zrodlem prawdy przy audycie.
- **Zalecenie:** Przepisac tytul: 'a masked fight the GM ends with the victim alive keeps the mask; one closed after the kill leaves no mask...'.

### CD-113 [minor] "a Fear on a neutral roll feeds the right Monokuma" liczy oczekiwany wynik funkcja modulu (readDuality), ktora czyta tez sama nagroda - przy zepsutym odczycie Fear test przechodzi jako 'nic nie nakarmiono'; komentarz o 'prawdziwym stole' nieaktualny od E58 L1

- **Gdzie:** `scripts/tests-tier2.mjs:28053-28087` (obszar: testy / Despair z rzutow; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-3-01)
- **Dowód:** Test rzuca neutralRoll z faces {hope:3, fear:9}, potem: `const feared = Boolean(readDuality(message)?.withFear); const expected = before.map(([id, n]) => [id, id === mono.id && feared ? n + 1 : n]);` i equal(pools(), expected). readDuality pochodzi z despair-award.mjs, a nagroda czyta ten sam readDuality (despair-award.mjs:30 `const outcome = readDuality(message);`, definicja :287). Gdy readDuality zwroci withFear false (blad odczytu) albo skrypt kosci nie zadziala, nagroda nic nie da, expected = before i test przechodzi. Komentarz (28060-28061) mowi 'at a real table they fall as they fall, and a Hope there measures only that nothing was fed', ale od E58 L1 kit ustawia kosci __forceRoll takze na prawdziwym Foundry (tests-kit.mjs:333-345 `scriptDice`, runner tests.mjs:560), wiec galaz Hope powinna byc martwa wszedzie - jest tylko furtka.
- **Scenariusz:** Mutacja w kopii: readDuality zwraca zawsze { withFear: false } -> nagroda nie karmi puli, test zielony. (Proby nie uruchomiono.)
- **Skutek:** Test, ktory ma pilnowac, ze Fear na rzucie bez mowcy karmi wlasciwego Monokume, nie wykrywa regresji odczytu dualnosci ani zepsutego skryptu kosci; oczekiwanie jest liczone ta sama funkcja co kod.
- **Zalecenie:** Zamiast warunku: must(feared, 'the forced 3/9 did not read as Fear') albo equal(feared, true, ...) i stale expected z +1 dla mono; zaktualizowac komentarz o kosciach na stole (E58 L1).

### CD-114 [minor] Opisy/nazwy obiecuja wiecej niz test mierzy: 'dwoch GM-ow' / 'inny GM' to w praktyce sam primary, a CORE-30 mierzy trzy z czterech okien

- **Gdzie:** `scripts/tests-tier2.mjs:24494-24541, 27929-27977, 24746-24823, 20387-20470` (obszar: testy / dwoch GM-ow, opisy testow; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-3-02)
- **Dowód:** (a) 'Grant all asked of the primary GM is decided there once' (24494): komentarz 'another GM's request reach one queue', a 'prosba innego GM-a' to `ask(game.user.id, ...)` - G.judge z nadawca rownym samemu primary (24530). (b) 'an Observe card's pick ... after another GM's' (27929): 'two GMs' picks at once' to `Promise.all([F.pickOf(rid, near), F.pickOf(rid, far)])` (27961), a F.pickOf to B.askObservePick (tests-tier2.mjs:2290-2291), ktore na primary idzie droga lokalna `observePickOnPrimary(asked, game.user.id)` (bridge-asks.mjs:773-777) - obie 'od GM-ow' sa od tego samego uzytkownika, bez pakietu observe.pick od drugiego GM-a przez straze mostu. Wyscig na wspolnej funkcji jest zmierzony, droga drugiego GM-a nie. (c) CORE-30 (24746): nazwa 'the four explainers ... follow what they print while they stand open ... the Projects window the reader's projects', a dla Projects jest tylko `read.projects = typeof bodyOfWindow('projects') === 'string'` (24812) - komentarz przyznaje 'opened and closed with no change'. (d) '1.2.121 the lights veil only a killer they can still open, and lift one they cancel before they judge the next' (20387): od 2.0 T1 EXP-PL-02 oczekiwane zdarzenia to tylko ['first:told','second:told'] (20467) - zaden zabojca nie jest zaslaniany ani zdejmowany (pierwszy odrzucony przez GM-a, drugi skasowany przez pokoj: eclipse.mjs:1105 'nobody'), wiec czesc nazwy o kolejnosci zdjecia nic juz nie mierzy (pozytywna zaslona przez prawdziwe endEclipse jest w innych testach, np. tests-tier2.mjs:120372).
- **Scenariusz:** Czytanie testow; brak proby.
- **Skutek:** Czytelnik rejestru/nazwy uzna, ze droga drugiego GM-a (pakiet roll.grant / observe.pick od GM-a niebedacego primary) jest pokryta tymi testami - nie jest; analogicznie CORE-30 nie pilnuje odswiezania okna Projects. Scenariusze 62-investigation / 61-gmstore-case moga pokrywac czesc realnie, ale nie te testy.
- **Zalecenie:** Albo poprawic opisy (np. 'two picks on the primary at once'), albo dodac wariant z standInUser jako drugim GM-em i pakietem przez G.judge z jego id (jak DESP-22 w 22588). W CORE-30 zawezic nazwe do trzech okien albo zmierzyc zmiane w Projects. W 1.2.121 skrocic nazwe do tego, co zostalo ('never a killer the room or the GM cancels, both told').

### CD-115 [minor] Trzy testy mierzą mniej, niż obiecuje ich nazwa lub komentarz

- **Gdzie:** `scripts/tests-tier2.mjs:35113-35117; 36307-36308 z 36358-36361; 35901-35920` (obszar: testy - osłabione asercje; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-4-01)
- **Dowód:** (a) 'a misleading trail ... the GMs' copy reads the roll against its threshold' (35079): próg jest wyłuskany regexem /vs (\d+)/ z tej samej karty GM-ów i sprawdzane jest tylko, że ta sama karta zawiera '≥ N'. W cleanup.mjs:2012-2014 obie liczby pochodzą z jednej zmiennej `threshold`, więc asercja jest prawdziwa dla dowolnej wartości progu (np. progu złego pasma) - mierzy format, nie próg; liczby z CLEANUP.actions.misleadingTrail test nie porównuje. (b) 'planned Truth Bullet holds every field' (36301): komentarz mówi, że oddany Truth Bullet jest czytany 'name, its answer key's real type, visibility, Faint, tied, words, analysis, note', a kod czyta tylko { name, real, vis, note } - Faint, tied, words i analysis oddanego przedmiotu nie są sprawdzane (sprawdzane są tylko w formularzu okna). (c) 'E97 C6: a case node's name, mode and inputs ... are saved' (35873): oczekiwanie `inputs: ticked ? [ticked] : []` - gdy Mapa nie narysuje żadnego pola wejścia, połowa 'inputs' przechodzi pusto.
- **Scenariusz:** (a) zmienić w cleanup.mjs threshold karty GM-ów na inny niż zdawany (np. próg z pasma despair) - test dalej zielony, bo porównuje kartę ze sobą. (b) usunąć przenoszenie faint/tied w gm-items.mjs bulletFromForm przy fill z planu - ta część testu nie zauważy (o ile inny test tego nie trzyma). (c) świat bez innych węzłów rozdziału - brak checkboxa, test zielony.
- **Skutek:** Niewielki: (a) dotyczy treści karty GM-ów (nie zapisu danych), (b) i (c) to dodatkowe pola planera. Ale komentarze w tym repo są źródłem prawdy o pomiarach, a (b) twierdzi o pomiarze, którego nie ma.
- **Zalecenie:** (a) porównać threshold z wartością wyliczoną z CLEANUP (lub z tym, co resolveStageSix zwraca) zamiast z samą kartą. (b) dopisać faint/tied/text/analysis do seen.given albo poprawić komentarz. (c) must(box, ...) zamiast warunkowego oczekiwania.

### CD-116 [minor] Oczekiwanie testu liczone ta sama regula co implementacja; polowa 'Prep przed morderstwem' niemierzona w swiecie z cialem

- **Gdzie:** `scripts/tests-tier2.mjs:40070-40119` (obszar: tests / slabe asercje; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-5-01)
- **Dowód:** Test liczy expected = (phase !== 'dailyLife' || hadBody) ? After : Before, gdzie hadBody = settings.bodyDiscovery() || settings.bodyFoundSinceTrial?.(). use-items.mjs:874-887 `discardRemnantType` ma dokladnie te sama galaz `if (bodyDiscovery() || bodyFoundSinceTrial()) return remnantTypeAfter`. Blad w bodyFoundSinceTrial (np. zawsze true) daje 'resolution' w Daily Life po obu stronach - zielone. W swiecie, gdzie cialo znaleziono w tym rozdziale, wszystkie trzy fazy oczekuja 'resolution' i 'Prep' nie jest mierzony wcale; `?.()` dodatkowo cicho zamienia brak funkcji na undefined. Podobnie 42371-42444: `equal(tied, running)` z running czytanym ze swiata - runner wola endMurder po kazdym tescie (tests.mjs:582), wiec running jest zawsze false i pozytywna polowa nazwy ('anything left during an incident') nigdy sie nie wykonuje (pokryta osobno przez CASE-74, 10094).
- **Scenariusz:** Mutacja w kopii: bodyFoundSinceTrial zwraca true - test pozostaje zielony (wniosek z czytania, bez proby).
- **Skutek:** Test reguly odrzucenia zepsutego przedmiotu nie odroznia regresji predykatu ciala od poprawnego zachowania.
- **Zalecenie:** Ustawic stan ciala jawnie (np. w withGmStoreWorld albo przez zapis i przywrocenie bodyDiscovery) i porownac z literalami: Daily Life bez ciala -> 'prep', z cialem -> 'resolution'. W 42371 otworzyc incydent w tescie (jak 40981) zamiast czytac swiat.

### CD-117 [minor] Testy tier 2, ktorych nazwa obiecuje zachowanie, a mierza regex po zrodle albo jedna galaz

- **Gdzie:** `scripts/tests-tier2.mjs:47355-47373, 47696-47758, 47123-47154, 43906-43949, 41704-41727` (obszar: tests / nazwa obiecuje wiecej; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-5-03)
- **Dowód:** 47355 'the curtain is recut when the tab comes back' = jeden regex `addEventListener("visibilitychange"` po glass.mjs; przejdzie, gdy cialo handlera (glass.mjs:3865-3867, `if (!document.hidden && themeOn()) schedule()`) zostanie oprozone. 47696 'the blocks stack ... and go back on a desk' wola `applyNarrowLayout()` bez argumentu, wiec napedza tylko galaz srodowiska (jsdom 1024 px -> stack), a 'go back on a desk' robi sam finally testu (homes[i].append) - restoreDesk nie jest wolany; druga czesc to regexy /marginTop/, /#scene-controls/. Oba zachowania napedza juz tier 1 (tests-tier1.mjs:3162-3213, applyNarrowLayout(false/true)). 47123 to grep `state.victimId` w tier 2. 43906 w nazwie 'pressed or the valve's', mierzy tylko karte z `auto: true`. 41704 'cancelling it is free' - nic nie jest liczone (brak aktora i zasobu).
- **Scenariusz:** W kopii: zamienic handler visibilitychange na `() => {}` - 47355 zielony (z czytania).
- **Skutek:** Liczba zielonych testow sugeruje pokrycie zachowan, ktore te testy nie mierza; testy tylko czytajace zrodlo zajmuja tier 2 (wolny, piszacy).
- **Zalecenie:** 47355: zasymulowac hidden/visible i sprawdzic, ze schedule/rebuild ruszyl (licznik counters()); 47696: usunac (duplikat tier 1) albo napedzic applyNarrowLayout(true) i (false) i sprawdzic powrot bez recznego append; dopasowac nazwy 43906 i 41704 do tego, co mierza.

### CD-118 [minor] Komentarz w tescie przeczy CLAUDE.md o `-=key` na v14

- **Gdzie:** `scripts/tests-tier2.mjs:38177-38180 (oraz 44330, 44384, 44901, 45008)` (obszar: tests / komentarz niezgodny; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-5-05)
- **Dowód:** 38177: '`-=key` does nothing in this Foundry without a forced replacement, so a fixture that "cleaned up" that way would leave the world dirty'. CLAUDE.md (LIVE-E30-01, odczyt 16.11.2026 na 14.370): '-=key in an update does delete ... The module's older notes said it removes nothing; that was not what 14.370 did'. Cztery komentarze przy przywracaniu ownership mowia 'a deletion under ownership removes nothing on v14' - CALIBRATION mierzyla tylko flagi aktora i tokenu ('other fields not read'), wiec to twierdzenie niezmierzone podane jak fakt.
- **Scenariusz:** -
- **Skutek:** Repo traktuje komentarze jako zrodlo prawdy o pomiarach; ten zapis utrwala obalona teze.
- **Zalecenie:** 38177: przepisac na 'R152 odrzuca -=key; usuwamy forcedDeletion()/unsetFlag albo zapisujemy false'; przy ownership dopisac 'niezmierzone (LIVE-E30-01 czytal tylko flagi)'.

### CD-119 [minor] Test naprawy w oknie Students 'AND THE BULLETS STAY' mierzy tautologie: ok(Array.isArray(bulletsOf(victim)))

- **Gdzie:** `scripts/tests-tier2.mjs:56458-56461` (obszar: testy / dane gracza (inwentarz przy naprawie smierci); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-6-01)
- **Dowód:** Komentarz obiecuje 'AND THE BULLETS STAY. This is the half the window's own header promises: moves the two flags and nothing else'. Asercja to ok(Array.isArray(bulletsOf(victim)), 'the bullets could not be read'). bulletsOf = itemsInCategory = actor.items.filter(...) (truth-bullets.mjs:326-328, inventory.mjs:1397-1399) - zawsze tablica, takze pusta i takze gdy naprawa skasowala wszystkie Truth Bullets. Brak liczenia przed/po, brak fixture'a z bulletem. Grep po testach applyAliveStates (tests-grid.mjs:760, tests-tier2.mjs:7452, 7507, 22052, 22168) nie pokazal innego testu liczacego przedmioty po 'dead' z listy.
- **Scenariusz:** Mutacja w kopii: w gm-students.mjs applyAliveStates po makeKnown(actor) dopisac kasowanie bulletsOf(actor) - test 'a repair moves somebody to dead without announcing a death' dalej przechodzi (z czytania: Array.isArray nie zalezy od zawartosci).
- **Skutek:** Obietnica F16 (naprawa z dropdownu zachowuje torbe) nie jest pilnowana przez test, ktory jej deklaruje; regresja kasujaca dowody gracza przeszlaby zielono.
- **Zalecenie:** Dac ofierze bullet (createTruthBullet) przed naprawa i porownac liczbe/id bulletsOf przed i po (equal), jak inne testy 'keepBullets'.

### CD-120 [minor] Komentarz i komunikaty testu Tamper klamia po E64: mowia o Sanity, ktorej zwykly Tamper juz nie pobiera

- **Gdzie:** `scripts/tests-tier2.mjs:50817-50822, 50919-50925` (obszar: testy / komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-6-03)
- **Dowód:** Naglowek: '"health": ... the GM charges the Sanity itself, exactly as every packet used to'; komentarz przy przypadku 'health': 'Charged one mark as the fallback, then handed one back for the critical'; komunikat equal: 'a forged price claim did not pay the GM-side Sanity', a oczekiwanie to stress == 2 (bez zmian). Kod: od E64 zwykly Tamper kosztuje akcje (cleanup.mjs `tamperPriceSkip` 1388, `chargeUnclaimed` 1206/1272), co sam test mowi w srodku (50889-50891). Asercje mierza poprawnie, tylko opis jest stary.
- **Scenariusz:** Przeczytac 50817-50822 i 50919-50925 obok 50889-50891 oraz cleanup.mjs:1388.
- **Skutek:** Komunikat porazki wskaze zla przyczyne (Sanity zamiast akcji); w tym repo komentarz jest zrodlem prawdy o pomiarze.
- **Zalecenie:** Przepisac naglowek, komentarz 'health' i komunikat na akcje (chargeUnclaimed), jak zrobiono dla przypadku 'stress'.

### CD-121 [minor] Nazwa i komentarz testu 'a GM who is not the primary announces no body and is told whose it is' mowia odwrotnie niz asercja (od E128 oczekuje 0 komunikatow)

- **Gdzie:** `scripts/tests-tier2.mjs:70265-70371; scripts/body.mjs:205-215` (obszar: testy / komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-8-01)
- **Dowód:** Asercja 70368 oczekuje warned.filter(line => line.includes(other.name)).length === 0, a nota 70362-70367 mowi, ze od E128 drugi pelny GM przekazuje ogloszenie do glownego (body.mjs sentToPrimary, 165/175) i 'nobody is told the announcement is the primary's'. Nazwa testu nadal obiecuje 'is told whose it is', a naglowek 70267-70281 opisuje stan sprzed E128 ('how often this GM was told the primary's name'). Komentarz w body.mjs:205-215 ('another GM is told whose the announcement is. Refused rather than sent on to the primary') takze opisuje stary projekt i wskazuje ten test z nazwy - podczas gdy discoverBody na 165 wysyla do glownego.
- **Scenariusz:** Przeczytac 70265 (nazwa), 70368 (oczekiwane 0) i body.mjs:162-176 wobec 205-215.
- **Skutek:** Ktos szukajacy testu na 'drugi GM dostaje komunikat, czyje to ogloszenie' znajdzie test, ktory pilnuje czegos przeciwnego; komentarz w body.mjs klamie o zachowaniu dla pelnego GM-a. Sam pomiar jest prawdziwy (nic nie stemplowane lokalnie, druga polowa na glownym czyta stempel).
- **Zalecenie:** Zmienic nazwe (np. '... announces no body on its own browser and relays it') i naglowek testu; poprawic komentarz body.mjs:205-215, zostawiajac zdanie o Assistant GM (discoveryHere). Nazwa testu jest kluczem w skip-baseline i --only - przy zmianie poprawic odwolania (body.mjs:215).

### CD-122 [minor] 'the dead channel opens when the body is found': polowa asercji jest stala (deathVoiceGone zawsze true od T1 MURDER-03), a nazwa i naglowek obiecuja zaleznosc od odkrycia ciala

- **Gdzie:** `scripts/tests-tier2.mjs:69201-69247; scripts/voice.mjs:1292-1302` (obszar: testy / test mierzacy mniej niz obiecuje; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-8-02)
- **Dowód:** voice.mjs deathVoiceGone przy hydrated: true zwraca bezwarunkowo true (1301). Test podaje facts z hydrated: true (69219), wiec drugi element kazdego odczytu jest stala; oczekiwane [[false, true], [true, true]] (69234). Jedyna zmienna to deathAnnounced. Naglowek (69203-69210) nadal mowi 'keeps its voice in the room until something makes it known' i 'the discovery is the only thing that changes between the two readings', a nazwa - ze kanal otwiera sie przy znalezieniu ciala; tylko jednolinijkowa nota 69233 mowi o zmianie.
- **Scenariusz:** Z czytania voice.mjs:1292-1302: przy hydrated: true funkcja nie czyta facts, wiec druga pozycja odczytu 'before' i 'after' jest true niezaleznie od odkrycia; zmienia sie tylko deathAnnounced. Mutanta nie uruchamialem.
- **Skutek:** Test wyglada na straznika 'glos zmarlego wraca po odkryciu', a mierzy tylko deathAnnounced. Regresja, w ktorej deathVoiceGone znow zalezy od odkrycia, zostalaby zlapana (before stanie sie false), ale nazwa wprowadza w blad co do tego, co modul robi.
- **Zalecenie:** Przemianowac na test deathAnnounced ('a found body makes a kept death known') i opisac deathVoiceGone jako stale true od smierci, albo przeniesc pozycje voice do testu MURDER-03.

### CD-123 [minor] 'the scan at ready ages a forged message by Foundry's creation stamp' nie sprawdza, ze timestamp zostal cofniety - na prawdziwym Foundry moze nic nie mierzyc

- **Gdzie:** `scripts/tests-tier2.mjs:68065-68109` (obszar: testy / pomiar zalezny od srodowiska bez straznika; pewność: high; stół potrzebny: tak; odczyt: read; źródło: T2-8-04)
- **Dowód:** Test tworzy wiadomosc z timestamp: from - 2 dni (68090-68091) i sprawdza tylko, ze _stats.createdTime jest liczba (68095). Komentarz 68071-68074 sam mowi, ze serwer, ktory nadpisze timestamp, 'traces the message either way' - wtedy sheet-audit.mjs:2770 przeszedlby takze ze stara logika (czytanie timestamp). Harness zachowuje timestamp klienta (cluster.mjs applyOp), wiec tam test mierzy; local gate uruchamia tier 2 na prawdziwym v14, gdzie to LIVE-E33-10 i nie jest sprawdzone.
- **Scenariusz:** Na serwerze, ktory przepisuje timestamp na czas serwera: przywrocic w sheet-audit.mjs:2770 odczyt message.timestamp - test nadal zielony.
- **Skutek:** Zielony wynik w local gate moze nie byc pomiarem poprawki r2-G1 (m2); zasada 'measure, then say' z CLAUDE.md.
- **Zalecenie:** Dodac must(Number(message.timestamp) < from - 24 * 60 * 60_000, 'the server rewrote the timestamp - this would measure nothing') albo probe env.* w kicie i needs().

### CD-124 [minor] A10-7: liczba adresatow karty Find Passage porownana sama ze soba

- **Gdzie:** `scripts/tests-tier2.mjs:77827-77829` (obszar: testy / pomiar, prywatnosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-9-02)
- **Dowód:** Oczekiwanie buduje czwarty element obu wierszy z cards[0]?.[3] - czyli z odczytu. Dla pierwszej karty to tautologia, dla drugiej tylko 'tyle samo co pierwsza'. Komunikat obiecuje: 'the find names a room or reaches another number of people'. resolvePassageSearch whisperuje do wlascicieli + GM-ow (scripts/passages-gm.mjs:2608-2613); gdyby obie karty szly do wszystkich graczy, test by przeszedl.
- **Scenariusz:** Mutacja: w passages-gm.mjs:2612 whisper: people.map(u => u.id) - oba wiersze nadal rowne cards[0][3].
- **Skutek:** Wyciek karty znaleziska przejscia (sekret) do innych graczy nie jest pilnowany przez ten test, choc jego opis to obiecuje.
- **Zalecenie:** Porownac z liczba wyliczona z fixture: wlasciciele Hany + GM-owie (np. new Set([...owners, ...gms]).size).

### CD-125 [minor] Oczekiwane wartosci brane z odczytu: pochodzenie wiersza wylomu (E15-T13) i itemId celu naprawy (E15-T15)

- **Gdzie:** `scripts/tests-tier2.mjs:79506 (E15-T13), 80012 (E15-T15)` (obszar: testy / tautologia; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-9-03)
- **Dowód:** E15-T13: row.origin oczekiwany jako { by: 'project', projectId: read.cut[1].row[2].projectId, builderId: read.cut[1].row[2].builderId } - oba id porownane same ze soba, mierzy sie tylko 'by' i obecnosc kluczy. E15-T12 robi to dobrze przez read.ids (79140-79141). E15-T15: { preset: 'repairItem', room: null, itemId: target?.itemId ?? '?' } - itemId porownany sam ze soba (powinno byc crowbar.id).
- **Scenariusz:** Wiersz wylomu z origin.projectId innego projektu albo builderId innego ucznia przechodzi E15-T13.
- **Skutek:** Wiersz sezonowego magazynu wskazujacy zly projekt/budowniczego nie jest wykrywany tym testem (Reroll i sprzatanie po projekcie opieraja sie na origin.projectId). Dla naprawy skutek posrednio pilnuje 'repaired' (lom naprawiony), wiec tam to nit.
- **Zalecenie:** Zapisac projectId i hana.id do out.ids w E15-T13 i porownac jak w E15-T12; w E15-T15 oczekiwac itemId: crowbar.id.

### CD-126 [minor] E68 C11: element 'the reason's words' karty odmowy mierzy tylko nazwe projektu

- **Gdzie:** `scripts/tests-tier2.mjs:79255` (obszar: testy / slaby pomiar; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-9-04)
- **Dowód:** words.includes(escapeHTML(format('DRPG.Passage.card.notBuilt', { name: 'SUITE E68 D023 Secret Passage', why: '' })).slice(0, 30)). Po en.json szablon to '{name} is finished, but its secret passage could not be opened: {why}', wiec 30 znakow to 'SUITE E68 D023 Secret Passage ' (sama nazwa + spacja); po pl.json 'Projekt SUITE E68 D023 Secret ' - tez tylko nazwa. Kazda karta z nazwa projektu przechodzi.
- **Scenariusz:** Karta repick z innym zdaniem (np. bez powodu) nadal daje true.
- **Skutek:** Brak slow powodu na karcie GM-ow nie jest wykrywany; komunikat testu obiecuje 'the reason's words'.
- **Zalecenie:** Ciac po nazwie, np. czesc szablonu miedzy {name} a {why}, albo porownac z format(..., { why: <powod z odmowy> }).

### CD-127 [minor] E91 C2: komentarz opisuje odmowe przez otwarcie Class Trial, a test robi z ucznia Monocuba; 'Read' wymienia Hope i Sanity, a asercja czyta tylko akcje

- **Gdzie:** `scripts/tests-tier2.mjs:77836-77895` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-9-05)
- **Dowód:** Komentarz (77841-77844): 'the Class Trial opens as the walls gone over card is made ... so the primary refuses (the Class Trial is in session)' oraz 'Read: [actions, Hope, Sanity's stress]'. Kod: w preCreateChatMessage z 'dice-roll' ustawia student.setFlag(FLAGS.monocub, true) (77872), wiec odmowa to passages-gm.mjs:2555 'that action is not open to that character now', nie trialLocked; backWhole porownuje tylko element [0] (akcje).
- **Scenariusz:** Czytanie testu i passages-gm.mjs:2555, 2375.
- **Skutek:** W tym repo komentarz jest zrodlem prawdy o pomiarze; czytelnik sadzi, ze droga Class Trial jest pokryta, a nie jest (inna galaz odmowy). Pomiar zwrotu ceny jest poprawny.
- **Zalecenie:** Poprawic komentarz (Monocub ustawiony przy kostkach) albo zrobic drugi przypadek z faktycznym przejsciem w Class Trial; doprecyzowac 'Read'.

### CD-128 [minor] judge() rozstrzyga skip przed zlapana porazka: test, ktory polknal nieudane ok(), a potem trafil na falszywa sonde env.*, wychodzi jako skip, nie fail

- **Gdzie:** `scripts/tests-kit.mjs:465-467` (obszar: tests-kit / kontrakt testu (regula 1-2); pewność: high; stół potrzebny: nie; odczyt: read; źródło: TX-1-01)
- **Dowód:** Kolejnosc w judge(): `if (err instanceof Skipped) return skip` stoi przed `if (!err && ctx.failures.length) return fail(...caught it...)`. Skipped z needs() nie czysci ctx.failures, ale te nie sa juz czytane. KIT_SELF_TESTS (508-560) nie ma przypadku 'zlapana porazka, potem skip'. Z czytania kodu; brak proby (kitu nie da sie zaimportowac w Node - settings.mjs).
- **Scenariusz:** Test: try { ok(false, 'x') } catch {}; needs(env.layout(), '...'). Headless/bez layoutu: wynik 'skip' z powodem srodowiska, mimo ze asercja padla i zostala polknieta.
- **Skutek:** Nieudana asercja moze zostac zgloszona w kolorze, na ktory nikt nie patrzy. Headless lagodzi to skip-baseline.json (nowy skip jest czerwony w 01-runtests); przy stole (brak baseline) nie.
- **Zalecenie:** W judge() sprawdzac ctx.failures.length przed galezia Skipped (porazka zlapana przez test = fail niezaleznie od pozniejszego skipu) i dodac taki przypadek do KIT_SELF_TESTS (R154).

### CD-129 [minor] Czytniki *Fetch rodzin i arkuszy CSS nie sprawdzaja res.ok - brakujacy plik czyta sie jako tekst 'Not Found', a straz 'pusty tekst' nigdy nie strzela

- **Gdzie:** `scripts/tests-kit.mjs:1840-1842, 1888-1890, 1936-1938, 1984-1986, 2032-2034, 2080-2082, 2128-2130 (glassFetch ... sheetFetch); 1012-1019 moduleStyles; 1060-1066 styleCascade` (obszar: tests-kit / czytanie zrodla; pewność: high; stół potrzebny: nie; odczyt: read; źródło: TX-1-02)
- **Dowód:** Kazdy *Fetch robi fetch(...).then(lfText) bez res.ok; *Text odrzuca tylko `typeof !== string || !length`. Harness na brakujacy plik odpowiada { ok:false, status:404, text: 'Not Found' } (audit/harness/client-entry.mjs:263, 278), Foundry stroną HTML 404 - oba niepuste. Dla porownania moduleSources (960-961) i bridgeTables.served (1439-1441) sprawdzaja res.ok. 21 wywolan *Fetch() w plikach tierow (grep: tier0 3, tier1 16, tier2 2).
- **Scenariusz:** Zmienic nazwe np. glass-blocks.mjs bez aktualizacji GLASS_FAMILY: glassFetch() zwraca tekst z 'Not Found' w miejscu pliku, must() nie pada, negatywne asercje (ok(!/bug/.test(text))) przechodza.
- **Skutek:** Dokladnie ten blad, przed ktorym bodyOf chroni (S14-21): czytnik czyta nic i negatywne asercje sa zielone. Wymaga zmiany listy plikow bez aktualizacji rodziny, wiec rzadkie.
- **Zalecenie:** W *Fetch i w moduleStyles/styleCascade: must(res.ok, `${file} is not served (HTTP ${res.status})`) jak w bridgeTables; najlepiej jeden wspolny served(file).

### CD-130 [minor] Siatka incydentu: komentarze licza niezmienniki zle (16 i 14, jest 17), a tabela INVARIANTS 'jak nazywa je porazka' nie jest czytana nigdzie

- **Gdzie:** `scripts/tests-grid.mjs:6 ('sixteen invariants'), 181-200 (INVARIANTS, 'The fourteen questions, as a failure names them', I1-I17), 1669 (linia porazki uzywa tylko f.inv), 1741 (export { GRID, CASES, INVARIANTS })` (obszar: jakosc testow / komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: TX-2-03)
- **Dowód:** INVARIANTS ma 17 wpisow (I1..I17). runCase buduje komunikat z kodu 'I<n> at step ...' i nie siega po opis; Grep po scripts/, tools/, audit/harness: jedyny import pliku to tests-tier2.mjs:22 `import { GRID }` - CASES i INVARIANTS nie sa importowane nigdzie (takze dynamicznie).
- **Scenariusz:** Grep 'tests-grid' w repo; przeczytac runCase (1666-1671).
- **Skutek:** Komentarz, ktory w tym repo jest zrodlem prawdy, podaje dwie rozne i obie zle liczby; obiecuje, ze porazka nazywa niezmiennik opisem, a nazywa tylko kodem - czytelnik czerwonego przypadku musi szukac opisu recznie. Dwa martwe eksporty.
- **Zalecenie:** Poprawic liczby na 17; albo dopisac opis INVARIANTS[inv] do linii porazki (wtedy komentarz staje sie prawdziwy), albo zmienic komentarz; usunac CASES/INVARIANTS z eksportu lub uzyc ich (np. w narzedziu raportu).

### CD-131 [minor] guardArmGmYes zuzywa 'tak' GM-a przed ostatnimi odmowami; naglowek twierdzi, ze straze zmieniajace stan sa pytane ostatnie

- **Gdzie:** `scripts/bridge-guards.mjs:109-113, 1150-1160; scripts/bridge-runs-records.mjs:594-604; scripts/call-gm.mjs:731-734` (obszar: most / Calls (komentarz niezgodny z kodem + przypadek brzegowy); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: A-bridge-1-01)
- **Dowód:** Naglowek (109-113): 'two do, and each is asked last in its list for that reason ... guardArmGmYes takes the GM's yes'. W armPaidByPlayer kolejnosc to ...guardArmBuyerHope, guardArmGmYes, guardArmLiving (594), a po strazach gmMeansWrite jeszcze raz sprawdza Hope i moze odmowic (599-604). guardArmGmYes usuwa yes z callYeses i wpisuje do takenYeses (1154-1157) zanim guardArmLiving/ponowny odczyt Hope odmowi. Potem endSentOn: forgetCallYes zwraca 'taken' -> karta konczy sie jako rozstrzygnieta (endAskCard z tekstem decyzji), choc Call nie zostal uzbrojony. Komentarz przy 1110-1112 przyznaje 'before guardArmLiving, which stays last', wiec sprzecznosc jest miedzy dwoma komentarzami tego samego pliku. Z czytania kodu; brak proby.
- **Scenariusz:** 1) Gracz prosi o Experience/Ultimate na wlasna postac; GM daje 'tak' (yesOnPrimary). 2) Miedzy osadem guardArmBuyerHope a zaplata Hope gracza spada (inny zapis, osadzony w kolejce audytu) albo postac jest martwa dla GM-ow (cialo nieodnalezione). 3) Arm odrzucony ('notEnoughHope' / 'cannotNow'), ale 'tak' zuzyte i oznaczone jako taken; karta GM-ow mowi, ze rozstrzygnieto, gracz musi pytac od nowa.
- **Skutek:** Rzadko: zuzyte 'tak' bez uzbrojenia i karta GM-ow mowiaca nieprawde o wyniku; plus naglowek, ktory klamie o regule kolejnosci (w tym repo komentarz jest zrodlem prawdy).
- **Zalecenie:** Albo poprawic naglowek (guardArmGmYes jest przedostatni; guardArmLiving i ponowny odczyt Hope moga odmowic po nim), albo przy odmowie po guardArmGmYes oddac 'tak' (przywrocic do callYeses i usunac z takenYeses).

### CD-132 [minor] caseMark pisany jako caly obiekt z lokalnej kopii: rownolegly zapis drugiego GM-a moze zgubic tiesSettledAt i cofnac decyzje 'not tied'

- **Gdzie:** `scripts/gm-stores.mjs:2318-2321 (markCase), 2345-2352 (markUpgrade na kazdym GM-ie), 2365-2368, 2429-2434 (settleTieStates), 3363` (obszar: dwoch GM-ow, utrata danych; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-1-01)
- **Dowód:** markCase robi setSetting(caseMark, { ...caseMark(), ...patch }) - ustawienie swiata (settings.mjs:2262, scope world) zapisywane w calosci z kopii tej przegladarki. Pisza je: markUpgrade na kazdym GM-ie po hydracji (gdy jego claim jest wczesniejszy albo znaku nie ma), markCaseSince i pierwszy settleTieStates na glownym, backupCase na dowolnym GM-ie. Gdy dwa zapisy sie mina, pozniejszy niesie stara kopie i kasuje pola pierwszego. Utrata since i upgradedAt sama sie leczy przy nastepnym ladowaniu; utrata tiesSettledAt/tiesSettledBefore nie: nastepny ladunek glownego bierze cut = swoja chwile (linia 2425), wiec kazde 'not tied' zapisane przed tym ladowaniem staje sie null, a komentarz przy settleTieStates sam mowi, ze nastepna smierc wiaze je wtedy ze zbrodnia. Z czytania kodu; brak proby (wymaga dwoch przegladarek ladujacych w tej samej sekundzie).
- **Scenariusz:** Nowy swiat, dwoch GM-ow laduje go po raz pierwszy prawie naraz: A (glowny) pisze upgradedAt, potem tiesSettledAt/tiesSettledBefore; B, ktorego kopia caseMark jeszcze nie ma znaku A, pisze { upgradedAt } i jego zapis dociera po A. Sesja: GM zaznacza kilka sladow 'not tied'. Nastepne ladowanie glownego: tiesSettledAt brak -> cut = teraz -> te slady wracaja do null.
- **Skutek:** Rzadkie (okno rzedu sekundy przy pierwszym ladowaniu swiata albo Back up drugiego GM-a w chwili ladowania glownego), ale cicha utrata decyzji GM-a o sladach; nikt nie jest o tym informowany.
- **Zalecenie:** Czytac caseMark tuz przed zapisem nie wystarczy (kopia jest lokalna); albo trzymac tiesSettledAt/tiesSettledBefore w GM store (record ze stemplem na pole, synchronizowany), albo pisac znaki w osobnych ustawieniach, albo w settleTieStates traktowac brak znaku przy upgradedAt starszym niz ten ladunek jako 'juz rozliczone, cut nieznany' zamiast liczyc nowy cut.

### CD-133 [minor] clearMorningLine porownuje z lokalna kopia: linia wpisana przez drugiego GM-a tuz przed czyszczeniem przepada, a komentarz obiecuje, ze zostaje

- **Gdzie:** `scripts/gm-stores.mjs:2279-2291; clock.mjs:452 i 473 (odczyt w morningInputs, czyszczenie po setClock)` (obszar: dwoch GM-ow, utrata danych, komentarz; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-1-02)
- **Dowód:** Miedzy odczytem linii (morningInputs) a clearMorningDraft lezy endMasksBeforeTheBoard i await setClock. clearMorningLine sprawdza now.text !== used na kopii tej przegladarki i pisze text: "" ze swiezym stemplem. Patch drugiego GM-a zapisany w tym oknie, ale jeszcze nie dostarczony, ma stempel starszy niz czyszczenie, wiec po scaleniu wygrywa pusty tekst na wszystkich GM-ach. Komentarz: 'so a line the other GM typed after it was read is kept for the next morning' - prawda tylko, gdy zapis drugiego GM-a dotarl przed czyszczeniem. Z czytania kodu; brak proby.
- **Scenariusz:** GM A przesuwa zegar przez polnoc (roll-over). W trakcie jego setClock GM B zapisuje w Edit campaign nowa linie na kolejny ranek. Jesli patch B dociera do A po clearMorningLine A, linia B znika u obu.
- **Skutek:** Waskie okno (opoznienie socketu), skutek: linia ogloszenia GM-a B znika bez slowa; GM wpisze ja jeszcze raz, jesli zauwazy.
- **Zalecenie:** Zapamietac w morningInputs stempel pola text (morningLineStore.stampOf(RECORD, 'text')) i czyscic stemplem tuz nad nim (albo slabym zapisem nad nim), tak by kazdy pozniejszy zapis drugiego GM-a wygrywal; albo poprawic komentarz, by mowil o oknie.

### CD-134 [minor] Autopsy: plan wybrany przy otwarciu okna, nieczytany ponownie przy Issue; autopsySent zapisywane jako cale pole - mozliwa druga kopia Autopsy dla kazdego ucznia

- **Gdzie:** `scripts/gm-items.mjs:1866-1876, 1918-1924; scripts/case-realize.mjs:434-446` (obszar: dwoch GM-ow, wyscig; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-1-03)
- **Dowód:** issueAutopsyDialog wybiera plannedId przy otwarciu (pierwszy niewyslany wpis planu) i po Issue nie sprawdza, czy w miedzyczasie nie zostal wyslany - przez odkrycie ciala (case-realize.mjs:446, ta sama metoda zapisu) albo drugiego GM-a. Oba miejsca pisza autopsySent jako { ...kopia, [id]: Date.now() }, a caseSchemaStore nie ma split (gm-stores.mjs:1744), wiec pole ma jeden stempel: dwa rownolegle zapisy zostawiaja tylko jeden znak, a zgubiony znak sprawia, ze nastepne odkrycie wysle ta Autopsy jeszcze raz. Z czytania kodu; brak proby.
- **Scenariusz:** GM otwiera okno Autopsy (wypelnione planem nr 1). Zanim nacisnie Issue, gracze odkrywaja cialo i glowny wysyla zaplanowana Autopsy nr 1 automatycznie. GM naciska Issue: kazdy uczen dostaje druga kopie tej samej Autopsy.
- **Skutek:** Zdublowany Truth Bullet u wszystkich uczniow; GM musi zabrac recznie.
- **Zalecenie:** Przy Issue przeczytac autopsySent jeszcze raz i zapytac/odmowic, jesli plan zostal wyslany; zapisywac znak jako osobne pole na id (split: ['autopsySent'] w caseSchemaStore albo osobny wiersz na Autopsy).

### CD-135 [minor] Despair Flow: ponowne otwarcie po zmianie drugiego GM-a gubi niezapisane zmiany przydziałów (zakładka Students), choć komentarz mówi, że niesie 'pola, które GM edytował'

- **Gdzie:** `scripts/gm-team-dialog.mjs:69-80, 94-101, 104-127, 428-438` (obszar: UI / wyścig dwóch GM-ów / komentarz niezgodny z kodem; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-2-02)
- **Dowód:** changedDraft zwraca tylko {pools, monokumaPools, overflow}, a paintTeamDraft nie maluje selectów assign.*. flowShown obejmuje nazwy pul, pulę każdego Monokumy, mapę przydziałów i reguły Overflow, więc dowolna z tych zmian u drugiego GM-a odpala reopen. Komentarz 69-80 mówi o niesieniu 'what THIS GM changed and has not saved ... the fields they edited'. Wyjątek TEAM-01 (39-51: przydziały celowo nie są niesione) dotyczy Add/Revoke/Split, gdzie zmienia się zestaw pul. Wniosek z czytania kodu, bez próby.
- **Scenariusz:** GM A otwiera Despair Flow i w zakładce Students zmienia trzy przydziały bez zapisu. GM B zmienia nazwę swojej puli w swoim oknie i zapisuje. Okno A otwiera się ponownie ze świata, a trzy wybory A wracają do stanu ze świata. Nikt o tym nie mówi.
- **Skutek:** Utrata niezapisanej pracy GM-a przy dwóch GM-ach, a komentarz obiecuje coś innego.
- **Zalecenie:** Nieść w changedDraft również zmienione selecty assign.* (isDirty względem data-drpg-was) i malować je, gdy opcja nadal istnieje. Albo poprawić komentarz 69-80, żeby wymieniał przydziały jako niesione tylko wtedy, gdy zmiana dotyczy samych przydziałów.

### CD-136 [minor] Pozostali GM-owie dostaja 'stan: Monocub', choc Apply wyslal tylko zaproszenie

- **Gdzie:** `scripts/gm-students.mjs:943-948, 956-957, 974-978` (obszar: poprawnosc komunikatu (2.0 T2c EXP-GM-14); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-05)
- **Dowód:** Galaz want.state === 'monocub' (943-948) od E72 C6 tylko oglasza smierc (jesli trzeba) i wysyla offerMonocub - Monocubem uczen staje sie dopiero po akceptacji gracza (komentarz 945-946 i 960-966). Mimo to became.set(id, 'monocub') i karta tellOtherGms mowi 'X (Monocub)' (DRPG.Panel.state.monocub, DRPG.Messenger.gm.told.stateOf '{name} ({state})').
- **Scenariusz:** 1) Uczen martwy. 2) Students: wiersz na Monocub, Apply. 3) Drugi GM dostaje karte, ze zmieniono stan ucznia na Monocub; w swiecie uczen jest martwy z otwartym zaproszeniem.
- **Skutek:** Drugi GM moze sadzic, ze Monocub juz dziala (cisza, Hope), choc gracz moze odrzucic zaproszenie.
- **Zalecenie:** Dla 'monocub' zapisywac osobne slowo (np. 'zaproszony jako Monocub', klucz Monocub.inviteSent) albo pomijac te pozycje w karcie, dopoki zaproszenie nie zostanie przyjete.

### CD-137 [minor] Limity Hope Monocuba licza sie z Hope i maksimum dokumentu na GM, wbrew notce DESP-26

- **Gdzie:** `scripts/monocub.mjs:883 (addToPurseNow), 865 (refundCubHopeNow, czesc sakiewki), 901 (CUB_BLOCKS.hopeFull), 1793 (answerBribeOnGm room), 2002 (claimBounty)` (obszar: model zaufania (warstwa druga) / spojnosc; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: C-murder-1-02)
- **Dowód:** Z czytania. Notka 815-822 mowi, ze drogi Monocuba czytaja Hope 'as the GMs hold it' (meansWrite), a maksimum 'never the document's on a GM, where a console's raised maximum may stand (R290's census)' (825-826). Tymczasem cubHopeTotal = resourceValue(dokument) + sakiewka, a resourceMax to actor.system.resources.hope.max (character.mjs:252-259) - oba z dokumentu. Te odczyty decyduja o miejscu w sakiewce (Bribe, Bounty, Ghost Bet, zwrot) i o bloku 'hopeFull' (Redeem, Ask for Hope). Sam zapis Redeem jest juz ograniczony wartosciami trzymanymi (1580).
- **Scenariusz:** Gracz Monocuba z konsoli podnosi hope.max swojej karty; zanim audyt to cofnie, zaakceptowana lapowka lub Bounty wplaca do sakiewki ponad prawdziwy limit (sakiewka zostaje, bo jest wierszem GM-ow). Albo z konsoli obniza Hope na karcie - blok hopeFull przepuszcza Ask for Hope przy pelnym Hope trzymanym przez GM-ow.
- **Skutek:** Waskie okno (maksima sa cofane 'at once'), zysk 1-2 Hope w sakiewce; niespojnosc z deklarowana zasada i z R290.
- **Zalecenie:** Liczyc miejsce i 'hopeFull' przez hopeHeld/cubHopeHeld (maxOf z meansWrite), tak jak cena (cubAbilityRefusalOnGm:1261); albo dopisac w notce DESP-26, ze limity sakiewki czytaja dokument, i dlaczego.

### CD-138 [minor] Wiersze deklaracji innego Eclipse i wiersze zgubione przy ready nie zamykaja swoich kart GM-a (REFR-64 cofniete dla tych drog)

- **Gdzie:** `scripts/eclipse.mjs:1081-1083, 1209, 1273-1285, 1294-1314` (obszar: eclipse.mjs judgePendingMurders / sweepLostDeclarations; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: C-murder-2-02)
- **Dowód:** Z czytania i diffu 9a92dae9..18aa599c: przed scaleniem `settleDeclarationCards(held)` zamykalo karty wszystkich wierszy, takze innego Eclipse ('held'). Teraz loseDeclaration dla 'others' nie zamyka karty, a koncowe settleDeclarationCards(Object.keys(all)) obejmuje tylko wiersze tego Eclipse; sweepLostDeclarations (l. 1294) tez nie zamyka kart. Brak proby.
- **Scenariusz:** Deklaracja w Eclipse X, Eclipse X konczy sie na GM-ie bez wiersza (albo reset sezonu), karta 'Allow/Refuse' zostaje w logu GM-ow; nastepne swiatla (albo ready glownego) gubia wiersz, karta zostaje z przyciskami; klik daje murderNotParked.
- **Skutek:** Martwa karta z przyciskami do konca sesji (to, co REFR-64 naprawial).
- **Zalecenie:** Wolac settleDeclarationCards dla kluczy zgubionych w loseDeclaration (albo raz na koncu dla [...others, ...ids]) i w sweepLostDeclarations.

### CD-139 [minor] Krok Level Up za cele nie chroni wiersza w locie (E42-05): F5 między zapisem Level Upu a zapisem motivesGiven daje go drugi raz przy Finish

- **Gdzie:** `scripts/motives-ui.mjs:487-493` (obszar: werdykt, F5; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: C-murder-3-03)
- **Dowód:** verdictMotivesStep woła promptAdvancements tylko z given i onGiven. Krok klasy (verdict.mjs:873-881) i Final Trial (verdict.mjs:1492-1500) przekazują też giving i onGiving, a runAdvancementBatch (level-up.mjs:1233-1243) używa ich, by rozpoznać wiersz, którego zapis wylądował, a rekord nie (rowGrew). Bez nich taki wiersz po Finish jest rysowany ponownie.
- **Scenariusz:** 1) Po procesie GM zaznacza dwóch uczniów do Level Upu za cele. 2) Level Up pierwszego zostaje zapisany; zanim setTrialProgress zapisze motivesGiven, karta GM-a zostaje zamknięta (F5). 3) Finish: verdictMotivesStep nie widzi go w motivesGiven, pokazuje go znowu z zaznaczeniem z zapisów; GM zatwierdza - drugi Level Up.
- **Skutek:** Podwójny Level Up w wąskim oknie; ten sam problem dla kroku klasy był uznany i naprawiony w E42 C1c.
- **Zalecenie:** Przekazać giving/onGiving z osobnym kluczem kroku motives (keepGiving/givingOf w verdict.mjs przez parametry, jak promptAdvancements), albo zapisać motivesGiven przed zapisem wiersza.

### CD-140 [minor] INV-07: karta 'fee nie pobrane' pozwala na drugi, wspolbiezny chargeForUnfoundKeys na glownym GM-ie - podwojne Despair; komentarz obiecuje wiecej, niz stempel daje

- **Gdzie:** `scripts/key-remnants.mjs:829-841 (nowe w 1.2.130), 737-815` (obszar: Key fee / wyscig dwoch GM-ow; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-1-01)
- **Dowód:** Z czytania kodu, brak proby. chargeForUnfoundKeys sprawdza trialProgress().keysCharged (l.741), potem czeka (import vote.mjs, keyFeeOf -> await judgedFor wszystkich studentow, l.683-684) i dopiero potem stempluje keysCharged (l.786) i placi adjustDespair (l.798-801). Nic nie serializuje dwoch wywolan: bridge-table.mjs onSocket -> judge bez kolejki (l.1731-1733), a lokalna sciezka bridgeRequest uruchamia `local` od razu (bridge-guards.mjs ~2010). INV-07 dodaje karte z przyciskiem, gdy ask GM-a nie-glownego zakonczy sie bez ok/refused/pending (noAnswer: brak ack w TIMING.ackMs 8 s lub brak odpowiedzi w rulingMs 180 s) - czyli dokladnie wtedy, gdy glowny moze jeszcze liczyc pierwsza oplate. Przycisk widza wszyscy GM-owie (whisperToGms), takze glowny; heldChargeStale (l.885-890) widzi tylko juz zapisany stempel. Komentarz l.835: "the trial's `keysCharged` stamp keeps a late answer and a press from charging twice" - prawda tylko dla wywolan po sobie.
- **Scenariusz:** 1) GM2 (nie-glowny) otwiera Class Trial; reconcilePhase -> askToChargeForUnfoundKeys -> keys.charge do glownego. 2) Glowny jest zajety (dlugie judgedFor po kolejce zapisow, zawieszona karta) i nie potwierdza w 8 s -> GM2 dostaje noAnswer, wszyscy GM-owie dostaja karte chargeUnanswered z przyciskiem. 3) Pakiet dociera, glowny liczy oplate (jeszcze bez stempla). 4) Ktorykolwiek GM wciska 'Charge the Key fee' -> drugi chargeForUnfoundKeys na glownym przechodzi test keysCharged. 5) Oba stempluja i oba wolaja adjustDespair: kazdy Monokuma dostaje 2x short*3 Despair.
- **Skutek:** Rzadkie (wymaga opoznionej odpowiedzi glownego i wcisniecia w oknie), ale skutek to trwale za duzo Despair u Monokum i drugi szept 'unfoundKeys'.
- **Zalecenie:** Na glownym trzymac jedno wywolanie w locie (modulowa obietnica `charging` w chargeForUnfoundKeys, drugi wywolujacy czeka na nia i wraca null), albo stemplowac keysCharged przed pierwszym await po sprawdzeniu (z odwolaniem przy held). Poprawic komentarz l.835.

### CD-141 [minor] missingKeyRows (lista Monokuma's Reveal) nie stosuje limitu Key Remnantow sprawy, choc keyPlanStatus i komentarz CASE-29 tak opisuja jego regule

- **Gdzie:** `scripts/key-remnants.mjs:565-586 vs 598-630` (obszar: Key Remnants / Reveal / komentarz niezgodny z kodem; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-1-04)
- **Dowód:** Z czytania kodu. keyPlanStatus liczy `keyed = (limit === null || e.slot < limit) && ...` i `missing` tylko z keyed (l.571-585); komentarz l.568-569: "`missingKeyRows`' rule now: a slot inside the case's count that holds a trace or words, or was found (`keyed`)". missingKeyRows (l.605-616) pomija tylko `entry.found` i sloty bez sladu i slow - nie czyta `keyed` ani caseKeyCount. trial-modes.mjs revealRefusal/revealInStep (l.412-420, 455) biora wiersz z missingKeyRows bez wlasnego limitu.
- **Scenariusz:** Plan 5 slotow z nazwami/tekstem przed otwarciem; otwarcie krytyczne -> caseKeyCount 3, realizacja zostawia sloty 4-5 jako overLimit (nie postawione). Class Trial, oplata policzona. Konsola Missing Key Remnants / game.drpg.missingKeys() pokazuje sloty 3 i 4 (id '3','4') jako brakujace Key Remnanty; revealMissingKey('3') daje kazdemu uczestnikowi Truth Bullet z planu, ktory do sprawy nie nalezal. Jednoczesnie status.missing ich nie liczy.
- **Skutek:** GM moze ujawnic 'Key Remnant' spoza sprawy (Reveal jest platny w Despair i ograniczony `paid`), a dwie liczby 'brakujacych' (planer i konsola) sie roznia.
- **Zalecenie:** W missingKeyRows pomijac wpisy z `!entry.keyed` (albo jawnie dopuszczac slot postawiony nad limitem z override'em) i poprawic zdanie komentarza l.568-569; test tier 2 dla sprawy 3-kluczowej z 5 zapisanymi slotami.

### CD-142 [minor] coverGiveBack przyjmuje jako 'rzut ukrycia' dowolny krytyczny rzut gracza tej postaci

- **Gdzie:** `scripts/cleanup.mjs:1469-1476` (obszar: model zaufania (warstwa druga) - Tamper/Stage 6, zwrot Sanity za krytyk ukrycia; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-2-01)
- **Dowód:** Z czytania kodu: dla pakietu gracza (by != null) sprawdzane jest tylko row.actorId === actor.id, row.userId === by, row.isCritical === true i brak 'cover' w row.resolved. Nie ma sprawdzenia, ze wiersz jest rzutem ukrycia (rzut ukrycia jest rysowany bez actionKey - remember:false, roll-draw.mjs:1758 'a concealment, which names no action'), ani ze jest swiezy. Linia claims w bridge-table.mjs:607 opisuje dokladnie te warunki, wiec kod zgadza sie z claimem, ale claim jest za szeroki. Dla porownania Pick the Lock (bridge-runs-acts.mjs:232) wiaze coverRollId przez rolled z kind 'pickCover'. Brak proby.
- **Scenariusz:** 1) Gracz ma w rollStore dowolny krytyczny rzut tej postaci (np. wczorajszy krytyczny Search albo krytyczny rzut samego Tamper). 2) W pokoju jest swiadek (GM czyta othersInRoom). 3) Z konsoli wysyla murder.cleanup z cover:1 i coverRollId = id tego rzutu, bez rzucania ukrycia. 4) GM oddaje 1 Sanity i oznacza rzut 'cover'. Powtarzalne raz na kazdy krytyczny rzut postaci.
- **Skutek:** Do 1 znaku Sanity za kazdy wczesniejszy krytyk postaci przy obserwowanym Tamper; ograniczone tabela (refundStress.critical) i obecnoscia swiadka, ale to wlasnie forma 'nagrody z deklaracji', ktora CASE-27 mial zamknac.
- **Zalecenie:** W coverGiveBack wymagac, by wiersz byl rzutem ukrycia: brak actionKey (lub dedykowany klucz/kind jak 'pickCover') i row.at nie starszy niz biezaca proba (np. pozniejszy niz poprzedni rzut 'cleanup' tej postaci); albo przeniesc coverRollId do 'rolled' z kind w deklaracji mostu. Zaktualizowac linie claims.
- **Weryfikacja niezależna:** Potwierdzone (cleanup.mjs:1465-1476): dla pakietu gracza sprawdzane sa tylko actorId, userId, isCritical i brak 'cover', bez rodzaju rzutu (Pick the Lock i Take wiaza cover przez kind pickCover/lootCover). Korekta repro: rollStore jest zamiatany po TIMING.rerollWindowMinutes = 30 (gm-stores.mjs:1617), wiec nie 'wczorajszy' krytyk, tylko z ostatnich 30 min - najprosciej krytyk samego Tamper. Zysk to 1 Sanity za obserwowany Tamper z krytykiem; nie podnosze do major, bo odczyt samego ukrycia i jego koszt Sanity i tak zostaja na przegladarce gracza (trust-model.md 'What stays open': 'a concealment roll's reading'), wiec konsola juz dzis unika kosztu tego samego rzedu.

### CD-143 [minor] Relay 'action' pułapek: gracz może zgłosić nieodbytą akcję i odpalić (a tym samym rozbroić) pułapkę projektu/sabotażu z dowolnego miejsca

- **Gdzie:** `scripts/traps.mjs:870-884, 1049-1077, 294` (obszar: Model zaufania D2 (pułapki); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-02)
- **Dowód:** Z czytania: TRAP_ACTIONS przyjmuje {kind:'action', actionKey, hit, projectId} z sanitize as.text/as.bool/as.id; guardRelayRoom nie ma pola pokoju dla 'action' (RELAYED_ROOM bez 'action', traps.mjs:907), więc nic nie wiąże zgłoszenia z rzutem w magazynie `rolls`. onActionResolved dla projectId z byProject wywołuje alert(), który najpierw stempluje firedAt (stampFired, linia 294), czyli rozbraja pułapkę do Rearm. Dla actionKey 'search' z hit:true wystarczy stać w pokoju (roomOf aktora na GM). Komentarz linii 866-869 przyznaje: 'Which project an action touched is taken as sent ... which the E31 design wrote down rather than fixed'.
- **Scenariusz:** Gracz (konsola) na swoim kliencie: bridgeRequest('trap.event', {kind:'action', actorId:<swój>, actionKey:'sabotage', hit:true, projectId:<id projektu celu pułapki>}). GM dostaje kartę alarmu z nazwiskiem gracza, pułapka ma firedAt i milknie do Rearm.
- **Skutek:** Fałszywy alarm z gotowym przyciskiem Fire i rozbrojenie cudzej pułapki bez wykonania akcji; GM nadal decyduje o Fire, więc nie ma automatycznej szkody. Znana luka, nie nowa w 1.2.130.
- **Zalecenie:** Wymagać rollId akcji i sprawdzać go z rekordem GM-ów (`rolled` jak w BRIDGE_ACTIONS), albo dla akcji project/sabotage/search podnosić drpgActionResolved na głównym GM-ie, który rozstrzyga postęp, jak zrobiono dla stash/passage (E80 fix r1-G1).
- **Weryfikacja niezależna:** Potwierdzone: RELAYED_ROOM (traps.mjs:907) nie ma 'action', guardRelayRoom przepuszcza, handleTrapEvent podaje hit i projectId wprost do onActionResolved, a alert() stempluje firedAt przed karta (294); komentarz 862-869 i claim projectId mowia, ze to swiadomie zostawione od E31. Minor zostaje: falszerz nie zyskuje zasobow, a karta alarmu u GM-a nazywa jego wlasna postac (guardRelayOwner) jako sprawce sabotazu/Searcha, wiec rozbrojenie kosztuje go ujawnienie; GM nadal decyduje o Fire.

### CD-144 [minor] Darmowe powtorzenie podsluchu Listen polyka akcje, gdy GM odmowi albo glos nie dziala - brak karty i brak platnej drogi

- **Gdzie:** `scripts/action-listen.mjs:274, 359-369; scripts/eavesdrop-gm.mjs:116-140` (obszar: Listen / eavesdrop; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-4-02)
- **Dowód:** eavesdropAgain zwraca true zawsze, gdy freeRepeat(kopia) jest prawdziwe i GM jest online - takze gdy `!res.ok` (l. 366) i gdy `moved` false (l. 367). performListen wtedy konczy `{ success: true, free: true }` bez rzutu i bez karty (l. 274). startEavesdrop odmawia w Eclipse, w Class Trial, w incydencie (l. 120-122), a bez LiveKit odpowiada moved:false (l. 133-140). Wiersz zakonczony (active:false) zostaje do konca pory dnia (sweepEavesdrops l. 167-170), wiec freeRepeat po stronie gracza nadal jest true.
- **Scenariusz:** LiveKit wlaczony. Gracz robi Listen na pokoj X (udany rzut, podsluch). W tej samej porze dnia zaczyna sie incydent (albo Eclipse) - sweep konczy podsluch. Gracz znow wybiera Listen -> pokoj X: klient uznaje darmowe powtorzenie, GM odmawia 'that cannot be done now', gracz nie dostaje ani karty Listen, ani rzutu; kazda kolejna proba na X do konca pory dnia konczy sie tak samo. Podobnie po wylaczeniu glosu w trakcie sesji: zero informacji i zero komunikatu.
- **Skutek:** Gracz traci mozliwosc nasluchu na ten pokoj (najbardziej interesujacy w czasie incydentu) do nastepnej pory dnia; wyglada na zepsuta akcje.
- **Zalecenie:** W eavesdropAgain zwracac false (przejsc do zwyklego platnego Listen) przy odmowie i przy moved:false, albo sprawdzac po stronie klienta te same fazy (isEclipse, classTrial, incydent) przed uznaniem powtorzenia; freeRepeat moglby tez wymagac row.active lub zgodnosci fazy.

### CD-145 [minor] Search: pokoj oprozniony miedzy sprawdzeniem przed cena a odczytem sawFree - gracz placi i rzuca w pusty pokoj; komentarz odwraca przypadek

- **Gdzie:** `scripts/action-search.mjs:502-546, 128-131` (obszar: Search / DAY-05; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-4-03)
- **Dowód:** Sprawdzenie `SearchTokens.left <= 0` jest w l. 502, potem searchTrait (l. 507: dla statystyki innej niz Eye czeka na karte GM-a, trait-ruling traitFor), spendAction (l. 530), a sawFree czytane dopiero w l. 546 - i niezaleznie od wyniku idzie rzut. Jesli licznik spadl do 0 w tym oknie, sawFree=false, claim odmawia 'empty', unclaimedOutcome('empty', 0, {sawFree:false}) daje refund:false (l. 108) - akcja przepada, karta 'pickedClean'. Komentarz l. 128-131 mowi, ze galaz, ktora dalej pobiera, zostaje 'for a count this browser read stale' - w rzeczywistosci przeterminowany licznik daje sawFree=true i zwrot; pobiera wlasnie swiezy odczyt 0 po sprawdzeniu przed cena.
- **Scenariusz:** Pokoj z 1 tokenem. Gracz A wybiera Search i proponuje statystyke inna niz Eye (czeka na decyzje GM-a). W tym czasie gracz B przeszukuje i bierze ostatni token. GM zatwierdza statystyke A -> akcja A pobrana, rzut, 'pickedClean', bez zwrotu.
- **Skutek:** Utrata akcji w osiagalnym (choc rzadkim) wyscigu, ktory DAY-05 mial wlasnie zalatwic; komentarz opisuje zachowanie odwrotnie.
- **Zalecenie:** Po searchTrait (przed spendAction) sprawdzic ponownie `SearchTokens.left(room, scene) <= 0` i odmowic jak w l. 502; wtedy sawFree jest zawsze true tam, gdzie jest uzywane, a komentarz l. 128-131 do poprawy.

### CD-146 [minor] Tamper: `free` GM-a omija tylko sprawdzenie przed menu, cena i tak jest pobierana w cleanup.mjs

- **Gdzie:** `scripts/action-tamper.mjs:228-244, 297` (obszar: Tamper / API; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-4-04)
- **Dowód:** `free` (l. 232) decyduje tylko o pominieciu tamperQuote i tamperWatchBlock; runTamperChoice dostaje { cleanup, erasable, candidates, viaAction } bez free, a attemptCleanup (cleanup.mjs:592-610) nie ma parametru free - cena idzie przez chargeTamper/payPrice po rzucie. Komentarz l. 228-230 ('`free` is a GM's bypass only ... the chain it skips is no longer only an action') sugeruje pominiecie lancucha, jak w performAnalyze (tam charge=null). Grep: zaden kod modulu nie podaje free:true do Tamper - tylko API/konsola.
- **Scenariusz:** GM w konsoli: game.drpg.performAction(uczen, 'tamper', { free: true }) dla ucznia bez akcji -> menu otwiera sie mimo blokady, a potem cena i tak jest brana (albo odmowa w payPrice po wyborze).
- **Skutek:** Niski (tylko konsola GM-a); niespojnosc z Analyze i komentarz niezgodny z kodem.
- **Zalecenie:** Albo przekazac free do attemptCleanup/attemptStageSix i nie pobierac ceny, albo zmienic komentarz, ze free dla Tamper pomija tylko odmowe przed menu.

### CD-147 [minor] Zajęcie zatrzymanego werdyktu (TRIAL-03) nie obejmuje wszystkich dróg: drugi GM zamyka zatrzask dopiero po odpowiedzi głównego, a droga Assistant GM omija kolejkę głównego

- **Gdzie:** `scripts/verdict.mjs:1130-1179 (finishVerdict), scripts/verdict.mjs:1110-1113 (finishRoute); scripts/verdict-claim.mjs:36-45 (gałąź own)` (obszar: Class Trial / werdykt, wyścig dwóch GM-ów; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-1-01)
- **Dowód:** Z czytania kodu, brak próby. (a) Na pełnym GM-ie, który nie jest głównym, finishVerdict sprawdza verdictRunning i verdictStopped, potem czeka na bridgeRequest('verdict.finish'), a verdictRunning = true ustawia dopiero po odpowiedzi (l. 1153-1160). Główny w claimVerdict przy drugim żądaniu tego samego GM-a widzi by === sender i przyznaje werdykt ponownie przez gałąź own ('whose browser says nothing runs there' - ale przeglądarka pytającego sprawdziła to przed czekaniem). Dwa wywołania finishVerdict na tym samym GM-ie w jednej rundzie dostają dwa granty i dwa razy uruchamiają runVerdict. Z UI mało osiągalne: jedyny przycisk to stopka konsoli, która zamyka okno przy naciśnięciu (trial-floor-ui.mjs:1919-1922); finishVerdict nie jest w api.mjs. (b) Assistant GM, który dał werdykt, dostaje trasę 'here' i uruchamia kroki bez claimVerdict (l. 1111-1112, 1148). Gdy krok padł (failed niepuste), pełny GM też widzi werdykt jako zatrzymany i jego claim na głównym przechodzi (verdictStopped: failed niepuste), więc jeśli obaj naciśną Finish w obrębie jednej rundy (zanim zapis by/failed:[] jednego dotrze do drugiego), oba przeglądarki uruchamiają pozostałe kroki - dwa okna Level Upów klasy, ewentualnie dwie karty (verdictCardPosted też jest wyścigiem). Komentarz finishVerdict mówi 'the race of two presses is the primary's queue's', co nie jest prawdą dla drogi Assistant GM.
- **Scenariusz:** (b) Assistant GM A daje werdykt, krok levelUps pada (np. okno nie otwiera się) - rekord applying, failed:[levelUps], by=A. Na konsoli A i pełnego GM-a G2 (nie głównego) widać Finish. A i G2 naciskają Finish niemal jednocześnie: A idzie trasą 'here' bez pytania głównego, G2 dostaje grant z kolejki głównego (A nie zdążył zapisać rekordu). Oba uruchamiają runVerdict.
- **Skutek:** Rzadkie (Assistant GM dający werdykt + padnięty krok + dwa naciśnięcia w jednej rundzie), ale skutkiem są podwójne Level Upy / karty, czyli dokładnie to, co TRIAL-03 miał zamknąć.
- **Zalecenie:** Zamknąć zatrzask lokalny przed bridgeRequest (i zwolnić przy odmowie), a w claimVerdict gałąź own przyznawać tylko raz na claimedAt (np. odmówić, gdy rekord już ma claimedAt tego samego sendera młodsze niż runda). Drogę Assistant GM też przepuścić przez claimVerdict (główny może przyznać werdykt Assistant GM-owi, który go dał), albo zaktualizować komentarz, że ta droga leży poza kolejką.

### CD-148 [minor] Konsola nie pokazuje przycisku werdyktu, dopóki wynik głosowania nie jest ogłoszony, choć spec i komentarze mówią, że werdykt na ogłoszenie nie czeka

- **Gdzie:** `scripts/trial-floor.mjs:214-216; scripts/trial-floor-ui.mjs:1502-1505; komentarze scripts/trial-floor.mjs:214 i scripts/trial-floor-ui.mjs:2164` (obszar: Class Trial / konsola, EXP-GM-04 (1.2.130); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-1-02)
- **Dowód:** Z czytania kodu, brak próby. Wiersz 'announceVote' stoi przed 'verdict' w TRIAL_NEXT_STEPS, a trialButtons rysuje przycisk werdyktu tylko gdy isDefault('verdict'). Dopóki voteClosed && resultCard && !resultAnnouncedAt, następnym krokiem jest announceVote, więc konsola ma tylko Ogłoś - werdyktu nie da się dać z konsoli. LINE-T3.md wiersz EXP-GM-04: 'Werdykt nie czeka na ogłoszenie (pytanie P2)', komentarze: 'the verdict does not wait on it' / 'The verdict does not wait'. Okno głosowania (voteFooter) też nie ma werdyktu; zostaje tylko game.drpg.verdictDialog. Odwrotnie: werdykt dany z API przed ogłoszeniem przesuwa krok na wiersze verdictApplied (przed announceVote), więc konsola przestaje proponować Ogłoś (zostaje przycisk w oknie głosowania).
- **Scenariusz:** Zamknij i policz -> w podglądzie 'Jeszcze nie' -> otwórz konsolę rozprawy: w stopce jest Ogłoś, brak Werdyktu, dopóki GM nie ogłosi.
- **Skutek:** GM musi ogłosić wynik, zanim da werdykt z konsoli, wbrew przyjętej rekomendacji; komentarze opisują inne zachowanie niż kod (w tym repo komentarz jest źródłem prawdy).
- **Zalecenie:** Albo rysować przycisk werdyktu także, gdy krok to announceVote (jako secondary obok primary Ogłoś), albo poprawić spec i oba komentarze, że z konsoli werdykt czeka na ogłoszenie. Dodać widok do R2050 / testu stopki (R1364).

### CD-149 [minor] TRIAL-14: ostrzeżenie o rozłączonym objectorze jest wysyłane raz na sesję na osobę, nie raz na Objection - klucz tury nie odróżnia dwóch Objections w debacie

- **Gdzie:** `scripts/trial-floor.mjs:682-685 (goneTurnOf), scripts/trial-floor.mjs:721-742 (holderGone, goneTold)` (obszar: Class Trial / podłoga, gracz rozłączony; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-1-03)
- **Dowód:** Z czytania kodu, brak próby. Dla Objection lub Rebuttal w zwykłej debacie floor.round, closingOf(floor) i zoneOf(floor) są null (floor-machine.mjs:136-139, zone-machine.mjs:56-59), więc goneTurnOf daje 'objection|<holderId>|-|-' - bez startedAt. holderGone dodaje `${turn}|${gone}` do goneTold (Set modułu, nigdy nie czyszczony). Druga, późniejsza Objection tej samej osoby, która też się rozłączy, ma ten sam klucz i GM-owie nie dostają ostrzeżenia. Komentarz obiecuje 'once a turn and a gone set'. To samo dla dwóch Objections jednego gracza w jednej turze Testimony.
- **Scenariusz:** Debata: A zgłasza Objection, rozłącza się -> po goneGraceSeconds GM-owie dostają kartę. A wraca, później znów zgłasza Objection przeciw temu samemu lub innemu celowi i znów się rozłącza -> brak karty (do przeładowania głównego).
- **Skutek:** Podłoga stoi z wyciszonymi pozostałymi do końca zegara (30 s / 120 s), a GM nie jest powiadomiony - dokładnie przypadek, który TRIAL-14 miał pokryć; skutek ograniczony długością zegara.
- **Zalecenie:** Dodać floor.startedAt (lub messageId) do klucza holderGone, np. `${turn}|${floor.startedAt}|${gone}`, albo czyścić goneTold przy zmianie podłogi.

### CD-150 [minor] Zwrot ceny Objection, ktora wygasla bez GM-a (TRIAL-09), sledzi przejecie roli glownego GM-a hookiem userConnected, nie drpgPrimaryChanged - stary wasPrimary gubi przejecie

- **Gdzie:** `scripts/trial.mjs:1798-1811, 1864-1877` (obszar: wyscig dwoch GM-ow / F5; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-02)
- **Dowód:** Z czytania kodu: registerListening woła noteListening na ready, socket 'connect' i userConnected tylko gdy now && !wasPrimary; wasPrimary aktualizuje sie wylacznie w tych miejscach. Od PRIM-03 (utils.mjs:595-605 primaryGmId z gmLoading) rola przechodzi tez przy bridge.gmReady, bez userConnected - dlatego chapter.mjs:666-678 (TRIAL-01 po scaleniu) przeszedl na drpgPrimaryChanged. Tu tego nie zrobiono.
- **Scenariusz:** GM A (nizsze id) i GM B. A robi F5: userConnected(A,false) na B -> B primary, noteListening, wasPrimary=true. A wraca: userConnected(A,true) - A jeszcze gmLoading, B nadal primary, nic. gmReady A -> A primary, na B wasPrimary zostaje true. Gracz podnosi Objection (pending, startedAt pozniej niz listeningAt B). A traci polaczenie: userConnected(A,false) na B -> now=true, wasPrimary=true -> noteListening NIE jest wolane. Pierwszy tick B wygasza Objection; lapseRefundDue(floor) porownuje startedAt z przestarzalym listeningAt B -> false, cena nie wraca.
- **Skutek:** W stole z dwoma pelnymi GM-ami po jednym przeladowaniu glownego zwrot TRIAL-09 nie zadziala przy nastepnym zniknieciu glownego; gracz traci akcje/Hope/Sanity za Objection, ktorej nikt nie mogl przyjac.
- **Zalecenie:** Sluchac drpgPrimaryChanged (change.to === game.user.id && change.from) i tam wolac noteListening, jak registerHaltedEnd i speakersFreshOnChange; ewentualnie ustawiac wasPrimary takze w tym hooku.

### CD-151 [minor] Sweep klucza Truth Bullet: answer key usuwany przed deleteEmbeddedDocuments; gdy usuniecie rzuci, przedmioty zostaja bez klucza, a krok 'sweep' liczy sie jako zrobiony

- **Gdzie:** `scripts/chapter.mjs:244-250, 771-772` (obszar: utrata danych GM-a; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-03)
- **Dowód:** Z czytania kodu: for (item of doomed) await dropSecret(item.uuid); potem try { deleteEmbeddedDocuments } catch { error(...) }. Wyjatek jest polykany, sweepTruthBullets zwraca removed bez tych pozycji, a krok CHAPTER_END_STEPS 'sweep' nie rzuca ani nie zwraca false, wiec rekord konca uznaje go za zrobiony i Finish go nie powtorzy.
- **Scenariusz:** End the chapter z zaznaczonym Sweep; deleteEmbeddedDocuments na jednym aktorze rzuca (blad serwera/sieci). Rezultat: dropSecret juz wykonane, bulletsy na arkuszu bez realType; kolejny reveal liczy je jako 'typeless', Present odmawia 'answer key missing'; raport GM-a: 'Swept N' bez tych.
- **Skutek:** Rzadki, ale nieodwracalny: wiedza GM-ow o tych dowodach znika, a koniec rozdzialu nie zglasza bledu kroku.
- **Zalecenie:** Usuwac klucz po udanym usunieciu przedmiotu (albo przywracac/pozostawiac go przy bledzie) i w razie bledu zwracac false z kroku 'sweep', by stepsReport nazwal go nieudanym. Ta sama kolejnosc jest w death.mjs destroyBullets - celowa ('the ledger entries first, while the items still exist to be read'), wiec wystarczy odczyt przed i drop po.

### CD-152 [minor] Okno wyboru strefy nie wraca po odmowie lub braku odpowiedzi na 'trial.side'

- **Gdzie:** `scripts/trial-zones-ui.mjs:563-566, 595-601` (obszar: poprawnosc przy stole (strefy); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-04)
- **Dowód:** Z czytania kodu: pickOpenFor = key jest czyszczone tylko w timerze ponownej oferty po zamknieciu bez odpowiedzi. Po wyborze A/B, gdy requestTrialSide zwroci !ok (brak GM-a, brak odpowiedzi w czasie - wiersz bridge-table.mjs ~1460 nie ma patient/resend), funkcja konczy sie, pickOpenFor zostaje == key i offerSidePick nie otworzy okna ponownie dla tego samego wyboru.
- **Scenariusz:** Straw Poll, gracz bez tokenu w sali. Glowny GM przeladowuje sie w chwili klikniecia 'A'. Bridge mowi 'nie zrobione'; okno nie wraca, a zone.picks nie ma gracza do konca trybu (Logic Dive: do konca pytania).
- **Skutek:** Student nie stoi w zadnej strefie przez caly tryb/pytanie i nie jest liczony; jedyna droga to GM recznie.
- **Zalecenie:** Po !res.ok (i nie refused z powodu zmiany pytania) wyczyscic pickOpenFor albo uzbroic ten sam timer PICK_AGAIN_MS co przy zamknieciu bez odpowiedzi.

### CD-153 [minor] Zwrot znacznika Sanity na kliencie GM-a czyta dokument, nie wartosci trzymane przez GM-ow (asymetria z zaplata i zwrotem Hope)

- **Gdzie:** `scripts/price.mjs:323-328` (obszar: model zaufania, warstwa druga / spojnosc komentarza; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-3-01)
- **Dowód:** payPrice dla 'stress' i refundPrice dla 'hope' ida przez sheet-audit.mjs meansWrite (wartosci trzymane przez GM-ow na kliencie GM-a, E29 fix r2-H24). Galaz Sanity w refundPrice czyta resourceValue(actor,'stress') z dokumentu i pisze Math.max(0, marks - amount) zwyklym trustedWrite. sheet-audit.mjs:1023-1024 wymienia 'price.mjs payPrice, refundPrice' wsrod drog czytajacych to, co trzymaja GM-owie - dla Sanity refundPrice tego nie robi. Wolajacy na glownym GM-ie: trial.mjs:919, 1165, 1178, 1853 (zwrot Objection), messenger-app.mjs:1664. Po D2-22 (T5) Sanity jest drugim krokiem Objection, wiec ten zwrot na kliencie GM-a zdarza sie czesciej niz przed linia. Z czytania kodu; brak proby.
- **Scenariusz:** 1) Gracz z 0 akcji w Class Trial wnosi Objection; glowny GM pobiera 1 Sanity (meansWrite, held). 2) Zanim GM rozstrzygnie karte audytu, konsola gracza obniza znaczniki Sanity na arkuszu (Sanity jest tylko flagowana kartą Undo/Keep, nie cofana od razu). 3) Objection zostaje odrzucona (floor zajety) -> refundPrice na GM-ie liczy z wartosci z konsoli i zapisuje ja minus 1 jako zapis GM-a.
- **Skutek:** Zapis GM-a moze utrwalic wartosc z konsoli (albo zwrot przepada przy Undo karty). Waska sciezka, wymaga konsoli i rozstrzygniecia w oknie; komentarz w sheet-audit.mjs obiecuje wiecej niz kod robi.
- **Zalecenie:** Zdjac znacznik przez meansWrite (jak Hope: held.stress - amount, min 0) albo poprawic komentarz w sheet-audit.mjs, ze zwrot Sanity czyta dokument.

### CD-154 [minor] Komentarz payPrice: dwa okna GM-a 'placa dwa rozne kroki' - przy nakladajacych sie naciśnięciach drugie dostaje null, nie nastepny krok

- **Gdzie:** `scripts/price.mjs:190-198, 207, 224-231` (obszar: komentarz niezgodny z kodem; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-3-02)
- **Dowód:** quotePrice (linia 207) liczy krok POZA kolejka meansWrite; w kolejce zamkniecie sprawdza tylko, czy wybrany krok wciaz sie miesci (room < amount -> false) i wtedy payPrice zwraca null, bez ostrzezenia (ui.notifications.warn tylko w galezi blocked, linia 209). Dwa wywolania rozpoczete przed pierwszym zapisem wybieraja ten sam krok: drugie nie przechodzi do Hope, tylko odmawia. Komentarz mowi, ze na GM-ie dwa okna 'pay two different steps rather than the same step twice' - prawda tylko dla naciśnięć oddalonych o zapis. Z czytania kodu; brak proby.
- **Scenariusz:** Na kliencie GM-a dwa wywolania payPrice(actor,'objection') w tym samym tiku przy 0 akcji i 1 wolnym miejscu Sanity: pierwsze placi Sanity, drugie zwraca null, choc Hope mogloby zaplacic.
- **Skutek:** Rzadkie (Objection na glownym ma i tak kolejke podlogi); glownie komentarz, ktory przecenia gwarancje; cicha odmowa bez komunikatu.
- **Zalecenie:** Dopisac w komentarzu, ze nakladajace sie zaplaty daja odmowe drugiej (nie drugi krok), albo przeliczac krok wewnatrz zamkniecia meansWrite.

### CD-155 [minor] Pytanie przed cofnieciem zegara jest liczone przy nacisku, a cofniecie czyta zegar od nowa - bez porownania; latch puszcza po 10 s, wiec mozna potwierdzic dwa pytania

- **Gdzie:** `scripts/hud.mjs:1341` (obszar: zegar / HUD (1.2.130, DAY-02, EXP-GM-13); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-1-01)
- **Dowód:** Z czytania: pressRewind (hud.mjs:1341-1347) buduje rewindQuestion z getClock() w chwili nacisku, czeka na confirmUndo (undo-confirm.mjs, bez zadnej deduplikacji okien), potem wola rewindTimeOfDay(), ktory czyta getClock() i withTakeBack od nowa (clock.mjs ok. 827-850) i nie wie, o co pytano. Nacisk biegnie w control() pod latchem holdControls, ktorego sufit to CONTROL_CEILING_MS = 10_000 (hud.mjs:1610); komentarz sufitu mowi o oknie, na ktore nikt nie odpowiada, i uznaje to za bezpieczne dla podwojnego klikniecia - ale od 1.2.130 kazdy nacisk lewej strzalki otwiera okno. Brak proby (wymagaloby okien DialogV2 w harnessie).
- **Scenariusz:** 1) GM naciska lewa strzalke w Poludnie: okno 'z Poludnia na Poranek, ... cofa to, co dal poczatek'. 2) GM czyta dluzej niz 10 s, strzalka zapala sie ponownie; drugi nacisk otwiera drugie, identyczne okno. 3) Potwierdza oba: pierwsze cofa na Poranek, drugie cofa z Poranka na Noc i dzien/sesje o jeden w tyl, choc jego tekst mowil 'z Poludnia na Poranek'. Wariant: drugi GM przesuwa zegar, gdy okno stoi - potwierdzenie cofa inna pore niz nazwana, a linia o take-back moze byc nieprawdziwa.
- **Skutek:** Cofniecie robi cos innego niz pytanie, ktore GM potwierdzil (w skrajnym przypadku cofa dzien i sesje). Naprawialne kolejnym ruchem zegara, ale to dokladnie ta korekta pomylki, ktora pytanie mialo wykluczyc.
- **Zalecenie:** Przekazac do rewindTimeOfDay to, o co pytano (timeOfDay/day/session albo writtenAt zegara z chwili pytania) i odmowic z komunikatem, gdy zegar sie zmienil; albo trzymac w pressRewind wlasny znacznik 'pytanie stoi' i nie otwierac drugiego okna.

### CD-156 [minor] Work on / Sabotage: wybrany projekt, ktory zniknal z listy, po cichu zamienia sie na pierwszy z listy

- **Gdzie:** `scripts/action-project.mjs:192` (obszar: akcje / projekty (REFR-36); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-1-02)
- **Dowód:** Z czytania: po oknie performProject bierze breakableNow.find(id) ?? breakableNow[0] ?? breakable[0] (192) i hereNow.find(id) ?? hereNow[0] ?? here[0] (199); performSabotage przyjmuje preset, gdy targets.some(id) (ok. 1112), a workOnProject, gdy here.some(id) (ok. 621) - wiec zamiennik hereNow[0]/breakableNow[0] przechodzi bez pytania. Do tego keepFresh paintSelect (246-248) po przebudowie opcji zostawia wybor tylko, gdy stara wartosc jest na liscie; inaczej select bez slowa stoi na pierwszej opcji. Brak proby.
- **Scenariusz:** 1) Gracz otwiera Projekty w pokoju z projektami X i Y, wybiera Sabotage i X. 2) Zanim nacisnie Roll, X znika z listy celow (inny gracz go zamrozil sabotazem albo GM go zmienil). 3) Select przeskakuje na Y albo (jesli zmiana przyszla miedzy odswiezeniem a naciskiem) fallback breakableNow[0] wskazuje Y. 4) Roll: rzut, koszt i zamrozenie trafiaja w Y, ktorego gracz nie wybral.
- **Skutek:** Akcja (i przy Sabotage zamrozenie cudzego projektu, slad, karta do pokoju) na projekcie, ktorego gracz nie wskazal; rzadkie, bo wymaga zmiany listy w czasie, gdy okno stoi.
- **Zalecenie:** Gdy wybrane id nie jest w swiezej liscie: komunikat i ponowne pytanie (chooseProject jak w fallbacku workOnProject) zamiast [0]; w paintSelect, gdy wybor znika, oznaczyc to (np. pusta opcja 'wybierz ponownie') zamiast przeskoku na pierwsza.

### CD-157 [minor] Briefing Tamper liczy obserwatorow bez seenHere - zdradza ukrytego (Hide) gracza i zaslonietego zabojce

- **Gdzie:** `scripts/action-briefing.mjs:227-235` (obszar: tajnosc; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-02)
- **Dowód:** Z czytania: `witnessesTo(actor, othersInRoom(actor)).length` (linia 230) liczy kazdego obecnego wg countsAsPresent, wiec takze ukrytego i zaslonietego. Ta sama funkcja kilka linii nizej dla Project uzywa seenHere wlasnie z tego powodu (linia 317-318, r121-M-4, R8433). Tamper pominieto.
- **Scenariusz:** Gracz B robi Hide w pokoju; gracz A otwiera Tamper (i anuluje). Na gorze okna: zdanie DRPG.Tamper.watched z n=1 i progiem ukrycia - A wie, ze ktos tu jest.
- **Skutek:** Darmowa sonda obecnosci ukrytej osoby (otworz i anuluj). Uwaga: samo rzucenie Tamper i tak odpala ukrycie dla takiego swiadka (cleanup.mjs:1518 tez bez seenHere), wiec regula zdradza to przy uzyciu - briefing robi to bez kosztu.
- **Zalecenie:** seenHere(witnessesTo(...)) w briefingu, jak w Project; rozstrzygnac, czy ukryty swiadek w ogole ma odpalac ukrycie Tamper (cleanup.mjs, nie moj plik).

### CD-158 [minor] Odpoczynek stemplowany zegarem sprzed okna wyboru - po 'Next time of day' w trakcie okna akcja przepada, a zyski sa cofane

- **Gdzie:** `scripts/rest.mjs:315, 322, 349-362` (obszar: wyscig (await bez ponownego sprawdzenia); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-03)
- **Dowód:** Z czytania: `clock` czytany w linii 315, restSpent i pokoj sprawdzone przed `await choosePicks` (okno), potem spendAction i applyRest({ stamp: clock }). Audyt GM-a sheet-audit.mjs restCovers:1810 wymaga `now[kind] === restStamp(kind, getClock())` - po zmianie pory dnia stempel jest stary, wiec zapis nie jest pokryty: Hope cofniete, Health/Sanity na karcie GM-a z Undo/Keep, a akcja zaplacona z nowego budzetu. Bramka Eclipse z performAction tez juz minela.
- **Scenariusz:** 1) Gracz otwiera Facilities -> Short rest, okno wyboru stoi. 2) GM klika Next time of day. 3) Gracz wybiera Meal i potwierdza. 4) Akcja nowej pory zaplacona, stempel ze starej pory, GM-owie dostaja karte o niepokrytym zapisie.
- **Skutek:** Gracz traci akcje nowej pory, GM musi rozstrzygac falszywy alarm; rzadkie, ale naturalne przy stole (okno otwarte podczas przejscia).
- **Zalecenie:** Po choosePicks przeczytac zegar ponownie i powtorzyc restSpent/roomAllows/overflowBlocksShortRest (albo odmowic, gdy boundaryStamp sie zmienil) przed spendAction.

### CD-159 [minor] Experience z efektu czasowego przezywa reset sezonu (i bonus statystyki, gdy grupa 'advancement' odznaczona)

- **Gdzie:** `scripts/timed-effects.mjs:66-88; scripts/character.mjs:176-183; scripts/gm-stores.mjs:1117-1122; scripts/season-wipe.mjs:446-454` (obszar: utrata/pozostalosc danych przy resecie; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-04)
- **Dowód:** Z czytania: reset idzie krokami advancement -> actions. advancement = restoreStartingSheet, ktore przy levelUpsMarked===true usuwa tylko Experience zapisane jako Level Up (character.mjs:180), wiec Experience dane przez timedEffect (id row.ref, nienotowane) zostaje. Potem grupa 'actions' tnie timedEffectStore bez take(). Nic juz nie usunie tej Experience; przy odznaczonym 'advancement' to samo dla +n do statystyki (traitBonus).
- **Scenariusz:** Akcja pokoju daje Experience 'Kucharz +2' do konca dnia; GM robi reset sezonu tego dnia. Nowy sezon: Experience nadal na karcie, zaden wiersz go nie zdejmie.
- **Skutek:** Bonus z poprzedniego sezonu na karcie nowego; GM musi zauwazyc i usunac recznie.
- **Zalecenie:** W kroku resetu przed cieciem 'actions' wolac endTimedEffect dla kazdego wiersza (albo dodac wpis registerSeasonState w timed-effects.mjs, ktory zdejmuje to, co wiersze napisaly).

### CD-160 [minor] Efekt 'koniec stanu' czyta znaczniki z karty, poza meansWrite, w przeciwienstwie do Health/Sanity/Hope tej samej funkcji

- **Gdzie:** `scripts/facilities-gm.mjs:210-222` (obszar: model zaufania warstwa 2 (klasa E29 r2-H24 / ITEM-19); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-06)
- **Dowód:** Z czytania: `const marks = Number(r[path]?.value)` (r = target.system.resources, linia 171) i trustedWrite(marks - 1) poza kolejka ucznia; komentarz 174-178 tlumaczy, ze wlasnie odczyt z karty pozwalal konsoli zachowac swoj niecofniety zapis, i przenosi do meansWrite tylko health/sanity/hope.
- **Scenariusz:** Konsola gracza zmienia sobie znaczniki stress tuz przed uzyciem akcji 'end Breakdown'; zapis GM-a marks-1 liczy od wartosci konsoli i przykrywa oczekujace cofniecie/karte.
- **Skutek:** Male - efekt zdejmuje 1 znacznik; ale niespojne z deklarowana regula pliku.
- **Zalecenie:** Ten sam meansWrite(target, held => ...) co dla health/sanity, z stateHeld liczonym od held.

### CD-161 [minor] CENTRED_NOTICES nie jest juz rejestrem nadawcow: opis actionResult wymienia 5 miejsc, a nazwe stawia ponad tuzin plikow (czesc pisana przez GM-a)

- **Gdzie:** `scripts/notice-centre.mjs:31-41 (opis actionResult i zdanie 'Each poster names itself here')` (obszar: powiadomienia / komentarz niezgodny z kodem; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-1-03)
- **Dowód:** Grep withCentre(: oprocz wymienionych (action-report, rollCardFlags, rollResultCard, action-tail, cleanup) actionResult stawiaja tez action-listen.mjs:402, analyze.mjs:240,319, observe.mjs:568,1065,1206,1311,1357, frisk.mjs (wyniki szukajacego), murder-rules.mjs:852,4657-4730, rest.mjs:366, use-items.mjs:584,1129, stash-reach.mjs:46,601,799, passages-gm.mjs:2611, palm.mjs. Opis mowi, ze actionResult pisze przegladarka gracza (poza Tamper), a np. stash-reach/murder-rules/passages-gm pisza na GM-ie. R8670 sprawdza tylko, ze kazda nazwa ma nadawce i kazdy nadawca nazwe, nie liste nadawcow w opisie. Brak proby.
- **Scenariusz:** grep -rn 'withCentre(' scripts/ | grep -v notice-centre
- **Skutek:** Kosmetyka dokumentacji, ale naglowek pliku obiecuje 'ONE CLOSED LIST ... Each poster names itself here' - kto bedzie szukal, kto centruje dane powiadomienie i kto je pisze (GM czy gracz, co decyduje o regule GM-writer), dostanie niepelna odpowiedz.
- **Zalecenie:** Uzupelnic opis actionResult (albo zamienic go na zdanie 'nadawcow wylicza R8670/grep withCentre') i poprawic 'written by the acting player's browser'.

### CD-162 [minor] Drugi Reroll tego samego rzutu Work liczy zwrot akcji od pierwszego rzutu (versions[0]), nie od stanu po poprzednim Rerollu

- **Gdzie:** `scripts/reroll.mjs:2173-2177 (settleActionRefund), scripts/reroll.mjs:374-383 (claimedOn)` (obszar: reroll / akcje; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-2-01)
- **Dowód:** Z czytania kodu: settleActionRefund bierze first = claimedOn(actor, bookmark), a claimedOn czyta record.versions[0] ?? record - zawsze pierwszy rzut rysowany przez GM (roll-draw.mjs keepRerolledVersion dopisuje kolejne wersje, versions[0] zostaje). Dla gracza z record.paid ('action'/'grant') wasRefunded = first.isCritical, czyli kryt PIERWSZEGO rzutu, niezaleznie od tego, ze Reroll #1 juz akcje oddal albo zabral (keepRerolledRow zapisuje refunded na wierszu, ale ta galaz go nie czyta). rerollRefusal nie zabrania drugiego Rerolla tego samego rzutu (row.rerolled nie jest sprawdzany; okno liczone od row.at pierwszego rzutu). Test tier 2 '1.2.122 ROLL-27/ROLL-25' (tests-tier2.mjs:24861) sprawdza tylko jeden Reroll na rekordzie bez versions. Brak proby.
- **Scenariusz:** 1) Gracz (GM polaczony) robi Work on Project, rzut rysowany na GM, placi akcja, wychodzi kryt -> akcja zwrocona. 2) Reroll #1 -> brak krytu: shouldRefund=false, wasRefunded=true -> takeBackRefund (ok). 3) Reroll #2 -> kryt: wasRefunded nadal true (versions[0]) == shouldRefund -> akcja NIE zwrocona, choc kryt jest. Albo Reroll #2 -> brak krytu: wasRefunded true != false -> takeBackRefund drugi raz (zabrana druga akcja). Odwrotnie: pierwszy bez krytu, Reroll #1 kryt (zwrot), Reroll #2 kryt -> wasRefunded=false -> zwrot drugi raz (podwojny zysk).
- **Skutek:** Przy drugim Rerollu tego samego rzutu Work licznik akcji rozjezdza sie o 1 w obie strony (utrata akcji albo darmowa akcja za 3 Hope).
- **Zalecenie:** Dla galezi paidSeen/record: liczyc stan zwrotu po ostatniej stojacej wersji (np. record.isCritical z rekordu sprzed tego Rerolla, czyli versions ostatnia/rekord biezacy przed keepRerolledVersion) albo z faktu GM zapisanego na wierszu przez poprzedni Reroll (refunded jako fakt, nie claim). Dodac test dwoch Rerolli z rzedu.
- **Weryfikacja niezależna:** Logika potwierdzona: claimedOn czyta versions[0] (reroll.mjs:376), keepRerolledVersion dopisuje poprzednia wersje na koniec, versions[0] zostaje pierwszym rzutem (roll-draw.mjs:2810-2820), a rerollRefusal (488-547) nie zabrania drugiego Rerolla w 30 min, wiec wasRefunded przy drugim Rerollu liczy sie z pierwszego rzutu. Ale kazdy szkodliwy lancuch wymaga dobrowolnego Rerolla krytu (kryt to najlepszy pasmo, projectProgress w action-project.mjs:766, i zawsze z Hope): pierwszy bez krytu -> Reroll bez krytu -> Reroll z krytem liczy sie dobrze; zle wychodzi tylko 'kryt -> Reroll' albo 'Reroll na kryt -> jeszcze raz Reroll'. Realny, ale rzadki i malo sensowny ruch gracza - minor.

### CD-163 [minor] Reroll Searcha kasuje przedmiot wskazany przez claim itemId - gracz z konsoli moze zatrzymac pierwszy znalezisko i dostac drugie

- **Gdzie:** `scripts/reroll.mjs:1299-1304 (settleSearch), scripts/action-pipeline.mjs:566 (ROLL_CLAIMS.search.itemId)` (obszar: model zaufania / reroll Search; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-2-02)
- **Dowód:** Z czytania kodu: gdy rzut nie przyniosl plantu, first = actor.items.get(bookmark.itemId), a itemId jest claimem gracza (ROLL_CLAIMS.search, 'id'), ktory roll.bookmark moze wyslac ponownie w ciagu minuty (komentarz reroll.mjs:1258). GM usuwa ten przedmiot wlasnym first.delete() i przyznaje nowe znalezisko grantItem(reason 'reroll') - obie operacje GM, wiec sheet-audit ich nie flaguje. Nic nie sprawdza, ze itemId to przedmiot, ktory dal ten Search (np. kategoria, czas utworzenia, identity z rekordu). Brak proby.
- **Scenariusz:** 1) Search daje przedmiot X (tier 2). 2) Z konsoli gracz wysyla roll.bookmark z itemId = tani przedmiot Y z wlasnej karty. 3) Reroll (3 Hope): GM kasuje Y, zostawia X, losuje nowy przedmiot przy sukcesie.
- **Skutek:** Gracz z konsola zamienia tani przedmiot na nowe losowanie i zachowuje pierwsze znalezisko - wiecej przedmiotow niz daje jeden Search. Dotyka tylko wlasnej karty, kosztuje 3 Hope.
- **Zalecenie:** Trzymac identity przedmiotu przyznanego przez Search jako fakt GM (jak plant.identity) albo przynajmniej sprawdzac, ze item ma kategorie/tier z rekordu i flagi znaleziska; inaczej wpisac to do 'What stays open' trust-model.md.
- **Weryfikacja niezależna:** Potwierdzone (reroll.mjs:1294-1304): bez plantu `first` to actor.items.get(bookmark.itemId), a itemId jest claimem gracza bez wiazania z rekordem Searcha. Nie podnosze: ten sam zysk (zachowac pierwsze znalezisko i dostac nowe losowanie) wyglada na osiagalny bez konsoli - oddanie albo schowanie znaleziska przed Rerollem sprawia, ze items.get zwraca null i nic nie jest kasowane, co komentarz 1244-1246 opisuje jako zamierzone ('stays where it went'); konsola dodaje tylko to, ze traci sie tani przedmiot zamiast oddac znalezisko. Droga UI z czytania, niezmierzona - warta osobnej decyzji wlasciciela.

### CD-164 [minor] followOwnTrack w paintControls czyta micHold po raz drugi na kazdy krok mowcy - 'one hold a step' (COMM-47) juz nie jest prawda, a R8279 tego nie widzi

- **Gdzie:** `scripts/voice-tile.mjs:697-718 (voiceStep), :1019-1026 (followOwnTrack), :1138-1142 (paintControls), :2194 (tick)` (obszar: wydajnosc / komentarz vs kod / test; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-2-03)
- **Dowód:** Z czytania kodu: voiceStep memoizuje watch.hold i watch.mic na czas kroku, ale paintControls (wolane z kroku przez watch.controls) najpierw robi followOwnTrack() -> followHold({ mic: micState() }); micState() bez argumentu hold wola micHold() (voice-tile.mjs:975), nie zmemoizowane watch.hold. Argument jest liczony zanim followHold sprawdzi !client/external, wiec skan jest robiony takze bez LiveKit, w tym co 10 s z setInterval (:2194). Komentarz :697-701 mowi 'a step reads one hold, not two'. R8279 (tests-tier1.mjs:18264) liczy tylko wstrzykniete watch.hold i watch.mic, wiec trzeci odczyt (E129) przechodzi niezauwazony. Brak proby.
- **Scenariusz:** Kazde zdarzenie activeSpeakersChanged na stole z kaflem: voiceStep -> paintControls -> followOwnTrack -> micHold() (skan wszystkich tokenow wszystkich scen wg komentarza COMM-47) obok zmemoizowanego odczytu.
- **Skutek:** Dwa pelne micHold na zdarzenie mowcy zamiast jednego (koszt, ktory COMM-47 usunal, wrocil czesciowo) i komentarz opisujacy stan sprzed E129.
- **Zalecenie:** W paintControls przekazac do followOwnTrack stan mic z watch.mic() (ten sam, ktory idzie do paintMic), a micState() wolac w followOwnTrack dopiero po sprawdzeniu klienta; poprawic komentarz i dopisac do R8279 licznik micHold.

### CD-165 [minor] Drugi GM, ktory dostal slowa karty po powrocie, podaje powracajacemu graczowi gorsze slowa niz GM-autor: bez 'lines' (linia 'ty' zamieniona na 'on') i bez czytelnikow karty zawoalowanej bez watku

- **Gdzie:** `scripts/secret.mjs:1153-1159 (answerWordsRequest), 1701-1704 (onSecretPacket, galaz GM)` (obszar: secret.mjs - slowa po powrocie (E18 C4, e1-G6); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-3-01)
- **Dowód:** Odpowiedz answerWordsRequest do GM-a niesie html pociety wordsFor(sender.id) i hid, ale nie niesie 'lines' (nieprzycietych slow z markerami youOrThem), choc sendWords dokleja 'lines' kazdemu GM-owi (635, 651). GM2 zapamietuje wiec tylko linie 'them' bez markerow (remember: uncut tylko gdy payload.lines). Dodatkowo w galezi GM onSecretPacket czytelnicy to readersOf(arrived) - dla karty zawoalowanej bez watku readersOf daje [] (1568-1573), a pakiet nie niesie czytelnikow, wiec GM2 nie poda takiej karty nikomu (answerWordsRequest 1145-1146). Test tier 2 'a returning reader is given the line written for them' sprawdza tylko jeden skok (GM-autor -> gracz). Z czytania kodu, bez proby.
- **Scenariusz:** 1) GM1 (primary) i gracze; GM2 offline. 2) GM1 postuje karte youOrThem([p1]) do p1, p2 i GM-ow (np. trafienie w zdrowie) - p1 tez offline. 3) GM2 wraca, askForWords -> GM1 odpowiada, GM2 zapisuje linie 'them'. 4) GM1 wychodzi. 5) p1 wraca i pyta GM2 -> dostaje 'Kaito traci 1 Zdrowie' zamiast 'Tracisz 1 Zdrowie'. Analogicznie dla karty incydentu zawoalowanej bez watku (whisperToOwner veiled): GM2 trzymal slowa, ale p1 nie dostanie nic.
- **Skutek:** Rzadki ciag zdarzen (dwoch GM-ow, dwa powroty, autor nieobecny), ale dokladnie ta luka, ktora e1-G6 i 'THE SECOND GM' (hid) mialy zamknac; komentarz w naglowku 'WORDS AFTER A RETURN' mowi, ze odpowiada kazdy obecny GM.
- **Zalecenie:** W answerWordsRequest do nadawcy-GM-a dolaczac 'lines' (entry.lines) i czytelnikow (entry.readers), a w galezi GM onSecretPacket przyjmowac payload.readers od GM-a (jak hid, ograniczone heldReadersAfter); test tier 2 z dwoma skokami.

### CD-166 [minor] Okno rzutu nie zdejmuje narzuconej przewagi/niekorzysci, gdy suma zrodel spada do zera w trakcie otwarcia okna (odwrotny kierunek REFR-18)

- **Gdzie:** `scripts/roll-dialog.mjs:271-272 (forceConfig), 1252-1286 (forceAdvantage), 136-146 (redrawRollWindows)` (obszar: roll-dialog.mjs - forceConfig; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-3-02)
- **Dowód:** forceConfig wola forceAdvantage tylko gdy sign !== 0; nic nie przywraca config.roll.advantage = 0 ani advantageNumber, gdy zrodla sie znosza lub znikaja. Od 1.2.122 okno rysuje sie ponownie na zmiane system.resources (REFR-18), wiec Breakdown pojawiajacy sie w trakcie jest dorysowany - ale Breakdown zdjety w trakcie (GM leczy Sanity) zostawia niekorzysc w configu okna; przy lock on lockAdvantage w galezi else tylko blokuje oba chipy. GM rzuca wlasna liste (roll-draw.mjs onGmTerms/expectedFor), wiec roznica claimu zostaje odnotowana jako rozbieznosc uczciwego rzutu. Test 'REFR-18' w tier 2 (tests-tier2.mjs:24825) mierzy tylko kierunek pojawienia sie. Z czytania, bez proby.
- **Scenariusz:** Gracz w Breakdown (cala Sanity zaznaczona) otwiera okno akcji -> narzucona niekorzysc. GM w tym czasie odznacza 1 Sanity (trustedWrite). Okno sie przerysowuje, sign=0, config dalej ma advantage -1; gracz rzuca: okno pokazuje niekorzysc, GM rzuca bez niej, rzut oznaczony jako rozny od listy i szept do GM-ow/karta do rzucajacego.
- **Skutek:** Uczciwy rzut flagowany i okno pokazujace kosc, ktorej nie ma; rzadkie (zmiana zasobow lub sytuacji przy otwartym oknie).
- **Zalecenie:** Zapamietac w forceAdvantage, ze przewaga byla narzucona przez modul (WeakMap 'forced' juz istnieje) i przy sign 0 przywrocic advantage 0 / advantageNumber 1, jesli wciaz jest ta narzucona; dodac test odwrotny do REFR-18.

### CD-167 [minor] endMask i liftVeil kasuja wiersz GM-ow przed oddaniem wygladu tokenom - przerwanie zostawia osierocone '?' / zaslone bez zadnego sprzatania

- **Gdzie:** `scripts/mask-gm.mjs:365-376, 586-597` (obszar: poprawnosc / utrata stanu (F5, wyjatek); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-01)
- **Dowód:** endMask: `await maskStore.drop(killerId)` (369), dopiero potem petla `token.update(restorePatch(look, ...))` (370-374) i portret (376); blad update jest tylko logowany (.catch(error)). liftVeil analogicznie: `veilStore.drop` (590), potem `token.update(unveilPatch(...))` (592-597). Wyglad sprzed maski istnieje TYLKO w wierszu store (naglowek, 11-12). Szukalem naprawy: Grep isMaskedToken/MASK_FLAG/isVeiledToken/VEIL_FLAG poza plikiem - tylko czytelnicy (hover-name.mjs:76, action-listen.mjs:193, visibility.mjs:580/647); maskKiller adoptuje tokeny tylko gdy wiersz istnieje (251), settleVeilsNow iteruje tylko wiersze store (645), repair-window.mjs nie zna maski/zaslony. Z czytania kodu; brak proby.
- **Scenariusz:** 1) Morderstwo na Hope -> killer zamaskowany. 2) GM przesuwa czas (endMasksBeforeTheBoard) i w trakcie konczenia maski odswieza strone (F5) albo update tokenu na jednej ze scen rzuca (np. scena kasowana rownolegle). 3) Wiersz `masks` juz usuniety, token nadal ma name '?', texture mask-unknown.svg i flags.masked=true. Dla zaslony: token zostaje z flags.veiled=true.
- **Skutek:** Maska: token zostaje '?' na zawsze, anyMaskStands() true -> secret.mjs zaslania kazda karte, inni gracze maja zamykany arkusz (maskedSheetClosed), nameAsSeen daje '?'. Zaslona: visibility.mjs `tokenShownTo` ukrywa token przed kazdym graczem poza wlascicielem na stale. Prawdziwy wyglad tokenu jest stracony (byl tylko w wierszu). Naprawa tylko recznie przez GM-a, ktory nie wie, co bylo.
- **Zalecenie:** Oddac wyglad i flage tokenom, a wiersz usunac na koncu (albo oznaczyc wiersz `ending` i dokonczyc go przy ready primary'ego); dodac do ready primary'ego sweep tokenow z flaga masked/veiled bez wiersza (zdjecie flagi; dla maski - wyglad z prototypu/portretu).

### CD-168 [minor] Licznik 'czeka' przy wierszu Timeline: po przelaczeniu z widoku gracza czyta stary DOM (0), a bez okna liczy inna regula niz waitingEntry

- **Gdzie:** `scripts/messenger-gm.mjs:636-645 (oraz 98-108, 288-292, 333-338)` (obszar: UI / komentarz niezgodny z kodem; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-02)
- **Dowód:** waitingCount(): gdy `this.view === "console" && this.element` liczy `.drpg-console-waiting-list .drpg-console-card` w biezacym DOM; inaczej liczy wiadomosci z flaga `gmAsk` i bez `settled`. _renderHTML buduje nav (buildNav -> navRows -> waitingCount) PRZED zbudowaniem konsoli (291-294), a przy re-renderze AppV2 `this.element` to jeszcze stary DOM: po setView('console') z widoku gracza stary DOM nie ma listy 'Waiting' -> 0. _onRender nie wola refreshNav (310-321). Do tego fallback (gmAsk) to inna regula niz waitingEntry (ruling-button w shownWordsOf), choc komentarz 98-108 mowi, ze to 'one reading'. Z czytania; brak proby.
- **Scenariusz:** GM otwiera okno messengera na rozmowie gracza, sa 2 karty czekajace na decyzje; klika 'Timeline' - lista po prawej pokazuje 2 karty w 'Waiting', a odznaka przy wierszu Timeline pokazuje 0 (albo brak), az nastepna wiadomosc/odczyt wywola refreshNav.
- **Skutek:** GM moze przeoczyc, ze cos czeka (odznaka klamie do nastepnego zdarzenia); dwie definicje 'czeka' moga sie rozjechac (karta bez gmAsk z przyciskiem data-drpg-call liczona w jednym, nie w drugim).
- **Zalecenie:** Liczyc zawsze `waitingCards().length` (jedna regula), albo wolac refreshNav w _onRender po zbudowaniu konsoli.

### CD-169 [minor] Publiczna wiadomosc gracza z konsoli moze zagrac kazdemu dzwiek zdarzenia GM-a (death, bodyFound, execution, verdict)

- **Gdzie:** `scripts/sfx-play.mjs:765-783; scripts/sfx.mjs:124-147` (obszar: model zaufania (D2) / prezentacja; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-04)
- **Dowód:** soundFromMessage dla autora nie-GM odrzuca tylko klucze `ignoresVolume` (bez markera safeword) i zeruje forGm; kazdy inny klucz SFX_EVENTS przechodzi. onCreateChatMessage gra go na kazdej przegladarce, do ktorej dotarla publiczna wiadomosc (brak whisper). Droga socketem wymaga GM-a (sfx.mjs:105), droga karty - nie. GM_ONLY_FLAGS w private-rolls.mjs:1283 nie obejmuje `sfx`. Z czytania; brak proby.
- **Scenariusz:** Gracz w konsoli: ChatMessage.create({ content: '', flags: { 'danganronpa-rpg': { sfx: 'death' } } }). Kazdy gracz slyszy dzwiek smierci (log czatu graczy jest zamkniety, wiec widza tylko sygnal).
- **Skutek:** Falszywy sygnal fabularny (smierc, znalezienie ciala, egzekucja) dla calego stolu z konsoli; nie zmienia danych. Komentarz 737-751 swiadomie ogranicza tylko syrene - reszta jest luka wieksza, niz komentarz sugeruje.
- **Zalecenie:** Dla autora-gracza lista dozwolonych kluczy (te, ktore wlasne karty gracza naprawde niosa: chatSend, hopeCall, ...), reszta jak ignoresVolume; ewentualnie wiersz `forged` jak dla GM_ONLY_FLAGS.
- **Weryfikacja niezależna:** Potwierdzone (sfx-play.mjs:765-783, sfx.mjs:124-147): dla autora-gracza odcinane sa tylko klucze ignoresVolume, wiec publiczna karta z flags.sfx 'death'/'bodyFound' zagra kazdemu. Minor zostaje: zadnej zmiany danych ani zasobow, prawdziwa smierc i znalezienie ciala niosa wlasne karty i zmiany stanu, ktorych falszerz nie podrobi tym samym ruchem, wiec stol szybko widzi rozjazd; to zart z konsoli, z granica major tylko przy powtarzaniu (playSfx ma cooldown).

### CD-170 [minor] Reroll Keep Watch oddaje znacznik Sanity, ktory mogl nie zostac pobrany, i czyta stres z dokumentu zamiast przez meansWrite

- **Gdzie:** `scripts/infiltrate-reroll.mjs:146-156` (obszar: Reroll / Infiltrate (Keep Watch); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-5-01)
- **Dowód:** settleWatch wyprowadza `marked` z faktow pierwszego rzutu: watchKept === false && before.withHope === false && !before.isCritical (linia 147). Pierwsza deklaracja (bridge-runs-acts.mjs:266 handleWatchDeclare) zapisuje tylko { watchKept }, a declareWatch (watch-gm.mjs) pobiera znacznik przez meansWrite z Math.min(max, now + 1) - przy stresie na maksimum nic nie pisze. Mimo to Reroll do wyniku bez 'pudla z Despair' robi stress - 1 (linia 155). Do tego oddanie czyta actor.system.resources.stress.value wprost, a pobranie (declareWatch) i Dash (linia 52-54) czytaja wartosc trzymana przez GM-ow (meansWrite, ROLL-26). Test tier 2 ROLL-24 (tests-tier2.mjs ~109360-109372) ustawia stres 0 i 1, nigdy maksimum.
- **Scenariusz:** Postac ze stresem na maksimum deklaruje Keep Watch, rzut ponizej DC z Despair (bez nowego znacznika, bo next === now). GM robi Reroll do wyniku >= DC: settleWatch liczy marked=true, missWithDespair=false i zapisuje stress = max - 1.
- **Skutek:** Darmowe zdjecie jednego znacznika Sanity w rzadkim przypadku (stres na maksimum w chwili pierwszego rzutu); oddanie nie jest ograniczone do tego, co GM-owie widzieli pobrane.
- **Zalecenie:** Zapisac przy pierwszej deklaracji, czy znacznik rzeczywiscie pobrano (np. declareWatch zwraca { kept, marked }, a handleWatchDeclare zapisuje watchMarked), i oddawac przez meansWrite tak jak declareWatch.

### CD-171 [minor] Karta safeword napisana z konsoli gracza omija okno powtorzenia glownego GM-a

- **Gdzie:** `scripts/safeword.mjs:480-497, 342-363` (obszar: safeword / model zaufania; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: G-voice-5-02)
- **Dowód:** Okno powtorzenia (TIMING.safewordRepeatMs) jest tylko w hearSafeword na glownym GM-ie, per nadawca pakietu. Hook createChatMessage podnosi trwala (sticky) karte i pauzuje gre na kazdym GM-ie dla kazdej wiadomosci z flaga safeword, bez wzgledu na autora i czas od poprzedniej. Gracz moze utworzyc taka wiadomosc wprost (sciezka bez GM-a robi dokladnie to: announce(safewordCard()) z przegladarki gracza), wiec flaga nie moze byc odrzucana; grep SAFEWORD_FLAG: poza safeword.mjs czyta ja tylko events.mjs.
- **Scenariusz:** Z konsoli gracza przy podlaczonym GM-ie: kilkanascie razy ChatMessage.create z flags.danganronpa-rpg.safeword=true. Kazda wiadomosc podnosi na kazdej przegladarce nowa karte bez auto-zamkniecia i wpis w historii powiadomien, a kazdy GM pauzuje.
- **Skutek:** Mozliwosc nekania stolu stosem trwalych kart (historia ma limit per autor, ekran nie). Safeword i tak zatrzymuje gre na zadanie, wiec zysk dla zlosliwego gracza jest maly.
- **Zalecenie:** Na kazdej przegladarce nie podnosic drugiej karty od tego samego autora-gracza w TIMING.safewordRepeatMs (jak robi to glowny GM dla pakietow), albo laczyc takie karty w jedna.
- **Weryfikacja niezależna:** Potwierdzone (safeword.mjs:342-363 i hook 480-497): okno powtorzenia jest tylko w hearSafeword na glownym, hook createChatMessage podnosi karte i pauzuje na kazdym GM-ie dla kazdej wiadomosci z flaga. Zgadzam sie z minor: brak zysku, safeword i tak zatrzymuje gre na zadanie gracza, a nekanie stosem kart jest problemem spolecznym widocznym z nazwiskiem autora.

### CD-172 [minor] Spectator oznaczony (lub odznaczony) przez GM-a, ktory nie jest primary, nie dostaje widoku tajnych projektow do przeladowania

- **Gdzie:** `scripts/projects.mjs:2947-2962 (seeAsSpectators), 2929, 441-442, 399-400` (obszar: projekty / Spectator / dwoch GM-ow; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-1-01)
- **Dowód:** Z czytania kodu, brak proby. monokuma.mjs setSpectator dziala na dowolnym GM-ie (`if (!game.user.isGM ...)`, wolane z gm-students.mjs) i konczy sie seeAsSpectators. Tam: (1) unshare dla odchodzacych idzie do primary, ale changeStep dla unshare kogos, kto nie jest viewerem, nic nie zmienia (`changed:false`), wiec primary nie wola tellSight; (2) resealSecretProjects na nie-primary pomija kazdy projekt, bo `sightChange(id,{reseal:true})` daje null - ownershipMap() od S17-31 jest ta sama dla wszystkich graczy (projects-secrecy.mjs:383-395), wiec nic nie trafia do primary; (3) tellSight i tellDescription wracaja 0 na nie-primary (linie 442, 400). Nic innego na primary nie slucha zmiany flagi spectator dla projektow (grep: tellSight/retellSights wolane tylko w projects.mjs, gm-stores afterRestore i migrate). Mgla ma taki odpowiednik (fog.mjs:1415-1418 retellOwnersOf na updateActor na primary), projekty nie.
- **Scenariusz:** Dwoch GM-ow (primary GM1, GM2), swiat z tajnym projektem. GM2 w oknie Students robi z postaci gracza P Spectatora, P jest zalogowany. P: canSee() zwraca true z flagi, ale kopia projectSightCopy nie ma wiersza, wiec nazwa to HIDDEN_NAME i brak opisu, do F5 (askForSight przy ladowaniu) albo do najblizszej zmiany projektu na primary. Odwrotnie: GM2 zdejmuje Spectatora - kopia P zachowuje nazwy i opisy tajnych projektow (tray ich nie pokazuje, ale sa w client setting, czytelne z konsoli) do przeladowania.
- **Skutek:** Na stole z asystentem GM: nowy Spectator widzi '???' zamiast nazw tajnych projektow; byly Spectator, juz student, trzyma w przegladarce nazwy i opisy tajnych projektow do F5 (wyciek do konsoli, nie do UI). Na primary dziala poprawnie.
- **Zalecenie:** W seeAsSpectators na nie-primary poprosic primary o retell (np. akcja mostu albo hook updateActor na flage spectator na primary, jak fog.mjs retellOwnersOf), albo wolac retellSights/sendSightTo dla zmienionych uzytkownikow na primary. Poprawic tez komentarz 2944: reseal nie 'wpuszcza Spectatorow (ownershipMap)' - od S17-31 mapa jest jednakowa, Spectatora wpuszcza canSee z flagi.

### CD-173 [minor] Token ukrywajacej sie postaci stworzony w trakcie ukrycia jest najpierw rysowany bez flagi

- **Gdzie:** `scripts/hide.mjs:425, 255-267, 382` (obszar: tajnosc / kolejnosc hookow; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: H-world-4-02)
- **Dowód:** Z czytania kodu: flaga 'hiding' trafia na nowy token dopiero po createToken -> settle() na glownym GM-ie -> settleHidesNow -> flagTokens -> token.update (osobny zapis po stworzeniu). Nie ma preCreateToken, ktory dopisalby flage do danych tworzenia (grep preCreateToken: tylko movement.mjs:378). Do czasu, az drugi zapis dojdzie do przegladarek, tokenShownTo nie widzi isHidingToken i stosuje zwykla regule pokoju - gracz w tym samym pokoju dostaje token narysowany na czas jednego obiegu sieci. Ten sam wzor ma mask-gm.mjs:920 (adoptToken na createToken). Brak proby: harness nie rysuje, a czas obiegu to sprawa stolu.
- **Scenariusz:** 1. Postac A ukrywa sie w pokoju X. 2. GM wklada na scene drugi token A (albo token A powstaje przy przejsciu na inna scene szkoly) w pokoju X, gdzie stoi postac B. 3. Na przegladarce gracza B token A pojawia sie i znika po dojsciu zapisu flagi.
- **Skutek:** Krotkie mrugniecie ujawnia ukrywajaca sie postac innym graczom w tym samym pokoju. Rzadkie (nowy token postaci w trakcie jednej pory dnia).
- **Zalecenie:** Dopisac flage w preCreateToken na przegladarce GM-a tworzacego token (jesli hideStore ma wiersz aktora i scena nie jest sala rozprawy), zostawiajac createToken -> settle jako siatke bezpieczenstwa; to samo rozwazyc dla zaslony mask-gm.

### CD-174 [minor] Wyrzucenie usuwa caly stos (system.quantity > 1) za jeden rzut i jeden slad

- **Gdzie:** `scripts/use-items.mjs:1032-1036` (obszar: poprawnosc/utrata danych w rzadkim scenariuszu; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-5-03)
- **Dowód:** discardBroken po postawieniu sladu robi trustedDelete(item, { reason: 'discard' }) na calym dokumencie, nie czyta system.quantity. Do 1.2.119 wyrzucic mozna bylo tylko zepsuty przedmiot, a consume (use-items.mjs:816-824) psuje dopiero ostatnia sztuke, wiec zepsuty mial zwykle ilosc 1; od 1.2.119 wyrzuca sie tez cale przedmioty. Stos istnieje: transferItem dolacza sztuke do 'blizniaka' (inventory.mjs:1260-1285), a przedmiot z kompendium/edycji GM moze miec quantity > 1. Wiersz ekwipunku nie pokazuje ilosci (buildItemRow, sheet-inventory.mjs:98-136; zakladka Settings arkusza przedmiotu jest wycieta, sheet-item.mjs:35-45), wiec gracz nie wie, ze wyrzuca kilka. Pytanie mowi 'Get rid of {item}' w liczbie pojedynczej (lang/en.json:1276). Z czytania kodu; brak proby.
- **Scenariusz:** Aktor z przedmiotem usable quantity 3 (np. przeciagniety z kompendium albo stos po transferItem) -> Discard -> potwierdz -> rzut Shadow -> slad postawiony -> znika caly dokument z 3 sztukami.
- **Skutek:** Utrata kilku sztuk za cene jednej; rzadkie, bo grantItem zawsze tworzy ilosc 1, a blizniaki wymagaja tej samej tozsamosci.
- **Zalecenie:** Przy quantity > 1 zapisac quantity - 1 (jak consume) zamiast usuwac, albo zapytac ile; i pokazac ilosc w wierszu ekwipunku. Sprawdzic, czy bilet discard w sheet-audit.mjs itemFindings pokrywa obnizenie ilosci.

### CD-175 [minor] Licznik wejsc/wyjsc warty (Keep Watch) moze zgubic krok przy dwoch rownoczesnych przejsciach

- **Gdzie:** `scripts/watch-gm.mjs:160-176` (obszar: poprawnosc / wyscig; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-6-01)
- **Dowód:** onWatchCrossing bierze migawke watches() na poczatku i w petli zapisuje { [key]: (Number(row[key]) || 0) + 1 } z wiersza tej migawki, z await na watchStore.patch i whisperToOwnerOnly (ChatMessage) w kazdym obrocie. gm-store.mjs:982-987: patch zapisuje pamiec synchronicznie, wiec drugi handler CROSSING_SETTLED widzi juz zmiany pierwszego dla wartownikow, ktorych pierwszy przerobil - ale pierwszy, wznowiony po await, zapisze dla kolejnego wartownika licznik z WLASNEJ starej migawki, nadpisujac +1 drugiego handlera. Z czytania kodu; brak proby.
- **Scenariusz:** Dwoch wartownikow W1 i W2 (posterunki np. Kuchnia i Korytarz), Eclipse trwa. Dwa tokeny osiadaja po przejsciach w krotkim odstepie (A: Kuchnia->Korytarz, B: do Korytarza): handler A zapisuje W1 i czeka na szepta, handler B zapisuje W2 (+1), A wznawia sie i zapisuje W2 z licznikiem sprzed B (+1 od starej wartosci). Podsumowanie na koncu Eclipse pokazuje o jedno wejscie za malo.
- **Skutek:** Bledna liczba w podsumowaniu warty (karty biezace sa wyslane poprawnie). Rzadkie: wymaga dwoch wartownikow i nakladajacych sie przejsc.
- **Zalecenie:** Czytac wiersz na nowo tuz przed zapisem (watchStore.get(actorId)) albo kolejkowac onWatchCrossing (jak tellBedroomNotes w doors-gm.mjs:412-419).

### CD-176 [minor] Tarcza Isometric Perspective bez zadnego testu; unpark zmienia kolejnosc i 'once' hookow

- **Gdzie:** `scripts/iso-shield.mjs:137-144,171,178-182` (obszar: jakosc / test; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-7-05)
- **Dowód:** Grep 'iso-shield|applyIsoShield|refreshStateParked' po scripts/ i audit/harness: tylko iso-shield.mjs, settings.mjs, module.mjs, patches.mjs - zaden test. unpark() przywraca handler przez Hooks.on (na koniec listy, a handler zarejestrowany jako once staje sie staly) i wkleja zakladke 'isometric' na koniec TABS.sheet.tabs zamiast na jej miejsce.
- **Scenariusz:** Wlaczyc tarcze w swiecie z isometric-perspective, potem ja wylaczyc w ustawieniach bez przeladowania: kolejnosc hookow renderTokenConfig i pozycja zakladki roznia sie od stanu przed parkowaniem.
- **Skutek:** Drobne: pozycja zakladki i kolejnosc handlerow obcego modulu; brak testu oznacza, ze zmiana w HOOK_NAMES/parkRefreshStateOverride nie zostanie zauwazona.
- **Zalecenie:** Zapamietac indeks zakladki i pole once przy parkowaniu (Hooks.once przy unpark); dodac test tier 0/1 na stand-inie klasy z _refreshState wspominajacym currentRegion.

### CD-177 [minor] Powiadomienie z czatu rysowane po await, bez sprawdzenia, czy wiadomosc jeszcze istnieje

- **Gdzie:** `scripts/popup.mjs:1420-1423, 1494-1506; scripts/secret.mjs:122 (WORDS_CEILING_MS = 4000)` (obszar: powiadomienia / wyscig; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: I-rest-2-04)
- **Dowód:** Z czytania: onCreateChatMessage czeka na wordsOf(message) (karta prywatna: do 4 s, gdy slowa nie dotra) i na import private-rolls.mjs, potem showPopup z messageId. onDeleteChatMessage (1342-1346) zamyka tylko karty juz na ekranie; po await nikt nie pyta game.messages.get(message.id). Karta usunieta w tym oknie (wycofana prosba, stary wynik po Reroll, prosba o rzut otwarcia po rozstrzygnieciu - przypadki z komentarza 1272-1277) zostaje w rogu do recznego zamkniecia i w historii.
- **Scenariusz:** Karta prywatna do gracza, ktorego przegladarka nie ma jej slow (inne urzadzenie/F5), usunieta przez GM-a w ciagu ~4 s od utworzenia: po uplywie sufitu gracz dostaje powiadomienie o nieistniejacej karcie.
- **Skutek:** Rzadki osierocony notice (np. prosba o rzut juz wykonany), ktorego zaden hook juz nie zdejmie.
- **Zalecenie:** Po kazdym await w onCreateChatMessage: if (!game.messages?.get(message.id)) return; (ewentualnie record:false).

### CD-178 [minor] addOverflow/takeOverflow gubia punkt, gdy primary nie odpowie, choc checkOverflow ma na to sciezke HERE

- **Gdzie:** `scripts/overflow.mjs:294-301, 312-318, 376, 456` (obszar: Overflow / wyscig dwoch GM-ow; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: I-rest-3-03)
- **Dowód:** askPrimaryToAdd zwraca res.ok ? after : null - przy noAnswer/noGm (primary rozlaczony w trakcie, albo zajety dluzej niz zegar mostu) addOverflow zwraca null i nic nie dodaje lokalnie; despair.mjs:757 (spillFrom) nie sprawdza wyniku. Takze: krok zwraca null przy primaryElsewhere(), a ponowne askPrimaryToAdd moze zwrocic undefined (primary odszedl miedzy krokiem a pytaniem) - wtedy `?? null` i punkt przepada. checkOverflow (329-338, 822-825) dla tej samej sytuacji ma HERE i liczy lokalnie.
- **Scenariusz:** Dwoch GM-ow; nie-primary GM zapisuje spill do pelnej puli (albo Feed the Overflow) dokladnie w chwili, gdy primary zamyka karte: prosba overflow.add konczy sie noAnswer, licznik nie rosnie na zadnej przegladarce.
- **Skutek:** Utrata pojedynczych punktow Overflow w rzadkim oknie handoveru; licznik jest tajny dla graczy, wiec nikt tego nie zauwazy.
- **Zalecenie:** Jak w checkOverflow: przy noAnswer/noGm (i przy undefined po HANDED) dodac lokalnie, albo przynajmniej zalogowac utracony punkt.

### CD-179 [minor] spendAction i takeMove na kliencie GM-a czytaja akcje i granty z dokumentu, nie z kolejki audytu (ROLL-26 domknal tylko granty i takeBackRefund)

- **Gdzie:** `scripts/actions.mjs:200-255 (spendAction), 349-366 (takeMove)` (obszar: model zaufania warstwa 2 / spojnosc; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: I-rest-4-02)
- **Dowód:** Z czytania kodu: komentarz READ AS THE GMS HOLD IT (actions.mjs:136-142) przenosi grantFreeActions, grantFreeMoves i takeBackRefund do meansWrite, a refundAction/setActions/resetActionsFor juz tam sa; spendAction nadal liczy freeActionsLeft(actor)-1 i actionsLeft(actor)-amount z dokumentu, tak samo takeMove dla freeMoveGrants. spendAction jest wolany na glownym GM-ie: price.mjs:214 (Sprzeciw, quiet), bridge-runs-acts.mjs:139 (akcja pokoju), monocub.mjs:1371, cleanup.mjs:2469; takeMove przez movement.mjs settleCrossingOnGm. Naglowek sheet-audit.mjs:1022-1023 wymienia 'a price paid on the GM - the Objection' jako droge objeta meansWrite, a galaz akcji payPrice idzie przez spendAction poza kolejka. Test tier2 '1.2.122 ROLL-26' (tests-tier2.mjs:110634) czyta te trzy drogi 'in the source' i nie obejmuje spendAction. Brak proby.
- **Scenariusz:** 1) Gracz z konsoli podnosi swoje akcje (lub granty) - zapis trafia do kolejki audytu GM-a (oflagowany). 2) Zanim kolejka go oceni, glowny GM pobiera cene Sprzeciwu akcja (payPrice -> spendAction). 3) GM czyta podniesiona wartosc z dokumentu i zapisuje ja minus koszt poza kolejka studenta.
- **Skutek:** Okno zalezne od kolejnosci kolejki audytu: oplata moze byc pobrana z wartosci sfalszowanej, zanim GM-owie ja ocenia; ten sam rodzaj luki, ktory ROLL-26 zamykal. Sila: podniesienie akcji i tak jest oflagowane na karcie (Undo/Keep), wiec skutek ograniczony.
- **Zalecenie:** Przeniesc odczyt i zapis w spendAction (obie galezie) i w takeMove (grant ruchu) do meansWrite, jak w takeBackRefund; dopisac spendAction do listy drog w sheet-audit.mjs i do testu ROLL-26.

### CD-180 [minor] Angielska liczba mnoga „Truth Bullets” w polskich zdaniach obok odmienianego „Truth Bullety”

- **Gdzie:** `lang/pl.json:411, 412, 2379, 3528, 3689, 3690, 3699, 3705, 3713, 3714, 3764, 3783, 3827, 3828, 4228` (obszar: i18n / słowniczek (DB4, PL-a); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-03)
- **Dowód:** W zakresie 17 wystąpień „Truth Bullets” i 20 „Truth Bullety”. W zdaniach: Settings.bulletSort.name „Jak grupowane są Truth Bullets”, Vault.noBullets „Truth Bullets to twoja wiedza”, Chapter.optSweep „Zbierz Truth Bullets”, Tips.Sweep.Trial.endSweepTooltip „zabiera te Truth Bullets wszystkim uczniom”, TruthBullet.whereToFind „pod Truth Bullets”. Słowniczek: truth-bullet countable, odmieniany (DB4); dla Remnantu właściciel wprost wykluczył angielską liczbę mnogą w polskim zdaniu (docs/text-style.md PL-a). Nagłówki Sheet.groupTruthBullets i Investigation.bullets mogą zostać etykietą, ale TruthBullet.whereToFind odsyła do nagłówka „Truth Bullets”, więc zmiana nagłówka wymaga zmiany i tego zdania.
- **Scenariusz:** Ustawienia (Settings.bulletSort), okno końca rozdziału, okno śmierci postaci.
- **Skutek:** Niespójność słowniczka: ten sam rzeczownik raz odmieniony, raz w angielskim plural w tym samym oknie (Chapter.optReveal „Truth Bulletów” obok Chapter.optSweep „Truth Bullets”).
- **Zalecenie:** W zdaniach zamienić na „Truth Bullety”/„Truth Bulletów”; zdecydować o nagłówku sekcji (i wtedy dopasować TruthBullet.whereToFind); ewentualnie dodać wariant do forbidden w docs/glossary.json, żeby T8 to trzymał.

### CD-181 [minor] Okno Ustawienia pokoi nazywa tabele Tier „pulą globalną”, wbrew jednej nazwie z E109 (D33/D34)

- **Gdzie:** `lang/pl.json:3553 (Vault.manageNote), lang/pl.json:3584 (Vault.globalPool); scripts/room-setup.mjs:366, 512` (obszar: i18n / słownictwo, EN i PL; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-04)
- **Dowód:** Vault.manageNote: „Pokój bez tabeli losuje z puli globalnej” (EN „draws from the global pool”), opcja listy Vault.globalPool „Pula globalna”. Te same rzeczy inne teksty nazywają tabelami Tier: Tips.Sweep.Setup.roomTableTooltip (lang/pl.json:2467) „najpierw z tej tabeli, a ... z tabel Tier”, Tips.Setup.tabsTierPoolsRoomTooltip (2254). docs/dev/e109/DISAGREEMENTS.json D33/D34: „one name, the glossary's: Tier tables and Room tables” (zakres decyzji: okno Item tables i Items.existingNote - okno pokoi zostało poza nim).
- **Scenariusz:** Ustawienia pokoi, zakładka Przeszukiwanie: kolumna „Losuje z” pokazuje „Pula globalna”, nota pod nią „puli globalnej”.
- **Skutek:** GM widzi dwie nazwy jednego mechanizmu w dwóch sąsiednich oknach.
- **Zalecenie:** EN „The tier tables” / „draws from the tier tables”, PL „Tabele Tier” / „losuje z tabel Tier”, zgodnie z D33.

### CD-182 [minor] Znaczenie PL odbiega od EN w kilku tekstach: „drawn” jako „wylosowany”, „while it stays open”, „stood down”

- **Gdzie:** `lang/pl.json:6661 (Rolls.flagsTitle), 9322 (Contract.instead.chat-content-visible), 6650 (Audit.verdict.forged), 6524 (Reroll.passageFound), 10169 (Repair.fog.stood)` (obszar: i18n / znaczenie; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-05)
- **Dowód:** W module „drawn roll” to rzut, który za gracza rzucił GM (roll-draw.mjs, model zaufania D2). Rolls.flagsTitle „Flagged drawn rolls” -> „Wylosowane rzuty niezgodne z listą GM-a”. Contract chat-content-visible „a roll the GM drew” -> „rzutu, który wylosował GM”. Audit.verdict.forged „no browser counts it as drawn” -> „nie liczy się jako wiadomość GM-a”. Forged card 6653 tłumaczy to samo poprawnie: „rzutu wykonanego przez GM-a”. Reroll.passageFound: „Your map shows it while it stays open” (czas) -> „Mapa pokazuje ci je tam, gdzie droga jest otwarta” (miejsce). Repair.fog.stood: „The fog stood down here” (mgła ustąpiła, wyłączyła się) -> „Mgła tutaj nie stoi”. Fog.stand.notCleared (7933) tłumaczy stood down poprawnie: „ustąpiła”.
- **Scenariusz:** Czytanie par EN/PL.
- **Skutek:** GM czyta „wylosowane” jako losowe rzuty, a nie rzuty rzucone przez GM-a. W diagnostyce mgły „nie stoi” nic nie mówi.
- **Zalecenie:** „Rzuty rzucone przez GM-a, niezgodne z jego listą: {n}”; „gracz, który rzucał, nie przeczyta rzutu, który rzucił za niego GM”; „żadna przeglądarka nie liczy jej jako rzutu GM-a”; „...pokazuje je, dopóki zostaje otwarte”; „Mgła tutaj ustąpiła...”.

### CD-183 [minor] components.css: komentarz twierdzi, ze komunikator nie jest .drpg-panel - jest nim od E21 C6a

- **Gdzie:** `styles/components.css:481-487` (obszar: komentarz niezgodny z kodem / CSS; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: S-2-04)
- **Dowód:** Komentarz: 'the lit brush on the selected tab in a window that is no .drpg-panel (the messenger), where the glass's selected rule ... does not reach'. DrpgApp._dressKit dodaje KIT_CLASSES ['drpg-ui','drpg-panel'] kazdemu oknu (ui-kit.mjs:1295, 1603-1605), a DrpgMessengerApp dziedziczy z DrpgApp() (messenger-app.mjs:155); messenger-app.mjs:149-152 sam pisze, ze ma drpg-panel. Wiec regula szklanego wybranego tabu (stained-glass.css:976, :is(.drpg-panel button, ...)) siega komunikatora, a regula 483-487 jest co najmniej zbedna. Przy okazji obalilem wlasne podejrzenie: fokus tabu kitu pod szklem (514, outline w --drpg-kit-tab-on-edge = transparent) bylby niewidoczny w oknie bez .drpg-panel - ale takiego okna z kitTabs nie ma, bo kazde okno kitu ma .drpg-panel i wygrywa regula fokusu szkla (stained-glass.css:1003-1007, waga ok. 0,6,2 vs 0,3,1).
- **Scenariusz:** grep -n 'KIT_CLASSES\|_dressKit' scripts/ui-kit.mjs; sed -n 149,163p scripts/messenger-app.mjs
- **Skutek:** Myli przy zmianach kaskady tabow; ktos usunie .drpg-panel z komunikatora, ufajac komentarzowi, ze go nie ma, albo zostawi zbedna regule.
- **Zalecenie:** Zmierzyc w Chromium (style-sweep --tabs), czy 483-487 cos jeszcze rysuje w komunikatorze; jesli nie - usunac regule, jesli tak - poprawic komentarz na powod, ktory zostal.

### CD-184 [minor] Reguly pseudo-elementow <progress> (8903-8934) nieosiagalne, a dwa komentarze sobie przecza

- **Gdzie:** `styles/danganronpa.css:8862-8934, 8958-8960, 9566-9587` (obszar: css/martwy kod, komentarz; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-03)
- **Dowód:** Ten sam <progress> ma display:none (8963, klasa drpg-bar-replaced stawiana przez sheet-sidebar.mjs:261 na kazdym malowanym arkuszu). Komentarz 8958-8960: 'deliberately left in place: nothing else styles that element'; komentarz 9569-9573: kazda regula na ::-webkit-progress-value 'was parsed, matched nothing'. Naglowek 8869: 'Health fills red, Sanity fills the Despair pink' - od E96 C1 (65-67) to cynober i morski przez --drpg-bar-fill. Dodatkowo teza, ze appearance:none usuwa ::-webkit-progress-value, przeczy znanej technice stylowania <progress> w Chromium (tam appearance:none jest warunkiem dzialania tych pseudo-elementow) - nie mierzylem.
- **Scenariusz:** Czytanie 8903-8934 vs 8963 i 9580-9587.
- **Skutek:** Trzy bloki regul i trzy komentarze o pasku, z ktorych zaden nie opisuje tego, co rysuje sie dzis.
- **Zalecenie:** Usunac 8903-8934 (albo zostawic z jednym prawdziwym zdaniem dlaczego), poprawic 8869 i 9569-9577; teze o appearance:none sprawdzic w Chromium albo wykreslic.

### CD-185 [minor] Sprzeczne komentarze o kolejnosci warstw kaskady (modul vs system vs rdzen) - uzasadnienie wielu !important

- **Gdzie:** `styles/danganronpa.css:1739-1741, 2495-2497, 3097-3104, 3738-3741, 6437-6440, 6480-6481, 6495, 7470, 7816-7818, 11195, 11254, 11259 (i 15418, 18464 poza porcja)` (obszar: css/komentarz; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: S-dr-1-04)
- **Dowód:** 3100-3101 i 15418: system w `layer system`, modul w `layer modules`, 'which is later' (zwykla deklaracja modulu wygrywa). 6437/6481/6495/7470/11195/11259: 'the system's sheet is in a cascade layer above this one' (odwrotnie). 2495-2497 i 18464: reguly chipow systemu sa 'unlayered'. 1739-1741, 3738-3741, 7816-7818: rdzen 'unlayered' bije modul. Proby same modeluja obie kolejnosci: audit/sheet-column.mjs:97 `@layer drpg-module, drpg-system` (system wyzej), audit/sheet-band.mjs:102 `@layer drpg-system, drpg-module` (modul wyzej).
- **Scenariusz:** grep -n 'cascade layer\|layer system\|unlayered' styles/danganronpa.css
- **Skutek:** Co najmniej jedna z wersji jest falszywa; od niej zalezy, czy dziesiatki !important sa potrzebne i czy pomiary sheet-column.mjs odpowiadaja stolowi.
- **Zalecenie:** Odczytac na v14 + Daggerheart kolejnosc @layer (document.styleSheets, CSSLayerStatementRule) i ujednolicic komentarze oraz kolejnosc w probach.

### CD-186 [minor] Starsze skany zrodla bez podlogi odczytu: R3, R5, R13 (2. kierunek), R14, R15, R16, R23, R129 przechodza, gdy ich wzorzec przestanie cokolwiek trafiac

- **Gdzie:** `scripts/tests-tier0.mjs:1196-1214 (R3), 1306-1333 (R5), 1844-1847 (R13), 2166-2186 (R14), 2047-2056 (R15), 1872-1890 (R16), 2300-2318 (R23), 5791-5830 (R129)` (obszar: testy tier 0 (kontrakt: mierzy cos); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T0-1-04)
- **Dowód:** Kazdy konczy sie `ok(!bad.length)` po petli po otherSources() bez asercji, ile miejsc przeczytal (nowsze testy maja podlogi: R1 checked>1000, R4 used.size>30, R201 read>=30, R205 writes>=15). Proba floors.mjs: dzis czytaja odpowiednio 73 flagi sfx, 22 playSfx, 64 sluchacze ustawien, 4 ChatMessage.create, 234 hooki dokumentow, 20 atrybutow src - wiec dzis cos mierza, ale zmiana ksztaltu wywolania (np. playSfx -> fire, Hooks.on -> wrapper) zostawi je zielone z zerem odczytow. Licznik runnera widzi tylko, ze ok() sie wykonalo (CLAUDE.md, 'passed').
- **Scenariusz:** Zmien w module wszystkie `Hooks.on("updateSetting"` na pomocnik `onSetting(` - R14 nadal zielony, sprawdzajac 0 sluchaczy.
- **Skutek:** Wzorzec stackShapes z CLAUDE.md w malej skali: test bezpieczenstwa/poprawnosci (R16 prywatne karty, R23 dwoch GM-ow, R129 markup) moze cicho przestac mierzyc.
- **Zalecenie:** Dodac do kazdego licznik trafien i must(n >= podloga zmierzona dzis), jak w R201/R205.

### CD-187 [minor] R346: wiersze z werdyktem 'held' nie sa sprawdzane, a HELD dalej liczy samo judgedFor(

- **Gdzie:** `scripts/tests-tier0.mjs:9826-9827, 9837-9838, 9870, 9918-9924; por. 9575-9581, 9666-9681` (obszar: tests / census (luzniejszy blizniak); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T0-2-03)
- **Dowód:** R311 od E42 fix FG4 / E73 C7 sprawdza, ze wiersz zaczynajacy sie od 'held' nazywa miejsce czytajace przez znak GM-ow (unheld, 9667, 9681), a HELD nie liczy juz samego judgedFor( (komentarz 9575-9579: mutant e42fix-m13 przechodzil ze starym wzorcem). R346 ma cztery wiersze 'held (...)' (stampStartingSheet, restoreStartingSheet, applyAdvancement, keysHeldBy), ale nie ma odpowiednika unheld, a jego HELD (9870) nadal zaczyna sie od judgedFor. Werdykt 'held' w R346 jest wiec proza bez pomiaru. R379 i R432 tez nie maja unheld, ale ich wiersze nie zaczynaja sie od 'held' (poza 'held on the primary' bedroomShut w R379, 10207).
- **Scenariusz:** W kopii przepisz keysHeldBy tak, by czytal actor.items zamiast itemsHeldNow (zostaw judgedFor obok) - R346 zostaje zielony, bo miejsce dalej jest 'SHEET ...#keysHeldBy' (RAW lub HELD), a wiersz 'held (E11 C10)' nie jest z niczym porownywany.
- **Skutek:** Ta sama klasa luki, ktora E73 C7 zamknal w R311, zostaje otwarta w blizniaczym censusie sezonu; wiersz moze twierdzic 'held' o miejscu czytajacym dokument.
- **Zalecenie:** Przeniesc unheld i scisly HELD z R311 do R346 (i do R379 dla wierszy 'held'), albo przepisac te werdykty bez slowa 'held'.

### CD-188 [minor] R1335, R1336, R1352 i R1357 mierzą to samo co R6750 i R6753; gałąź R1336 o przyciskach DialogV2 jest dziś nieosiągalna

- **Gdzie:** `scripts/tests-tier0.mjs:22185-22229 (R1335), :22230-22296 (R1336), :22485-22527 (R1352), :27029-27044 (R6750), :27068-27078 (R6753)` (obszar: tests / duplication; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T0-4-03)
- **Dowód:** R1335 i R6750 (tests-windows.mjs rootRule) sprawdzają, że poza ui-kit.mjs nie ma żadnego DialogV2 ani klasy ApplicationV2. Skoro tak, R1336 nie znajdzie ani jednej witryny DialogV2 poza kitem, a jego `noRole` jest pusty z konstrukcji. Druga połowa R1336 (klucze stopki kitu tylko ze slotów) to footerRule z R6753, tests-windows.mjs:270 'the footer's "k" is no slot of the kit'. R1352 'is handed Foundry's buttons' to tests-windows.mjs:261/265. R1352 'tableDialog: old' powtarza R1357.
- **Scenariusz:** -
- **Skutek:** Ten sam pomiar stoi pod kilkoma R, a jeden test wygląda na mierzący, choć jego gałąź nie może już zadziałać. To koszt utrzymania (cztery czytniki stopek o różnych regułach), bez wpływu na grę.
- **Zalecenie:** Oznaczyć R1335/R1336 jako zastąpione przez R6750/R6753 (wiersz rejestru 'retired by') albo zawęzić R1336 do tego, czego R6753 nie czyta.

### CD-189 [minor] Kilka skanów świata bez needs(world.atLeast(...)) - na świecie bez danych przechodzą puste

- **Gdzie:** `scripts/tests-tier1.mjs:1073-1131 ("every stash a character owns agrees with the room it is in"), 1133-1208 ("no two rooms on the scene stand on the same floor": pętla par regionów), 4934-4940 ("nothing is mapped to a music state that no longer exists"), 4786-4799 ("two rooms never share one voice channel", druga połowa)` (obszar: testy / kontrakt reguła 1; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-1-03)
- **Dowód:** Każdy z nich zbiera błędy po kolekcji świata (stashe uczniów, nazwane regiony, musicMap(), regiony scen) i robi jedno ok(!wrong.length). Kontrakt (tests.md reguła 1) każe pytać needs(world.atLeast(...)), tak jak robią sąsiednie testy ("no stashed thing points at a stash that is not there" :225, "every stash belongs to somebody" :240). Świat harnessu ma stash i regiony, więc w CI te skany coś czytają. Przy stole bez stashy lub mapy muzyki są zielone bez pomiaru, a pierwszy i drugi test nie zgłaszają nawet skipu.
- **Scenariusz:** runTests() na świecie bez stashy: "every stash a character owns..." jest ok, a pętla nie wykonała żadnej iteracji.
- **Skutek:** Fałszywie zielony wynik przy stole (lokalny gate, runTests GM-a) dla spójności stashy i mapy pokoi.
- **Zalecenie:** Dodać needs(world.atLeast("stashes")) i odpowiednio regiony/mapę muzyki (nowe probe'y w kicie), albo assert na liczbę przeczytanych elementów.

### CD-190 [minor] R8928 mierzy funkcje, ktora od MURDER-03 zwraca prawie zawsze true; jedyna galaz, ktora moze dac co innego, nie jest czytana

- **Gdzie:** `scripts/tests-tier1.mjs:72848-72857; scripts/voice.mjs:1292-1302` (obszar: testy / voice.mjs deathVoiceGone; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-10-04)
- **Dowód:** deathVoiceGone: `if (state && !hydrated) return olderDeath(...) ? true : null; ... return true;`. R8928 ma trzy przypadki, wszystkie z hydrated: true, wszystkie oczekuja true, wiec `return true` przechodzi. Przypadek state && !hydrated (null, gdy smierc nie jest starsza) nie jest czytany. Przy okazji: nazwa testu tier 2 'E72 C8 Silence now' (scripts/tests-tier2.mjs:103069) nadal mowi '(false before, true after)', a jego oczekiwanie to before: true, co tlumaczy komentarz w linii 31 - nazwa stoi niezgodnie z pomiarem (porcja tier 2, tylko odnotowane).
- **Scenariusz:** Zmienic galaz nie-zhydratowana na `return true`: R8928 dalej zielony (z czytania).
- **Skutek:** Jedyny przypadek, w ktorym glos zmarlego zostaje w pokoju (sklepy jeszcze nie otwarte), nie ma testu w tej porcji. Parametr `facts` jest poza ta galezia prawie martwy.
- **Zalecenie:** Dodac przypadek { state, hydrated: false, recordOf: () => null } z oczekiwaniem null. Nazwe testu tier 2 wyrownac do 'true before'.

### CD-191 [minor] R3652 pada (nie skip) u kazdego GM-a, ktory kiedykolwiek przelaczyl widok Map/Table

- **Gdzie:** `scripts/tests-tier1.mjs:9177` (obszar: testy / odpornosc na stan swiata; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: T1-2-02)
- **Dowód:** Test zada must(!game.user.getFlag(MODULE_ID, 'investigationView')). Modul zapisuje ten flag trwale na User GM-a przy kazdym przelaczeniu widoku (scripts/investigation.mjs:2622 game.user.setFlag(MODULE_ID, 'investigationView', key)); nic go nie usuwa poza dwoma testami tier 2, ktore przywracaja stan (tests-tier2.mjs:112771, 114517). must() wpisuje porazke (tests-kit.mjs:133-138), wiec game.drpg.runTests() u GM-a, ktory uzywal przelacznika, liczy R3652 jako failed. Harness tego nie widzi, bo GM harnessu nigdy nie ma flagi.
- **Scenariusz:** Na stole: GM otwiera Investigation, klika Table (zapis flagi), potem game.drpg.runTests(): R3652 FAIL 'this GM has a view flag already'.
- **Skutek:** Falszywa czerwien przy stole - 'failed must be zero' przestaje byc zero z powodu, ktory nie jest bledem modulu; uczy ignorowac liczbe porazek (ten sam mechanizm, co w CLAUDE.md przy dwunastu 'known' porazkach).
- **Zalecenie:** Podstawic w tescie getFlag na czas pomiaru (tak jak podstawiony jest setFlag w 9181-9182), zeby domyslny widok byl czytany 'bez flagi' niezaleznie od uzytkownika, albo przynajmniej uczynic z tego needs() z sonda env (stan tej przegladarki).

### CD-192 [minor] Wymagania swiata sprawdzane przez must() zamiast needs(world.*) - pusty swiat daje FAIL zamiast skip (regula 7 kontraktu)

- **Gdzie:** `scripts/tests-tier1.mjs:10975 (R3332), 11057 (R3151), 11231 (R3152), 12256 (R114), 12404 (R116), 12456 (R433), 12491 (R434), 12672 (R120)` (obszar: testy / kontrakt; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-2-04)
- **Dowód:** Np. must(someone, 'the world holds no character to ask about'), must(game.scenes.contents[0], ...), must(scene && character, ...). Kontrakt (.claude/rules/tests.md, reguly 1 i 7): 'World requirements skip, they do not fail', a test czytajacy swiat pyta needs(world.atLeast(...)); kit ma wiersze scenes i livingStudents (tests-kit.mjs WORLD). must() wpisuje porazke (tests-kit.mjs:133-138). W harnessie wszystko jest, wiec nic nie pada; na swiecie bez postaci lub sceny osiem testow porazkuje.
- **Scenariusz:** Swiat bez aktora typu character: game.drpg.runTests() - R3332, R3151, R3152, R116, R433, R434 FAIL 'Precondition'.
- **Skutek:** Porazki, ktore sa faktem swiata, a nie wynikiem modulu; niewidoczne dla tests-lint (regula 2 lapie tylko needs z czymkolwiek innym niz env/world, nie must na swiecie).
- **Zalecenie:** Zamienic na needs(world.atLeast('livingStudents')) / needs(world.atLeast('scenes')) przed pierwszym odczytem; must zostawic dla 'zrodlo sie wczytalo'.

### CD-193 [minor] R8839: przypadek 'a mute that rejects ... never throws' nie wykryje braku .catch

- **Gdzie:** `scripts/tests-tier1.mjs:32331-32338; scripts/voice-client.mjs:974-980` (obszar: testy / głos (voice-client.mjs followHold); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-4-02)
- **Dowód:** followHold odpala mute() jako `void Promise.resolve(...).catch(...)` i synchronicznie zwraca plan. Test owija run() w try/catch, czeka jeden tick i asercją sprawdza threw: false oraz throws: 'mute'. Odrzucenie wewnętrznej obietnicy nie przechodzi przez try/catch testu. Bez `.catch` w module zostałoby nieobsłużone odrzucenie, a test i tak by przeszedł. Bieg tier 1 nie liczy nieobsłużonych odrzuceń: harness zapisuje je w globalThis.__errors (client-entry.mjs:65), ale 01-runtests tego nie czyta (grep __errors w scenarios: brak 01-runtests), a w Foundry nikt tego nie liczy.
- **Scenariusz:** W kopii modułu usuń `.catch(err => error(...))` przy mute w followHold i uruchom `--only R8839`. Oczekiwane: zielono (brak próby, wniosek z czytania).
- **Skutek:** Obietnica 'never throws' dla odrzuconego mute nie jest mierzona. Regresja dałaby nieobsłużone odrzucenia przy każdej zmianie przycisku mikrofonu.
- **Zalecenie:** W tym przypadku podstawić `error`/log (followHold ma parametr log, ale błąd idzie przez moduł `error`) albo nasłuchiwać 'unhandledrejection' na czas testu i wymagać zera zdarzeń. Alternatywnie zwracać z followHold obietnicę ruchu i czekać na nią.

### CD-194 [minor] R3821 w tier 1 moze naprawde zapisac silencedDead, gdy pierwszy student swiata jest smiercia trzymana przez GM-ow

- **Gdzie:** `scripts/tests-tier1.mjs:38272-38276; scripts/incident-store.mjs:1000-1006` (obszar: testy / kontrakt tier 1 (read-only); pewność: medium; stół potrzebny: tak; odczyt: read; źródło: T1-5-01)
- **Dowód:** Test bierze studentActors()[0] i wola I.silenceDeadNow(student) bez wstrzykniecia deadForGm/published (funkcja je przyjmuje), zakladajac 'a living student refused'. silenceDeadNow pisze castStore.patch(RECORD, { silencedDead: { [id]: true } }), gdy isDeadForGm(actor) && !isDeceased(actor). Test nie sprawdza, ze student zyje. W harnessie (01-runtests A1/A2) nikt nie jest smiercia niepublikowana, wiec tam to przechodzi. Z czytania kodu; bez proby na stole.
- **Scenariusz:** Na prawdziwym swiecie: morderstwo rozstrzygniete, cialo jeszcze nieodkryte (smierc w sklepie deaths, flaga niepublikowana), ofiara jest pierwsza w studentActors(); GM uruchamia game.drpg.runTests().
- **Skutek:** Tier 1, ktory ma byc tylko do odczytu, zapisuje do sklepu GM-ow (synchronizowanego do innych GM-ow) 'Silence now' ofiary - glos ofiary jest przesuwany przed odkryciem ciala; test przy tym pada, ale zapis juz poszedl.
- **Zalecenie:** Wolac I.silenceDeadNow(stand-in, { deadForGm: () => false, published: () => false }) albo na aktorze-zastepcy; ewentualnie must(!isDeadForGm(student)).

### CD-195 [minor] R8835 czyta i czysci rzeczywisty stan raportow sluchu modulu zamiast wlasnej mapy

- **Gdzie:** `scripts/tests-tier1.mjs:32516-32532; scripts/voice.mjs:2623` (obszar: testy / zaleznosc od stanu; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: T1-5-02)
- **Dowód:** Test wysyla raport jako pierwszy gracz swiata przez V.onVoiceSocket i czyta V.hearingLines() bez argumentu, czyli z modulowego hearingReports; oczekuje dokladnie dwoch linii i [] po pustym raporcie. hearingLines(reports = hearingReports) przyjmuje mape, ale test jej nie podaje. W finally send([]) usuwa wiersz tego gracza. Z czytania kodu.
- **Scenariusz:** Przy stole z LiveKit inny gracz zglosil, ze kogos nie slyszy (raport w hearingReports GM-a); GM uruchamia runTests().
- **Skutek:** Test pada falszywie (dodatkowe linie innego sluchacza w lines i cleared), a prawdziwy raport pierwszego gracza zostaje nadpisany i wyczyszczony do nastepnego raportu z jego przegladarki - GM traci diagnoze akurat wtedy, gdy glos szwankuje.
- **Zalecenie:** Czytac przez wlasna mape (hearingLines(map)) albo zapisac i przywrocic hearingReports; sprawdzac tylko wiersze nadawcy testu.

### CD-196 [minor] R5431, R5432, R5434: 'same' porownuje dwa odczyty kaskady bez sprawdzenia, ze ktorykolwiek trafil w regule

- **Gdzie:** `scripts/tests-tier1.mjs:57797 (R5431), 57846 (R5432), 57917 (R5434)` (obszar: testy / kaskada CSS; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-8-01)
- **Dowód:** `same: stableJson(look(gm)) === stableJson(look(plain))`, a `look` zwraca `C.winner(...)?.value ?? null` dla tla, krawedzi i --brush (R5432: border-left i --kind). Gdy fixture przestanie pasowac do arkuszy (np. zmiana nazwy klasy kafla albo `drpg-gm-route`), obie strony to [null, null, null] i `same` jest true. Czesc 'chip' w tych testach czyta reguly `.drpg-action-gm`, ktore pasuja niezaleznie od kafla, wiec go nie chroni. R4109, R4110, R5860, R4112 i R5840 maja wlasnie ta straz (must(...!== null), 'the r112 review's P3'), a te trzy nie. Z czytania kodu, bez proby.
- **Scenariusz:** W kopii zmienic selektory w stained-glass.css/danganronpa.css tak, by `.drpg-action-button[data-drpg-cost-kind]` nie dostawal tla ani krawedzi w zadnym motywie; R5431 nadal czyta same: true.
- **Skutek:** Przy dryfie markup/CSS test 'kafel GM wyglada jak zwykly' moze przejsc, choc nic nie zmierzyl; wykrywa tylko regresje, gdy fixture nadal trafia w reguly.
- **Zalecenie:** Dodac przed porownaniem must(look(plain).some(v => v !== null), '... this would measure nothing'), jak w R4110/R5860.

### CD-197 [minor] aloneTogether sprawdza fixture przez ok()/equal(), wiec 123 testy maja z gory zaliczone asercje - licznik 'measured nothing' nie zlapie testu, ktorego wlasna asercja sie nie wykona

- **Gdzie:** `scripts/tests-tier2.mjs:851, 853, 858 (helper); 123 wywolan w pliku` (obszar: testy tier 2 / kontrakt regula 1; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-1-03)
- **Dowód:** tests-kit.mjs:110-116: ok() zwieksza current.assertions. aloneTogether robi ok(tokens.every(Boolean)), ok(room), equal(othersInRoom...) - warunki fixture, nie zachowania modulu. Inne helpery w tym samym pliku uzywaja must() z 'this would measure nothing' (np. standAlone 2690-2700, ten sam ksztalt). W przeczytanych wywolaniach (lightsOnOne, 'a second declaration...', CASE-27, withBodyTile) glowne asercje sa bezwarunkowe, wiec dzis nic nie przepuszcza.
- **Scenariusz:** Test, ktory woła aloneTogether, a jego wlasne equal jest w galezi, ktora sie nie wykonuje - runner liczy go jako passed (3 asercje fixture).
- **Skutek:** Ryzyko na przyszlosc: zabezpieczenie z reguly 1 jest wylaczone dla kazdego testu stojacego dwoch uczniow; porazka fixture raportowana jako porazka modulu zamiast 'measure nothing'.
- **Zalecenie:** Zamienic trzy asercje w aloneTogether na must() (tak jak standAlone).

### CD-198 [minor] Wymagania swiata/srodowiska sprawdzane przez must() zamiast needs() (regula 7: 'world requirements skip, they do not fail')

- **Gdzie:** `scripts/tests-tier2.mjs:8437 (CASE-32: needs tylko sceneOnScreen, a must(placed.length >= 3) - jest probe studentsInRooms); 8859 (TEXT-21: must(game.i18n.lang !== 'pl') - jezyk strony to fakt srodowiska); 8661 (ITEM-21); 9757 i 9826 (CTRL-19, r122-H-R1: needs studentTokensOnScreen, must na uczniow z cast stojacych na scenie); 9665 (CASE-27: playerAndCharacters() must na connected player bez needs connectedPlayersWithCharacter); 5296 (forged Observe undo: needs connectedPlayersWithCharacter = wlasciciel postaci, a test bierze u.character = przypisana postac - inny warunek; to samo w 13659, 117635, 122618 poza porcja)` (obszar: testy tier 2 / kontrakt regula 2 i 7; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-1-04)
- **Dowód:** tests-kit.mjs:798-821: probe studentsInRooms, connectedPlayersWithCharacter istnieja. W swiecie harnessu warunki sa spelnione, wiec dzis zielone; w mniejszym swiecie (lokalna bramka, swiat stolu) te testy padna zamiast sie pominac.
- **Scenariusz:** Uruchomic tier 2 na swiecie z 2 uczniami w pokojach (CASE-32) albo na stronie po polsku (TEXT-21): FAIL zamiast SKIP.
- **Skutek:** Czerwien, ktora nie jest bledem modulu, w swiecie innym niz harnessowy; podwaza 'failed must be zero'.
- **Zalecenie:** needs(world.atLeast('studentsInRooms', 3)), needs(world.atLeast('connectedPlayersWithCharacter', 1)) przed playerAndCharacters; dla jezyka strony wiersz env w kicie; w forged Observe undo szukac gracza po wlasnosci (jak probe), nie po u.character.

### CD-199 [minor] E60-T16 na harnessie mierzy tylko kopie i odbicie zapisu gracza; droga nakladania wygladu z tytulu nie jest mierzona, 'drawn:false' nie odroznia braku rzutu od braku wygladu, a test zalezy od niepinowanego diceLookKind

- **Gdzie:** `scripts/tests-tier2.mjs:100363-100503; scripts/dice-look.mjs:154-166; scripts/settings.mjs:1531-1539, 1584-1589` (obszar: testy / dice-look.mjs; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-11-02)
- **Dowód:** Harness bootuje Daggerheart 2.12.9 (module.json verified), wiec 'roles' = true i test oczekuje drawn:false, reroll:false, own:['[]'], history:[false,[null,null]], marks wszystkie false (100494-100496) - z tytulu ('a player's drawn roll, its Reroll and a GM's own roll each reach diceSoNiceRollStart with that look') mierzone sa tylko copy i forged; komentarz 100483-100491 mowi to uczciwie, tytul nie. drawn liczone jako 'laidOf(throws).every(...) && throws.length > 0' (100436) - false wychodzi tez wtedy, gdy zaden rzut nie dotarl do showForRoll. Test ustawia forceDiceLook i diceLookSource, ale nie diceLookKind: tableDualityLookFor na 2.10+ zwraca DAGGERHEART_DICE dla wyboru 'daggerheart' (dice-look.mjs:158), wiec w swiecie, gdzie GM wybral wyglad Daggerhearta (np. sandbox lokalnej bramki), own nie bedzie ['[]'] i test padnie z powodu stanu swiata, nie modulu.
- **Scenariusz:** Z czytania: ustawic diceLookKind='daggerheart' przed testem -> diceLookChoice()='daggerheart' -> layOnThrow naklada kolorsety -> own != ['[]'] -> czerwony. Na harnessie (domyslne 'dsn') zielony niezaleznie od tego, czy droga pre-2.10 dziala.
- **Skutek:** Droga nakladania wygladu stolu dla Daggerheart < 2.10 (minimum 2.6.5 w module.json) nie jest mierzona nigdzie bezglowo; test jest wrazliwy na ustawienie swiata w local gate.
- **Zalecenie:** Ustawic i przywrocic diceLookKind='dsn' w tescie; dla drogi < 2.10 wolac L.layOnThrow(context, { id: 'daggerheart', version: '2.9.x' }) jak robi test E108 (100626); osobno asercja throws.length > 0 dla drawn/reroll; doprecyzowac tytul.

### CD-200 [minor] E49-A8-T1 nie sprawdza, ze Details sie otworzyly - 'okno sie nie ruszylo' przechodzi trywialnie, gdy klik nic nie robi

- **Gdzie:** `scripts/tests-tier2.mjs:106092-106141 (klik 106124, asercja 106129, 106140)` (obszar: tests/measured-nothing; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: T2-12-02)
- **Dowód:** Test ustawia actionDetailsOpen=false, klika `.drpg-action-details-toggle` przez `?.click()` i porownuje rozmiar okna przed i po. Nigdzie nie czyta aria-expanded toggla ani braku `inert` na `.drpg-action-details-box` (action-menus.mjs:444-445). Jesli klik nie przelaczy szczegolow (handler nie podpiety, inna klasa), rozmiary sa rowne z definicji, `outside` liczy li w zamknietym boxie, a test jest zielony. Test pomijany headless (env.layout), wiec dziala tylko w local gate.
- **Scenariusz:** Z czytania kodu; brak proby (potrzebny layout Chromium/Foundry).
- **Skutek:** LIVE-E49-A8-01 moze zostac zaliczony w local gate bez otwarcia Details - pomiar zamyka sie na stanie zamknietym.
- **Zalecenie:** Po kliku must(toggle.getAttribute('aria-expanded') === 'true' && !box.hasAttribute('inert')), a najlepiej porownac wysokosc boxu (musi wzrosnac) przy stalej wysokosci okna.

### CD-201 [minor] E110-T4: polowa 'the engine that plays a state runs on the primary alone' jest czytana tylko na primary i powtarza wzor z kodu - mutant bez straznika isPrimaryGm() przechodzi

- **Gdzie:** `scripts/tests-tier2.mjs:113486` (obszar: testy / muzyka; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-13-02)
- **Dowód:** read.primary = [isPrimaryGm(), M.musicStatus().enabled === (isPrimaryGm() && getSetting(SETTINGS.musicEnabled) === true)]. music-play.mjs:410-414 `enabled()` to dokladnie `if (!isPrimaryGm()) return false; return getSetting(musicEnabled) === true`. Test ma needs(env.primaryGm()), wiec isPrimaryGm() jest zawsze true i asercja sprowadza sie do 'enabled === ustawienie' - usuniecie linii 411 (silnik gra na kazdym GM-ie) zostawia test zielony. Grep: zaden inny test w scripts/tests-*.mjs ani scenariusz nie czyta musicStatus().enabled.
- **Scenariusz:** Mutant w kopii: usunac `if (!isPrimaryGm()) return false;` z music-play.mjs:411 - test E110-T4 nadal przechodzi (z czytania kodu; nie uruchamiane).
- **Skutek:** Nazwa testu obiecuje, ze silnik muzyki dziala tylko na glownym GM-ie (dwa GM-y = dwa crossfade'y), a test tego nie mierzy.
- **Zalecenie:** Zmierzyc na nie-primary: standInUser GM sortujacy sie pierwszy + onGmReady (jak E132 PRIM-03), wtedy musicStatus().enabled === false; albo usunac te polowe z nazwy.

### CD-202 [minor] Owijki socket.emit, Hooks i ui.notifications instalowane przed try - wyciekaja, gdy fixture aloneTogether albo flushTraceDigest rzuci

- **Gdzie:** `scripts/tests-tier2.mjs:15331-15383 (A11-7), 15560-15578 (PV6), 15661-15697 (PV7), 15793-15835 (A11-8), 16074-16134 (r1-G1 clocks), 16302-16356 (r1-G2), 16507-16581 (r2-G1, takze ui.notifications.info), 16788-16890 (r2-G3, takze info i warn), 17207-17279 (r1-G4 ends, takze notes.info), 17975-18010 (sec1 open)` (obszar: testy / sprzatanie tier 2; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-2-03)
- **Dowód:** W kazdym z tych testow: `socket.emit = function(...)`, `Hooks.on("createChatMessage", ...)` (czasem tez drpgActionResolved i podmiana ui.notifications.info/warn) sa ustawiane, potem `await aloneTogether(...)` i `await flushTraceDigest()`, a dopiero potem `try { ... } finally { przywrocenie }`. aloneTogether (tests-tier2.mjs:843-866) uzywa ok()/equal() zamiast must(), wiec przy braku wolnego pokoju lub tokenu idzie dalej do `t.update(positionIn(undefined,...))` i moze rzucic. Runner (tests.mjs:560-590) nie przywraca socket.emit ani hookow - tylko swiat przez restore(snap).
- **Scenariusz:** Swiat z zajetymi wszystkimi nazwanymi pokojami: aloneTogether falszuje ok(room), rzuca na update; owijka socket.emit i hook createChatMessage zostaja w stronie do konca przebiegu, nastepne testy owijaja juz owiniety emit (lancuch), a ui.notifications.info zostaje podmienione.
- **Skutek:** Tylko po teście, ktory i tak juz pada; funkcjonalnie owijki przepuszczaja wywolania dalej, ale tablice packets/made rosna do konca przebiegu i kolejne testy dostaja stos owijek - trudniej zrozumiec nastepny czerwony wynik.
- **Zalecenie:** Przeniesc aloneTogether/flushTraceDigest przed instalacje owijek albo instalacje do wnetrza try (jak w A11-5, 15073-15090, gdzie owijka ma wlasny try/finally).

### CD-203 [minor] 'a sound that plays is never reported as unplayable' nie sprawdza, ze dzwiek w ogole poszedl

- **Gdzie:** `scripts/tests-tier2.mjs:42280-42322` (obszar: tests / mierzy nic przy cichym wyjsciu; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-5-02)
- **Dowód:** Jedyna asercja o zachowaniu jest negatywna: `!diagnoseSfx().unplayable.includes(FILE)` po `playSfx('verdict')`. Wartosc zwrocona przez playSfx nie jest czytana. sfx-play.mjs `fire` (611-640) wraca false bez zadnego raportu przy cooldownie (`lastPlayed` < COOLDOWN_MS), zablokowanym audio, braku pliku i glosnosci 0 - wtedy test przechodzi, nic nie mierzac. Dwie pozostale asercje to warunki wstepne liczone jako pomiar (`equal(SFX_EVENTS.verdict?.vary, false)`, `ok(!complainedBefore)`), wiec licznik 'measured nothing' tego nie zlapie. Bliźniaczy test 42632 robi to dobrze: podmienia AudioHelper.play i wymaga `heard.includes(FILE)`. Plik 'modules/dice-so-nice/sounds/dicehit.mp3' zakladany jako obecny ('this install certainly has').
- **Scenariusz:** Wywolac test zaraz po innym, ktory zagral 'verdict' w oknie COOLDOWN_MS (albo z suwakiem dzwieku na 0): przechodzi, choc nic nie odegrano.
- **Skutek:** Regresja typu `bend` w galezi bez wariacji nie zostanie wykryta, jesli dzwiek nie dotrze do AudioHelper.play.
- **Zalecenie:** Jak w 42632: przechwycic AudioHelper.play i wymagac, by FILE do niego dotarl, oraz `ok(playSfx('verdict', { force: true }))`; warunki wstepne zamienic na must().

### CD-204 [minor] Fixture'y z game.actors zamiast cast(n) - pierwszy 'character' moze byc Monokuma, Monocub lub zmarlym; zaleznosc od kolejnosci

- **Gdzie:** `scripts/tests-tier2.mjs:39828, 40136, 40203, 41391, 42464, 42549, 47824` (obszar: tests / kontrakt (regula 7) i kolejnosc; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-5-04)
- **Dowód:** Kontrakt: 'Fixtures come from cast(n) and world.*'. Te testy biora `game.actors.find/filter(a => a.type === 'character')[0]` (41391: z roomOfActor). 42464 daje temu aktorowi narzedzia przez grantItem BEZ override - komentarz w 42097-42103 opisuje, ze dokladnie ten wzorzec padal 'could not make an item of category tool', bo torba byla pelna po wczesniejszych testach; 42446 nadal jest podatny (usuwa narzedzie po kazdym kroku, ale nie chroni przed pelna torba z poprzednich testow). Ponadto 39811, 40121, 40187 kasuja Truth Bullety bez T.dropSecret (inne testy porcji to robia) - przywraca to dopiero gmStoreHold runnera.
- **Scenariusz:** Swiat, w ktorym pierwszy 'character' to Monokuma albo zmarly z pelna torba: 42446 pada na grantItem, 40187/40121 licza bullety na nie-uczniu.
- **Skutek:** Falszywe czerwone zalezne od swiata i kolejnosci; latwo pomylic z regresja.
- **Zalecenie:** Zastapic cast(1)/cast(2); w 42470 dodac override: true; po usunieciu bulleta wolac dropSecret jak 45658-45662.

### CD-205 [minor] 'Analyze outside a Class Trial still costs exactly one action' nie mierzy kosztu jednej akcji; odmowa czytana tylko jako null

- **Gdzie:** `scripts/tests-tier2.mjs:50763-50810` (obszar: testy / cena akcji; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-6-02)
- **Dowód:** Test ustawia actions 0, Hope 5, Sanity 0 i sprawdza equal(performAction(who,'analyze'), null) oraz brak zmiany Hope/Sanity. Nie ma przebiegu z 1 akcja (koszt 'exactly one'), a null jest tez odpowiedzia na kazda inna odmowe i na okno odpowiedziane null przez answerDialogs runnera - test 'the trial shuts everything...' (49087-49090) sam pisze, ze 'it returned null' to takze odpowiedz akcji bez pracy i dlatego czyta zdanie odmowy. Warstwa ceny jest pokryta osobno przez quotePrice (tests-tier2.mjs:38047-38052), wiec ten test jest w duzej mierze duplikatem slabszej wersji.
- **Scenariusz:** Mutacja: Analyze w Daily Life darmowe (lancuch ceny pusty) - performAction otworzy picker, runner odpowie null, Hope/Sanity bez zmian: test zielony (z czytania, bez proby).
- **Skutek:** Nazwa obiecuje wiecej niz mierzy; regresja 'Analyze za darmo w dzien' mogla by przejsc tym testem (choc nie testem quotePrice).
- **Zalecenie:** Czytac zdanie odmowy (jak 49117-49118) i dodac przebieg z 1 akcja, sprawdzajacy spadek o 1; albo zmienic nazwe na to, co mierzy.

### CD-206 [minor] Test 'the old cards' rewrite that did not read back' puszcza klauzulę po całym logu czatu, a połyka tylko ChatMessage.updateDocuments; komentarz mówi, że nic nie zapisuje

- **Gdzie:** `scripts/tests-tier2.mjs:62644-62700 (komentarz 62651-62652, wywołanie 62683); scripts/migrate.mjs:888-900, 1673-1702` (obszar: tests / tier 2 / sprzątanie; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-7-01)
- **Dowód:** Komentarz: 'The runner's pass reads the whole log but writes nothing, the writes being swallowed'. migrate1_2_0({only:['neutraliseOldCards']}) woła clause.run = neutraliseOldCards() bez 'messages', więc owed() idzie po game.messages.contents. Połknięte jest tylko ChatMessage.updateDocuments (62676). Nie są połknięte: updateSecret(...) dla wpisów z 'placed' (migrate.mjs:1678-1684), które zapisuje słowa w tej przeglądarce (remember) i wysyła je graczom przez sendWords (secret.mjs:1541-1554), oraz unsetFlag per klucz (migrate.mjs:1693-1700; na v14 pusty, bo jest ForcedDeletion). Wniosek z czytania kodu, bez próby.
- **Scenariusz:** Świat przy stole (tier 2 pisze do świata), w którym jakaś stara karta wątku nadal 'owes' (np. lift przy upgrade się nie udał albo reguła veiledToday objęła kartę po zmianie wersji). Uruchomić tier 2: przebieg runnera w tym teście wywoła updateSecret na prawdziwej karcie stołu i wyśle jej słowa graczowi z wątku, mimo że updateDocuments jest połknięte.
- **Skutek:** W typowym świecie po udanej migracji realne karty nie są 'owed', więc nic się nie dzieje - stąd minor. Ale komentarz twierdzi więcej niż kod gwarantuje, a w przypadku brzegowym test dotyka kart stołu i wysyła pakiety graczom (wbrew zasadzie z E05 fix r2-G4, że suite neutralizuje tylko swoje fixture'y).
- **Zalecenie:** Poprawić komentarz albo zawęzić przebieg: np. przekazać klauzuli listę wiadomości przez ctx w trybie testu, lub na czas przebiegu podstawić też updateSecret/sendWords; ewentualnie przed przebiegiem sprawdzić (must), że poza dwiema fixture'ami nic w logu nie jest 'owed'.

### CD-207 [minor] Test kompaktowania nie sprawdza, że wiersz i tombstone 'pod cięciem' w ogóle były w store przed cięciem

- **Gdzie:** `scripts/tests-tier2.mjs:61418-61427` (obszar: tests / gm-store; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-7-02)
- **Dowód:** mergeIn wkłada wiersz 'under' (t: old-2000) i tombstone 'buried' (d: old-2000), po czym od razu applyGmStoreCuts i jedyna asercja tej połowy jest negatywna: ok(!has(under) && !tombstone(buried)). Brak odczytu has(under)/tombstone(buried) przed cięciem. Gdyby merge odrzucił te wpisy z innego powodu, asercja przechodzi bez pomiaru cięcia (wzorzec 'stackShapes' z CLAUDE.md). Ryzyko niskie: ten sam merge przyjmuje wiersz gone('L') i tombstone'y here/O/Y, co dalsza część testu sprawdza. Bez próby.
- **Scenariusz:** Mutacja w kopii: gm-store mergeIn odrzuca wpisy ze stemplem < jakiś próg (np. old-1000) - test dalej zielony w tej połowie, bo 'under' i 'buried' nigdy nie weszły.
- **Skutek:** Połowa testu o tym, że cięcie resetu zabiera wiersze i tombstone'y pod znakiem wodnym, może nie mierzyć cięcia.
- **Zalecenie:** Przed applyGmStoreCuts dodać must(S.bulletStore.has(under) && S.bulletStore.tombstone(buried) > 0, '... this would measure nothing').

### CD-208 [minor] Dwa testy pulapek 'alone' uznaja za wypalenie pulapki dowolna nowa wiadomosc na czacie, a nie firedAt

- **Gdzie:** `scripts/tests-tier2.mjs:75154-75164 (a trap that waits for somebody alone counts the room on the scene the crossing happened on), 75968-75970 (a student a send-back put in a room past the rules keeps no trap ... quiet)` (obszar: testy / slaby pomiar; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-8-03)
- **Dowód:** fires/spoke = until(() => game.messages.size > count, 3000). Oczekiwane 'true' (75181 dwa razy, 75998 raz) spelnia kazda wiadomosc, ktora wpadnie w ciagu 3 s - takze opozniony digest sladow albo karta postepu projektu pulapki (count brany po addProgress + settle). Gdy pulapka nie wypali, until(armed === 0) w 75159 tylko wygasa bez asercji i test dalej zwraca true. Ten sam plik w tescie 75340 mierzy to dokladnie: P.secretsOf(id).trigger.firedAt (75400).
- **Scenariusz:** Z czytania: mutant, ktory nie wypala pulapki, a modul w tym czasie wysyla inna wiadomosc, daje zielony wynik. Kontrola 'together' (oczekiwane false) w 75166 ogranicza ryzyko w pierwszym tescie, w drugim kontroli nie ma.
- **Skutek:** Test bezpieczenstwa (E12 r1-G4, r2-H3: kto liczy sie jako sam w pokoju) moze przejsc, nie mierzac pulapki; ryzyko zalezne od tla wiadomosci, nie zmierzone.
- **Zalecenie:** Mierzyc jak w 75399-75408: Boolean(P.secretsOf(made.id).trigger?.firedAt), i asercja na armed po rearm.

### CD-209 [minor] E14-T3: 'tunel i ruch GM-a nie pytaja o klucz' sprawdzane tylko jako 'nie odmowione slowami klucza'

- **Gdzie:** `scripts/tests-tier2.mjs:84389-84411` (obszar: testy / slaby pomiar negatywny; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-9-06)
- **Dowód:** door() zwraca crossingVerdict(...) === shut; read.keyless[2] (tunel) i [3] (ruch GM-a) oczekuja false, co przechodzi przy kazdej innej odmowie. Komentarz uzasadnia to biegiem w Class Trial, ale test ustawia setClock dailyLife tuz przed pomiarem (84401), wiec mozna porownac z true. mayEnterBedroom nie jest pytane dla tych dwoch przypadkow.
- **Scenariusz:** Mutacja crossingVerdict zwracajaca np. 'cannotNow' dla via: 'passage' - test nadal zielony.
- **Skutek:** Regresja, w ktorej tunel/ruch GM-a do cudzej sypialni jest odmawiany z innego powodu, przechodzi.
- **Zalecenie:** Dla keyless[2..3] porownac z true (zegar jest juz w dailyLife).

### CD-210 [minor] R1b (bridgeTableProblems krok 3) uznaje za straz kazda funkcje eksportowana przez bridge-guards.mjs, takze nie-straze

- **Gdzie:** `scripts/tests-kit.mjs:2185, 2214-2219` (obszar: tests-kit / R1b, model zaufania; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: TX-1-03)
- **Dowód:** `exported = new Set(Object.values(guards).filter(fn))` - caly namespace bridge-guards.mjs, ktory eksportuje tez senderOf, ownsActor, reasonOf, refuse, tellRefused, requestLabel, judge, cancelRequest, registerBridgeReplies, bridgeRequest, relayRefusal... (grep eksportow). Wpis guards: [knownSender, G.registerBridgeReplies] przechodzi krok 3. Fixture R1b (tests-tier0.mjs:369-382) nie zasadza takiego bledu.
- **Scenariusz:** Deklaracja z guards: [G.knownSender, G.cancelRequest] i bez pol id: bridgeTableProblems nie zglasza nic, a 'straz' nigdy nie odmawia.
- **Skutek:** Sprawdzian ksztaltu tabel mostu moze przepuscic straz, ktora niczego nie sprawdza. Lagodzone: krok 4 wymaga knownSender/gmOnly na poczatku, krok 6 wymaga pokrycia pol id przez covers lub claims.
- **Zalecenie:** Zawezic `exported` do knownSender, guard[A-Z]* i fabryk (guard.factory), dodac taki przypadek do fixture R1b.

### CD-211 [minor] killCharacter niszczy Truth Bullets przed zapisem flagi smierci; gdy flaga nie wejdzie, student zyje bez swoich bulletow

- **Gdzie:** `scripts/death.mjs:222-228 (killCharacter), 452-466 (destroyBullets), 64-65 i 86-91 (markDeceased)` (obszar: utrata danych (rzadki scenariusz); pewność: low; stół potrzebny: nie; odczyt: read; źródło: C-murder-1-04)
- **Dowód:** Z czytania. W galezi publicznej najpierw destroyBullets (dropSecret wpisow klucza i deleteEmbeddedDocuments), potem markDeceased; gdy actor.setFlag rzuci, markDeceased zwraca null i killCharacter konczy 'return null' (228). Komentarz markDeceased mowi, ze null 'is what killCharacter reads to decide whether the rest of the procedure should run' - ale nieodwracalna czesc juz przebiegla. publishDeath (554-565) ma ten sam porzadek.
- **Scenariusz:** Zapis flagi deceased odrzucony (np. blad walidacji/serwera) przy smierci od razu publicznej: bullety i wpisy klucza znikaja, student pozostaje zywy dla stolu.
- **Skutek:** Nieodwracalna strata wnioskow gracza przy rzadkim bledzie zapisu.
- **Zalecenie:** Najpierw markDeceased, potem destroyBullets (zebrane jak teraz z bulletsHeldBy przed zapisem), albo nie niszczyc, gdy rekord nie wszedl.

### CD-212 [minor] onGmLeft konczy znalezisko GM-a, ktory tylko stracil gniazdo - drugi scoring tej samej obserwacji nadpisuje wynik

- **Gdzie:** `scripts/observe.mjs:1846-1849, 1500-1523, 919-941` (obszar: wyscig dwoch GM-ow - Observe, okno opisu; pewność: low; stół potrzebny: tak; odczyt: read; źródło: D-invest-2-03)
- **Dowód:** Z czytania: przy userConnected(connected=false) primary wywoluje recoverDescribing({gm}) i ponownie resolveObserve dla wierszy z describing.gm tego GM-a. Straz 'describing.has(key)' (:803) jest pamiecia przegladarki, wiec na nowym primary nie blokuje. Jesli GM nie przeladowal strony (chwilowa utrata polaczenia, a jego okno opisu nadal stoi), po odpowiedzi w tym oknie jego scoreObserve idzie dalej: mintFindCopy trafia HELD -> alreadyHeld (szept do gracza 'juz masz kopie'), item null, noticeSecretProject moze podzielic projekt drugi raz, a keepResult zapisuje entry.result z bulletId:null nowszym stemplem, nadpisujac wynik odzyskania. Kolejny Reroll (undoPrevious) nie usunie wtedy pocisku. Nie wiem, czy Foundry v14 po reconnect gniazda przeladowuje strone - jesli tak, scenariusz nie zachodzi.
- **Scenariusz:** 1) Dwoch GM-ow; GM A (primary) ma otwarte okno opisu znaleziska gracza. 2) A traci polaczenie na kilka sekund bez przeladowania; GM B zostaje primary i konczy wiersz (kopia powstaje). 3) A wraca i zatwierdza okno. 4) Gracz dostaje 'juz masz kopie', wiersz observe ma result.bulletId null; Reroll tej obserwacji nie zabiera pocisku.
- **Skutek:** Rzadkie: wymaga zerwania gniazda w czasie stojacego okna opisu. Skutek: mylacy szept, podwojny szept o projekcie i rozjechany wynik dla Rerolla.
- **Zalecenie:** Przed zapisem wyniku w scoreObserve odczytac wiersz ze sklepu i nie pisac, gdy ma juz result (albo gdy describing.gm != game.user.id); ewentualnie w onGmLeft odczekac krotko i sprawdzic, czy GM nie wrocil.

### CD-213 [minor] Ogon czyta tailStore bez whenHydrated przy przejsciu, Dashu i koncu dnia

- **Gdzie:** `scripts/tail-gm.mjs:44-46,118-121,146-148,157-159` (obszar: wyscig F5 / przejecie glownego GM-a; pewność: low; stół potrzebny: nie; odczyt: read; źródło: H-world-7-02)
- **Dowód:** startTail czeka na tailStore.whenHydrated() (linia 65), ale tailsUnderWay() (uzywane przez onTailCrossing, tailsAfterDash i endAllTails) czyta tailStore.entries() od razu. Sasiednie pliki tej samej warstwy czekaja zawsze (doors-gm.mjs:115,179,233; eavesdrop-gm.mjs:118). Przejscie rozstrzyga sie po SETTLE_MS = 2000 (crossing-settle.mjs:26), a otwarcie magazynu moze czekac do TIMING.gmStoreOpenMs = 16000 (config.mjs:526). Brak proby.
- **Scenariusz:** Dwoch GM-ow, ogon trwa. Glowny GM robi F5 albo wychodzi i drugi zostaje glownym. W ciagu pierwszych sekund, zanim magazyn tails sie nawodni, sledzony przechodzi do innego pokoju (lub wykonuje Dash).
- **Skutek:** Karta 'X idzie do Y' nie zostaje wyslana albo Dash nie zrywa ogona, bez sladu w logu; rzadkie okno czasowe.
- **Zalecenie:** W onTailCrossing, tailsAfterDash i endAllTails dodac 'await tailStore.whenHydrated()' przed tailsUnderWay(), jak w doors-gm.mjs.

### CD-214 [minor] zoneCoverage probkuje na wysokosci 0, a tokenZone na wysokosci tokenu

- **Gdzie:** `scripts/zone-geometry.mjs:138` (obszar: poprawnosc (v14 Levels); pewność: low; stół potrzebny: tak; odczyt: read; źródło: H-world-7-03)
- **Dowód:** zoneAt(regions, x, y, 0) w zoneCoverage, podczas gdy tokenZone przekazuje Number(tokenDoc.elevation) (linia 114), a regionHolds pyta testPoint z elevation. Region v14 to bryla; sala na poziomie, ktorego dolna wysokosc > 0, odpowie 'nie' dla kazdej probki.
- **Scenariusz:** Sala sadowa na poziomie v14 z elevation 10-20, strefy A i B ustawione na tym poziomie. Zakladka Scenes / Pre-season check: zoneWarnings zglasza zonesGap, choc tokeny na tym poziomie sa w strefach.
- **Skutek:** Falszywe ostrzezenie 'czesc sali poza strefami' dla GM-a; gra stref dziala.
- **Zalecenie:** Probkowac na dolnej wysokosci regionu (np. region.elevation?.bottom, gdy skonczona) albo zapisac to zalozenie przy LIVE-E73-01.

### CD-215 [nit] Komentarze o limicie dlugosci bridge-table.mjs nieaktualne

- **Gdzie:** `scripts/bridge-table.mjs:1694, 1697; .claude/rules/code.md (akapit wave 2: 'bridge-table.mjs (1713)', 'No file of waves 2 and 3 stands over 1750')` (obszar: jakosc / komentarze; pewność: high; stół potrzebny: nie; odczyt: red; źródło: A-bridge-1-03)
- **Dowód:** wc -l: 1759. node tools/check.mjs lengths: zielone, 'bridge-table.mjs 1759', sufit 1800 z LENGTH_CEILINGS_RAISED (tools/check.mjs:1971-1975, D2-32). Komentarze w pliku mowia 'this file stands at the owner's 1750', a code.md podaje 1713 i ze zaden plik nie przekracza 1750.
- **Scenariusz:** wc -l scripts/bridge-table.mjs; node tools/check.mjs lengths
- **Skutek:** Myli przy nastepnym dopisaniu wiersza (wyglada, jakby plik byl na sztywnym 1750).
- **Zalecenie:** W komentarzach: 'at the owner's 1800 for 1.2.130 (D2-32), the table split in D2-19'; w code.md uaktualnic liczbe i zdanie o 1750.

### CD-216 [nit] Liczba eksportow call-gm.mjs w naglowku i w wierszu code.md nieaktualna

- **Gdzie:** `scripts/call-gm.mjs:19-27; .claude/rules/code.md (wiersz call-gm.mjs: '23 names exported, 10 of them re-exported')` (obszar: komentarz vs kod; pewność: high; stół potrzebny: nie; odczyt: red; źródło: G-voice-3-04)
- **Dowód:** grep '^export (async )?(function|const|let)' daje 30 nazw. Naglowek doliczyl do 27 (+heldAskMaps bez liczby), nie wymienia askCardExpiry (CALLS-03) ani heldAskOf (EXP-PL-12); code.md nadal mowi 23. gm-bridge.mjs reeksportuje pozostale.
- **Scenariusz:** grep -cE '^export (async )?(function|const|let)' scripts/call-gm.mjs -> 30
- **Skutek:** Drobny dryf komentarza, ktory w tym repo jest zrodlem prawdy o pomiarach.
- **Zalecenie:** Zaktualizowac liczbe w naglowku i w wierszu code.md (30 nazw).

### CD-217 [nit] Tabela w .claude/rules/code.md liczy fog.mjs na 57 wlasnych nazw, plik eksportuje 58

- **Gdzie:** `scripts/fog.mjs (eksporty) vs .claude/rules/code.md wiersz fog.mjs` (obszar: dokumentacja; pewność: high; stół potrzebny: nie; odczyt: red; źródło: H-world-1-05)
- **Dowód:** grep -cE '^export (async )?(function|const|let|class) ' scripts/fog.mjs = 58; code.md: '57 names of its own, 5 re-exported'. projects.mjs zgodny (63 + 17), sheet-fit zgodny (9).
- **Scenariusz:** Policzyc eksporty.
- **Skutek:** Liczba w tabeli nieaktualna.
- **Zalecenie:** Zaktualizowac liczbe w code.md.

### CD-218 [nit] Liczniki katalogu dzwiekow nieaktualne po dodaniu motivePassed w 1.2.130

- **Gdzie:** `scripts/config.mjs:5217, 5369-5370` (obszar: komentarz z liczba; pewność: high; stół potrzebny: nie; odczyt: red; źródło: I-rest-1-04)
- **Dowód:** Komentarze: 'read 69 rows to find it (counted 21.11.2026)' i 'carry it (13 rows) and the 56 that fire once or twice a session do not (counted 21.11.2026)'. Proba config-counts.mjs: SFX_EVENTS rows 70, vary 13, no vary 57. Roznica to motivePassed (2.0 line T5, 27.11.2026, config.mjs:5480).
- **Scenariusz:** node docs/dev/v2/audit-130/probes/I-rest-1/config-counts.mjs
- **Skutek:** Liczba z data jest technicznie pomiarem z 21.11, ale linia T5 dodala wiersz bez przeliczenia; w tym repo liczby w komentarzach sa traktowane jako pomiary.
- **Zalecenie:** Przeliczyc i zapisac 70 / 57 z data 1.2.130, albo (jak juz robi naglowek SFX_EVENTS) zrezygnowac z liczby.

### CD-219 [nit] glass.mjs ma 3902 linie i nie podlega check lengths

- **Gdzie:** `scripts/glass.mjs (caly plik); tools/check.mjs part lengths` (obszar: jakosc / dlugosc pliku; pewność: high; stół potrzebny: nie; odczyt: red; źródło: I-rest-2-08)
- **Dowód:** node tools/check.mjs lengths: 'lengths: 75 split file(s) of waves 2 and 3 read ... 0 problem(s)' - glass.mjs (fasada fali 3, E54 G1/G5) nie jest czytany, a ma 3902 linie, ponad dwa razy wiecej niz wyjatek wlasciciela 1750. Linie 1457-2178 maja dodatkowe wciecie, jakby byly wewnatrz bloku (pozostalosc po dawnym zakresie).
- **Scenariusz:** -
- **Skutek:** Najdluzszy plik porcji poza jakimkolwiek limitem; trudny w przegladzie (turn, entry/exit, followers, puls w jednym pliku).
- **Zalecenie:** Albo zapisac wyjatek dla glass.mjs w code.md, albo kolejny ciety ruch (np. turn i entry/exit do glass-turn.mjs) z moved-only.

### CD-220 [nit] Komentarz w dh-settings.mjs powoluje sie na nieistniejacy klucz DRPG.Players.stressMax

- **Gdzie:** `scripts/dh-settings.mjs:138` (obszar: komentarz; pewność: high; stół potrzebny: nie; odczyt: red; źródło: I-rest-4-04)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/I-rest-4/keys.mjs (wszystkie literaly DRPG.* z porcji vs lang/en.json i pl.json): jedyny brak to DRPG.Players.stressMax, w komentarzu. W plikach jezykowych 'Sanity (maks.)' jest pod DAGGERHEART.UI.ItemBrowser.stressMax i DRPG.DhSettings.maxSanity. Reszta kluczy porcji ma oba blizniaki; node tools/check.mjs parity zielony.
- **Scenariusz:** -
- **Skutek:** Czytelnik szuka klucza, ktorego nie ma.
- **Zalecenie:** Wskazac DRPG.DhSettings.maxSanity / DAGGERHEART.UI.ItemBrowser.stressMax.

### CD-221 [nit] Trzymanie zrodla regexem sprawdza obecnosc, nie strukture (ROLL-26 'queued' i podobne)

- **Gdzie:** `scripts/tests-tier2.mjs:110663-110664 (ROLL-26), 109903 (CORE-34 boostTells), 108402-108403 (E69-T2 recorded), 103659-103660 (Room setup Fog buttons)` (obszar: tests/source-grep; pewność: high; stół potrzebny: nie; odczyt: red; źródło: T2-12-03)
- **Dowód:** ROLL-26 trzyma 'kazda droga pisze wewnatrz meansWrite' regexem /meansWrite\(actor, [^]*trustedWrite\(actor/ - pasuje tez, gdy trustedWrite stoi PO meansWrite, poza jego callbackiem. Proba regex.mjs: cialo `meansWrite(actor, () => null); trustedWrite(actor, ...)` -> true. Dzis kod jest poprawny (actions.mjs:141-155, 278-297; infiltrate-reroll.mjs:42-58), ale np. fallback takeBackRefund -> spendAction poza meansWrite nie bylby zauwazony. Pozostale trzy sprawdzaja tylko wystapienie wywolania w ciele funkcji (komentarze wyciete).
- **Scenariusz:** node docs/dev/v2/audit-130/probes/T2-12/regex.mjs -> 'write outside meansWrite matches: true'
- **Skutek:** Regres (zapis przeniesiony poza kolejke audytu) przejdzie test; testy to jawnie przyznaja ('read in the source'), wiec waga mala.
- **Zalecenie:** Ciac callback meansWrite (bodyOf od 'meansWrite(actor,' z until do zamykajacego ');') i szukac trustedWrite w nim, albo zastapic odczyt zrodla wywolaniem w inConsoleWindow jak przy declareWatch.

### CD-222 [nit] Czytniki CSS/okien oceniaja liste selektorow jako calosc: slowo w jednym ramieniu (albo w :not()) licencjonuje wszystkie ramiona

- **Gdzie:** `scripts/tests-css.mjs:624-631 (meaningReads: named = row.words.test(where), where to cala lista selektorow z :not); scripts/tests-windows.mjs:357-362 (floorRule), 453-471 (redRule: roleRule wylaczony, gdy prelude zawiera 'destructive', a RED_NAMED testowany na calym where); scripts/tests-windows.mjs:163-168 (destructiveRule), 248-253 (footerRule DrpgApp per plik)` (obszar: testy UI (R3410/R6755 zloto, R6756 czerwien, R6754 11 px, R6751); pewność: high; stół potrzebny: nie; odczyt: red; źródło: TX-2-02)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/TX-2/grouped.mjs rozbija kazda regule na pojedyncze selektory i ocenia ponownie: redRule 0 -> 0, floorRule 0 -> 0, zloto (Hope) 0 -> 1: styles/danganronpa.css:8679-8681 `.character-header-sheet .hope-section h4, .character-header-sheet .resource-section h4 { color: var(--drpg-gold) }` - ramie .resource-section h4 przechodzi tylko dzieki ramieniu hope-section. Ale w markupie Daggerheart jedyny h4 w .resource-section to naglowek Hope (audit/sheet-column/header.html:34-36), wiec realnego naruszenia brak. notwords.mjs: 0 odczytow zlota nazwanych tylko w :not(). destructive.mjs: jedna stopka (passages-tab.mjs:281) ma liste destructive bez literalu `action:` - default porownywany z pusta lista i liczony jako przeczytany; runtime footerButtons i tak rzuca. Zaden plik nie ma dwoch klas DrpgApp.
- **Scenariusz:** Dopisac w arkuszu `.drpg-hope-star, .drpg-ui button:focus-visible { outline-color: var(--drpg-gold) }` - R6755 zielony; analogicznie `.drpg-ui button.drpg-role-primary, .drpg-ui button.drpg-role-destructive { background: var(--drpg-eye) }` - R6756 zielony, choc primary jest czerwony.
- **Skutek:** Dzis brak realnego naruszenia; luka pozwala przyszlej zgrupowanej regule ominac 'zloto tylko dla Hope' i 'czerwien tylko na drodze GM'.
- **Zalecenie:** Oceniac kazdy selektor zlozony osobno (tests-css.mjs ma juz complexSelectors) i liczyc slowa po usunieciu :not(); w redRule sprawdzac plainRole per ramie.

### CD-223 [nit] rasterOf sprawdza powrot 'H<x>' do poczatku runu, ale nie 'h-<n>': run zamkniety h-N z N rozna od szerokosci czytany jest jako pelny prostokat

- **Gdzie:** `scripts/tests-glyphs.mjs:207-213` (obszar: testy glifow (R3333, check glyphs); pewność: high; stół potrzebny: nie; odczyt: red; źródło: TX-2-04)
- **Dowód:** Proba docs/dev/v2/audit-130/probes/TX-2/raster.mjs: 'M0 0h3v1h-3z' i 'M0 0h3v1h-1z' daja ten sam raster ['###.',...]; 'M0 0h3v1H2z' daje null. Destrukturyzacja [, x, y, w, h, back] bierze tylko grupe H, grupa h-N jest pomijana.
- **Scenariusz:** Recznie zmienic w danganronpa.css jeden run rysunku na h-1 - sheetProblems nadal 'equal to their rows', choc przegladarka narysuje trapez.
- **Skutek:** Reczny dryf rysunku w arkuszu moze przejsc niezauwazony; dzis wszystkie 125 rysunkow arkuszy zgodne (check glyphs).
- **Zalecenie:** Wziac takze grupe 6 i wymagac Number(back6) === Wd.

### CD-224 [nit] Eksporty czytane tylko we wlasnym pliku

- **Gdzie:** `scripts/bridge-guards.mjs:2318, 2321, 2335 (RELAYED_REFUSAL_PREFIXES, RELAYED_REFUSAL_KEYS, relayableRefusalKey); scripts/utils.mjs:643 (localizeFirst)` (obszar: martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-1-04)
- **Dowód:** grep -arnw po scripts, audit, tools, docs: poza wlasnym plikiem (i kopia mutanta innego czytelnika) brak odczytu; R9120 testuje tellRelayedRefusal/relayRefusal, nie te nazwy. localizeFirst uzywa tylko trialModeLabel w utils.mjs (audyt 1.2.118 notowal go jako czytany przez suite - dzis juz nie).
- **Scenariusz:** grep -arnw 'relayableRefusalKey\|RELAYED_REFUSAL_KEYS\|RELAYED_REFUSAL_PREFIXES\|localizeFirst' scripts audit tools
- **Skutek:** Brak; powierzchnia eksportu wieksza niz potrzebna.
- **Zalecenie:** Zdjac 'export' albo dopisac test, ktory czyta liste kluczy (np. ze kazdy klucz przekazywanej odmowy z body/chapter/voice/verdict/season pasuje do listy).

### CD-225 [nit] Polpauza w komentarzu

- **Gdzie:** `scripts/utils.mjs:1362` (obszar: styl (CLAUDE.md: myslnik '-'); pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-1-06)
- **Dowód:** 'Chromium 146–148' - znak U+2013; reszta pliku uzywa '-'. Dlugiej kreski (U+2014) w porcji brak.
- **Scenariusz:** grep -n '–' scripts/utils.mjs
- **Skutek:** Kosmetyka.
- **Zalecenie:** Zamienic na '146-148'.

### CD-226 [nit] Naglowek bridge-runs-records.mjs nie wymienia runow dodanych w E128 i 2.0

- **Gdzie:** `scripts/bridge-runs-records.mjs:2-13` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-2-03)
- **Dowód:** Lista w naglowku konczy sie na 'a card's claim and post'; plik ma tez body.discover, chapter.end, voice.reset, verdict.finish, season.reset (z konwerterami resetGroupsOf/resetCastOf), eclipse.judge, resolve.lost i trzy runy motywow (linie 795-1169).
- **Scenariusz:** Przeczytac naglowek i grep '^export async function handle' w pliku.
- **Skutek:** Mapa pliku niepelna; mylace przy szukaniu runu.
- **Zalecenie:** Dopisac nowe runy do zdania w naglowku.

### CD-227 [nit] Komentarz w events.mjs mowi o 'consequence' i 'or else' motywu, ktorych juz nie ma

- **Gdzie:** `scripts/events.mjs:75-87` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-2-04)
- **Dowód:** Blok 'THE KICKER IS GONE' mowi, ze notka karty to CONSEQUENCE motywu i 'or else'; od T5 motiveCard (events.mjs:99-117) pokazuje penalty Monokuma Motive tylko gdy nie jest ukryty, a klucz DRPG.Motive.orElse nie istnieje w en.json/pl.json ani w kodzie (grep 0).
- **Scenariusz:** grep -n 'orElse' scripts lang -> brak.
- **Skutek:** Kosmetyka; komentarz opisuje stary model motywu.
- **Zalecenie:** Zastapic 'consequence'/'or else' slowem 'penalty' i odnotowac, ze ukryty motyw nie pokazuje kary.

### CD-228 [nit] roundAllowed powtarza regule incidentHoldsHour, ktora plik juz importuje

- **Gdzie:** `scripts/boundary.mjs:348-353` (obszar: duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: A-bridge-3-04)
- **Dowód:** roundAllowed: `const state = murderState(); return !(state && state.stage !== 'resolution');` - to dokladnie !clock.mjs incidentHoldsHour(state) (clock.mjs:737-739), zaimportowane w boundary.mjs:70 i uzyte w incidentHoldsTheHour (linia 134, zmiana T2b DAY-02 z komentarzem 'The rule is clock.mjs incidentHoldsHour, the rewind's too'). Trzecia droga zostala na wlasnej kopii.
- **Scenariusz:** Porownac boundary.mjs:352 z clock.mjs:738.
- **Skutek:** Gdy regula Stage 6 sie zmieni w clock.mjs, runda gotowosci moze sie rozjechac z Next time of day i przewijaniem.
- **Zalecenie:** `return !incidentHoldsHour(murderState());` (albo `!(await incidentHoldsTheHour())`).

### CD-229 [nit] Komentarz wiersza kursora mowi o rolach GM-a, a od linii T4 licznik obejmuje kazda role

- **Gdzie:** `scripts/season-setup.mjs:690-694` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-1-05)
- **Dowód:** 'this one counts GM roles that have stopped broadcasting their pointer' - fix to hideAllCursors, ktore zdejmuje SHOW_CURSOR z kazdej roli (season-setup.mjs:140-147), a tekst DRPG.Season.fixedCursor mowi o rolach ogolnie (lang/en.json:6854).
- **Scenariusz:** Czytanie.
- **Skutek:** Kosmetyka.
- **Zalecenie:** Zmienic 'GM roles' na 'roles'.

### CD-230 [nit] Komentarz giveToEveryone mowi, ze pojedyncze Daj dzieje sie na przegladarce GM-a, ktory nacisnal; od E38 idzie do glownego

- **Gdzie:** `scripts/gm-items.mjs:1680-1682` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-1-06)
- **Dowód:** 'On the browser of the GM who pressed Give, as a single give is (`giveBullet`'s note)' - giveBulletNow wysyla kazda kopie przez requestGiveBullet do glownego (gm-items.mjs:1744-1761), a notka giveBullet mowi 'ON THE PRIMARY GM'S BROWSER SINCE E38'.
- **Scenariusz:** Czytanie.
- **Skutek:** Kosmetyka; mylace przy pracy nad zapisem dwoch GM-ow.
- **Zalecenie:** Napisac, ze petla biegnie u naciskajacego GM-a, a kazda kopia powstaje w kolejce glownego.

### CD-231 [nit] motiveTimer i oldMotiveGone na świecie sprzed 1.1.37 dają dwa sprzeczne szepty w jednym przebiegu

- **Gdzie:** `scripts/migrate.mjs:437-489, 1235-1265; lang/en.json:6586` (obszar: migracja / i18n; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-2-03)
- **Dowód:** Świat nieostemplowany albo ostemplowany przed 1.1.37 z rekordem {text, chapter, at}: motiveTimer zapisuje timer i szepcze DRPG.Motive.migrated ('...To set another, withdraw it and buy Motive again.'), a chwilę później oldMotiveGone czyści klucz i szepcze DRPG.Motive.oldGone ('...it is cleared'). Komentarz oldMotiveGone mówi, że motiveTimer 'stays, for a world older than 1.1.37', ale jego wynik od razu znika.
- **Scenariusz:** Świat z 1.1.36 z ogłoszonym motywem, aktualizacja wprost do 1.2.130.
- **Skutek:** Kosmetyczne i rzadkie: GM dostaje dwie wiadomości, z których pierwsza każe zrobić coś, co już nie istnieje.
- **Zalecenie:** W motiveTimer pominąć szept (albo całą klauzulę), gdy w tym samym przebiegu pobiegnie oldMotiveGone. Można też po prostu usunąć szept z motiveTimer.

### CD-232 [nit] Raport przebiegu wstrzymanego bramką D2-13 ma 'skipped' jako napis, a zwykły raport ma tablicę

- **Gdzie:** `scripts/migrate.mjs:1829, 1945 wobec 1842` (obszar: jakość / kształt API; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-2-04)
- **Dowód:** { skipped: gated, ... } ("testBuild"/"noVersion") wobec { skipped: [] } w zwykłym raporcie. Grep scripts/ poza testami: żaden czytelnik .skipped raportu migracji, więc dziś nic się nie psuje. game.drpg.migrate() zwraca jedno albo drugie.
- **Scenariusz:** game.drpg.migrate() na wydaniu 1.9.x w świecie bez 'qa'.
- **Skutek:** Makro albo test, który zrobi report.skipped.includes(...)/.length, dostanie inną semantykę.
- **Zalecenie:** Nazwać to pole 'gated' (albo dodać gated i zostawić skipped: []).

### CD-233 [nit] hideBodyTiles eksportowane, ale nieczytane nigdzie poza plikiem

- **Gdzie:** `scripts/migrate.mjs:1343-1360` (obszar: martwy eksport; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-2-05)
- **Dowód:** Pętla po eksportach 6 plików z grep -law w scripts/, audit/harness i tools: jedyny eksport bez czytelnika z zewnątrz to hideBodyTiles. Komentarz uczciwie mówi 'exported though no test names it'.
- **Scenariusz:** -
- **Skutek:** Brak, poza szumem w API modułu.
- **Zalecenie:** Zdjąć export albo dopisać test, który go użyje.

### CD-234 [nit] Scalenie T4 wstawilo kolumne mikrofonu miedzy komentarz 'THE ROLE' a kod, ktory opisuje

- **Gdzie:** `scripts/gm-students.mjs:342-361 (komentarz ROLE), 362-426 (kod mikrofonu T4), 428-474 (ROLES, roleOf, changeRole)` (obszar: jakosc: miejsce scalania 1.2.130; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-03)
- **Dowód:** git diff 9a92dae9 18aa599c: blok MIC_COLUMN/micUserOf/micCellHtml/wireMicCells dodany bezposrednio po komentarzu ROLE, a przed `const ROLES`. Komentarz `/** Move actor to the role to through the roads above; see the note above. */` (438) wskazuje teraz notatke odleglą o ~90 linii, za kodem mikrofonu.
- **Scenariusz:** Przeczytac gm-students.mjs 342-440.
- **Skutek:** Czytelnik bierze komentarz o rolach za opis kolumny mikrofonu; brak wplywu na dzialanie.
- **Zalecenie:** Przeniesc blok mikrofonu (362-426) nad komentarz ROLE albo za changeRole.

### CD-235 [nit] Linia Next 'nextReadyBy' wstawia imie GM-a do innerHTML bez esc

- **Gdzie:** `scripts/gm-panel.mjs:965-967, 1178` (obszar: jakosc: escapowanie / duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-06)
- **Dowód:** nextLineHtml drukuje step.text surowo (1178); inne galezie nextStep escapuja wstawiane nazwy (1093, 1104-1106: 'Escaped: ... the panel is drawn with innerHTML'), primaryLineHtml escapuje imie GM-a (1286). Nowa galaz T2b podaje `gm: by` (nazwa uzytkownika) bez esc. Dodatkowo powtarza prywatne boundary.mjs `roundTitle` (482-484) zamiast go wyeksportowac.
- **Scenariusz:** GM o nazwie z '<b>' otwiera runde gotowosci; panel drugiego GM-a rysuje te nazwe jako HTML.
- **Skutek:** Nazwe ustawia GM, wiec ryzyko male; niespojnosc z regula pliku.
- **Zalecenie:** esc(by) w format i eksport roundTitle z boundary.mjs.

### CD-236 [nit] Naglowek vault.mjs mowi o trzynastu nazwach stash-reach.mjs, re-eksportuje dwanascie

- **Gdzie:** `scripts/vault.mjs:15-17` (obszar: jakosc: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-09)
- **Dowód:** Proba (policzenie list export{} from): 51 + 12 + 4 + 5 = 72; naglowek: 'keeps its name and every name it exported - fifty-one ..., thirteen of stash-reach.mjs's'. code.md zgadza sie z kodem (72, 12) i notuje spadek z 73.
- **Scenariusz:** node -e liczenie list w scripts/vault.mjs.
- **Skutek:** Drobna niescislosc; plik niezmieniony w 1.2.130.
- **Zalecenie:** 'twelve' i dopisac, ktora nazwa odeszla i kiedy (jak code.md).

### CD-237 [nit] Zdublowane importy tych samych nazw (statyczny i import())

- **Gdzie:** `scripts/handover.mjs:29, 655, 835; scripts/season-wipe.mjs:23, 379; scripts/gm-panel.mjs:527 vs motives.mjs motivesEnabled` (obszar: jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-10)
- **Dowód:** handover.mjs importuje getClock statycznie z settings.mjs i dynamicznie z clock.mjs w lootRecord i markBodyDisturbed; season-wipe.mjs resetOnPrimary robi import('./config.mjs') po TIMING, ktory jest juz importowany statycznie (23). gm-panel.mjs motivesTile powtarza regule motives.mjs `motivesEnabled` (getSetting(...) === false) zamiast jej uzyc (gm-students.mjs uzywa motivesEnabled).
- **Scenariusz:** -
- **Skutek:** Brak wplywu na dzialanie; dwie definicje tej samej reguly moga sie rozjechac.
- **Zalecenie:** Uzyc importow statycznych/istniejacej funkcji.

### CD-238 [nit] Wygrany Ghost Bet przy pelnej sakiewce: liczony jako wyplacony i komunikat 'wygrales 0 Hope'

- **Gdzie:** `scripts/monocub.mjs:2101-2107 (settleBets)` (obszar: spojnosc regul; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-1-05)
- **Dowód:** Z czytania: addToPurseNow ogranicza do limitu i do zera w ciemnosci, settleBets mimo to robi paid += 1 i szepcze DRPG.Monocub.betPaid z n: got (moze byc 0). claimBounty (1994-2006, DESP-23/DESP-29) dla tej sytuacji zostawia Bounty i mowi dlaczego.
- **Scenariusz:** Monocub z pelnym Hope (arkusz+sakiewka) wygrywa zaklad przy poprawnym werdykcie.
- **Skutek:** Mylacy komunikat graczowi i zawyzony licznik w logu; zaklad i tak znika (zgodnie z regula 'either way the bet goes').
- **Zalecenie:** Przy got === 0 wyslac osobny tekst (np. 'wygrany, brak miejsca na Hope') i nie liczyc do paid.

### CD-239 [nit] onTokenStood: parametr ms dziala tylko dla pierwszego sluchacza

- **Gdzie:** `scripts/crossing-settle.mjs:114-121` (obszar: jakosc / martwy parametr; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-1-06)
- **Dowód:** Hook updateToken rejestrowany raz z ms pierwszego wywolania (stoodHooked); kolejni sluchacze z innym ms dostaja ms pierwszego. Grep: oba wywolania (doors-gm.mjs:545, lockpick-gm.mjs:230) nie podaja ms.
- **Scenariusz:** onTokenStood(fn, {ms: 500}) po wczesniejszym onTokenStood(fn2) - fn dostaje zdarzenie po 2000 ms.
- **Skutek:** Brak dzis; pulapka dla przyszlego wywolujacego, a dokumentacja ('Hand fn ... stood SETTLE_MS') sugeruje, ze ms jest per sluchacz.
- **Zalecenie:** Usunac opcje ms albo trzymac ms per sluchacz.

### CD-240 [nit] Drobne komentarze niezgodne z kodem: tooLong 'in characters' liczy bajty; setFinalTrial 'Announces to the table' nic nie oglasza

- **Gdzie:** `scripts/motives.mjs:218-221; scripts/mastermind.mjs:885-889` (obszar: komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-2-06)
- **Dowód:** Z czytania: tooLong porownuje new Blob([...]).size z MOTIVES.maxBytes (bajty UTF-8, polskie litery licza sie podwojnie); setFinalTrial tylko setClock({ finalTrial }), oglasza toggleFinalTrialFlag (l. 480-486).
- **Scenariusz:** -
- **Skutek:** Kosmetyka; limit dla polskiego tekstu jest mniej wiecej o polowe nizszy niz sugeruje 'characters'.
- **Zalecenie:** 'in bytes' w motives.mjs; usunac 'Announces to the table' z setFinalTrial.

### CD-241 [nit] Zdrada w Eclipse: okno notatki po zapłacie nie mówi, że zamknięcie wysyła deklarację (DAY-08 poprawione tylko dla Direct Murder)

- **Gdzie:** `scripts/action-murder.mjs:318-329` (obszar: akcja morderstwa, UX; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-3-06)
- **Dowód:** performBetrayal w Eclipse płaci akcję (spendAction), potem woła promptForNote bez closeSends: true. promptForNote (action-menus.mjs:663-681) przy zamknięciu krzyżykiem odpowiada '' i deklaracja idzie z pustą notatką - to samo zachowanie, które DAY-08 (LINE-T1-REPORT.md:31) opisał i oznaczył w oknie Direct Murder (:418-419), ale nie tutaj.
- **Scenariusz:** W Eclipse, mając partnera w incydencie, nacisnąć Direct Murder (zdrada), potwierdzić, zamknąć okno notatki krzyżykiem: zdrada jest zgłoszona bez słowa w oknie, że tak się stanie.
- **Skutek:** Zamknięcie zwykle znaczy 'nie'; tu znaczy 'tak, bez notatki'. Nic nie przepada, ale gracz nie wie.
- **Zalecenie:** Przekazać closeSends: true także w performBetrayal.

### CD-242 [nit] death-fade.mjs: LEGACY_GROUPS i restOutOfStep eksportowane bez czytelnika poza plikiem

- **Gdzie:** `scripts/death-fade.mjs:37, 329` (obszar: martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: C-murder-3-09)
- **Dowód:** grep -raw po scripts/, audit/, tools/: obie nazwy tylko w death-fade.mjs (i w starym audit/findings-1.2.118/*.json dla jednej z nich). Używane wewnątrz pliku, więc to tylko zbędny export.
- **Scenariusz:** grep -rawl 'LEGACY_GROUPS\|restOutOfStep' scripts audit tools
- **Skutek:** Kosmetyka powierzchni modułu.
- **Zalecenie:** Zdjąć export albo użyć w teście.

### CD-243 [nit] Dosłowny bajt NUL w źródle testów tier 1: grep i narzędzia tekstowe traktują cały plik jako binarny

- **Gdzie:** `scripts/tests-tier1.mjs:36493` (obszar: testy/narzędzia; pewność: high; stół potrzebny: nie; odczyt: read; źródło: COORD-01)
- **Dowód:** `const why = kind => rows.find(r => r.kind === kind)?.why || "<NUL>";` - w literale stoi surowy znak U+0000 (cat -v pokazuje ^@). `grep -c -P '\x00' scripts/tests-tier1.mjs` zwraca 0, bo grep przy pierwszym NUL przełącza plik w tryb binarny i wypisuje tylko 'binary file matches'; czytelnik T1-8 zauważył to przy grepie po swojej porcji.
- **Scenariusz:** `grep -n 'R1234' scripts/tests-tier1.mjs` bez -a: zamiast linii wychodzi 'binary file matches'. Każdy skrypt powłoki lub człowiek szukający w 75 tys. linii testów dostaje pusty wynik bez ostrzeżenia.
- **Skutek:** Brak skutku w samym suite (node czyta plik normalnie). Utrudnia przeszukiwanie i może sprawić, że ad-hoc kontrola grep 'niczego nie znajdzie'.
- **Zalecenie:** Zastąpić surowy znak sekwencją "\u0000" (albo innym sentinelem); ewentualnie dodać do tools/check.mjs regułę 'brak bajtów kontrolnych w źródle'.

### CD-244 [nit] Karta 'glowny GM nie odpowiedzial' rowniez przy bledzie (failed) - takze gdy rzucil wlasny chargeForUnfoundKeys glownego

- **Gdzie:** `scripts/key-remnants.mjs:837-839` (obszar: Key fee / komunikat; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-1-02)
- **Dowód:** Warunek `!res.ok && !res.refused && !res.pending` obejmuje reason 'failed'. Na glownym `local` to chargeForUnfoundKeys(); gdy rzuci, bridgeRequest zwraca {ok:false, reason:'failed'} (bridge-guards.mjs ~2023-2026) i glowny czyta DRPG.Investigation.chargeUnanswered: 'The primary GM did not answer...' (lang/en.json:3302) o sobie samym.
- **Scenariusz:** Na glownym GM-ie: chargeForUnfoundKeys rzuca (np. blad adjustDespair przed stemplem nie, po stemplu - wtedy karta od razu stale; przed stemplem, np. w keyFeeOf) -> karta mowi, ze glowny nie odpowiedzial.
- **Skutek:** Mylacy tekst; przycisk dziala sensownie (pyta jeszcze raz).
- **Zalecenie:** Rozroznic res.reason === 'failed' (osobny tekst: oplata nie powiodla sie, szczegoly w konsoli) od noAnswer/noGm.

### CD-245 [nit] Trzy komentarze nie zgadzaja sie z kodem

- **Gdzie:** `scripts/key-remnants.mjs:990-994, 1133-1141; scripts/investigation.mjs:343-346` (obszar: jakosc / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-1-05)
- **Dowód:** (a) keyRowShows: pierwszy akapit mowi 'the plan's words, the trace's own reading where the plan holds none', a kod (l.1009-1011) bierze slowa sladu zawsze, gdy slad stoi i ma `public` (drugi akapit E09 fix r1-G4 to opisuje) - zdanie z E09 C3 zostalo. (b) createKeyRemnant JSDoc: '@param scene ... Defaults to the one this GM is looking at' - funkcja nie ma domyslnej (l.1143), wywoluje ja tylko placeInSlot ze scena. (c) findersByAnyRemnant: 'Same read as `findersByRemnant`, minus its realType filter' - findersByRemnant od E09 fix r1-G3 czyta livingStudentsForGm(), a ta studentActors() (z martwymi).
- **Scenariusz:** -
- **Skutek:** Komentarze sa w tym repo zrodlem prawdy; (c) moze wprowadzic w blad przy zmianie 'Found by'.
- **Zalecenie:** Poprawic trzy zdania (w (c) powiedziec, ze liczy tez martwych celowo, jesli tak).

### CD-246 [nit] Martwe eksporty: caseMapAllOpen (czytany tylko w swoim pliku), archiveKeyPlan (tylko testy) - znane od audytu 1.2.118

- **Gdzie:** `scripts/investigation.mjs:1191; scripts/key-remnants.mjs:227; re-eksport investigation.mjs:50` (obszar: martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-1-06)
- **Dowód:** grep -rlw po scripts/audit/tools: caseMapAllOpen poza investigation.mjs tylko w audit/findings-1.2.118/*.json; archiveKeyPlan - definicja, re-eksport fasady i scripts/tests-tier2.mjs. Ten sam stan opisal audit/findings-1.2.118/domain-case-c-investigation.json:348 i domain-case-b-traces.json:367.
- **Scenariusz:** -
- **Skutek:** Brak w grze; archiveKeyPlan nazywa sie jak zapis, a tylko czyta.
- **Zalecenie:** caseMapAllOpen bez `export`; archiveKeyPlan usunac razem z testem albo przemianowac na planWorthKeeping.

### CD-247 [nit] Drobne w wierszu 'Erased at a clean-up' i w karcie digestu

- **Gdzie:** `scripts/investigation.mjs:822-825; scripts/remnants.mjs:809` (obszar: i18n / UI; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-1-07)
- **Dowód:** (a) erasedRemnantsHtml robi game.i18n.localize(TIME_OF_DAY_LABELS[...]), a te wartosci sa juz tlumaczone przy starcie (i18n-config.mjs CONFIG_TABLES zawiera TIME_OF_DAY_LABELS; remnants.mjs traceWhen l.2252 czyta je bez localize) - podwojne localize, nieszkodliwe. (b) Wiersz bez timeOfDay (np. slad z drogi, ktora go nie stempluje) formatuje sie 'day 3, . Erased at ...' (en.json erasedRow/erasedRowNobody maja ', {time}.'). (c) traceCard ma literal ' (Faint)', choc reportRemnants uzywa klucza DRPG.Remnant.report.faintTag (w obu jezykach '(Faint)', wiec bez widocznej roznicy).
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** Czytac TIME_OF_DAY_LABELS bez localize jak traceWhen (albo uzyc traceWhen), pominac ', {time}' gdy puste; w traceCard uzyc faintTag.

### CD-248 [nit] Martwe lub nieczytane eksporty i warunek

- **Gdzie:** `scripts/truth-bullets.mjs:173, 2041; scripts/observe.mjs:1356` (obszar: jakosc - martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-2-04)
- **Dowód:** Grep -raw po scripts, audit, tools, docs: COPY_ORIGINS nie jest czytany poza truth-bullets.mjs; tellNewOwners ma komentarz 'exported for the suite', ale zaden test go nie importuje (62-investigation H sprawdza go tylko przez hook updateActor). W describeFind warunek entry.declaration !== "anything" - 'anything' nie jest wartoscia DECLARATIONS, a sanitize ACTION_OBSERVE_TARGET (bridge-table.mjs:112) go nie przepuszcza; Observe 'anything' idzie karta GM (action-observe.mjs:63).
- **Scenariusz:** -
- **Skutek:** Kosmetyka; komentarz 'exported for the suite' jest nieprawdziwy.
- **Zalecenie:** Zdjac export (albo dopisac test) i poprawic komentarz; usunac martwy warunek 'anything'.

### CD-249 [nit] SearchTokens.report bez pokoi na scenie wypisuje surowy magazyn wszystkich scen

- **Gdzie:** `scripts/search-tokens.mjs:487-490` (obszar: jakosc - odczyt GM; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-2-05)
- **Dowód:** Galaz zapasowa bierze Object.entries(this.store) - klucze wszystkich scen (i stare klucze bez sceny), wartosc n bez przyciecia do max (left() przycina, storedLeft :224-229) i bez nazwy sceny, wiec dwie 'Kuchnie' z dwoch scen daja dwa nierozroznialne wiersze, a pokoj zapisany jako 3 przy max 2 czyta '3 / 2'.
- **Scenariusz:** game.drpg.showTokens() na scenie bez regionow-pokoi, gdy w magazynie sa liczniki z innych scen.
- **Skutek:** Tylko szept do GM-ow; mylace liczby.
- **Zalecenie:** Przycinac do max (storedLeft) i dopisywac nazwe sceny z klucza albo filtrowac do sceny widzianej.

### CD-250 [nit] Komentarz ringPassNow mówi 'Exported for the suite (E90-T3)', a funkcja nie jest eksportowana ani wołana przez testy

- **Gdzie:** `scripts/remnant-ring.mjs:604-610` (obszar: Jakość / komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-03)
- **Dowód:** `function ringPassNow(...)` bez export; grep 'ringPassNow' w scripts/ i audit/harness poza plikiem: brak; E90-T3 (tests-tier2.mjs:96235) nie odwołuje się do niej.
- **Scenariusz:** -
- **Skutek:** Komentarz wprowadza w błąd co do tego, czym test mierzy przejście.
- **Zalecenie:** Usunąć zdanie albo wyeksportować i użyć w E90-T3.

### CD-251 [nit] Nagłówki stash-reach.mjs i vault.mjs mówią o 13 nazwach re-eksportowanych, vault.mjs re-eksportuje 12 (bez tellStashDisturbed)

- **Gdzie:** `scripts/stash-reach.mjs:16-17; scripts/vault.mjs:16, 36-39` (obszar: Jakość / komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-04)
- **Dowód:** vault.mjs:37-38 wymienia 12 nazw ze stash-reach.mjs; stash-reach eksportuje 13 (tellStashDisturbed dodane w 1.2.112, wołane bezpośrednio z traps.mjs:971). .claude/rules/code.md mówi poprawnie '13 names exported, 12 of them re-exported'.
- **Scenariusz:** -
- **Skutek:** Niezgodność komentarza z kodem (fasada).
- **Zalecenie:** Poprawić oba nagłówki na 12 (vault.mjs: 'twelve of stash-reach.mjs's').

### CD-252 [nit] Nagłówek case-schema.mjs wylicza META_FIELDS bez `shift`

- **Gdzie:** `scripts/case-schema.mjs:7-8 wobec 409` (obszar: Jakość / komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-05)
- **Dowód:** Nagłówek: META_FIELDS `{ sort, manual, run, askedAt, made, autopsies, autopsySent }` (7); kod linia 409 ma 8 pól z `shift` (line INVEST 1.2.123). NODE_FIELDS 32 się zgadza.
- **Scenariusz:** -
- **Skutek:** Drobny dryf komentarza.
- **Zalecenie:** Dopisać `shift`.

### CD-253 [nit] wireCaseCamera: komentarz 'Answers { apply, zoomBy, fit, reveal }' pomija `centre`

- **Gdzie:** `scripts/case-view.mjs:720-725, 783, 844` (obszar: Jakość / komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-06)
- **Dowód:** Funkcja zwraca też `centre`, którego używa case-map.mjs:712 i 727.
- **Scenariusz:** -
- **Skutek:** Drobny dryf komentarza.
- **Zalecenie:** Dopisać `centre`.

### CD-254 [nit] Zbędne dynamiczne importy nazw już importowanych statycznie

- **Gdzie:** `scripts/cleanup-reshape.mjs:186, 369-370; scripts/frisk.mjs:360, 414, 1014, 473; scripts/case-trial.mjs:178` (obszar: Jakość / duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-07)
- **Dowód:** cleanup-reshape importuje statycznie REMNANT_VISIBILITY_LABELS, REMNANT_TYPES (linia 10) i remnantData (13), a askTransform/reshapeTrace importują je ponownie przez import() i przesłaniają; frisk.mjs importuje config.mjs statycznie (17), a ACTIONS bierze przez import(); frisk.mjs:473 importuje palm.mjs drugi raz, choć PA (443) już go trzyma; case-trial.mjs importuje case-schema.mjs statycznie (24), a caseRows/caseNodeOf przez import().
- **Scenariusz:** -
- **Skutek:** Brak błędu; szum i mylący sygnał, że istnieje powód cyklu.
- **Zalecenie:** Dołożyć nazwy do importów statycznych i usunąć import().

### CD-255 [nit] JSDoc openStashesHere: @returns {...|null}, a funkcja zawsze zwraca tablicę

- **Gdzie:** `scripts/stash-reach.mjs:224-227` (obszar: Jakość / komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-09)
- **Dowód:** Zwraca [] lub tablicę obiektów; `openStashHere` (270) jest tym, co zwraca null.
- **Scenariusz:** -
- **Skutek:** Mylący typ.
- **Zalecenie:** @returns {Array<{owner, room, items}>}.

### CD-256 [nit] myEavesdrop: komentarz mowi o magazynie na GM-ie, kod na GM-ie zawsze zwraca null

- **Gdzie:** `scripts/eavesdrop-gm.mjs:277-289` (obszar: eavesdrop / komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-4-05)
- **Dowód:** `const rows = user?.isGM ? {} : (eavesdropCopy.read() ?? {})` - na GM-ie pusta mapa, wiec null, choc JSDoc: 'the copy on a player, the store on a GM'. ownEavesdropRow czyta kopie takze na GM-ie, ktory jej nie ma, wiec GM grajacy uczniem nigdy nie dostaje darmowego powtorzenia po stronie klienta (serwer by je przyznal). Wolajacy: voice-tile.mjs:1247 paintStopListening.
- **Scenariusz:** -
- **Skutek:** Komentarz niezgodny z kodem; GM grajacy uczniem nie widzi Stop listening i placi za powtorzenie.
- **Zalecenie:** Poprawic komentarz albo czytac eavesdropStore na GM-ie.

### CD-257 [nit] Eksporty bez czytelnika poza wlasnym plikiem

- **Gdzie:** `scripts/case-copy.mjs:63; scripts/hidden-stashes.mjs:47,50,206; scripts/eavesdrop-gm.mjs:50,162,227,241,263; scripts/remnant-ghosts.mjs:18` (obszar: martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-4-06)
- **Dowód:** grep -rlaw po scripts/, audit/, tools/ (testy wlacznie): SEAL_MOST_MS, hiddenKey, hiddenOfKey, tellHiddenStashes, EAVESDROP_CHANGED (sluchacze uzywaja literalu 'drpgEavesdropChanged': voice.mjs:1996, voice-tile.mjs:2189), sweepEavesdrops, eavesdropsFor, sendEavesdropsTo, receiveEavesdrops, GHOST_ALPHA - kazdy uzywany wewnatrz pliku, zaden importowany gdzie indziej.
- **Scenariusz:** -
- **Skutek:** Brak; szersza powierzchnia API niz potrzeba. EAVESDROP_CHANGED wyeksportowany, a odbiorcy pisza nazwe hooka literalem - dwa miejsca prawdy.
- **Zalecenie:** Zostawic jako swiadomy kontrakt albo zdjac `export`; w voice.mjs/voice-tile.mjs importowac EAVESDROP_CHANGED zamiast literalu.

### CD-258 [nit] remnant-icons.mjs: literal 'truthBullet' obok zaimportowanego BULLET_CATEGORY

- **Gdzie:** `scripts/remnant-icons.mjs:232` (obszar: jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: D-invest-4-07)
- **Dowód:** isBulletChange porownuje `getFlag(MODULE_ID, 'category') === 'truthBullet'`, a BULLET_CATEGORY (truth-bullets.mjs:53, = 'truthBullet') jest juz importowany w l. 45.
- **Scenariusz:** -
- **Skutek:** Druga pisownia stalej.
- **Zalecenie:** Uzyc BULLET_CATEGORY.

### CD-259 [nit] Drobne rozjazdy: eksport paintSpectatorUi nieczytany poza plikiem; wiersz verdict.mjs w code.md podaje 18 eksportów, jest 21; pole claimedAt zapisywane i nigdzie nieczytane

- **Gdzie:** `scripts/spectator-ui.mjs:47; .claude/rules/code.md wiersz scripts/verdict.mjs; scripts/verdict-claim.mjs:44 (poza porcją, znalezione przy weryfikacji)` (obszar: jakość / dokumentacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: E-trial-1-04)
- **Dowód:** Grep po scripts, audit, tools: paintSpectatorUi używane tylko w spectator-ui.mjs (registerSpectatorUi i hook updateActor). grep -cE '^export' scripts/verdict.mjs = 21 (doszły verdictRunningHere, latchVerdictHere w 1.2.130), code.md mówi '18 names exported'. grep claimedAt: tylko zapis w verdict-claim.mjs i komentarz.
- **Scenariusz:** -
- **Skutek:** Kosmetyka; tabela w code.md to dokument, któremu następny czytelnik ufa.
- **Zalecenie:** Zdjąć export z paintSpectatorUi (albo zostawić z komentarzem dla konsoli), poprawić liczbę w wierszu code.md, usunąć claimedAt albo użyć go (patrz E-trial-1-01).

### CD-260 [nit] playDayEnd wola then dwa razy, gdy rysowanie planszy rzuci

- **Gdzie:** `scripts/sequence.mjs:251-257, 166, 1188` (obszar: sekwencje; pewność: high; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-07)
- **Dowód:** Z czytania kodu: gdy draw(ctx) rzuci, playSequence wola endSequence('ended'), ktore kolejkuje run.then('ended'), i zwraca null; playDayEnd przy played === null woła then('none') drugi raz. Dla 'both' then = playDayStart, ktore drugi raz zwraca null (ten sam klucz w started), wiec skutek jest niewidoczny; naglowek playSequence obiecuje then 'once'.
- **Scenariusz:** Wyjatek w dayBoardElement/drawDayBoard (np. brak portretu w dziwnym stanie) na przejsciu chapter end z rano.
- **Skutek:** Brak widocznego; podwojne wywolanie kontynuacji, ktora akurat jest idempotentna.
- **Zalecenie:** W galezi catch playSequence nie wolac then (albo zwracac osobny wynik 'failed'), lub w playDayEnd odroznic null z bledu od null z 'nie gram'.

### CD-261 [nit] caseBoardOf eksportowany, czytany tylko w swoim pliku

- **Gdzie:** `scripts/sequence.mjs:827` (obszar: martwy eksport; pewność: high; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-09)
- **Dowód:** grep -rnaw caseBoardOf po scripts/, audit/, tools/: brak uzycia poza sequence.mjs (jedno wspomnienie w audit/findings-1.2.118 jako tekst). Wszystkie pozostale eksporty siedmiu plikow maja czytelnika gdzies w repo (petla grep -w po scripts, audit, tools).
- **Scenariusz:** -
- **Skutek:** Kosmetyka; komentarz nazywa go 'pure', jakby dla testu, ale test go nie czyta.
- **Zalecenie:** Zdjac export albo dopisac test czystej funkcji (limity 80/160/200/1200 i odrzucanie rol).

### CD-262 [nit] Nieaktualny komentarz: hook DEAD_SPECTATOR_HOOK opisany jako sluchany przez glass.mjs i sequence.mjs

- **Gdzie:** `scripts/spectator-dead.mjs:48` (obszar: komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: E-trial-3-03)
- **Dowód:** Grep po scripts/: jedynym sluchaczem jest death-fade.mjs:307 (Hooks.on(DEAD_SPECTATOR_HOOK...)); glass.mjs i sequence.mjs go nie czytaja. Naglowek pliku (linia 31) juz mowi death-fade.mjs.
- **Scenariusz:** -
- **Skutek:** Myli czytelnika szukajacego kurtyny.
- **Zalecenie:** Zmienic na 'death-fade.mjs'.

### CD-263 [nit] Lewa strzalka w czasie Eclipse nie jest przytrzymana (aria-disabled), choc nacisk jest odmawiany

- **Gdzie:** `scripts/hud.mjs:1229` (obszar: HUD / dostepnosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-1-03)
- **Dowód:** rewindHeld = running ? null : rewindRefusalOf(...); przy running przycisk dostaje tylko tooltip DRPG.Hud.rewindEclipse ('An Eclipse is running. End it first.'), bez held. Tymczasem rewindRefusalOf (clock.mjs:744) jest opisany 'what dims the chevron is what refuses the press', a pierwsza odmowa to wlasnie Eclipse.
- **Scenariusz:** Otworz Eclipse jako GM: lewa strzalka wyglada na aktywna, czytnik ekranu nie slyszy aria-disabled; nacisk odmawia.
- **Skutek:** Kosmetyka i spojnosc z prawa strzalka; komentarz w clock.mjs przesadza.
- **Zalecenie:** held: Boolean(running || rewindHeld), albo poprawic komentarz rewindRefusalOf.

### CD-264 [nit] Martwy eksport conferHudLine (uzywany tylko w pliku), znany od audytu 1.2.118

- **Gdzie:** `scripts/hud.mjs:1163` (obszar: jakosc / martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-1-04)
- **Dowód:** grep -rlw conferHudLine po scripts, audit, tools: tylko hud.mjs (definicja i wywolanie w buildTimeRow). audit/findings-1.2.118/domain-ui-b-kit-hud.json juz to wymienia. Pozostale eksporty 7 plikow sprawdzone tym samym grepem: bez innych sierot.
- **Scenariusz:** -
- **Skutek:** Brak; eksport bez czytelnika.
- **Zalecenie:** Zdjac export albo dopisac test, ktory go czyta.

### CD-265 [nit] Tabela .claude/rules/code.md nie zgadza sie z plikami po 1.2.128/1.2.130 (liczby eksportow i linii)

- **Gdzie:** `scripts/hud.mjs:1341` (obszar: dokumentacja / regula; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-1-05)
- **Dowód:** code.md: hud.mjs '13 names of its own' - jest 14 (pressRewind dodane w 1.2.130); action-pipeline.mjs '32 names exported' - grep '^export' daje 34 (giveBackAfterRoll, rolledByGmHere); hud.mjs '1678 lines at 1.2.122' i akapit wave 2 'action-project.mjs (1502)' - dzis 1701 i 1510 (check lengths zielony, wszystko <1750).
- **Scenariusz:** -
- **Skutek:** Liczby z data sa prawdziwe dla swojej daty; same liczby nazw sa po prostu nieaktualne.
- **Zalecenie:** Odswiezyc wiersze hud.mjs i action-pipeline.mjs przy najblizszym przejsciu po regulach.

### CD-266 [nit] Docstring registerTimedEffects mowi 'At ready', a funkcja rejestruje sie przy init

- **Gdzie:** `scripts/timed-effects.mjs:427` (obszar: komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-07)
- **Dowód:** module.mjs:307 safely('the timed effects', registerTimedEffects) jest w Hooks.once('init') (module.mjs:171); komentarz linii 437-439 w tej samej funkcji mowi poprawnie, ze to init.
- **Scenariusz:** -
- **Skutek:** Myli czytajacego, ktory szuka, czemu game.user jest null.
- **Zalecenie:** 'At init:'.

### CD-267 [nit] initCharacter: spis 'jedyny kod, ktory pisze system.traits' z 05.10 juz nieprawdziwy

- **Gdzie:** `scripts/character.mjs:57-60` (obszar: komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-08)
- **Dowód:** Grep: timed-effects.mjs:57,61,72,78,84 pisza system.traits.*.value i system.experiences.* (E93, 12.11.2026). Wniosek komentarza (kazda droga jest GM-a) nadal stoi, bo giveTimed dziala na primary GM.
- **Scenariusz:** -
- **Skutek:** Kto ufa spisowi, przeoczy timed-effects przy zmianie sciezek.
- **Zalecenie:** Dopisac timed-effects.mjs do spisu albo zaznaczyc, ze spis jest z 05.10.

### CD-268 [nit] player-status.mjs: osierocony komentarz o imporcie i angielski literal 'Hope' w pliku UI

- **Gdzie:** `scripts/player-status.mjs:35-36, 554` (obszar: jakosc / i18n; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-09)
- **Dowód:** Linie 35-36 ('Its own line, so the import above merges with the e72 line's next to it') nie stoja przy zadnym imporcie (moveDragSaid jest w linii 28) - pozostalosc scalenia. Linia 554: `game.i18n.localize('DAGGERHEART.GENERAL.hope') || 'Hope'` - angielski fallback w pliku rysujacym UI (localize zwraca klucz, nie pusty napis, wiec || 'Hope' w praktyce nigdy nie dziala).
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** Usunac komentarz; fallback na klucz modulu z lang/.

### CD-269 [nit] facility-editor.mjs: await na synchronicznym projectFacilityOf

- **Gdzie:** `scripts/facility-editor.mjs:276, 304` (obszar: jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-10)
- **Dowód:** facilities.mjs:341 projectFacilityOf jest synchroniczne; `await` sugeruje asynchronicznosc.
- **Scenariusz:** -
- **Skutek:** Brak.
- **Zalecenie:** Usunac await.

### CD-270 [nit] restVariants: 'why' otwartego wiersza to 'Not here.'

- **Gdzie:** `scripts/rest.mjs:279-283` (obszar: czytelnosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: F-clock-2-11)
- **Dowód:** `!allowed || !unpaid ? elsewhere : notEnough` - dla wiersza dozwolonego i oplaconego why = 'Not here.'. Poprawne tylko dlatego, ze ui-columns.mjs:60 i action-facilities.mjs:153 pokazuja why wylacznie dla disabled; warunek wyglada na pomylke.
- **Scenariusz:** -
- **Skutek:** Pulapka dla przyszlego czytelnika why.
- **Zalecenie:** `!allowed ? elsewhere : unpaid ? notEnough : ''`.

### CD-271 [nit] Lokalne `listOf` w unsignArmedCalls zaslania zaimportowane utils.mjs `listOf`; CENTRE_FLAG eksportowany i nieczytany

- **Gdzie:** `scripts/call-effects.mjs:36 i :395; scripts/notice-centre.mjs:28` (obszar: jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-1-05)
- **Dowód:** call-effects.mjs importuje listOf (uzywane w damageEffect :1124) i w unsignArmedCalls deklaruje const listOf = flags => ... o innym znaczeniu. CENTRE_FLAG: grep po scripts/, audit/, tools/ - zero uzyc poza notice-centre.mjs.
- **Scenariusz:** -
- **Skutek:** Czytelnosc; brak bledu.
- **Zalecenie:** Nazwac lokalna funkcje np. storedList; CENTRE_FLAG zostawic nieeksportowany albo uzyc w testach.

### CD-272 [nit] callGm w galezi bez watku odpowiada true, gdy karta nie zostala utworzona

- **Gdzie:** `scripts/call-gm.mjs:1022-1034` (obszar: call-gm.mjs - callGm; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-3-03)
- **Dowód:** whisperToGms -> privately -> postSecret moze dac null (brak czytelnikow, odmowa mostu na przegladarce gracza w incydencie, ChatMessage.create null); wtedy onPosted nie jest wolane, a funkcja i tak zwraca true. Galaz watku zwraca Boolean(posted). projects.mjs offerRepick ma fallback 'if (!sent) whisperToGms(text)', ktory przy takim null sie nie wykona; askHopeCallByCard itd. trzymaja ask bez messageId zamiast odmowic ('the ruling card could not be posted').
- **Scenariusz:** Trudno osiagalne: na GM-ie null tylko przy odmowie create przez hook; na przegladarce gracza droga gmOnly praktycznie nie wystepuje.
- **Skutek:** Niespojnosc kontraktu (false = nie wyslano); w praktyce prawie nieosiagalne.
- **Zalecenie:** return Boolean(whispered) zamiast true.

### CD-273 [nit] Osierocony JSDoc '@param [trusted]' przed komentarzem HID_ROWS_MAX zamiast przy remember

- **Gdzie:** `scripts/secret.mjs:886-893` (obszar: komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-3-05)
- **Dowód:** Blok '/** @param {boolean} [trusted] Written by a GM... */' stoi przed komentarzem i stala heldMaskOf, a nie przed funkcja remember (905), do ktorej sie odnosi - po wstawieniu heldMaskOf (1.2.121) opis odkleil sie od funkcji.
- **Scenariusz:** Przeczytac linie 886-905.
- **Skutek:** Kosmetyka; IDE przypisze opis zlej deklaracji.
- **Zalecenie:** Przeniesc blok bezposrednio nad remember.

### CD-274 [nit] Nieaktualny komentarz i martwe `?.catch?.` przy buildBodyLoot

- **Gdzie:** `scripts/anonymity.mjs:153-154` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-05)
- **Dowód:** Komentarz: 'The greying of a refused Take lands a moment after the draw (`greyRefused`)'. Od 1.2.113 buildBodyLoot (275-311) jest synchroniczny, nie szarzy niczego (szarzy okno openBodyLoot/greyRefused) i zwraca undefined, wiec `buildBodyLoot(root, actor)?.catch?.(...)` jest martwe.
- **Scenariusz:** -
- **Skutek:** Mylacy opis dla czytelnika.
- **Zalecenie:** Usunac zdanie o greyRefused i `?.catch?.`.

### CD-275 [nit] Duplikacja logiki i trywialne opakowania

- **Gdzie:** `scripts/calls.mjs:67-92 i 103-133; scripts/palm.mjs:292-295, 364-382, 572-593; scripts/mask-gm.mjs:753` (obszar: jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-06)
- **Dowód:** calls.mjs: callBarred (strona Hope) i hopeCallRefusal pytaja tych samych czterech warunkow (allowedNow callHope, overflowBlocksCalls, isDeadForGm, isCallSilenced) w dwoch kopiach. palm.mjs: palmBack to jednolinijkowe opakowanie givePalmBack; givePalmBack i refundPalm to prawie ta sama funkcja; stealablePool/palmablePool to async-opakowania stealableNow. mask-gm.mjs `CARRY_MARK = "carriedFrom"` powiela call-world.mjs `CARRIED_FROM`.
- **Scenariusz:** -
- **Skutek:** Dwa miejsca do rozjechania sie przy zmianie regul Calls / znaku carry.
- **Zalecenie:** callBarred(hope) = hopeCallRefusal; jedno givePalmBack z opcja komunikatu; CARRY_MARK z jednego zrodla (np. stala w config.mjs, gdy import call-world zamyka cykl).

### CD-276 [nit] Eksporty czytane tylko we wlasnym pliku

- **Gdzie:** `scripts/sfx.mjs:150; scripts/messenger-gm.mjs:44` (obszar: martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-07)
- **Dowód:** Grep -w po scripts/, audit/harness, tools: MESSENGER_SOUNDS i CONSOLE_STREAM_LIMIT nie wystepuja poza swoim plikiem (uzywane wewnatrz: sfx.mjs:154, messenger-gm.mjs:478).
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** Zdjac `export` albo uzyc w tescie.

### CD-277 [nit] Dwa eksporty music-states.mjs nieczytane poza plikiem

- **Gdzie:** `scripts/music-states.mjs:63, 73` (obszar: martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-5-03)
- **Dowód:** TRIAL_MODE_OWN_MUSIC i SCRUM_PHASE_MUSIC sa eksportowane, ale grep -w po scripts, audit i tools nie znajduje zadnego czytelnika poza music-states.mjs (uzywa ich ownModeState). Reszta 15 eksportow ma czytelnikow.
- **Scenariusz:** grep -rlw TRIAL_MODE_OWN_MUSIC scripts audit tools; to samo dla SCRUM_PHASE_MUSIC.
- **Skutek:** Brak wplywu na dzialanie; poszerza powierzchnie API rodziny.
- **Zalecenie:** Zdjac export albo uzyc ich w tescie R7105 zamiast powtorzonej listy, jesli test ja powtarza.

### CD-278 [nit] Naglowek okna historii powiadomien mowi, ze plik nie pisze znacznikow, a askClear pisze <p>

- **Gdzie:** `scripts/notice-history-app.mjs:30-31, 631` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-5-04)
- **Dowód:** Naglowek: 'so this file still writes no markup (R296)'. askClear przekazuje drpgConfirm body `<p>${escapeHTML(localize(...))}</p>`. R296 (tests-tier0.mjs:1155-1160) mierzy tylko innerHTML, insertAdjacentHTML, outerHTML, setHTMLUnsafe i kitNode, wiec tego nie widzi. Tresc jest lokalizowana i escapowana - bez ryzyka.
- **Scenariusz:** Przeczytac linie 30-31 i 627-636.
- **Skutek:** Drobna nieścisłosc komentarza, ktory jest zrodlem prawdy o R296.
- **Zalecenie:** Dopisac w naglowku wyjatek: pytanie Clear przez drpgConfirm z jednym escapowanym akapitem.

### CD-279 [nit] Wybor pokoju w Callu: pokoj nazwany 'cancel' czytany jako Anuluj

- **Gdzie:** `scripts/call-pickers.mjs:564, 636` (obszar: Call pickers; pewność: high; stół potrzebny: nie; odczyt: read; źródło: G-voice-5-05)
- **Dowód:** choose() zwraca null dla picked === 'cancel'. W pickRoom wartoscia wiersza jest sama nazwa pokoju (rooms.map(r => ({ value: r }))), wiec pokoj 'cancel' daje null. To ta sama klasa bledu, ktora 1.2.122 COMM-39 naprawil w pickText przez { text }.
- **Scenariusz:** Region pokoju nazwany 'cancel'; Call celujacy w pokoj; wybrac go - picker odpowiada null jak Anuluj.
- **Skutek:** Praktycznie zerowy (nazwa angielska 'cancel' jako pokoj).
- **Zalecenie:** Zwracac z callbacku obiekt ({ value }) albo porownywac z akcja przycisku, nie z wartoscia.

### CD-280 [nit] Drobna jakosc w projects.mjs: zbedny dynamiczny import TRAP_TRIGGERS, setProjectImage czytany tylko przez test, log 'updated' bez zmiany

- **Gdzie:** `scripts/projects.mjs:2536, 2626-2629, 2657-2659` (obszar: jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-1-04)
- **Dowód:** announceTrapReady robi `await import("./config.mjs")` po TRAP_TRIGGERS, ktore jest juz importowane statycznie w linii 26 (i uzywane w 1209). setProjectImage: grep po scripts/audit/tools - jedyny czytelnik to tests-tier2.mjs. updateProject loguje 'Project X updated: ' takze gdy projectEditChange zwrocil null, i zwraca wiersz niezaleznie od wyniku applyProjectChange (np. odmowy lub forwardu bez odpowiedzi).
- **Scenariusz:** Czytanie kodu; grep -rlw setProjectImage.
- **Skutek:** Brak wplywu przy stole.
- **Zalecenie:** Usunac dynamiczny import; zdecydowac, czy setProjectImage to API (wtedy podpiac do api.mjs) czy martwy kod; logowac tylko przy change.

### CD-281 [nit] sheet-fit: mapa tabScrolls nigdy nie jest czyszczona

- **Gdzie:** `scripts/sheet-fit.mjs:47-64` (obszar: jakosc / pamiec; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-1-06)
- **Dowód:** tabScrolls (Map 'appId|tab' -> scrollTop) dostaje wpis przy kazdym przewinieciu; nic go nie usuwa przy zamknieciu arkusza. Kilkadziesiat liczb na sesje - pomijalne.
- **Scenariusz:** Czytanie kodu.
- **Skutek:** Pomijalny wzrost pamieci; zaleta: przewiniecie przezywa ponowne otwarcie.
- **Zalecenie:** Mozna zostawic; ewentualnie czyscic na closeApplication.

### CD-282 [nit] Fasada tables.mjs re-eksportuje tierPoolOf i tierPoolForms, których nikt nie importuje przez fasadę

- **Gdzie:** `scripts/tables.mjs:24-25` (obszar: martwy kod (re-eksport); pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-2-03)
- **Dowód:** grep po scripts/, audit/, tools/: tierPoolOf i tierPoolForms są używane tylko wewnątrz tables-pools.mjs; żaden plik nie importuje ich z tables.mjs (ani tests-tier*). Pozostałe 30 nazw ma czytelnika.
- **Scenariusz:** grep -rnw 'tierPoolOf\|tierPoolForms' scripts audit tools
- **Skutek:** Brak wpływu przy stole; dwie nazwy w publicznym API fasady bez czytelnika.
- **Zalecenie:** Zostawić (fasada świadomie zachowuje dawne API) albo usunąć z re-eksportu i poprawić liczbę 'twenty-eight' w nagłówku.

### CD-283 [nit] Naglowek fog-geometry.mjs: 'Ten names are exported' i lista importerow sa nieaktualne

- **Gdzie:** `scripts/fog-geometry.mjs:16-25` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-3-02)
- **Dowód:** Plik eksportuje 15 nazw (traceRegionPathsAt, regionShapes, piecesAsOne, largestPiece, innerStretches, clamp01, polylineLength, distanceToSegment, inPolygons, inFlatPolygons, resamplePolyline, smoothPolyline, trimPolyline, polygonArea, regionAreaIn). Naglowek mowi o dziesieciu i wymienia jako czytelnikow tylko rodzine fog-*; Grep pokazuje tez passages-gm.mjs (regionShapes, inFlatPolygons, distanceToSegment) i trial-zones-ui.mjs (traceRegionPathsAt, largestPiece). Linia 9 wymienia clipToRect obok eksportow, choc jest prywatna.
- **Scenariusz:** grep -c '^export' scripts/fog-geometry.mjs; grep -rlw regionShapes scripts.
- **Skutek:** Drobny: 'dziesiec' bylo prawda w chwili przeniesienia (E34), komentarz nie mowi, ze to liczba historyczna.
- **Zalecenie:** Napisac 'ten at the move (E34); fifteen at 1.2.130' i dopisac passages-gm.mjs oraz trial-zones-ui.mjs.

### CD-284 [nit] Dwie kopie testu parzystosci punktu w wielokacie (inRing i inFlatPolygons)

- **Gdzie:** `scripts/fog-geometry.mjs:145-152, 274-284` (obszar: duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-3-03)
- **Dowód:** inRing (prywatna, dla innerStretches) i petla wewnatrz inFlatPolygons to ten sam ray-casting even-odd, zapisany dwa razy z innym ulozeniem wzoru. innerStretches moglaby pytac inFlatPolygons(rings, x, y).
- **Scenariusz:** Czytanie kodu.
- **Skutek:** Ryzyko rozjechania sie dwoch kopii przy poprawce; plik sam chwali sie usuwaniem kopii petli (linia 242).
- **Zalecenie:** inside = (x, y) => inFlatPolygons(rings, x, y) i usunac inRing.

### CD-285 [nit] Kod odmowy 'floor' wyboru tunelu nie ma klucza DRPG.Passage.pick.why.floor w en ani pl

- **Gdzie:** `scripts/passages-gm.mjs:2779, 3020, 2898` (obszar: i18n; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-3-05)
- **Dowód:** tunnelEndAt moze zwrocic { refused: 'floor' }, a ask.refuse(code) pokazuje tp(`why.${code}`). Skrypt node po lang/en.json i lang/pl.json: brakuje tylko DRPG.Passage.pick.why.floor (pozostale 15 kodow sa). W samym wyborze floorOf() zawsze daje istniejace pietro albo null na scenie bez pieter, wiec odmowa 'floor' jest dzis nieosiagalna.
- **Scenariusz:** node -e po lang/*.json, klucz DRPG.Passage.pick.why.floor.
- **Skutek:** Brak dzis; gdyby floorsOf zmienilo sie miedzy klikami, gracz/GM zobaczy surowy klucz.
- **Zalecenie:** Dodac klucz w obu plikach albo mapowac 'floor' na istniejacy komunikat.

### CD-286 [nit] onToldGms eksportowany, ale nikt spoza pliku go nie importuje

- **Gdzie:** `scripts/passages-gm.mjs:390` (obszar: martwy eksport; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-3-06)
- **Dowód:** Grep po scripts/, audit/, tools/ (z -a dla binarnego tests-tier1.mjs): onToldGms uzywany tylko w registerPassagesGm w tym samym pliku; scenariusz 97 czyta undeliveredOf, nie onToldGms. Inne funkcje tego typu (onPassageRequest) sa czytane przez testy.
- **Scenariusz:** grep -rnw onToldGms scripts audit tools
- **Skutek:** Kosmetyka; eksport bez czytelnika.
- **Zalecenie:** Zdjac export albo dodac test tier 1 na odrzucenie pakietu od nie-glownego GM-a (sender.id !== primaryGmId()), co byloby wartosciowe dla 'kazdy GM rowny'.

### CD-287 [nit] Nieaktualne liczby i listy importerow w naglowkach rodzin

- **Gdzie:** `scripts/room-setup.mjs:24; scripts/fog-reveal.mjs:33-38` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-4-05)
- **Dowód:** Policzone node -e na zrodle: room-setup.mjs mowi 'the fifteen names of vault-store.mjs', import (linie 47-50) ma 14. fog-reveal.mjs mowi, ze fog.mjs czyta 'twenty-one of its names' - fog.mjs importuje z fog-reveal.mjs 25 nazw; naglowek wymienia jako importerow tylko fog.mjs i fog-diagnostics.mjs, a bezposrednio importuja takze own-ring.mjs, remnant-ring.mjs, diagnostics.mjs i trial-zones-ui.mjs.
- **Scenariusz:** node -e liczacy nazwy w `import {...} from "./fog-reveal.mjs"` w scripts/fog.mjs -> 25; grep -l 'fog-reveal.mjs' scripts/*.mjs.
- **Skutek:** Kosmetyka, ale w repo, ktore liczby w komentarzach traktuje jako pomiar.
- **Zalecenie:** Uaktualnic liczby albo zastapic je odeslaniem do moved-only/registry.

### CD-288 [nit] Room Setup czyta liste tabel i kategorii raz przy otwarciu, mimo ze okno 'idzie za mapa'

- **Gdzie:** `scripts/room-setup.mjs:1407, 1422-1423, 1435-1447` (obszar: UI / odswiezanie; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-4-07)
- **Dowód:** `tables = roomStockTables()` i `categories` sa liczone przed drawBody i drawBody ich nie czyta ponownie, a keepLive nie obserwuje RollTable. Tabela utworzona lub przemianowana w oknie Item tables, gdy Room Setup stoi otwarte, nie pojawia sie w selekcie 'Draws from' do ponownego otwarcia. Nie psuje danych: kolumna nietknieta bierze stan swiata (untouchedRoomRow).
- **Scenariusz:** Otworzyc Room Setup, w Item tables utworzyc tabele pokoju 'Kitchen', wrocic do Room Setup: selekt jej nie zawiera.
- **Skutek:** Niezgodnosc z zasada wlasciciela 'Zawsze odswiezamy okna od razu przy zmianie' (cytowana w 1428-1434), bez utraty danych.
- **Zalecenie:** Czytac roomStockTables() w drawBody i dodac hooki createRollTable/updateRollTable/deleteRollTable do watch.

### CD-289 [nit] Zmienna `family` zaslania druga `family` w tym samym handlerze Rename

- **Gdzie:** `scripts/tables-editor.mjs:1032, 1041` (obszar: czytelnosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-4-08)
- **Dowód:** Linia 1032 `const family = ... 'tiers' : 'rooms'` (string), linia 1041 w bloku try `const family = ... [] : await renameRoomFamily(...)` (tablica nazw) - ta sama nazwa, dwa znaczenia w jednej funkcji.
- **Scenariusz:** Czytanie kodu.
- **Skutek:** Brak bledu dzis; latwa pomylka przy nastepnej edycji.
- **Zalecenie:** Nazwac druga np. `followed`.

### CD-290 [nit] keepGearShape powtarza predykat readyForShape zamiast go wolac

- **Gdzie:** `scripts/inventory.mjs:995-996 (kopia 954-956)` (obszar: jakosc/duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-5-04)
- **Dowód:** Galaz quiet buduje ten sam find (inny niz item, nie zepsuty, nie schowany, ta sama grupa, nie equipped), ktory readyForShape robi jako 'drugi wybor'; komentarz w 994 sam to nazywa. Dwie kopie jednej reguly ksztaltu D4 moga sie rozjechac.
- **Scenariusz:** Porownac linie 954-956 i 995-996.
- **Skutek:** Ryzyko rozjazdu przy nastepnej zmianie reguly.
- **Zalecenie:** Wydzielic otherStowedPiece(actor, item, group) i uzyc w obu miejscach.

### CD-291 [nit] registerLockpicks: JSDoc mowi 'At ready', a funkcja rejestruje sie w init (co mowi komentarz kilka linii nizej)

- **Gdzie:** `scripts/lockpick-gm.mjs:224, 238-240` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-6-03)
- **Dowód:** JSDoc 'At ready: the copy's listener on every client...'; komentarz 238: 'this registers at `init` (module.mjs)'; module.mjs:289 woła safely(registerLockpicks) przed Hooks.once('setup') (386) - czyli w init.
- **Scenariusz:** Porownac lockpick-gm.mjs:224 z module.mjs:289/386.
- **Skutek:** Myli przy szukaniu, kiedy socket.on i hooki sa podpiete.
- **Zalecenie:** 'At init' w JSDoc.

### CD-292 [nit] Naglowek passages-tab: 'keepFresh on the three stores', a obserwowane sa cztery magazyny i piec hookow

- **Gdzie:** `scripts/passages-tab.mjs:22 vs 425-427` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-6-04)
- **Dowód:** keepFresh watch.stores = [map, season, access, mastermind] plus hooki userConnected, drpgPassagesTold, createActor, deleteActor, updateUser i updateActor (REFR-59).
- **Scenariusz:** Przeczytac naglowek i wirePassagesTab.
- **Skutek:** Kosmetyczne.
- **Zalecenie:** Zaktualizowac zdanie naglowka.

### CD-293 [nit] Eksporty bez czytelnika poza plikiem

- **Gdzie:** `scripts/zone-machine.mjs:67 (countsOf), 301 (conferCampOf); scripts/projects-seen.mjs:40 (emptySeen), 45 (placeKey), 79 (whereOfProject); scripts/fog-diagnostics.mjs:71-72` (obszar: martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-6-05)
- **Dowód:** grep -law po scripts/, audit/harness, tools (z testami, -a dla binarnego tier1): zadnego importu tych nazw poza ich plikiem; uzywane tylko wewnetrznie. conferCampOf JSDoc mowi 'the HUD and the trial's card hand in the ownership (R5915)', ale HUD i events.mjs wolaja conferLineOf. W fog-diagnostics.mjs:71 'Exported for R3434' stoi nad niewyeksportowanym LIGHT_NAMES (chodzi o nearestOutline/glowAlphaAt), a naglowek 25-30 ('No other name here is read outside it' + lista E20) pomija pozniejsze eksporty nearestOutline, glowAlphaAt, squaresText.
- **Scenariusz:** Probka grep w raporcie.
- **Skutek:** Szum API; brak bledu.
- **Zalecenie:** Zdjac export albo dopisac czytelnika; poprawic dwa zdania w fog-diagnostics.

### CD-294 [nit] zoneCandidates wpisuje literal "room" zamiast ROOM_FLAG

- **Gdzie:** `scripts/zone-geometry.mjs:173` (obszar: duplikacja stalej; pewność: high; stół potrzebny: nie; odczyt: read; źródło: H-world-7-04)
- **Dowód:** region?.getFlag?.(MODULE_ID, "room") !== true; rooms.mjs:34 eksportuje ROOM_FLAG = "room", a zone-geometry.mjs juz importuje z rooms.mjs (linia 22).
- **Scenariusz:** -
- **Skutek:** Zmiana nazwy flagi pokoju nie dotarlaby tutaj.
- **Zalecenie:** Importowac ROOM_FLAG (albo isRoom/roomDecided) z rooms.mjs.

### CD-295 [nit] Komentarz selfDefence opisuje klucz `critical` w failureRemnant, ktory STG-64 usunal

- **Gdzie:** `scripts/config.mjs:4192-4198` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-1-03)
- **Dowód:** Komentarz: '`critical` is unreachable and left as documentation of the table it came from ... Same for the three entries like it elsewhere in this file.' Linia pod nim: failureRemnant: { hope: "evident", despair: "evident" } - bez critical. config.mjs:4413-4415 (sharedEscape): 'no failure table here holds a critical key (1.2.122 ... STG-64: seven did)'. Grep failureRemnant: zaden wpis nie ma critical.
- **Scenariusz:** Grep -n failureRemnant scripts/config.mjs.
- **Skutek:** Kosmetyka: komentarz przeczy drugiemu komentarzowi w tym samym pliku.
- **Zalecenie:** Usunac akapit 4192-4197 albo zastapic odwolaniem do uwagi przy sharedEscape.

### CD-296 [nit] stepper przepuszcza atrybuty on... w attrs, w odroznieniu od pozostalych budowniczych kitu

- **Gdzie:** `scripts/ui-kit.mjs:846 wobec 750-756` (obszar: zestaw UI / spojnosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-2-05)
- **Dowód:** stepper filtruje nazwy /^[a-z][a-z0-9-]*$/ (onclick przechodzi), a attrsMarkup uzywa ATTR_NAME = /^(?!on)[a-z][a-z0-9-]*$/ z komentarzem 'no event handler'. Wartosci sa escapowane, a wolajacy to kod modulu - nie ma wejscia od gracza.
- **Scenariusz:** stepper({ name: 'x', attrs: { onclick: 'alert(1)' } }) zapisuje onclick na input.
- **Skutek:** Tylko niespojnosc obrony; brak znanej drogi z danymi uzytkownika.
- **Zalecenie:** Uzyc ATTR_NAME w stepperze (albo attrsMarkup z wykluczeniem wlasnych nazw).

### CD-297 [nit] Komentarz glassReport mija sie z uzyciem

- **Gdzie:** `scripts/glass.mjs:3466-3471` (obszar: komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-2-06)
- **Dowód:** Naglowek: 'Read by the watchdog's log line (registerGlass) alone; no dialog shows it', a dwie linie nizej: 'reads in the Look dialog like a fault'. Grep: glassReport czytaja tez scripts/tests-text.mjs, audit/glass-sweep.mjs i audit/glass-harness.html.
- **Scenariusz:** -
- **Skutek:** Drobna nieprawda w komentarzu (w tym repo komentarze sa zrodlem prawdy).
- **Zalecenie:** Poprawic na: log watchdoga oraz harness/sweep/tests-text; usunac wzmianke o oknie Look.

### CD-298 [nit] Komentarz 'ten plik importuje config.mjs i gm-store.mjs i nic wiecej' nieprawdziwy

- **Gdzie:** `scripts/settings.mjs:4118-4120, 4241-4242` (obszar: ustawienia / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-3-04)
- **Dowód:** Importy w liniach 13-17: config.mjs, gm-store.mjs, rooms.mjs (forgetSceneRoles), window-scale.mjs. Oba dodatkowe sa liscmi (rooms.mjs:25, window-scale.mjs:10 importuja tylko config.mjs), wiec cyklu nie ma - tylko opis jest nieaktualny.
- **Scenariusz:** Czytanie.
- **Skutek:** Mylacy opis wlasnosci liscia, na ktorej opieraja sie decyzje o przenoszeniu kodu.
- **Zalecenie:** Dopisac rooms.mjs i window-scale.mjs (oba liscie).

### CD-299 [nit] Piec komentarzy w registerSettings stoi nad niewlasciwa rejestracja

- **Gdzie:** `scripts/settings.mjs:1705-1718, 1865-1874, 2672-2674, 2737-2740, 3315-3316` (obszar: ustawienia / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-3-05)
- **Dowód:** Opis pixelFont (1705) stoi nad systemWarningSilenced i relayWarned, pixelFont rejestrowany w 1747; opis glassBlur (1865) nad bulletSort, glassBlur w 1895; opis rollDrawWarned (2672) nad komentarzem DA39 i levelUpsMigrated, rollDrawWarned w 2684; opis foundryToolWindows (2737) nad moveAudit, foundryToolWindows w 2759; opis friskForce (3315) nad balanceLog, friskForce w 3334 bez komentarza.
- **Scenariusz:** Czytanie.
- **Skutek:** Czytelnik przypisuje uzasadnienie zlemu ustawieniu.
- **Zalecenie:** Przeniesc kazdy komentarz nad jego rejestracje.

### CD-300 [nit] Martwy eksport HUG, zdublowane bbox/bboxOf, wcięcia 'export   const' po przeniesieniu

- **Gdzie:** `scripts/glass-geometry.mjs:12, 82, 104, 42-54` (obszar: kurtyna / jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-3-06)
- **Dowód:** HUG eksportowany, ale nieimportowany nigdzie (grep scripts/, audit/, tools/: zero trafien poza plikiem; import w glass.mjs:32 go nie wymienia). bboxOf (12) i bbox (82) licza to samo, oba importuje glass.mjs. Linie 42-54, 82-92, 104, 929, 1131, 1171, 1240 maja 'export   const' / dwuspacjowe wciecie z pliku zrodlowego.
- **Scenariusz:** grep -rnw HUG scripts/ audit/ tools/.
- **Skutek:** Kosmetyka.
- **Zalecenie:** Zdjac export z HUG (albo zostawic jako czesc API z komentarzem), scalic bbox/bboxOf, wyrownac wciecia przy najblizszym ruchu.

### CD-301 [nit] Komentarze Overflow wyliczaja 'Despair, Silence i Fog' jako jedyne efekty bez rozmiaru

- **Gdzie:** `scripts/overflow.mjs:129-131, 1224-1225` (obszar: Overflow / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-3-07)
- **Dowód:** Od E93 config.mjs ma tez lockdown, insomnia, jitters i powercut bez `by` (config.mjs, OVERFLOW.effects). Kod traktuje to ogolnie (base.by === undefined), wiec dziala; nieaktualny jest tylko opis.
- **Scenariusz:** Czytanie.
- **Skutek:** Mylacy opis.
- **Zalecenie:** 'efekty bez by (np. ...)' albo pelna lista.

### CD-302 [nit] glass-close.mjs: martwy warunek i rozjechane wciecia w regroup

- **Gdzie:** `scripts/glass-close.mjs:281-283, 299-326, 345-346` (obszar: jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-4-05)
- **Dowód:** splitPoly zawsze zwraca tablice dwoch elementow (moze z null), wiec `if (!sS || !sN) continue;` nigdy nie zachodzi (dwukrotnie); wciecia tych linii i ciala regroupAll odbiegaja od reszty; `const cut2 = splitPoly;` to zbedny alias. Z czytania.
- **Scenariusz:** -
- **Skutek:** Brak wplywu na dzialanie; utrudnia czytanie funkcji, ktorej poprawnosc pilnuje R3719.
- **Zalecenie:** Usunac martwe warunki i alias, wyrownac wciecia (zmiana czysto formalna).

### CD-303 [nit] Naglowek resources.mjs wskazuje sheet.mjs jako rysujacy pipsy akcji

- **Gdzie:** `scripts/resources.mjs:12-13` (obszar: komentarz nieaktualny; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-5-02)
- **Dowód:** 'the always-visible action pips are drawn separately in sheet.mjs'. Od E54 sheet.mjs to fasada; pasek akcji to sheet-header.mjs (injectActionBar :551, moveSlots :352), zgodnie z wierszem code.md.
- **Scenariusz:** -
- **Skutek:** Czytelnik szuka w fasadzie.
- **Zalecenie:** Zamienic na sheet-header.mjs `injectActionBar`.

### CD-304 [nit] JSDoc walkConfigProse oderwany od funkcji

- **Gdzie:** `scripts/i18n-config.mjs:48-52` (obszar: komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-5-03)
- **Dowód:** Blok '/** Visit every prose string in the tables, as (key, value, set) ... */' stoi przed blokiem E57 C3 o ENGLISH, przed keepEnglish/configEnglish/configProseOf; sama walkConfigProse (linia 79) nie ma JSDoc bezposrednio nad soba.
- **Scenariusz:** -
- **Skutek:** Edytor/narzedzie nie podpina opisu do walkConfigProse; czytelnik bierze go za opis ENGLISH.
- **Zalecenie:** Przeniesc blok nad linie 79.

### CD-305 [nit] windows.mjs: akapit W-9 powtorzony dwa razy; martwe 'root ?? document.body'

- **Gdzie:** `scripts/windows.mjs:14-23,56-61,67` (obszar: duplikacja komentarza / martwy kod; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-5-04)
- **Dowód:** Ten sam wywod o ApplicationV2 przycinajacym left do clientWidth - width i o oknie przy prawej krawedzi stoi w JSDoc (linie 14-23) i w komentarzu funkcji (56-61). Linia 67 'getComputedStyle(root ?? document.body)' - ale root.getBoundingClientRect() w linii 40 juz rzucilby na null, wiec galaz document.body jest nieosiagalna.
- **Scenariusz:** -
- **Skutek:** Brak funkcjonalny.
- **Zalecenie:** Zostawic jeden akapit; usunac '?? document.body' albo dodac straz na root na poczatku.

### CD-306 [nit] perf-timings.mjs: lista importujacych pomija diagnostics.mjs

- **Gdzie:** `scripts/perf-timings.mjs:19-20` (obszar: komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: I-rest-5-05)
- **Dowód:** 'own-ring.mjs, remnant-ring.mjs, fog.mjs, live.mjs, sheet-audit.mjs and private-rolls.mjs import this one' - grep 'perf-timings' w scripts/: takze diagnostics.mjs (sample przy :1746-1748), co naglowek mowi dopiero w linii 32.
- **Scenariusz:** -
- **Skutek:** Drobna niescislosc.
- **Zalecenie:** Dopisac diagnostics.mjs do listy.

### CD-307 [nit] Etap po walce nazywa się raz „Tamper”, raz „Stage 6” (O14)

- **Gdzie:** `lang/en.json:3156 (Murder.trackerStageSixWaits), 3489-3490 (Chapter.stageSixWhat, stageSixYes), 5512, 5573` (obszar: styl / glosariusz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-06)
- **Dowód:** Murder.stage.resolution = „Tamper”, a tracker rysuje linię „{stage} · ...” (Murder.trackerStateSelf/State), więc GM czyta „Tamper · ...” i zaraz „Stage 6 lasts until you press End the murder” (murder-ui.mjs:563). Reszta tekstów: „the Tamper stage” (en.json:2946-2948, 3037, 3143, 3157).
- **Scenariusz:** -
- **Skutek:** Dwie nazwy jednej mechaniki w tym samym oknie.
- **Zalecenie:** Ujednolicić na „the Tamper stage” w EN i PL (glosariusz ma open entry tamper-stage).

### CD-308 [nit] Trzy brytyjskie pisownie mimo EN1

- **Gdzie:** `lang/en.json:3644 (TrialScene.zones.zonesOverlap „centre”), 7498 (Contract.instead.dice-random-uniform „randomiser”), 7536 (Contract.instead.av-config-menu „greyed”)` (obszar: styl EN1; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-07)
- **Dowód:** Skan wartości en.json regexem brytyjskich form (centre, -ise/-iser, grey, colour, favour, neighbour, cancell...): tylko te trzy. Glosariusz nie ma wpisów center/gray/randomizer, więc T8 ich nie łapie.
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** center, randomizer, grayed; ewentualnie dopisać warianty do docs/glossary.json.

### CD-309 [nit] Monocub.bountyNoDespair: nienaturalne „has not the Despair”

- **Gdzie:** `lang/en.json:1380` (obszar: styl T29; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-09)
- **Dowód:** „Your pool has not the Despair for a Bounty.” - archaiczna składnia; reszta pliku: „does not have enough”.
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** „Your pool does not have enough Despair for a Bounty.”

### CD-310 [nit] Nazwy ustawień raz w prostych apostrofach, raz w cudzysłowach typograficznych

- **Gdzie:** `lang/en.json:5845, 5850, 5851, 5855 (GiveBack.*), 5903-5904 (Anonymity.audit.*), 6319-6320 (Voice.needsAvclient, avDisabled) vs 5875-5876 (Enforced.*) i 7873 (Case.copy.refused.switchOff bez cudzysłowu)` (obszar: styl; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-en-11)
- **Dowód:** 'Keep players out of the file browser' (GiveBack.what.playerFiles) vs “Keep players out of the file browser” (Enforced.filesPutBack) vs bez cudzysłowu (Case.copy.refused.switchOff).
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** Ujednolicić na “...” jak EN17 dla nazw.

### CD-311 [nit] Hud.roomTokensTooltip: angielskie „Search Tokens:” w polskim zdaniu (4 formy)

- **Gdzie:** `lang/pl.json:760-763` (obszar: i18n / słowniczek; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-06)
- **Dowód:** „Search Tokens: {left} z {max} został tu o tej porze dnia.” Wszędzie indziej w zakresie „Search Tokeny/Search Tokenów” (np. 291, 481, 1154). Glossary search-token: odmieniany (Search Tokenu).
- **Scenariusz:** Dymek kafelka pokoju na HUD-zie.
- **Skutek:** Kosmetyka, niespójność.
- **Zalecenie:** „Search Tokeny: {left} z {max} ...”.

### CD-312 [nit] Monocub.bountyKept: „żadne Hope” w rodzaju nijakim, wbrew PL-b (Hope męski)

- **Gdzie:** `lang/pl.json:1452` (obszar: i18n / gramatyka; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-07)
- **Dowód:** „Do twojej sakiewki nie trafi teraz żadne Hope”; PL-b: Hope męski i nieodmienny („twój Hope”). Jedyne takie wystąpienie w zakresie (grep po żadne/całe/twoje Hope).
- **Scenariusz:** Monocub odbiera Bounty z pełnym Hope.
- **Skutek:** Kosmetyka.
- **Zalecenie:** „żaden Hope”.

### CD-313 [nit] Monocub.darkened: „w tej porze dnia”, a bliźniak Overflow.hopeBlocked i 35 innych tekstów: „o tej porze dnia”

- **Gdzie:** `lang/pl.json:1364` (obszar: i18n / spójność; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-08)
- **Dowód:** Monocub.darkened „Zaciemnienie blokuje Hope w tej porze dnia.”, Overflow.hopeBlocked (4883) „... o tej porze dnia.”; docs/text-style.md (tabela E109) każe hopeBlocked mieć słowa jak Monocub.darkened.
- **Scenariusz:** -
- **Skutek:** Dwa komunikaty o tym samym różnią się przyimkiem.
- **Zalecenie:** „o tej porze dnia”.

### CD-314 [nit] „Beat {n}” tłumaczone raz „Przebij”, raz „Pobij”

- **Gdzie:** `lang/pl.json:3216, 3217 (Przebij) wobec 3224, 3225 (Pobij); 1003 Action.beat „przebij”` (obszar: i18n / spójność; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-10)
- **Dowód:** Murder.thresholdShort „Przebij {n}”, Murder.thresholdDefended.victim „Pobij {n} (+{d} za {trait} ofiary)”.
- **Scenariusz:** Lista akcji kryzysowych w incydencie.
- **Skutek:** Kosmetyka.
- **Zalecenie:** Wszędzie „Przebij”.

### CD-315 [nit] Kilka placeholderów imienia/pokoju po przyimku bez rzeczownika niosącego przypadek

- **Gdzie:** `lang/pl.json:2002, 2003, 3138, 3134, 3717, 3720, 3926, 4389` (obszar: i18n / kontrakt przypadka (text-style 14); pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-11)
- **Dowód:** „{killer} przeciw {victim}” (Events.incidentSub, incidentSubRoom, Murder.afterIntro), „propozycję zdrady wobec {killer}” (Murder.betrayalOfferKept), „W {room} znajdujesz ciało” / „W {room} leży ciało” (Chapter.youFoundBodyWith, pendingBody), „Objection trafiło w {target}” (Trial.objectionAimedElsewhere), „zamek {room} naprawiono” (Infiltrate.repair.dropped). Reszta zakresu używa „postaci {name}”, „w pokoju {room}”.
- **Scenariusz:** Np. „W Stołówka znajdujesz ciało”, „zamek Biblioteka naprawiono”.
- **Skutek:** Imię/pokój w mianowniku tam, gdzie zdanie wymaga innego przypadku.
- **Zalecenie:** „przeciw postaci {victim}”, „wobec postaci {killer}”, „W pokoju {room}”, „w postać {target}”, „zamek pokoju {room}”.

### CD-316 [nit] Małe litery w nazwie mechaniki: „rebuttal”

- **Gdzie:** `lang/pl.json:2155 (Tips.Trial.finishDoneTooltip), lang/pl.json:4027 (Trial.finish.body)` (obszar: i18n / słowniczek (DB25); pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-12)
- **Dowód:** „zaczyna się rebuttal” - wszędzie indziej „Rebuttal” (glossary rebuttal). EN ma ten sam błąd (the rebuttal starts).
- **Scenariusz:** Okno Zakończ turę w Objection.
- **Skutek:** Kosmetyka.
- **Zalecenie:** „Rebuttal” w obu językach.

### CD-317 [nit] „żeton” zamiast „token” w Project.notPlaced

- **Gdzie:** `lang/pl.json:5254` (obszar: i18n / słowniczek; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-13)
- **Dowód:** „Nie postawiono żetonu: ...”; glossary token pl=token, a sąsiednie klucze mówią „token projektu” (5204, 5201). Poza moim zakresem „żeton” jest jeszcze w 5331, 6063, 9330, 9346, 9347.
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** „tokenu”.

### CD-318 [nit] Drobne niespójności słownictwa i interpunkcji

- **Gdzie:** `lang/pl.json:2218, 3937, 3977 (HUD), 4936, 5179, 869, 2578` (obszar: i18n / kosmetyka; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-14)
- **Dowód:** „w HUD”/„na HUD” (2218, 3937, 3977) obok „na HUD-zie” (360, 3877); „ogłoszono w procesie” (Overflow.currentWaiting 4936) zamiast rozprawa/Class Trial; „dla pokojów” (5179) obok „pokoi” wszędzie indziej; Passage.tab.stateBroken (869) bez kropki na końcu; Sound.volumeNote (2578) „Oba dotyczą” przy nagłówku „Głośność” (rodzaj żeński).
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** „na HUD-zie”, „w Class Trial”, „pokoi”, kropka, „Obie głośności dotyczą”.

### CD-319 [nit] Liczba mnoga zamiast pojedynczej dla singular they; zaimek „go” zamiast „ją” przy pułapce

- **Gdzie:** `lang/pl.json:8791 (CRISIS_ACTIONS.roleReversal.critical), 8798 (strike.failure), 8645, 8649 (TRAP_TRIGGERS.project.hint, sabotage.hint)` (obszar: i18n / gramatyka PL; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-06)
- **Dowód:** „You kill them outright. They can take no further action.” -> „Zabijasz ich od razu. Nie mogą już nic zrobić.”: napastnik jest jeden. „you still take {stress} Sanity off them” -> „zdejmujesz im”: ofiara jest jedna. W innych miejscach plik pisze poprawnie „ta osoba” / „druga strona”. TRAP_TRIGGERS.project.hint „...jest tym, co go odpala” i sabotage.hint „co go odpala”: chodzi o pułapkę, rodzaj żeński, a stash.hint (8653) ma poprawnie „odpala ją”.
- **Scenariusz:** Czytanie tekstów.
- **Skutek:** Brzmi jak zła liczba albo zły rodzaj.
- **Zalecenie:** „Zabijasz drugą stronę od razu. Nie może już nic zrobić.”; „zdejmujesz ofierze {stress} Sanity”; „co ją odpala”.

### CD-320 [nit] Konsola Class Trial nazywana trzema sposobami, w tym „konsola trialu”

- **Gdzie:** `lang/pl.json:5900 (Panel.nextStartTrial), 5918 (Panel.goTrialButton)` (obszar: i18n / spójność; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-07)
- **Dowód:** 5900 „z konsoli trialu” i 5918 „Otwórz konsolę trialu” to angielskie słowo z polską końcówką. Poza zakresem ten sam obiekt to „konsola Class Trial” (2776) i „konsola rozprawy” (3928), a text-style E109 pisze „konsola Rozprawy”.
- **Scenariusz:** Panel GM-a, linia Dalej.
- **Skutek:** Niespójna nazwa okna.
- **Zalecenie:** Jedna nazwa, np. „konsola Class Trial”, we wszystkich czterech miejscach.

### CD-321 [nit] „żeton” zamiast słownikowego „token”

- **Gdzie:** `lang/pl.json:5331, 6063, 9330, 9346, 9347 (poza zakresem także 5254)` (obszar: i18n / słowniczek; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-08)
- **Dowód:** Słowniczek token: pl „token” (tokenu). W pozostałych setkach miejsc plik pisze „token”, a tych pięć w zakresie pisze „żeton” (Project.cardShared, Panel.reviveFxMark, Contract.instead.token-ruler, token-bars-reserve, state-icons-off-token).
- **Scenariusz:** grep -n żeton lang/pl.json
- **Skutek:** Niespójność.
- **Zalecenie:** Zamienić na „token/tokenu/tokenach”.

### CD-322 [nit] „Debug log” po angielsku w jednym komunikacie

- **Gdzie:** `lang/pl.json:7780 (Failures.cleared)` (obszar: i18n / spójność; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-10)
- **Dowód:** Okno nazywa się „Dziennik debugowania” (7770), a odwołania 5999, 7511 i 7784 też piszą „Dziennik debugowania”. Failures.cleared: „Debug log w tej przeglądarce jest teraz pusty.”
- **Scenariusz:** Dziennik debugowania -> Wyczyść dziennik.
- **Skutek:** Kosmetyka.
- **Zalecenie:** „Dziennik debugowania w tej przeglądarce jest teraz pusty.”

### CD-323 [nit] Słowo „karta” dla zakładki (PL-d)

- **Gdzie:** `lang/pl.json:9321 (Contract.instead.chat-notify)` (obszar: i18n / styl PL; pewność: high; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-11)
- **Dowód:** „a veiled card may light up the Chat tab” -> „może zapalić kartę Czatu”. PL-d zostawia słowo „karta” tylko dla karty czatu, a słowniczek tab mówi „zakładka”. Tu dwie karty w jednym zdaniu znaczą dwie różne rzeczy.
- **Scenariusz:** Raport kontraktu.
- **Skutek:** Dwuznaczność.
- **Zalecenie:** „może podświetlić zakładkę Czat”.

### CD-324 [nit] narrow.css: nieaktualne odwolania i regula poza obietnica naglowka

- **Gdzie:** `styles/narrow.css:24-25, 96, 398, 572` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-2-02)
- **Dowód:** 96: '`stackShapes` in glass.mjs' - od E54 w glass-geometry.mjs (glass.mjs:32 importuje; ten sam plik w linii 33 pisze to poprawnie). 572: '`scaleWindow` in settings.mjs' - eksport jest w scripts/window-scale.mjs:123 (W3). 24-25: 'Every rule below is keyed on one of the two classes, so on a desk not one of them matches' - a .drpg-room-window-prose (398) nie jest kluczowana i dziala tez na biurku (okno opisu pokoju otwierane z kafla, room-tile.mjs:375); takze body.drpg-curtain-on #drpg-tile-row (257) i #drpg-column (60-121) bez klasy, choc te istnieja tylko na stosie.
- **Scenariusz:** grep -n 'export function scaleWindow' scripts/*.mjs; grep -n stackShapes scripts/glass.mjs | head -1
- **Skutek:** Szukajacy funkcji trafia do zlego pliku; regula okna opisu wyglada na tylko-waska, a jest globalna (to wlasciwie dobrze - ale miejsce i naglowek myla).
- **Zalecenie:** Poprawic nazwy plikow (glass-geometry.mjs, window-scale.mjs); przeniesc .drpg-room-window-prose do components.css obok okien kitu albo dopisac w naglowku wyjatek.

### CD-325 [nit] Banery i komentarze przeniesione z danganronpa.css nadal mowia 'this file' o tamtym pliku

- **Gdzie:** `styles/components.css:1173, 1788-1796, 2026-2041, 2077` (obszar: komentarz niezgodny z kodem; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-2-05)
- **Dowód:** Sekcja A8 (1092-1119) przeniosla reguly 'z komentarzem nad kazda'. W efekcie: 1173 'the rule at the end of this file' (koniec components.css to edytor akcji pokoju); 2030-2031 'whose generated section at the end of this file' (wygenerowana sekcja tools/chrome-icons.mjs jest w danganronpa.css:15733, components.css nie ma zadnej); 2037-2039 'the old "icon rails" block further up' (nie ma go w tym pliku); 1788-1796 baner 'STAGE 6 - THE PLAYER'S SIDE' zapowiada HUD, popupy, komunikator, karte przedmiotu i ekran pauzy, a pod nim stoi tylko kafel pokoju; 2077 'as every size in this file does (R60...)'.
- **Scenariusz:** grep -n 'end of this file\|STAGE 6\|icon rails' styles/components.css; grep -n 'CHROME PIXEL ICONS - GENERATED' styles/danganronpa.css
- **Skutek:** Czytelnik szuka w components.css rzeczy, ktore sa w danganronpa.css.
- **Zalecenie:** Zamienic 'this file' na 'danganronpa.css' w tych pieciu miejscach albo przyciac banery do tego, co faktycznie stoi pod nimi.

### CD-326 [nit] Pusta regula #drpg-foundry-tools:hover / [aria-pressed]

- **Gdzie:** `styles/components.css:2105-2107` (obszar: martwy kod CSS; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-2-06)
- **Dowód:** '#drpg-foundry-tools:hover, #drpg-foundry-tools[aria-pressed="true"] {}' - zero deklaracji; resztka ruchu E44 C6 (komentarz 1109-1110 mowi, ze !important Foundry tools 'and its pressed glow' zostaly w danganronpa.css). css-lint jej nie liczy (duplikat/nadpisanie wymaga deklaracji).
- **Scenariusz:** sed -n 2105,2107p styles/components.css
- **Skutek:** Brak wplywu na wyglad; mylace przy szukaniu, gdzie jest stan wcisniety.
- **Zalecenie:** Usunac albo zastapic komentarzem wskazujacym regule w danganronpa.css.

### CD-327 [nit] Komentarze o podlodze i skali przecza kodowi pod nimi

- **Gdzie:** `styles/stained-glass.css:86-91, 101-104, 309-317` (obszar: komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-3-04)
- **Dowód:** 86-91: 'THE FLOOR SCALES UP, NEVER DOWN ... 80 % still cannot take a label under the size it was raised to', a 104 to calc(21px * var(--drpg-sg-scale, 1)) - skaluje w obie strony (co mowi pozniejszy 101-103). 315: 'every font-size below is written max(var(--drpg-sg-floor), calc(N px * var(--drpg-ui-scale)))' - grep: 0 font-size z --drpg-ui-scale, 54 razy z --drpg-sg-scale (typ), a 319-320 mowi, ze ui-scale tnie tafle.
- **Scenariusz:** -
- **Skutek:** Czytelnik bierze zla regule skali.
- **Zalecenie:** Usunac 86-91 albo oznaczyc jako zastapione; w 315 --drpg-sg-scale.

### CD-328 [nit] Nieaktualne odwolania w komentarzach

- **Gdzie:** `styles/stained-glass.css:787-789, 2947, 2955, 3727, 1803, 5062-5073, 2803` (obszar: komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-3-05)
- **Dowód:** 787-789: 'night's #7f8cff alone reads at 3.7:1' - noc to #8f9aab od E48 K2, a karta nie bierze juz godziny (746). 2947/2955: karte rzutu drukuje 'action-rolls.mjs' - od E41 action-report.mjs (2978 juz tak mowi). 3727: 'Bold takes the time of day's accent here' - 3744-3746 daje strong Bone. 1803: naglowek 'Foundry's own tiles under the pixel face' nad regula text-decoration niedostepnej nazwy kafla. 5062-5073: komentarz bez reguly (regula jest w 409-411), 'nothing gets smaller than a 15 px cap' - nazwa ma 17.85px, kapitalik VT323 ok. 10px. 2803: 'One rule for both' - pip szyny skaluje sie (2507 calc(18px*scale)), pip w oknie ma staly 18px.
- **Scenariusz:** -
- **Skutek:** Komentarze w tym repo sa zrodlem prawdy (CLAUDE.md).
- **Zalecenie:** Poprawic nazwy plikow i wartosci, przeniesc komentarz 5062-5073 nad 409.

### CD-329 [nit] Drobne nadmiarowe deklaracje

- **Gdzie:** `styles/stained-glass.css:4370+4375, 2567-2568, 2920, 1270 vs 1273` (obszar: CSS / duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-3-06)
- **Dowód:** 4370 background-color i 4375 background tym samym kolorem w jednej regule; 2567-2568 drugi selektor (.filled::before) zawiera sie w pierwszym; 2920 --stamp: var(--drpg-glass-accent) nadpisane dla wszystkich czterech typow (2922-2925), wiec domyslna nigdy nie gra; 1270 var(--drpg-edge, 16px), a 1273 i 1277 var(--drpg-edge) bez fallbacku.
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** Usunac nadmiar, ujednolicic fallback.

### CD-330 [nit] Nieaktualne odwolania do plikow i nazw po podzialach E41/E54 oraz zly breakpoint

- **Gdzie:** `styles/danganronpa.css:243, 849, 1114, 1131, 1334, 1604, 1664, 1817, 2611, 4214, 4224, 4611, 4862, 5635, 5907, 8568, 8952, 9068, 11222` (obszar: css/komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-09)
- **Dowód:** 'sheet.mjs' dla paintReserves (sheet-sidebar.mjs), fitTileText (sheet-fit.mjs), replaceEffectsTab/injectActionPanel (sheet-actions.mjs), ultimate/pendingStack (sheet-header.mjs), grup ekwipunku (sheet-inventory.mjs); 'briefingBlock() in action-rolls.mjs' (action-briefing.mjs); 4862 'action-rolls.mjs friskModes' (palm.mjs - 5304 mowi palm.mjs); 1131 '`buildRow` in despair.mjs' - nie istnieje (jest stepper, despair.mjs:1406); 1114 'the breakpoint is 1200 now' - settings.mjs:4600 BREAKPOINTS.narrow = 1224.
- **Scenariusz:** grep definicji kazdej nazwy (zrobione petla w tej sesji).
- **Skutek:** Czytelnik trafia do fasady albo do nieistniejacej funkcji; 1200 to czwarta (bledna) kopia breakpointu, ktorej code.md zabrania.
- **Zalecenie:** Jedna zbiorcza poprawka komentarzy.

### CD-331 [nit] Komentarze z kolorami i zachowaniami sprzed zmian palety i 1.2.79

- **Gdzie:** `styles/danganronpa.css:2424, 2795, 3078, 3641, 3652-3663, 4174, 5906, 5959, 6897, 7054, 7338-7344, 9712-9714, 10345-10347` (obszar: css/komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-10)
- **Dowód:** 'purple' dla Despair/akcentu (reguly uzywaja blood/bone): 2424 'Purple - the Despair die' nad border blood, 3078, 3641, 4174, 5906, 5959, 6897, 7054. 7338-7344 DEBATE/REBUTTAL 'Gold' - regula 7358 to attention (Bone od E48 K1). 2795 pauza 'in the module's gold' - 2829 Bone. 3652-3663 'ONE BUTTON, TWO ACTS' (Present/Objection na wierszu) - od 1.2.79 tylko Present (sheet-inventory.mjs:946-951; 3677 sam to mowi). 9712-9714 'Despair Calls (14) ... still have Font Awesome' - blok 9871 rysuje wszystkie. 10345-10347 'sprite is chosen in pixel-icons.css' - 10199-10245 wybiera go tutaj.
- **Scenariusz:** Czytanie.
- **Skutek:** Kosmetyka, ale w repo, gdzie komentarz jest zrodlem prawdy.
- **Zalecenie:** Zbiorcza poprawka.

### CD-332 [nit] Drobne redundancje i osierocony komentarz

- **Gdzie:** `styles/danganronpa.css:3017-3021, 9756-9780, 2191-2197` (obszar: css/duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-11)
- **Dowód:** 3021 powtarza `animation: none` z 3017 przy nizszej specyficznosci (pochlonieta). Maska `talent` ustawiana w grupie 9757-9762 i ponownie 9777-9780 ta sama wartoscia. Komentarz 2191-2193 o '--drpg-dim at full strength' stoi nad regula bez koloru (kolor jest w 7975).
- **Scenariusz:** Czytanie.
- **Skutek:** Szum.
- **Zalecenie:** Usunac duplikaty, przeniesc komentarz do 7975.

### CD-333 [nit] --drpg-kit-face-ink czytane w dwoch regulach, nigdy nie ustawiane

- **Gdzie:** `styles/danganronpa.css:14969, 17989` (obszar: css/undefined-var; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-02)
- **Dowód:** Proba vars.mjs: `--drpg-kit-face-ink` nie ma definicji w zadnym arkuszu ani skrypcie (grep -r). components.css ustawia dla rol tylko face-edge/bg/raster/raster-cell/hover-bg/hover-edge (407-428); slowa przycisku destrukcyjnego ma osobny token `--drpg-kit-role-destructive-ink` (components.css:122, 249), ktorego stopka dialogu nie czyta.
- **Scenariusz:** Dowolne okno modulu ze stopka z rola destructive: tekst zawsze Bone (fallback).
- **Skutek:** Martwy zaczep: kolor jest zawsze fallbackiem; czytelnik komentarza 14934-14937 moze sadzic, ze rola steruje tez atramentem.
- **Zalecenie:** Albo usunac zaczep (color: var(--drpg-bone)), albo ustawic `--drpg-kit-face-ink: var(--drpg-kit-role-destructive-ink)` w `.drpg-kit-footer .drpg-role-destructive`, jesli tak mialo byc (decyzja UI-11).

### CD-334 [nit] 'Na koncu pliku' i liczby budzetu w komentarzach juz nieprawdziwe

- **Gdzie:** `styles/danganronpa.css:12262, 14104, 14269, 18458-18462` (obszar: comments; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-04)
- **Dowód:** 12262 'Placed at the end of the file on purpose' - regula stoi w 12266 z 19256; 14104 'hidden outright now, at the end of this file' - ukrycie jest w 15128; 14269 'stated together at the end of this file' - THE PAUSE RASTER w 14991; 18458-18462 'One block, at the end of this file and nowhere else' (po nim stoja jeszcze token HUD i linie 2.0 od 19060) oraz 'tools/css-budget.json holds this sheet at 647 and 246' - budzet ma dzis important 612, colourLiterals 236. Argument kaskady w 12262 nadal trzyma (pozniejsze reguly na tych id maja wyzsza specyficznosc: 12459, 17388-17396).
- **Scenariusz:** Porownac numery linii i tools/css-budget.json.
- **Skutek:** Mylace przy szukaniu reguly; liczby budzetu stare.
- **Zalecenie:** Zastapic 'na koncu pliku' nazwa sekcji; liczby budzetu usunac albo odeslac do pliku.

### CD-335 [nit] #drpg-gm-panel w regule text-wrap nie trafia w nic

- **Gdzie:** `styles/danganronpa.css:17247` (obszar: css/dead-selector; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-06)
- **Dowód:** Proba ids2.mjs: id drpg-gm-panel nie jest nigdzie nadawane (gm-panel.mjs:618 `<div class="drpg-gm-panel">`, okno ma klasy drpg-panel drpg-gm-panel-window, 636). Naglowki panelu i tak lapie pierwszy selektor `.application.dialog[class*="drpg-"]`.
- **Scenariusz:** -
- **Skutek:** Brak skutku wizualnego; martwa czesc selektora.
- **Zalecenie:** Usunac albo zamienic na `.drpg-gm-panel`.

### CD-336 [nit] Polpauzy w komentarzach CSS i komentarz o '#interface' bez '#interface'

- **Gdzie:** `styles/danganronpa.css:11931, 15003, 14858-14859` (obszar: style/dashes; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-07)
- **Dowód:** 11931 '`h1`(U+2013)`h4`' i 15003 '(28.5(U+2013)31.5 of 60)' zawieraja U+2013; check dashes w kodzie szuka tylko U+2014, wiec jest zielony, ale CLAUDE.md i brief chca '-'. 14859: 'so `.application.dialog …` matches nothing at all' - z kontekstu chodzi o `#interface .application.dialog …`; zdanie w obecnym brzmieniu twierdzi, ze kazda regula dialogu nic nie trafia.
- **Scenariusz:** grep -nP '\x{2013}' styles/danganronpa.css
- **Skutek:** Kosmetyka; drugie zdanie moze wprowadzic w blad.
- **Zalecenie:** Zamienic na '-'; dopisac '#interface' w 14859.

### CD-337 [nit] Komentarze oderwane od swoich regul

- **Gdzie:** `styles/danganronpa.css:13458-13461, 14186-14188` (obszar: comments; pewność: high; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-08)
- **Dowód:** 13458-13461 'The Despair widget's heading...' stoi nad komentarzem o .drpg-overflow-caption, a regula .drpg-despair-title jest dopiero w 13522. 14186-14188 to doslowna kopia 14199-14201 ('Stays here (E44 C6)... E49 reads it at a table and homes it') i stoi przed naglowkiem sekcji launchera; E49 dawno wydany, obietnica 'homes it' nie wykonana.
- **Scenariusz:** -
- **Skutek:** Czytelnik przypisuje komentarz zlej regule.
- **Zalecenie:** Przeniesc 13458-13461 nad 13522; scalic duplikat 14186 z 14199 i zaktualizowac.

### CD-338 [nit] R3808: nazwa testu wymienia 'cztery funkcje sakiewki (cubHopeTotal, spendCubHope, refundCubHope, redeemHope)', a oczekiwana lista to szesc innych nazw

- **Gdzie:** `scripts/tests-tier0.mjs:8589, 8615` (obszar: testy tier 0 (opis); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-1-05)
- **Dowód:** Oczekiwane: answerBribeOnGm, cubHopeTotal, redeemHope, refundCubHopeNow, setMonocub, spendCubHopeNow - komentarze wewnatrz tlumacza zmiany (E72 fix round, 1.2.122 DESP-26), ale tytul (wpis rejestru R) zostal stary.
- **Scenariusz:** -
- **Skutek:** Rejestr R i raporty cytuja nieaktualna obietnice testu.
- **Zalecenie:** Zaktualizowac tytul (i wiersz w docs/dev/R-REGISTRY.md przez tools/registry.mjs --write).

### CD-339 [nit] R309: negatywny warunek 'count pushed to the far edge' przechodzi tez wtedy, gdy regula zniknie

- **Gdzie:** `scripts/tests-tier0.mjs:13874, 13883` (obszar: tests (negacja na pustym odczycie); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-2-04)
- **Dowód:** bodies(/^\.drpg-trace-filters \.notes$/).some(b => /margin-left\s*:\s*auto/.test(b)) z oczekiwanym false: brak reguly .drpg-trace-filters .notes daje [] i false, czyli przechodzi. Pozostale elementy tablicy sa pozytywne i padaja przy braku reguly, wiec to drobiazg.
- **Scenariusz:** Usun regule .drpg-trace-filters .notes z arkusza - R309 zielony.
- **Skutek:** Znikoma: asercja mowi 'licznik nie jest dopychany do prawej', a przechodzi takze, gdy arkusz w ogole o nim nie mowi.
- **Zalecenie:** Dodac bodies(...).length > 0 obok negacji, jesli regula ma istniec.

### CD-340 [nit] Skopiowane helpery geometrii w czterech testach planera

- **Gdzie:** `scripts/tests-tier0.mjs:25574 (R7829 segsOf), :25877 (R8014), :25944-25983 (R8180), :26012-26051 (R8181)` (obszar: tests / quality; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T0-4-04)
- **Dowód:** segsOf jest skopiowany cztery razy. Funkcja read() w R8180 i R8181 jest identyczna linia w linii (ok. 40 linii); różni się tylko fixture.
- **Scenariusz:** -
- **Skutek:** Poprawka parsera w jednym miejscu nie trafi do pozostałych.
- **Zalecenie:** Przenieść segsOf i read do tests-kit.mjs albo do helpera w pliku.

### CD-341 [nit] Komentarze pomocnikow stoja nad nie tym kodem

- **Gdzie:** `scripts/tests-tier1.mjs:74955-74976, 75472-75477` (obszar: testy / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-10-05)
- **Dowód:** Opis 'The voice tile's bench (R535, R536, R540 ...)' (74955-74966) stoi bezposrednio nad komentarzem i kodem turnRig (74967-74976), a voiceTileRig zaczyna sie dopiero w 75052. Opis 'R3719 (E61 C3 round 5): a GM's cut at 1920x1080' (75472-75474) stoi nad AT_1366_ROUND4, a nie nad E61_CUT_FHD (75477), ktore opisuje.
- **Scenariusz:** -
- **Skutek:** W tym repo komentarz jest zrodlem prawdy. Czytelnik szukajacy opisu stanowiska voiceTileRig trafia na turnRig.
- **Zalecenie:** Przeniesc blok 74955-74966 nad voiceTileRig, a komentarz R3719 nad E61_CUT_FHD.

### CD-342 [nit] Dwie podasercje spelnione z definicji obok prawdziwych (R298 'expected', R3911 pinned[0])

- **Gdzie:** `scripts/tests-tier1.mjs:15000-15001 (R298), 10807 (R3911)` (obszar: testy / tautologia; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-2-05)
- **Dowód:** R298: w oczekiwaniu stoi expected: loose.expected ?? [] i porownywane jest z loose.expected - klucz porownany sam ze soba (wlasciwy pomiar to cards vs expected obok, i on mierzy). R3911: inRegion('bar', '.drpg-trial-bar') || !root.querySelector('.drpg-trial-bar') - w widoku bez podlogi, gdzie konsola nie rysuje paska, element jest true z definicji; pozostale cztery elementy 'pinned' i odczyt 'busy' mierza.
- **Scenariusz:** Czytanie; brak proby.
- **Skutek:** Brak realnej utraty pokrycia (sasiednie asercje mierza), ale ten sam ksztalt w innym miejscu bylby testem bez pomiaru.
- **Zalecenie:** Usunac klucz expected z porownania R298; w R3911 dla open() oczekiwac jawnie 'brak paska' zamiast alternatywy.

### CD-343 [nit] R8281: komentarz mówi o trzech rozstrzygnięciach naciśniętych przez runCallAction, test naciska dwa - gałąź askNotHeld przycisku setDifficulty niemierzona tutaj

- **Gdzie:** `scripts/tests-tier1.mjs:18318-18345` (obszar: testy / komentarz; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-3-02)
- **Dowód:** Komentarz 18320-18322: 'Approve on a Call and both Dynamic buttons answered false ... the three rulings pressed through `runCallAction`'. Kod 18339: `for (const action of ["approveCall", "refuseDynamic"])`, oczekiwane [true,true,2]. Drugi przycisk Dynamic to setDifficulty (messenger-app.mjs:1727-1731 CARD_ACTIONS), którego ruleSetDifficulty (1140-1155) otwiera okno askDynamicDifficulty przed answerDynamic/askNotHeld, więc w tier 1 nie da się go nacisnąć bez okna. R9036 czyta klucze askNotHeld, ale też nie przez setDifficulty.
- **Scenariusz:** Porównać komentarz R8281 z listą akcji w pętli.
- **Skutek:** Komentarz przecenia pokrycie: setDifficulty na asku, którego primary już nie trzyma, nie ma pomiaru w tej porcji (tier 2 44995 naciska setDifficulty, ale na asku trzymanym).
- **Zalecenie:** Poprawić komentarz na 'dwa' i nazwać setDifficulty jako niemierzony tutaj (okno), albo dodać przypadek z D.wait/askDynamicDifficulty podstawionym, jak robi R8266.

### CD-344 [nit] Zduplikowane zaplecza testowe: atrapa PIXI/tickera i silnik GM store skopiowane miedzy testami

- **Gdzie:** `scripts/tests-tier1.mjs:34399-34444 (R1003), 34770-34813 (R8032), 34864-34906 (R8030); 34954-34965 (R8031), 38467-38473 (R3813); 32720-32736 (R1071) vs 32668-32684 (R1069)` (obszar: testy / jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-5-03)
- **Dowód:** Klasy Node/Graphics, texture(), animate/watchdog i run() sa przepisane trzy razy z drobnymi roznicami; konfiguracja createGmStoreEngine(...) dwa razy (komentarz R3813 odsyla do R561 - trzecia kopia); podmiana settings.get/set dla glosnosci dwa razy. Z czytania.
- **Scenariusz:** -
- **Skutek:** Zmiana kontraktu io (np. nowe pole DISSOLVE_IO) wymaga trzech poprawek; latwo naprawic jedna kopie, a dwie pozostale beda mierzyly juz inny swiat.
- **Zalecenie:** Wyniesc fogDissolveRig() i gmStoreTestEngine() do tests-kit.mjs, tak jak voiceTileRig i e20Fixture.

### CD-345 [nit] R6900: wiersz handover.mjs quotedList zalicza 'calls listOf' na samej deklaracji funkcji

- **Gdzie:** `scripts/tests-tier1.mjs:41566, 41572-41573` (obszar: testy - regex trafia trywialnie; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-6-03)
- **Dowód:** Kolumna 'calls listOf' to /\b(?:listOf|quotedList)\(/.test(body), a dla wiersza ['handover.mjs', 'quotedList', ...] body = fnSource(..., 'quotedList') zaczyna sie od 'function quotedList(names) {' (tests-kit.mjs:1302-1310 tnie od deklaracji) - regex trafia w nazwe funkcji, nie w wywolanie. Dzis kod jest poprawny (handover.mjs:732-734 wola listOf), ale ta kolumna dla tego wiersza nie mierzy nic.
- **Scenariusz:** Mutacja: quotedList zwraca names.map(...).join(', ') -> kolumna nadal true; spadlby tylko licznik joinow (0 -> 1), ktory regex /\.join\(\s*["'][,;] ["']\s*\)/ by zlapal - wiec test jako calosc by czerwienial.
- **Skutek:** Brak realnej dziury (licznik recznych joinow lapie regresje), tylko jedna kolumna jest pusta.
- **Zalecenie:** Dla wiersza quotedList czytac /\blistOf\(/ zamiast alternatywy z quotedList, albo odciac naglowek funkcji przed testem.

### CD-346 [nit] Drobne tautologie i niezgodne komunikaty asercji

- **Gdzie:** `scripts/tests-tier1.mjs:54598/54615-54616 (R3487), 53348-53357 (R1492), 48641 (R7401), 54886 (R3520)` (obszar: testy / jakosc asercji; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-7-04)
- **Dowód:** R3487: pole `free` arkusza po obu stronach liczone tym samym E.movesLeft(who, ...) z tym samym wejsciem (54598 vs 54615), a dla Eclipse oczekiwanie bierze sheetIn = got.sheet[1].free - to pole nic nie mierzy (stopy obok tak). R1492: komunikat wymienia flex-direction, align-items i max-width, a test czyta labelled, flex-wrap, width, flex i order. R7401: ostatnia linia E.fitEvents(build(), ...) nie ma asercji ani efektu. R3520: straz sprawdza typeof E.incidentTurnText, a wola E.incidentLines i E.actingActor.
- **Scenariusz:** Przeczytac wskazane linie.
- **Skutek:** Brak realnej dziury (sasiednie asercje mierza), ale mylace przy czerwieni.
- **Zalecenie:** Usunac `free` z porownania R3487 albo porownac z liczba z reki; poprawic komunikat R1492; usunac martwa linie R7401; strazowac te funkcje, ktore sa wolane.

### CD-347 [nit] R3713 i R3700: 'nastepny Escape nie jest przejety' mierzony tylko licznikiem skip, defaultPrevented drugiego zdarzenia nie jest czytane

- **Gdzie:** `scripts/tests-tier1.mjs:61983-61984, 61994 (R3713); 59683-59684 (R3700)` (obszar: testy / opis obiecuje wiecej; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-8-02)
- **Dowód:** R3713: drugi KeyboardEvent jest wysylany bez zachowania referencji, a `notHeld: !hadOwn` przy `hadOwn = skipped !== 1` to drugi zapis `skipped === 1`, juz sprawdzonego w `skipped: 1`. R3700 czyta tylko, ze licznik `sequence.skipped` nie wzrosl. sequence.mjs `onEscape` (1212-1222) dzis jest poprawny (held = null przed skip), ale gdyby nadal wywolywal preventDefault na drugim Escape bez skip, oba testy przeszlyby, a Escape nie dotarlby do okien Foundry.
- **Scenariusz:** -
- **Skutek:** Nazwa testu obiecuje 'the next Escape is not taken', a pomiar dotyczy tylko tego, czy skip uruchomil sie raz.
- **Zalecenie:** Zachowac drugie zdarzenie i dodac `secondTaken: e2.defaultPrevented` z oczekiwanym false; usunac zdublowane `notHeld`.

### CD-348 [nit] Drobne martwe czesci i zdublowane pomiary w testach

- **Gdzie:** `scripts/tests-tier1.mjs:55501, 55535 (R2018); 57126 (R2087); 58783-58788 wobec 59047-59053 (R3142 / R3401)` (obszar: testy / jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-8-03)
- **Dowód:** R2018: `afterHall: true` to literal po obu stronach equal (nic nie mierzy; 'trzeci w liscie' i tak sprawdza `inRows`). R2087 pobiera key-remnants.mjs, ale ani `edits`, ani `options` go nie czytaja. R3142 i R3401 sprawdzaja to samo `isBodyDeath` na niemal tej samej liscie rekordow (komentarz R3142 mowi, ze 'R3401 holds the rule whole').
- **Scenariusz:** -
- **Skutek:** Kosmetyka: falszywe wrazenie pokrycia (afterHall), zbedne pobranie, podwojny pomiar pod dwoma R.
- **Zalecenie:** Usunac `afterHall` albo naprawde zmierzyc pozycje wierszy; usunac key-remnants.mjs z listy R2087 albo dopisac jego opcje; w R3142 zostawic odwolanie do R3401 zamiast powtarzac asercje.

### CD-349 [nit] Drobiazgi: R7701 dubluje R7700 na predykacie napisanym w tescie; galezie 'gracz' podstawiaja stala; nazwy probek R7540

- **Gdzie:** `scripts/tests-tier1.mjs:63446-63456, 66581, 65525, 66824-66831` (obszar: tests / duplicates, cosmetics; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T1-9-04)
- **Dowód:** (a) R7701 liczy visionSource = sight && !(hidden && !isGM) - funkcje testu, nie Foundry (komentarz to uczciwie mowi) - wiec mierzy jedynie, ze veilPatch nie ustawia hidden, co R7700 juz mierzy (`kept`). Tytul 'stays a vision source' obiecuje wiecej. (b) R7125 i R5200 na przegladarce gracza podstawiaja po stronie wyniku stala rowna oczekiwanej (game.user.isGM ? played : ["off","off",null]; ... ? stableJson(traps) : "player") - bez znaczenia, bo suite biegnie jako GM, ale to porownanie stalej ze stala. (c) R7540 nazywa probki "r7405.probe/five/junk" (numer innego testu) - kosmetyka.
- **Scenariusz:** -
- **Skutek:** Niski: licznik passed liczy R7701 jako osobny pomiar tego samego.
- **Zalecenie:** R7701 polaczyc z R7700 albo przemianowac na to, co mierzy; w (b) przy graczu needs(env...) zamiast stalej; (c) poprawic prefiks.

### CD-350 [nit] Nazwa testu obiecuje wiecej niz mierzy (przyznane w komentarzu): REFR-41 CTRL-79 (polowa GM-a niebedacego glownym) i r122-D-R1 (ptaszek Key limit z oczekiwaniem wyliczonym z odczytu)

- **Gdzie:** `scripts/tests-tier2.mjs:8548 (+komentarz 8553-8555); 10045, 10090` (obszar: testy tier 2 / opis vs pomiar; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-1-05)
- **Dowód:** REFR-41: nazwa 'its primary button is the body's only on the GM who announces it', komentarz: 'the other GM's side is not driven here (this suite has one GM ...), not measured'. r122-D-R1: `keyOverride: read.keyOverride === "not drawn" ? "not drawn" : true` - w harnessie zawsze 'not drawn', wiec polowa ptaszka jest rowna sama sobie; komentarz to mowi ('the tick's half is the fix's by name only').
- **Scenariusz:** -
- **Skutek:** Czytelnik nazwy (raport, rejestr) uzna polowe dwoch GM-ow i ptaszek za zmierzone; uczciwosc jest tylko w komentarzu.
- **Zalecenie:** Skrocic nazwy do tego, co mierza, albo dopisac w nazwie '(the other GM: not measured)'; dla ptaszka swiat harnessu z Key limit (fixture caseKeyCount) albo skip przez needs z probe.

### CD-351 [nit] Trzy komentarze dokumentujace oderwane od swoich funkcji

- **Gdzie:** `scripts/tests-tier2.mjs:704 (doc sheetAsFound nad LEVEL_UP_POINTS i inOwnStageSix; funkcja na 737); 3274-3283 (doc cleanupFixture nad dropNewCopies; funkcja na 3297); 3330-3340 (doc reshapeCopiesFixture nad doc heldAttempt; funkcja na 3371)` (obszar: jakosc / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-1-07)
- **Dowód:** Wstawki E64/E70/E09 C10 weszly miedzy komentarz a funkcje.
- **Scenariusz:** -
- **Skutek:** Czytelnik bierze opis jednej funkcji za opis innej.
- **Zalecenie:** Przesunac kazdy komentarz bezposrednio nad jego funkcje.

### CD-352 [nit] r121-K-1 jest w calosci zawarty w przypadku 'trap' testu r122-C-R1 (ten sam pomiar dwa razy)

- **Gdzie:** `scripts/tests-tier2.mjs:9361-9396 i 9397-9458` (obszar: testy tier 2 / duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-1-08)
- **Dowód:** Oba: pulapka, otwarcie chybione, third wchodzi, sharedEscape na 1, wordsSent do gracza thirda; r121-K-1 czyta {sent, threshold}, r122-C-R1.trap czyta {sent, threshold, hidden} z tym samym oczekiwaniem.
- **Scenariusz:** -
- **Skutek:** Koszt przebiegu i dwie czerwienie na jeden blad; nieszkodliwe.
- **Zalecenie:** Zostawic jeden (r122-C-R1) albo oznaczyc r121-K-1 jako zastapiony w rejestrze.

### CD-353 [nit] Kilka testow sprzata tylko dzieki siatce runnera: incydent bez endMurder, karta kasowana poza finally, przywracanie pomija ustawienia, ktore byly null

- **Gdzie:** `scripts/tests-tier2.mjs:96510-96527 (E66-T1), 94856-94860 (E51-T6), 96838, 97032, 97265, 97401 (E37-T2/T3/T9/T4)` (obszar: testy / sprzatanie tier 2; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-11-03)
- **Dowód:** E66-T1 otwiera incydent (openMurder) poza try, nie konczy go i nie przywraca Health/Sanity ofiary, ktore calm() zeruje; finally oddaje tylko tlumaczenia. E51-T6 kasuje swoja karte po try/finally, wiec wyjatek w report() ja zostawia. Petle przywracajace w E37-T2/T3/T4/T9 'if (value !== null) game.settings.set(...)' pomijaja ustawienie, ktore przed testem bylo null, a test je zapisal. Wszystko to lapie runner: endMurder + restore(snap) + worldDump po kazdym tescie (scripts/tests.mjs:584-606), wiec przecieku nie ma.
- **Scenariusz:** Czytanie kodu; brak proby.
- **Skutek:** Brak wplywu na swiat dzis; test uruchomiony poza runnerem (recznie z konsoli) zostawilby otwarty incydent i zmienione zasoby. Niespojne z zasada 'tier 2 puts everything back' i z komentarzami innych testow.
- **Zalecenie:** W E66-T1 przeniesc openMurder do try i dodac w finally endMurder oraz przywrocenie zasobow ofiary; w E51-T6 kasowanie kart do finally; w petlach E37 przywracac takze null (lub zapisywac wartosc domyslna).

### CD-354 [nit] Komentarze/komunikaty niezgodne z kodem: 'Red on purpose until E131 builds it' przy tescie bez expectedRed (E131 wydany, awaitOpening istnieje); must w MOTIVES-M12 sprawdza oldMotiveFate, a mowi 'no oldMotiveGone'

- **Gdzie:** `scripts/tests-tier2.mjs:120348, 123632` (obszar: testy / komentarze; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-13-03)
- **Dowód:** Test 'T1 D2-28 - the lights wait for the opening's result' (120340) konczy sie '}],' bez expectedRed, tools/stages.json:117 ma E131 shipped 2026-11-28, eclipse.mjs:1154/1196 wywoluje awaitOpening - test jest zwyklym zielonym testem, a komentarz mowi, ze jest czerwony celowo. W 123632: `must(typeof G.oldMotiveFate === "function", "migrate.mjs has no oldMotiveGone - M12 is not there")`.
- **Scenariusz:** Czytanie: grep 'Red on purpose until E131' -> jedno trafienie, brak expectedRed w krotce.
- **Skutek:** W tym repo komentarz jest zrodlem prawdy o pomiarze; czytelnik uzna test za expectedRed i zignoruje jego wynik.
- **Zalecenie:** Zastapic zdanie 'Red on purpose until E131 builds it' informacja, ze E131 to zbudowal (green od 18aa599c); w M12 ujednolicic nazwe w komunikacie.

### CD-355 [nit] Galezie zapasowe wpisujace wartosc oczekiwana (wzorzec reguly 4), martwe w harnessie, ale prawdziwe z konstrukcji gdzie indziej

- **Gdzie:** `scripts/tests-tier2.mjs:116733, 123913, 123924` (obszar: testy / kontrakt; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-13-05)
- **Dowód:** 116733: `} else seen.moved = true;` gdy na scenie nie ma tokenu bez Remnantu (czesc 'a token that is no Remnant moved redraws nothing' z nazwy nic nie mierzy). 123913/123924 (EXP-GM-14): `monokuma ? ... : true`, `poolBack: read.poolBack ?? true, pressed: read.pressed ?? true` - bez puli Monokumy czesc 'five presses on a pool make one card' przechodzi bez pomiaru. W harnessie oba fixture'y istnieja, ale przy stole (tier 2 na Foundry) mogloby ich zabraknac. R157 tego nie lapie (nie jest to literalne `|| true`).
- **Scenariusz:** Czytanie kodu.
- **Skutek:** Na swiecie bez takich fixture'ow test raportuje zielone za pomiar, ktorego nie bylo.
- **Zalecenie:** Zamiast wartosci oczekiwanej: must(other, ...) / needs(world.atLeast(...)) przed zapisami, albo wyrzucic polowe z oczekiwanego wyniku jawnie.

### CD-356 [nit] Pomiary powtorzone: trzy testy uruchamiaja ten sam pelny przebieg lightsOnOne(killer, victim, {answer:'no'}) dla roznych pol; dwa testy Sound window mierza to samo (UI-17 i wariant z pointerdown)

- **Gdzie:** `scripts/tests-tier2.mjs:121017-121075, 115391-115437 vs 116505-116554` (obszar: testy / koszt; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-13-06)
- **Dowód:** EXP-PL-02 (x2) i DAY-04 wywoluja identyczne lightsOnOne(...{answer:'no'}) i czytaja kolejno veiled/flagged/told, atWindow.eclipse, row/verdict - trzy pelne Eclipse'y na jeden przebieg. UI-17 i 'the Sound window's Music row picked with the pointer' oba: wybor wiersza, zapis klucza, mapowanie innego GM-a, fokus; drugi rozni sie tylko pointerdown (jest nadzbiorem).
- **Scenariusz:** Czytanie kodu.
- **Skutek:** Dluzszy tier 2 (kazdy Eclipse to sekundy) bez dodatkowej informacji; przy zmianie zachowania trzy testy pekaja razem.
- **Zalecenie:** Jeden test lightsOnOne z jedna asercja na caly odczyt (lub wspolny wynik w pamieci); UI-17 i wariant z pointerdown scalic albo opisac, czym roznia sie ich obietnice.

### CD-357 [nit] Drobne: martwe `if (...) return;` po ok(), ktore juz rzucilo; ok() jako warunek wstepny zamiast must(); dwie asercje bez wciecia; komentarz 'in the cast's order' przy posortowanej liscie

- **Gdzie:** `scripts/tests-tier2.mjs:22418, 22484, 23091, 23352, 23421, 23473, 23524; 21999; 23321-23322; 22213/22252` (obszar: jakosc testow; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-3-03)
- **Dowód:** W siedmiu testach E72 po `ok(typeof X === 'function' ..., '...not built')` stoi `if (typeof X !== 'function') return;` - ok() rzuca Failure przy false, wiec return nigdy sie nie wykona. W 'Ask for Hope posts one card...' warunek srodowiska 'this GM holds no Despair pool to give from - this would measure nothing' jest ok() (21999), czyli liczy sie jako pomiar, a w siostrzanych testach ten sam warunek to must() (22610, 22703). Linie 23321-23322 (`ok(read.both...`, `equal(read.added, 3, ...)`) zaczynaja sie w kolumnie 0. Komentarz testu E72 C7 mowi 'Read: who was told, in the cast's order', a asercja sortuje `[...(told ?? [])].sort()` (22252).
- **Scenariusz:** Czytanie.
- **Skutek:** Kosmetyka i lekko zawyzony licznik asercji; zadna z tych rzeczy nie sprawia, ze test nic nie mierzy (kazdy ma pozniej rzeczywiste equal).
- **Zalecenie:** Usunac martwe return; 21999 zamienic na must(); poprawic wciecie; w komentarzu C7 napisac 'sorted'.

### CD-358 [nit] Czesc testow nie odklada sama tego, co zapisala (flaga Monocuba, zasoby, otwarte morderstwo, ustawienia), polegajac na restore() runnera

- **Gdzie:** `scripts/tests-tier2.mjs:21426 (Meddle), 21528-21529 (Confusion through the table), 23954 (Eclipse picker), 24469-24471 (crime witness Confusion), 20037 (opening roll: murder zostaje otwarte), 28311 (after a crisis action: murder), 28362/28374 (DSN: forcePrivateRolls), 28072-28073 (Fear: despairFromRolls i pula 0), 23911 (fog section: mastermindStore.patch(RECORD, {actorId:null}) zamiast drop)` (obszar: testy tier 2 / sprzatanie; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-3-04)
- **Dowód:** Np. 'a Meddle is thrown on the GM': `await cub.setFlag(MODULE_ID, FLAGS.monocub, true)` w try, a finally nie zdejmuje flagi; sasiednie testy (21495, 21737) zdejmuja ja same. Nie jest to wyciek do swiata: runner po kazdym tescie zamyka morderstwo, robi restore(snap) (flagi i zasoby obsady, wszystkie ustawienia modulu) i porownuje worldDump z poczatkowym, zglaszajac roznice jako porazke (tests.mjs:577-600; tests-tier2.mjs:117-123 flagi aktorow).
- **Scenariusz:** Czytanie; brak proby.
- **Skutek:** Brak skutku przy obecnym runnerze. Niespojnosc z sasiednimi testami; przy uruchamianiu pojedynczej funkcji testu poza runnerem (konsola) zostaje Monocub / otwarte zdarzenie / ustawienie.
- **Zalecenie:** Dopisac w finally zdjecie flagi monocub i przywrocenie zasobow/ustawien tam, gdzie test je zmienia; w 23911 dropowac rekord, jesli go nie bylo.

### CD-359 [nit] Asercje prawdziwe z konstrukcji w czesci stanow, poza zasiegiem R157

- **Gdzie:** `scripts/tests-tier2.mjs:42113, 47190` (obszar: tests / tautologia; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-5-06)
- **Dowód:** 42113 `ok(item.isOwner ? actor.items.get(item.id) : true, ...)` - galaz `: true`; na GM-ie isOwner zawsze true, wiec dzis szkody brak, ale R157 lapie `|| true`, a nie `? x : true`. 47190 `ok(!events.safewordCard(...) || game.paused, ...)` - gdy swiat jest wstrzymany przy starcie (Foundry startuje z pauza, komentarz 47781), asercja jest pusta.
- **Scenariusz:** Uruchomic 47156 na wstrzymanym swiecie: pierwsza asercja przechodzi bez pomiaru.
- **Skutek:** Maly - kolejne asercje testu mierza.
- **Zalecenie:** 42113: `ok(actor.items.get(item.id))`; 47190: odpauzowac przed pierwszym odczytem albo przeniesc odczyt po togglePause(false). Rozwazyc dodanie `: true` do detektora R157.

### CD-360 [nit] Wczesny `return` zamiast probe'a: w Zacmieniu test pada jako 'measured nothing'

- **Gdzie:** `scripts/tests-tier2.mjs:48406` (obszar: tests / kontrakt (regula 2); pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-5-07)
- **Dowód:** 'a darkening running now outlasts the counter filling again': `if (clock.eclipse) return;` przed jakakolwiek asercja. Runner liczy test bez ok()/equal() jako FAIL 'measured nothing' - w swiecie w Zacmieniu wyjdzie mylaca czerwien zamiast skipu albo pomiaru.
- **Scenariusz:** Uruchomic tier 2 ze swiatem w Zacmieniu.
- **Skutek:** Mylacy powod porazki.
- **Zalecenie:** Ustawic eclipse: false na czas testu (jak 47950-47975) albo world.* probe w kicie.

### CD-361 [nit] Naglowek testu opisuje krok, ktorego juz nie ma

- **Gdzie:** `scripts/tests-tier2.mjs:44934-44936 wobec 45000-45002` (obszar: tests / komentarz niezgodny; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-5-08)
- **Dowód:** Naglowek: 'a difficulty and a refusal pressed on the first card - the ruling kept on the second card'. Kod od 1.2.122 (CTRL-23) naciska tylko setDifficulty i czyta, ze karta sie zamknela; komentarz w ciele to mowi, naglowek nie. Podobnie duplikacja: 38216-38248 powtarza krok po kroku helper accompliceAtStageSix (865-882).
- **Scenariusz:** -
- **Skutek:** Czytelnik naglowka oczekuje pomiaru odmowy.
- **Zalecenie:** Zaktualizowac naglowek; 38216 przepisac na accompliceAtStageSix.

### CD-362 [nit] 'the trial shuts everything but Analyze, the Objection and Palm' nie mierzy, ze Objection (ani Hope Calls, przedmioty z naglowka) zostaje otwarte

- **Gdzie:** `scripts/tests-tier2.mjs:49084-49165` (obszar: testy / nazwa obiecuje wiecej; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-6-04)
- **Dowód:** Test mierzy: dziewiec kafelkow zamknietych zdaniem, brak oplaty, Palm otwarte, Despair Call i Meddle zamkniete. Analyze odeslane do R42 komentarzem; Objection, Hope Calls i przedmioty (naglowek 49086: 'One tile, the Objection, the Hope Calls and the items') nie maja tu asercji.
- **Scenariusz:** Przeczytac cialo testu.
- **Skutek:** Drobne: Objection w trialu jest mierzone w innych testach (np. 49397, 49947), ale nazwa sugeruje pokrycie tutaj.
- **Zalecenie:** Skrocic nazwe do tego, co mierzy, albo dopisac odeslanie do testow Objection.

### CD-363 [nit] Ta sama zamknieta para 'polknij zapis / oddaj settings.set' skopiowana 16 razy w tier 2 (8 w tej porcji)

- **Gdzie:** `scripts/tests-tier2.mjs:56884-56891, 57501-57513, 57629-57635, 57709-57715, 57787-57793, 57875-57881, 57969-57975, 58052-58058 (i 58750, 58825, 58909, 59004, 59155, 59216, 59368, 59448 poza porcja)` (obszar: jakosc testow / duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-6-06)
- **Dowód:** grep 'if (settings.set === realSet && Object.hasOwn(settings, "set") === ownSet) return;' daje 16 trafien; tests-kit.mjs nie ma helpera swallowSave.
- **Scenariusz:** grep jak wyzej.
- **Skutek:** Poprawka w sposobie podmiany settings.set (np. sygnatura z options) wymaga 16 edycji; latwo o rozjazd.
- **Zalecenie:** Helper w tests-kit.mjs, np. withSwallowedSave(key, run), oddajacy settings.set w finally.

### CD-364 [nit] S0-HIDEMUTE pilnuje isGM z komunikatem o primary GM

- **Gdzie:** `scripts/tests-tier2.mjs:58322` (obszar: testy / straz warunku; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-6-07)
- **Dowód:** must(game.user.isGM, "the settle is the primary GM's"), a voice.mjs settleTrialVoices zwraca null, gdy !isPrimaryGm() (voice.mjs:1843). Na drugim GM test padnie z mylacym odczytem zamiast byc pominiety jak sasiednie testy glosow (needs(env.primaryGm(), ...) w 53321, 53391).
- **Scenariusz:** Uruchomic tier 2 na GM nie-primary (scenariusz z gm2): test czerwony z ["none", false] zamiast skip/jasnego must.
- **Skutek:** Mylacy wynik poza harnessem; brak fałszywej zieleni.
- **Zalecenie:** needs(env.primaryGm(), ...) jak w testach glosow obok.

### CD-365 [nit] 'tieChapterTraces over 20 traces is one write' przyjmuje dwa zapisy

- **Gdzie:** `scripts/tests-tier2.mjs:59758-59796 (asercja 59789)` (obszar: tests / nazwa vs pomiar; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-7-03)
- **Dowód:** Nazwa i komentarz obiecują jeden zapis ('It is one batched write now'), asercja to writes >= 1 && writes <= 2, bez wyjaśnienia, skąd drugi dozwolony zapis. Klucz liczonego ustawienia jest żywy (SETTINGS.remnantSecrets = 'gmRemnants' = remnantStore.spec.key, settings.mjs:380, gm-stores.mjs:111), więc test coś mierzy.
- **Scenariusz:** -
- **Skutek:** Regresja do dwóch zapisów (np. flush po patchMany i drugi z hooka) przejdzie niezauważona; nazwa mówi więcej niż mierzy.
- **Zalecenie:** Albo equal(writes, 1), albo komentarz z pomiarem, skąd bywa drugi zapis.

### CD-366 [nit] Drobne slabosci pomiaru: asercja na wlasnym sprzataniu, ok() jako warunek wstepny, prog > 2

- **Gdzie:** `scripts/tests-tier2.mjs:78883-78884, 81146, 81690, 81867, 80787` (obszar: testy; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-9-07)
- **Dowód:** A10-15: ostatnie equal porownuje core.permissions z 'before' tuz po tym, jak finally samo zapisalo 'before' - mierzy wlasne przywrocenie testu. W 81146/81690/81867 ok() pelni role warunku wstepnego (powinno byc must, zeby licznik nie liczyl faktu srodowiska jako pomiaru); 81867 po nieudanym ok dereferuje null. E60-T15: 'locked: querySelectorAll(.drpg-locked).length > 2' - prog zamiast listy kontrolek.
- **Scenariusz:** -
- **Skutek:** Niewielki; kazdy z tych testow ma tez wlasciwe equal.
- **Zalecenie:** Zamienic ok() na must() tam, gdzie to warunek; ostatnie equal A10-15 usunac albo przeniesc przed finally (rulers juz to mierza).

### CD-367 [nit] Czesciowa duplikacja: S08-55 i E14-T3 mierza to samo 'opublikowana smierc otwiera sypialnie w Investigation'

- **Gdzie:** `scripts/tests-tier2.mjs:82404-82459 i 84357-84491` (obszar: testy / duplikacja; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-9-08)
- **Dowód:** Oba buduja scene z obiektow prostych (Hall + Bedroom wlasciciela) i czytaja crossingVerdict === shut oraz mayEnterBedroom dla zmarlego opublikowanego w Investigation i dla Daily Life po nim. E14-T3 dodaje przypadek nieopublikowany i reszte reguly kluczy.
- **Scenariusz:** -
- **Skutek:** Dwa miejsca do utrzymania przy zmianie reguly.
- **Zalecenie:** S08-55 mozna zostawic jako skeleton E35 albo wchlonac w E14-T3 (jego przypadek 'zywy w Investigation').

### CD-368 [nit] Sprzatanie oparte na restore() runnera: A10-18 i testy H81 nie przywracaja chargeMovement ani budzetu ucznia

- **Gdzie:** `scripts/tests-tier2.mjs:78306, 78310-78311, 78684, 78749` (obszar: testy tier 2 / sprzatanie; pewność: high; stół potrzebny: nie; odczyt: read; źródło: T2-9-09)
- **Dowód:** A10-18 ustawia chargeMovement=true poza try i nigdzie nie przywraca; budget() pisze akcje i trzy flagi ucznia z cast() (freeMoveUsed, freeActionGrants, freeMoveGrants) bez przywrocenia; H81-01 i H81 C3 pisza akcje i freeMoveUsed. Pokrywa to restore(snap) po kazdym tescie tier 2 (scripts/tests.mjs:580-591; snapshot przywraca ustawienia modulu, zasoby i flagi uczniow, tests-tier2.mjs:227 nn.), wiec swiat wraca, ale test nie jest samowystarczalny przy uruchomieniu poza runnerem. Takze wciecie 16 spacji w 83551.
- **Scenariusz:** -
- **Skutek:** Brak przy biegu przez runner; przy recznym wywolaniu funkcji testu swiat zostaje zmieniony.
- **Zalecenie:** Dopisac przywrocenie chargeMovement i budzetu w finally, jak robia to sasiednie testy (78636, 78699).

### CD-369 [nit] Czytniki rodzin to 14 skopiowanych blokow (~550 linii), niespojnych: rodziny E41 nie maja strazy pustego tekstu, ktora maja rodziny E54

- **Gdzie:** `scripts/tests-kit.mjs:1621-2147` (obszar: tests-kit / jakosc; pewność: high; stół potrzebny: nie; odczyt: read; źródło: TX-1-05)
- **Dowód:** actionText/vaultText/panelText/hudText/tablesText/musicText/sfxText/voteText odrzucaja tylko `typeof !== string`; glassText...sheetText dodatkowo `|| !map.get(file).length`; trojki Text/Fetch/By E54 sa identyczne poza nazwa. Z czytania.
- **Scenariusz:** -
- **Skutek:** Koszt utrzymania; rozjazd strazy miedzy rodzinami.
- **Zalecenie:** Jedna fabryka familyReader(label, files) zwracajaca { text, fetch, by } z jedna straza (string niepusty, res.ok).

### CD-370 [nit] Drobiazgi kitu: martwe ctx.probes, ok() przyjmuje Promise jako prawde, selfCheck lintu tekstu odrzuca trzycyfrowe etapy w BASELINES

- **Gdzie:** `scripts/tests-kit.mjs:110-116, 159, 440; scripts/tests-text.mjs:4230` (obszar: tests-kit, tests-text; pewność: high; stół potrzebny: nie; odczyt: read; źródło: TX-1-06)
- **Dowód:** (a) current.probes jest zapisywane i nieczytane nigdzie (grep '.probes' w scripts/ i audit/harness). (b) ok(cond) liczy kazda truthy wartosc, w tym nieawaitowany Promise; heurystyczna proba (docs/dev/v2/audit-130/probes/TX-1/unawaited.mjs: ok/equal na 1359 eksportowanych funkcjach async bez await) - 0 trafien dzis. (c) selfCheck: `/^E\d\d$/` dla row.empties, gdy reszta pliku i stages.json uzywaja E\d{2,3} (E109...); BASELINES dzis puste.
- **Scenariusz:** -
- **Skutek:** Brak dzisiejszego bledu; (b) to brakujaca siatka na 'brak await przy asercji'.
- **Zalecenie:** (a) usunac lub raportowac; (b) w ok()/equal() fail, gdy wartosc jest thenable; (c) /^E\d{2,3}$/.

### CD-371 [nit] Kontrakt null z forcedDeletion() nie jest dotrzymany przez czesc wolajacych

- **Gdzie:** `scripts/utils.mjs:1106-1125; wolajacy: scripts/dice-sync.mjs:1083, scripts/hide.mjs:293, scripts/mask-gm.mjs:373, 595, scripts/sheet-audit.mjs:598, 681` (obszar: forcedDeletion / utils; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: A-bridge-1-05)
- **Dowód:** forcedDeletion samo w sobie jest poprawne (operator v14, potem _del, potem null). Komentarz: 'Null means the caller unsets one flag at a time instead - or writes the null where every reader ... reads null as the key gone'. Wymienione miejsca wkladaja wynik wprost do update bez '?? null' ani unsetFlag, wiec w Foundry bez operatora zapisalyby null w pole. Minimum modulu to 14.364 (module.json), gdzie wg komentarza operator jest ('read, not measured'), wiec galaz null jest dzis nieosiagalna.
- **Scenariusz:** brak scenariusza na wspieranym Foundry
- **Skutek:** Brak dzis; komentarz opisuje kontrakt, ktorego czesc kodu nie przestrzega.
- **Zalecenie:** Albo usunac galaz null (minimum 14.364 ma operator) i uproscic komentarz, albo dopisac w tych miejscach jawna obsluge null.

### CD-372 [nit] game.drpg.motives.* nie przyjmuje nazwy aktora, wbrew obietnicy API 'aktor albo id'

- **Gdzie:** `scripts/api.mjs:1646-1676, 1777-1785 (idOf), 1680-1700 (opis normalise)` (obszar: API / spojnosc; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: A-bridge-2-05)
- **Dowód:** normalise() owija tylko funkcje najwyzszego poziomu (api.mjs:1756-1762), wiec obiekt motives nie przechodzi przez asActor; idOf traktuje kazdy string jako id. game.drpg.motives.of('Aoi') pyta motivesOf('Aoi') bez ostrzezenia, choc E52 C6 (asActor) obiecuje ostrzezenie przy nazwie, ktora nikogo nie znajduje. To samo dotyczy pre-istniejacego passages (ale tam parametry to id). Z czytania; brak proby.
- **Scenariusz:** W konsoli GM: game.drpg.motives.of('Imie ucznia') -> wynik dla nieistniejacego id, bez komunikatu.
- **Skutek:** Makro z nazwa dostaje pusta odpowiedz po cichu.
- **Zalecenie:** W idOf uzyc asActor(actor, 'motives.of')?.id albo opisac w komentarzu, ze motives przyjmuje tylko Actor lub id.

### CD-373 [nit] Osierocony komentarz w module.mjs: opis 'Foundry's rails out of its columns (E77 C5)' stoi nad injectLauncher, a nie nad registerFoundryWindows

- **Gdzie:** `scripts/module.mjs:506-512 (wywolanie, ktorego dotyczy: 517)` (obszar: komentarz; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: A-bridge-3-05)
- **Dowód:** Linie 506-508 opisuja szyny Foundry (registerFoundryWindows, linia 517 'Foundry's windows'), po nich od razu komentarz 509-511 i wywolanie injectLauncher (512).
- **Scenariusz:** Przeczytac module.mjs:506-517.
- **Skutek:** Myli kolejnosc rejestracji, ktora komentarze tu uzasadniaja.
- **Zalecenie:** Przeniesc linie 506-508 nad linie 517.

### CD-374 [nit] Okno Students nie odswieza kolumn T4/T5 na wszystkie swoje zrodla

- **Gdzie:** `scripts/gm-students.mjs:49-55, 378-380, 793-795` (obszar: odswiezanie okna; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: B-gmstores-3-07)
- **Dowód:** watch keepLive nie zawiera ustawienia motivesEnabled (kolumna Motives pojawia sie/znika dopiero po ponownym otwarciu) ani zmiany user.character (micUserOf czyta u.character; updateUser odmalowuje tylko istniejace komorki [data-drpg-mic], wiec przypisanie postaci w trakcie nie dorysuje przycisku). Panel GM-a obserwuje motivesEnabled (gm-panel.mjs:757). Takze: wireMicCells zostawia przycisk disabled, gdy repaint nie dostanie HTML (micCellHtml zwraca '').
- **Scenariusz:** Students otwarte; w ustawieniach wylaczyc motywy - kolumna zostaje do zamkniecia okna.
- **Skutek:** Chwilowo nieaktualny widok, rzadki scenariusz.
- **Zalecenie:** Dodac settings: [SETTINGS.motivesEnabled] i hak updateUser (zmiana character) do watch okna.

### CD-375 [nit] verdictMotivesStep: brak linii podsumowania, gdy nikt z żyjących nie ma celów, i liczba w podsumowaniu to zaznaczeni, nie przyznani

- **Gdzie:** `scripts/motives-ui.mjs:481, 495` (obszar: werdykt, podsumowanie; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: C-murder-3-05)
- **Dowód:** `if (!rows.length) return;` nie dopisuje do context.lines nic (inne gałęzie dopisują levelUpNone/levelUpNobody). `plural('DRPG.Motives.levelUpGiven', { n: ticked.length })` liczy zaznaczonych, a runAdvancementBatch odpowiada { applied, offered, notGiven, lapsed } (level-up.mjs:1217), których krok nie czyta.
- **Scenariusz:** Rozdział z celami, w którym jedyny uczeń z celami zginął przed procesem: podsumowanie werdyktu nie ma linii o celach.
- **Skutek:** Kosmetyka podsumowania GM-a.
- **Zalecenie:** Dopisać levelUpNone/levelUpNobody przy pustych rows; liczyć z odpowiedzi done.

### CD-376 [nit] Drobne niespojnosci w observe.mjs i search-tokens.mjs

- **Gdzie:** `scripts/observe.mjs:184, 428, 1869-1877; scripts/search-tokens.mjs:410-443` (obszar: jakosc; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-2-06)
- **Dowód:** sweepPending() (async, pisze sklep) wolane bez await w chooseObserveTarget i pickObserveTarget - zapis wyscigowy z keepRow, ale idempotentny. clearPendingObserves (narzedzie konsoli na zawieszona deklaracje) nie czysci 'unpaid' ani 'describing'. setForHere i stepForHere nie sprawdzaja isPrimaryGm() wewnatrz kroku SEARCH_KEY, w przeciwienstwie do giveBackHere (:328) i spend z mostu (:353) - primary zmieniony w trakcie kolejki pisze ze swojej kopii (wyscig MAP-40 w waskim oknie).
- **Scenariusz:** -
- **Skutek:** Niski.
- **Zalecenie:** await sweepPending(); czyscic unpaid w clearPendingObserves; dodac ten sam recheck primary w krokach set/step lub opisac, czemu nie jest potrzebny.

### CD-377 [nit] Martwe eksporty: CASE_TYPE_ORDER, CASE_KIND_ORDER, AUTOPSY_NODE

- **Gdzie:** `scripts/case-map.mjs:96, 111; scripts/case-schema.mjs:43` (obszar: Jakość / martwy kod; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-08)
- **Dowód:** grep -rlaw po scripts/ (z testami), audit/harness, tools: używane tylko we własnym pliku (CASE_MODE_ORDER natomiast czyta R7831).
- **Scenariusz:** -
- **Skutek:** Eksport bez czytelnika.
- **Zalecenie:** Zdjąć `export` albo użyć w teście (np. R7831 dla typów).

### CD-378 [nit] Schemat w konsoli rozprawy przypięty do rozdziału z chwili montażu

- **Gdzie:** `scripts/case-trial.mjs:165-167, 98-153` (obszar: Investigation / rozprawa; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-10)
- **Dowód:** mountTrialSchema czyta getClock().chapter raz; keepLive obserwuje SETTINGS.clock, ale build używa zamkniętego `chapter`, więc zmiana rozdziału przy otwartej konsoli rysuje dalej stary rozdział (ticki, podpowiedzi).
- **Scenariusz:** Konsola rozprawy otwarta, GM kończy rozdział (zegar chapter+1) bez zamknięcia okna -> schemat pokazuje poprzedni rozdział.
- **Skutek:** Rzadki scenariusz; po ponownym otwarciu konsoli poprawnie.
- **Zalecenie:** Czytać getClock().chapter w build/state przy każdym przerysowaniu.

### CD-379 [nit] Your turn: po Done/Pass odrzuconym przez primary okno nie wraca do konca tury

- **Gdzie:** `scripts/trial-prompt.mjs:282-283, 352-353` (obszar: poprawnosc przy stole (tury); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-05)
- **Dowód:** Z czytania kodu: promptedFor = key ustawiane przed oknem; po wyborze done/pass i requestTurn wynik nie jest czytany, promptedFor nie jest czyszczone, wiec przy odmowie (brak GM-a, timeout) tick nie otworzy okna ponownie w tej turze. Tura i tak konczy sie zegarem (tick wola 'over'), stad nit.
- **Scenariusz:** Testimony; mowca klika Done w chwili przeladowania glownego GM-a; bridge odmawia; okna Done/Pass brak do konca tury.
- **Skutek:** Mowca nie moze skrocic tury; tura biegnie do zera.
- **Zalecenie:** Gdy !res.ok i turnKey(trialFloor()) === key, wyczyscic promptedFor (moze z opoznieniem KEEP_SPEAKING_MS).

### CD-380 [nit] Finish konca rozdzialu: rekord zachowuje stare notRun az do ostatniego zapisu, wiec drugi GM widzi koniec 'zatrzymany' podczas jego biegu

- **Gdzie:** `scripts/chapter.mjs:625-632, 1149-1153, 1233` (obszar: dwoch GM-ow (UI); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-06)
- **Dowód:** Z czytania kodu: finishEndNow przekazuje rekord z notRun z poprzedniego biegu; save po kazdym kroku pisze {...written, stage, ending, done, failed} bez czyszczenia notRun, a chapterEndStopped na innym GM-ie traktuje niepuste notRun jako zatrzymane, niezaleznie od tego, ze by == aktywny primary.
- **Scenariusz:** Koniec zatrzymany (zmiana fazy). Primary klika Finish; w trakcie krokow drugi GM otwiera End of chapter: dostaje Finish/Drop. Jego Finish albo Drop idzie do kolejki primary i po biegu dostaje 'notStopped' (finishEndNow czyta chapterEndStopped() juz po biegu, rekord 'done').
- **Skutek:** Mylace okno na drugim GM-ie przez czas biegu Finish; bez utraty danych.
- **Zalecenie:** W pierwszym zapisie biegu (save) wyczyscic notRun (i halted), jak robi to ostatni zapis.

### CD-381 [nit] trialSizeNow sadza ucznia przy pierwszym wlascicielu, a trialParticipants od 1.2.129 po user.character - dwie reguly miejsc rozjechaly sie

- **Gdzie:** `scripts/trial-progress.mjs:793-804; scripts/vote.mjs:617-640` (obszar: duplikacja logiki; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: E-trial-2-08)
- **Dowód:** Z czytania kodu: trialParticipants (S0-CUT P1, TRIAL.seatByCharacter) sadza gracza najpierw przy jego user.character, potem kazdego pozostalego ucznia przy pierwszym niesadzonym wlascicielu; trialSizeNow bierze game.users.find pierwszego wlasciciela. Komentarz trialSizeNow mowi, ze rozmiar to 'the ballot's count' rozszerzony o nieobecnych. Przy uczniu wspoldzielonym przez dwoch graczy (przypadek, dla ktorego P1 powstal) rozmiar wychodzi mniejszy niz liczba miejsc.
- **Scenariusz:** Gracz X wlasciciel S1 i S2, gracz Y wlasciciel S2 z character = S2. trialParticipants({connected:false}) daje 2 miejsca, trialSizeNow daje 1 (oba S1 i S2 do X, jesli X jest pierwszy na liscie) - budzet 270 x N/16 liczony od N=1.
- **Skutek:** Rzadka konfiguracja; budzet czasu procesu nieco za krotki.
- **Zalecenie:** Liczyc rozmiar z trialParticipants({ connected: false }) (z listed jako dodatkowym filtrem), zamiast osobnej petli.

### CD-382 [nit] Komentarz przy stopPropagation mowi odwrotnie niz robi kod

- **Gdzie:** `scripts/hud.mjs:1066` (obszar: komentarz; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: F-clock-1-06)
- **Dowód:** 'The HUD must never swallow clicks meant for the canvas behind it.' nad hud.addEventListener('pointerdown', e => e.stopPropagation()). Kod zatrzymuje pointerdown skierowany w HUD, zeby NIE dotarl do canvasu; kliknieciom w canvas nic nie odbiera.
- **Scenariusz:** -
- **Skutek:** Mylacy komentarz w repo, gdzie komentarze sa zrodlem prawdy.
- **Zalecenie:** Np. 'A press on the HUD must never reach the canvas behind it.'

### CD-383 [nit] Zwrot w grantRolls czeka drugi raz na ten sam updateActor (do 2 s ekstra przy wartosci juz na granicy)

- **Gdzie:** `scripts/roll-draw.mjs:3146-3159 wobec :776-799 (modifyFromHeld)` (obszar: rzuty bez GM-a / Grant all; pewność: medium; stół potrzebny: nie; odczyt: none; źródło: G-voice-1-04)
- **Dowód:** Z czytania: map.updateResources() -> modifyFromHeld juz czeka na updateActor albo GRANT_WAIT_MS (gdy dhWrites), po czym grantRolls czeka jeszcze raz na `landed` albo GRANT_WAIT_MS. Gdy zapis niczego nie zmienia (wartosc na granicy - komentarz :3125 to przyznaje), Foundry nie wysle updateActor i Grant czeka pelne 2 s na postac. Brak proby.
- **Scenariusz:** Grant all na rzucie z Hope, gdy Hope postaci jest pelne: decyzja trwa ~2 s dluzej na kazda taka postac.
- **Skutek:** Tylko opoznienie decyzji GM-a o rzutach bez swiadka; zadnych danych.
- **Zalecenie:** Zostawic czekanie w modifyFromHeld (ono wie, czy Daggerheart pisze) i usunac drugie w grantRolls, albo czekac tylko gdy dhWrites.

### CD-384 [nit] knowsProject liczy scene projektu bez tokenu po nazwie pokoju, ignorujac wybor sceny (roomScene) - niespojne z projectScene/standsAtProject

- **Gdzie:** `scripts/projects.mjs:302-312 (vs 116-119)` (obszar: projekty / sceny; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-1-03)
- **Dowód:** knowsProject: `ref ? [ref.sceneId] : placeScenes().filter(s => roomRegions(s, room).length)` - nie pyta pickedSceneOf, a projectScene stawia wybor GM-a przed tokenem. W zwyklym toku token stawia primary od razu na wybranej scenie (projects-map.mjs:308 `pickedSceneOf`), wiec okno jest male (projekt bez tokenu, np. nieudane postawienie). Komentarz 302-308 opisuje stan sprzed opcji (c) z 16.11.2026.
- **Scenariusz:** Dwie sceny z pokojem 'Kitchen', projekt z roomScene=B bez tokenu; gracz, ktory stal tylko w Kitchen na A, 'zna' projekt (tray), choc standsAtProject na A go nie pokaze.
- **Skutek:** Kosmetyczna rozbieznosc tray vs lista akcji w rzadkim stanie.
- **Zalecenie:** Uzyc `pickedSceneOf(id)?.id` przed lista scen po nazwie albo dopisac w komentarzu, czemu wybor jest pominiety.

### CD-385 [nit] Puk w barykadę po trasie wielonogowej pyta tylko o pokój końcowy

- **Gdzie:** `scripts/movement.mjs:1641-1643` (obszar: ruch / barykada; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-2-04)
- **Dowód:** Z czytania kodu: weto sprawdza nogi trasy (routeLegs), a requestDoorKnock idzie tylko gdy roomBarricaded(scene, to) dla pokoju końcowego. Przy odmowie na środkowej nodze (pokój zabarykadowany w środku trasy) autor barykady nie dostaje puknięcia; gdy oba są zabarykadowane, puka się do złego pokoju.
- **Scenariusz:** Trasa jednym ruchem A -> B (zabarykadowany) -> C: weto odmawia słowami barricaded, ale roomBarricaded(C) false - brak knock.
- **Skutek:** Autor barykady nie dowiaduje się o próbie w rzadkim przypadku trasy z waypointem.
- **Zalecenie:** Zapamiętać pokój nogi, która odmówiła (b.room) i jego użyć do knock.

### CD-386 [nit] pickPrompt: step()/refuse() czytaja dialog.element bez straznika na null

- **Gdzie:** `scripts/passages-gm.mjs:2884` (obszar: null/undefined; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-3-04)
- **Dowód:** `const el = sel => dialog.element?.querySelector?.(sel);` - `dialog` jest null do pierwszego renderu okna (ustawiany w render). close() ma juz `dialog?.close()`, el() nie. Klik na planszy przed narysowaniem okna rzuci TypeError w click().
- **Scenariusz:** Teoretycznie: bardzo szybki klik na planszy zanim DialogV2 sie narysuje (board jest podpinany synchronicznie zaraz po prompt()).
- **Skutek:** Rzadki wyjatek w obsludze klikniecia; wybor nie jest zapisywany, nastepny klik dziala.
- **Zalecenie:** `dialog?.element?.querySelector?.(sel)`.

### CD-387 [nit] Przyciski Accept/Refuse lapowki na panelu Monocuba zostaja wylaczone po odmowie mostu

- **Gdzie:** `scripts/sheet-actions.mjs:386-390` (obszar: UI; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-4-06)
- **Dowód:** Z czytania: `button.disabled = true; await requestBribeAnswer(...)` - wynik nie jest czytany i przycisk nigdy nie wraca. Przy odmowie (brak GM-a, odmowa straznika) panel przerysuje sie dopiero przy innym renderze arkusza, wiec gracz nie moze ponowic. Drugi przycisk pary zostaje aktywny.
- **Scenariusz:** Bez GM-a online kliknac Accept przy lapowce na arkuszu Monocuba: bridge mowi 'no GM', przycisk szary do przerysowania arkusza.
- **Skutek:** Drobna niedogodnosc w rzadkim przypadku.
- **Zalecenie:** Po `!res.ok` przywrocic `button.disabled = false`.

### CD-388 [nit] tierPoolOf i tierPoolForms: re-eksportowane przez fasade tables.mjs, ale nikt nie importuje ich z zewnatrz

- **Gdzie:** `scripts/tables-pools.mjs:347, 463; scripts/tables.mjs:24-25` (obszar: jakosc/martwy eksport; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-5-05)
- **Dowód:** grep -rnw po scripts, audit, tools (wraz z testami): poza tables-pools.mjs i linia re-eksportu w tables.mjs brak odczytow obu nazw. W pliku sa uzywane wewnetrznie (tierTablesFor, poolNameRefusal itd.). Fasada musi trzymac nazwy, ktore eksportowala, wiec to nie lamie regul - tylko eksport bez czytelnika.
- **Scenariusz:** grep -rnw 'tierPoolOf\|tierPoolForms' scripts audit tools
- **Skutek:** Brak; powierzchnia API bez uzytkownika.
- **Zalecenie:** Zostawic (regula fasady) albo dopisac test, ktory czyta je przez fasade; nie dodawac kolejnych takich eksportow.

### CD-389 [nit] stacking.mjs eksportuje overlaps, ktorego nikt spoza pliku nie czyta

- **Gdzie:** `scripts/stacking.mjs:84` (obszar: martwy eksport; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: H-world-7-06)
- **Dowód:** Grep -w 'overlaps' w scripts/, audit/harness, tools: poza stacking.mjs tylko niezwiazane zmienne/glass; R1404 czyta S.KEEP_ON_TOP, promptsOver i raisesOnRender.
- **Scenariusz:** -
- **Skutek:** Brak; zbedny eksport.
- **Zalecenie:** Usunac 'export' albo uzyc w R1404.

### CD-390 [nit] perf(): 'median of six' bierze gorny srodek, a ten sam plik mowi, ze mediana parzystej liczby to dolny srodek

- **Gdzie:** `scripts/diagnostics.mjs:1876 vs 1933-1934` (obszar: niespojnosc pomiaru; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: I-rest-1-05)
- **Dowód:** opens.sort(); 'A window reaches the screen in ${opens[3]} ms (median of six)' - indeks 3 z 6 to gorny srodek; komentarz przy drawTimings (1933-1934): 'the median of an even count is the lower middle reading', rankOf(v, 0.5) dla n=6 daje v[2].
- **Scenariusz:** Z czytania kodu.
- **Skutek:** Nieznaczne zawyzenie liczby w raporcie perf(), ktorego cialo jest porownywane miedzy wydaniami (hash, LIVE-E33-05), wiec zmiana wymaga swiadomej decyzji.
- **Zalecenie:** Uzyc rankOf(opens, 0.5) albo opisac wprost 'the upper middle of six'; zmiana ciala perfReport rusza hash z perf-baseline.json - zanotowac.

### CD-391 [nit] Swiat zaladowany w pauzie nie dostaje szkla na pasku pauzy

- **Gdzie:** `scripts/glass.mjs:3895-3900, 3844-3845` (obszar: kurtyna; pewność: medium; stół potrzebny: tak; odczyt: read; źródło: I-rest-2-02)
- **Dowód:** Z czytania: pasek jest ubierany tylko w Hooks.on('pauseGame'); registerGlass nie sprawdza game.paused przy ready, a swiat ladowany w pauzie nie odpala pauseGame (tak samo zapisano w tests-tier1.mjs:33989 i hud.mjs/R1387 dla zegara).
- **Scenariusz:** Zapauzowac gre, F5 pod Stained Glass: pasek pauzy bez kanwy szkla do pierwszego odpauzowania i ponownej pauzy.
- **Skutek:** Tylko wyglad: pasek pauzy bez szkla po F5.
- **Zalecenie:** W registerGlass (lub po mount) wolac ten sam kod co dla paused=true, gdy game.paused.

### CD-392 [nit] Brak przecinka oksfordzkiego (EN2) w ręcznie pisanych wyliczeniach; Monocub.onlyTwoActions wylicza pięć kafli

- **Gdzie:** `lang/en.json:1313 (Monocub.onlyTwoActions), 1407 (inviteIntro), 533 (Mask.ask), 6376 (Voice.held.masked), 6575 (Motive.deadlineNote), 3641 (TrialScene.zones.zonesNone), 7489-7490 (Contract.notice), 7563 (Contract.checksTitle), 2138 (Tips.Gm.foundryAndModulesTooltip), 2205 i 2208 (Tips.Case.difficultyTooltip, kindWhatItReallyTooltip)` (obszar: styl EN2; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-en-08)
- **Dowód:** Np. „Confusion, Tinker, Redeem, Ask for Hope and Ghost Bet”, „until the murder ends, you leave its room or the time of day ends”. Lint nie sprawdza EN2 w prozie (tylko listOf w kodzie). Nazwa klucza onlyTwoActions nie pasuje do tekstu (pięć ruchów).
- **Scenariusz:** -
- **Skutek:** Kosmetyka.
- **Zalecenie:** Dodać przecinek przed and/or w tych listach; przy okazji przemianować onlyTwoActions (wymaga zmiany czytelnika).

### CD-393 [nit] Teksty gracza mówią o przeglądarce GM-a (O19/T29)

- **Gdzie:** `lang/en.json:1150 (Analyze.unresolved), 3879 (Observe.unresolved)` (obszar: styl O19; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-en-10)
- **Dowód:** „The GM's browser did not answer, so this Analyze is not settled. The action is spent; the GMs got a card...” - adresat to gracz (GM-owie dostają osobny unresolvedGms). O19: tekst gracza nie mówi, która przeglądarka sprawdza.
- **Scenariusz:** -
- **Skutek:** Kosmetyka / nadmiar wyjaśnień.
- **Zalecenie:** Np. „The GM could not settle this Analyze yet. The action is spent; the GM settles it by hand.”

### CD-394 [nit] Ten sam termin Daggerheart raz „Experience”, raz „doświadczenie”

- **Gdzie:** `lang/pl.json:4480, 4483, 4633, 4760, 4768, 4776, 2268 (Experience) wobec 260, 265, 267, 296, 4702, 4782, 4832, 4833, 4856 (doświadczenie)` (obszar: i18n / słowniczek; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-pl-1-09)
- **Dowód:** Facility.badge.experience „Experience +{n}”, Facility.effect.experience „Experience na jakiś czas”, Calls.grants.experience „Experience”; ale DhSettings.experiences „Doświadczenia”, Calls.talentAsk „doświadczenie czy Ultimate?”, Calls.noExperiences „nie ma zapisanych doświadczeń”. Glossary nie ma hasła.
- **Scenariusz:** Facilities i karta Calla (Experience) obok arkusza i okna rzutu (doświadczenie).
- **Skutek:** Gracz może nie skojarzyć, że „Experience +1” dotyczy jego „doświadczeń”.
- **Zalecenie:** Wybrać jedną formę (arkusz i okno rzutu mówią „doświadczenie”), dodać hasło do docs/glossary.json.

### CD-395 [nit] TraitRuling.change odbiega od słowniczka (change-stat)

- **Gdzie:** `lang/pl.json:5356` (obszar: i18n / słowniczek; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-09)
- **Dowód:** Słowniczek change-stat (E68, DA18) mówi: en „Change to: {stat}”, pl „Zmień na: {stat}”. W pliku jest „Zmień statystykę na {stat}”. Bliźniak approve-stat (5355) „Zatwierdź: {stat}” trzyma się słowniczka.
- **Scenariusz:** Karta GM-a z propozycją statystyki.
- **Skutek:** Para przycisków ma różny kształt; tekst niezgodny ze słowniczkiem.
- **Zalecenie:** „Zmień na: {stat}” albo zmienić wpis w słowniczku, jeśli właściciel zmienił decyzję.

### CD-396 [nit] Drobne niespójności terminów w zakresie

- **Gdzie:** `lang/pl.json:9268, 10188, 7318, 10085, 6258+6288 wobec 6292+9714, 7976 wobec 7653, 8778 wobec 8782, 7325 wobec 7348, 9336` (obszar: i18n / spójność; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-12)
- **Dowód:** Price.nothingLeft.objection „wnieść objection” małą literą (glossary: Objection). Repair.migrate.does: "qa" w prostym cudzysłowie, a Migrate.testBuild (7992) ma „qa”. Diagnostics.cast.itemFix „przedmiotem poziomu {tier}” zamiast „Tier {tier}” (6097). tier i Tier w hintach kategorii przedmiotów (8131, 8141, 8812 małą, 8136 wielką). CaseSummary.wrongVerdictHint „dedukcje”, choć słowniczek case-deduction to „Wniosek”. „Zaufani Gracze” (6258, 6288) wobec „Zaufany gracz” (6292, 9714). Rooms.renamed „zwołane zebranie” wobec „Zwołane zgromadzenie” (7653). survive.hint „odporność” wobec critical „nietykalność” (także sharedEscape 8828 i 8832). Diagnostics.title.season „Przygotowanie sezonu” wobec okna „Ustawienia sezonu”. Contract.instead.hook-duality-configured, w EN i PL, nazywa Call starą nazwą „Free Critical”, choć dziś to Loaded Die (8469).
- **Scenariusz:** Czytanie par.
- **Skutek:** Kosmetyka.
- **Zalecenie:** Ujednolicić w jednej poprawce tekstów.

### CD-397 [nit] Panel.refilled: „pieczęcie” węższe niż EN „the Despair Calls in force”

- **Gdzie:** `lang/pl.json:6038` (obszar: i18n / znaczenie; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: L-pl-2-13)
- **Dowód:** EN: „The motive, the Despair Calls in force, and the Overflow are unchanged”. PL: „Motive, pieczęcie i Overflow zostają bez zmian”. Despair Calls w mocy to też Chained i Silence, nie tylko pieczęcie. Season.group.seals (7648) mówi szerzej: „Wciąż obowiązujące Despair Calls”.
- **Scenariusz:** Panel GM-a -> Odnów akcje.
- **Skutek:** GM może uznać, że Chained albo Silence zostały zdjęte.
- **Zalecenie:** „Motive, obowiązujące Despair Calls i Overflow zostają bez zmian”.

### CD-398 [nit] Identyczne tokeny kolorow trybow i rodzajow schematu zapisane drugi raz pod Stained Glass

- **Gdzie:** `styles/components.css:3588-3599, 3611-3628` (obszar: duplikacja CSS; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: S-2-07)
- **Dowód:** Komentarz 3610: 'One set for both themes.' - a body.drpg-theme-stained-glass powtarza wszystkie 7 --drpg-case-mode-* i 3 --drpg-case-kind-* z tymi samymi heksami co :root (rozni sie tylko --drpg-case-warn). Deklaracja na :root dziedziczy do body, wiec powtorka nic nie zmienia.
- **Scenariusz:** sed -n 3588,3628p styles/components.css
- **Skutek:** Zmiana koloru w jednym miejscu bez drugiego rozjedzie motywy, choc komentarz obiecuje jeden zestaw.
- **Zalecenie:** Zostawic jeden zestaw na :root (pod szklem tylko --drpg-case-warn), chyba ze tools/contrast-pairs.json czyta deklaracje per motyw - wtedy dopisac to w komentarzu.

### CD-399 [nit] Pod glass 'Pracuj nad projektem' w menu ma klepsydre, a kafel Projects mlotek

- **Gdzie:** `styles/pixel-icons.css:898 (fa-hammer -> --drpg-pix-hourglass) i 1432 (project -> hammer); zrodlo scripts/tests-glyphs.mjs:599 FACES (z tabeli FA)` (obszar: ikony / spojnosc znaczenia; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: S-3-03)
- **Dowód:** Kafel akcji project nosi glass:hammer (R3987, glyphs.json: 'młotek z pazurem - akcja Projects na karcie postaci, w miejsce klepsydry'), ale FACES mapuje fa-hammer na hourglass, a fa-hammer niesie opcja 'work' okna projektu (action-project.mjs:136) i config.mjs:1762/3472. Ta sama czynnosc ma dwa rysunki; klepsydra ma tez znaczenie 'czas' (timed-effect zostal od niej celowo odrozniony).
- **Scenariusz:** Stained Glass: karta postaci -> kafel Projects (mlotek) -> okno projektu, wiersz 'Work on' (klepsydra).
- **Skutek:** Kosmetyka znaczeniowa.
- **Zalecenie:** W FACES 'hammer': 'hammer' (regeneracja tools/glyph-map.mjs), Remnant projektu moze zostac klepsydra, jak ustalono.

### CD-400 [nit] Cztery rozmiary schodza do 10 px przy suwaku 0.8, pod podloge 11 px

- **Gdzie:** `styles/danganronpa.css:7075, 7168, 9255, 10369` (obszar: css/czytelnosc; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: S-dr-1-08)
- **Dowód:** Wzor `max(min(10px, X rem), calc(X rem * --drpg-legacy-scale))` daje 10 px przy skali 0.8; podloga rungu xs to 11 px od E48 K6 (361), 8481 'floor of 11px, no exceptions', a 7073-7074 sam powoluje sie na podloge 11 z fonts/README. Reszta pliku uzywa `max(calc(11px * var(--drpg-floor-scale)), ...)` (np. 3827, 3904). .drpg-event-meta (10369) jest widoczna pod Legacy (szklo ma wlasna regule, stained-glass.css:810).
- **Scenariusz:** Legacy, suwak interfejsu 80 %: meta karty wydarzenia 10 px.
- **Skutek:** Drobna niespojnosc podlogi typografii.
- **Zalecenie:** Zastapic min(10px, ...) wzorem z --drpg-floor-scale albo --drpg-text-xs.

### CD-401 [nit] Martwe reguly na elementach ukrytych display:none !important

- **Gdzie:** `styles/danganronpa.css:14163-14184 (por. 12505, 14135), 18872-18881 (por. 17129)` (obszar: css/dead-rule; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-05)
- **Dowód:** #performance-stats ma display:none !important (12505), a 14169-14184 nadal stroja jego gap, label i .average; #players-inactive jest ukryty (14136), a 14163 zdejmuje mu tlo. Komentarz 12501 wie o 'the rule further down'. Pod Legacy 18872-18881 barwia `.filter-button` w arkuszu postaci, ktory 17129 ukrywa w zakladce inventory (czy filter-button wystepuje w innych zakladkach Daggerheart - nie czytane, stad pewnosc tej czesci niska).
- **Scenariusz:** -
- **Skutek:** Szum w arkuszu; lint 'overridden' tego nie widzi, bo selektory sa rozne.
- **Zalecenie:** Usunac 14169-14184 i #players-inactive z 14163; filter-button sprawdzic przy stole.

### CD-402 [nit] Dwa drobne przeciekniecia poza modul: staly transition bez reduced motion i nieograniczone button:disabled w high contrast

- **Gdzie:** `styles/danganronpa.css:17941, 17406-17410` (obszar: css/a11y; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: S-dr-2-09)
- **Dowód:** 17941 `.drpg-action-details-mark { transition: transform 120ms }` - jedyny w zakresie staly czas przejscia bez tokenu --drpg-t-* i bez reguly body.drpg-reduced-motion (pod szklem gasi go stained-glass.css:1181, pod Legacy nie; 12210 ma wlasne wylaczenie, 14671 uzywa tokenu). 17407 `body.drpg-high-contrast button:disabled { opacity: 0.75 !important }` nie jest ograniczone do okien modulu - dotyka kazdego wylaczonego przycisku Foundry i innych modulow.
- **Scenariusz:** Legacy + Reduced motion, okno akcji, rozwin Details: znacznik obraca sie 120 ms.
- **Skutek:** Minimalny.
- **Zalecenie:** Czas z --drpg-t-snap; zakres high contrast zawezic do [class*="drpg-"] albo zapisac w komentarzu, ze celowo globalny.

### CD-403 [nit] glyphMapInputs zapamiętuje odczyt na całą sesję strony, także odrzucony Promise

- **Gdzie:** `scripts/tests-tier0.mjs:27998-28011` (obszar: tests / kit; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T0-4-05)
- **Dowód:** `glyphMapRead ??= (async () => ...)()` to zmienna modułu, więc żyje między kolejnymi game.drpg.runTests() w jednej stronie. Jeśli G.parseGlyphs albo mapGaps rzuci raz, odrzucony Promise zostaje w pamięci i pięć testów (linie 809-839) pada do przeładowania strony. Zmiana tools/glyphs.json między uruchomieniami też nie jest widziana. Komentarz mówi 'read once a run', a faktycznie jest 'once a page'.
- **Scenariusz:** Na stole: runTests(), poprawić tools/glyphs.json, runTests() bez F5: testy glifów czytają starą mapę.
- **Skutek:** Mylący wynik przy pracy iteracyjnej przy stole, bez wpływu na CI (świeży proces).
- **Zalecenie:** Zerować glyphMapRead na starcie runTests albo przy odrzuceniu (`.catch(e => { glyphMapRead = null; throw e; })`); poprawić komentarz.

### CD-404 [nit] R8351: negatywne regexy na 'goly' prog 0.18 i 60 ms sa bardzo waskie

- **Gdzie:** `scripts/tests-tier1.mjs:69560` (obszar: testy / fog-reveal.mjs; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-10-06)
- **Dowód:** `/\)\) < 0\.18\)/` i `/\}, 60\);/` lapia tylko jeden zapis literalu. Np. `zoom < 0.18` albo `}, 60)` bez srednika przejdzie jako 'nie ma golej liczby'. Dodatnie odczyty `reads` trzymaja, ze nazwy sa uzywane, wiec regresja do dwoch kopii liczby w nowym miejscu by przeszla.
- **Scenariusz:** Dopisac w own-ring.mjs `if (zoom < 0.18) return;`: R8351 zielony (z czytania).
- **Skutek:** Slaba ochrona przed powrotem MAP-15, ale tylko w nowym ksztalcie zapisu.
- **Zalecenie:** Szukac `\b0\.18\b` i `\b60\b` w kontekscie setTimeout po stripComments/stripStrings.

### CD-405 [nit] R5721 mierzy brak ograniczenia (max-width 'none') bez kontroli pozytywnej - przejdzie też na kaskadzie, która nie przeczytała żadnej reguły

- **Gdzie:** `scripts/tests-tier1.mjs:22509-22538` (obszar: testy / siła asercji; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-3-03)
- **Dowód:** seen = `C.winner(el, ["max-width"])?.value?.trim() ?? "none"`, want = 'none' dla wszystkich ośmiu odczytów. Pusta kaskada (styleCascade nie rzuca przy nieudanym fetch arkusza, tests-kit.mjs:1060-1066) albo brak dopasowania daje to samo 'none'. Sąsiednie testy kaskady mają strażnika (R4933: `must(C.rules.length > 2000)`, 22561) albo oczekują wartości pozytywnych (R4932, R5720, R3982). Reguła, której R5721 pilnuje, istnieje jawnie: components.css:4153 `max-width: none`, a cap 74ch: stained-glass.css:4936 i 5277.
- **Scenariusz:** Z czytania: gdyby styleCascade zwróciło 0 reguł, R5721 da 8x 'none' == want.
- **Skutek:** Mały: pusta kaskada wywróciłaby też inne testy. Ale sam R5721 nie odróżnia 'nasza reguła none wygrywa' od 'nikt nic nie deklaruje', np. gdyby elementy przestały pasować do selektorów 74ch.
- **Zalecenie:** Dodać kontrolę: pod Stained Glass zwykły `p` w tym samym oknie (spoza .drpg-gmp-standing) czyta '74ch', albo żądać, by winner pod glass miał selector/file components.css z wartością 'none'.

### CD-406 [nit] R1011: 'ring kept on a refresh that only moves it' sprawdzane tylko w gałęzi if (framed), ciche pominięcie

- **Gdzie:** `scripts/tests-tier1.mjs:30160-30168` (obszar: testy / wydajność (fog-reveal ringKept); pewność: medium; stół potrzebny: tak; odczyt: read; źródło: T1-4-04)
- **Dowód:** Nazwa R1011 obiecuje, że pierścień jest zachowany przy odświeżeniu samej pozycji. Asercja stoi w `if (framed) { equal(...) }`, a framed to pierwszy token, dla którego FR.ringKept(...) jest prawdą. Gdy takiego nie ma (np. pod Stained Glass z rendererem, gdy światło zostało żywe), część obietnicy nie wykonuje się wcale. Licznik testu ratują inne asercje, więc wynik pozostaje passed.
- **Scenariusz:** Scena, na której żaden pierścień nie przechodzi ringKept: R1011 przechodzi bez sprawdzenia odświeżenia samej pozycji.
- **Skutek:** Mała: na harnessie bez renderera ringKept zwykle jest prawdą (fog-reveal.mjs:1180), ale na stole ta część może być cicho pomijana.
- **Zalecenie:** Zastąpić `if (framed)` przez ok(framed, ...) albo jawny ok, gdy brak, z podaniem powodu.

### CD-407 [nit] R1232 i R1317 oddaja game.settings.get przypisaniem, zostawiajac wlasna wlasciwosc na obiekcie

- **Gdzie:** `scripts/tests-tier1.mjs:42569-42581 (R1232), scripts/tests-tier1.mjs:44763-44770 (R1317)` (obszar: testy - sprzatanie stand-inow; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T1-6-04)
- **Dowód:** Oba podstawiaja game.settings.get i oddaja przez 'game.settings.get = real' / 'game.settings.get = get'. W ClientSettings get jest metoda prototypu, wiec po tescie zostaje wlasna wlasciwosc 'get' (ta sama funkcja). Pozostale testy porcji robia to wzorcowo: Object.getOwnPropertyDescriptor + defineProperty albo delete (R1118:40232, R1193:42137, R1129:40491). Skutek dzis zerowy (wartosc to oryginal), ale kolejne testy, ktore pytaja Object.hasOwn(settings, 'get'), widza inny stan niz na swiezej stronie - zaleznosc od kolejnosci.
- **Scenariusz:** Po R1232 w konsoli: Object.hasOwn(game.settings, 'get') === true (przed: false).
- **Skutek:** Kosmetyka stanu strony; zadnej zmiany zachowania.
- **Zalecenie:** Uzyc tego samego wzorca co R1118 (deskryptor, w razie braku delete).

### CD-408 [nit] restore() zapisuje bezwarunkowo overflow, murderState, motive i pendingGather, ktore petla wyzej juz przywrocila tylko-gdy-zmienione

- **Gdzie:** `scripts/tests-tier2.mjs:340-348 (wobec 318-327)` (obszar: testy tier 2 / restore; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-1-06)
- **Dowód:** Petla po snap.settings (moduleSettingValues = kazde ustawienie modulu, tests-kit.mjs:2617-2627) pisze tylko zmienione, z komentarzem 'Compared first so a setting nothing touched is not written - several have onChange handlers that redraw the table' i z try/catch per klucz. Nizej `await game.settings.set(MODULE_ID, SETTINGS.overflow, snap.overflow)`, murderState, motive, pendingGather - bez porownania i bez try: kazdy restore (1146 na przebieg wg komentarza 287-289) pisze je ponownie, a wyjatek tutaj zatrzymuje przywracanie zasobow postaci ponizej.
- **Scenariusz:** -
- **Skutek:** Zbedne zapisy/redrawy przy kazdym restore i pojedynczy punkt, ktory moze przerwac restore - wbrew zasadzie 'one key that will not go back must not stop the rest'. Wplywu na czas nie mierzylem.
- **Zalecenie:** Usunac cztery nazwane zapisy (petla je obejmuje) albo porownac je stableJson i objac try jak petle; Fear zostawic (to ustawienie systemu).

### CD-409 [nit] E69-T5: freeOther wpisywane jako oczekiwana stala, gdy pokoj ma jednego sasiada

- **Gdzie:** `scripts/tests-tier2.mjs:111697 (oczekiwanie 111713)` (obszar: tests/true-by-construction; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-12-04)
- **Dowód:** `read.freeOther = next[1] ? await ask(...) : "refused"` - przy jednym sasiedzie pole dostaje dokladnie wartosc oczekiwana. W harnessie pokoje sa sortowane (rooms.mjs:233-235: Cafeteria, Dorm A, Dorm B...), postac p1 stoi w Dorm A z dwoma sasiadami po roomsInLine, wiec headless jest mierzone; w local gate zalezy od swiata sandboxa i moze nie mierzyc 'free repeat on another room refused'.
- **Scenariusz:** Z czytania: seed.mjs:123,132-137 i roomsInLine (tests-tier2.mjs:2121-2132).
- **Skutek:** Na swiecie, gdzie pokoj gracza jest na koncu linii, czesc obietnicy tytulu nie jest mierzona, a test jest zielony.
- **Zalecenie:** Zamiast stalej: needs/must na next.length >= 2 dla tego kroku albo uzyc pokoju dalekiego (`far`) jako 'innego' pokoju.

### CD-410 [nit] Asercje slabsze niz tytul: REFR-17 naglowek sprawdza tylko 'zmienil sie', E47-T7 obie strony z itemIcon

- **Gdzie:** `scripts/tests-tier2.mjs:108002 (REFR-17 header), 104231-104239 (E47-T7)` (obszar: tests/weak-assertion; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-12-05)
- **Dowód:** REFR-17: pula 8, dlug 2 - test asertuje sums[1] !== sums[0], nie ze naglowek pokazuje 6 (zly rachunek, np. 10, tez przejdzie). E47-T7: oczekiwany obrazek to CFG.itemIcon(kategoria), a grantItem pisze ten sam itemIcon - test lapie zla kategorie, ale nie obietnice 'each kind its own icon' (rozne rysunki).
- **Scenariusz:** Z czytania kodu.
- **Skutek:** Drobne: regres wartosci naglowka lub zlanie ikon kategorii nie zostanie wykryty.
- **Zalecenie:** REFR-17: porownac z formatem naglowka dla spendableDespair po zapisie dlugu; E47-T7: dodac new Set(want.map(w => w[2])).size === values.length (albo swiadomie opisac wyjatki).

### CD-411 [nit] CTRL-35: 'Enter ... and the window stays' - windowStays jest w jsdom prawdziwe z konstrukcji (brak niejawnego submitu), a test nie czyta defaultPrevented wyslanego zdarzenia

- **Gdzie:** `scripts/tests-tier2.mjs:115748-115750` (obszar: testy / Students window; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-13-04)
- **Dowód:** Zdarzenie keydown Enter jest cancelable, ale test czyta tylko efekt Give i alive().length === 1. Komentarz (115708-115711) przyznaje, ze jsdom nie wykonuje niejawnego submitu, wiec okno w harnessie nie zamknie sie niezaleznie od kodu. utils.mjs guardTextFields (ok. 1201-1204) robi ev.preventDefault() na Enter - to wlasnie mozna zmierzyc.
- **Scenariusz:** Mutant: usunac ev.preventDefault() z guardTextFields - enterGives i windowStays dalej true w harnessie (z czytania).
- **Skutek:** Regresja, w ktorej Enter znow wysyla formularz (zamyka okno, zapisuje Apply), nie bylaby wykryta w harnessie.
- **Zalecenie:** const ev = new KeyboardEvent(...); amount.dispatchEvent(ev); read.blocked = ev.defaultPrevented.

### CD-412 [nit] Dwa testy mierza prawie to samo: 'honest sources raise no flag' (E29 C10) i (E29 C9)

- **Gdzie:** `scripts/tests-tier2.mjs:10891-10952 ('a roll its window built right scores as the window built it...') i 12163-12250 ('a roll built from what the GMs hold raises no flag...')` (obszar: testy / duplikacja; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-2-04)
- **Dowód:** Oba uzbrajaja te same zrodla (experience, support, meddle help, hinder, +1, -1) tym samym arm() i ta sama krawedzia die(sign), losuja Search na hope 7 / fear 4 i asertuja flags == []. C9 dodaje Loaded Die, postarzanie wrogich Calli (HOSTILE_GRACE, komentarz 12175-12177: bez postarzenia mutant c9-hostile-double przechodzi) i 'spent'; C10 dodaje 'total === totalAsBuilt'. C10 uzbraja hinder i -1 bez postarzenia, wiec jego czesc o nich nie lapie podwojnego liczenia, ktore C9 opisuje.
- **Scenariusz:** Porownac listy `sources` na 10924-10932 i 12219-12228.
- **Skutek:** Dwa przebiegi tej samej fixture (12 rzutow) w tier 2 dla jednego pomiaru flag; drobny koszt czasu shardow.
- **Zalecenie:** Polaczyc: dodac odczyt 'total as built' do testu C9 i usunac liste z C10 (albo zostawic C10 tylko z total).

### CD-413 [nit] Helper aloneTogether asertuje fixture przez ok()/equal(), wiec kazdy test, ktory go wola, ma 'pomiar' niezaleznie od wlasnych asercji

- **Gdzie:** `scripts/tests-tier2.mjs:851-858 (definicja); uzycia m.in. 10270, 14581, 15048, 15375, 17486, 18082` (obszar: testy / helper (poza zakresem linii, uzywany przez ok. 25 testow tej porcji); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-2-05)
- **Dowód:** ok(tokens.every(Boolean)), ok(room), equal(othersInRoom...) licza sie do licznika regula 1 ('measured nothing'). W tej porcji kazdy test konczy sie bezwarunkowym equal(), wiec dziury nie znalazlem - ale test, ktorego wlasna asercja bylaby w galezi, przeszedlby jako 'passed' na samym fixture. ok() nie zatrzymuje testu, wiec po falszywym ok(room) kod idzie dalej na undefined.
- **Scenariusz:** Test z aloneTogether i asercja tylko w if (...) - zielony bez wejscia w galaz.
- **Skutek:** Oslabia regule 1 kontraktu dla testow z tym fixture; i daje T2-2-03.
- **Zalecenie:** W helperze uzyc must() (fixture pada jako blad warunku, nie liczy sie jako pomiar).

### CD-414 [nit] Test 'two GMs: B's untouched field takes A's value' działa na jednej przeglądarce

- **Gdzie:** `scripts/tests-tier2.mjs:37672-37737` (obszar: testy - nazwa obiecuje więcej; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-4-02)
- **Dowód:** Zapis 'GM-a A' to setRemnantPublic/setRemnantFlags na tym samym kliencie, co okno 'GM-a B'. Komentarz uczciwie to mówi i odsyła do scenariusza 62 fazy D, ale faza D (audit/harness/scenarios/62-investigation.mjs:540-620) sprawdza inny przypadek: pole wpisane i oznaczone drpg-moved-under przy reshape z gm2; nie sprawdza, że nietknięte pola B nie dostają znaku ani że Save B nie pisze nic poza polem B - przypadku z nazwy testu przez dwie przeglądarki nikt nie mierzy.
- **Scenariusz:** -
- **Skutek:** Nazwa sugeruje pokrycie dwóch GM-ów, którego tu nie ma; ryzyko fałszywej pewności przy zmianach w merge'u store'ów między GM-ami (różnice w kolejności hydratacji/merge nie są tu ćwiczone).
- **Zalecenie:** Przemianować (np. 'a write under the open window: B's untouched field takes it') albo dopisać do 62 fazy D odczyt nietkniętego pola bez znaku i braku zapisu poza polem B.

### CD-415 [nit] Asercje w galeziach warunku srodowiska bez needs(): galaz cicho nie mierzy, a test liczy sie jako zielony

- **Gdzie:** `scripts/tests-tier2.mjs:49522-49541, 56117-56122` (obszar: testy / kontrakt (reguła 2); pewność: medium; stół potrzebny: nie; odczyt: read; źródło: T2-6-05)
- **Dowód:** (a) Objection test: `if (stranger) { ... if (forged.author?.id === stranger.id) { equal/ok... } }` - przy swiecie bez gracza nie-wlasciciela albo Foundry, ktore nie zachowa autora, czesc o karcie podpisanej cudzym imieniem (bezpieczenstwo) nie wykonuje sie i nic tego nie mowi; inny test tego samego bloku robi to poprawnie przez must(forged.author?.id === owner.id, ...) (50734). W harnessie galaz sie wykonuje (3 graczy, autor zachowany). (b) W-2b: `if (one < innerWidth * 0.9)` - na waskim ekranie jedyna asercja to Number.isFinite szerokosci (test i tak skip headless przez env.cascade).
- **Scenariusz:** Swiat z jednym graczem: test 'an Objection is paid when it takes the floor...' przechodzi bez sprawdzenia podrobionego autora.
- **Skutek:** Na stole/local gate czesc pomiaru bezpieczenstwa moze cicho zniknac; skip-baseline tego nie zobaczy.
- **Zalecenie:** Wydzielic galaz podrobionego autora do osobnego testu z needs(world.atLeast(...)) / must na zachowanie autora, jak w 50734.

### CD-416 [nit] Powrot linkow scen po tier 2 nie jest sprawdzany odczytem - asFound zdjeto juz po ich wyczyszczeniu

- **Gdzie:** `scripts/tests.mjs:520-527, 547, 627-631, 666-673` (obszar: tests.mjs / sprzatanie tier 2; pewność: medium; stół potrzebny: nie; odczyt: read; źródło: TX-1-07)
- **Dowód:** sceneRoles ustawiane na {} przed snapshotem i asFound; przywracane w finally po ostatnim 'tier 2 put the world back'; jedyny sygnal bledu to wyjatek z game.settings.set. Z czytania.
- **Scenariusz:** -
- **Skutek:** Niski: set albo rzuca, albo zapisuje; brak odczytu po zapisie.
- **Zalecenie:** Po set odczytac sceneRoles i porownac stableJson z heldRoles, rekord fail przy roznicy.

### CD-417 [nit] claimCard: wyjatek z claim() w finally zaslania wyjatek pracy i gubi wynik rozstrzygniecia

- **Gdzie:** `scripts/bridge-asks.mjs:1504-1511` (obszar: obsluga bledow; pewność: low; stół potrzebny: nie; odczyt: read; źródło: A-bridge-2-06)
- **Dowód:** W finally jest 'ended = await claim(message.id, ...)'. Jezeli work() rzuci, a potem askCardClaim tez rzuci, propaguje sie blad claim, a nie pracy; jezeli work() sie uda, a claim('done') rzuci, outcome ginie, choc rozstrzygniecie juz zapadlo. askCardClaim zwraca zwykle null przy bledzie mostu (res.ok false), wiec rzut jest malo prawdopodobny. Z czytania; brak proby.
- **Scenariusz:** Tylko przy wyjatku w ask() (np. zamykana strona).
- **Skutek:** Rzadkie: mylacy blad w konsoli albo brak linii na karcie po udanym rozstrzygnieciu.
- **Zalecenie:** Owinac claim w finally w try/catch z debug().

### CD-418 [nit] Prawdziwy card.takenOver jest gubiony, gdy odbiorca w chwili przyjscia liczy glownego inaczej niz nadawca

- **Gdzie:** `scripts/card-takeover.mjs:135` (obszar: wyscig dwoch GM-ow; pewność: low; stół potrzebny: tak; odczyt: read; źródło: A-bridge-3-02)
- **Dowód:** Z czytania kodu: odbiorca porownuje senderId z wlasnym primaryGmId() w chwili odbioru (utils.mjs:595-605: pelni GM-owie aktywni i nieladujacy sie, po id). Jesli miedzy wyslaniem a odbiorem polaczy sie pelny GM o mniejszym id albo glowny wyjdzie, pakiet jest odrzucany. Brak proby.
- **Scenariusz:** Glowny P przejmuje karte GM-a A (P wysyla card.takenOver); w tej samej chwili laczy sie pelny GM o id sortujacym sie przed P. U A primaryGmId() wskazuje nowego GM-a, pakiet odrzucony.
- **Skutek:** Okno A zostaje otwarte, ale nic nie zostaje zapisane: koniec roszczenia A dostaje od glownego 'busy' i claimCard zwraca null (bridge-asks.mjs:1511-1513). Tylko zbedne okno i brak komunikatu.
- **Zalecenie:** Bez zmiany kodu wystarczy wzmianka w komentarzu onCardTakenOver; ewentualnie przyjmowac tez pakiet od GM-a, ktory byl glownym przed chwila (trudne do zrobienia czysto) - nie warto.

### CD-419 [nit] Przebudowa tabeli Students przy kazdym ruchu tokenu parsuje HTML kazdej oczekujacej karty watku

- **Gdzie:** `scripts/gm-students.mjs:731-732, 793; scripts/messenger-gm.mjs:147-164, 201-208` (obszar: wydajnosc (niezmierzone); pewność: low; stół potrzebny: nie; odczyt: none; źródło: B-gmstores-3-08)
- **Dowód:** Od T2 watch ma tokens: true, a kazdy build wola waitingCards(), ktore dla kazdej nierozliczonej karty watku tworzy <template> i parsuje jej tresc. keepLive debounce'uje (live.mjs:297), wiec koszt to jedno pelne przejscie po czacie na serie ruchow. Nie mierzylem.
- **Scenariusz:** Brak - uwaga z czytania kodu.
- **Skutek:** Przy dlugim czacie i otwartym oknie podczas Eclipse moze byc odczuwalne u GM-a; prawdopodobnie male.
- **Zalecenie:** Jesli scenariusz 86-frame-work kiedys obejmie okno Students, zmierzyc; ewentualnie cache waitingCards na hakach messengera.

### CD-420 [nit] eclipse.mjs urosl w 1.2.130 z 1619 do 1831 linii, ponad 1750 akceptowane przez wlasciciela dla duzych plikow; check lengths go nie obejmuje

- **Gdzie:** `scripts/eclipse.mjs (1831 linii)` (obszar: dlugosc pliku; pewność: low; stół potrzebny: nie; odczyt: read; źródło: C-murder-2-07)
- **Dowód:** wc -l: 1831; git show 9a92dae9:scripts/eclipse.mjs | wc -l: 1619. node tools/check.mjs lengths: zielony, czyta tylko 75 plikow podzialu fal 2 i 3 (eclipse.mjs nie jest wsrod nich).
- **Scenariusz:** -
- **Skutek:** Niepewne, czy limit 1750 dotyczy plikow spoza fal podzialu - zgloszone do decyzji koordynatora.
- **Zalecenie:** Rozwazyc wydzielenie osadu swiatel (judgePendingMurders, standings*, lose/sweep, awaitOpening) do osobnego pliku albo dopisac wyjatek.

### CD-421 [nit] Para przerwanego asku Frisk zostaje w askedPairs - ponowna próba w tej porze dnia dostaje askedAlready, choć akcja wróciła

- **Gdzie:** `scripts/frisk.mjs:850-866, 639-680` (obszar: Investigation / Frisk; pewność: low; stół potrzebny: nie; odczyt: read; źródło: D-invest-3-11)
- **Dowód:** askedPairs.set przed claimTicket; usuwane tylko przy odmowie płatności (864). Ask zakończony 'interrupted' (Eclipse, początek rozprawy, wygaśnięcie oczekiwania) oddaje akcję (FRISK_HANDED_BACK), ale para zostaje, więc kolejny ask tej samej pary w tej porze dnia kończy się askedAlready.
- **Scenariusz:** Gracz pyta o Frisk, zanim cel odpowie zaczyna się Eclipse/rozprawa (interrupted, akcja zwrócona); po jej końcu w tej samej porze dnia ponowny ask -> 'askedAlready'.
- **Skutek:** Prawdopodobnie zamierzone ('one ask a pair a time of day (chosen)'), ale niespójne z 'no dice thrown, the action handed back'.
- **Zalecenie:** Rozstrzygnąć z właścicielem; jeśli przerwany ask nie ma się liczyć, zdjąć parę w endAsk dla 'interrupted'.

### CD-422 [nit] masksAtNewTimeOfDay nie czeka na hydratacje store, w odroznieniu od endMasksBeforeTheBoard

- **Gdzie:** `scripts/mask-gm.mjs:418-423 vs 409-415` (obszar: spojnosc; pewność: low; stół potrzebny: nie; odczyt: read; źródło: G-voice-4-08)
- **Dowód:** endMasksBeforeTheBoard robi `await maskStore.whenHydrated()` przed iteracja; masksAtNewTimeOfDay iteruje maskStore.entries() od razu. Na swiezym primary (zaraz po przejeciu roli/zaladowaniu) przy zmianie pory dnia mogloby nie zobaczyc wiersza.
- **Scenariusz:** -
- **Skutek:** Teoretyczne: maska nie konczy sie z pora dnia na bardzo swiezym primary (konczy ja potem kolejny advance).
- **Zalecenie:** Dodac await maskStore.whenHydrated().

### CD-423 [nit] diagnoseDespair: import().then bez catch

- **Gdzie:** `scripts/diagnostics.mjs:220-223` (obszar: obsluga bledow; pewność: low; stół potrzebny: nie; odczyt: none; źródło: I-rest-1-06)
- **Dowód:** import("./despair-award.mjs").then(m => { m.readDuality(last) ... }) bez .catch - wyjatek readDuality na nietypowej wiadomosci da unhandled rejection w konsoli; wszedzie indziej w pliku dynamiczne importy maja catch albo try.
- **Scenariusz:** Z czytania kodu; brak proby.
- **Skutek:** Tylko szum w konsoli przy diagnozie; raport i tak zwraca tekst.
- **Zalecenie:** Dodac .catch(err => debug(...)).

### CD-424 [nit] drpgWindow ubiera okno drugi raz na zdarzeniu 'render' i nigdy nie zatrzymuje watchScroll

- **Gdzie:** `scripts/ui-kit.mjs:1338-1361, 1524-1531, 1046-1061` (obszar: zestaw UI / wydajnosc; pewność: low; stół potrzebny: tak; odczyt: read; źródło: I-rest-2-07)
- **Dowód:** Z czytania, bez zrodla v14: listener 'render' dodany w pierwszym callbacku render; jesli ApplicationV2 wysyla zdarzenie 'render' po _onRender tego samego renderu (tak robi _doEvent w v13, z pamieci), dressFrame biegnie dwa razy przy pierwszym rysowaniu. Dressing jest idempotentny (stopka, zakladki, steppery, mode bar), ale wireKit za kazdym razem dokleja nowy listener scroll i ResizeObserver dla .drpg-kit-body i tabel, a zwracana funkcja stop jest wyrzucana (drpgWindow jej nie trzyma), wiec na kazdy render przybywa obserwatorow.
- **Scenariusz:** Okno drpgWindow z keepLive przerysowywane wiele razy - liczba scroll-listenerow na .drpg-kit-body rosnie (do sprawdzenia przy stole).
- **Skutek:** Niewielki narastajacy koszt na dlugo otwartych oknach odswiezanych na zywo.
- **Zalecenie:** Trzymac stop z wireKit na dialogu (jak _kitStop w DrpgApp) i wolac przed ponownym wireKit oraz przy zamknieciu.

