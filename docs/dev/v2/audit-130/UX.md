# Audyt 1.2.130 - wygląd, UX i UI

Wersja 1.2.130, commit `18aa599c` (main), 28.11.2026. Tylko odczyt modułu; jedyny zapis to ten raport i `UX.json`
obok. Wszystkie znaleziska w formie maszynowej są w `UX.json`.

## Podsumowanie

Moduł wygląda spójnie i dojrzale: witraż Stained Glass składa się bez błędów w 1920x1080 i 2560x1440, każde z 112
przechwyconych okien mieści się na ekranie w obu motywach, a okna dzielą jeden układ przycisków (zamknij po lewej,
główny po prawej, niszczący na czerwono). Panel GM-a z linią "Dalej" i okna akcji gracza z opisanymi wariantami i
znacznikiem "GM" dobrze odpowiadają na pytanie "co teraz". 1.2.130 zamknęło kilka znanych problemów widoczności
(kto jest głównym GM-em, pokój i oczekujące karty w oknie Uczniowie, podgląd Timeline, prywatne notatki gracza).
Najpoważniejsze, co znalazłem, dotyczy właśnie nowych elementów 1.2.130: okno **Repairs** nie pokazuje żadnego z 11
przycisków (UX-01), a okno **Uczniowie** po dodaniu czterech kolumn ucina kolumny Microphone i Motives bez
możliwości przewinięcia (UX-02). Oba to ten sam mechanizm: tabela w oknie panelu nie zawija komórek, a ciało okna
ucina wszystko w poziomie. Do tego przy pełnej klasie zegar i "Dalej" w panelu GM-a lądują pod krawędzią ekranu
(UX-03) i kilka drobniejszych rzeczy. Razem: **0 blocker, 2 major, 3 minor, 6 nit**. Wszystko jest mierzone renderem
bez arkusza Foundry, więc każde znalezisko wyglądu ma dopisek "do sprawdzenia przy stole".

## Jak mierzyłem

- Okna z bieżącego kodu: sonda `audit/harness/probes/08-capture-windows.mjs` z `DRPG_CAPTURE_OUT` do katalogu
  tymczasowego (repozytorium nietknięte), po angielsku i z `DRPG_CAPTURE_LANG=pl`: 112 z 113 okien (bez
  `action-palm`). Sześć nowych okien 1.2.130, których sonda nie zna (Monokuma's announcement, Repairs, Motives,
  Motives: ucznia, komunikator GM-a i gracza), przechwyciłem jej kopią z sześcioma wierszami; kopia usunięta,
  niecommitowana.
- Każde okno w `audit/style-harness.html?w=<id>&fit=1` (arkusze z `module.json`) w Chromium kontenera:
  1920x1080 z `--drpg-sg-scale: 0.85` i `--drpg-ui-scale: 0.75` (wartości, które `styles/stained-glass.css:203`
  podaje dla 1080p) oraz 2560x1440 z 1 i 1; oba motywy. Pomiar w każdym zrzucie: prostokąt okna wobec ekranu,
  szerokość treści wobec ciała okna, tekst ucięty wielokropkiem lub `overflow`, najmniejsza czcionka, cele kliknięć
  poniżej 24 px. Razem 448 zrzutów EN, 32 nowych okien, 120 PL (30 kluczowych okien).
- Dla Uczniów i Repairs dodatkowo symulacja tego, co zrobi `fitKitWidth` na prawdziwym ekranie
  (`scripts/windows.mjs` `windowWidthFor`: min(tabela + ramka, 94 % ekranu, `--drpg-window-max` = 1400 px)).
- `node audit/glass-sweep.mjs` (krzywa, róg, powiadomienia, HUD, kafelek pokoju) i zrzuty `glass-harness.html`
  w obu rozmiarach, GM i gracz, oba motywy.
