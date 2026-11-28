# Audyt tajności i bezpieczeństwa - Danganronpa RPG 1.2.130

Gałąź `main`, commit `18aa599c` (wydanie 1.2.130). Audyt tylko do odczytu: moduł i istniejące testy bez zmian. Próby
leżą w `docs/dev/v2/audit-130/probes/` (P1-P5) i uruchamia się je z `audit/harness`:
`node cluster.mjs ../../docs/dev/v2/audit-130/probes/<plik>.mjs`. Każda jest "probe" (zapisuje, co widziała; nie
zalicza i nie oblewa), a jej odczyty są w `audit/harness/results/probes/<plik>.json`. Wszystkie liczby niżej
odczytano tutaj 28.11.2026 w headless harnessie (jsdom i shim Foundry, 4 klienty: GM i trzech graczy), nie na
prawdziwym Foundry v14.

## Podsumowanie

Model zaufania 1.2.130 trzyma się dobrze tam, gdzie moduł sam decyduje, co wysyła. Nie znalazłem żadnej nowej drogi,
którą przeglądarka gracza dostaje imię zabójcy, ofiarę albo słowa cudzego celu. Teksty Personal i Relationship Motive
oraz słowa ukrytego Monokuma Motive (P1, część A) nie trafiły do p2 ani p3 na żadnej powierzchni, a każde
fałszerstwo nowych akcji mostu `motive.*` i podrobiony pakiet `motives.mine` z konsoli p2 zostały odrzucone (P1, część B).
Scenariusze bezpieczeństwa są tu zielone: 72-canary 164/167 (3 to znane limity Foundry), 30-security 315/317 (2 znane),
21-masked-killer 29/30 (1 znany), 11-killer-secrecy 15/15. Słabe miejsca leżą tam, gdzie Foundry wysyła dokumenty
wszystkim, a moduł trzyma na nich coś, co jest czyjąś przewagą w grze. Najpoważniejsze (SC-01, major): odczyt
przeanalizowanego Truth Bulleta (`analyzedText`, `tiedToCrime`, `sourceAction`) stoi we flagach przedmiotu na karcie
posiadacza. Konsola każdego gracza czyta go bez Analyze, więc "udostępnij bez analizy" (S0-ANSHARE) nie działa wobec
konsoli. Drugie (SC-02, minor): pochodzenie kopii (D2-30) da się wywnioskować z prawdziwej drogi Share, chociaż samo
pole pochodzenia już nie wycieka. Pozostałe znaleziska to metadane i jedno niezweryfikowane założenie o Foundry
(`recipients`, SC-04), na którym stoi cały prywatny kanał. Razem: 0 blocker, 1 major, 4 minor, 2 nit.

## Zalety (konkretnie, z dowodem)

