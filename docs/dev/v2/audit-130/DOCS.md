# Audyt tekstów i handbooków - 1.2.130

Zakres: handbooki GM-a i gracza oraz broszura, PL i EN, porównane z kodem, zgodność PL z EN, jakość tekstów UI według
docs/text-style.md i docs/glossary.json, próbka komentarzy w kodzie i notatki wydania. Audyt tylko czytał, na commicie
18aa599c (main, wydanie 1.2.130), 28.11.2026. Moduł, lang/ ani handbooki nie zostały zmienione. Ten sam materiał w formie
do scalenia jest w `DOCS.json`.

## Podsumowanie

Handbooki są w dobrym stanie jak na skalę zmian w 1.2.130 (ok. 450 nowych kluczy EN, ok. 300 zmienionych linii
handbooków). Narzędzia repo (`check.mjs text`, `prose`, `parity`, `dashes` i pełne `check.mjs`, 26 części) są zielone.
PL i EN idą linia w linię bez rozbieżności liczbowych. Prawie wszystkie nowe twierdzenia o motywach, cenach w Class
Trial, rozstrzyganiu Eclipse przed światłami, masce, przejmowaniu kart i oknie Napraw zgadzają się z kodem. Znalazłem 22
rzeczy: 0 blokujących, 2 poważne, 12 drobnych, 8 kosmetycznych. Oba poważne to miejsca, gdzie stary opis przetrwał obok
nowego. Cena Analyze w Class Trial ma odwróconą kolejność w tabeli handbooka GM-a i, co ważniejsze, w podpowiedzi kafla
Analyze, którą widzi gracz (DC-01). Dwa akapity o odrzuconym zabójcy przy świetle przeczą sobie (DC-02). Wśród drobnych
dwa dotyczą zachowania, nie tylko tekstu: blokada wersji testowej D2-13 nie obejmuje przeniesienia szkicu porannej
linii (DC-03), a dock kamer nadal pokazuje Widzowi zabójcę za maską, wbrew handbookowi (DC-06; do sprawdzenia przy stole
z AV). Reguła O19 (gracz nie słyszy o przeglądarkach GM-a) nie ma detektora w lincie i nowe teksty ją łamią (DC-08).
Rejestr faktów handbooka GM-a jest nieaktualny w setkach miejsc (DC-13). Tier 0-1 headless przeszedł tu dokładnie z
liczbami z notatek wydania.

## Co uruchomiono

| Co | Wynik |
| --- | --- |
| `node tools/check.mjs text` | 27 detektorów, 0 problemów ponad baseline (raport: 770 starych odczytów) |
| `node tools/check.mjs prose` | 549/549 |
| `node tools/check.mjs parity` | en 7083, pl 8218 liści, 0 brakujących, 291 rodzin liczby mnogiej |
| `node tools/check.mjs dashes` / całe `check.mjs` | 0 problemów / 26 części zielone |
| `node run-tests.mjs --tier 1` (4 rdzenie) | 2228 testów, 2213 passed, 0 failed, 16 skipped, 0 red, 495 s, zgodnie z notatkami |
| `tools/handbook-facts.mjs check` | gracz 0 i broszura 0 problemów; GM 849 słów kluczowych i 898 miejsc nieaktualnych (DC-13) |
| porównanie liczb PL/EN linia po linii (skrypt w scratchpadzie) | bez rozbieżności merytorycznych |

Trzy części zrobili agenci pomocniczy (handbook GM, handbook gracza i broszura, próbka komentarzy). Każde ich
znalezisko oznaczone tu jako major lub jako dotyczące zachowania sprawdziłem w kodzie sam. Pozostałe przyjąłem z ich
cytatami plik:linia, a kilka ich ocen obniżyłem (np. Report it done z major na minor). Nie sprawdzano niczego na
prawdziwym Foundry ani przy stole. Pozycje z `needsTable: true` to te, których headless nie rozstrzygnie.

## Zalety

- **Narzędzia tekstowe repo są zielone na wydaniu.** check.mjs text (27 detektorów, 0 problemów ponad baseline), prose 549/549, parity (en 7083 kluczy, pl 8218 liści, 0 brakujących form liczby mnogiej w 291 rodzinach), dashes 0 problemów w 804 plikach; pełne check.mjs: 26 części zielone. *Dowód:* node tools/check.mjs text|prose|parity|dashes; node tools/check.mjs (28.11.2026, 18aa599c)

- **Handbooki PL i EN idą linia w linię, liczby się zgadzają.** Wszystkie trzy pary mają tyle samo linii (2577, 1252, 107). Automatyczne porównanie liczb w każdej linii nie znalazło żadnej rozbieżności merytorycznej. Różnice to tylko powtórzone w PL numery wersji albo liczby zapisane słownie. Etykiety przycisków w zmienionych liniach PL zgadzają się z lang/pl.json. *Dowód:* skrypt porównujący liczby linia po linii (scratchpad nums.mjs); agenci od GM i od gracza sprawdzili etykiety PL

- **Nowe cytaty komunikatora w handbooku gracza są dosłowne.** "The request stays open for 2:06.", "A GM is reading your request.", "Withdraw request", "Request withdrawn.", "The page was reloaded, ..." stoją w lang/en.json słowo w słowo, a ich polskie odpowiedniki w pl.json. Czasy 5 min dla Calla i 3 min dla reszty to hopeCallRulingMs 300000 i rulingMs 180000. *Dowód:* player-handbook.en.md:1018; lang/en.json DRPG.Bridge.waitLeft/askRuling/withdraw/settledWithdrawn/settledReloaded; config.mjs rulingMs, hopeCallRulingMs