- `node tools/check.mjs contrast tooltips icons glyphs text css` - wszystkie zielone.
- Odczyt kodu (`ui-kit.mjs`, `gm-panel.mjs`, `gm-students.mjs`, `repair-window.mjs`, `motives-ui.mjs`, CSS),
  `lang/*.json`, `docs/glossary.json`, `docs/text-style.md`, rozdziały 3 i 5.1 podręczników.

Zastrzeżenie dla wszystkich pomiarów wyglądu: nie ma tu arkusza Foundry ani Font Awesome, a nagłówek okna rysuje
style-harness, nie Foundry. Liczby z harnessu jsdom nie są użyte jako dowód wyglądu.

## Zalety

1. **Witraż składa się poprawnie w obu docelowych rozdzielczościach.** `glass-sweep`: 1920x1080 i 2560x1440 -
   0 nakładań, 0 dziur, 0 wyjść, 5/5 przycisków rogu na miejscu, powiadomienia, HUD i kafelek pokoju "ok";
   kontrolki z podłożonym błędem są wykrywane, więc pomiar nie jest pusty.
2. **Wszystkie okna mieszczą się na ekranie.** 0 z 448 pomiarów EN i 0 ze 120 PL wychodzi poza prawą lub dolną
   krawędź; długie treści (np. lista "What goes" przy resecie sezonu) przewijają się przy stałej stopce.
3. **Jeden układ ramek i przycisków** (`scripts/ui-kit.mjs:1321`, role przycisków): zamknięcie po lewej, główny
   po prawej i pod Enterem, niszczący na czerwono (Body found, A character dies, Reset the season).
4. **Linia "Dalej" w panelu GM-a** - jedna instrukcja z jedenastu priorytetów i przycisk do tego kroku
   (`gm-handbook.en.md:247-262`).
5. **Okna akcji gracza** - warianty z opisem, ikoną i znacznikiem "GM" tam, gdzie decyduje GM; szczegóły
   zwinięte (zrzut Observe).
6. **1.2.130 zamyka znane braki widoczności**: "Primary GM: GM (you)" (PRIM-01), Room / Waiting / Connection w
   oknie Uczniowie (EXP-GM-17), podgląd Timeline zawija się w całości (FORGE-07), "My notes" gracza (EXP-PL-09),
   okno ogłoszeń Monokumy (EXP-GM-08).
7. **Kontrast i ruch mierzone narzędziem**: 63 z 66 par AA, 3 niemierzalne w Node, 45 par barw pory dnia
   rozróżnialnych (najbliższa CIEDE2000 15,95); `prefers-reduced-motion` zeruje czasy (`styles/motion.css:117`);
   79 wystąpień `:focus-visible` w arkuszach.
8. **Podpowiedzi pilnowane**: 721 kontrolek, 68 bez podpowiedzi i każda z zapisanym powodem.
9. **Strzałki zegara** mają 27x27 px (1080p) i 29x29 px (1440p) w Glass, 26x26 px w Legacy - powyżej 24 px.
10. **Polska wersja** mieści się prawie wszędzie tak jak angielska (wyjątek: UX-04).

## Znaleziska

### Major

**UX-01 - Okno Repairs nie pokazuje żadnego przycisku naprawy** (pewność wysoka, do sprawdzenia przy stole)
- Gdzie: `scripts/repair-window.mjs:150-176` (kolumny bez `cls: "notes"`), `:231-252` (`openRepairs` bez `fit`);
  `styles/danganronpa.css:5000-5003` (`th, td { white-space: nowrap }` w każdym oknie panelu), `:5012-5015`
  (wyjątek tylko dla `.notes` i pól tekstowych); `styles/components.css:303-309` (`overflow-x: clip`).
- Dowód: tabela ma 2702 px (Glass 1920), 3166 px (Glass 2560), 4739 px (Legacy) w oknie 544-578 px. Widać tylko
  kolumnę When; "What the button does" i "Repair" w całości za krawędzią, 0 z 11 przycisków widocznych, bez paska.
  Przy szerokości 1400 px, którą dałby `fitKitWidth`, nadal 0.