| # | Zaleta | Dowód |
| --- | --- | --- |
| Z1 | Jedno źródło prawdy o tym, czego dane świata nie mogą zawierać (`WORLD_SECRET_RULES`), sprawdzane przez suite (R9, R190) i przez kanarka po każdej fazie rozdziału | `scripts/world-secrets.mjs`; 72-canary tutaj 164/167, 0 failed, 3 expected red (foundry-hidden-tokens, foundry-actor-items, S17-64) |
| Z2 | Cele graczy: słowa tylko w GM store i w kopii właściciela, adresowanej (`recipients: [userId]`), przyjmowanej tylko od GM-a i tylko dla własnych postaci | P1 A: markery Personal/Relationship/raportu/powodu odrzucenia na p1 (socket `motives.mine`, `mineMotives`, karta), na p2 i p3 zero trafień; `motives.mjs:496`, `:546-548` |
| Z3 | Ukryty Monokuma Motive: ustawienie świata ma `hidden: true` i puste `text`/`penalty`, słowa tylko u GM-ów | P1 A: `monokuma()` u GM-a zwraca `text: ""`, `penalty: ""`; markery HIDDENMK i PENALTY nie ma nawet u p1; `rules.mjs:159-177` |
| Z4 | Nowe akcje mostu są zadeklarowane w tabeli ze strażnikami (`gmOnly` dla `motive.set`/`motive.rule`, `owns` + `notSpectator` dla `motive.report`, `ask.withdraw` przywiązane do nadawcy) | P1 B: raport p2 o Aiko, `motive.set` i `motive.rule` z konsoli p2 odrzucone; rekord GM-a bez zmian; `bridge-table.mjs:1687-1700` |
| Z5 | Kopia gracza odrzuca pakiet podrobiony przez innego gracza (`replyForMe`) | P1 B: `motives.mine` od p2 do p1 z "FORGED-BY-P2" nie zmienił kopii p1 |
| Z6 | Prywatne karty w czasie incydentu i maski są automatycznie "zawoalowane" (bez mówiącego, do wszystkich, słowa tylko do adresata) | `secret.mjs:1290-1294` `incidentVeils`; P1 C: "Someone tried to kill you, and failed." u p2 jako karta Monokumy do wszystkich |
| Z7 | Rejestr znanych przecieków jest uczciwy: klasa, waga, który scenariusz go odtwarza; tożsamości zabójcy nie wolno odłożyć jako "metadata" | `audit/harness/known-leaks.json` (14 wpisów, w tym dwa `killer-identity` high nazwane wprost) |
| Z8 | Poprawki z 1.2.130 działają: pochodzenie kopii nie jest już flagą przedmiotu (D2-30), wiadomość rzutu incydentu nie mówi, że była incydentu (D2-33) | 72-canary: checki `bullet.copyOrigin` i "names neither Chie nor p3, and says nothing of the incident" zielone |
| Z9 | Kopia sprawy na serwerze: nazwa poza danymi świata, 128 losowych bitów, zapis wstrzymany, gdy gracz ma FILES_BROWSE/UPLOAD, a na Forge odmowa hosta mówiona raz | `case-copy.mjs`; trust-model.md "The case's copy on the server"; 34-case-seal w CI |
| Z10 | Fałszerstwa rzutów i arkusza od strony konsoli są mierzone jak przeciwnik (83-roll-integrity), a 30-security sprawdza podrobione pakiety każdej rodziny | 30-security tutaj 315/317, 0 failed |

## Znaleziska według wagi

### SC-01 (major) - odczyt przeanalizowanego Truth Bulleta jest w danych świata

- **Gdzie:** `scripts/truth-bullets.mjs:528-551` (`publishReading`: `analyzedText`, `tiedToCrime`, `sourceAction`,
  `analyzed` i `system.description` zapisywane na przedmiot).
- **Dowód (P5):** GM tworzy bullet Aiko z `analyzedText` = marker i publikuje odczyt tak, jak robi to Analyze. Aiko (p1)
  udostępnia go Botanowi z `analysis: false` (S0-ANSHARE). Kopia Botana rodzi się nieprzeczytana (PASS), ale konsola p2
  (odbiorcy) i p3 (obcego) czyta z przedmiotu Aiko `analyzed: true`, `analyzedText: "CANARY-AUDIT-READING-7"`,
  `tiedToCrime: true`, `sourceAction: "directMurder"`.
- **Repro:** `node cluster.mjs ../../docs/dev/v2/audit-130/probes/P5-reading-on-item.mjs`, checki 2 i 3 FAIL.
- **Wpływ:** gracz z konsolą zna wynik każdej analizy każdego ucznia ("czyja krew", czy dowód jest związany ze zbrodnią,
  z jakiej akcji pochodzi) bez płacenia za Analyze. Zabójca z konsolą wie, co śledczy już ustalili. Wybór "udostępnij
  bez analizy" chroni tylko wobec interfejsu. Klasa jest znana (`foundry-actor-items`, waga "info"), ale skutek dla
  odczytów Truth Bulletów nie jest nigdzie wpisany, a kanarek nie sieje markera w `analyzedText` posiadacza.
- **Realny przy stole:** tak, wymaga tylko konsoli (F12). Że Foundry wysyła wszystkim przedmioty wszystkich aktorów,
  moduł sam zapisuje jako limit v14.
- **Zalecenie:** trzymać odczyt (`analyzedText`, `tiedToCrime`, `sourceAction`, opis z odczytem) poza przedmiotem, jak
  `remnantRef` od E05 C13: wiersz w GM store plus adresowana kopia właściciela (np. `mineBulletRefs`). Arkusz i karta
  rysowałyby go z kopii. Do tego czasu wpisać skutek do `known-leaks.json` i dodać seed kanarka.
- **Pewność:** wysoka.

### SC-02 (minor) - pochodzenie kopii (D2-30) da się wywnioskować z prawdziwej drogi Share