- **Tabela okna Napraw i przejmowanie karty opisane dokładnie.** Tabela Napraw w handbooku GM-a (sekcja 20.3) ma te same 11 wierszy w tej samej kolejności co REPAIRS, te same etykiety i te same oznaczenia (primary GM). Czas trzymania karty (2 minuty) to claimHoldMs 120000, a etykieta Take over the card i domyślne Anuluj zgadzają się z kodem. *Dowód:* scripts/repair-window.mjs:110-127; config.mjs:548; card-takeover.mjs:158

- **Monokuma Motive i ceny w Class Trial zgodne z config.mjs w większości miejsc.** Koszt 6 Despair, termin 1-10 pór dnia (domyślnie 3), 3 Hope za zaliczenie do maksimum, kolejność ceny akcja -> 1 Sanity -> 1 Hope dla Objection, Analyze i Palm. To samo jest w sekcjach 14.7 i 15 handbooka GM-a, w sekcji 12 handbooka gracza i w broszurze. Wyjątek to DC-01. *Dowód:* config.mjs:3057, 3100-3104, 1587-1593 (PRICE_CHAINS); gm-handbook.en.md:1465, 1521; player-handbook.en.md:888

- **Komentarze o kolejności rozstrzygania Eclipse i o cenie są prawdziwe.** Opis kolejności w eclipse.mjs (rozstrzygnięcie, zasłona tylko na potwierdzonych, czekanie na rzut otwarcia, potem zegar) zgadza się z pętlą ordered. Komentarz WHAT AN INTERRUPTION COSTS w config.mjs zgadza się z PRICE_CHAINS. Komentarz o zwrocie za wygasłe Objection (TRIAL-09) zgadza się z refundLapsedObjection. *Dowód:* eclipse.mjs:463-470, 1038-1047, 1133-1206; config.mjs:1526-1560; trial.mjs:1789-1795

- **Notatki wydania są uczciwe co do tego, czego nie sprawdzono.** Notatki 1.2.130 mówią wprost, że nic nie działało na prawdziwym Foundry ani przy stole, że lokalna bramka nie przeszła części sandboksowych i że lista testów chwiejnych jest znana. Liczby kluczy (en 6639 -> 7083, pl 7734 -> 8218), migracje (morningLineToStore, liftCopyOrigins, oldMotiveGone), ustawienia (motivesEnabled, monokumaMotive, privateNotes) i bridge-table.mjs 1759 linii zgadzają się z drzewem. *Dowód:* .github/release-notes/v1.2.130.md; migrate.mjs:1205-1234; settings.mjs:208, 1186, 3665

- **Rejestr faktów handbooka gracza i broszury jest aktualny.** handbook-facts check: 2874 fakty gracza na 605 jednostkach i 280 faktów broszury na 55 jednostkach, w obu 0 problemów. Inaczej jest z handbookiem GM-a (DC-13). *Dowód:* node tools/handbook-facts.mjs check docs/handbook-facts.player-handbook.en.json --units <split>


## Znaleziska wg wagi


### major (2)


#### DC-01 - Cena Analyze w Class Trial w odwrotnej kolejności: wiersz tabeli w handbooku GM-a i podpowiedź kafla Analyze w UI

- **Gdzie:** `docs/handbooks/gm-handbook.en.md:385` (handbook GM / UI (config.mjs, pl.json)); pewność: high; wymaga stołu: nie
- **Dowód:** Handbook GM EN:385 "there, with no action left, it costs 1 Hope, or 1 Sanity once Hope is gone"; PL:385 "bez akcji Analyze kosztuje tam 1 Hope, a gdy Hope się skończy, 1 Sanity". Podpowiedź kafla, którą widzi gracz: config.mjs:1731-1733 "there, with no action left, you pay Hope, or Sanity once you have none", lang/pl.json:8287 "płacisz Hope, a jeśli nie masz Hope, Sanity". Kod: config.mjs:1587-1593 PRICE_CHAINS.analyze = action -> stress (Sanity) -> hope, price.mjs:162-175 płaci pierwszy możliwy krok. Ten sam handbook ma poprawną kolejność w :1465 i :1521.
- **Jak odtworzyć:** Class Trial, gracz bez akcji z Sanity i Hope: najedź na kafel Analyze (podpowiedź mówi Hope), naciśnij Analyze, zapłacone zostaje 1 Sanity.
- **Skutek:** Gracz czyta w UI, że zapłaci Hope, a traci Sanity. Ostatnia Sanity wprowadza w Breakdown. GM czyta w tabeli to samo co gracz.
- **Propozycja:** EN handbook: "there, with no action left, it costs 1 Sanity, or 1 Hope once no Sanity is left"; PL: "bez akcji Analyze kosztuje tam 1 Sanity, a gdy Sanity się skończy, 1 Hope". Hint EN: "... there, with no action left, you pay 1 Sanity, or 1 Hope once you have no Sanity."; PL: "... a gdy nie masz tam już akcji, płacisz 1 Sanity, a jeśli nie masz Sanity, 1 Hope." Najlepiej z placeholderami (O5).


#### DC-02 - Dwa akapity sekcji 13 handbooka GM-a przeczą sobie w sprawie ukrywania odrzuconego zabójcy (D2-28)