- Skutek: GM ma opisy objawów i nie ma czego nacisnąć; PANEL-01 w praktyce wraca do konsoli.
- Zalecenie: `notes` na kolumnach symptom i does (albo `white-space: normal` dla `.drpg-window-repairs td`), rozważyć
  `fit: true`, zmierzyć w style-harness w obu motywach i językach.

**UX-02 - Okno Uczniowie ucina Microphone i Motives** (pewność wysoka, do sprawdzenia przy stole)
- Gdzie: `scripts/gm-students.mjs:247-256`, `:319-321`, `:375`, `:50-52`; limit `scripts/windows.mjs:68`,
  `styles/danganronpa.css:403`; `styles/components.css:303-309`.
- Dowód: tabela 1747 / 1933 / 2112 px (Glass 1920 / Glass 2560 / Legacy; PL 1692-2011 px) przy 1366 px miejsca.
  Glass 1920: Microphone ucięta, Motives poza oknem; Glass 2560 i Legacy: Connection ucięta, Microphone i Motives
  poza oknem; 7 z 30 przycisków poza oknem, bez przewijania w bok. Na zrzucie "PlayerThree, connectec".
- Skutek: GM nie zmieni mikrofonu ucznia ani nie otworzy jego celów z tego okna. Kolumny 1.2.130 wypchnęły tabelę.
- Zalecenie: własny `--drpg-window-max` dla okna albo przewijanie w bok; ukrywać trzy kolumny Monocuba, gdy nikt
  nim nie jest (ok. 210 px samych "-"); zawijać Connection.

### Minor

**UX-03 - Przy pełnej klasie panel GM-a otwiera się bez zegara i "Dalej" na ekranie** (pewność średnia)
- Gdzie: `scripts/gm-panel.mjs:1253-1269` (case line, Primary GM, Players, tabela akcji, dopiero potem kampania,
  zegar, Skip the Eclipse, Dalej, kafelki), `:1367`.
- Dowód (model: wiersze powielone do 16 uczniów i 15 graczy): Glass 1920 - widoczne 897 px, zegar od y=1000,
  Dalej od 1146; Glass 2560 - widoczne 1245 px, Dalej od 1322. Przy 4 uczniach w Glass 1920 kafelki "The case" już
  pod krawędzią.
- Skutek: GM przewija przy każdym otwarciu. Lista Players (1.2.130) powtarza tabelę i kolumnę Connection.
  Tabelę na górze zamówił właściciel, więc rzecz jest w kolejności, nie w treści.
- Zalecenie: zegar i Dalej nad tabelą albo zwinięta lista Players ("15/16 connected"); do decyzji właściciela.

**UX-04 - Historia powiadomień po polsku: "Oznacz wszystkie jako przeczytane" wychodzi poza kartę**
(pewność średnia, do sprawdzenia przy stole)
- Gdzie: `lang/pl.json:9581`; `scripts/notice-history-app.mjs`, okno 420 px.
- Dowód: treść 436 px (Glass) i 596 px (Legacy) w oknie 420 px; w Legacy napis urwany na "Oznacz wszystkie j",
  w Glass przycisk wystaje za ramkę, licznik w trzech liniach. EN mieści się.
- Zalecenie: zawijanie przycisku pod licznik albo krótszy napis.

**UX-05 - Cele: "Refuse / Odmów" na przycisku, "rejected / odrzucony" w stanie i powiadomieniach** (pewność wysoka)
- Gdzie: `lang/en.json:6612`, `:6631`, `:6640-6646`; `lang/pl.json:7072`, `:7091`, `:7102`, `:7104-7110`;
  `docs/glossary.json:993-1000` (PL "Odmów", "Odrzuć" zakazane w UI).
- Dodatkowo PL "{gm} zaliczył cel" i "{gm} odrzucił zgłoszenie" - męska forma przeszła przy imieniu GM-a, a
  przewodnik w takim miejscu przechodzi na czas teraźniejszy (`docs/text-style.md` PL17, para N28).
- Zalecenie: ujednolicić do glosariusza; do potwierdzenia z audytem tekstów.