- **Gdzie:** `scripts/handover.mjs:363-380` (`mintCopy`: kopia z tą samą nazwą, `playerText`, pokojem i flagami co
  oryginał) i `:286-297` (`whisperToOwner(to, ...)` i `whisperToOwner(from, ...)`: mówiący to uczeń).
- **Dowód (P4):** Aiko (p1) udostępnia bullet Botanowi (p2) przez most. Konsola p3 widzi dwa identyczne przedmioty
  ("Probe: a bloody glove", te same słowa i ten sam zestaw flag) na Aiko i na Botanie, nowy u Botana. W tej samej chwili
  dochodzą dwie prywatne karty: `speaker: "Botan Kage"` do [GM, p2] i `speaker: "Aiko Hoshino"` do [GM, p1].
- **Repro:** `P4-copy-origin.mjs`, check FAIL.
- **Wpływ:** decyzja D2-30 ("pochodzenie kopii nie może być czytelne w konsoli innych graczy") jest spełniona dla pola,
  nie dla wniosku. Konsola wie, kto komu przekazał dowód, a więc kto z kim współpracuje. Przy stole dochodzi
  `_stats.createdTime` przedmiotów (w harnessie `null`), które porządkuje oryginał i kopię.
- **Realny przy stole:** tak, z konsolą. Karty z mówiącym widać tylko, jeśli v14 wysyła szepty wszystkim (tak zakłada
  harness, README "Every chat message reaches every client").
- **Zalecenie:** karty Share wysyłać zawoalowane (`veiled: true`, jak `loseDeclaration` w `eclipse.mjs:1279`). Ślad
  przedmiotu (identyczna kopia) jest limitem Foundry: wpisać go do `known-leaks.json` jako skutek `foundry-actor-items`
  dla D2-30, żeby właściciel wiedział, że D2-30 chroni tylko pole.
- **Pewność:** średnia-wysoka (wniosek z dwóch obserwacji, nie odczyt jednego pola).

### SC-03 (minor) - nieudane otwarcie przy światłach (D2-28) widać w konsoli obserwatora

- **Gdzie:** `scripts/incident-store.mjs:150-152` (`PUBLIC_INCIDENT.active` i `stage` w ustawieniu świata),
  `scripts/eclipse.mjs:1218-1229` (`awaitOpening`), wiadomość rzutu rysowanego (`roll-draw.mjs:2678`).
- **Dowód (P1 C):** Eclipse, Chie parkuje Direct Murder, GM pozwala, światła, rzut otwarcia nieudany. p1 (nie
  uczestniczy) rejestruje `murderState` `{active: true, stage: "openingRoll"}` na t = 1648 ms, a 484 ms później `{}`.
  Między nimi przychodzi wiadomość szeptana do GM-a (`flags: drawn, rollId, supersededRoll`, alias Monokuma), której
  treść p1 czyta: "Duality: 3". Interfejs p1 nic nie pokazał (zero powiadomień, HUD dalej "Eclipse").