- **Gdzie:** `docs/handbooks/gm-handbook.en.md:1196` (handbook GM); pewność: high; wymaga stołu: nie
- **Dowód:** EN:1196 "a killer the lights refuse for another reason - your refusal, or another murder opened first - is shown again at once" (PL:1196 tak samo). EN:1157 "A refused killer is never hidden." Kod: eclipse.mjs:454-479 "A refused killer is never veiled", veilConfirmed zasłania tylko potwierdzonych. Wyniki second i refused (eclipse.mjs:1171-1187) zwracają akcję i nikogo nie zasłaniają. Zasłonę zdejmuje się tylko przy odmowie w chwili otwarcia (eclipse.mjs:1196-1201). Linia 1196 opisuje zachowanie z 1.2.129.
- **Jak odtworzyć:** Czytanie: sekcja 12 (linia 1157) i sekcja 13.1 (linia 1196) jedna po drugiej.
- **Skutek:** GM może się spodziewać, że odrzucony zabójca na chwilę zniknie z mapy. Akurat to D2-28 miało usunąć.
- **Propozycja:** EN: "a killer who stands alone or with witnesses, or whom you or an earlier declaration refuse, is never hidden; one refused at the open itself (an incident opened or a death was recorded meanwhile) is shown again at once." PL: "zabójca, który stoi sam albo przy świadkach, albo którego odrzucasz ty lub wcześniejsze zgłoszenie, nie jest ukrywany wcale; zabójca odrzucony dopiero przy samym otwarciu (bo w międzyczasie otwarto incydent albo zapisano śmierć) od razu znów jest widoczny."


### minor (12)


#### DC-03 - Blokada wersji testowej D2-13 nie obejmuje przeniesienia szkicu porannej linii (liftMorningDraft przy hydracji)

- **Gdzie:** `scripts/gm-stores.mjs:2161` (komentarz w kodzie / notatki wydania); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz migrate.mjs:2004-2006: klauzule T2 i T5 przechodzą przez jedną bramkę na wejściu, "A skipped pass writes nothing". Notatki wydania: test build "migrates no data in a world whose id or title has no qa". Kod gm-stores.mjs:2161-2162: onGmStoresHydrated(() => { if (game.user?.isGM) import("./migrate.mjs").then(m => m.liftMorningDraft()) }). Ta sama funkcja jest ciałem klauzuli morningLineToStore (migrate.mjs:1215), ale tutaj nikt nie woła migrationGate (migrate.mjs:2011), a liftMorningDraft (migrate.mjs:1288-1306) jej nie sprawdza.
- **Jak odtworzyć:** Wersja 1.9.x albo z sufiksem -qa, świat bez "qa" w id i tytule, GM z niepustym morningLineDraft z 1.2.129: po załadowaniu szkic trafia do magazynu morningLine, a ustawienie klienta zostaje wyczyszczone, mimo komunikatu, że migracja jest pominięta.
- **Skutek:** Skutek jest mały: jedna linia tekstu na GM-a, która po powrocie do 1.2.129 nie wróci do ustawienia klienta. Łamie to jednak zapisaną gwarancję D2-13 i komentarz.
- **Propozycja:** W kodzie: w gm-stores.mjs:2161 sprawdzać migrationGate() przed liftMorningDraft (albo zrobić to w samej liftMorningDraft). Jeśli wyjątek ma zostać, dopisać go do komentarza migrate.mjs:2004 i do notatek. Przy okazji ujednolicić sprzeczne opisy, gdzie biegnie klauzula: gm-stores.mjs:2157 mówi "on the primary alone", migrate.mjs:1211-1213 mówi "Not the primary's alone". Prawda: automatyczny przebieg tylko na primary (migrate.mjs:1941), ręczny na dowolnym GM-ie, przeniesienie przy hydracji na każdym GM-ie.


#### DC-04 - Przycisk zgłoszenia celu w EN nazywa się Report done, a nie Report it done

- **Gdzie:** `docs/handbooks/player-handbook.en.md:557` (handbook gracza / handbook GM (EN)); pewność: high; wymaga stołu: nie
- **Dowód:** player-handbook.en.md:557 "press **Report it done** under it"; gm-handbook.en.md:740 "they press **Report it done** on the Personal tab". lang/en.json DRPG.Motives.report = "Report done", tytuł okna "Report done: {what}" (rysuje motives-ui.mjs:79). PL "Zgłoś realizację" jest zgodne z pl.json.
- **Jak odtworzyć:** Zakładka Personal na arkuszu gracza z nadanym celem: przycisk ma napis Report done.
- **Skutek:** Gracz szuka przycisku o innej nazwie. Kłopot niewielki, ale handbook podaje to pogrubieniem jako dokładną etykietę.
- **Propozycja:** EN w obu handbookach: "**Report done**". PL bez zmian.


#### DC-05 - Akapit o My notes wstawiony w środek zdania o szablonie notatki (EN i PL)

