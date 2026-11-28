# Audyt 1.2.130 - drogi rozwoju

Przeczytane 28.11.2026 na `main` przy 18aa599c (wydanie v1.2.130), tylko odczyt modułu. Dane maszynowe:
[ROADMAP.json](ROADMAP.json) - 10 mocnych stron, 20 znalezisk (RM-01..RM-20), 33 drogi (RP-01..RP-33).
Oznaczenia: **[F]** fakt z dowodem, **[O]** opinia; pewność przy każdej pozycji w JSON.

## Podsumowanie

1. [F] Moduł jest duży i dojrzały w tym, co robi: 278 plików kodu (250 tys. linii, bez cykli importów), około 3160
   testów, 57 scenariuszy, CI zielone na commicie wydania w około 55 minut.
2. [F] Zmiany 1.2.130 nie działały jeszcze na prawdziwym Foundry. Bramka lokalna nigdy nie przeszła (1 z 9 części).
   Pomiar wydajności przy stole nie istnieje. Jedyny pomiar na prawdziwym serwerze to przebieg na Forge na 1.2.129:
   58 testów niezaliczonych wobec 0 w harnessie.
3. [F] W czasie przerwy najbardziej ruchomą zależnością jest Daggerheart: 2.13.4 wyszedł 27.11.2026, a moduł ma
   zweryfikowane 2.12.9 i 18 punktów styku z wewnętrznymi klasami systemu. Foundry v15 nie ma jeszcze wersji
   testowej. LiveKit AVClient nie miał wydania od czerwca.
4. [F] Rejestry planu rozjechały się z decyzjami:
   - `stages.json`, `release.md`, METHOD i bramka mówią 1.3.0, a D2-01 mówi 2.0.0;
   - sześć etapów (E39, E40, E43, E53, E58, E83) ma kod na main, a w rejestrze stoi jako niewydane;
   - 84 wiersze pytań do właściciela stoją na domyślnych odpowiedziach.
5. [F] Tygodniowy przebieg CRLF whole był czerwony 3 razy na 3. Pełny `npm test` nie mieści się w limicie na
   4 rdzeniach.
6. [O] Najważniejsze przed przerwą jest zamrożenie: kopia świata, nieaktualizowanie Foundry, Daggerhearta i modułów
   w kampanii, jedna tabela wersji "sprawdzone na" i spisanie, gdzie leży wiedza poza repo. Wszystkie te kroki są
   tanie.
7. [O] Po powrocie kolejność jest taka:
   - najpierw przegląd wersji i przebieg S0 oraz suite na Forge;
   - potem końcowe sprawdzenie D2-15, porządki D2-19 i 2.0.0;
   - nowe funkcje dopiero po 2.0. Największy zysk przy stole dałyby Free Time, przykładowy rozdział i narzędzia autora
     sprawy.
8. [O] Do odjęcia jest mniej martwego kodu, niż sugeruje rozmiar: tylko 76 z 5466 eksportów nie jest nazwanych w
   innym pliku. Do odjęcia i uproszczenia nadaje się głównie proces: druga bramka, stale czerwony workflow, rosnąca
   lista LIVE, nieegzekwowane handbook-facts i archiwum dokumentów.

## Mocne strony - baza do rozwoju