- **Wpływ:** konsola obserwatora wie, że w tej Eclipse ktoś próbował zabić i że się nie udało (stage nie doszedł do
  `incident`), a nie tylko ofiara, jak chce D2-08. Nie wie, kto ani na kim, chyba że połączy to z pozycjami tokenów
  (`foundry-hidden-tokens`, znany limit). To było publiczne "z założenia" (`PUBLIC_INCIDENT`: "the table knows that
  much") także przed 1.2.130, ale D2-28 przeniosło to w Eclipse, gdzie mapa nic nie mówi. Przy stole dochodzi kanał
  czasowy: światła czekają tyle, ile trwa rzut zabójcy, więc długa pauza po "światła" sama coś mówi.
- **Zalecenie:** albo świadomie wpisać to do "What stays open" w trust-model.md i do `known-leaks.json` (metadata, low),
  albo nie pisać połowy świata dla otwarcia przy światłach (lokalne blokady czytają ją; to większa zmiana). Treść
  wiadomości rzutu rysowanego szeptanej tylko do GM-ów można trzymać w `secret.mjs` jak inne prywatne karty.
- **Pewność:** wysoka dla odczytu w harnessie. Treść szeptu zależy od tego, czy v14 wysyła szepty wszystkim.

### SC-04 (minor, wymaga stołu) - prywatny kanał stoi na `recipients`, którego nikt nie zmierzył na v14

- **Gdzie:** `secret.mjs:653` (słowa prywatnych kart), `motives.mjs:496` (kopia celów), `incident-store.mjs` (obsada),
  `gm-store.mjs:1753`, `bridge-guards.mjs:2247` i inne: `game.socket.emit(..., { recipients })`.
- **Dowód:** harness przyjmuje, że "A socket packet reaches only its recipients when it names them"
  (`audit/harness/README.md:671-672`). Na liście `environment.unconfirmed` (62 id) ani w sekcji 9 audytu nie ma id
  LIVE dla tego założenia. 72-canary ma `layers = ["ci"]` (`72-canary.mjs:55`), więc lokalna bramka nie uruchamia
  kanarka na prawdziwym Foundry.
- **Wpływ:** jeśli serwer v14 nie honoruje `recipients` dla zdarzeń modułu, każdy adresowany pakiet (słowa kart, cele,
  obsada incydentu dla zabójcy) dociera do wszystkich, a konsola każdego gracza czyta wszystko. Moim zdaniem Foundry
  ma tę opcję, ale tego nie zmierzyłem i moduł też tego nie zmierzył. Ryzyko jest małe, a skutki ogromne.
- **Zalecenie:** dodać id LIVE i jeden pomiar na sandboksie (`npm run gate:local`): samotest kanarka ("a private
  card's words reach nobody else") na prawdziwym v14, np. 72-canary z warstwą `local-gate` albo osobny mały scenariusz.
- **Pewność:** wysoka, że to niezmierzone; niska, że to faktycznie przecieka.

### SC-05 (minor, znane i przyjęte, wzmocnione w 1.2.130) - D2-06 wydłuża znany przeciek "?" -> actorId

- **Gdzie:** `scripts/mask-gm.mjs:343-346` (`maskEndsAtClose`: maska zostaje, gdy ofiara żyje), `known-leaks.json`
  `foundry-masked-token-actor` (killer-identity, high).
- **Dowód:** odczyt kodu. Od D2-06 maska po przeżytym incydencie stoi do końca pory dnia albo do wyjścia z pokoju, a
  token dalej ma `actorId` zabójcy. 30-security odtwarza sam przeciek (RED*, "a masked token's actor is read from a
  player's console"); nie odtwarza drogi "ofiara przeżyła", a wpis w `known-leaks.json` (measuredAt E69, 13.11.2026)
  jej nie wymienia. D2-12: poza Eclipse zamiana tokena na "?" przy Hope albo krytyku jest widoczna dla stołu (przyjęte
  przez właściciela).
- **Wpływ:** po nieudanym zabójstwie za dnia gracz z konsolą zna zabójcę przez resztę pory dnia, bez śledztwa. Nie jest
  to nowy przeciek, tylko dłuższe okno znanego.
- **Zalecenie:** dopisać drogę D2-06 do `measuredAt`/`what` wpisu i do checku 30-security, żeby właściciel widział
  pełne okno.
- **Pewność:** wysoka (kod), niezmierzone osobno w harnessie.

### SC-06 (nit) - zdarzenia celów widać jako metadane

- **Gdzie:** `motives.mjs:270` (`whisperToOwnerOnlyPlayers` przy nadaniu), `:366-368` (Hope i karta przy zaliczeniu),
  `:377` (karta przy odrzuceniu).
- **Dowód (P1 A):** p2 ma w czacie karty `speaker: "Aiko Hoshino"`, `whisper: [p1]` w chwili nadania obu celów i
  `whisper: [GM, p1]` w chwili odrzucenia. Słów nie ma. Przy zaliczeniu Hope Aiko rośnie o 3 na aktorze, którego widzą
  wszyscy.
- **Wpływ:** konsola wie, kiedy czyj cel nadano, oceniono i zaliczono, a nie wie, co mówi. Mało warte.
- **Zalecenie:** karty celów wysyłać zawoalowane, jeśli właścicielowi zależy na samych terminach. Hope zostaje.
- **Pewność:** wysoka.

### SC-07 (nit) - ogłoszenie Monokumy do pokoju mówi konsoli, kto w nim stał

- **Gdzie:** `scripts/announce.mjs:84-95` (karta w wątku każdego odbiorcy, `postToThread`).
- **Dowód (P3):** ogłoszenie do "Dorm A" (stoi tam Aiko). p2 (poza pokojem) ma nowy dokument z
  `flags.thread: "USERP1..."` i `whisper: [p1, GM]`, bez słów.
- **Wpływ:** komentarz pliku mówi "nobody learns who else stood there", a konsola się dowiaduje. Pozycje tokenów i tak
  zna (`foundry-hidden-tokens`), więc nic nowego poza zgodnością komentarza z kodem. W incydencie i przy masce karta jest
  zawoalowana automatycznie (`incidentVeils`).
- **Zalecenie:** poprawić komentarz albo wysyłać te karty zawoalowane.
- **Pewność:** wysoka.

## Co sprawdziłem i nie znalazłem przecieku

- Teksty Personal/Relationship Motive, raport gracza i powód odrzucenia: tylko p1 i GM (P1 A, wszystkie powierzchnie
  kanarka: dokumenty, ustawienia, pakiety, client store, localStorage, DOM).
- Ukryty Monokuma Motive: ani słowa, ani kary w danych świata ani u gracza (P1 A).
- Fałszerstwa `motive.report` (cudza postać), `motive.set`, `motive.rule` i podrobiony `motives.mine` (P1 B).
- `ask.withdraw` i `ACTION_PLAYER_READY`: przywiązane do nadawcy (`guardAskWithdraw`, `askerReloadedOnPrimary(senderId)`),
  więc gracz kończy tylko własne prośby. Odczyt kodu, bez próby.
- `card.takenOver`: przyjmowane tylko przez GM-a, do którego adresowano, i tylko od głównego GM-a
  (`card-takeover.mjs:132-137`). Odczyt kodu.
- Blokada mikrofonu z okna Students: to uprawnienie dokumentu User, które zmienia tylko GM (serwer Foundry). Odczyt kodu.
- Linia następnego poranka: szkic w GM store; `applyCampaignForm` pisze do zegara tylko pola z białej listy
  (`gm-campaign.mjs:489-494`).
- Ofiara nieudanego otwarcia: karta zawoalowana, bez imion (P1 C).

## Czego nie dało się sprawdzić

- Nic nie było uruchamiane na prawdziwym Foundry v14 ani przy stole. W szczególności: czy v14 honoruje `recipients`
  (SC-04), czy wysyła szepty nieadresatom (wpływa na SC-02, SC-03, SC-06), `_stats.createdTime` przedmiotów (SC-02).
- 33-bridge-paths i 83-roll-integrity uruchomiłem bez zmian; wynik w sekcji "Przebiegi" niżej.
- Asystent GM: Foundry liczy go jako GM-a (`isGM`), a moduł daje mu GM store i akcje `gmOnly`. To decyzja projektu
  (17-assistant). Nie badałem, co się dzieje, gdy stół nada rolę Asystenta graczowi z postacią.
- Forge: tylko odczyt kodu `hostRefusal`; brak dostępu do Forge.
- Kanały dźwięku i czasu poza D2-28 (np. dźwięk zaliczenia celu) sprawdziłem tylko w kodzie (`playSfxForUsers` z
  adresatami), bez pomiaru.
- Próba P2 (P2-lights-wait.mjs), czyli otwarcie przy światłach z rzutem odłożonym, nie odizolowała czekania: rzut p3
  wylądował sam i incydent poszedł dalej. Jej odczyt nie jest dowodem żadnego znaleziska; zostawiam ją jako punkt wyjścia.

## Przebiegi (tutaj, 28.11.2026, 4 rdzenie, commit 18aa599c)

| Scenariusz | Wynik |
| --- | --- |
| 72-canary | 164/167, 3 expected red (znane limity Foundry), 0 failed, 62 s |
| 30-security | 315/317, 2 expected red (foundry-secret-door-type, foundry-masked-token-actor), 0 failed, 545 s |
| 21-masked-killer | 29/30, 1 expected red (foundry-veiled-token-actor), 0 failed |
| 11-killer-secrecy | 15/15 |
| 33-bridge-paths | 98/100, 2 expected red (foundry-cub-purse, foundry-barricade-flag), 0 failed, 216 s |
| 83-roll-integrity | 111/111, 0 failed, 189 s |
| P1-motives-lights | A: 2/2 PASS; B: 3/3 PASS; C: 1 FAIL (SC-03) |
| P3-announce-room | 1 FAIL (SC-07) |
| P4-copy-origin | 1 FAIL (SC-02) |
| P5-reading-on-item | 1 PASS, 2 FAIL (SC-01) |