- **Gdzie:** `docs/handbooks/player-handbook.en.md:1022` (handbook gracza (EN i PL)); pewność: high; wymaga stołu: nie
- **Dowód:** EN:1022 "... The template asks 7 questions: Since 1.2.130 your own messenger window has a third tab, **My notes**, ... It holds as much as the Note." Zaraz potem idzie lista 7 pytań ("- whether you plan to kill and how, ..."). PL:1022 "Szablon zadaje 7 pytań: Od 1.2.130 twoje okno komunikatora ma trzecią zakładkę, **Moje notatki**, ..." i ta sama lista.
- **Jak odtworzyć:** Czytanie sekcji 14 handbooka gracza (wersja wyrenderowana też).
- **Skutek:** Lista pytań szablonu Notatki wygląda jak lista o My notes. Gracz może pomyśleć, że prywatna notatka ma szablon albo że GM-owie ją czytają.
- **Propozycja:** Zakończyć akapit o Notatce na "The template asks 7 questions:" + lista + TIP, a akapit o My notes przenieść za TIP jako osobny akapit. Tak samo w PL ("Szablon zadaje 7 pytań:" + lista; potem "Od 1.2.130 twoje okno komunikatora ma trzecią zakładkę, **Moje notatki** ...").


#### DC-06 - Widz (także martwy uczeń) nadal widzi przez maskę zabójcy w docku kamer, choć handbook mówi, że nie

- **Gdzie:** `scripts/camera-view.mjs:212` (handbook gracza vs kod (camera-view.mjs) / komentarz); pewność: medium; wymaga stołu: tak
- **Dowód:** player-handbook.en.md:751 "A GM sees who it is; a Spectator, a dead student among them, does not (since 1.2.130)" (PL:751 tak samo). Na mapie zgodne: drawMaskName tylko u GM-a (mask-gm.mjs:839-845). Dock: camera-view.mjs:212-216 "if (!actor || spectator()) return false;", więc u Widza podpis nie zmienia się na "?". Komentarz camera-view.mjs:207-209 dalej mówi "A Spectator sees through it ... the GM handbook says the Spectators see the name". Tier 1 R8280 to sprawdza.
- **Jak odtworzyć:** Wymaga stołu z AV: maska zabójcy po krytyku/Hope, gracz-Widz z dockiem kamer, w którym jest kafel zabójcy. Nie wiadomo, czy kafel zabójcy w ogóle trafia do docka Widza (zabójca siedzi we własnym cichym pokoju głosowym).
- **Skutek:** Gdyby kafel się pokazał, martwy gracz poznałby zabójcę ukrytego za "?". D2 chciało właśnie tego uniknąć.
- **Propozycja:** Raczej w kodzie: usunąć wyjątek spectator() w maskRuleOf, poprawić komentarz i R8280. Jeśli wyjątek ma zostać, dopisać w handbooku: "(the camera dock may still show the name)" / "(dock kamer może jeszcze pokazać imię)".


#### DC-07 - Zamknięcie okna Objection nigdy nie zwraca ceny, a handbook gracza mówi, że może

- **Gdzie:** `docs/handbooks/player-handbook.en.md:907` (handbook gracza (EN i PL)); pewność: medium; wymaga stołu: nie
- **Dowód:** EN:907 "Close the window or let the time run out, and the Objection is withdrawn, its card says so, and what you paid is not given back - unless no GM could take your bullet ...: then it comes back". Z gramatyki wynika, że "unless" dotyczy też zamknięcia okna. Kod: zwrot tylko przy wygaśnięciu czasu (trial-floor.mjs:1856-1859 lapseRefundDue -> refundLapsedObjection, komentarz "Every other lapse, the withdrawal and the Overrule give nothing back"; trial.mjs:1794). Broszura (linia 103) mówi to poprawnie.
- **Jak odtworzyć:** Objection, GM przeładowuje stronę w trakcie wyboru, gracz zamyka okno: koszt nie wraca. Gdyby gracz poczekał 30 s, koszt by wrócił.
- **Skutek:** Gracz, który zamknie okno, tracąc nadzieję na GM-a, traci koszt, którego by nie stracił, czekając.
- **Propozycja:** EN: "... and what you paid is not given back. If the time runs out because no GM could take your bullet (the GM reloaded or lost the connection while you chose), it comes back, and you are told what; closing the window yourself keeps it spent." PL: "... a koszt nie wraca. Jeśli czas minie, bo żaden GM nie mógł przyjąć twojego Truth Bulletu (GM przeładował stronę albo stracił połączenie), koszt wraca, a ty dostajesz wiadomość, co odzyskujesz; samo zamknięcie okna zostawia go wydanym."


#### DC-08 - Teksty dla gracza mówią o przeglądarce głównego GM-a, a reguła O19 tego zabrania; lint O19 nie sprawdza