| Mocna strona | Dlaczego pomaga w rozwoju | Dowód |
| --- | --- | --- |
| Kultura pomiaru | Po przerwie wiadomo, czemu wierzyć: to, czego nie sprawdzono, jest zapisane jako niesprawdzone | CLAUDE.md "Measure, then say"; `audit/gate/local-gate.json` `reason`; notatki v1.2.130 "Checked" |
| Sieć testów | 2213 testów tierów 0-1, około 950 tier 2, 57 scenariuszy, 26 części `check.mjs`; CI 55 min na 18aa599c | notatki v1.2.130; Actions run 46184345210 |
| Brak cykli importów | Nowe funkcje da się dokładać w nowych plikach (linie T2-T5 tak robiły) | pomiar: 0 cykli w 278 plikach bez testów |
| Rejestr styku z Foundry i Daggerheartem | 58 wierszy w `scripts/patches.mjs` (36 Foundry, 18 Daggerheart, 3 Dice So Nice, 1 Isometric); moduł ustępuje przy zmienionym kształcie kodu systemu | `patches.mjs`; `roll-draw.mjs` `reviewBuild`; `docs/dev/DH212/STATUS.md` |
| Rejestry decyzji | D2-01..D2-33, `stages.json`, R-REGISTRY, id LIVE | `docs/dev/v2/DECISIONS.md` |
| Dwa języki pod kontrolą | parytet EN/PL sprawdzany; handbooki w obu językach | `check parity`, `check prose` |
| Szeroki zakres gatunku | Daily Life, Eclipse, morderstwo, Remnanty, Class Trial z ośmioma formami debaty i minigier, Monokuma, Mastermind, Widzowie, cele graczy | `gm-handbook.en.md` sekcje 6-15 |
| Testy na Forge istnieją i działają | S0-S8 przebiegły na 1.2.129 (suite: 1931 zaliczonych, 58 niezaliczonych, 80 pominiętych; soak 120 min bez przeładowań) | `docs/dev/v2/F3-forge-PC-2.md` |
| Diagnostyka przy stole | `perf()`, `fps()`, `checkState()`, `diagnoseSecrets()`, okno Naprawy | CLAUDE.md; `scripts/state-check.mjs` |
| Paczka i licencje | powtarzalny zip, CC0, licencje fontów zmierzone, DRPG Pixel | `docs/dev/e26/STATUS.md` |

## Przed przerwą (w tej kolejności)

| # | Co | Koszt | Dlaczego | Pozycja |
| --- | --- | --- | --- | --- |
| 1 | Kopia zapasowa świata kampanii i świata `drpg-qa-forge` (nieuruchomionego, stan wyjściowy D2-15), poza Forge | S | 1.2.130 uruchomi w kampanii 3 nowe migracje, nietestowane na Foundry; kopia sprzed 1.2.63 już raz zginęła (`perf-baseline.json` `worldCopy: lost`) | RM-01, RP-01 |
| 2 | Nie aktualizować w kampanii Foundry, Daggerhearta ani modułów w czasie przerwy. Nie sprawdziłem, czy Forge pozwala przypiąć wersję: trzeba to sprawdzić u siebie | S | Daggerheart 2.13.4 już wyszedł; moduł zweryfikowany na 2.12.9 | RM-02, RP-01 |
| 3 | Zdecydować, czy 1.2.130 trafia do kampanii przed powrotem. Rekomendacja [O]: nie, dopóki S0 i suite nie przejdą na kopii świata testowego (zmierzone na 1.2.129: S0 195 s, suite 990 s) | S | nikt jeszcze nie widział tych zmian na v14 | RM-01 |
| 4 | Jedna tabela "sprawdzone na": Foundry 14.370, Daggerheart 2.12.8 (Forge), Dice So Nice 6.4.5, Isometric 14.0.6, LiveKit 0.6.8, forge-vtt 1.14.10; obok tego, co mówi `module.json` | S | dziś trzy miejsca podają różne wersje | RM-15 |
| 5 | CRLF whole: wyłączyć harmonogram albo dopisać, że czerwień jest znana (GitHub i tak wyłączy go po 60 dniach bez aktywności) | S | 3 z 3 przebiegów czerwone | RM-03, RP-04 |
| 6 | Zapisać w repo, gdzie leży plan "droga do 2.0" i notatki spoza repo (METHOD.md:3-5); nie usuwać `claude/plan-130` bez tagu | S | plany etapów są tylko na tej gałęzi; bus factor | RM-12, RP-02 |
| 7 | Jeśli starczy czasu: hurtowo przyjąć albo zmienić domyślne odpowiedzi (jeden wpis w DECISIONS.md) | S | 84 wiersze plus pytania E39, E40, E43 i E58 | RM-08, RP-03 |

## Po powrocie - od czego zacząć

1. Przeczytać:
   - ten plik;
   - `docs/dev/v2/DECISIONS.md`;
   - sekcję "Checked" notatek v1.2.130;
   - raporty pozostałych audytów 130.