### Nit

- **UX-06 - Kafelki bez rysunku motywu**: Motives (`fa-bullseye`, `gm-panel.mjs:526`), Settings (`fa-sliders`,
  `:326`), Everybody in one voice room (`fa-people-group`, `:392`) nie mają reguł w `styles/pixel-icons.css` pod
  Glass (pozostałe 16 kafelków ma po 3); w Legacy bez ikony wyrenderowały się Sound, Announcement i Motives. Przy
  stole w ich miejscu stanie glif Font Awesome obok pikselowych (do sprawdzenia przy stole).
- **UX-07 - Wstęp Repairs językiem konsoli** (`lang/en.json:8249`): "(game.drpg)", "the console stays the second road".
- **UX-08 - Lista Players jako jedno zdanie** (`gm-panel.mjs:1309-1312`): "PlayerOne plays Aiko Hoshino connected",
  stan nieoddzielony.
- **UX-09 - "REINFORC / ED"**: nagłówek kolumny Reinforced w tabeli Investigation łamie się w środku słowa (Glass 1920).
- **UX-10 - "Note" i "My notes"** w komunikatorze gracza brzmią prawie tak samo; różnicę mówi dopiero treść
  zakładki (pewność niska).
- **UX-11 - Cele kliknięć**: Legacy - przyciski 17-19 px wysokości (Map, Table, +/-, Add deduction), Glass - pola
  wyboru 22x22 px; odstępów z WCAG 2.5.8 nie mierzyłem, arkusz Foundry może to zmienić (pewność niska).

## Czego nie dało się sprawdzić

- **Arkusz postaci i zakładka Personal**: arkusz Daggerheart nie rysuje się poza Foundry; zakładkę oceniłem tylko z
  kodu (`motives-ui.mjs:62-135`) i tekstów. Wygląd, miejsce sekcji celów nad biografią i czytelność - do
  sprawdzenia przy stole.
- **Prawdziwy Foundry v14 i Forge**: brak arkusza core i Font Awesome; szerokości okien, wysokości przycisków i pól
  formularzy mogą wyjść inaczej. Wszystkie znaleziska wyglądu mają `needsTable: true`.
- **Karty czatu i decyzji GM-a** (Take over, Withdraw, cofnięcie z pytaniem, karty celów), **okna DialogV2 z
  pytaniami w przepływie** (morderstwo, odkrycie ciała, werdykt krok po kroku): sonda ich nie przechwytuje bez
  zbudowanego stanu; oceniłem je tylko z tekstów.
- **Dźwięk jako sygnał** i **czytnik ekranu** (`game.drpg.a11y()`): wymagają stołu i słuchu; nie mierzyłem.
- **Animacje w ruchu** (pulsowanie witraża, przejścia faz): zrzuty robione z `?still=1`; liczby klatek są w
  `game.drpg.fps()` przy stole.
- **Liczba kliknięć do typowych zadań**: policzona tylko tam, gdzie widać ją w oknach (np. Repairs: 0 możliwych
  kliknięć, UX-01); pełnych przepływów (dzień, Eclipse, morderstwo, rozprawa) nie przeszedłem w przeglądarce.
- **UX-03** jest modelem (sklonowane wiersze), nie światem z 16 uczniami.

## Jak powtórzyć

1. `cd audit/harness && npm ci`
2. `DRPG_CAPTURE_OUT=<tmp>/win-en node cluster.mjs probes/08-capture-windows.mjs` (i z `DRPG_CAPTURE_LANG=pl`)
3. Serwer z drzewem repozytorium, w którym `audit/windows` wskazuje na `<tmp>/win-en`; otworzyć
   `/audit/style-harness.html?w=students&fit=1` (albo `repairs` z dodatkowego przechwycenia) w 1920x1080, ustawić na
   `body` i `html` `--drpg-sg-scale: 0.85` i `--drpg-ui-scale: 0.75`, porównać `scrollWidth` tabeli z szerokością
   `.drpg-kit-body`.
