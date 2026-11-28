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