2. Sprawdzić wersje: najnowsze Foundry v14 (albo status v15), Daggerheart, Dice So Nice, Isometric, LiveKit, Forge.
   Porównać je z `scripts/patches.mjs` i z tabelą z kroku 4 przed przerwą.
3. W `audit/harness` uruchomić `npm ci && npm run quick`. Podnieść Playwright, jeśli Foundry wymaga nowszego Chromium
   (dziś 141 wobec wymaganego 146, RM-13).
4. Uruchomić `ci.yml` przez dispatch na `main` i sprawdzić, czy jest zielony na aktualnym obrazie runnera.
5. Na kopii świata testowego na Forge uruchomić `audit/forge` S0 (`doctor.mjs`) i `suite.mjs`. Wynik porównać
   z F3-forge-PC-2.md (58 niezaliczonych na 1.2.129).
6. Jeśli Daggerheart jest nowszy, zrobić przegląd kontraktu metodą DH212 (RP-06). Dopiero potem podnieść `verified`.
7. Dalej według planu: D2-15 (RP-05), porządki D2-19 (RP-07, RP-08), 2.0.0. Nowe funkcje dopiero po 2.0.

## Drogi według rodzaju (kolejność rekomendowana)

**Proces**
1. RP-01 i RP-02 zamrożenie i dokument powrotu (teraz).
2. RP-04 CRLF whole (teraz).
3. RP-03 domyślne odpowiedzi (teraz).
4. RP-08 wiersze etapów (przed 2.0).
5. RP-07 porządki D2-19 (przed 2.0).
6. RP-09 jedna bramka (przed 2.0).
7. RP-14 tryb utrzymania w METHOD (przed 2.0).
8. RP-13 przycięcie listy LIVE (po 2.0).
9. RP-29, RP-30, RP-33 archiwum, handbook-facts, zasada długości.

**Technika**
1. RP-05 D2-15 na Forge (przed 2.0).
2. RP-06 kontrakt z Daggerheartem (przed 2.0).
3. RP-10 niestabilne testy (przed 2.0).
4. RP-28 stare API (przed 2.0).
5. RP-11 kalibracja shimu (po 2.0).
6. RP-12 v15, gdy będzie wersja testowa (po 2.0).
7. RP-27 i RP-31 (po 2.0).

**Gra**, wszystko po 2.0:
1. RP-32 najpierw pomiar przez balance log.
2. RP-15 Free Time.
3. RP-19 opisany tryb jednego GM-a.
4. RP-17 szablony motywów "do zabicia".
5. RP-18 minigry procesu.
6. RP-16 większe stoły.
7. RP-20 gra asynchroniczna: **nie robić**.

**Treść**, po 2.0:
1. RP-24 startowy regulamin i polskie tabele (tanie).
2. RP-22 przykładowy rozdział, który jest też światem testowym.
3. RP-23 narzędzia autora.

**Dystrybucja**
1. RP-26 README (przed 2.0).
2. RP-21 głos i izometria opcjonalne (po 2.0).
3. RP-25 katalog pakietów: tylko jeśli właściciel chce innych stołów, po RP-21 i RP-22.

## Dodać

| Kolejność | Droga | Wartość | Koszt | Kiedy |
| --- | --- | --- | --- | --- |
| 1 | RP-01 zamrożenie na przerwę (kopia, wersje, tabela "sprawdzone na") | wysoka | S | teraz |
| 2 | RP-02 dokument powrotu i spis wiedzy poza repo | wysoka | S | teraz |
| 3 | RP-24 startowy regulamin szkoły i polskie tabele przedmiotów: lista zasad zaczyna się pusta; 20 tabel jest tylko po angielsku (`gm-handbook.en.md:956-958`) | średnia | S | po 2.0 |
| 4 | RP-22 przykładowy rozdział: mapa, sprawa z Key Remnants i Autopsy, plan procesu. Moduł nie ma `packs` ani map, dźwięków czy sprawy (README.md:242, `gm-handbook.en.md:1756`), a testy nie mają świata-fixture (16 pozycji LIVE klasy F) | wysoka | L | po 2.0 |
| 5 | RP-15 Free Time: więzi, prezenty, karta ucznia. W `scripts/` i handbookach nie ma takiej mechaniki, jest tylko komentarz w `monokuma.mjs:4` | wysoka | M | po 2.0 |
| 6 | RP-23 narzędzia autora: szablon sprawy, eksport i import rozdziału, checklista rozdziału | wysoka | M | po 2.0 |
| 7 | RP-17 szablony motywów "do zabicia" jako opcja. Uwaga: D2-23 i D2-24 świadomie usunęły stary motyw | średnia | S | po 2.0 |
| 8 | RP-18 minigry procesu: Hangman's Gambit, pojedynek Rebuttal, sekwencja egzekucji | średnia | M | po 2.0 |