- **Gdzie:** `lang/en.json DRPG.Trial.objectionSpeakersFresh` (UI (lang) i handbook gracza / text-style); pewność: medium; wymaga stołu: nie
- **Dowód:** text-style.md:143 O19: tekst dla gracza "never says which browser or client checks, stores or plays a step, that a GM must be connected, or what happens when a GM leaves". Nowe w 1.2.130 teksty dla gracza: DRPG.Trial.objectionSpeakersFresh "Who has spoken is heard by the primary GM's browser, and when the primary changes it starts over." (PL "Kto mówił, słyszy przeglądarka głównego GM-a; gdy główny się zmienia, zaczyna od nowa."), DRPG.Trial.objectionAimedElsewhere "the target is chosen from what the primary GM hears". Handbook gracza: :907 "Who has spoken is heard on the primary GM's browser", :872 "If the GM's browser does not answer an Observe or Analyze". scripts/tests-text.mjs nie ma detektora O19 (grep O19 bez trafień). DRPG.Observe.unresolved / Analyze.unresolved ("The GM's browser did not answer") to odmowy w danej chwili. O19 na takie pozwala, choć słowo przeglądarka i tak jest tam zbędne.
- **Jak odtworzyć:** Class Trial zaraz po zmianie głównego GM-a: przycisk OBJECTION! pokazuje objectionSpeakersFresh.
- **Skutek:** Gracz bez wiedzy technicznej nie wie, co zrobić z informacją o przeglądarce głównego GM-a. Do tego właściciel wprost tego zakazał (B01a).
- **Propozycja:** objectionSpeakersFresh EN: "Nobody has spoken since the GM's connection changed. Wait until somebody speaks." PL: "Od zmiany połączenia GM-a nikt jeszcze nie mówił. Poczekaj, aż ktoś się odezwie." objectionAimedElsewhere EN: "The Objection went to {target}, who spoke last." PL: "Objection trafiło w {target}: ta osoba mówiła ostatnia." W handbooku przenieść zdania o przeglądarce głównego GM-a do dodatku 17. Rozważyć detektor O19 (słowa browser/przeglądarka, primary/główny w kluczach z czytelnikiem gracz).


#### DC-09 - Błąd odmiany: "{n} uczniów dostaje" w formie few

- **Gdzie:** `lang/pl.json DRPG.Motives.levelUpGiven.few` (UI (pl.json)); pewność: high; wymaga stołu: nie
- **Dowód:** pl.json DRPG.Motives.levelUpGiven.few = "{n} uczniów dostaje Level Up za cele." Dla 2-4 to daje "3 uczniów dostaje", a poprawnie jest "3 uczniowie dostają". Forma many ("{n} uczniów dostaje") jest dobra.
- **Jak odtworzyć:** Po werdykcie zaznacz 2-4 uczniów w oknie Kto zrealizował wszystkie cele? i daj Level Upy.
- **Skutek:** Widoczny błąd gramatyczny w komunikacie dla GM-a.
- **Propozycja:** few: "{n} uczniowie dostają Level Up za cele."


#### DC-10 - Tabela kafli panelu GM-a nie wymienia nowego kafla Motives/Cele

- **Gdzie:** `docs/handbooks/gm-handbook.en.md:271` (handbook GM (EN i PL)); pewność: high; wymaga stołu: nie
- **Dowód:** EN:271 "| Right now (always open) | **Students**, **Projects**, **Sound**, **Announcement** (section 8) |" (PL tak samo). Kod: gm-panel.mjs:241-243 dodaje announce, a po nim motivesTile() w sekcji now; jest on wyszarzony przy wyłączonym przełączniku (gm-panel.mjs:524-531). Sekcja 8.1 (:740) nazywa Motives kaflem panelu.
- **Jak odtworzyć:** Otwórz panel GM-a: w części Right now jest kafel Motives.
- **Skutek:** GM nie dowie się z mapy panelu, gdzie są cele.
- **Propozycja:** EN: "... **Announcement** (section 8), **Motives** (section 8.1; greyed while *Players' motives* is off) |"; PL: "... **Ogłoszenie** (sekcja 8), **Cele** (sekcja 8.1; wyszarzony, gdy *Cele graczy* są wyłączone) |".


#### DC-11 - Handbook GM-a odsyła do prawego kliknięcia na liście graczy Foundry, którą moduł ukrywa

- **Gdzie:** `docs/handbooks/gm-handbook.en.md:548` (handbook GM (EN i PL)); pewność: medium; wymaga stołu: tak
- **Dowód:** EN:548 "A right-click on a player in Foundry's Players list, or a notice's **Open the conversation**, opens the same window on that player". styles/danganronpa.css:14135-14138 "#players .players-list, #players #players-inactive { display: none !important; }". Ten sam handbook w :245 (nowe w 1.2.130) pisze "the module hides Foundry's own players list, for GMs too".
- **Jak odtworzyć:** Jako GM spróbuj kliknąć prawym przyciskiem gracza na liście Foundry: listy nie widać.
- **Skutek:** Martwa wskazówka. Zostaje druga droga (powiadomienie).
- **Propozycja:** EN: "A notice's **Open the conversation** opens the same window on that player." PL: "**Otwórz rozmowę** w powiadomieniu otwiera to samo okno na tym graczu." (albo dopisać inną drogę, jeśli istnieje).


#### DC-12 - "Next chapter" to nie przycisk; karta nowego rozdziału przychodzi tylko przy zaznaczonej opcji przejścia

- **Gdzie:** `docs/handbooks/player-handbook.en.md:1004` (handbook gracza (EN i PL)); pewność: high; wymaga stołu: nie
- **Dowód:** EN:1004 "when the GM ends the chapter with Next chapter, everyone gets one card" (PL "z Następnym rozdziałem"). Kod: okno to End the chapter (DRPG.Chapter.endTitle), opcja "Move to chapter {to} (from {from})" (optNextChapter). Karta idzie tylko przy niej: chapter.mjs:903 "if (!choices.nextChapter || failed.includes(\"clock\")) return null;". Tytuł karty to "Chapter {chapter} begins".
- **Jak odtworzyć:** End the chapter bez zaznaczonej opcji Move to chapter: karty nie ma.
- **Skutek:** Gracz czeka na kartę, która nie przyjdzie, albo szuka nieistniejącej nazwy.
- **Propozycja:** EN: "Since 1.2.130, when the GM ends the chapter and moves the class to the next one, everyone gets one card, *Chapter N begins*, of what starts over and what stays: ..." PL: "Od 1.2.130, gdy GM kończy rozdział i przenosi klasę do następnego, wszyscy dostają jedną kartę, *Zaczyna się rozdział N*, o tym, co zaczyna się od nowa, a co zostaje: ..."


