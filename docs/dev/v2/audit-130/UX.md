# Audyt 1.2.130 - wygląd, UX i UI

Wersja 1.2.130, commit `18aa599c` (main), 28.11.2026. Tylko odczyt modułu; jedyny zapis to ten raport i `UX.json`
obok (pełne opisy każdego znaleziska: gdzie, dowód, jak powtórzyć, skutek, zalecenie). Dwa przejścia: pierwsze
(UX-01..UX-11) z renderu okien i odczytu kodu, drugie (UX-12..UX-93) po doprecyzowaniu, że przegląd ma objąć
całość: każde okno, kartę czatu i panel, oba motywy, obie rozdzielczości i każdy przepływ.

## Podsumowanie

Moduł wygląda spójnie i dojrzale. Witraż Stained Glass składa się bez błędów w 1920x1080 i 2560x1440, każde ze 118
przechwyconych okien mieści się na ekranie w obu motywach, a 103 unikalne karty czatu z pięciu pełnych przepływów
nie wychodzą poza swoją szerokość ani razu w 824 pomiarach. Okna dzielą jeden układ przycisków, czekanie na GM-a ma
odliczanie i Withdraw, decyzje drugiego GM-a są jawne (Take over), a okna nieodwracalnych kroków (śmierć, werdykt,
koniec rozdziału, odkrycie ciała) mają bezpieczne przyciski domyślne. Najpoważniejsze problemy to dwa okna nowe w
1.2.130, które ucinają swoją tabelę: **Repairs** nie pokazuje żadnego z 11 przycisków (UX-01), a **Uczniowie** ukrywa
kolumny Microphone i Motives (UX-02). Drugie przejście nie znalazło nic ważniejszego od nich. Znalazło za to dużo
drobnych tarć w przepływach. Tak samo powtarza się kilka wzorców:
- akcje bez potwierdzenia albo z zamknięciem okna, które coś robi (Pass celu, Close and count, Findings Delete,
  Escape w opisie znaleziska, kolejka Level Upów, okno celów po werdykcie);
- okno zamyka się przed walidacją i gubi wpisane dane (reset sezonu, formularz projektu, ogłoszenie, realizacja sprawy);
- jedna rzecz ma kilka nazw (odmowa, ruch zegara, Stage 6, komunikator);
- treść EN i PL tych samych kluczy się rozjeżdża;
- dostępność klawiatury i czytnika ekranu ma luki (zakładki bez strzałek, liczniki nieprzeczytanych, powody tylko w `title`).

Razem: **0 blocker, 2 major, 65 minor, 26 nit** (93). Znaleziska wyglądu są mierzone bez arkusza Foundry, więc mają
dopisek "do sprawdzenia przy stole" (`needsTable`).

## Jak mierzyłem

- **Okna:** sonda `audit/harness/probes/08-capture-windows.mjs` z `DRPG_CAPTURE_OUT` do katalogu tymczasowego (EN
  i PL), 112 z 113 okien (bez `action-palm`), oraz jej kopia z sześcioma oknami 1.2.130 (Announcement, Repairs,
  Motives x2, komunikator GM-a i gracza). Każde okno w `audit/style-harness.html?w=<id>&fit=1` w Chromium, 1920x1080
  (`--drpg-sg-scale 0.85`, `--drpg-ui-scale 0.75` wg `styles/stained-glass.css:203`) i 2560x1440 (1 i 1), oba
  motywy. Mierzyłem prostokąt okna wobec ekranu, szerokość treści wobec ciała okna, tekst ucięty, najmniejszą
  czcionkę i cele kliknięć poniżej 24 px. Zrzuty: 448 EN, 32 nowych okien, 120 PL.
- **Szerokość na prawdziwym ekranie:** symulacja `fitKitWidth` / `windowWidthFor` (limit 1400 px) dla Uczniów i Repairs.
- **Karty czatu:** pięć pełnych scenariuszy harnessu (40-flow dzień, 10-murder, 62-investigation, 63-class-trial,
  65-season) uruchomionych przez tymczasowy wrapper, który na końcu zrzucił karty widoczne dla GM-a, p1 i p2 oraz
  okna komunikatora. 103 unikalne karty narysowane z CSS modułu w szerokości 320 i 480 px, oba motywy, obie skale:
  824 pomiary. Wrapper i kopia sondy były niecommitowane i są usunięte.
- **Pozostały render:** arkusz postaci (`?sheet=1`, `?sheet=parts` w stanach zwykły, pipsy, cudzy, martwy, Monocub,
  NPC, PL), galeria kitu (`?kit=1`, EN i PL), `pack-harness.html`, `glass-harness.html` (GM, gracz, gracz z kartą,
  Legacy) i `node audit/glass-sweep.mjs` (w 1920x1080 i 2560x1440 wszystko ok).
- **Kod:** 167 plików `scripts/` rysujących UI i 7 arkuszy podzieliłem na 9 domen według przepływów, każdą
  przejrzał osobny agent. Tezy, które trafiły do raportu, sprawdzałem potem sam w kodzie tam, gdzie się dało. W polu
  `evidence` JSON-u jest oznaczenie: "[zweryfikowane ponownie ...]" albo "[... sprawdzone tylko przez agenta domeny]".
- `node tools/check.mjs contrast tooltips icons glyphs text css` - wszystkie zielone.

Zastrzeżenie: nie ma tu arkusza Foundry ani Font Awesome, a nagłówek okna rysuje style-harness. Liczby z jsdom nie
są dowodem wyglądu.

## Zalety