## Odjąć

Ocena zysku, kosztu i ryzyka usunięcia. Wszystko wymaga zgody właściciela; D2-02 mówi "nic nie jest wyłączane",
więc pozycje dotyczące funkcji są propozycją do decyzji, nie rekomendacją do wykonania bez pytania.

| Kolejność | Co | Dowód | Zysk | Ryzyko usunięcia | Kiedy |
| --- | --- | --- | --- | --- | --- |
| 1 | RP-04 harmonogram CRLF whole | 3 z 3 przebiegów czerwone; nic go nie wymaga (`crlf-whole.yml:18`) | koniec stałej czerwieni | traci się jedyny przebieg całości w jednej kolejności (znalazł raz zależność od kolejności, METHOD.md Lessons 26.10); CRLF w shardach zostaje | teraz |
| 2 | RP-29 archiwum dokumentów i gałęzi | `docs/dev` 571 plików, 150 MB, 289 PNG; `audit` 50 MB; około 195 gałęzi zdalnych | szybszy klon, mniej szumu przy szukaniu | utrata planów z `claude/plan-130`, więc najpierw tag `archive/pre-2.0` (D2-19) | przed 2.0 |
| 3 | RP-28 stare nazwy API `motive`/`setMotive` | `scripts/api.mjs:203`; LINE-T5 pytanie 11.3; `api-surface.json` 480 kluczy, 9 aliasów | mniejsza powierzchnia | makra kampanii mogą ich używać | przed 2.0 |
| 4 | RP-30 handbook-facts (albo wymusić, albo usunąć) | nieaktualne, nic ich nie trzyma (LINE-T2 sekcja 9 pkt 5, LINE-T5 sekcja 9) | linie przestają je poprawiać ręcznie | `tools/handbook-facts.mjs` istnieje: przed usunięciem spis odwołań | przed 2.0 |
| 5 | RP-27 Monokuma Legacy jako drugi wymiar testów | 159 selektorów `drpg-theme-monokuma-legacy` wobec 2845 `stained-glass`; dwie części bramki na motywy; 14 linii handbooka GM-a | mniej przebiegów i opisów; kod Legacy to baza CSS, więc oszczędność jest głównie w testach | D2-02 i D2-03: decyzja właściciela; gracze mogą lubić stary wygląd | po 2.0 |
| 6 | RP-31 martwe eksporty | 76 z 5466 nie jest nazwanych w żadnym innym pliku | niski | odwołania dynamiczne mogą umknąć pomiarowi | po 2.0 |
| - | Mechaniki rzadko używane | nie da się ich wskazać bez danych: 213 ustawień (141 client, 74 world), 16 Despair Calls | - | ciąć bez pomiaru to zgadywanie | najpierw RP-32 |

## Uprościć