#### DC-13 - Rejestr faktów handbooka GM-a (handbook-facts) jest nieaktualny w setkach miejsc, a CI tego nie sprawdza

- **Gdzie:** `docs/handbook-facts.gm-handbook.en.json` (narzędzia dokumentacji); pewność: high; wymaga stołu: nie
- **Dowód:** node tools/handbook-facts.mjs check docs/handbook-facts.gm-handbook.en.json --units <split gm-handbook.en.md>: 849 faktów, których słowo kluczowe nie stoi już w jednostce, i 898 z nieaktualnym miejscem (linią). Około 99 fraz nie ma już nigdzie w handbooku (np. "The GM's pointer is private (recommended)", "Hide the GMs' cursor", "keeps one size whatever it holds"), co pokazuje, że treść się zmieniła, a fakty nie. Dla handbooka gracza i broszury ta sama komenda daje 0 problemów. tools/check.mjs:1579-1600 sprawdza tylko samo cięcie (split) i zgodność identyfikatorów PL, a nie fakty.
- **Jak odtworzyć:** Polecenia jak wyżej (split do pliku, potem check).
- **Skutek:** Kto użyje rejestru do audytu albo do porównania PL, dostanie fałszywe fakty o handbooku GM-a. Dla stołu bez znaczenia.
- **Propozycja:** Przeliczyć fakty handbooka GM-a (tak jak dla gracza) albo oznaczyć plik jako przestarzały. Rozważyć dodanie check faktów do tools/check.mjs text.


#### DC-14 - Komentarze w plikach 1.2.130, które przestały pasować do kodu (grupa)

- **Gdzie:** `scripts/eclipse.mjs:507` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** (a) eclipse.mjs:507-509 "the branch for advance: false, which nothing in the game takes", a tymczasem eclipse.mjs:533-535 i boundary.mjs:126 "return endEclipse({ advance: false })" (End without advancing). (b) settings.mjs:790-800 i :2917 opisują stare ustawienie motive jako żywe ("The motive Monokuma is running right now ... the timer is how a motive ends early"), a settings.mjs:1183-1184 mówi, że czyta je już tylko migracja i reset sezonu. (c) motives-ui.mjs:235-236 "rules once on the primary; a second press, or a press on another GM's copy, is refused", ale motives.mjs:339-340 odrzuca tylko status done. Po Odmów innego GM-a Zalicz na drugiej kopii karty przechodzi i daje 3 Hope. Według handbooka (8.1: można zaliczyć bez zgłoszenia) to raczej zamierzone, więc błędny jest komentarz. (d) camera-view.mjs:207-209, zob. DC-06.
- **Jak odtworzyć:** Czytanie wskazanych miejsc.
- **Skutek:** Następna osoba w kodzie oprze się na fałszywym opisie. CLAUDE.md sam mówi, że taki komentarz jest gorszy niż żaden.
- **Propozycja:** (a) "... which in 1.2.x before E17 nothing took (now End without advancing and endEclipse({ advance: false }))". (b) "The pre-2.0 motive (retired, D2-24 #9); read only by migrate.mjs oldMotiveGone and the season reset." (c) "... refused there once the motive is passed; after a Refuse, another GM's Pass still passes it."


### nit (8)


#### DC-15 - Notatki wydania: przycisk to Throw for the player, nie Roll for the player; liczby linii bridge-asks.mjs nieaktualne

- **Gdzie:** `.github/release-notes/v1.2.130.md:35` (notatki wydania / komentarze); pewność: high; wymaga stołu: nie
- **Dowód:** Notatki :35 i :42 "Roll for the player". lang/en.json:3158 throwForPlayer = "Throw for the player", a handbook GM-a :1157 i :1181 też pisze Throw for the player. Notatki "bridge-asks.mjs (1547)" i tools/check.mjs:1964 "1547 after the 1.2.130 assembly", a wc -l daje 1550. Podobnie w komentarzach: ask-withdraw.mjs:12 (call-gm 1493, bridge-asks 1494; dziś 1495 i 1550), verdict-claim.mjs:7 (verdict.mjs "at the 1500 lines"; dziś 1510).
- **Jak odtworzyć:** wc -l scripts/bridge-asks.mjs; grep w notatkach.
- **Skutek:** Drobna niespójność. Notatki są generowane do CHANGELOG i zostają na stałe.
- **Propozycja:** W notatkach "Throw for the player". W check.mjs:1964 1550. Liczby linii w komentarzach z datą ("on 28.11.2026, before the assembly").


#### DC-16 - Cytat "Answered by GM ..." nie jest dosłowny: karta wstawia nazwę konta GM-a