1. **Witraż (Stained Glass) składa się poprawnie w obu docelowych rozdzielczościach** Krzywa kawałków tnie ekran bez nakładania się, dziur i wyjść poza kraj; pięć przycisków w rogu na swoich miejscach, stos powiadomień, zegar i kafelek pokoju mieszczą się. Kontrolki planted (przesunięty, usunięty, ukryty przycisk) są wykrywane, więc pomiar coś mierzy. (node audit/glass-sweep.mjs (28.11.2026): 'stained gm 1920x1080 desk | ... ov 0 nc 0 bf 0 eg 0 ff 0 | ok found 5/5 hidden 0 outside 0 | notices ok | hud ok | room ok' i to samo dla 2560x1440; zrzuty glass-harness ?still=1 w obu rozmiarach, rola GM i gracz)
2. **Wszystkie przechwycone okna mieszczą się na ekranie 1920x1080 i 2560x1440** Żadne z 112 okien (EN) ani z 30 kluczowych okien PL nie wychodzi poza prawą ani dolną krawędź ekranu w żadnym motywie; długie treści przewijają się w ciele okna, a stopka zostaje na miejscu. (render: offRight/offBottom = 0 z 448 pomiarów EN i 0 ze 120 PL; np. season-reset (Legacy) przewija listę 'What goes' przy stałej stopce)
3. **Jeden zestaw ramek i ról przycisków w całym module** Okna rysuje ui-kit.mjs: przycisk zamykający po lewej, główny po prawej i domyślny dla Enter, niszczący na czerwono (Body found, A character dies, Reset the season). Dzięki temu gracz i GM uczą się układu raz. (scripts/ui-kit.mjs:1321 (drpgWindow, BUTTON_ROLES); zrzuty action-observe, students, investigation, season-reset w obu motywach)
4. **Linia 'Dalej' w panelu GM-a mówi, co zrobić teraz, i ma przycisk do tego kroku** Jedna instrukcja z jedenastu priorytetów (incydent, Eclipse, koniec rozdziału, rozprawa, ciało, lista sezonu...), przycisk nazywa krok. To dobra odpowiedź na pytanie 'co teraz' w trakcie sesji. (scripts/gm-panel.mjs nextStep / nextLineHtml; docs/handbooks/gm-handbook.en.md:247-262; zrzut gm-panel ('NEXT To set up: Name the campaign. | OPEN THE SEASON CHECKLIST'))
5. **Okna akcji gracza są czytelne i uczciwie mówią, gdzie decyduje GM** Wybór wariantu jako lista z opisem pod każdą opcją, ikoną i znacznikiem 'GM' przy opcjach, które rozstrzyga GM; po lewej krótki opis i 'Rolls: Eye'; szczegóły zwinięte. (zrzut action-observe-glass-1920 (Sweep the room / Look past the obvious / Follow My Traces / Focus your gaze [GM] / Examine point of interest [GM]))
6. **1.2.130 zamyka kilka wcześniejszych problemów widoczności** Panel GM-a mówi, kto jest głównym GM-em ('Primary GM: GM (you)', PRIM-01); Uczniowie mają Room, Waiting i Connection (EXP-GM-17); podgląd wątku Timeline w komunikatorze GM-a zawija się zamiast ucinać (FORGE-07); gracz ma 'My notes' tylko dla siebie (EXP-PL-09); jest Monokuma's announcement (EXP-GM-08) i okno Repairs (PANEL-01). (zrzuty gm-panel, students, messenger-gm ('TIMELINE / WHAT WAITS FOR YOU, AND WHAT HAPPENS' w całości), messenger-player--mine, announce; scripts/gm-panel.mjs:1255-1256)
7. **Kontrast i ruch są mierzone narzędziem, nie na oko** 66 par kolorów w dwóch motywach: 63 spełnia AA, 0 znanych poniżej, 3 niemierzalne w Node; 45 par barw pory dnia rozróżnialnych (najbliższa CIEDE2000 15,95). prefers-reduced-motion zeruje czasy animacji; 79 wystąpień :focus-visible w arkuszach. (node tools/check.mjs contrast (28.11.2026); styles/motion.css:117; grep focus-visible w styles/*.css: 2+15+41+21)
8. **Podpowiedzi przy kontrolkach są pilnowane** 721 miejsc z kontrolką, 68 bez podpowiedzi i każde z zapisanym powodem (etykieta wystarcza, hint, warunek, pomoc w kodzie); 394 klucze podpowiedzi, żaden pusty. (node tools/check.mjs tooltips (28.11.2026))
9. **Zegar i jego strzałki są wystarczająco duże do klikania** Przyciski Rewind / Advance na HUD mają 27x27 px (1080p) i 29x29 px (1440p) w Stained Glass, 26x26 px w Legacy - powyżej 24 px z WCAG 2.5.8. Sam rysunek strzałki ma ok. 12 px, co sweep raportuje osobno. (pomiar w glass-harness: #drpg-hud button 'Rewind 27x27', 'Advance 27x27' (1920), '29x29' (2560))
10. **Polska wersja prawie wszędzie mieści się tak samo jak angielska** Z 30 kluczowych okien w PL (panel, Uczniowie, Investigation, Class Trial, głosowanie, okna akcji, ustawienia gracza) tekst ucina się tylko w historii powiadomień (UX-04); reszta różnic to te same okna co w EN. (render PL (shots-pl): cut/wide tylko w notices-player i w już znanych students/investigation)
11. **Karty czatu mieszczą się w każdej szerokości i motywie** 103 unikalne karty z pięciu pełnych przepływów (dzień, morderstwo, Investigation, Class Trial, sezon) narysowane z CSS modułu w szerokości 320 i 480 px, w obu motywach i obu rozdzielczościach: 0 elementów poza kartą, 0 ucięć, 0 przewijania w bok (824 pomiary). (render cards.html z kart zrzuconych ze scenariuszy 40-flow, 10-murder, 62-investigation, 63-class-trial, 65-season (harness, wrapper niecommitowany))
12. **Czekanie na GM-a ma czas, stan i wyjście** Karta oczekiwania pokazuje odliczanie (role=timer), stan 'GM czyta twoją prośbę' i Withdraw bez kosztu; zamyka dawne CALLS-09 i DAY-07. (scripts/ask-withdraw.mjs, popup.mjs:1219-1262; lang DRPG.Bridge.waitLeft/withdraw)
13. **Przejęcie karty przez drugiego GM-a jest jawne i bezpieczne** Każda kopia karty mówi, kto ją rozstrzyga i od kiedy; 'Take over' pyta z Cancel domyślnym i mówi poprzedniemu GM-owi, że jego okno zamknięto. (scripts/card-takeover.mjs, messenger-app.mjs:900-1060)
14. **Odmowy akcji na arkuszu są konkretne i mówią, czy akcja przepada** Jedna tabela (allowed-now.mjs) daje powód kaflowi i kliknięciu; komunikaty mówią 'akcji nie tracisz' albo 'akcja przepada'. (scripts/action-rolls.mjs:79-212, sheet-actions.mjs:1287-1409, allowed-now.mjs)
15. **Głosowanie i werdykt chronią przed pomyłką** Okno głosowania wymienia odbiorców i rozłączonych, wynik najpierw w podglądzie GM-a; okno werdyktu ma Cancel domyślny i nikogo nie zaznacza do egzekucji; kroki nieodwracalne nigdy nie są pod Enterem. (scripts/trial-floor-ui.mjs:2036-2068, verdict.mjs:92-250, trial-floor.mjs:192-231)
16. **Okno śmierci i odkrycia ciała mają bezpieczne domyślne** Śmierć: '- choose -', przycisk zablokowany do wyboru, Cancel domyślny; odkrycie ciała: 'Not yet' domyślne, okno zamyka się samo z informacją, który GM zdecydował. (scripts/death.mjs:757-863, body.mjs:1060-1085)
17. **Kafel głosu mówi tekstem, czemu mikrofon jest wyłączony, i ma pełną obsługę klawiatury** Każdy powód blokady ma zdanie en+pl i aria-describedby; lista 'Who you hear' ma aria-expanded, fokus i Escape bez wycieku do Foundry. (scripts/voice-tile.mjs:1060-1135, 1819-2066)
18. **Ruch i fokus pokryte globalnie** Sześć czasów animacji to tokeny zerowane przez reduced motion; każda z 13 animacji nieskończonych ma wyłącznik; jedna reguła daje pierścień fokusu każdej kontrolce w oknach modułu. (styles/motion.css:55-151; components.css:1037-1045)
19. **Wymagania startowe mówią językiem GM-a, nawet gdy moduł się nie uruchamia** Okno brakujących modułów ładuje własny plik języka i podaje listę braków; to jedyna rzecz, która naprawdę blokuje start. (scripts/requirements.mjs)

## Znaleziska

Pełny opis każdego (gdzie, dowód, powtórzenie, skutek, zalecenie) jest w `UX.json` pod tym samym ID. "Stół" = do sprawdzenia przy prawdziwym stole. "Weryf." = teza sprawdzona ponownie w kodzie lub renderze przez prowadzącego audyt (V) albo tylko przez agenta domeny (A).

### Major (2)

**UX-01 - Okno Repairs (nowe w 1.2.130) nie pokazuje żadnego przycisku naprawy** (pewność high, do sprawdzenia przy stole)
- Gdzie: scripts/repair-window.mjs:150-176 (repairsHtml: kolumny bez cls 'notes'), :231-252 (openRepairs bez fit); styles/danganronpa.css:5000-5003 (th, td nowrap w każdym oknie panelu), :5012-5015 (wyjątek tylko dla .notes i pól tekstowych); styles/components.css:303-309 (kit-body overflow-x: clip)
- Dowód: render: tabela ma 2702 px (Glass 1920), 3166 px (Glass 2560) i 4739 px (Legacy) przy oknie 544-578 px; widoczna jest tylko kolumna When, kolumny 'What the button does' i 'Repair' leżą w całości za prawą krawędzią (HIDDEN), widocznych przycisków 0 z 11, bez paska przewijania. Nawet przy szerokości, którą dałby fitKitWidth (1400 px, limit --drpg-window-max, styles/danganronpa.css:403), przycisków widocznych jest 0, bo komórki nie zawijają się. Zrzut repairs-glass-1920.png.
- Skutek: GM: narzędzie, które miało zastąpić konsolę przy zawieszonym stanie (PANEL-01), jest bezużyteczne - widać opisy objawów, ale nie ma czego nacisnąć; zostaje konsola. Gracz: bez wpływu.
- Zalecenie: Dać kolumnom symptom i does cls 'notes' (albo regułę white-space: normal dla .drpg-window-repairs td), rozważyć fit: true; potem zmierzyć w style-harness, że 11 przycisków jest w oknie w obu motywach i obu językach.

**UX-02 - Okno Uczniowie ucina ostatnie kolumny: Microphone i Motives są niedostępne, Connection ucięte** (pewność high, do sprawdzenia przy stole)
- Gdzie: scripts/gm-students.mjs:247-256 i :319-321 (14 kolumn, w tym trzy kolumny Monocuba zawsze obecne), :375 (Microphone), :50-52 (Motives dopisane na końcu); scripts/windows.mjs:68 i styles/danganronpa.css:403 (limit 1400 px); styles/components.css:303-309 (overflow-x: clip)
- Dowód: render: tabela 1747 px (Glass 1920), 1933 px (Glass 2560), 2112 px (Legacy), w PL 1692-2011 px, przy 1366 px miejsca; Glass 1920: Microphone CUT (1395-1501), Motives HIDDEN (1501-1764); Glass 2560 i Legacy: Connection CUT, Microphone i Motives HIDDEN; 7 z 30 przycisków poza oknem; brak przewijania w bok. Na zrzucie students-glass-1920 'PlayerThree, connectec' urywa się na krawędzi.
- Skutek: GM: nie zablokuje ani nie odblokuje mikrofonu ucznia z tego okna (kolumna Microphone), nie otworzy celów ucznia z kolumny Motives (zostaje kafelek Motives w panelu) i nie przeczyta całej kolumny Connection. Kolumny dodane w 1.2.130 (Room, Waiting, Connection, Motives) wypchnęły tabelę poza okno.
- Zalecenie: Dla tego okna podnieść --drpg-window-max (jak menedżer projektów) albo pozwolić ciału przewijać się w bok; ukrywać trzy kolumny Monocuba, gdy nikt nie jest Monocubem (zajmują ok. 210 px z '-'); zawijać Connection. Sprawdzić renderem w obu motywach i językach.


### Minor (65)

| ID | Co | Obszar | Gdzie (skrót) | Pewność | Stół | Weryf. |
| --- | --- | --- | --- | --- | --- | --- |
| UX-03 | Przy pełnej klasie panel GM-a otwiera się bez zegara, linii 'Dalej' i kafelków na ekranie | panel GM-a - hierarchia informacji | scripts/gm-panel.mjs:1253-1269 (kolejność: case line, Primary GM, Players, tabela akcji, dopiero potem nazwa k... | medium | tak | V |
| UX-04 | Historia powiadomień po polsku: przycisk 'Oznacz wszystkie jako przeczytane' wychodzi poza kartę | historia powiadomień (gracz i GM) | lang/pl.json:9581 (markRead); okno notice-history-app.mjs, szerokość 420 px | medium | tak | V |
| UX-05 | Cele (zakładka Personal): przycisk mówi 'Refuse / Odmów', a stan i powiadomienia 'rejected / odrzucony' | słownictwo UI - cele graczy (nowe w 1.2.130) | lang/en.json:6612 ('rejected'), :6631 ('reject': 'Refuse'), :6640-6646; lang/pl.json:7072 ('odrzucony'), :7091... | high | nie | V |
| UX-12 | Stained Glass: wszystkie nagłówki h4 w oknach panelu mają stałe 13 px, mniej niż treść (17,85 / 21 px) i poniżej podłogi motywu | typografia, hierarchia - Stained Glass | styles/danganronpa.css:11985-11990 (.application.dialog:is(.drpg-panel, ...) .dialog-form :is(h3, h4) { font-s... | high | nie | V |
| UX-14 | Pole nazwy w arkuszu przedmiotu nie pokazuje fokusu klawiatury | dostępność - arkusz przedmiotu | styles/danganronpa.css:12638-12641 i 12661-12670 (outline: none !important, ta sama ramka w :focus i :focus-vi... | high | tak | V |
| UX-15 | Plansza podsumowania sprawy ucina dół, gdzie stoi zdanie, że rozwiązanie było błędne | Class Trial - sekwencja podsumowania | styles/danganronpa.css:18449 (#drpg-sequence .drpg-seq-case { max-height: calc(100vh - 48px); overflow: hidden... | medium | tak | A |
| UX-16 | Siatka ikon projektu ucina nazwy ikon bez tooltipa (w PL większość) | Projects / Item tables - wybór ikony | styles/danganronpa.css:5109-5114 (.drpg-glyph-name nowrap + ellipsis); scripts/projects-ui.mjs:842, tables-edi... | medium | tak | A |
| UX-17 | Okno sprzątania incydentu: kolumna notatki śladu pod globalnym nowrap (ten sam mechanizm co UX-01/02) | Murder - Stage 6, widok GM | scripts/murder-ui.mjs:1049-1056 (dataTable trace/note/dc bez cls/cellLines); styles/danganronpa.css:5000-5003 | low | tak | A |
| UX-19 | Safeword nie ma stałego przycisku na ekranie: tylko na arkuszu postaci albo klawiszem bez domyślnego przypisania; GM bez postaci nie ma go wcale | bezpieczeństwo - safeword | scripts/sheet-sidebar.mjs:916-950 (jedyny przycisk), scripts/safeword.mjs:465 (keybinding editable: []), scrip... | high | tak | V |
| UX-20 | Tooltip lewej strzałki zegara mówi 'It refills nothing', a cofnięcie w ciągu 5 minut przywraca akcje i Search Tokeny; gracze nie dostają informacji | zegar - cofanie | lang/en.json DRPG.Hud.rewind ('Step back one time of day. It refills nothing.'), pl 'To korekta, więc akcje si... | high | nie | V |
| UX-21 | Koniec Eclipse: przy nieustawionym uczniu GM dostaje drugie okno z tymi samymi dwoma przyciskami | Eclipse - koniec | scripts/boundary.mjs roundWindow ok. 593-617, toggleEclipse 112-127, placementTable 216-240 | medium | nie | A |
| UX-22 | Runda gotowości gracza: Enter wybiera 'One moment'; z podsumowaniem pory dnia gracz zamyka trzy okna na porę dnia | pora dnia - runda 'Najpierw gracze' | scripts/boundary.mjs promptPlayer 524-548 (primary = wait); day-summary.mjs showDaySummary (sticky) | medium | tak | A |
| UX-25 | Blokada akcji w Class Trial mówi, że Analyze to jedyna akcja, a Palm też działa | akcje gracza - Class Trial | lang DRPG.Trial.actionsLocked (en/pl); scripts/allowed-now.mjs:42 (TRIAL_OPEN_ACTIONS = analyze, palm); sheet-... | high | nie | V |
| UX-26 | Cele: Pass (3 Hope, zamknięcie celu) bez potwierdzenia i bez cofnięcia; przegląd pokazuje Pass bez treści zgłoszenia i bez Refuse | cele (Motives) - GM | scripts/motives-ui.mjs:202-220 (pytanie tylko przy odmowie), 315-333 (przegląd: stan + Pass); motives.mjs:333-... | high | nie | V |
| UX-27 | Karta zgłoszenia celu u drugiego GM-a zostaje z żywymi przyciskami po decyzji pierwszego | cele - dwóch GM-ów | scripts/motives-ui.mjs:238-258 (wireRulingCard usuwa przyciski tylko lokalnie); motives.mjs:350-380 | medium | tak | A |
| UX-28 | Ta sama odmowa 'brak akcji' ma trzy brzmienia, jedno w trzeciej osobie | akcje - komunikaty | action-pipeline.mjs:1055-1062 (DRPG.Actions.notEnough), sheet-actions.mjs:1377-1379 (DRPG.Action.cannotAfford)... | high | nie | A |
| UX-29 | Wiersz ekwipunku: do 7 przycisków samych ikon, w tym cztery podobne 'dłonie' | arkusz - Inventory | scripts/sheet-inventory.mjs:483-491, 566, 614, 642, 1016-1019, 371 | medium | tak | A |
| UX-31 | Zmarły gracz staje się Widzem bez żadnego komunikatu na swoim ekranie | śmierć / Spectator - gracz | scripts/death-fade.mjs (bez tekstu), spectator-ui.mjs; lang DRPG.Spectator.deadGivenWatcher (tylko GM), DRPG.S... | medium | tak | A |
| UX-32 | Odmowy z mostu: 236 konkretnych przyczyn sprowadzonych do 83 ogólnych zdań (31 razy 'You cannot do that right now.') | komunikaty odmów - gracz | scripts/bridge-guards.mjs REASON_PATTERNS (ok. 300-510), sayNotDone 609-625; lang DRPG.Bridge.why.* | medium | nie | A |
| UX-33 | Brak odpowiedzi na Hope Call: komunikat mówi o akcji, której Call nie kosztuje, i używa nazwy technicznej | Hope Call - timeout | lang DRPG.Bridge.nothingSpent ('You keep your action and your Hope.'), DRPG.Bridge.what.call.approve ('Hope Ca... | high | nie | V |
| UX-34 | Reroll: odmowa 'za stary rzut' nie podaje limitu 30 minut czasu rzeczywistego | Reroll | scripts/config.mjs:456 (rerollWindowMinutes: 30); reroll.mjs:506-509; lang DRPG.Reroll.nothingToReroll | high | nie | A |
| UX-35 | Formularz projektu (GM): błąd nazwy albo zabójcy pokazuje się po zamknięciu okna i wpisane dane przepadają | Projects - okno GM | scripts/projects-ui.mjs:1283, 1287, 1311, 1373 (walidacja po zamknięciu); 919-945 (guardDescription tylko dla ... | high | nie | A |
| UX-36 | Okno 'Level Upy klasy' nie ma Cancel, a zamknięcie rozdaje Level Upy graczom | Level Up - GM | scripts/level-up.mjs:1316-1362 (askWhoPicks); lang DRPG.Advance.queueIntro | medium | nie | V |
| UX-37 | Odmowa GM-a nazywa się w UI na pięć sposobów, a odmowa Calla nie mówi, co dalej | słownictwo - odmowy | lang DRPG.Calls.refused, Bridge.settledDeclined, Bridge.declined, Project.declinedPlayer, TraitRuling.refused,... | medium | nie | A |
| UX-38 | Ukończony projekt i niepotwierdzony sabotaż odsyłają gracza do rozmowy z GM-em | Projects - wynik | lang DRPG.Project.doneBody ('Ask the GM what it gives you now.'), DRPG.Project.sabotageNotApplied ('may not be... | medium | nie | A |
| UX-42 | Komunikat o zablokowanym zegarze każe nacisnąć 'Move to Stage 6' w trackerze, a tracker nie ma takiego przycisku | Murder - zegar w trakcie incydentu | lang DRPG.Panel.advanceDuringIncident (en/pl); scripts/murder-ui.mjs:703-767 (przyciski trackera); death.mjs:6... | high | nie | V |
| UX-43 | Pytanie o ujawnienie maski: Enter ujawnia zabójcę (primary = Reveal) | Murder - maska zabójcy | scripts/mask-gm.mjs:805-824 (askReveal: primary reveal, secondary stay) | high | nie | V |
| UX-44 | Czas trwania maski opisany niespójnie w pytaniu i karcie (EN i PL różnią się) | Murder - maska, teksty | lang DRPG.Mask.ask, DRPG.Mask.card (en/pl); scripts/mask-gm.mjs:339-347 (maskEndsAtClose) | high | nie | V |
| UX-46 | Okno Direct Murder o świcie: odmowa kryje się pod 'Cancel' i zamknięciem okna | Eclipse - Direct Murder | scripts/eclipse.mjs:1338-1358 (askAtTheLights: close role cancel action 'no'); lang DRPG.Action.murderAskNote | medium | nie | A |
| UX-47 | Pytanie 'End the murder' wymienia, co się nie zmienia, zamiast skutków dla graczy | Murder - koniec | lang DRPG.Murder.endConfirm; murder-ui.mjs:963-977 | medium | nie | A |
| UX-49 | Okno opisu znaleziska (Observe): Escape lub X wysyła Truth Bullet bez opisu i bez żadnej informacji | Investigation - opis znaleziska | scripts/observe.mjs:1396-1447 (stopka tylko primary, rejectClose: false; ostrzeżenie i karta tylko w gałęzi ti... | high | nie | V |
| UX-50 | Realizacja sprawy: 'Run realization' bez wybranych pokoi zamyka okno i mówi tylko 'Nothing was placed.' | Investigation - realizacja sprawy | scripts/case-realize.mjs:116-124, 140-175, 204-207; lang DRPG.CaseRealize.notRun | high | nie | V |
| UX-51 | Okno Investigation: Close, X i Escape też zapisują; Close i Save robią to samo; nie ma odrzucenia zmian | Investigation - zapis | scripts/investigation.mjs:2763-2783 (komentarz 'EVERY CLOSE WRITES IT', decyzja właściciela 13.11.2026), stopk... | high | nie | A |
| UX-52 | Okno 'Start the Class Trial' nie pokazuje opłaty za nieznalezione Key Remnanty przed startem | Investigation -> Class Trial | scripts/trial-floor-ui.mjs:129-166; key-remnants.mjs:726-815; lang DRPG.Investigation.unfoundKeys | medium | nie | A |
| UX-53 | Zakładka Key Remnants: 5 slotów to ok. 3 ekrany przewijania | Investigation - planowanie Key Remnants | render investigation--key (Glass 1920): scroller drpg-case-live scrollHeight 2359 przy clientHeight 728; scrip... | high | nie | V |
| UX-54 | Czerwone ostrzeżenie 'No Key Remnant has been found yet' stoi już przy planowaniu sprawy | Investigation - Key Remnants | scripts/investigation.mjs:968-976 (thin = status.foundAny < bar, bez sprawdzenia fazy); lang DRPG.Investigatio... | high | nie | V |
| UX-55 | 'Give a Truth Bullet' z Remnantu nie ma pól opisu ani analizy | GM - ręczne wydanie Truth Bulletu | scripts/gm-items.mjs:1223-1262; zrzut bullet-glass-1920 | medium | nie | A |
| UX-58 | 'Close and count' liczy głosy bez pytania, nawet gdy karty są jeszcze u graczy; nie ma powrotu | Class Trial - głosowanie | scripts/trial-floor-ui.mjs:2145 (action tally -> closeVote bez okna); vote.mjs:1118-1209 | high | nie | V |
| UX-59 | Reset sezonu: błędne słowo RESET zamyka okno i gubi wszystkie odznaczenia; pole potwierdzenia jest na dole długiej listy | reset sezonu | scripts/season-wipe.mjs:345-348 (resetMistyped -> return null), 292-339 | high | nie | V |
| UX-60 | Reset sezonu nie proponuje kopii zapasowej sprawy, choć okno końca rozdziału ją ma | reset sezonu | scripts/season-wipe.mjs (brak backup), chapter.mjs:373-374, 533-539 | medium | nie | A |
| UX-61 | Okno 'End the chapter' nie mówi, że zamknięcie rozprawy wykonuje wyrok | koniec rozdziału | lang DRPG.Chapter.optEndTrial ('Close the trial and return everyone to Daily Life') vs DRPG.Floor.endTrialExec... | high | nie | V |
| UX-62 | Okno Level Upów za cele: zamknięcie po cichu daje 0 Level Upów i kończy krok na stałe | werdykt - cele | scripts/motives-ui.mjs:405-422, 481-486 | medium | nie | A |
| UX-63 | 'Start the Final Trial' tylko ustawia flagę, a ogłasza 'The Final Trial has begun.'; potwierdzenie ma gołe 'Yes' | Final Trial | scripts/mastermind.mjs:441-490; trial-floor-ui.mjs:1556-1558; lang DRPG.Mastermind.started | medium | nie | A |
| UX-64 | Findings: Delete bez potwierdzenia, a każda zmiana idzie do stołu | Class Trial - Findings | scripts/trial-zones-ui.mjs:470-505; trial-zones.mjs:415-427 | high | nie | A |
| UX-65 | Karta do głosowania: zamknięcie (X/Escape) bez pytania, gracz sam jej nie odzyska | głosowanie - gracz | scripts/vote.mjs:907-960; lang DRPG.Vote.dismissed | medium | nie | A |
| UX-66 | Okno 'Your turn' wraca co 20 s, a okno wyboru strony w trybach stref co 15 s | Class Trial - widok gracza | scripts/trial-prompt.mjs:50 (KEEP_SPEAKING_MS 20000), trial-zones-ui.mjs:515 (PICK_AGAIN_MS 15000) | medium | tak | A |
| UX-69 | Lista kontrolna: pierwszy wiersz 'Name the campaign' nie ma przycisku ani wskazówki, gdzie wpisać nazwę | nowy GM - lista kontrolna sezonu | scripts/season-setup.mjs:379-383 (inline: true z komentarzem 'Fixed inside this window'), 1071-1075; gm-panel.... | high | nie | V |
| UX-70 | Lista kontrolna: czerwone 'Required' obok 'The season can start without them' | nowy GM - co blokuje | scripts/season-setup.mjs:1055-1062, 1219-1222; gm-panel.mjs:1118-1132; lang DRPG.Season.introOutstanding | high | nie | A |
| UX-71 | Kopia sprawy: kafelek 'The case' w zwiniętej Diagnostyce, ta sama nazwa co sekcja 'The case' | panel GM-a - kopia sprawy | scripts/gm-panel.mjs:331-335, 363-371; lang DRPG.Case.tile, DRPG.Panel.section.case | medium | tak | A |
| UX-72 | Okno Uczniowie: Free Move ta sama ikona dla 'jest' i 'wydany'; mieszany zapis (Stan po Apply, reszta od razu) opisany ośmioma liniami | okno Uczniowie | scripts/gm-students.mjs (freeMove fa-solid/fa-regular fa-shoe-prints drpg-pix-foot); styles/danganronpa.css:15... | medium | tak | A |
| UX-73 | Monokuma Motive: wycofanie i odsłonięcie są w Killing game rules, a przegląd Motives pokazuje go tylko do odczytu | cele - Monokuma Motive | scripts/rules.mjs motiveSection; motives-ui.mjs monokumaBlock / overviewBody | medium | nie | A |
| UX-74 | Ustawienia: reszta podpowiedzi (po pierwszym zdaniu) tylko w dymku, niedostępnym z klawiatury i dotyku | ustawienia | scripts/settings-window.mjs settingRowHtml (firstSentence w tekście, restOf w data-tooltip na div) | medium | tak | A |
| UX-75 | Ogłoszenie Monokumy: walidacja po zamknięciu okna; 0 odbiorców to 'sent 0', tekst przepada; brak potwierdzenia dla całej szkoły | panel GM-a - Announcement (1.2.130) | scripts/announce.mjs openAnnounce, announce; lang DRPG.Announce.sent, refused.empty | high | nie | A |
| UX-77 | 'Where to start' otwiera Season setup z blokami End the chapter i Reset, a lista kontrolna jest czwartym kafelkiem | nowy GM - pierwsze okno | scripts/season-setup.mjs:1696-1706 (askStartHere), 1368-1470 | medium | nie | A |
| UX-79 | Assistant GM: powód wyszarzenia kafelków tylko w natywnym title i tekście dla czytnika | drugi GM - Assistant | scripts/gm-panel.mjs:557-573, 1187-1196 | medium | tak | A |
| UX-81 | Licznik nieprzeczytanych w komunikatorze jest niemy dla czytnika ekranu | komunikator - dostępność | scripts/messenger-app.mjs:1892-1909 (aria-label stały, znaczek w treści przycisku); messenger-gm.mjs:343-380 | high | nie | V |
| UX-82 | Dziennik rozmowy i status notatki w komunikatorze nie są regionami live | komunikator - dostępność | scripts/messenger-app.mjs:261-268, 335-342, 700-720; a11y.mjs:228-238 | high | tak | A |
| UX-83 | Zakładki kitu mają role=tab, ale nie działają strzałkami (brak roving tabindex i aria-controls) | UI kit - klawiatura | scripts/ui-kit.mjs:316-325, 380-430 | high | nie | V |
| UX-84 | Komunikator: przełączenie zakładki i zapis notatki przerysowują okno i gubią fokus | komunikator - klawiatura | scripts/messenger-app.mjs:507-512, 371-381, 628-640 | medium | tak | A |
| UX-85 | Kontekstowe '?' do podręcznika jest tylko w 7 oknach GM-a, gracz nie ma żadnego | pomoc - podręczniki | scripts/ui-kit.mjs:1237-1248 (WINDOW_HELP), 1254 | high | nie | V |
| UX-86 | Dźwięk: 'Messenger sounds' działa od razu w oknie Sound, a w ustawieniach po Save; Cancel w ustawieniach nie cofa głośności; okno Sound GM-a w Glass bez suwaków | dźwięk - ustawienia | scripts/sfx.mjs:799-802; settings-window.mjs:56-58, 100; sound-panel.mjs:423 | medium | nie | A |
| UX-87 | Ostrzeżenie 'brak pliku dla safeword' ucięte w tabeli Effects | dźwięk - GM | scripts/sfx.mjs effectRow (drpg-data-clamp, 2 linie); lang DRPG.Sound.safewordNoFile | medium | nie | A |
| UX-88 | Karta prywatna bez treści nie mówi, co zrobić | karty czatu - błędy | scripts/secret.mjs:128-132; lang DRPG.Secret.wordsElsewhere | medium | nie | A |
| UX-89 | Karta powiadomienia z akcją działa tylko myszą | powiadomienia - klawiatura | scripts/popup.mjs:1167-1175 (click na div, brak tabindex) | high | nie | A |
| UX-92 | Treść EN i PL tych samych kluczy rozjeżdża się w kilkunastu miejscach (inna informacja dla gracza zależnie od języka) | teksty - parytet treści EN/PL | lang: DRPG.Mastermind.dialogIntro (PL bez 'przed sezonem, za zgodą gracza'), DRPG.Calls.approveHint (PL mówi o... | medium | nie | A |

### Nit (26)

| ID | Co | Obszar | Gdzie (skrót) | Pewność | Stół | Weryf. |
| --- | --- | --- | --- | --- | --- | --- |
| UX-06 | Kilka kafelków panelu GM-a nie ma rysunku w stylu motywu | spójność ikon | scripts/gm-panel.mjs:526 (Motives, fa-bullseye), :326 (Settings, fa-sliders), :392 (Everybody in one voice roo... | medium | tak | V |
| UX-07 | Wstęp okna Repairs mówi językiem konsoli | teksty UI | lang/en.json:8249 (DRPG.Repair.intro) | high | nie | V |
| UX-08 | Lista Players w panelu czyta się jak jedno zdanie bez przerwy | panel GM-a - czytelność | scripts/gm-panel.mjs:1309-1312 (trzy spany oddzielone samą spacją) | high | tak | V |
| UX-09 | Nagłówek 'Reinforced' w tabeli Investigation łamie się w środku słowa | okno Investigation | lang/en.json:4018 (reinforcedColumn); tabela Remnants w investigation.mjs | medium | tak | V |
| UX-10 | Zakładki komunikatora gracza 'Note' i 'My notes' brzmią prawie tak samo | komunikator gracza | okno GM Chat gracza (messenger-app.mjs), zakładki Chat / Note / My notes | low | nie | V |
| UX-11 | W Legacy przyciski mają 17-19 px wysokości, a pola wyboru w Glass 22 px | dostępność - wielkość celów | styles/danganronpa.css (Legacy, czcionka pikselowa), styles/stained-glass.css (checkboxy) | low | tak | V |
| UX-13 | Monokuma Legacy: część tekstów poniżej deklarowanej podłogi 11 px (9,2-10,8 px), m.in. progi trudności na karcie rzutu | typografia - Monokuma Legacy | karta rzutu: element <small class="drpg-card-needed"> ('needed 12 / 18') dziedziczy 11 px z .drpg-card-head i ... | medium | tak | V |
| UX-18 | Znaczek PTT i licznik słuchaczy w kafelku głosu mają 8-9 px | głos - czytelność | styles/components.css:1416-1429 (.drpg-voice-mic-ptt 8px), 1432-1445 (.drpg-voice-count 9px) | medium | tak | A |
| UX-23 | Odmowa ruchu bez budżetu przychodzi dwa razy (toast i karta), a EN nie mówi, co dalej | ruch - odmowy | scripts/movement.mjs:3404-3411; lang DRPG.Move.noBudget, noBudgetLong (PL dodaje 'zapytaj GM-a') | medium | tak | A |
| UX-24 | Stan Overflow i dług Despair tylko w natywnym title; stoper pory dnia sygnalizuje próg wyłącznie kolorem | HUD - dostępność | scripts/despair.mjs:1209-1221, 1321-1350; styles/stained-glass.css:2514 (.owed opacity 0.6); styles/danganronp... | medium | tak | A |
| UX-30 | Zakładka Personal po polsku: 'Personal', 'Cele', 'Personal Motive' w jednym miejscu; okno 'Edit motives' bez stanu celu | cele - teksty i okno edycji | lang/pl.json DRPG.Motives.tab/title/personal; motives-ui.mjs:110-111, 282-287 | medium | nie | A |
| UX-39 | Komunikaty dla GM-a odsyłają do konsoli albo do funkcji game.drpg | teksty - błędy | lang DRPG.Music.saveState.failed ('Not saved. See the console.'), Music.playFailed, Music.makeFailed, Advance.... | high | nie | A |
| UX-40 | Karta alarmu pułapki: 'Rearm the trap' jest jedyną drogą 'nie tym razem', a zdanie jest urwane | pułapki - karta GM | scripts/traps.mjs:312-359; lang DRPG.Trap.alertReading, Trap.rearm | medium | nie | A |
| UX-41 | Zablokowane chipy okna rzutu mają powód tylko w tooltipie na elemencie disabled | okno rzutu - dostępność | scripts/roll-dialog.mjs:1196-1217, 1357-1362 | low | tak | A |
| UX-45 | Stage 6 ma w UI trzy nazwy (Tamper, Stage 6, Resolution), a 'Tamper' to też akcja gracza | Murder - słownictwo | lang DRPG.Murder.stage.resolution ('Tamper'), Murder.trackerStageSixWaits ('Stage 6 lasts...'); murder-ui.mjs:... | high | nie | V |
| UX-48 | 'Nothing was sent' przy ponownym zaproszeniu na rzut otwarcia łączy dwa różne stany | Murder - tracker | lang DRPG.Murder.openingReaskNone; murder-ui.mjs:793-817 | medium | nie | A |
| UX-56 | Okno opisu znaleziska nie mówi o 3-minutowym limicie; pytanie przy ciele używa żargonu 'realized' | Investigation - teksty | scripts/observe.mjs:1693-1700; lang DRPG.Observe.describeTitle (EN 'Observe: what the student sees', PL 'Znale... | medium | nie | A |
| UX-57 | Mapa sprawy w trybie 'All open': na zrzutach węzły nachodzą na siebie (możliwy artefakt przechwytu) | Investigation - mapa | zrzuty investigation--map*, scripts/case-map.mjs:251-303 | low | tak | A |
| UX-67 | Konsola rozprawy: niespójne nazwy debaty i stan 'open discussion' po policzeniu głosów | Class Trial - konsola | lang DRPG.Floor.openDebate / closeDebate / mode.debate; trial-floor-ui.mjs:1186-1205, 1237-1239, 1280-1286 | high | nie | A |
| UX-68 | Okno resetu sezonu: dwie listy tych samych grup, w Legacy treść szersza niż okno | reset sezonu - układ | scripts/season-wipe.mjs:299-312; render season-reset (Legacy 1920): kit-body scrollWidth 815 przy clientWidth ... | high | tak | V |
| UX-76 | Okno Repairs nie odświeża stanu po naprawie | Repairs (1.2.130) | scripts/repair-window.mjs openRepairs (stany liczone przy otwarciu) | medium | nie | A |
| UX-78 | Ten sam ruch zegara ma trzy nazwy: 'Skip the Eclipse', 'Move the clock on', 'The end of this time of day' | panel GM-a - słownictwo | lang DRPG.Panel.advance, DRPG.Panel.goAdvanceButton, DRPG.Ready.titleNext; gm-panel.mjs:1339-1345, 1201-1212 | high | nie | A |
| UX-80 | Ustawienia: 'Sequences' i 'Document language' w sekcji 'Map'; nazwa okna ustawień różna w trzech miejscach; 'Open' w liście kontrolnej otwiera tylko pierwszego ucznia | ustawienia i lista kontrolna | scripts/settings-window.mjs:15-22; lang DRPG.SettingsWindow.sections.gm, Panel.settings, SettingsWindow.gameTi... | high | nie | A |
| UX-90 | Komunikator nazywa się 'Messenger', a okno gracza 'GM Chat'; linia 'You can ask again' trafia też na kartę GM-a | komunikator - słownictwo | lang DRPG.Messenger.launcherTooltip, playerWindowTitle, openChat; DRPG.Bridge.settledExpired | medium | nie | A |
| UX-91 | Przycisk 'Talk with the Spectators' zmienia nazwę i ma aria-pressed | głos - dostępność | scripts/voice-tile.mjs:1215-1232 | medium | tak | A |
| UX-93 | PL: Class Trial nazywany 'rozprawa', 'trial' i 'proces' | teksty PL - terminologia | lang/pl.json DRPG.Overflow.currentWaiting ('w procesie'), Panel.nextStartTrial, Panel.goTrialButton ('konsolę ... | high | nie | A |

## Pokrycie

"W całości" znaczy: każda linia przeczytana albo każdy element zmierzony. Tak uczciwie trzeba przyznać, że kod UI ma
ok. 197 tys. linii (167 plików) i 32,7 tys. linii CSS. Dużą część stanowią długie komentarze historyczne. **W całości
przeczytano tylko część plików.** Resztę przejrzano ścieżkami widocznymi dla użytkownika: każde wywołanie okna,
powiadomienia i karty oraz wszystkie klucze `lang` danej domeny (EN i PL). Render jest kompletny dla wszystkiego, co
da się narysować bez Foundry.

### Render (wygląd)

| Co | Sprawdzone w całości | Jak |
| --- | --- | --- |
| 112 okien z sondy 08 (EN) | tak | 1920 i 2560, Glass i Legacy, pomiar i zrzut każdego (448) |
| 6 okien nowych w 1.2.130 (Announcement, Repairs, Motives, Motives ucznia, komunikator GM-a i gracza z 3 zakładkami) | tak | jak wyżej (32) |
| 30 kluczowych okien w PL | tak | jak wyżej (120); pozostałe 82 okna PL przechwycone, nie mierzone |
| `action-palm` | nie | sonda go nie przechwyciła |
| Karty czatu (103 unikalne z 5 przepływów) | tak dla tych przepływów | 320 i 480 px, oba motywy, obie skale (824 pomiary) |
| Karty spoza tych 5 scenariuszy (np. rzadkie Calle, pułapki, Final Trial) | nie | tylko z kodu i tekstów |
| Arkusz postaci | częściowo | model części arkusza (style-harness `?sheet`), 7 stanów, oba motywy; prawdziwy arkusz Daggerheart wymaga stołu |
| Zakładka Personal (cele) | nie | brak modelu w style-harness; z kodu i tekstów |
| Ekran główny (witraż, HUD, róg, kafel pokoju, powiadomienia) | tak | glass-harness w obu rozmiarach i rolach + glass-sweep |
| Galeria kitu, pack Truth Bulletów | tak | `?kit=1` EN i PL, `pack-harness.html`, oba motywy i rozmiary |
| Okna w trakcie przepływu (pytania DialogV2: morderstwo, ciało, werdykt krok po kroku, runda gotowości) | nie | nie przechwytywane bez zbudowanego stanu; z kodu |

### Kod (przepływy i teksty), według domen

| Domena | Przeczytane w całości | Przeczytane częściowo / przeszukane | Przepływ prześledzony |
| --- | --- | --- | --- |
| Dzień, zegar, Eclipse, HUD, safeword | day-summary, arrival-notices, token-hud, player-status (300-684), safeword, pre-session-note, undo-confirm, boundary (prawie) | clock, hud, hud-elapsed, eclipse, sequence, transitions, movement (ok. 5%), movement-audit, room-tile, rest, timed-effects, chrome, glass, motion, overflow, despair, despair-award, projects-tray, crossing-settle (nie) | pora dnia, Eclipse, cofnięcie, safeword, Overflow |
| Akcje gracza, arkusz, cele | motives-ui, action-rolls, sheet-mode, action-rest | sheet-actions (55%), action-search (60%), action-menus, action-pipeline, action-observe, palm, sheet-inventory, use-items, sheet, ask-withdraw; pozostałe action-*, sheet-*, character, inventory, handover, frisk, stash-reach, hide, price, facilities tylko grep | akcja z kafla, przedmiot, zakładka Personal, stany postaci |
| Calle, rzuty, Level Up, projekty, pułapki | calls, card-takeover, ask-withdraw, trait-ruling | call-gm, call-effects, call-pickers, call-world, roll-dialog, roll-draw, private-rolls, dice-look/hold, reroll, monocub, level-up, projects-ui, projects, traps, search-tokens, bridge-guards (500-660 + REASONS) | Hope Call z GM-em, Despair Call, rzut i Reroll, Level Up, projekt, pułapka |
| Morderstwo, ciało, śmierć | murder-ui, action-murder, spectator-ui | murder-rules, incident-store, body, death, mask-gm, boundary, eclipse (Direct Murder), cleanup; cleanup-reshape, anonymity, body-tile, death-fade, murder-music tylko klucze/grep; critical nie | otwarcie morderstwa, Direct Murder, Stage 6, ciało, śmierć i Widz |
| Investigation, sprawa | case-realize (100-451) | investigation, key-remnants, observe, truth-bullets, gm-items (bullet); remnants, remnant-ring, case-* tylko grep; passages, passages-gm, case-schema nie | planowanie i realizacja, Observe i opis, Key Remnants i opłata |
| Class Trial, werdykt, sezon | vote-gone, verdict-claim, verdict-skips; trial-floor-ui i verdict prawie | trial, trial-floor, trial-prompt, vote (75%), chapter, season-wipe, mastermind, trial-zones(-ui); trial-modes, trial-scene, trial-progress tylko odwołania | start i debata, głosowanie, werdykt do końca rozdziału, Final Trial, reset |
| Narzędzia GM-a | gm-panel; bez komentarzy: gm-students, gm-campaign, rules, requirements, settings-window, announce, repair-window; season-setup i motives-ui prawie | gm-items (do 420), room-setup (40%), tables-editor (25%), enforced, gm-stores (okno sprawy), case-copy, diagnostics, migrate tylko grep; settings.mjs tylko nazwy i podpowiedzi | od instalacji do pierwszej sesji, 10 zadań GM-a, drugi GM |
| Komunikacja, powiadomienia, dźwięk, głos, kit | chat-card, sound-panel, handbooks (395-587); messenger-app prawie | messenger, messenger-gm, notice-history-app, popup, float-text, ui-kit, sfx, voice-tile, a11y, music-play; notice-history, secret, utils, live, windows, window-scale, sfx-play, music, voice, hover-name, explain, ui-columns tylko nagłówki/klucze | rozmowa gracz-GM, powiadomienie, karta decyzji, Sound, kafel głosu, podręcznik |
| Arkusze stylów | motion.css | base, components, danganronpa (ok. 2,3 tys. z 19,3 tys. linii czytane, całość przeszukana skryptem po regułach: outline, focus, z-index, animacje, font-size, overflow, nowrap), stained-glass, narrow, pixel-icons (porównane z ikonami w kodzie) | fokus, ruch, warstwy, tabele z prozą, minimalne rozmiary |

Pliki bez własnego UI (logika, rejestry) nie były czytane pod kątem UX. Każdy agent podał uczciwie, czego nie
przeczytał; listy szczegółowe zostały w notatkach roboczych, a powyższa tabela je streszcza.

## Przepływy: liczba kliknięć i co widać

| Przepływ | Kliknięcia (z kodu) | Uwagi |
| --- | --- | --- |
| GM: następna pora dnia z Eclipse | min. 3 (szewron, Start it, szewron), realnie 4-6 z rundą gotowości | UX-21, UX-22 |
| GM: następna pora dnia bez Eclipse | 1-2 (Skip the Eclipse, ew. Move the clock) | nazwy przycisku: UX-78 |
| Gracz: akcja Search | 3 (kafel, okno, Roll w oknie Daggerheart) | odmowy konkretne |
| Gracz: zgłoszenie celu | 3 + tekst | UX-26, UX-27 po stronie GM-a |
| Gracz: Hope Call z decyzją GM-a | 3 + tekst; GM 1 | UX-33, UX-37 |
| GM: znaleziony Remnant -> opisany Truth Bullet | 1 (Observe: Sweep), 4 (Focus your gaze), ok. 8-9 ręcznie | UX-49, UX-55 |
| GM: od Start the Class Trial do końca rozdziału | ok. 13-14 w prostym trialu | UX-58, UX-61, UX-62 |
| GM: ogłoszenie do pokoju | 5+ | UX-75 |
| GM: kopia sprawy | 4 + wybór pliku | UX-71 |

## Czego nie dało się sprawdzić

- **Prawdziwy Foundry v14 i Forge:** brak arkusza core i Font Awesome; szerokości okien, wysokości przycisków i pól
  formularzy mogą wyjść inaczej. Dlatego znaleziska wyglądu mają `needsTable: true`.
- **Arkusz postaci Daggerheart i zakładka Personal:** model części arkusza tak, prawdziwy arkusz i sekcja celów nie.
- **Okna pojawiające się w trakcie przepływu** (pytania DialogV2: morderstwo, ciało, runda gotowości, werdykt krok
  po kroku): ocenione z kodu i tekstów, nie z renderu.
- **Karty spoza pięciu scenariuszy** (rzadkie Calle, pułapki, Final Trial, Monocub): tylko z kodu.
- **Dźwięk jako sygnał i czytnik ekranu w praktyce** (`game.drpg.a11y()`): ocenione z kodu (aria, regiony live), nie słuchem.
- **Animacje w ruchu:** zrzuty z `?still=1`; liczby klatek są w `game.drpg.fps()` przy stole.
- **Pełne przeczytanie każdej linii 197 tys. linii kodu UI:** niewykonane, patrz tabela pokrycia. Przepływy z zakresu
  prześledzono od początku do końca w kodzie, ale nie w przeglądarce na żywym świecie.
- **UX-03** jest modelem (sklonowane wiersze), nie światem z 16 uczniami.

## Jak powtórzyć

1. `cd audit/harness && npm ci`
2. `DRPG_CAPTURE_OUT=<tmp>/win-en node cluster.mjs probes/08-capture-windows.mjs` (i z `DRPG_CAPTURE_LANG=pl`)
3. Serwer z drzewem repozytorium, w którym `audit/windows` wskazuje na `<tmp>/win-en`; otworzyć
   `/audit/style-harness.html?w=students&fit=1` (albo `repairs` z dodatkowego przechwycenia) w 1920x1080, ustawić na
   `body` i `html` `--drpg-sg-scale: 0.85` i `--drpg-ui-scale: 0.75`, porównać `scrollWidth` tabeli z szerokością
   `.drpg-kit-body`.
4. Karty czatu: scenariusz-wrapper `export const accounts = orig.accounts; run = ctx => { await orig.run(ctx); /* zrzut game.messages i okien komunikatora */ }`
   dla 40-flow, 10-murder, 62-investigation, 63-class-trial, 65-season; karty w `<li class="chat-message"><div class="message-content">` z arkuszami z `module.json`.