| Kolejność | Co | Dowód | Zysk | Ryzyko | Kiedy |
| --- | --- | --- | --- | --- | --- |
| 1 | RP-03 domyślne odpowiedzi rozstrzygnięte hurtem | 84 wiersze pytań w LINE-T*-REPORT.md | decyzje zamiast domysłów | małe | teraz |
| 2 | RP-08 wiersze sześciu etapów w `stages.json` | `version: null`, `touches: null`; kod jest na main | rejestr mówi prawdę | małe | przed 2.0 |
| 3 | RP-07 porządki D2-19 z jedną poprawką planu 1.3.0 na 2.0.0 | RM-06: `stages.json` E26, `release.md:76`, METHOD sekcja 9, `gate-lib.mjs:20` | jeden obowiązujący plan | usunięcie czegoś używanego, czemu zapobiega metoda D2-19 | przed 2.0 |
| 4 | RP-09 jedna bramka "prawdziwy Foundry" (Forge wg D2-17), piaskownica jako opcja | `local-gate.json`: 1 z 9 części, `hmac: null`, nigdy passed; Forge działa | mniej mechanizmu, który nie działa | Forge to też miejsce kampanii (D2-05) | przed 2.0 |
| 5 | RP-14 tryb utrzymania w METHOD.md | quick gate to około 20% tokenów etapów (METHOD.md sekcja 3) | tańsze drobne poprawki przy jednej osobie | słabsza kontrola, więc tylko dla zmian bez `touches` | przed 2.0 |
| 6 | RP-26 README: licencje fontów | Credits mówi OFL dla wszystkich trzech, E26 zmierzył Special Elite jako Apache 2.0 | prawdziwe README | brak | przed 2.0 |
| 7 | RP-13 lista LIVE przycięta | 821 numerowanych pozycji (do 950); E58: 46 zmierzonych i 8 zamkniętych z 565 | krótka lista do zrobienia przy stole | zamykać tylko klasę C i dublety, nie bez pomiaru | po 2.0 |
| 8 | RP-19 jeden GM jako opisany tryb | prace 2.0 szły pod 2 GM-ów i 4 graczy (BRIEF.md:48) | prostszy start dla typowego stołu [O] | małe | po 2.0 |
| 9 | RP-21 głos i izometria opcjonalne | trzy twarde wymagania (`module.json`) | mniejsza bariera; ochrona przed porzuceniem LiveKit | rozgałęzienie do testów; `voice.mjs` ma 2854 linie | po 2.0 |
| 10 | RP-33 jedna zasada długości plików | `tools/check.mjs:1949-1976`: 9 wyjątków, jeden sufit; `config.mjs` (5954), `murder-rules.mjs` (5254), `fog.mjs` (5081) i `settings.mjs` (4918) poza zasadą | prostsza reguła | wymusi duże podziały | po 2.0 |

## Ryzyka

| Ryzyko | Prawdopodobieństwo [O] | Skutek | Co ogranicza | Pozycja |
| --- | --- | --- | --- | --- |
| Aktualizacja Daggerhearta w przerwie | wysokie (2.13.4 już jest) | funkcja cicho wyłączona (moduł ustępuje) albo błąd arkusza | nie aktualizować; DH212 po powrocie | RM-02 |
| Migracje 1.2.130 w kampanii bez testu na v14 | średnie | uszkodzone dane, jeśli migracja zawiedzie | kopia świata; S0 i suite na kopii | RM-01 |
| Foundry v15 | niskie w perspektywie kilku miesięcy (brak wersji testowej 28.11.2026) | przegląd 36 wierszy styku z Foundry | śledzić; ApplicationV1 znika dopiero w v16 | RP-12 |
| LiveKit AVClient porzucony | średnie [O] (brak wydania od 16.06.2026) | moduł nie startuje bez wymaganego modułu | RP-21 | RM-14 |
| Utrata wiedzy (bus factor, notatki poza repo, gałęzie) | średnie | powrót trwa dłużej albo powtarza pracę | RP-02, tag przed usunięciem gałęzi | RM-12 |
| Narzędzia testowe się zestarzeją (Playwright, Node, runner GitHub) | średnie | CI albo Forge-kit nie wystartują | krok 3-4 powrotu | RM-13 |
| Marka i dane osobiste przy szerszej dystrybucji | niskie przy prywatnym stole | prośba o zmianę nazwy; ekspozycja danych | przeczytać wytyczne fan-content; usunąć dane z bieżących plików | RM-17, RM-18 |

## Znaleziska (skrót; pełne w JSON)