- **Gdzie:** `docs/handbooks/player-handbook.en.md:1018` (handbook gracza (EN i PL)); pewność: high; wymaga stołu: nie
- **Dowód:** EN:1018 trzy razy "Answered by GM, but nothing confirms that the answer arrived." / "Answered by GM.". lang/en.json:5356, 5364: "Answered by {name}.", "Answered by {name}, but nothing confirms ...", a name to game.user.name GM-a (messenger-app.mjs:1246, call-gm.mjs:736). PL "GM odpowiada, ..." przy "{name} odpowiada, ...".
- **Jak odtworzyć:** Odpowiedź GM-a o koncie "Kasia": karta mówi "Answered by Kasia.".
- **Skutek:** Gracz nie rozpozna komunikatu, jeśli szuka dosłownie tego tekstu.
- **Propozycja:** EN: "Answered by *the GM's name*, but nothing confirms ...". PL: "*imię GM-a* odpowiada, ale ...".


#### DC-17 - Etykiety w handbooku GM-a: Withdraw i +1

- **Gdzie:** `docs/handbooks/gm-handbook.en.md:542` (handbook GM (EN i PL)); pewność: high; wymaga stołu: nie
- **Dowód:** EN:542 "with **Withdraw**", a przycisk to DRPG.Motive.withdraw "Withdraw Monokuma Motive" (PL "Wycofaj Monokuma Motive"). EN:377 "**+1** in the student's Actions cell", a to przycisk-ikona z plusem (gm-students.mjs:281-287, fa-plus). Tekst +1 action above the maximum... jest tylko podpowiedzią i nazwą dostępną.
- **Jak odtworzyć:** Okno Killing game rules z Monokuma Motive; okno Uczniowie, kolumna Akcje.
- **Skutek:** Małe: GM szuka napisu, który wygląda inaczej.
- **Propozycja:** EN: "**Withdraw Monokuma Motive**"; "the plus button in the student's Actions cell (tooltip *+1 action above the maximum, until this time of day ends*)". PL: "**Wycofaj Monokuma Motive**"; "przycisk z plusem w komórce Akcje ucznia (podpowiedź *+1 akcja ponad maksimum, do końca tej pory dnia*)".


#### DC-18 - Motywy: brakujące zastrzeżenia (Final Trial, Monokuma Motive w mocy przy werdykcie, mniej Hope przy zaciemnieniu, odliczanie tylko z terminem)

- **Gdzie:** `docs/handbooks/player-handbook.en.md:559` (handbook gracza i GM (EN i PL)); pewność: high; wymaga stołu: nie
- **Dowód:** Pytanie o Level Up jest tylko po werdykcie Class Trial, nie Final Trial (motives-ui.mjs:468-471). Monokuma Motive, który obowiązuje w chwili werdyktu, liczy się jako niezaliczony (motives.mjs levelUpReading). Zaliczenie celu może dać mniej niż 3 Hope pod blokadą Hope zaciemnienia Despair (motives.mjs:398-400). Tabela Despair Calls (player-handbook.en.md:584) pisze "A countdown sits on the Event panel", a odliczanie jest tylko przy terminie (events.mjs:102-104).
- **Jak odtworzyć:** Czytanie wskazanych funkcji.
- **Skutek:** Nieporozumienia przy pierwszym rozdziale z motywami, bez utraty danych.
- **Propozycja:** Player EN :559 dopisać: "A Monokuma Motive still in force at the verdict counts as not done yet. The Final Trial gives no motive Level Up." PL: "Monokuma Motive, który jeszcze obowiązuje w chwili werdyktu, liczy się jako niezrealizowany. Final Trial nie daje Level Upu za cele." :584 EN "With a deadline, a countdown sits on the Event panel" / PL "Gdy ma termin, odliczanie wisi na panelu zdarzeń". GM :740 dopisać "(under the Despair darkening it may land less; the card says how much)" / "(przy zaciemnieniu Despair może trafić mniej; karta mówi ile)".


#### DC-19 - Spójność słów w nowych tekstach motywów: Refuse/rejected, cel/Motive, rodzaj męski wobec gracza

- **Gdzie:** `lang/en.json DRPG.Motives.reject` (UI (en.json, pl.json) wg text-style O14 i glossary); pewność: medium; wymaga stołu: nie
- **Dowód:** EN: przycisk "Refuse" (glossary refuse), ale stan "rejected", "Your report of your {what} was rejected", "{gm} rejected ...". O14: jedna nazwa na mechanikę. PL: "Odmów" (zgodnie z glossary), ale "odrzucony", "Twoje zgłoszenie odrzucono"; glossary zakazuje w UI "Odrzuć" jako etykiety. PL miesza "cel" (Motives.title "Cele", "Edytuj cele") z angielskimi nazwami Personal/Relationship/Monokuma Motive (glossary), np. "Zaliczono twój cel: Personal Motive"; w glossary nie ma hasła dla zbiorczego "cele". PL Motives.reportLabel "Co zrobiłeś?" zakłada mężczyznę, choć w pl.json takie formy są prawie nieobecne (2 trafienia "łeś"), a placeholder obok mówi neutralnie "co zrobiła twoja postać". Handbook EN :555 "(the Biography tab)" a PL "(dawna zakładka Biografia)"; kod zmienia nazwę zakładki Biography Daggerheart na Personal (motives-ui.mjs:144-156), więc PL jest dokładniejszy.
- **Jak odtworzyć:** Czytanie lang/*.json DRPG.Motives.*.
- **Skutek:** Drobna niespójność. Gracz widzi Refuse na karcie GM-a i rejected u siebie.
- **Propozycja:** EN: stan "refused", "Your report of your {what} was refused.", "{gm} refused ...". PL: "odmówiono zaliczenia" / stan "bez zaliczenia". Dodać hasło glossary "cele" (zbiorczo) albo konsekwentnie "Motive". Motives.reportLabel PL: "Co zrobiła twoja postać?". Handbook EN :555 "(Daggerheart's Biography tab, renamed)".


#### DC-20 - Okno Napraw: kalki i niejasne etykiety

- **Gdzie:** `lang/en.json DRPG.Repair.fog.stood` (UI (en.json, pl.json)); pewność: medium; wymaga stołu: nie
- **Dowód:** Repair.fog.stood EN "The fog stood down here, or waits for a reveal to end" / PL "Mgła tutaj nie stoi albo czeka na koniec odsłaniania" ("stood down" to żargon, a PL to dosłowna kalka). Repair.intro "the console stays the second road" / "konsola zostaje drugą drogą". Repair.chapterFinish.button "Finish the chapter's end" / "Dokończ koniec rozdziału", Repair.chapterDrop.button "Drop the rest of the end" / "Porzuć resztę końca". Repair.voiceRoomsNoLiveKit "no voice rooms to turn" (brak off/on). Repair.music.does PL "Pyta muzykę od nowa".
- **Jak odtworzyć:** Panel GM-a -> Diagnostics -> Repairs.
- **Skutek:** Okno jest dla GM-a w stresie (coś utknęło). Niejasna etykieta spowalnia, ale nie szkodzi.
- **Propozycja:** fog.stood EN "The fog is off on this screen, or waits for a reveal to end; game.drpg.diagnoseFog() says which." PL "Mgła jest tu wyłączona albo czeka na koniec odsłaniania; game.drpg.diagnoseFog() powie, które z tych dwóch." intro EN "... you can also run each from the console." PL "... każdą można też uruchomić z konsoli." chapterFinish EN "Finish ending the chapter" PL "Dokończ zamykanie rozdziału"; chapterDrop EN "Abandon the rest of the chapter's end" PL "Porzuć resztę zamykania rozdziału". noLiveKit EN "... so there are no voice rooms to switch." Music PL "Ustala od nowa, jaka muzyka pasuje do chwili, i ją gra ...".


#### DC-21 - Kolejność zdarzeń przy utracie sieci podana jako fakt, choć niezmierzona

- **Gdzie:** `docs/handbooks/player-handbook.en.md:1097` (handbook gracza (EN i PL)); pewność: medium; wymaga stołu: tak
- **Dowód:** EN:1097 "a few seconds after the connection drops, the voice tile says **No connection to the game server**, and Foundry reloads the page soon after". voice-tile.mjs:2248-2258 reaguje na game.socket disconnect, a jego nagłówek mówi, że kolejność względem przeładowania Foundry "is not read in v14's source: LIVE-E134-04". Dodatek 17.17 (:1251) mówi to uczciwie: "has not been tried at a table yet".
- **Jak odtworzyć:** Wymaga prawdziwego serwera.
- **Skutek:** Małe. Gracz może nie zobaczyć komunikatu przed przeładowaniem.
- **Propozycja:** EN: "when the connection drops, the voice tile should say ... (not yet tried at a table)". PL: "gdy połączenie zniknie, kafel głosu powinien pokazać ... (jeszcze nie sprawdzone przy stole)".


#### DC-22 - Drobne komentarze: zła nazwa reguły, bajty zamiast znaków, daty decyzji, martwe odwołania

- **Gdzie:** `scripts/motives.mjs:29` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** motives.mjs:29 i rules.mjs:72 "the rule motives" w world-secrets.mjs, a reguła nazywa się monokumaMotive (world-secrets.mjs:156). motives.mjs:218 "cap ... in characters", a kod mierzy bajty (Blob.size > MOTIVES.maxBytes, config.mjs:3109-3115). mask-gm.mjs:37 i :467 datują D2-06 i D2-07 na 26.11.2026, a DECISIONS.md podaje 24.11.2026; cytat przypisany D2-07 to rekomendacja MURDER-01, którą D2-07 przyjęła. motives.mjs:590 "(#11)", a SPEC-MOTIVES.md ma 9 odpowiedzi. mask-gm.mjs:921 "as the Spectator's above" odsyła do import(), którego już nie ma. Setting hint motivesEnabled ("Each living student gets a Personal and a Relationship Motive each chapter") sugeruje automat, a cele wpisuje GM.
- **Jak odtworzyć:** Czytanie wskazanych miejsc.
- **Skutek:** Kosmetyka. Wprowadza w błąd przy szukaniu.
- **Propozycja:** Poprawić nazwy i daty jak wyżej. Hint EN "A GM can give each living student a Personal and a Relationship Motive each chapter ..."; PL analogicznie.

## Czego nie sprawdzono

- Handbooki poza zmianami 1.2.130 tylko wyrywkowo (porównanie liczb PL/EN objęło całość, porównanie z kodem głównie
  linie zmienione od bc0269d0).
- Komentarze tylko w próbce plików 1.2.130 (motywy, cena, Eclipse, maska, primary GM, prośby, ogłoszenia, Naprawy,
  migracje). Pliki testów tier (ponad 5000 linii) pominięte.
- Teksty UI: przeczytane wszystkie nowe i zmienione klucze 1.2.130 z grup Motive(s), Price, Messenger, Note, Announce,
  Murder, Eclipse, Bridge, Trial, Voice, Body, Calls, Analyze, Observe, Repair, Panel, Chapter, Clock, Season oraz formy
  few/many. Starsze teksty nie były czytane.