| Id | Waga | Tytuł |
| --- | --- | --- |
| RM-01 | major | Zmiany 1.2.130 nie działały na prawdziwym Foundry; kampania uruchomi przy nich 3 nowe migracje |
| RM-02 | major | Daggerheart 2.13.4 nowszy niż zweryfikowany 2.12.9; 18 punktów styku |
| RM-03 | major | CRLF whole czerwony 3 z 3 |
| RM-04 | major | Pełny `npm test` ponad limit na 4 rdzeniach; stare liczby czasu |
| RM-05 | major | Bramka lokalna nigdy nie przeszła; brak pomiaru wydajności przy stole |
| RM-06 | major | Plan w narzędziach 1.3.0, decyzja 2.0.0 |
| RM-07 | major | Sześć etapów niewydanych w rejestrze, a z kodem na main |
| RM-08 | minor | 84 wiersze pytań na domyślnych |
| RM-09 | major | Niestabilne testy odłożone |
| RM-10 | minor | Długie pliki i wyjątki od limitu |
| RM-11 | major | Przepaść harness - v14 zmierzona, niedomknięta |
| RM-12 | major | Bus factor, wiedza poza repo |
| RM-13 | minor | Chromium Playwrighta starsze, niż wymaga Foundry |
| RM-14 | minor | LiveKit bez wydania od czerwca |
| RM-15 | minor | Wersje deklarowane różnią się od mierzonych |
| RM-16 | minor | Moduł niegotowy dla obcych stołów; README o fontach |
| RM-17 | minor | Dane osobiste w publicznych dokumentach roboczych |
| RM-18 | minor | Marka w nazwie (ryzyko, bez porady) |
| RM-19 | nit | Nieaktualne liczby w CLAUDE.md i regułach |
| RM-20 | minor | Wydajność dużych grup i słabego sprzętu niezmierzona |

## Źródła zewnętrzne (odczyt 28.11.2026)

| Fakt | Źródło | Pewność |
| --- | --- | --- |
| Foundry 14.370 (V14 Stable 12, 02.11.2026) najnowsze stabilne | foundryvtt.com/releases/14.370 (fragmenty wyszukiwania, strona niedostępna z tej sesji) | średnia |
| v15: głosowanie funkcji, brak wersji testowej; ApplicationV1 usuwane w v16 | foundryvtt.com/article/v15-patreon-vote/; foundryvtt.wiki/en/development/api/applicationv2 | średnia |
| Daggerheart 2.13.4, commit 27.11.2026, compatibility min 14.364, verified 14.371 | github.com/Foundryborne/daggerheart (tagi, system.json) | wysoka |
| avclient-livekit 0.6.8 z 16.06.2026, bez nowszych commitów | github.com/bekriebel/fvtt-module-avclient-livekit | wysoka |
| Dice So Nice 6.4.5 (04.11.2026), Isometric 14.0.6 (22.10.2026) | gitlab.com/riccisi/foundryvtt-dice-so-nice; github.com/arlosmolten/isometric-perspective | wysoka |
| Forge: v14 dostępne od kwietnia 2026, obecny kanał "Recommended" nieznany | blog.forge-vtt.com/april-2026-developer-update/ | średnia |
| Wytyczne fan-content Spike Chunsoft (19.03.2026 wg prasy; strony nie czytałem) | spike-chunsoft.co.jp/fancontent-guidelines/ | średnia (tylko istnienie) |

Do sieci nie wysłano nazw ani danych właściciela czy świata; szukano tylko publicznych nazw pakietów.

## Czego nie sprawdziłem

- Przyczyny czerwieni CRLF whole (logi niedostępne w tej sesji).
- Czy Forge pozwala przypiąć wersje Foundry, systemu i modułów w świecie.
- Treści planu właściciela "droga do 2.0" (poza repo) i tabeli rdzeń / drugi krąg (D2-02, sekcja F0 tego planu).
- Historii git sprzed płytkiego klonu: liczby autorów dotyczą tylko widocznej historii.
- Częstości użycia funkcji przy stole. Dlatego "Odjąć" nie wskazuje mechanik gry: bez danych byłoby to zgadywanie
  (RP-32).
- Niczego nie uruchamiałem na Foundry. Testów harnessu w tej sesji też nie uruchamiałem: liczby testów pochodzą
  z notatek wydania i z CI.
