# Audyt tekstów i handbooków - 1.2.130

Zakres: handbooki GM-a i gracza oraz broszura, PL i EN, porównane z kodem; zgodność PL z EN; jakość tekstów UI według docs/text-style.md i docs/glossary.json; komentarze w kodzie; notatki wydania. Tylko odczyt, commit 18aa599c (main, wydanie 1.2.130), 28.11.2026. Moduł, lang/ ani handbooki nie zostały zmienione. Ten sam materiał do scalenia jest w `DOCS.json` (z polem `coverage`).

Dwa przejścia. Pierwsze (DC-01 do DC-22) objęło zmiany 1.2.130. Drugie (DC-23 do DC-186), na prośbę właściciela przekazaną przez koordynatora, objęło całość: każdy handbook w obu językach od pierwszej do ostatniej linii i komentarze we wszystkich plikach scripts/ poza trzema dużymi plikami testów tier (tabela pokrycia na końcu).

## Podsumowanie

Znalazłem 186 rzeczy: 0 blokujących, 2 poważne, 83 drobnych, 101 kosmetycznych. Handbooki, teksty UI, notatki wydania i narzędzia dokumentacji dają 80 z nich (2 poważne, 27 drobnych, 51 kosmetycznych: pierwsze przejście i części H1-H5). Większość to etykiety albo cytaty niedosłowne i brakujące zastrzeżenia. Pozostałe 106 to komentarze w kodzie (56 drobnych, 50 kosmetycznych). Oba poważne wynikają z tego, że stary opis przetrwał obok nowego. Cena Analyze w Class Trial jest odwrócona w tabeli handbooka GM-a i w podpowiedzi kafla, którą widzi gracz (DC-01). Dwa akapity o odrzuconym zabójcy przy świetle przeczą sobie (DC-02). Liczby w handbookach zgadzają się z config.mjs prawie wszędzie, a PL idzie za EN linia w linię. Etykiety w PL zgadzają się z pl.json lepiej niż w EN z en.json. Komentarze przeważnie opisują stan sprzed późniejszej zmiany (na przykład "minuta" Objection, która od 1.2.128 trwa 30 s, albo "-=" rzekomo nic nie usuwa) i nie zmieniają działania. Kilka znalezisk dotyczy jednak działania, a nie tylko komentarza:

- DC-03: blokada wersji testowej D2-13 nie obejmuje przeniesienia szkicu porannej linii.
- DC-06: dock kamer pokazuje Widzowi zabójcę za maską.
- DC-144: zamknięcie historii powiadomień oznacza nowe wpisy jako przeczytane.
- DC-180: głos da się zmienić z konsoli.
- DC-152: hook nie łapie usunięcia zapisanego jako "-=actions".

Narzędzia tekstowe repo i tier 0-1 headless są zielone. Pozycje z `needsTable: true` (3) wymagają stołu.

## Co uruchomiono

| Co | Wynik |
| --- | --- |
| `node tools/check.mjs text`, `prose`, `parity`, `dashes`, całe `check.mjs` | zielone (26 części); text: 0 problemów ponad baseline |
| `node run-tests.mjs --tier 1` (4 rdzenie) | 2228 testów, 2213 passed, 0 failed, 16 skipped, 0 red, 495 s, zgodnie z notatkami |
| `tools/handbook-facts.mjs check` | gracz 0 i broszura 0 problemów; GM 849 słów kluczowych i 898 miejsc nieaktualnych (DC-13) |
| porównanie liczb PL/EN linia po linii | bez rozbieżności merytorycznych |
| 2. przejście: 5 agentów na handbooki, 13 na komentarze | ok. 1400 twierdzeń handbooków sprawdzonych w kodzie; 288 plików scripts/ przeczytanych w całości |

Każdy agent dostał listę znanych już znalezisk, żeby ich nie powtarzał. Znaleziska poważne i te, które mogły dotyczyć działania (DC-03, DC-06, DC-130, DC-144, DC-152, DC-180), sprawdziłem w kodzie sam. Pozostałe przyjąłem z cytatami plik:linia agentów, bez drugiej weryfikacji każdego z osobna, i tak należy je czytać. Część kosmetycznych to zbiorcze wpisy grupujące po kilka do kilkunastu drobnych nieaktualności.

## Zalety

- **Narzędzia tekstowe repo są zielone na wydaniu.** check.mjs text (27 detektorów, 0 problemów ponad baseline), prose 549/549, parity (en 7083 kluczy, pl 8218 liści, 0 brakujących form liczby mnogiej w 291 rodzinach), dashes 0 problemów w 804 plikach; pełne check.mjs: 26 części zielone. *Dowód:* node tools/check.mjs text|prose|parity|dashes; node tools/check.mjs (28.11.2026, 18aa599c)
- **Handbooki PL i EN idą linia w linię, liczby się zgadzają.** Wszystkie trzy pary mają tyle samo linii (2577, 1252, 107). Automatyczne porównanie liczb w każdej linii nie znalazło żadnej rozbieżności merytorycznej. Różnice to tylko powtórzone w PL numery wersji albo liczby zapisane słownie. Etykiety przycisków w zmienionych liniach PL zgadzają się z lang/pl.json. *Dowód:* skrypt porównujący liczby linia po linii (scratchpad nums.mjs); agenci od GM i od gracza sprawdzili etykiety PL
- **Nowe cytaty komunikatora w handbooku gracza są dosłowne.** "The request stays open for 2:06.", "A GM is reading your request.", "Withdraw request", "Request withdrawn.", "The page was reloaded, ..." stoją w lang/en.json słowo w słowo, a ich polskie odpowiedniki w pl.json. Czasy 5 min dla Calla i 3 min dla reszty to hopeCallRulingMs 300000 i rulingMs 180000. *Dowód:* player-handbook.en.md:1018; lang/en.json DRPG.Bridge.waitLeft/askRuling/withdraw/settledWithdrawn/settledReloaded; config.mjs rulingMs, hopeCallRulingMs
- **Tabela okna Napraw i przejmowanie karty opisane dokładnie.** Tabela Napraw w handbooku GM-a (sekcja 20.3) ma te same 11 wierszy w tej samej kolejności co REPAIRS, te same etykiety i te same oznaczenia (primary GM). Czas trzymania karty (2 minuty) to claimHoldMs 120000, a etykieta Take over the card i domyślne Anuluj zgadzają się z kodem. *Dowód:* scripts/repair-window.mjs:110-127; config.mjs:548; card-takeover.mjs:158
- **Monokuma Motive i ceny w Class Trial zgodne z config.mjs w większości miejsc.** Koszt 6 Despair, termin 1-10 pór dnia (domyślnie 3), 3 Hope za zaliczenie do maksimum, kolejność ceny akcja -> 1 Sanity -> 1 Hope dla Objection, Analyze i Palm. To samo jest w sekcjach 14.7 i 15 handbooka GM-a, w sekcji 12 handbooka gracza i w broszurze. Wyjątek to DC-01. *Dowód:* config.mjs:3057, 3100-3104, 1587-1593 (PRICE_CHAINS); gm-handbook.en.md:1465, 1521; player-handbook.en.md:888
- **Komentarze o kolejności rozstrzygania Eclipse i o cenie są prawdziwe.** Opis kolejności w eclipse.mjs (rozstrzygnięcie, zasłona tylko na potwierdzonych, czekanie na rzut otwarcia, potem zegar) zgadza się z pętlą ordered. Komentarz WHAT AN INTERRUPTION COSTS w config.mjs zgadza się z PRICE_CHAINS. Komentarz o zwrocie za wygasłe Objection (TRIAL-09) zgadza się z refundLapsedObjection. *Dowód:* eclipse.mjs:463-470, 1038-1047, 1133-1206; config.mjs:1526-1560; trial.mjs:1789-1795
- **Notatki wydania są uczciwe co do tego, czego nie sprawdzono.** Notatki 1.2.130 mówią wprost, że nic nie działało na prawdziwym Foundry ani przy stole, że lokalna bramka nie przeszła części sandboksowych i że lista testów chwiejnych jest znana. Liczby kluczy (en 6639 -> 7083, pl 7734 -> 8218), migracje (morningLineToStore, liftCopyOrigins, oldMotiveGone), ustawienia (motivesEnabled, monokumaMotive, privateNotes) i bridge-table.mjs 1759 linii zgadzają się z drzewem. *Dowód:* .github/release-notes/v1.2.130.md; migrate.mjs:1205-1234; settings.mjs:208, 1186, 3665
- **Rejestr faktów handbooka gracza i broszury jest aktualny.** handbook-facts check: 2874 fakty gracza na 605 jednostkach i 280 faktów broszury na 55 jednostkach, w obu 0 problemów. Inaczej jest z handbookiem GM-a (DC-13). *Dowód:* node tools/handbook-facts.mjs check docs/handbook-facts.player-handbook.en.json --units <split>
- **[H1] Liczby w tabelach akcji, Calli i Overflow zgadzają się z config.mjs.** Sprawdzone liczba po liczbie: progi Search 8/12/18 i krytyk +1 Tier, Palm 12/15, podłożenie 8/13, Frisk Body 12, Frisk w tajemnicy Shadow 15 + Hand 10, odpowiedź 60 s i wymuszenie 30 s, Projects 12/18, Dynamic 8/13/16/19 z Tierami i widocznością, Rest 2/1 akcja i opcje, Sabotage 12/18/krytyk z naprawą 2/6/8 i Shadow 16, ceny wszystkich Hope Calls i Despair Calls, pula 12, próg Overflow 20 w zakresie 6-60, sugestia 12 + połowa żywych, Confusion 11/16, Tinker 12, Ghost Bet 4/3/2/1, Monokuma Motive 1-10 (domyślnie 3) i 3 Hope, czasy kart (5 min Call, 3 min reszta, 8 s potwierdzenia, 2 min zajęcia karty), cofanie 5 min do 4 granic, HUD 15/30 min. *Dowód:* scripts/config.mjs ACTIONS (1642-2074), DYNAMIC_THRESHOLDS 2271, REST 2297, INFILTRATE 2332, HOPE_CALLS 2469, OVERFLOW 2740, DESPAIR_CALLS 2866, MOTIVE 3100, MONOCUB 3664, TIMING 421; scripts/clock.mjs:556 TAKE_BACK_MS, :584 TAKE_BACK_DEPTH; scripts/monocub.mjs:2062 betWindowNow
- **[H2] Etykiety w pogrubieniu zgadzają się z plikami językowymi prawie w 100%.** Skrypt porównał każdą pogrubioną etykietę z linii 748-1485 z wartościami en.json i pl.json, a potem parami (ten sam klucz EN i PL w tej samej linii). Poza dwoma wyjątkami opisanymi niżej wszystkie etykiety przycisków, ustawień, kolumn i okien (ok. 230) są dosłowne w obu językach, łącznie z nowymi z 1.2.130 (Everybody in one voice room / Wszyscy w jednym pokoju głosu, Picked students / Wybrani uczniowie, Erased at a clean-up (n) / Usunięte przy sprzątaniu (n), Block / Unblock w oknie Uczniowie). *Dowód:* np. DRPG.Repair.voiceRoomsOff, DRPG.TruthBullet.recipientPicked, DRPG.Investigation.erasedTitle, DRPG.Settings.friskForce.name, DRPG.Trap.trigger.manual
- **[H3] Rejestr umowy w 22.20 zgadza się co do słowa z plikami językowymi.** Wszystkie 69 wierszy tabeli 'What the table gets instead' (EN) i 'Co stół dostaje zamiast tego' (PL) mają dokładnie te same id i te same zdania co DRPG.Contract.instead w lang/en.json i lang/pl.json. Żadnego brakującego ani nadmiarowego wiersza. *Dowód:* Porównanie skryptem: gm-handbook.en.md:2493-2563 vs lang/en.json DRPG.Contract.instead (69/69), gm-handbook.pl.md:2493-2563 vs lang/pl.json (69/69); scripts/patches.mjs:1400 czyta `DRPG.Contract.instead.${entry.insteadKey ?? entry.id}`.
- **[H4] Liczby rozdziałów 1-7 zgadzają się z config.mjs i między językami.** Progi i ceny w tabelach (Search 8/12/18, Observe, Analyze 14/18/16/16, Projects 12/18 i skale 3/4/6/8, Sabotage 2/6/8 i osłona 16, Dynamic 8/13/16/19, Facilities, Listen 14/18, Dash 12/18/kryt. 2/3/4, Palm 12/15, 8/13, 10/15, Frisk Body 12 i 60/30 s, Tamper 9/12/15/18, -3, min. 8, Misleading 15, osłona 16 z kosztem 1/1/2 Sanity, Pick 16/15/18, Force 18, Keep Watch 12/18, Hide 15, Hope Calls i Despair Calls, Overflow 20, pula 12, skrytka 3, limity 3/2) pasują do kodu; liczby w PL są w każdej z 652 linii identyczne z EN. *Dowód:* scripts/config.mjs ACTIONS (:1642), INFILTRATE (:2332), REST (:2297), DYNAMIC_THRESHOLDS (:2271), CLEANUP (:4764), HOPE_CALLS (:2469), DESPAIR_CALLS (:2866), OVERFLOW (:2740), PROJECT_SCALE (:3217); scripts/passages-gm.mjs:503-511 PASSAGE_PRESETS; porównanie liczb linia po linii (skrypt nums.mjs): 0 różnic w :1-652.
- **[H5] Drabina trudności Observe/Analyze zgadza się co do liczby.** Wszystkie 28 liczb tabeli w rozdziale 8 (Key/Final, Prep/Incident/Tamper, Faint, Daily Life, cztery widoczności) odpowiada tabelom w kodzie, łącznie z aliasem final -> key i brakiem wiersza Daily Life dla Analyze. *Dowód:* player-handbook.en.md:700-705 vs scripts/config.mjs:1228-1233 OBSERVE_DC i :1428-1433 ANALYZE_DC
- **[C1] Regula zwrotu ceny Analyze opisana i zgodna z kodem na obu drogach.** Komentarz nad refusedBeforeScoring zapisuje zmierzony blad pierwszej wersji (f7232e0, czerwone CI w 61-gmstore-case M4) i rozroznia odpowiedz lokalna od sieciowej; kod robi dokladnie to, a lista czterech `return { refused }` i dwoch `return null` w resolveAnalyze zgadza sie z analyze.mjs. *Dowód:* scripts/action-analyze.mjs:174-203; scripts/analyze.mjs:64-137
- **[C2] Komentarze tabeli mostu sa w wiekszosci zgodne z kodem i weryfikowalne.** Prawie kazda deklaracja BRIDGE_ACTIONS ma w `claims` nazwe funkcji, ktora pole ocenia; sprawdzone grepem odwolania (standingsAtTheLights, discoveryHere, chapterEndHere, claimRuling, askTrialVoices, askToChargeForUnfoundKeys, freeRepeat, endMasksAtClose, sabotageOfRequest, offerCopy, applyDa39Migration i inne) istnieja. Liczba 'piec' relayow w bridge-runs-records.mjs:795 i 'jeden z szesciu' w bridge-table.mjs:306 sie zgadzaja. *Dowód:* scripts/bridge-table.mjs:106-1701; scripts/bridge-runs-records.mjs:795-881
- **[C3] Komentarze o cofnięciu granicy pory dnia w clock.mjs dokładnie opisują kod.** TAKE_BACK_MS (5 min), TAKE_BACK_DEPTH (4), boundaryMemory/afterTakeBack/takeBackFor oraz krok jednorazowy 'budget' w PHASE_STEPS (started/done/failed) zgadzają się z kodem linia po linii, łącznie z zastrzeżeniem, że komentarz nad reconcilePhase o idempotencji nie obejmuje budżetu. *Dowód:* scripts/clock.mjs:551-584, 657-697, 1091-1131, 1249-1252
- **[C4] Komentarze z liczbami w config.mjs i facilities zgadzaja sie z kodem co do wartosci.** Opis FACILITIES (maxActions 8, defaultDc 12, limity none/timeOfDay/day, defaultLimit timeOfDay) i komentarze w facilities-gm.mjs o ukrywaniu linii zawoalowanego zabojcy (veilInsiders, nameAsSeen) opisuja dokladnie to, co robi applyEffects; podobnie liczby glass-blocks.mjs (VOICE_FULL 114 = 59 + 2 + 41 + 12) i progi DOORWAY_* w fog-doorways.mjs (0.18, 0.25, 0.6, 0.95, ADRIFT_WARN_RUN 6) zgadzaja sie z uzyciem w fog-diagnostics.mjs. *Dowód:* scripts/config.mjs:2392-2449; scripts/facilities-gm.mjs:103-121, 240-243; scripts/glass-blocks.mjs:28-35; scripts/fog-doorways.mjs:194-254 vs scripts/fog-diagnostics.mjs:368-377, 445-446
- **[C5] Komentarz WEAK w silniku GM store zgadza sie z kodem co do liczby.** Naglowek gm-store.mjs opisuje slaby zapis jako znak wodny plus pol i tlumaczy, dlaczego kazdy prawdziwy znacznik jest cala liczba; kod robi dokladnie to (weakOf, stamp z Math.floor, observe z Math.ceil). *Dowód:* scripts/gm-store.mjs:59-66 'written at the section's watermark plus a half (`weakOf`)'; :159-161 `return (section?.cleared ?? 0) + 0.5`; :732-735 `last = Math.max(Math.floor(now()), last + 1)`; :744 `Math.ceil(Math.min(s, bound))`
- **[C6] Komentarz o kolejności restore -> after w keepLive zgadza się z kodem i jest na nim oparty kod innego pliku.** live.mjs opisuje, że przebudowa regionu najpierw przywraca pola (restore), potem woła after, potem hook drpgWindowUpdated, a na końcu oddaje fokus. investigation.mjs wireKeyLimitOverride opiera się na tej kolejności i mówi to wprost. Kod robi dokładnie to w tej kolejności. *Dowód:* live.mjs:256-286 (replaceQuietly/replaceWith, restore(next, carried), after(next), Hooks.callAll("drpgWindowUpdated"), giveFocusBack); investigation.mjs:1860-1872 "`after` runs AFTER `restore` ... see `rebuild` in live.mjs"
- **[C7] Komentarze ruchu podają mierzone liczby, które zgadzają się z kodem i config.mjs.** Budżety, czasy i progi opisane w komentarzach movement.mjs i murder-rules.mjs (ROUTE_QUIET_MS 1500, TIMING.putBackWaitMs 1500, ECLIPSE_MOVES 2, KEY_REMNANTS 5/4/3 z minimum 3, finishingBlowPerHp 5, drain 1/2, openingAttempts 3, progi otwarcia 8 i 20) odpowiadają stałym w kodzie; każda liczba ma scenariusz albo test, w którym ją zmierzono. *Dowód:* movement.mjs:210-219 i :3557-3566 vs config.mjs:431; murder-rules.mjs:3079-3080 vs config.mjs:1470-1472, 3895; murder-rules.mjs:5159 vs config.mjs:503
- **[C8] Rejestr kontraktu (patches.mjs) zgadza sie z kodem co do pliku i symbolu.** Kazda para file/symbol wierszy PATCHES (okolo 90, takze wiersze wielu plikow rozdzielone przecinkiem) wskazuje funkcje lub stala, ktora istnieje w nazwanym pliku; komunikat GM-a 'file:symbol' nie prowadzi donikad. *Dowód:* Sprawdzone skryptem: kazdy symbol z pola symbol wystepuje jako deklaracja w scripts/<file>; np. hookRow hook-livekit-initialized -> voice-client.mjs registerVoiceClient, voice-tile.mjs registerVoiceTile, trial-speakers.mjs registerTrialSpeakers.
- **[C9] Liczby z config.mjs cytowane w komentarzach zgadzają się z kodem.** Sprawdzone wyrywkowo: przykłady progów Observe w rankForObserve, przebiegi światła pierścienia i stałe czasu motywu zgadzają się co do wartości z config.mjs / motion.mjs / fog-reveal.mjs. *Dowód:* remnants.mjs:2771-2774 'A Hidden Key Remnant (15) ... Subtle Prep one (15 as well) ... Obvious Faint (12) ... Obvious Key (6)' = config.mjs:1229-1232 OBSERVE_DC; remnant-ring.mjs:765 '2.6 / 1.8 / 1.2 ... 0.46 / 0.50 / 0.58' = motion.mjs:45 SEAM_GLOW; remnant-ring.mjs:154 '60 ms settle' = fog-reveal.mjs:222 THEME_SETTLE_MS = 60; rest.mjs:478 'Relief costs 4 Hope' = config.mjs:2640 cost: 4; roll-dialog.mjs:342 'six Hope' = config.mjs freeCrit cost: 6.
- **[C10] Komentarze audytu arkusza trzymaja sie kodu mimo ogromnej gestosci.** sheet-audit.mjs ma ok. 3400 linii, w wiekszosci komentarzy z hashami commitow i pomiarami. Sprawdzilem kilkadziesiat odwolan do funkcji w innych plikach (price.mjs payPrice/refundPrice, murder-rules.mjs resolveKillerOpening/takeReserves/spendStress, roll-draw.mjs awayRowOf/decideNow, reroll-receipts.mjs judgeRewrite, rest.mjs BREATH_REFUSED, relay-guard.mjs actorRefusal i in.) - wszystkie istnieja. Opisane straze (READ WHEN WRITTEN w putBackNow/itemFindings, bilet discard FG5) odpowiadaja kodowi linia w linie. *Dowód:* sheet-audit.mjs:1507-1525 (putBackNow filtruje sciezki po `was`), :2109-2156 i :2186 (takeDiscardTrace przy reason discard)
- **[C11] Liczby w komentarzach pliku sheet.mjs i sync.mjs zgadzaja sie z kodem i danymi.** Komentarz o 94 nadpisanych kluczach Daggerheart w lang/*.json oraz liczby opoznien szyny synchronizacji (120 ms, maks. 3 x 120 = 360 ms) zostaly sprawdzone i sa dokladne. *Dowód:* scripts/sheet.mjs:279 'lang/en.json and pl.json each override 94 of Daggerheart's own keys' - policzone: en 94, pl 94 kluczy DAGGERHEART.*; scripts/sync.mjs:237,245 '120 ms ... at least every 360 ms' vs scripts/config.mjs:507 coalesceMs: 120 i sync.mjs:251 COALESCE_MAX_WAIT_MS = COALESCE_MS * 3
- **[C12] Tabele reguł triala zgodne z kodem.** MODE_RULES, MODE_STARTS, TRIAL_NEXT_STEPS (trial-floor.mjs) i TRIAL_RECORD (trial-progress.mjs) opisują dokładnie to, co robią funkcje; każdy pisarz pola w TRIAL_RECORD.by wskazuje istniejącą funkcję we wskazanym pliku (sprawdzone grepem: openRound, closeRound, announceRound, readSentence, giveFinalVerdict, keepReceipt, dropReceipt, editFinding, showCaseSummary, afterZoneStep), a progi czasowe (Testimony 60 s, Panic 15/10 s od 12 osób, budżet 270 x N/16, Closing 300 s, okno wolontariuszy 30 s, goneGraceSeconds 15) zgadzają się z config.mjs. *Dowód:* scripts/trial-progress.mjs:424-472; scripts/trial-floor.mjs:108-226; scripts/config.mjs:4593-4617, 4638
- **[C13] Reguly world-secrets.mjs dokladnie odpowiadaja kodowi, ktory opisuja.** Kazda regula ma pole since/why, a komentarze wskazujace pliki i funkcje (incident-store.mjs PUBLIC_INCIDENT dla murderState.only, rules.mjs setMotive, motives.mjs keepHiddenMonokumaWords, truth-bullets.mjs liftCopyOrigins, private-rolls.mjs rollPaidNothing) odpowiadaja istniejacym nazwom i zawartosci; findWorldSecrets realizuje opisane `except`, `exceptWhile`, `whileField`, `whileSecret`, `uniformActorRows` i `flagValues` dokladnie tak, jak naglowek je definiuje. *Dowód:* scripts/world-secrets.mjs:146-150 only:[active,stage] vs incident-store.mjs:150-152 PUBLIC_INCIDENT {active, stage}; :423 exceptWhile, :442 whileField, :457 uniformKeys - zgodne z komentarzami :120-127, :151-159, :183-195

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

### minor (83)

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

#### DC-23 - Wiersz Search: podręcznik mówi, że każdy Search zostawia Remnant, a kod zostawia go tylko przy znalezieniu Murder Weapon albo Cleaning Tool
- **Gdzie:** `docs/handbooks/gm-handbook.en.md:383` (akcje / Search); pewność: high; wymaga stołu: nie
- **Dowód:** EN 383: "8: a Tier 0 item (section 10.1), and the Search leaves a Hidden Remnant ...; 12: Tier 1, a Subtle Remnant; 18: Tier 2, an Evident one; a critical adds 1 tier and leaves an Obvious Remnant ... Taking a Murder Weapon or a Cleaning Tool leaves a Faint Prep Remnant." (PL 383 tak samo). Kod: scripts/action-search.mjs:419-428 `const leaves = leavesTraceFor(category, drawn?.roles); ... if (leaves && visibility)` - Remnant powstaje tylko, gdy leavesTraceFor jest prawdziwe; scripts/inventory.mjs:122-124 `ACTIONS.search.leavesRemnant.onlyFor.some(...)`, a scripts/config.mjs:1665 `leavesRemnant: { type: "prep", faint: true, onlyFor: ["crimeTool", "cleaningTool"] }`. Widoczność z progu (hidden/subtle/evident, krytyk obvious) dotyczy więc tylko tego Faint Prep Remnantu. Opis kafla w config.mjs:1659 mówi to samo co kod: "If what you find counts as a Murder Weapon or a Cleaning Tool, your search leaves a Remnant."
- **Jak odtworzyć:** Search z wynikiem 12, który znajduje zwykły Usable: na mapie nie pojawia się żaden Remnant. Ten sam wynik ze znalezionym Murder Weapon zostawia Faint Prep Remnant o widoczności Subtle.
- **Skutek:** GM spodziewa się Remnantu po każdym przeszukaniu i może go szukać w Investigation albo planować wokół niego sprawę; czyta też dwie osobne reguły (widoczność z progu i osobny Faint Prep Remnant) tam, gdzie jest jedna.
- **Propozycja:** EN: "8: a Tier 0 item (section 10.1); 12: Tier 1; 18: Tier 2; a critical adds 1 tier, so a critical that misses every threshold still finds a Tier 1 item. Only a find that counts as a Murder Weapon or a Cleaning Tool leaves a Remnant: a Faint Prep Remnant (the evidence an action leaves on the map, section 14.1), Hidden at 8, Subtle at 12, Evident at 18 and Obvious on a critical." PL: "8: przedmiot Tier 0 (sekcja 10.1); 12: Tier 1; 18: Tier 2; krytyk: +1 Tier, więc krytyk, który nie sięga żadnego progu, i tak znajduje przedmiot Tier 1. Remnant zostawia tylko znalezisko, które jest Murder Weapon albo Cleaning Tool: Faint Prep Remnant (dowód, który akcja zostawia na mapie, sekcja 14.1), Hidden przy 8, Subtle przy 12, Evident przy 18 i Obvious przy krytyku."

#### DC-24 - Infiltrate ma osiem akcji poza Listen, a nie siedem
- **Gdzie:** `docs/handbooks/gm-handbook.en.md:386` (akcje / Infiltrate); pewność: high; wymaga stołu: nie
- **Dowód:** EN 386: "Listen: learn who is next door ...; or one of the tile's seven other actions (below the table)"; PL 386: "albo jedna z siedmiu pozostałych akcji kafelka". Tabela pod spodem (EN 398-408) ma 9 wierszy, czyli 8 poza Listen. Kod: scripts/config.mjs:1876 `variants: ["listen", "echoes", "tail", "keepWatch", "dash", "shut", "force", "pick", "hide"]` - 9 wariantów; scripts/action-listen.mjs:59 `BUILT` ma wszystkie 9 (komentarz: "nine of nine since S0-HIDE").
- **Jak odtworzyć:** Otwórz kafel Infiltrate: okno ma 9 wierszy.
- **Skutek:** Liczba w tekście przeczy tabeli tuż pod nią; prawdopodobnie została sprzed dodania Hide.
- **Propozycja:** EN: "or one of the tile's eight other actions (below the table)". PL: "albo jedna z ośmiu pozostałych akcji kafelka (pod tabelą)".

#### DC-26 - Sekcja ustawień gry "Foundry and the system" nie istnieje; nazywa się "Foundry, Daggerheart, and other modules"
- **Gdzie:** `docs/handbooks/gm-handbook.en.md:64` (ustawienia / ścieżka w UI); pewność: high; wymaga stołu: nie
- **Dowód:** EN 64-67 i 75: "(section Foundry and the system)", "in the game's settings ..., section Foundry and the system"; PL 64-67 i 75: "(sekcja Foundry i system)", "w sekcji Foundry i system". lang/en.json DRPG.SettingsWindow.sections.foundry: "Foundry, Daggerheart, and other modules"; lang/pl.json: "Foundry, Daggerheart i inne moduły". scripts/settings-window.mjs:118 `section("game", "foundry", ...)` z enforcePlayerFiles, enforceIsoWelcome, enforceDhWelcome, liveKitInFoundry; :290 `if (key === "foundry") return { html: giveBackRowHtml(), count: 1 }` - tam stoi przycisk Give back Foundry's settings.
- **Jak odtworzyć:** Panel GM-a > Between sessions > Settings: lista sekcji po lewej nie ma pozycji "Foundry and the system".
- **Skutek:** GM szuka przycisku Give back Foundry's settings (ważny krok przed wyłączeniem modułu, EN 80) i trzech przełączników pod nazwą, której nie ma na liście sekcji.
- **Propozycja:** EN: zamień "section Foundry and the system" na "section Foundry, Daggerheart, and other modules" w wierszach 64-67 i 75. PL: zamień "sekcja Foundry i system" / "w sekcji Foundry i system" na "sekcja Foundry, Daggerheart i inne moduły" / "w sekcji Foundry, Daggerheart i inne moduły".

#### DC-37 - Tabela akcji kryzysowych pomija Remnanty Self-Defense, Attack with a Weapon i Escape Together
- **Gdzie:** `docs/handbooks/gm-handbook.en.md:1226` (handbook GM-a, sekcja 13.2); pewność: high; wymaga stołu: nie
- **Dowód:** Handbook, wiersz Self-Defense: "Fight. Hope opens Survive and Role Reversal; ... A failure with Despair costs 1 extra" - ani słowa o Remnancie; wiersz Attack with a Weapon (1232) i Escape Together (1234) też bez Remnantów, choć wiersze Strike, Pin Them Down i Keep Your Distance je podają. Kod: scripts/config.mjs CRISIS_ACTIONS.selfDefence `remnant: { hope: "evident", despair: "evident", critical: "evident" }`, `criticalReinforced: true`, `failureRemnant: { hope: "evident", despair: "evident" }` (każdy rzut Self-Defense, trafiony czy nie, zostawia Evident Remnant); weaponAttack `remnant: { despair: "subtle" }, failureRemnant: { despair: "evident" }`; sharedEscape `remnant: { hope: "obvious", despair: "evident" }, failureRemnant: { hope: "subtle", despair: "subtle" }`.
- **Jak odtworzyć:** Porównaj wiersze 1226, 1232 i 1234 z CRISIS_ACTIONS w scripts/config.mjs (od linii 4012).
- **Skutek:** GM planujący sprawę i Key Remnanty nie wie, że każda próba obrony ofiary zostawia Evident Remnant, a ucieczka z trzecią osobą Obvious; liczy dowody z incydentu za nisko. Moduł kładzie je sam, więc nic się nie psuje, ale tabela, która ma mówić, co zostawia każdy wynik, jest niepełna.
- **Propozycja:** EN, dopisać: Self-Defense: "Every roll, hit or miss, leaves an Evident Remnant (Reinforced on a critical)."; Attack with a Weapon: "With Despair a hit leaves a Subtle Remnant and a miss an Evident one."; Escape Together: "A hit leaves an Obvious Remnant on Hope and an Evident one on Despair; a miss a Subtle one." PL: "Każdy rzut, trafiony czy nie, zostawia Evident Remnant (przy krytyku Reinforced)."; "Z Despair trafienie zostawia Subtle Remnant, a pudło Evident Remnant."; "Trafienie zostawia z Hope Obvious Remnant, z Despair Evident Remnant, a pudło Subtle Remnant."

#### DC-38 - Okno Uczniowie nadal pokazuje Silence now przy śmierci wstrzymanej, choć od 1.2.130 głos ofiary znika w chwili śmierci
- **Gdzie:** `scripts/gm-students.mjs:181` (kod (gm-students.mjs) i handbook GM-a, sekcja 9.5); pewność: high; wymaga stołu: nie
- **Dowód:** Handbook 868: "Since 1.2.130 a victim of an incident leaves the room they died in at their death ... and the tracker draws no **Silence now** any more. Until 1.2.129 ... or you pressed **Silence now** (the student's row in the Students window, or the incident tracker ...)". Kod: scripts/murder-ui.mjs:850 `const silenceNow = () => false;` (tracker bez przycisku), ale scripts/gm-students.mjs:181-184 dla stanu "unfound" nadal rysuje `DRPG.Voice.silenceNow`, dopóki `isDeadSilenced` (incident-store.mjs:1010, czyta tylko flagę `silencedDead`, pisaną wyłącznie przez sam przycisk) jest fałszem. scripts/voice.mjs:1296-1301 `deathVoiceGone` zwraca `true` zawsze. Podpowiedź przycisku: en.json DRPG.Voice.silenceNowTip "Moves this player's voice to the Spectators now, before the body is found."
- **Jak odtworzyć:** Zabij ofiarę incydentu z zaznaczonym zachowaniem śmierci dla GM-ów; otwórz okno Uczniowie: w wierszu ofiary stoi Silence now z podpowiedzią obiecującą przeniesienie głosu, które już się stało.
- **Skutek:** GM widzi przycisk i podpowiedź sugerujące, że martwa ofiara wciąż mówi do pokoju, i może uznać, że musi go nacisnąć; kliknięcie niczego nie zmienia poza napisem Silenced. Handbook nie mówi, że przycisk w oknie Uczniowie przestał mieć sens.
- **Propozycja:** Kod: zdjąć przycisk także z gm-students.mjs (jak w murder-ui.mjs) albo zmienić podpowiedź. Handbook EN 868: "... and neither the tracker nor the Students window offers **Silence now** any more." PL: "... a ani tracker, ani okno Uczniowie nie mają już **Wycisz teraz**." (jeśli przycisk zostanie zdjęty).

#### DC-39 - PL: etykieta Zmień na: nie zgadza się z pl.json (Zmień statystykę na)
- **Gdzie:** `docs/handbooks/gm-handbook.pl.md:1147` (handbook GM-a PL, sekcje 12.2 i 13.1); pewność: high; wymaga stołu: nie
- **Dowód:** PL 1147: "przycisk **Zmień na:** z drugą"; PL 1183: "**Zmień na: Body** na drugiej statystyce". Karta używa DRPG.TraitRuling.change (scripts/trait-ruling.mjs:276, przez eclipse.mjs:781 `murderAllowChoices`), a pl.json ma "change": "Zmień statystykę na {stat}" (lang/pl.json:5356). EN "Change to: {stat}" zgadza się z en.json.
- **Jak odtworzyć:** Zgłoś Direct Murder w Eclipse z polskim interfejsem; karta pokazuje "Zmień statystykę na Body (...)".
- **Skutek:** Polski GM szuka przycisku pod inną nazwą; drobne, bo przycisk stoi obok Pozwól i Odmów.
- **Propozycja:** PL 1147: "przycisk **Zmień statystykę na** z drugą"; PL 1183: "**Zmień statystykę na Body** na drugiej statystyce" (albo ujednolicić pl.json z "Zmień na: {stat}").

#### DC-48 - Częsta pułapka cytuje komunikat migracji, którego moduł nie wyświetla
- **Gdzie:** `docs/handbooks/gm-handbook.en.md:2038` (handbook GM-a, 20.7 Częste pułapki); pewność: high; wymaga stołu: nie
- **Dowód:** EN: "*"The data migration stopped short" stays on screen after an update.*"; PL 2038: "*Po aktualizacji na ekranie zostaje „migracja danych zatrzymała się w pół drogi”.*". Kod: scripts/migrate.mjs:1881-1883 pokazuje stałe powiadomienie DRPG.Migrate.failed, a lang/en.json:7407 brzmi "Danganronpa RPG: part of the data migration failed ({clauses}). It runs again when this world next loads; the console has the details.", lang/pl.json:7990 "Danganronpa RPG: migracja danych nie dokończyła się ({clauses}). ...". Ani EN, ani PL cytat nie występuje w żadnym pliku językowym. Powiadomienie jest też wspólne dla każdej nieudanej klauzuli migracji, nie tylko dla przenoszenia do magazynu GM-ów.
- **Jak odtworzyć:** grep -n "stopped short\|w pół drogi" lang/*.json - brak wyników; grep DRPG.Migrate.failed scripts/migrate.mjs.
- **Skutek:** GM, który widzi na ekranie "part of the data migration failed", nie rozpozna wiersza tabeli, bo szuka innego zdania; opis przyczyny zawęża też powód do jednego rodzaju kroku.
- **Propozycja:** EN: "*"Part of the data migration failed" stays on screen after an update.* | A step of the migration failed and left its part of the world as it was; the notice names the step (section 1.5). The console has the details, and the next load of the world tries again, on the primary GM's browser." PL: "*Po aktualizacji na ekranie zostaje „migracja danych nie dokończyła się”.* | Któryś krok migracji się nie udał i zostawił swoją część świata bez zmian; powiadomienie wymienia ten krok (sekcja 1.5). Szczegóły są w konsoli, a przy następnym wczytaniu świata próba się powtarza, w przeglądarce głównego GM-a."

#### DC-57 - Akcja ukończonego projektu: handbook mówi "raz na porę dnia", a GM może ustawić bez limitu albo raz na dzień
- **Gdzie:** `docs/handbooks/player-handbook.en.md:393 (PL :393)` (Facilities / projekty); pewność: high; wymaga stołu: nie
- **Dowód:** EN: "A completed project's action ... is yours once each time of day"; PL: "masz ją raz na każdą porę dnia". Kod: scripts/config.mjs:2447-2448 `limits: ["none", "timeOfDay", "day"], defaultLimit: "timeOfDay"` (P2, 15.11.2026); scripts/action-facilities.mjs:121-123 wyszarza wiersz z `DRPG.Facility.usedDay` ("This character used it already today.") przy limicie "day"; lang/en.json `DRPG.Facility.editor.limits` = No limit / Once each time of day / Once each day; handbook GM-a :1037 opisuje pole **Uses**.
- **Jak odtworzyć:** GM ustawia w Edit room action pole Uses na No limit albo Once each day; gracz używa akcji projektu dwa razy w jednej porze dnia (No limit) albo próbuje drugi raz w kolejnej porze tego samego dnia (Once each day).
- **Skutek:** Gracz z limitem "raz na dzień" oczekuje akcji w następnej porze dnia i jej nie dostaje; przy "bez limitu" nie wie, że może jej użyć ponownie.
- **Propozycja:** EN: "... and how often each character may use it is the GM's choice: once each time of day unless the GM set no limit or once each day; a row you have used is grayed with the reason." PL: "... a jak często każda postać może jej użyć, ustala GM: zwykle raz na porę dnia, chyba że GM ustawił bez limitu albo raz na dzień; wiersz, którego już użyłeś, jest wyszarzony z powodem."

#### DC-58 - Przekazanie i Podziel się kopią są odrzucane także w Class Trial i w incydencie, a handbook wymienia tylko Eclipse
- **Gdzie:** `docs/handbooks/player-handbook.en.md:642 (PL :642)` (Rzeczy / przekazywanie); pewność: high; wymaga stołu: nie
- **Dowód:** EN: "Neither costs an action, and neither works during an Eclipse."; PL: "żadne z nich nie działa podczas Eclipse". Kod: scripts/inventory.mjs:1114-1121 (mode "give", także dla kopii: handover.mjs:240) idzie przez frisk.mjs `personActionRefusal`; scripts/allowed-now.mjs:75-79 road "person": Eclipse, potem `f.trial() && !TRIAL_OPEN_PERSON.includes(key)` (TRIAL_OPEN_PERSON = ["frisk"], :43), potem `f.participant()` (incydent). Handbook GM-a :966: "not in the Class Trial, and not by someone caught up in the running incident". Okno wyboru (allowed-now.mjs:117 `handover`) pyta tylko o Eclipse, więc gracz w Class Trial otwiera okno i dostaje odmowę dopiero po OK.
- **Jak odtworzyć:** W Class Trial kliknij Share a copy przy Truth Bullecie i wybierz ucznia w sali; albo w trakcie własnego incydentu Hand it over.
- **Skutek:** Gracz planuje oddać klucz lub kopię dowodu w trakcie rozprawy albo incydentu i dowiaduje się dopiero z odmowy. Zasób nie przepada.
- **Propozycja:** EN: "Neither costs an action, and neither works during an Eclipse, in a Class Trial (present a Truth Bullet there instead), or while you are caught up in an incident." PL: "Ani przekazanie, ani dzielenie się kopią nie kosztuje akcji i żadne z nich nie działa podczas Eclipse, w Class Trial (tam Truth Bullet się przedstawia) ani wtedy, gdy bierzesz udział w incydencie."

#### DC-59 - Reroll sięga tylko 30 minut wstecz, a handbook tego nie mówi
- **Gdzie:** `docs/handbooks/player-handbook.en.md:533,540 (PL :533,540)` (Hope Calls / Reroll); pewność: high; wymaga stołu: nie
- **Dowód:** EN :533 "Reroll your last action", :540 wymienia odmowy (crisis z zabiciem, sprzątanie/Analyze, rzut zniknął z czatu), ale nie limit czasu. Kod: scripts/config.mjs:456 `rerollWindowMinutes: 30`; scripts/reroll.mjs:508-510 `if (!(Date.now() - (row.at ?? 0) <= TIMING.rerollWindowMinutes * 60_000)) return { why: "... older than a Reroll can reach", say: "DRPG.Reroll.nothingToReroll" }` (en: "This character has no recent roll to reroll."). Przy pełnym tempie pora dnia trwa ok. 30 minut (handbook :110), więc rzut z początku tej samej pory dnia może już być poza zasięgiem.
- **Jak odtworzyć:** Wykonaj akcję z rzutem, odczekaj ponad 30 minut (bez kolejnego rzutu), kup Reroll.
- **Skutek:** Gracz odkłada Reroll "na później" w tej samej porze dnia i dostaje odmowę; Hope nie przepada (odmowa nic nie kosztuje), ale traci okazję.
- **Propozycja:** EN (do :540): "A Reroll reaches only a roll from the last 30 minutes." PL: "Reroll sięga tylko rzutu z ostatnich 30 minut."

#### DC-60 - Ogólna zasada zwrotu ceny po rzucie (:86) jest szersza niż kod i przeczy :428
- **Gdzie:** `docs/handbooks/player-handbook.en.md:86 (PL :86)` (Rzuty / zwroty); pewność: medium; wymaga stołu: nie
- **Dowód:** EN :86: "An action refused or not carried out after its dice landed gives you its price back". Ten sam handbook :428 (Shut the Door): ciało, którego nikt nie znalazł, albo barykada postawiona w czasie rzutu - "the action is spent". Kod: scripts/action-doors.mjs:42-43 `if (!res.ok || res.value?.refused) return null;` bez zwrotu; scripts/config.mjs:1354 `afterRoll` opisany jako "refused or not carried out after its dice landed, before they are read". Zwrot obejmuje więc odmowę, zanim GM odczyta kości (palm.mjs:279, action-pipeline.mjs:1015), a nie odmowę po odczytaniu wyniku.
- **Jak odtworzyć:** Porównaj Shut the Door w pokoju z nieznalezionym ciałem (akcja przepada) z obietnicą z :86.
- **Skutek:** Gracz liczy na zwrot akcji po każdej odmowie po rzucie; w niektórych akcjach (Shut the Door) jej nie dostaje.
- **Propozycja:** EN: "An action refused or not carried out after its dice landed but before they are read gives you its price back ...; an action a rule turns down once the dice are read (see Shut the Door) stays spent." PL: "Akcja odrzucona albo niewykonana po tym, jak padły jej kości, ale zanim zostały odczytane, oddaje ci swoją cenę ...; akcja, którą zasada odrzuca po odczytaniu kości (zob. Shut the Door), zostaje wydana."

#### DC-61 - Public Announcement: handbook nie mówi, że token zostanie przeniesiony do wskazanego pokoju
- **Gdzie:** `docs/handbooks/player-handbook.en.md:583 (PL :583)` (Despair Calls); pewność: medium; wymaga stołu: nie
- **Dowód:** EN: "Everyone is called to one room at the start of the next time of day. You have until then; where you are when it starts is up to you." Kod: scripts/config.mjs:3038 effect "they are moved there at the start of the next time of day, or after the Eclipse if one comes first"; scripts/call-effects.mjs:1371 i call-world.mjs:513 `DRPG.Calls.gathered` = "{n} characters were moved to {room}." Zdanie "where you are when it starts is up to you" (kopia `DRPG.Calls.gatherNote`) czyta się jak "nie musisz iść".
- **Jak odtworzyć:** Monokuma kupuje Public Announcement; przy następnej porze dnia (albo po Eclipse) tokeny żywych uczniów i Monocubów są przenoszone do pokoju.
- **Skutek:** Gracz może sądzić, że zostanie tam, gdzie stoi, i np. zaplanować coś w innym pokoju na początek pory dnia.
- **Propozycja:** EN: "Everyone living, Monocubs too, is moved to one room at the start of the next time of day (after the Eclipse if one comes first). Until then you move as you like." PL: "Każdy żywy uczeń i każdy Monocub zostaje przeniesiony do jednego pokoju na początku następnej pory dnia (po Eclipse, jeśli ono przyjdzie pierwsze). Do tego czasu ruszasz się, jak chcesz."

#### DC-62 - Lista chwil na cały ekran pomija planszę podsumowania sprawy, która też gra się z opóźnieniem do 10 minut
- **Gdzie:** `docs/handbooks/player-handbook.en.md:140-147 (PL :140-147)` (Czas / chwile na cały ekran); pewność: medium; wymaga stołu: nie
- **Dowód:** EN :147: "If you join or reload within 10 minutes of the Class Trial's entry, the verdict, or the start-of-day board, the newest of them ... plays for you once. Any other moment you join after, you miss." Kod: scripts/sequence.mjs:15-16 "the trial's entry, the verdict's cut-in, the start-of-day board, and since 1.2.113 the case summary's board"; :1263 `caseSummaryBoard(message)` w `lateSequence`; :885 `playSequence("caseSummary", ...)`. Handbook GM-a :1798: podsumowanie sprawy "stands on every screen". Handbook gracza nigdzie nie wspomina tej planszy (grep "summary" trafia tylko w :129).
- **Jak odtworzyć:** GM wysyła podsumowanie sprawy po werdykcie; gracz odświeża stronę w ciągu 10 minut.
- **Skutek:** Mały: gracz nie wie, czym jest plansza, która zasłania mu ekran po werdykcie, i handbook mówi, że nie zobaczy jej po dołączeniu.
- **Propozycja:** EN (nowy punkt listy): "- **The case summary.** After the verdict the GM can show the whole case on every screen: who did what, and how the pieces connect." i w :147 "... the verdict, the start-of-day board, or the case summary ...". PL: "- **Podsumowanie sprawy.** Po werdykcie GM może pokazać całą sprawę na każdym ekranie: kto co zrobił i jak elementy się łączą." oraz "... werdyktu, planszy początku dnia albo podsumowania sprawy ...".

#### DC-69 - Rozdział 16 mówi, że komunikator ma dwie zakładki; od 1.2.130 gracz ma trzecią, My notes
- **Gdzie:** `docs/handbooks/player-handbook.en.md:1078` (handbook gracza, rozdział 16); pewność: high; wymaga stołu: nie
- **Dowód:** EN 1078: "The messenger ... has two tabs: **Chat**, your GM Chat thread, and **Note**, the pre-session note."; PL 1078: "ma dwie zakładki: **Czat** ... i **Notatka**". Kod: scripts/messenger-app.mjs:286-292 `_buildTabs` dodaje trzecią zakładkę `DRPG.Note.privateTab` ("My notes" / "Moje notatki"), gdy `privateNotesShown` (messenger-app.mjs:1960: gracz we własnym oknie). Rozdział 14 (EN 1022) sam mówi o trzeciej zakładce, więc handbook przeczy sam sobie.
- **Jak odtworzyć:** Jako gracz otwórz komunikator: na pasku są trzy zakładki Chat, Note, My notes.
- **Skutek:** Gracz czytający opis interfejsu nie dowie się o prywatnych notatkach; dwa rozdziały mówią co innego.
- **Propozycja:** EN: "... and has three tabs: **Chat**, your GM Chat thread, **Note**, the pre-session note, and **My notes**, your own notes (section 14)." PL: "... i ma trzy zakładki: **Czat**, twój wątek Czatu z GM-em, **Notatka**, czyli twoja notatka przed sesją, i **Moje notatki**, notatki tylko dla ciebie (rozdział 14)."

#### DC-70 - Ulotka: głos zmarłego trafia do Widzów dopiero po incydencie - od 1.2.130 to nieprawda
- **Gdzie:** `docs/handbooks/player-brochure.en.md:107` (ulotka gracza, Death); pewność: high; wymaga stołu: nie
- **Dowód:** Ulotka EN 107: "Once the incident is over you talk with the Spectators and the other dead"; PL 107: "po incydencie rozmawiasz z Widzami i innymi zmarłymi". Handbook EN 968: "you leave the room you died in at once, in an incident too ... (since 1.2.130; until then you stayed with them while the incident ran)". Kod: scripts/voice.mjs:1292-1301 `deathVoiceGone` zwraca od razu true: "Now its voice goes where Silence now sent it, at once".
- **Jak odtworzyć:** Zgiń w incydencie, który dalej trwa (np. jest jeszcze trzecia osoba): twój głos od razu przechodzi do pokoju Widzów, nie po końcu incydentu.
- **Skutek:** Gracz z ulotki myśli, że do końca incydentu nadal słyszy i mówi do osób w pokoju; ulotka przeczy handbookowi.
- **Propozycja:** EN: "From the moment you die you talk with the Spectators and the other dead, and the living do not hear you, in the incident too." PL: "Od chwili śmierci rozmawiasz z Widzami i innymi zmarłymi, a żywi cię nie słyszą, także w trakcie incydentu."

#### DC-81 - Komentarze twierdza, ze w Class Trial otwarte jest tylko Analyze, a kod otwiera tez Palm
- **Gdzie:** `scripts/allowed-now.mjs:58` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** allowed-now.mjs:58-60: "Analyze is the one key the Class Trial leaves open (T-1)"; action-rolls.mjs:271-276: "In session, the sheet's ten tiles come down to one. What stays open: Analyze ... What closes: the other nine tiles". Kod: allowed-now.mjs:42 `TRIAL_OPEN_ACTIONS = Object.freeze(["analyze", "palm"])` (od 1.2.128, E129 S0-PALM, opisane w komentarzu nad nim, l.37-41), uzywane w l.71.
- **Jak odtworzyć:** Przeczytac allowed-now.mjs:37-73 i action-rolls.mjs:268-299; allowedNow(actor,'palm') w Class Trial zwraca ok.
- **Skutek:** Opiekun zmieniajacy bramki fazy wierzy, ze w procesie tylko Analyze przechodzi; komentarz ROADS.action i komentarz bramki w performAction przecza tabeli TRIAL_OPEN_ACTIONS.
- **Propozycja:** allowed-now.mjs:60: "Analyze and Palm are the keys the Class Trial leaves open (T-1; Palm since 1.2.128, E129 S0-PALM: TRIAL_OPEN_ACTIONS)"; action-rolls.mjs:271-276: "What stays open: Analyze and Palm (TRIAL_OPEN_ACTIONS, allowed-now.mjs) ... What closes: the other tiles".

#### DC-82 - observeAnything: komentarz mowi, ze rzut jest przed zdaniem gracza, a zdanie wpisuje sie w oknie deklaracji przed rzutem
- **Gdzie:** `scripts/action-observe.mjs:198` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** action-observe.mjs:198-206: "Rolls first and asks afterwards, like the specific branch: what the player is looking at is a sentence for the GM to rule on, and there is no reason to write it before knowing the number." Kod: askDeclaration pokazuje pole prosby dla "specific" i "anything" (l.338-342, `when: ["specific", "anything"]`), performObserve przekazuje `request` do observeAnything (l.63), a ta rzuca i dopiero potem wysyla gotowe zdanie (l.207-218). Komentarz przeczy tez zasadzie z action-menus.mjs:133-150 ("THE SENTENCE COMES FIRST"). observeSpecific poprawiono w INVEST 1.2.122 (l.110-112), observeAnything nie. Ten sam naglowek l.36-38: "The three declarations map onto..." przy pieciu OBSERVE_MODES (l.306).
- **Jak odtworzyć:** Przeczytac action-observe.mjs:51-71, 198-219, 315-364.
- **Skutek:** Opiekun moze uznac, ze "Examine a point of interest" pyta o zdanie po rzucie (negocjacja po wyniku), i 'naprawic' to w zla strone.
- **Propozycja:** l.198-206: "Observe aimed at something other than a Remnant. The sentence is typed in the declaration window, before the dice (askDeclaration's request box, as for Specific), and travels with the roll to the GM's ruling card. Marked `gmRuled`: a Reroll re-asks rather than recomputing a table that does not exist for this branch."; l.36-38: "The five declarations ...".

#### DC-83 - chooseProject: JSDoc opisuje pole statystyki w tym samym oknie i zwrot {project, trait}, a funkcja zwraca sam projekt
- **Gdzie:** `scripts/action-project.mjs:1039` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** action-project.mjs:1039-1051: "Pick a project from an explicit list, and - only when at least one candidate leaves the required trait open - the trait to use for it, in the SAME window ... @returns {Promise<{project: object, trait: string}|null>} null on cancel, or if the resolved trait is empty". Kod: okno ma tylko <select name="project"> (l.1065-1068), callback zwraca `{ id }` (l.1072), funkcja zwraca `project` (l.1094); statystyke od C11d rozstrzyga osobno `projectTrait` (l.1000-1016), co mowia komentarze l.101-103 i 986-998.
- **Jak odtworzyć:** Przeczytac action-project.mjs:1039-1095 i wywolania w l.623 i 1132 (oba traktuja wynik jako projekt).
- **Skutek:** Kto wywola chooseProject wedlug JSDoc i odczyta `.project`/`.trait`, dostanie undefined.
- **Propozycja:** "Pick a project from an explicit list, in an action's window: one select, finished projects struck through where `disableComplete` says so. The statistic is not asked here since E32+E07 C11d (`projectTrait`). @returns {Promise<object|null>} the project picked, or null on cancel, for a project no longer in the list, or a finished one picked anyway."

#### DC-84 - JSDoc API dla makr opisuje stare reguly: Usable tier 3 i stash przez Search
- **Gdzie:** `scripts/api.mjs:622` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** api.mjs:622-625: "Spend a Usable Item. Tiers 1/2 restore what the item's kind says ...; tier 3 asks Health or Sanity and adds 2 Hope". config.mjs:959-964: `3: { amount: 3, byKind: true }`, a komentarz config.mjs:949-952: "Tier 3 restores 3 and nothing else (the owner, 15.10.2026; E14 part 1 C5): until then it asked Health or Sanity and restored 2 of it plus 2 Hope." Takze api.mjs:597 "stealFromVault: Search found somebody else's hiding place" i l.600-601 "An UNCONCEALED stash ... A concealed one still needs a Search." - od 1.2.112 Search nie siega do skrytek (action-search.mjs:55-61; bridge-asks.mjs:1268-1271), ukryta znajduje Analyze > Find Stash, a stealFromVault to strona GM-a rifla (stash-reach.mjs:411).
- **Jak odtworzyć:** Porownac api.mjs:597-626 z config.mjs:943-964 i action-search.mjs:55-63.
- **Skutek:** GM piszacy makro wedlug opisu game.drpg spodziewa sie wyboru i 2 Hope przy tier 3 oraz szuka skrytek Searchem.
- **Propozycja:** api.mjs:622-625: "Tiers 1 to 3 restore 1, 2 or 3 of what the item's kind says (healing items Health, stress-relief items Sanity, read off the item tables); an item of no known kind asks which; tier 0 ... goes to the GM as a ruling."; l.597: "The GM's side of a rifle: one item out of another student's open or found stash, once a stash a time of day."; l.600-601: "... A concealed one is found by Analyze's Find Stash (stash-reach.mjs `resolveStashSearch`), not by a Search."

#### DC-85 - body.mjs: komentarze nadal mowia, ze ogloszenie ciala i okno pytania sa tylko u primary GM-a
- **Gdzie:** `scripts/body.mjs:205` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** body.mjs:205-215 (`discoveryHere`): "another GM is told whose the announcement is. Refused rather than sent on to the primary: a forwarded press would be a new GM-to-GM request with its own checks and census row, for a window the primary GM can open just as well." Kod: od E128 drugi pelny GM jest przekazywany do primary - `sentToPrimary()` (l.175-177) i `discoverOnPrimary` przez `bridgeRequest("body.discover", ...)` (l.179-198), wywolywane przed discoveryHere w discoverBody (l.165) i openBodyDiscoveryDialog (l.1300). Odmowa zostaje tylko dla Assistant GM-a. Podobnie l.987-988 (`askPendingBodies`): "THE PROMPT ... On the primary GM, when it is a full Gamemaster", a `answersBodyPrompt` (l.968-970) od MURDER-05 pyta kazdego pelnego GM-a (komentarz l.961-966, 1046).
- **Jak odtworzyć:** Przeczytac body.mjs:162-220, 960-1018, 1298-1300.
- **Skutek:** Opiekun czytajacy discoveryHere uzna, ze drugi GM jest odrzucany, i moze dopisac ten sam relay po raz drugi albo usunac body.discover jako zbedny.
- **Propozycja:** l.205-215: "... One browser decides, as the season's reset does (season-wipe.mjs). An Assistant GM is told whose the announcement is; a second full Gamemaster's press is carried to the primary (`sentToPrimary`, `body.discover`, E128), which runs it through this same gate."; l.987-988: "THE PROMPT (1.2.113; the owner's decision A). On every full Gamemaster's browser (`answersBodyPrompt`, MURDER-05): ...".

#### DC-86 - actions.mjs: ceny Sprint/Burst i budzet procesu w komentarzach nie zgadzaja sie z kodem i config.mjs
- **Gdzie:** `scripts/actions.mjs:598` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** actions.mjs:598-605 (`openTrialBudget`): "the trial hands out the time of day's allowance: two, minus a Wound, minus a darkened hour, exactly what `actionBudget` computes" i "A Burst and a Sprint were bought with four Hope each". Kod: actionBudget odbiera akcje za rane tylko w fazach `STATES.wounded.actionsLostIn` (l.57-59), a config.mjs:3595 `actionsLostIn: ["dailyLife", "investigation"]`; openTrialBudget jest wolane z reconcilePhase po zapisie fazy classTrial (clock.mjs:1342-1343), wiec ranny uczen dostaje w procesie 2. Sprint kosztuje 2 Hope (config.mjs:2584 `cost: 2`), Burst 4 (config.mjs:2607); l.362 tez: "a thing somebody paid three Hope for" o Sprincie. l.229-230: "the same three pips" przy STARTING.actions 2 (config.mjs:335).
- **Jak odtworzyć:** Przeczytac actions.mjs:39-73, 356-363, 596-616 i config.mjs:2574-2610, 3595.
- **Skutek:** Mylace przy zmianach budzetu procesu i cen Calli: komentarz sugeruje odliczenie rany w procesie, ktorego kod nie robi.
- **Propozycja:** l.600-602: "the trial hands out the time of day's allowance as `actionBudget` computes it for the trial's phase: two, minus a darkened hour - a Wound takes none in the Class Trial (STATES.wounded.actionsLostIn, E64 C1c)"; l.604: "A Burst (four Hope) and a Sprint (two) were bought ..."; l.362: "a thing somebody paid two Hope for"; l.229: "the same pips".

#### DC-92 - Komentarz chargeTamper mowi, ze zwykly Tamper bez akcji spada na znacznik Sanity, a od E64 kod tego nie robi
- **Gdzie:** `scripts/cleanup.mjs:1643` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** cleanup.mjs:1643-1645 "Outside it - the Tamper tile on an ordinary Tuesday - the chain starts at the action, and falls to a Sanity mark only when no action is left (T-1)." oraz komentarz importu cleanup.mjs:70-71 "Tamper's price is an action, or a Sanity mark when there is no action - never both". Kod: cleanup.mjs:1394 `return isCleaner(actor) ? ["action"] : ["stress"];` (tamperPriceSkip pomija krok Sanity dla kazdego poza zabojca w Stage 6), cleanup.mjs:2456 validPrice odrzuca krok "stress" na drodze viaAction, a komentarz 1390-1392 sam mowi "one action, and with none left no Tamper".
- **Jak odtworzyć:** Przeczytac cleanup.mjs:1388-1395, 1641-1645, 2447-2457 i 70-71.
- **Skutek:** Kto bedzie zmienial cene Tampera, przeczyta w docstringu chargeTamper regule sprzed E64 (Sanity jako zapas) i moze ja przywrocic albo zle opisac w handbooku.
- **Propozycja:** Zamienic na: "Outside it - the Tamper tile on an ordinary Tuesday - the chain is the action alone (E64: `tamperPriceSkip` skips the Sanity step), and with no action left there is no Tamper." W 70-71: "The chain, and the one payer (T-1): an action for anybody, a Sanity mark for the killer in their own Stage 6 (D3) - never both."

#### DC-93 - refundRefused opisuje domyslny zwrot ceny po rzucie jako 'tylko bez Hope i krytyka', a domyslne ROLL_REFUNDS.afterRoll to "always"
- **Gdzie:** `scripts/cleanup.mjs:2494` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** cleanup.mjs:2494-2497 "Under the default it comes back only where the roll brought neither Hope nor a critical (price.mjs `mayRefundAfterRoll`), and the whisper says it stays spent otherwise." Kod: cleanup.mjs:2498 woła `mayRefundAfterRoll([rolled])` bez `mode`; price.mjs:244-245 `const mode = asked ?? ... ?? ROLL_REFUNDS.afterRoll; if (mode === "always") return true;`; config.mjs:1368 `afterRoll: "always"` (decyzja wlasciciela z 23.11.2026 opisana w config.mjs:1349-1350 "the price always back as before"). Galaz z DRPG.Action.keptAfterRoll nie wykona sie przy domyslnej konfiguracji.
- **Jak odtworzyć:** Przeczytac cleanup.mjs:2491-2501, price.mjs:243-249, config.mjs:1345-1372.
- **Skutek:** Opiekun uzna, ze odmowa po rzucie z Hope zatrzymuje cene, i np. tak opisze to graczom lub testom; w rzeczywistosci cena wraca zawsze.
- **Propozycja:** "AS THE ROLL LETS IT (E129; config.mjs `ROLL_REFUNDS.afterRoll`). Under the owner's default (`always`, 23.11.2026) the price comes back as before E129; with `noHope` only where the roll brought neither Hope nor a critical (price.mjs `mayRefundAfterRoll`), and the whisper then says it stays spent."

#### DC-94 - Opis pasma przy przeksztalceniu sladu: 'na drodze Tamper zawsze o jedno pasmo ciszej' i 'nowy typ albo jedno pasmo' nie odpowiada kodowi
- **Gdzie:** `scripts/cleanup-reshape.mjs:454` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** cleanup-reshape.mjs:453-455 "`softer` is the band the reshape writes. On the Tamper road it is always one band quieter (`resolveTransformRoad`)"; cleanup.mjs:889-892 "A success applies what the player declared: a new type, or one band of quiet. A critical applies BOTH - and where the player asked for the quiet half there is no second thing to give, so the critical's extra is the Sanity back." Kod: cleanup.mjs:932-934 `const softer = isCritical && at >= 0 && ... ? ladder[...] : null;` (o pasmo ciszej tylko na krytyku, zwykly sukces nie zmienia pasma), typ zawsze `CLEANUP.transformAction.becomes` (cleanup-reshape.mjs:372), a okno askTransformChange nie ma juz wyboru 'tylko ciszej' (cleanup-reshape.mjs:782-786 "there is no 'just make it quieter' option").
- **Jak odtworzyć:** Przeczytac cleanup.mjs:882-958 i cleanup-reshape.mjs:438-479, 774-800.
- **Skutek:** Mylace przy pracy nad karta GM-a (reshapeCardParts) i przy balansie Tampera: komentarz opisuje wybor typu i pasma, ktorego gracz nie ma od 29.08.
- **Propozycja:** cleanup-reshape.mjs:454: "On the Tamper road it is one band quieter on a critical and none otherwise (`resolveTransformRoad`)". cleanup.mjs:889-892: "A success puts the player's name and words to the GM (`proposeReshape`); a critical also makes the trace one band quieter, and gives back the step that paid (`transformAction.refundStress`)."

#### DC-95 - Komentarz ACTION_VERDICT_FINISH nadal opisuje Finish wykonywany przez primary (verdict.mjs finishVerdict), choc od 1.2.130 to tylko przejecie werdyktu
- **Gdzie:** `scripts/bridge-wire.mjs:69` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** bridge-wire.mjs:69 "GM -> primary GM: a second full GM's Finish of a verdict the primary runs (E128; verdict.mjs `finishVerdict`)." Kod: bridge-runs-records.mjs:858-865 `handleVerdictFinish` woła `claimVerdict` z verdict-claim.mjs i odpowiada `{ granted: true }`; komentarz 852-857 tamze: "the asker then runs the steps on its own browser ... Until 1.2.130 this ran the primary's own Finish"; bridge-table.mjs:1222 "A full GM's claim of a stopped verdict, its steps then run on the asker".
- **Jak odtworzyć:** Porownac bridge-wire.mjs:69 z bridge-runs-records.mjs:852-865.
- **Skutek:** Kto szuka, gdzie wykonuja sie kroki werdyktu drugiego GM-a, trafi do finishVerdict na primary i bedzie debugowal zla przegladarke.
- **Propozycja:** "GM -> primary GM: a full GM's claim of a stopped verdict, taken in the primary's queue; the asker then runs the steps itself (E128; 2.0 line T3 TRIAL-03; verdict-claim.mjs `claimVerdict`)."

#### DC-96 - Docstring applyChapterEnd (ONE BROWSER) mowi, ze inny GM dostaje tylko informacje, czyj jest koniec rozdzialu; od E128 pelny GM jest przekazywany do primary
- **Gdzie:** `scripts/chapter.mjs:964` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** chapter.mjs:971-974 "So the end runs on the primary only, as the season reset does (season-wipe.mjs `resetSeason`), and another GM is told whose it is, both here and at the window (`openChapterEndDialog`...)". Kod: chapter.mjs:987-988 `if (game.user.isGM && endSentToPrimary()) return endOnPrimary(...)`; chapter.mjs:1021-1023 endSentToPrimary jest prawdziwe dla pelnego GAMEMASTER-a nie bedacego primary; chapter.mjs:437 okno otwiera sie dla takiego GM-a. Komunikat endPrimaryOnly dostaje juz tylko Asystent GM-a. Reset sezonu tez ma relay (bridge-runs-records.mjs:872 handleSeasonReset).
- **Jak odtworzyć:** Przeczytac chapter.mjs:964-993 i 1013-1046.
- **Skutek:** Opis w glownej funkcji zaprzecza blokowi E128 kilkadziesiat linii nizej; kto czyta tylko docstring, uzna, ze drugi GM nie moze zakonczyc rozdzialu.
- **Propozycja:** Dopisac w punkcie ONE BROWSER: "...so the end runs on the primary only. Since E128 a second full GM's window is drawn on its own browser and its choices are run on the primary (`endOnPrimary`, bridge `chapter.end`); an Assistant GM is told whose it is." i usunac porownanie do `resetSeason` albo dopisac, ze reset tez jest przekazywany (TRIAL-04).

#### DC-103 - Nagłówek TIME OF DAY w config.mjs twierdzi, że przesunięcie zegara odnawia akcje i darmowy ruch
- **Gdzie:** `scripts/config.mjs:351` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** config.mjs:351-352: "Advancing the clock resets action budgets, free moves and per-room search tokens." Tymczasem clock.mjs:383-385 `advanceTimeOfDay({ resetActions = false, resetSearchTokens = true, ...})` i nagłówek clock.mjs:10-12: "It does NOT refill the action economy by itself. Actions and the free Move come back when the Eclipse ... BEGINS". Darmowy ruch zeruje `resetActionsFor` (config.mjs:201), wołany tylko przy odnowieniu akcji.
- **Jak odtworzyć:** Przeczytać config.mjs:348-353 i clock.mjs:1-16, 368-386, 914-915.
- **Skutek:** config.mjs jest deklarowanym jedynym źródłem prawdy o regułach; opiekun wyczyta stamtąd regułę odwrotną do kodu (od Z2 akcje wracają na starcie Eclipse albo przy Next time of day).
- **Propozycja:** "One session = one in-fiction day = five times of day. Advancing the clock restocks the per-room search tokens; the action budgets and the free Move come back at the Eclipse's start (eclipse.mjs `startEclipse`), or with the GM panel's Next time of day when no Eclipse is held (clock.mjs `advanceTimeOfDay` `resetActions`)."

#### DC-104 - Komentarze w config.mjs: performAction nadal kieruje Move do jego okna briefingu, którego nie ma od E100
- **Gdzie:** `scripts/config.mjs:1631` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** config.mjs:1631-1634: "a Monocub moves by its token, and `performAction` still dispatches it (`MONOCUB.dispatchable`) to the Move's own briefing." oraz config.mjs:3672-3673: "the key kept for the Move's briefing". Kod: action-rolls.mjs:313 `case "move": return null; // a token is dragged: nothing to open (E100 item 1)` i action-rolls.mjs:78-83 "NO ACTION HAS A BRIEFING WINDOW OF ITS OWN ... `performAction(actor, \"move\")` opens nothing. `NEEDS_OWN_BRIEFING` went with the window."
- **Jak odtworzyć:** grep -n 'case "move"' scripts/action-rolls.mjs; przeczytać config.mjs:1629-1640 i 3667-3683.
- **Skutek:** Ktoś, kto usuwa `dispatchable: ["move"]` albo szuka okna Move, dostaje fałszywy powód istnienia klucza; tabela ACTIONS opisuje martwą ścieżkę.
- **Propozycja:** config.mjs:1633-1634: "a Monocub moves by its token; `performAction` still lets the key through (`MONOCUB.dispatchable`) and opens nothing for it (E100 item 1: Move's briefing window is gone)"; config.mjs:3673: "the key kept so `performAction` lets it through and answers null".

#### DC-105 - Komentarz askAtTheLights: "wszystko inne, co robi endEclipse, już się stało" - od 1.2.130 okno pyta przed zegarem
- **Gdzie:** `scripts/eclipse.mjs:1319` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** eclipse.mjs:1319-1322: "Only reached when the GM did not rule during the Eclipse. It BLOCKS the end of the Eclipse, which is the point: everything else `endEclipse` does has already happened by the time this runs". Kod 2.0 T1: judgePendingMurders woła askAtTheLights w pierwszym kroku (eclipse.mjs:1112), przed `veil` (1127), przed otwarciem incydentów i przed `advance()` = moveTheClock (1134-1138); tak też mówi eclipse.mjs:461-464 "its window asked before the lights (`askAtTheLights`)".
- **Jak odtworzyć:** Przeczytać eclipse.mjs:454-470, 1075-1138 i 1316-1331.
- **Skutek:** Opiekun zakłada złą kolejność kroków na granicy Eclipse (zegar, karta, zasłona już po), czyli dokładnie to, co zmieniła linia T1 (D2-28); przy zmianach w endEclipse łatwo o regresję wycieku.
- **Propozycja:** "Only reached when the GM did not rule during the Eclipse. It BLOCKS the end of the Eclipse, which is the point: asked in the lights' first step, while the Eclipse still hides every token - before the veil, the openings and the clock (2.0 line T1 EXP-PL-02) - so a refused killer is never veiled."

#### DC-111 - Komentarz w fog.mjs twierdzi, ze klucz -= w update nic nie usuwa, wbrew pomiarowi na 14.370
- **Gdzie:** `scripts/fog.mjs:997` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz: "`unsetFlag`, not a `-=` key in the same update: key deletion by that spelling silently does nothing here, which would leave the scene carrying a record of a state it is no longer in." CLAUDE.md (LIVE-E30-01, odczyt 16.11.2026): "On Foundry 14.370 a `-=key` in an update does delete ... but each writes v14's deprecation warning ... The module's older notes said it removes nothing; that was not what 14.370 did." Kod (scripts/fog.mjs:1000 `await scene.unsetFlag(MODULE_ID, VISION_BEFORE)`) jest poprawny, tylko uzasadnienie jest nieaktualne.
- **Jak odtworzyć:** Porownac scripts/fog.mjs:997-999 z akapitem 'Delete a key with forcedDeletion() or unsetFlag' w CLAUDE.md.
- **Skutek:** Opiekun dostaje falszywa wiedze o Foundry v14 (ze -= po cichu nie dziala), sprzeczna z pomiarem zapisanym w CLAUDE.md; to jest dokladnie ta 'starsza notatka', ktora CLAUDE.md oznacza jako bledna.
- **Propozycja:** Zmienic na: "`unsetFlag`, not a `-=` key: on 14.370 a `-=` key does delete but writes v14's deprecation warning (LIVE-E30-01), and R152 refuses that spelling in the module."

#### DC-112 - Naglowek facilities.mjs mowi, ze zapisuja tylko setRoomActions i setProjectFacility, a restampSetBack tez zapisuje
- **Gdzie:** `scripts/facilities.mjs:23` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Naglowek: "The use itself is judged and carried out on the primary GM (facilities-gm.mjs, the bridge's `facility.use`); a player's browser only asks. Nothing here writes but `setRoomActions` and `setProjectFacility`, a GM's." Kod: scripts/facilities.mjs:224-235 `restampSetBack` (P1, 16.11.2026) na glownym GM-ie wola `await applyProjectChange(project.id, { meta: { completedAt: stamp } }, { by: { kind: "system" } })` dla kazdego projektu z cofnietym zegarem.
- **Jak odtworzyć:** grep -n 'applyProjectChange' scripts/facilities.mjs: linie 231 (restampSetBack) i 332 (setProjectFacility).
- **Skutek:** Kto szuka miejsc zapisu completedAt (np. przy audycie zapisow projektow albo R220), z naglowka wywnioskuje, ze ten plik zapisuje tylko na zadanie GM-a, i pominie automatyczny zapis przy kazdej zmianie zegara.
- **Propozycja:** "Nothing here writes but `setRoomActions` and `setProjectFacility`, a GM's, and `restampSetBack`, the primary GM's restamp of a completion the clock was set back before (P1)."

#### DC-123 - Dwa komentarze nadal mowia, ze Daj Truth Bullet GM-a dziala na jego przegladarce i sciga sie z kolejka glownego, choc od E38 idzie do glownego GM-a
- **Gdzie:** `scripts/gm-items.mjs:1681` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** gm-items.mjs:1681 (giveToEveryone): "On the browser of the GM who pressed Give, as a single give is (`giveBullet`'s note)." oraz handover.mjs:361-362 (mintCopy): "(a hand-over and a Present run on the primary; a GM's Give on another GM's browser races it still, E38's, row 1.2.113; ...)". Kod: gm-items.mjs:1744-1761 giveBulletNow wola `requestGiveBullet(who, ...)`, a komentarz :1755-1759 mowi "THE GIVE GOES TO THE PRIMARY (E38; D153) ... so a give on a second GM's browser beside the primary's find of the same trace no longer makes a second copy"; giveToMany (:1708) wola giveBulletNow; bridge-table.mjs:1675 `[ACTION_BULLET_GIVE]` z handleGiveBullet na glownym; sam giveBullet (:1554) 'ON THE PRIMARY GM'S BROWSER SINCE E38'.
- **Jak odtworzyć:** Przeczytac gm-items.mjs:1676-1688 i 1742-1761 oraz handover.mjs:354-362; przesledzic giveToEveryone -> giveToMany -> giveBulletNow -> requestGiveBullet (bridge-asks.mjs:255).
- **Skutek:** Opiekun czytajacy o wspolbieznosci kopii Truth Bullet dostaje sprzeczne informacje: dwa miejsca twierdza, ze wyscig drugiego GM-a nadal istnieje i ze kopia powstaje u naciskajacego. Moze to skierowac poprawki lub testy (R1289, 97-two-gms G) w zla strone.
- **Propozycja:** gm-items.mjs:1681: "Each copy is asked of the primary GM, as a single give is (`giveBulletNow`, `requestGiveBullet`; E38)." handover.mjs:360-362: "... the queue is that browser's memory, and since E38 a hand-over, a Present and a GM's Give all run on the primary (bridge.mjs `bullet.give`), so they share one queue."

#### DC-124 - Naglowek lootCover opisuje stara regule (brak rzutu = pudlo z Hope), a kod przy braku rzutu nic nie wysyla
- **Gdzie:** `scripts/handover.mjs:742` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** handover.mjs:742-743: "A taker whose browser saw nobody and threw no cover is seen as a miss with Hope would be: the items stay unnamed." Kod :749-752: `const rolled = cover && Number.isFinite(Number(cover.total)); // No roll is judged as no miss (E68 review R1) ... if (!rolled) return [];` - zadnej karty dla swiadkow. Komentarz w lootBody :492-494 sam mowi, ze to byla regula sprzed poprawki: "Until this a player's Take that came with no cover roll was judged by `lootCover` as a miss with Hope".
- **Jak odtworzyć:** Przeczytac handover.mjs:736-768 i porownac z 492-502.
- **Skutek:** Naglowek obiecuje karte 'widziano cie przy ciele' przy braku rzutu, ktorej kod nie wysyla; ktos, kto poprawi kod pod komentarz, przywroci lagodniejsze pudlo wybierane przez zamkniecie okna Shadow (wlasnie to, co naprawil E68 R1).
- **Propozycja:** Zastapic zdanie: "No roll is no miss: a player's Take reaches here with a cover whenever the GMs count a watcher (`lootBody`'s `coverRequired`), and a GM's own button with its Shadow window closed is the GM's ruling, said to nobody."

#### DC-128 - Komentarz mówi, że przycisk Place wiersza Key nie zapisuje autora, a od E104 zapisuje autora z planu
- **Gdzie:** `scripts/key-remnants.mjs:1167` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz w createKeyRemnant: "Who left it, as the GM says on the Observe card's window (E97 C1); a Key row's Place names nobody." Kod: placeKeyRow (key-remnants.mjs:1429-1431) przekazuje do placeInSlot `author: typedField("keyauthor") ? typed("keyauthor") : drawn.author ?? ""`, a placeInSlot (1336) przekazuje `author: result.author ?? ""` do createKeyRemnant, który zapisuje `sourceActor: row.author || null` (1168). Pole keyauthor jest rysowane w wierszu planera przez keyPlanExtras (investigation.mjs:80).
- **Jak odtworzyć:** W planerze ustaw w slocie Key pole "Left by" na ucznia i kliknij Place: token dostaje sourceActor tego ucznia.
- **Skutek:** Opiekun kodu, czytając komentarz, uzna, że Place z planera nigdy nie ustawia autora, i może usunąć albo zdublować obsługę autora albo błędnie ocenić, kto widzi "Left by" na tropie.
- **Propozycja:** "Who left it: the GM's pick on the Observe card's window (E97 C1), or the slot's planned author on a Key row's Place (E104, `keyauthor`); nobody by default."

#### DC-129 - Komentarz o powrocie do sceny roboczej, gdy scena planu nie ma już pokoju, nie zgadza się z kodem
- **Gdzie:** `scripts/key-remnants.mjs:1380-1381` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** "a scene that no longer exists or no longer holds the room falls back to the working scene, as before". Kod (1384-1396): `const plannedScene = game.scenes.get(typedScene || drawn.scene || "") ?? null; const scene = plannedScene ?? workingScene();` - powrót do workingScene następuje tylko, gdy sceny nie ma. Gdy scena istnieje, ale nie ma pokoju, kod zostaje na tej scenie, ostrzega `plannedRoomGone` i okno startuje na pierwszym pokoju tej sceny (1396, 1403).
- **Jak odtworzyć:** Zaplanuj slot na pokój sceny A, potem usuń lub zmień nazwę tego regionu na scenie A i kliknij Place: okno pokaże pokoje sceny A, nie sceny oglądanej.
- **Skutek:** Mylące dla opiekuna: komentarz opisuje inną drogę wyboru sceny niż ta, która działa.
- **Propozycja:** "a scene that no longer exists falls back to the working scene; a scene that no longer holds the room is kept, the room's loss said in one line, and the window starts on that scene's first room" - albo zmienić kod, jeśli zamiarem jest powrót do sceny roboczej.

#### DC-130 - Rejestracja masek i przepustek opisana jako "At ready", a wywoływana w init: sprawdzenie własnej maski przy starcie nic nie robi
- **Gdzie:** `scripts/mask-gm.mjs:903 i 925-930; scripts/lockpick-gm.mjs:224` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** mask-gm.mjs:903 "At ready: the primary's end at a new time of day, the GMs' names over the "?", the killer's question." oraz 925-930 "... and at ready (below)". lockpick-gm.mjs:224 "At ready: the copy's listener ...", choć ten sam plik w 238-240 mówi "this registers at `init` (module.mjs) ... `game.user` is null". module.mjs:301 i :289 wołają registerMasks i registerLockpicks wewnątrz Hooks.once("init") (module.mjs:171-384). W registerMasks (mask-gm.mjs:936-937) `if (game.user?.isGM) return; noticeOwnMask();` biegnie w init, gdy game.user jest null: myMask() (192-193) zwraca null, więc noticeOwnMask nic nie robi. Pytanie zabójcy po przeładowaniu przychodzi dopiero z pierwszego refreshToken (ownMaskTurned). [Sprawdzone ponownie w kodzie przez audytora głównego, 28.11.2026.]
- **Jak odtworzyć:** Przeczytaj module.mjs:171-301; postaw breakpoint w noticeOwnMask przy ładowaniu gracza z maską: mine === null przy wywołaniu z registerMasks.
- **Skutek:** Opiekun zakłada, że po załadowaniu jest jawne sprawdzenie własnej maski; w rzeczywistości działa tylko przez pierwsze odrysowanie tokena. Przy zmianie refreshToken pytanie o ujawnienie mogłoby zniknąć bez śladu w komentarzach.
- **Propozycja:** Poprawić na "At init (module.mjs): ..." w obu plikach i w mask-gm.mjs usunąć "and at ready (below)" albo przenieść `noticeOwnMask()` do `Hooks.once("ready", ...)`, co spełni opisany zamiar.

#### DC-131 - Komentarze mastermind.mjs: setFinalTrial nie ogłasza, inFinalTrial nie jest tylko kosmetyczny, placeFinalRemnant ma trzech wywołujących
- **Gdzie:** `scripts/mastermind.mjs:880, 885, 801-802, 816` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** 885: "Toggle the flag. Announces to the table - this part is not a secret." - setFinalTrial (886-889) tylko `setClock({ finalTrial })`; ogłoszenie robi toggleFinalTrialFlag (480). 880: "Is a Final Trial the kind of Class Trial running right now? Flavour only." - verdict.mjs:84 i :495 oraz trial-floor-ui.mjs:1636 wybierają na tej podstawie okno werdyktu Final Trial. 816: "its one caller is the Investigation dashboard's Save" - wywołują go też investigation.mjs:2434 (placePlannedFinal, Place z Mapy) i case-realize.mjs:247. 801: "Lived on the Investigation Dashboard's third tab until now" - formularz Final Truth jest dziś znowu w tym oknie (investigation.mjs:2499-2508).
- **Jak odtworzyć:** grep -n "inFinalTrial()\|placeFinalRemnant(" scripts/*.mjs
- **Skutek:** "Flavour only" może skłonić do uznania flagi za nieistotną dla logiki, a ona decyduje, które zasady werdyktu (koniec sezonu) zostaną zastosowane.
- **Propozycja:** 880: "Is a Final Trial the kind of Class Trial running right now? It picks the verdict's window and rules (verdict.mjs, trial-floor-ui.mjs)." 885: "Set or clear the flag; `toggleFinalTrialFlag` announces it." 816: "its callers - the dashboard's Save, the Map's Place and the realization - ...". 801-802: usunąć zdanie o trzeciej zakładce.

#### DC-132 - Licznik Timeline na liście GM-a liczy według flagi gmAsk, a komentarze mówią o jednym odczycie waitingEntry
- **Gdzie:** `scripts/messenger-gm.mjs:99-104, 198-200, 505` (komentarze w kodzie); pewność: medium; wymaga stołu: nie
- **Dowód:** 99-104: "The question is this file's one reading now, and the window asks it too"; 505: "The one reading of what waits (`waitingEntry`, EXP-GM-17): the Students window counts by it too." Ale waitingCount (636-645), czyli plakietka wiersza Timeline (navRows 336-337), poza widokiem Timeline liczy karty z `cardFlag(message, MESSENGER_FLAGS.gmAsk)`, a nie waitingEntry (przycisk data-drpg-call w słowach). W widoku Timeline liczy narysowane karty z waitingCard -> waitingEntry. Dwie reguły, zależnie od widoku.
- **Jak odtworzyć:** Karta wątku nierozstrzygnięta z przyciskiem data-drpg-call, ale bez gmAsk (albo z gmAsk bez przycisku): plakietka Timeline poza Timeline różni się od liczby kart w sekcji Waiting.
- **Skutek:** Opiekun ufa, że plakietka i lista Waiting liczą to samo; rozjazd jest ukryty pod komentarzem o jednej regule.
- **Propozycja:** W waitingCount użyć `waitingCards().length` (jedna reguła), albo w komentarzu dopisać: "The Timeline row's badge, off the Timeline, counts the unsettled `gmAsk` cards instead (`waitingCount`)".

#### DC-133 - Nagłówek messenger-app.mjs: GM nie otwiera już kilku okien wątków
- **Gdzie:** `scripts/messenger-app.mjs:6-9, 177-181, 1850-1853` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** 6-9: "A player only ever opens their own; a GM can have several open at once, one per player, each remembering where it was left on screen." 177-181: "Per instance, so a GM with four players open can be reading one person's note and another's chat at the same time." Kod: openMessenger (119) dla GM-a zawsze wraca `openGmMessenger(...)` - jedno okno (DrpgGmMessengerApp.current). 1850-1853: "a window somebody resized should still obey the module's one popup width" - od E129 okno messengera nie trzyma szerokości popupu (170-173: "the messenger no longer keeps in step with it").
- **Jak odtworzyć:** Jako GM wywołaj game.drpg.openMessenger(idA) i openMessenger(idB): powstaje jedno okno GM-a przełączone na widok B.
- **Skutek:** Mylący opis architektury okna dla GM-a.
- **Propozycja:** 6-9: "A player only ever opens their own; a GM's every thread opens in the GM's one window (messenger-gm.mjs, since 1.2.124)." 177-181: "Per instance; on the GM's window per player view (`viewTabs`)." 1850-1853: "... a window somebody resized opens at its kind's size again (MESSENGER_WINDOW_SIZES, E129)."

#### DC-136 - Komentarz w judgeMove twierdzi, że judgeArrival nadal zapisuje przejście Spectatora i liczy go w Eclipse, a od 1.2.119 tak nie jest
- **Gdzie:** `scripts/movement.mjs:3073` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** movement.mjs:3073-3075: "Nor does a Spectator (E92 C3): no fee, no trap told - a ghost. On this browser; on the primary GM `judgeArrival` still records its crossing (`noteCrossing` asks the Monokuma's flag alone) and `eclipseSighting` counts it (the audit's D192, read in the code; nothing is charged for it)." Kod: movement.mjs:1068 `if (!actor || actor.type !== "character" || (judgeReaders ? judgeReaders.flagsHeldNow(actor) : actor).getFlag?.(MODULE_ID, FLAGS.spectator)) now = standingHere(tokenDoc);` - przy ustawionym `now` cały blok `if (!now)` (noteCrossing, eclipseSighting) jest pomijany; komentarz 1061-1067 (1.2.119 line F) mówi wprost: "It stands where it stands ... no rule, no count, no record".
- **Jak odtworzyć:** Przeczytaj movement.mjs:1061-1068 i 1113-1127, potem 3073-3075.
- **Skutek:** Opiekun, który zaufa komentarzowi, uzna, że Refund last crossing i licznik Eclipse obejmują Spectatora, i może np. dopisać obsługę Spectatora w noteCrossing albo szukać nieistniejącego wiersza crossingStore.
- **Propozycja:** Zastąpić zdanie: "On the primary GM `judgeArrival` stands a Spectator where it stands since 1.2.119 line F: no crossing recorded (`noteCrossing`), no Eclipse sighting (`eclipseSighting`), no rule."

#### DC-140 - JSDoc resolveVictimOpening i notatki o D6 mówią, że ofiara nieudanego bezpośredniego otwarcia nic nie wie; od 2.0 T1 dostaje kartę victimAttemptFailed
- **Gdzie:** `scripts/murder-rules.mjs:913` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** murder-rules.mjs:913-916: "A DIRECT murder never gets here. Stage 4 has exactly one roll and a direct murder spends it on the killer, which is also why a failed direct attempt leaves the victim knowing nothing - nobody ever asked them for anything." Kod: murder-rules.mjs:799 `if (!state.selfInflicted) await tellVictimTheAttemptFailed(state);` (743-751: whisperToOwner(victim, DRPG.Murder.victimAttemptFailed)). Podobnie 3926-3928 (tellIncidentClosed: "a direct murder's victim closed at the opening roll, whom nobody had asked anything (D6) ... are told nothing") - ofiara już dostała osobną linię o próbie.
- **Jak odtworzyć:** Przeczytaj murder-rules.mjs:786-805 i 913-916.
- **Skutek:** Opiekun, który czyta regułę D6 z tego miejsca, może usunąć linię D2-08/D2-10 jako 'przeciek' albo nie zauważyć, że ofiara jest powiadamiana.
- **Propozycja:** "... which is also why a failed direct attempt tells the victim only that somebody tried, never who (`tellVictimTheAttemptFailed`, 2.0 line T1 D2-08, D2-10)"; w 3926: "... are told nothing more by this card (a failed direct opening's victim had its own line, `tellVictimTheAttemptFailed`)".

#### DC-141 - Nagłówki murder-rules.mjs i murder-ui.mjs nieaktualne: liczba czytanych nazw, stan pliku, lista importów i zdanie 'eksportuje tylko to, co murder.mjs'
- **Gdzie:** `scripts/murder-ui.mjs:26` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** murder-ui.mjs:23-26: "the window and the tracker call five names of the rules (`openMurder`, `passTurn`, `endMurder`, `rollOpening`, and `openingInvited` ...)" i "It exports nothing that murder.mjs did not."; :10-11 "Its state is those two times"; :21-23 lista importów bez ui-kit.mjs. Kod: murder-ui.mjs:41 importuje 7 nazw reguł (także `askWhileIncident`, `throwForPlayer`); eksportuje 15 nazw (pairOf, reserveLine, trackerWaitLines, expectedParticipants, participantAway, noteParticipantLeft, recentTurnsHtml, incidentButtons, endRecordsDeath, reaskOpening, indirectCostText ...), a events.mjs:26 `import { pairOf, reserveLine } from "./murder-ui.mjs"`; stan ma też `murderFields` (376). murder-rules.mjs:46-48 "murder-ui.mjs, which reads five of its names"; :59 "One name is exported that was not (`openingInvited`)" - plik eksportuje 47 nazw, fasada 33; :39-41 lista stanu bez `openingCardPosting`, `openingKeysInFlight` (4887, 5002); :53-56 lista importów bez rooms.mjs, mask-gm.mjs, ui-kit.mjs, notice-centre.mjs.
- **Jak odtworzyć:** grep -n '^export' scripts/murder-ui.mjs scripts/murder-rules.mjs; sed -n 34,41p scripts/murder-ui.mjs; sed -n 67,97p scripts/murder-rules.mjs
- **Skutek:** Nagłówki są mapą rodziny dla kolejnego etapu; zdanie, że murder-ui nic poza fasadą nie eksportuje, przeczy imporcie z events.mjs i może skłonić do usunięcia 'zbędnych' eksportów.
- **Propozycja:** Przepisać akapity WHERE IT SITS: murder-ui czyta 7 nazw reguł; eksportuje 15 nazw, z czego 3 przez fasadę, a events.mjs importuje `pairOf` i `reserveLine` bezpośrednio; stan: lastReask, lastPass, murderFields; murder-rules: 47 eksportów (33 przez fasadę), stan plus openingCardPosting i openingKeysInFlight, importy uzupełnione o rooms.mjs, mask-gm.mjs, ui-kit.mjs i notice-centre.mjs.

#### DC-143 - Opis 'actionResult' na zamkniętej liście notice-centre nie obejmuje kart incydentu (GM, środek ekranu każdego miejsca, także ofiary) ani wielu innych nadawców
- **Gdzie:** `scripts/notice-centre.mjs:35` (komentarze w kodzie); pewność: medium; wymaga stołu: nie
- **Dowód:** notice-centre.mjs:31-41: "Each poster names itself here and stamps its name"; actionResult: "action-report.mjs `report` ..., `rollCardFlags` ..., `rollResultCard` ..., a Tail ... - written by the acting player's browser, centred on that player's screen - and Tamper's (cleanup.mjs `report`), written by the GM". Kod: murder-rules.mjs:4657, 4661-4662, 4730 `announce(withCentre({ content, whisper: Array.from(recipients) }))` - domyślne "actionResult", pisane przez GM-a do GM-ów i wszystkich miejsc incydentu (ofiara, która nie działała, dostaje kartę ciosu na środku); także observe.mjs:568, 1065, 1206, 1311, 1357 (GM pisze do właściciela), oraz withCentre w analyze.mjs, rest.mjs, stash-reach.mjs, use-items.mjs, passages-gm.mjs, action-listen.mjs - żaden z nich nie jest wymieniony.
- **Jak odtworzyć:** grep -rn 'withCentre(' scripts/*.mjs | grep -v tests
- **Skutek:** Lista ma być jedynym miejscem, które mówi, co trafia na środek; przy przeglądzie 'co może zabrać środek ekranu innemu graczowi' opiekun nie zobaczy kart incydentu wysyłanych ofierze ani kart GM-a z Observe.
- **Propozycja:** Dopisać do opisu actionResult: "and the cards a GM writes for an action scored on the primary (observe.mjs finds and misses, analyze.mjs, rest.mjs, stash-reach.mjs, use-items.mjs, passages-gm.mjs) and the incident's cards to every seat (murder-rules.mjs `announceCrisis`, `announceOpening`)" - albo dać kartom incydentu do ofiary nazwę doneToYou, jeśli tak było zamierzone.

#### DC-144 - Zamknięcie historii powiadomień oznacza jako przeczytane także wpisy czekające za 'Show new notices', choć komentarze COMM-33 mówią, że nie
- **Gdzie:** `scripts/notice-history-app.mjs:319` (komentarze w kodzie); pewność: medium; wymaga stołu: nie
- **Dowód:** notice-history-app.mjs:319-322: "What it listed and nothing more (1.2.122, the audit's COMM-33): every unread entry was marked read, those the filter or the search hid and those waiting behind 'Show new notices' too."; notice-history.mjs:1191-1192: "the entries the history window listed ... - not the ones its filter or search hid, nor the ones waiting behind 'Show new notices'." Kod: `changed()` (app 373-381) woła zawsze `this.redraw()` -> `this.live.refresh()` -> live.mjs `rebuild(true)` -> `build()` = `buildList()`, który ustawia `this.listed = new Set(shown.map(...))` (app 443) z nowymi wpisami; pigułka tylko się pokazuje. `_onClose` woła `markNoticesRead(this.listed)` (322), więc nowe wpisy, do których czytelnik nie przewinął, też stają się 'read'. [Sprawdzone ponownie w kodzie przez audytora głównego, 28.11.2026.]
- **Jak odtworzyć:** Otwórz historię, przewiń listę w dół, wywołaj nowe powiadomienie (pojawia się pigułka), zamknij okno bez przewijania w górę: noticeUnread() spada o nowy wpis.
- **Skutek:** Licznik nieprzeczytanych na kafelku pomija powiadomienia, których gracz nie widział - dokładnie przypadek, który COMM-33 miał wykluczyć; komentarz opisuje zamiar, którego kod (po REFR-01) nie spełnia.
- **Propozycja:** Poprawka kodu zgodna z zamiarem: w `changed()` zapamiętać id nowych wpisów narysowanych nad przewiniętą listą (gdy pigułka się pokazuje) i odjąć je od `this.listed` do czasu, aż czytelnik dojdzie na górę (zdarzenie scroll już chowa pigułkę). Albo, jeśli obecne zachowanie jest akceptowane, usunąć z obu komentarzy zdanie o 'Show new notices'.

#### DC-145 - JSDoc describeFind mówi, że przeładowanie GM-a gubi znalezisko i żaden inny GM nie widzi okna; od 1.2.122 recoverDescribing je kończy, od 2.0 T3 INV-01 okno jest u każdego pełnego GM-a
- **Gdzie:** `scripts/observe.mjs:1322` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** observe.mjs:1322-1325: "Not closed: a reload of this GM while it stands still loses the find (no other GM is shown the window, and nothing asks again); that half is a table's, proposed as a live check." Kod: observe.mjs:912-920 zapisuje `entry.describing` przed oknem, a `recoverDescribing` (1500-1523, rejestrowane w 1850-1851 przy hydracji i 1846-1849 przy wyjściu GM-a) kończy taki wiersz; 1329-1350 (INV-01) zapisuje askId na wierszu i `askDescribeFromRows`/`askDescribeHere` (1585-1638) otwiera to samo okno u innych pełnych GM-ów.
- **Jak odtworzyć:** Przeczytaj observe.mjs:1316-1350 i 1482-1523.
- **Skutek:** Opiekun może dopisać drugi mechanizm odzyskiwania albo zgłosić nieistniejącą lukę jako LIVE; komentarz przeczy dwóm sąsiednim akapitom tego samego pliku.
- **Propozycja:** "A reload of this GM while it stands is finished at the primary's hydration (`recoverDescribing`, line INVEST of 1.2.122) under the prefilled name, and since 2.0 line T3 INV-01 every other full GM is shown the same window from the row (`askDescribeFromRows`); what a real table's reload does between the write and the hydration is the live check."

#### DC-147 - Komentarze o mapie ownership sekretnego projektu opisuja stan sprzed S17-31: 'NONE dla kazdego, kto nie jest widzem' i 'reseal tylko odbiera dostep'
- **Gdzie:** `scripts/projects-secrecy.mjs:371` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** JSDoc ownershipMap (projects-secrecy.mjs:379-381): "Secrecy has to be spelled out per user: an explicit NONE for every player who is not a viewer." - kod tuz pod nim (389-393) daje kazdemu graczowi OBSERVER: `map[user.id] = OBSERVER;`. JSDoc resealSecretProjects (projects.mjs:2902-2905): "Projects created before the ownership bug ... carry a `default: 0` ... this rewrites them properly. It only ever removes access, so running it repeatedly is harmless." - reseal pisze `ownershipMap()` (projects-secrecy.mjs:519-528 `wanted = ownershipMap()`), czyli starej pieczeci z NONE dla nie-widzow PODNOSI wpisy do OBSERVER; tajnosc trzyma teraz tacka (projects-tray.mjs hideUndiscovered) i GM store (viewers). seeAsSpectators (projects.mjs:2944-2945): "every secret project is resealed, which puts the Spectators in (`ownershipMap`)" - mapa wpuszcza wszystkich graczy, nie Spectatorow w szczegolnosci; Spectatora wpuszcza canSee/sightFor.
- **Jak odtworzyć:** Przeczytac projects-secrecy.mjs:371-395 i projects.mjs:2899-2931 obok sightChange({ reseal: true }) w projects-secrecy.mjs:516-529.
- **Skutek:** Opiekun, ktory zaufa JSDoc, uzna mape ownership Daggerhearta za brame tajnosci i np. bedzie 'naprawial' ja recznie albo uzna reseal za bezpieczny filtr; w rzeczywistosci mapa po S17-31 jest celowo jednakowa dla wszystkich, a jedyna brama widocznosci w tacce i na tokenach jest kod modulu (hideUndiscovered/knowsProject/asSeen).
- **Propozycja:** ownershipMap: 'Every player at OBSERVER (S17-31): who is in on a secret project is the GMs' store's (`viewers`), never this map, which every browser holds; the tray takes a row out for whoever is not in on it (projects-tray.mjs `hideUndiscovered`).' resealSecretProjects: 'Rewrites a secret project's countdown to the S17-31 shape - the hidden name and one level for every player - and lifts an older seal's per-player map into the GMs' `viewers`; the map may give MORE access than before, the tray and the stores hold the secrecy.' seeAsSpectators: usunac '(`ownershipMap`)' albo napisac, ze Spectatora wpuszcza canSee i sightFor.

#### DC-148 - Opisy widocznosci projektu w tacce i na mapie mowia o 'jednym predykacie knowsProject' i o 'tylko publicznych wierszach', choc od S17-31 i PV usuwane sa tez wiersze sekretne i decyduje asSeen
- **Gdzie:** `scripts/projects-tray.mjs:161` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** JSDoc hideUndiscovered (projects-tray.mjs:164-166, 171-172, 180-183): "the system decides what reaches it from the countdown's own ownership - which is the secrecy gate and nothing else" ... "one rule, `knowsProject`, asked per client" ... "The only row this can ever take out is a public, room-bound project on a player's client". Kod (194-217) pyta `asSeen` (PV) i - skoro mapa daje kazdemu OBSERVER (projects-secrecy.mjs:389-393) - usuwa takze wiersz sekretnego projektu u gracza, ktory nie jest w nim (knowsProject -> canSee false), oraz wiersz naprawy niewidzianej przy wizycie (projects-seen.mjs:172-173). Podobnie knowsProject (projects.mjs:254-258, 264): "`canSee` is the ownership gate ... Countdowns, with the name, the progress and the ownership map" i "a token on the map answers to this and nothing else, and so does the row in the Projects tray" - token pyta tez `tokenShownAsSeen` (visibility.mjs:703), tacka `asSeen`, a nazwa sekretnego projektu nie jest juz w Countdowns (HIDDEN_NAME). Naglowek projects-map.mjs:33-34: "WHO SEES IT is `knowsProject` ... one predicate, no state of its own" - PV dodal stan (`seenProjects`).
- **Jak odtworzyć:** Porownac projects-tray.mjs:161-218 z projects-seen.mjs asSeen (159-181) i z ownershipMap; visibility.mjs:703.
- **Skutek:** Opiekun moze uznac hideUndiscovered za kosmetyke dotyczaca tylko publicznych projektow, a to obecnie jedyna rzecz, ktora chowa w tacce istnienie i pasek sekretnych projektow przed graczami spoza nich; zmiana 'failing open' lub usuniecie funkcji ujawniloby liczbe i postep sekretnych planow.
- **Propozycja:** hideUndiscovered: 'Since S17-31 every player is at OBSERVER on every countdown, so Daggerheart draws every row for everyone, the secret ones as "???"; this pass is the tray's secrecy gate: a row goes unless projects-seen.mjs `asSeen` keeps it (knowsProject, then what this reader last saw - PV). It takes out a secret project the reader is not in on, a public room-bound one not found or not seen, and a repair no visit listed.' knowsProject: zastapic 'ownership gate' przez 'the GMs' list (`viewers`) or this player's sight copy' i dopisac, ze token i tacka pytaja potem asSeen/tokenShownAsSeen. projects-map.mjs: '`knowsProject` and, since PV, projects-seen.mjs `tokenShownAsSeen` (a client setting of what this player last saw)'.

#### DC-149 - WHY_CODES nie jest 'zamknieta lista kodow, ktore whyText moze powiedziec': brakuje lockWhole, lockTaken, lockFar
- **Gdzie:** `scripts/passages-gm.mjs:1310` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** "/** The closed list of the codes `whyText` can say, each `DRPG.Passage.why.<code>` in both language files (R983). */" - whyTable (passages-gm.mjs:1294-1297) mapuje trzy powody Repair the Lock na "lockWhole", "lockTaken", "lockFar", a WHY_CODES (1311) ich nie zawiera. Komentarz 1255-1259 wymienia sedziow czytanych przez R983 i nie ma tam doors-gm.mjs `repairLockRefusal`; R983 (tests-tier0.mjs:15938-15941) czyta tylko passages-gm.mjs i inventory.mjs, wiec ani literaly repairLockRefusal, ani klucze DRPG.Passage.why.lock* nie sa trzymane przez test.
- **Jak odtworzyć:** grep -n 'lockWhole' scripts/passages-gm.mjs; porownac z tablica WHY_CODES w tej samej linii 1311.
- **Skutek:** Test, ktory ma pilnowac, ze kazda odmowa ma slowa w obu jezykach, nie obejmuje Repair the Lock: zmiana tekstu odmowy w doors-gm.mjs albo usuniecie klucza w pl.json da przy stole 'unknown' lub surowy klucz bez czerwonego testu. Dzis klucze istnieja (lang/en.json:789-791, lang/pl.json:803-805).
- **Propozycja:** Dodac "lockWhole", "lockTaken", "lockFar" do WHY_CODES i `repairLockRefusal`, `repairLockDone` z doors-gm.mjs do listy sedziow R983; albo poprawic komentarz: 'the codes of the projects' passages and repairs; Repair the Lock's three are said through `whyText` but held by no test'.

#### DC-151 - ringPassNow opisany jako eksportowany dla testów, a nie jest eksportowany
- **Gdzie:** `scripts/remnant-ring.mjs:607` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz: 'Exported for the suite (E90-T3), which runs it on the canvas on screen. Answers how many tokens it painted.' Kod: remnant-ring.mjs:610 'function ringPassNow({ ledger = false, placeables = ... } = {})' bez 'export'. grep po scripts/ i audit/harness: żadnego odwołania do ringPassNow poza tym plikiem. Test E90-T3 (tests-tier2.mjs:96235) wywołuje Hooks.callAll('refreshToken'...) i Hooks.callAll('sightRefresh'), nie tę funkcję.
- **Jak odtworzyć:** grep -rn ringPassNow scripts audit/harness - jedyne trafienia w remnant-ring.mjs.
- **Skutek:** Opiekun szukający punktu wejścia testu do przebiegu pierścieni nie znajdzie go; parametr `placeables` wygląda na furtkę dla testu, z której nikt nie korzysta.
- **Propozycja:** Zamienić zdanie na: 'Not exported: tier 2 E90-T3 drives it through the `sightRefresh` and `clientSettingChanged` hooks (`ringPassNextFrame`).' albo dodać `export`, jeśli test miał go wołać.

#### DC-152 - resources.mjs twierdzi, że stara pisownia '-=' nic nie usuwa w v14 - sprzeczne z LIVE-E30-01 i z tytułem R152
- **Gdzie:** `scripts/resources.mjs:75` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz: 'the system's `_del`; the old dash spelling deletes nothing in v14, R152'. CLAUDE.md (LIVE-E30-01): 'On Foundry 14.370 a `-=key` in an update does delete'. tests-tier0.mjs:6007 tytuł R152: '(on 14.370 it still deletes, with a deprecation warning: LIVE-E30-01)'. Hak keepActionsResource (resources.mjs:101-111) rozpoznaje tylko obiekt operatora (isDeletion), więc klucz 'system.resources.-=actions' przeszedłby niezatrzymany. [Sprawdzone ponownie w kodzie przez audytora głównego, 28.11.2026.]
- **Jak odtworzyć:** Przeczytać resources.mjs:67-78 i tytuł R152 w tests-tier0.mjs:6007.
- **Skutek:** Komentarz uzasadnia, dlaczego hak może pominąć pisownię '-=' - a ona na 14.370 kasuje zasób Akcji. Ktoś dopisujący usunięcie w starej pisowni (albo inny moduł) usunie zasób bez reakcji haka.
- **Propozycja:** Poprawić na: 'the old dash spelling, which 14.370 still honours with a deprecation warning (LIVE-E30-01) and R152 forbids in this module, is not caught here'. Jeśli intencją jest pełna ochrona, dodać w keepActionsResource obsługę klucza `-=actions` w changes.system.resources.

#### DC-153 - retuneRemnant i settleRemnant opisują drogę gracza przez most, którą most zawsze odrzuca
- **Gdzie:** `scripts/remnants.mjs:2658` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** remnants.mjs:2658-2661: 'Creating and deleting tokens is GM-only, so a player's reroll routes through the bridge exactly as placing one does.' oraz reroll.mjs:2048-2049 (settleRemnant): 'Editing or creating a token is GM-only, so a player's request goes over the bridge exactly as placing one does.' Kod: bridge-table.mjs:832-838 ACTION_REMNANT_EDIT ma guard 'gmOnly("an undo is the GM's own Reroll's")' z komentarzem 'a player's is refused, and told why' (E08+E28 C8); bridge-runs-records.mjs:345-346 'since E08+E28 C8 no player edits a trace at all'. Reroll jest robiony na GM (reroll.mjs `rerollOnGm`).
- **Jak odtworzyć:** Przeczytać remnants.mjs:2675-2683 i bridge-table.mjs:832-847.
- **Skutek:** Gałąź `if (!game.user.isGM)` w retuneRemnant wygląda na żywą drogę gracza; w rzeczywistości zawsze kończy się odmową i null. Opiekun może na niej oprzeć nową funkcję gracza.
- **Propozycja:** remnants.mjs: 'Creating and deleting tokens is GM-only. Since E08+E28 C8 a Reroll is the GM's own (reroll.mjs `rerollOnGm`) and a player's `remnant.edit` is refused (`gmOnly`); the non-GM branch below only asks and is refused.' reroll.mjs:2048: usunąć zdanie o moście - settleRemnant działa wyłącznie na GM.

#### DC-154 - roll-draw.mjs wymienia otwarcie morderstwa wśród rzutów, które nie zużywają Calli, choć E112 to zmienił
- **Gdzie:** `scripts/roll-draw.mjs:1873` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz w bloku 'WHAT THE GM EXPECTS': 'A roll that spends no Call - a supporting roll (action-pipeline.mjs `rollTrait`'s `remember: false`: a Palm's unseen roll, an opening, a concealment, which names no action) - is given none.' Kod tego samego pliku: roll-draw.mjs:1919-1922 'The murder's opening was one until E112 (call-effects.mjs `TAKES_CALLS`): it takes the killer's Calls as an action roll does.' i 'const SPENDS_NO_CALL = new Set(["palm", "pickCover", "tailUnseen", "lootCover"])' - bez murderOpening; hostileCalls (1930-1935) daje otwarciu wrogie Calle.
- **Jak odtworzyć:** Porównać roll-draw.mjs:1873-1875 z 1913-1922.
- **Skutek:** Czytelnik bloku uzna, że otwarcie nie dostaje Calli (ani wrogich), a GM je nakłada i zużywa - błędne wnioski przy analizie flag rzutu otwarcia.
- **Propozycja:** Zastąpić listę: '... (`SPENDS_NO_CALL`: a Palm's unseen roll, Pick the Lock's cover, Tail's unseen roll, a Take's cover; and a roll naming no action, a concealment) - is given none. The murder's opening takes Calls since E112.'

#### DC-158 - JSDoc przycisku Wyrzuc mowi "tylko na zepsutym przedmiocie", a kod daje go kazdemu przedmiotowi
- **Gdzie:** `scripts/sheet-inventory.mjs:577` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz: "Throw the ruined thing away ... Only ever on a broken item, because it is not a general \"delete from inventory\" - the guide has no such move, and one would let a killer make the murder weapon cease to exist for free." Kod tej samej funkcji, sheet-inventory.mjs:594-596: "// Any item, broken or not (1.2.119; the owner, 20.11.2026) ... if (onlyCopied(item)) return;" - brak jakiegokolwiek testu isBroken; sheet-audit.mjs:2184-2186 tez przyjmuje discard "any item since 1.2.119".
- **Jak odtworzyć:** Przeczytaj addDiscardButton (sheet-inventory.mjs:590-623): jedyne warunki to rowGate, onlyCopied i isStashed.
- **Skutek:** Opiekun czytajacy naglowek uzna, ze wyrzucenie dziala tylko dla zepsutych rzeczy i ze to zabezpieczenie przed pozbyciem sie narzedzia zbrodni; w rzeczywistosci od 1.2.119 kazdy przedmiot (poza kopiowanymi) mozna wyrzucic za cene rzutu i sladu.
- **Propozycja:** "Throw a carried thing away, and leave the trace of having done it. Any item but what the module only copies (a Truth Bullet, a bedroom key; inventory.mjs `onlyCopied`), broken or not since 1.2.119 (the owner, 20.11.2026): not a free delete - a Shadow roll decides how obvious the trace is, and the trace stays on the map. See `discardBroken` in use-items.mjs."

#### DC-159 - Komentarz o paskach kosztu na kaflach akcji: czerwony vs szary, sprzeczny sam ze soba i nieaktualny od E107
- **Gdzie:** `scripts/sheet-actions.mjs:1413` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz: "Four tiles read \"1 action\" and carry a grey stripe; five read \"1 action\" and carry a red one. ... The difference is real - the grey ones hand the turn to the GM" (czerwone kontra szare odwrotnie niz callButton :685-687 "Red already means one thing ... hands the turn to a GM"), oraz :1342-1346 "Three kinds ... one hands the turn to the GM" jako osobny pasek. Arkusz stylow: styles/danganronpa.css:10604-10609 "Handed to the GM: the action's grey since E107 ... It costs an action, so it takes the action's stripe" - pasek "gm" ma ten sam kolor co "action"; GM-a odroznia tylko czip `drpg-action-gm` (sheet-actions.mjs:1426-1428).
- **Jak odtworzyć:** Porownaj sheet-actions.mjs:1340-1417 z danganronpa.css:10593-10615 (data-drpg-cost-kind="action" i "gm" oba var(--drpg-dim)).
- **Skutek:** Kto zmienia paski lub czip, dostaje dwie sprzeczne wersje (czerwony = GM, szary = GM) i obie nieprawdziwe; latwo przywrocic rozroznienie kolorem, ktore wlasciciel swiadomie zniosl.
- **Propozycja:** "The stripe says what pays: free, an action, a Sanity step. A tile a GM rules on costs an action and takes the action's stripe since E107 (the owner, 13.11.2026: \"maja byc zwykle i miec tylko znacznik czerwony gm\"); what says the GM resolves it is the chip under the cost (`drpg-action-gm`), below."

#### DC-160 - Dwa komentarze nadal umieszczaja przelacznik "Vary the sounds" w oknie ustawien gry, a od E101 jest w oknie Dzwiek
- **Gdzie:** `scripts/settings.mjs:2146` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** settings.mjs:2146-2147: "it is a row of the game's settings, the GM panel's tab (settings-window.mjs GAME_SECTIONS)"; sfx.mjs:576-577: "Vary the sounds is a row of the game's settings now, the GM panel's tab (settings-window.mjs GAME_SECTIONS, audio), the one place it is set". Kod: settings-window.mjs:105 sekcja audio = ["voiceEnabled", "voiceTile", "trialVoicesFree"] (bez sfxVary), :126 `SOUND_WINDOW_SETTINGS = ["musicEnabled", "sfxVary"]` z komentarzem "drawn in the Sound window instead (E101 item 7)"; sound-panel.mjs:228 `soundSettingSwitch`.
- **Jak odtworzyć:** grep -n sfxVary scripts/settings-window.mjs scripts/sound-panel.mjs
- **Skutek:** Opiekun szukajacy przelacznika w GAME_SECTIONS go nie znajdzie; komentarz w sfx.mjs mowi "the one place it is set", a to inne miejsce.
- **Propozycja:** settings.mjs: "Its name and hint are the switch's words (E49 A1d): since E101 item 7 it is drawn in the Sound window beside the Effects tab's legend (settings-window.mjs `SOUND_WINDOW_SETTINGS`, sound-panel.mjs `soundSettingSwitch`)." sfx.mjs: "... Vary the sounds is the Sound window's switch since E101 (settings-window.mjs `SOUND_WINDOW_SETTINGS`), the one place it is set."

#### DC-161 - Naglowek arkusza mowi, ze milczenie Monocuba to flaga na aktorze, a od E72 to wiersz magazynu GM-ow
- **Gdzie:** `scripts/sheet-header.mjs:608` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** sheet-header.mjs:608: "silenced (cub)    a flag on the actor, for the rest of the chapter" oraz :440-441: "and a Monocub silenced for the chapter is a flag on the actor". Kod: monocub.mjs:621-624 `isCrimeSilenced` czyta `cubRowOf(actor)?.witness` (magazyn GM-ow `cubStore` / kopia wlasciciela); settings.mjs:105-110: "Until E72 the witness's mark was the actor flag `silencedChapter`, which every browser holds ... world-secrets.mjs holds the flag empty".
- **Jak odtworzyć:** Przeczytaj standingEffects (sheet-header.mjs:613-632) i isCrimeSilenced (monocub.mjs:621).
- **Skutek:** Mylace tam, gdzie chodzi o prywatnosc: przeniesienie znaku swiadka z flagi do magazynu GM-ow bylo poprawka wycieku; komentarz zacheca do czytania/pisania flagi, ktora jest trzymana pusta.
- **Propozycja:** "silenced (cub)    the GMs' Monocub record (gm-stores.mjs `cubStore`, the owner's copy on a player's browser; monocub.mjs `isCrimeSilenced`), for the rest of the chapter - the actor flag `silencedChapter` until E72"; analogicznie w :440-441.

#### DC-162 - Sekcja otwartych skrytek odsyla do "galezi skrytki" w Search, ktorej nie ma od 1.2.112
- **Gdzie:** `scripts/sheet-inventory.mjs:328` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz buildOpenStashSection: "A concealed stash does not show up here at all: finding one of those is what the Search action's own stash branch is for." Kod: action-search.mjs:16-17 "7 since 1.2.112, when the stash's step and its lines went with the Search's reach into a stash"; config.mjs:1731 Analyze: "...or try Find Stash or Find Passage" (action-analyze.mjs `locateStash`).
- **Jak odtworzyć:** grep -n stash scripts/action-search.mjs; grep -n locateStash scripts/action-analyze.mjs
- **Skutek:** Opiekun szuka w Search kodu, ktory odnajduje ukryte skrytki, i go nie znajduje; regula wlasciciela z 13.11.2026 (skrytke znajduje Find Stash) jest pominieta.
- **Propozycja:** "A concealed stash does not show up here at all: finding one of those is Analyze's Find Stash (action-analyze.mjs `locateStash`; the Search reaches into no stash since 1.2.112)."

#### DC-166 - Komentarz H81-03 twierdzi, ze ruch tokena nigdy nie przerysowuje listy Known passages, a od 1.2.122 watch pokoju to robi
- **Gdzie:** `scripts/sheet-sidebar.mjs:668` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz: 'A disabled button says the truth only while the row is drawn again as the token moves, and nothing draws it then: of sheet.mjs's hooks (`registerSheetTweaks`) none draws the list on a token's move - the list is drawn on the sheet's own render and on `drpgPassagesChanged`'. Kod: scripts/sheet.mjs:172-174 'Hooks.on("updateToken", (doc, changes) => { if (["x", "y", "elevation", "hidden", "actorId"].some(k => k in (changes ?? {}))) roomChanged(); })' -> scripts/sheet-inventory.mjs:1127-1130 redrawRoomSheets renderuje kazdy otwarty arkusz, ktorego roomSignature (pokoj postaci) sie zmienil, a render uruchamia injectKnownPassages (sheet.mjs:229).
- **Jak odtworzyć:** Otworz arkusz ucznia znajacego przejscie, przeciagnij jego token do innego pokoju: arkusz sie przerysowuje (sheet-inventory.mjs redrawRoomSheets), a z nim lista Known passages i znacznik 'the way is shut'.
- **Skutek:** Opiekun czyta, ze lista i stan 'shut' po ruchu tokena sa zawsze nieaktualne, co juz nie jest prawda przy zmianie pokoju; uzasadnienie przycisku 'Go through' zostaje, ale jest podane z nieprawdziwa przeslanka.
- **Propozycja:** Poprawic na: 'nothing draws it while the token moves inside one room: since 1.2.122 the room watch (sheet.mjs `registerSheetTweaks`, sheet-inventory.mjs `redrawRoomSheets`) renders the sheet when the character's room changes, which draws the list again, but a step onto a tunnel's end in the same room changes no room signature'.

#### DC-167 - Komentarze okna Item tables mowia, ze Create table jest na obu kartach edycji i czyta pole z otwartej karty; od E101 jest tylko na Room pools
- **Gdzie:** `scripts/tables-editor.mjs:1621` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Komentarz 1621-1623: 'Both editing tabs carry `newPool` because both have that field. Which pane the name is read from is decided on the way out, by the tab that is open - see the button's callback.' oraz 1589-1592: 'Each pane has its own field, and the one with something in it is the one that was meant ... The family travels with the name because it decides what the name is allowed to be.' Kod: tables-editor.mjs:1635-1636 'editTiers: ["install"], editRooms: ["newPool"]', poolPaneHtml:847 pole tylko gdy !tiers, readNewPoolName:882-883 zawsze '[name="newPool:rooms"]' i 'family: "rooms"'.
- **Jak odtworzyć:** Otworz Item tables jako GM: na karcie Tier pools w stopce nie ma Create table ani pola nowej puli; readNewPoolName czyta zawsze pole Room pools.
- **Skutek:** Opiekun moze dodac logike wyboru karty albo pole puli na karcie Tier pools, ktore E101 swiadomie usunal.
- **Propozycja:** Zastapic oba komentarze: 'Since E101 only the Room pools tab carries `newPool` and its field (`poolPaneHtml`); the Tier pools tab offers Install. readNewPoolName reads that one field and the family is always rooms.'

#### DC-168 - Naglowek tables-editor.mjs wciaz przypisuje temu plikowi addResult/editResult/dropResult/placeResultDialog i 19 importow z tables-pools
- **Gdzie:** `scripts/tables-editor.mjs:7` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** Naglowek 6-10: 'its rows, a result added, edited, dropped or placed (`tableRowHtml`, `addResult`, `editResult`, `dropResult`, `placeResultDialog`)' oraz 22-23: 'it reads nineteen names of tables-pools.mjs'. Kod: te cztery funkcje sa w scripts/tables-entries.mjs:24,63,117,157 i sa importowane (tables-editor.mjs:40); import z tables-pools.mjs (35-39) wymienia 20 nazw (classifyTableName ... roomTableSuffix).
- **Jak odtworzyć:** grep -n 'export async function addResult' scripts/*.mjs; policz nazwy w imporcie tables-editor.mjs:35-39.
- **Skutek:** Ktos szukajacy kodu dodawania wpisu otworzy zly plik; liczba importow jest nieaktualna.
- **Propozycja:** '... its rows (`tableRowHtml`); an entry added, edited, dropped or placed is tables-entries.mjs's since 1.2.122 (`addResult`, `editResult`, `dropResult`, `placeResultDialog`, imported) ... Of the family it reads twenty names of tables-pools.mjs and the five of tables-entries.mjs.'

#### DC-172 - Komentarze opisują minutę Objection, a Objection trwa 30 s od 1.2.128
- **Gdzie:** `scripts/trial-floor.mjs:26` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** trial-floor.mjs:26 "objection   the objector alone, for one minute"; :1054 "somebody has ONE minute alone"; :1139 "the objector takes the floor for one minute"; :1190-1191 "Somebody has ONE minute alone"; :1284 "the objector's minute starts now"; trial.mjs:1078 "starts the minute", :1201 "the minute starts here". Kod: config.mjs:4533 `objectionSeconds: 30` (komentarz obok: "Thirty seconds since 1.2.128 (E129 S0-OBJ) ... a minute until then"), a floor-machine liczy tryb z TRIAL.objectionSeconds.
- **Jak odtworzyć:** grep -n "minute" scripts/trial-floor.mjs scripts/trial.mjs; porównać z scripts/config.mjs:4533.
- **Skutek:** Opiekun czytający nagłówek trybów (MODE_RULES, openObjection, fillObjectionInStep) dostaje złą długość okna Objection; przy pracy nad zegarem, +30 s czy refundem łatwo przyjąć 60 s jako założenie.
- **Propozycja:** Zamienić "one minute"/"the minute" na "its `TRIAL.objectionSeconds` (30 s since 1.2.128; a minute until then)" w trial-floor.mjs:26, 1054, 1139, 1190, 1284 i trial.mjs:1078, 1201.

#### DC-173 - traitFor: komentarz mówi, że otwarcie przekazuje seam i uzbrojone Resolve nie daje wyboru, a od E112 daje
- **Gdzie:** `scripts/trait-ruling.mjs:196` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** trait-ruling.mjs:196-200 "One caller outside the suite hands one in: the opening (murder-rules.mjs `rollOpening`), whose roll is a supporting one that every Call is shielded from, so an armed Resolve buys no picker there and the GM picks." Kod: murder-rules.mjs:4959 `ruled = await traitFor(actor, spec, proposing)` (openingTraitFor, nie rollOpening; `proposing` to tylko { proposed, note } z openingProposalFor:4974-4978, bez `resolveArmed`), więc trait-ruling.mjs:206-207 `if (armed(actor)) return { trait: listed[0], byGm: false }` działa; murder-rules.mjs:5104-5105 "A Resolve armed on the roller buys its picker (E112)... const byGm = !resolveArmed(actor)".
- **Jak odtworzyć:** Przeczytać trait-ruling.mjs:196-207, potem murder-rules.mjs:4948-4962 i 5099-5105.
- **Skutek:** Opis kontraktu `seams` wprowadza w błąd: ktoś "naprawiający" otwarcie według komentarza (dodając resolveArmed: () => false) cofnąłby decyzję E112; też nazwa funkcji (`rollOpening`) już nie wskazuje wywołującego.
- **Propozycja:** "`seams` is the suite's (R212) ... Outside the suite callers hand only the proposal (`proposed`, `note`, `onPass`); the opening (murder-rules.mjs `openingTraitFor`) included: since E112 an armed Resolve buys the roller the picker there too (`throwOpeningRoll`)."

#### DC-174 - tests-windows.mjs: SCALE_MIN opisany jako dół zakresu suwaka 0.8-1.4, a suwak schodzi do 0.25
- **Gdzie:** `scripts/tests-windows.mjs:279` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** tests-windows.mjs:279-280 "The smallest the slider takes the Legacy scale to (settings.mjs `sliderScale`, the uiScale range 0.8-1.4). */ export const SCALE_MIN = 0.8;" Kod: settings.mjs:4686 `export const UI_SCALE = Object.freeze({ min: 0.25, max: 1.4, step: 0.05, readable: 0.8 })`, settings.mjs:1991 `range: { min: UI_SCALE.min, ... }`, clampSlider trzyma 0.25. Komentarz przy UI_SCALE: "0.25 to 1.4 by 0.05; until then 0.8 to 1.4".
- **Jak odtworzyć:** Porównać tests-windows.mjs:279-280 z settings.mjs:4680-4692.
- **Skutek:** R6754 liczy dolny rozmiar fontu przy 0.8; komentarz twierdzi, że to minimum suwaka, więc czytelnik uzna regułę 11 px za gwarantowaną dla każdej skali, a poniżej 0.8 podłoga skaluje się w dół z założenia (floorScaleOf).
- **Propozycja:** "The scale the 11 px floor is held at: settings.mjs `UI_SCALE.readable` (0.8). The slider goes down to `UI_SCALE.min` (0.25 since 14.11.2026), and under 0.8 the floor follows it down by design (`floorScaleOf`), so R6754 reads the sheets at 0.8."

#### DC-175 - timed-effects.mjs: nagłówek wskazuje `effectLines` i `paintStateBadges` jako czytników, a arkusz czyta `effectBadges` w sheet-header.mjs; `registerTimedEffects` opisane jako 'At ready', rejestrowane przy init
- **Gdzie:** `scripts/timed-effects.mjs:27` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** timed-effects.mjs:27-28 "The sheet's line reads it (`effectLines`, sheet.mjs `paintStateBadges`)". Kod: `effectLines` nie ma wywołań w scripts/ poza testami (grep); `paintStateBadges` jest w sheet-sidebar.mjs:192 i rysuje tylko STATES (stany), nie efekty czasowe; arkusz czyta timed-effects przez sheet-header.mjs:20 `import { effectBadges as timedBadges }` (pendingStack). Do tego :427 "/** At ready: the copy's listener on every client..." przy registerTimedEffects, podczas gdy module.mjs:307 wywołuje ją w Hooks.once("init") (171-386), co sam kod przyznaje w :437 "this registers at `init` (module.mjs)".
- **Jak odtworzyć:** grep -rn "effectLines\|paintStateBadges\|effectBadges" scripts/*.mjs; sed -n 300,310p scripts/module.mjs.
- **Skutek:** Kto szuka, gdzie arkusz pokazuje efekty czasowe, trafia do złej funkcji i pliku; `effectLines` wygląda na używany, a jest martwy.
- **Propozycja:** "The sheet's badges read it (`effectBadges`, sheet-header.mjs `pendingStack`); `effectLines` has no caller in scripts/ (kept for the suite)." oraz przy registerTimedEffects: "At init (module.mjs): the copy's listener on every client, an owner's first ask at `ready`, and the primary's clock listeners."

#### DC-176 - tests.mjs: nagłówek mówi o dziewięciu plikach pakietu i że plik tieru importuje z pakietu tylko kit; plików jest 13, a tiery importują więcej
- **Gdzie:** `scripts/tests.mjs:38` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** tests.mjs:38 "SEVEN FILES (E30, audit S17-02), NINE SINCE E65." oraz :51-52 "A tier file imports no suite file but the kit, which writes nothing to the world". Kod: ls scripts/tests*.mjs daje 13 plików (doszły tests-css, tests-glyphs, tests-tips, tests-windows); tests-tier0.mjs:12 i tests-tier1.mjs:13 `import { atReadableFloor } from "./tests-css.mjs"`, tier0/1 importują dynamicznie tests-glyphs.mjs, tests-flows.mjs, tests-tips.mjs; tests-tier2.mjs:22 `import { GRID } from "./tests-grid.mjs"` i :118759 `import("./tests.mjs")`.
- **Jak odtworzyć:** ls scripts/tests*.mjs; grep -an "import.*tests-" scripts/tests-tier*.mjs.
- **Skutek:** Mapa plików pakietu w nagłówku runnera jest nieaktualna; reguła 'tylko kit' jest podana jako niezmiennik, a nim nie jest, więc ktoś może polegać na niej przy rozcinaniu plików.
- **Propozycja:** "THIRTEEN FILES (seven at E30, nine at E65; tests-css, tests-glyphs, tests-tips and tests-windows since). ... A tier file imports the kit and the pure readers (tests-css.mjs, tests-glyphs.mjs, tests-flows.mjs, tests-tips.mjs, tier 2 tests-grid.mjs), none of which writes to the world; the fixtures that write, snapshot() and restore(), are in tests-tier2.mjs."

#### DC-180 - Karta do glosowania obiecuje, ze glosu nie mozna zmienic, a komentarz opisuje nieistniejaca blokade w ballotRefusal
- **Gdzie:** `scripts/vote.mjs:846` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** vote.mjs:846-847: "A vote once cast cannot be changed - `ballotRefusal` refuses a second as cast already - and the ballot says so under its lines (`DRPG.Vote.ballotFinal`)"; lang/en.json ballotFinal: "Once you cast your vote, you cannot change it.". Kod: vote.mjs:221-229 `ballotRefusal` sprawdza runde, uczestnika, duplikaty, liczbe nazwisk i liste kandydatow - nie sprawdza, czy glos juz oddano; vote.mjs:186 "One ballot per voter: a second, before the close, replaces the first" i :197 `ballotStore.patch(sender.id, ...)` nadpisuje wiersz. [Sprawdzone ponownie w kodzie przez audytora głównego, 28.11.2026.]
- **Jak odtworzyć:** Przeczytac vote.mjs:221-229 i :186-199; z konsoli gracza wywolac requestBallotCast(runda, [inne_id]) po oddaniu glosu - primary GM przyjmie i zastapi glos.
- **Skutek:** Komentarz i tekst na karcie podaja regule, ktorej primary GM nie egzekwuje: uczciwy interfejs nie da drugiej karty, ale konsola gracza moze zmienic glos przed zamknieciem. Opiekun ufajacy komentarzowi uzna ten przypadek za zamkniety.
- **Propozycja:** Albo dodac do ballotRefusal odmowe, gdy roundBallots(progress) ma juz wiersz nadawcy z INNYM wyborem (ten sam wybor zostawic jako idempotentny resend mostu), albo poprawic komentarz: "A vote once cast is not offered again (sendAgain, ballotFor skip it); the primary replaces a second ballot of the same round (recordBallot) - the ballot's line is the table's rule, not a guard".

#### DC-181 - Komentarze o glosie zmarlego opisuja zachowanie sprzed MURDER-03: ofiara rzekomo mowi w pokoju zbrodni do pierwszego wyzwalacza A9
- **Gdzie:** `scripts/voice.mjs:969` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** voice.mjs:969-971 (placeVoices): "keeps the voice of the room they lie in until the first of A9's triggers (`deathVoiceGone`): until then they play the scene out with the killer"; :1272-1273 (deathVoiceGone): "`null` while it cannot be told, else `true` from the first of A9's triggers, else `false`"; :1309-1314 (voiceRowFor): "Until A9's trigger the victim's row wins"; :1412 (micHold): "Until A9's first trigger a dead student talks in the room they died in"; :978-983 i :823-824 opisuja druga przepustke swiadka i `waits`. Kod: :1292-1302 deathVoiceGone zwraca null albo true, nigdy false ("Now its voice goes where Silence now sent it, at once"); :1117 `if (!row.fallen || row.gone !== false ...) continue;` - przepustka swiadka nigdy nie dziala, wiec `waits` jest zawsze puste.
- **Jak odtworzyć:** Przeczytac voice.mjs:1292-1302 i porownac z :969-983, :1272-1286, :1309-1314, :1412.
- **Skutek:** Opiekun czytajacy placeVoices, voiceRowFor, answerWhoAmI i micHold uzna, ze ofiara slyszy zabojce do znalezienia ciala, i bedzie utrzymywal martwy kod swiadka jako zywy; ryzyko blednej poprawki przy zmianach glosu.
- **Propozycja:** Przepisac te akapity na stan od MURDER-03: "A dead student's voice leaves the room at once (deathVoiceGone answers true, or null while the cast is unknown on this browser); the witness pass and `waits` stand for a `gone` false that no road writes today" - albo usunac martwa przepustke swiadka.

#### DC-182 - Naglowek kafla glosu wylicza trzy przyciski wysylajace i twierdzi, ze lista nie wysyla nic poza blokada GM-a; dochodza Stop listening, Unhide i Reveal GM-a na liscie
- **Gdzie:** `scripts/voice-tile.mjs:95` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** voice-tile.mjs:95-102: "The list sends no socket and no packet and writes no world setting and no document but the GM's block (`toggleBlock`) ... Three buttons later stages put on the tile do send or write" (Reveal yourself, Spectator switch, OBJECTION!); :1199-1200 "the tile holds three buttons at most". Kod: :1247-1273 paintStopListening -> :1407-1412 requestEavesdropStop (zadanie mostu); :1327-1353 paintUnhide -> hide.mjs requestUnhide (requestMaskReveal); :1366-1401 paintHidden na LISCIE z przyciskiem Reveal -> hide.mjs:327-334 gmUnhide (endHide na primary albo requestMaskReveal).
- **Jak odtworzyć:** Przeczytac voice-tile.mjs:1237-1412 i hide.mjs:197-202, 327-334.
- **Skutek:** Naglowek jest zestawieniem tego, co kafel i lista wysylaja lub zapisuja (granica zaufania); po dodaniu S0-HIDE i E69 C6 jest niepelny, a zdanie o liscie jest falszywe.
- **Propozycja:** Dopisac: "... and two more since E69 C6 and S0-HIDE: Stop listening (`paintStopListening`, bridge-asks.mjs `requestEavesdropStop`) and Reveal yourself from Hide (`paintUnhide`, hide.mjs `requestUnhide`); a GM's list also carries the hidden characters' Reveal (`paintHidden`, hide.mjs `gmUnhide`, a bridge request or the primary's own end)"; usunac "three buttons at most".

#### DC-183 - Dokumentacja equippedFor opisuje regule "jeden na kategorie", ktora toggleEquipped juz nie stosuje
- **Gdzie:** `scripts/use-items.mjs:139` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** use-items.mjs:136-137: "`equippedIn(actor, \"crimeTool\")` still says no, and `toggleEquipped` needs it to, or readying the screwdriver would put the knife away"; :139-140: "Both can be readied at once - one per home, and the homes are different - so this has to choose"; :52 EQUIPPED_FLAG: "marking the one item of its category". Kod: :355-364 toggleEquipped odklada WSZYSTKO z readiedItems(actor) ("Everything else goes down, not just the others of its kind"), a :151 sam przyznaje "At most one, since E9".
- **Jak odtworzyć:** Przeczytac use-items.mjs:129-160 i :300-373.
- **Skutek:** Opiekun moze uznac, ze noz i srubokret mozna trzymac naraz, i np. zmienic wybor broni w zdarzeniu na podstawie falszywego zalozenia.
- **Propozycja:** Zastapic akapit: "One thing is held at a time (toggleEquipped puts every other readied item down); several readied items exist only in a world from before E9, and then the item whose home is the role wins"; EQUIPPED_FLAG: "Flag marking the one item the character holds ready, whatever its category".

#### DC-184 - Komentarz w truth-bullets.mjs twierdzi, ze ANALYZE_DC ma `key: null`, a tabela ma kolumne key 6/9/12/15
- **Gdzie:** `scripts/truth-bullets.mjs:645` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** truth-bullets.mjs:643-646: "Neither ever enters the Analyze table - which is exactly why ANALYZE_DC has `key: null` and no `autopsy` column at all." Kod: config.mjs:1428-1433 `obvious: { key: 6, ...}`, `evident: { key: 9 ...}`, `subtle: { key: 12 ...}`, `hidden: { key: 15 ...}`; ten sam plik :667-669 mowi "against the Key column of ANALYZE_DC, the easiest in the table", a READ_ON_ANALYZE (:676) zawiera "key".
- **Jak odtworzyć:** Porownac truth-bullets.mjs:643-646 z config.mjs:1428-1433 i truth-bullets.mjs:666-676.
- **Skutek:** Dwa komentarze w jednym pliku sobie przecza; opiekun moze uznac, ze Klucz nigdy nie jest analizowany, i usunac kolumne lub galaz.
- **Propozycja:** "Neither enters the Analyze table for its KIND: a Key shows its kind on pickup and its reading is analysed against ANALYZE_DC's key column (READ_ON_ANALYZE, below); an Autopsy has no column of its own (ANALYZE_TYPE_ALIAS reads it like a Key)."

#### DC-185 - JSDoc nad utils.mjs `log` mowi, ze logowanie milczy bez trybu debug, a `log` zawsze pisze do konsoli
- **Gdzie:** `scripts/utils.mjs:194` (komentarze w kodzie); pewność: high; wymaga stołu: nie
- **Dowód:** utils.mjs:194: "/** Console logging that stays quiet unless the client turned debug on. */" nad :195-197 `export function log(...args) { console.log(`${MODULE_ID} |`, ...args); }` - bez warunku; warunek ma dopiero `debug` (:199-207).
- **Jak odtworzyć:** Przeczytac utils.mjs:194-207.
- **Skutek:** Opiekun moze uzyc `log` do glosnych lub wrazliwych komunikatow, sadzac, ze bez debug nic nie trafi do konsoli.
- **Propozycja:** Nad `log`: "Console logging, always (the module's prefix)."; nad `debug`: "Console logging that stays quiet unless the client turned debug on."

### nit (101)

Kosmetyczne w skrócie. Pełny dowód i propozycja brzmienia są w DOCS.json pod tym samym ID.

- **DC-15** `.github/release-notes/v1.2.130.md:35` - Notatki wydania: przycisk to Throw for the player, nie Roll for the player; liczby linii bridge-asks.mjs nieaktualne. *Propozycja:* W notatkach "Throw for the player". W check.mjs:1964 1550. Liczby linii w komentarzach z datą ("on 28.11.2026, before the assembly").
- **DC-16** `docs/handbooks/player-handbook.en.md:1018` - Cytat "Answered by GM ..." nie jest dosłowny: karta wstawia nazwę konta GM-a. *Propozycja:* EN: "Answered by *the GM's name*, but nothing confirms ...". PL: "*imię GM-a* odpowiada, ale ...".
- **DC-17** `docs/handbooks/gm-handbook.en.md:542` - Etykiety w handbooku GM-a: Withdraw i +1. *Propozycja:* EN: "**Withdraw Monokuma Motive**"; "the plus button in the student's Actions cell (tooltip *+1 action above the maximum, until this time of day ends*)". PL: "**Wycofaj Monokuma Motive**"; "przycisk z plusem w komórce Akcje ucznia (podpowiedź *+1 akcja ponad maksimum, do końca tej pory dnia*)".
- **DC-18** `docs/handbooks/player-handbook.en.md:559` - Motywy: brakujące zastrzeżenia (Final Trial, Monokuma Motive w mocy przy werdykcie, mniej Hope przy zaciemnieniu, odliczanie tylko z terminem). *Propozycja:* Player EN :559 dopisać: "A Monokuma Motive still in force at the verdict counts as not done yet. The Final Trial gives no motive Level Up." PL: "Monokuma Motive, który jeszcze obowiązuje w chwili werdyktu, liczy się jako niezrealizowany. Final Trial nie daje Level Upu za cele." :584 EN "With a deadline, a countdown sits on the Event panel" / PL "Gdy ma termin, odliczanie wisi na panelu zdarzeń". G (...)
- **DC-19** `lang/en.json DRPG.Motives.reject` - Spójność słów w nowych tekstach motywów: Refuse/rejected, cel/Motive, rodzaj męski wobec gracza. *Propozycja:* EN: stan "refused", "Your report of your {what} was refused.", "{gm} refused ...". PL: "odmówiono zaliczenia" / stan "bez zaliczenia". Dodać hasło glossary "cele" (zbiorczo) albo konsekwentnie "Motive". Motives.reportLabel PL: "Co zrobiła twoja postać?". Handbook EN :555 "(Daggerheart's Biography tab, renamed)".
- **DC-20** `lang/en.json DRPG.Repair.fog.stood` - Okno Napraw: kalki i niejasne etykiety. *Propozycja:* fog.stood EN "The fog is off on this screen, or waits for a reveal to end; game.drpg.diagnoseFog() says which." PL "Mgła jest tu wyłączona albo czeka na koniec odsłaniania; game.drpg.diagnoseFog() powie, które z tych dwóch." intro EN "... you can also run each from the console." PL "... każdą można też uruchomić z konsoli." chapterFinish EN "Finish ending the chapter" PL "Dokończ zamykanie rozdzia (...)
- **DC-21** `docs/handbooks/player-handbook.en.md:1097` - Kolejność zdarzeń przy utracie sieci podana jako fakt, choć niezmierzona. *Propozycja:* EN: "when the connection drops, the voice tile should say ... (not yet tried at a table)". PL: "gdy połączenie zniknie, kafel głosu powinien pokazać ... (jeszcze nie sprawdzone przy stole)".
- **DC-22** `scripts/motives.mjs:29` - Drobne komentarze: zła nazwa reguły, bajty zamiast znaków, daty decyzji, martwe odwołania. *Propozycja:* Poprawić nazwy i daty jak wyżej. Hint EN "A GM can give each living student a Personal and a Relationship Motive each chapter ..."; PL analogicznie.
- **DC-25** `docs/handbooks/gm-handbook.en.md:396` - Kolejność wierszy Infiltrate: Keep Watch jest czwarty, nie ósmy. *Propozycja:* Przestaw wiersz Keep Watch w obu tabelach (EN i PL) zaraz po Tail Someone, bez zmiany treści wierszy.
- **DC-27** `docs/handbooks/gm-handbook.en.md:202` - Trzy tytuły wierszy Listy kontrolnej sezonu różnią się od tych na ekranie. *Propozycja:* EN 202: "Every named region is marked as a room or not"; EN 207: "The voice server's secret key is not saved in the world (shown only when it is)"; EN 216: "Dice So Nice is active (optional)". PL 202: "O każdym nazwanym regionie zdecydowano: pokój albo nie"; PL 216: "Dice So Nice jest włączony (opcjonalnie)".
- **DC-28** `docs/handbooks/gm-handbook.en.md:258` - Druga, cichsza linia Dalej ma inne słowa, niż cytuje podręcznik. *Propozycja:* EN: "(*Still to set up:* and the row, with **Open**)". PL: "*Jeszcze do ustawienia:* i ten wiersz, z **Otwórz**".
- **DC-29** `docs/handbooks/gm-handbook.en.md:45` - Cytat okna "Where to start" nie jest jego treścią (EN i PL). *Propozycja:* EN: "...opens **Where to start**, once on each GM's browser: *Open Season setup from the GM panel.*, with a **Season setup** button that opens it." PL: "...Okno mówi *Otwórz panel GM-a > Ustawienia sezonu.*, a jego przycisk **Ustawienia sezonu** otwiera to okno."
- **DC-30** `docs/handbooks/gm-handbook.en.md:274` - Kafel Diagnostyki "Everybody in one voice room" przy domyślnych ustawieniach nazywa się "Turn the voice rooms on". *Propozycja:* EN: "**Everybody in one voice room** (while *Separate voice in each room* is off it reads **Turn the voice rooms on**; section 9.5)". PL: "**Wszyscy w jednym pokoju głosu** (gdy *Głos osobno w każdym pokoju* jest wyłączony, kafel nazywa się **Włącz pokoje głosu**; sekcja 9.5)".
- **DC-31** `docs/handbooks/gm-handbook.pl.md:295` - Cytaty komunikatów niedosłowne albo nieistniejące (głównie PL). *Propozycja:* Wstaw dosłowne teksty z plików językowych, np. PL 295: "*Zachowaj śmierć dla GM-ów, dopóki ktoś nie znajdzie ciała: uczeń nie zostaje oznaczony jako zmarły, a Truth Bullets tej postaci zostają do tego czasu*"; PL 506: "z linią *Po Rerollu ten rzut jest pudłem*"; PL 410: "**Zmień statystykę na** inną statystykę z listy rzutu"; EN 611: "is told *Kuma owes 2 Despair and pays it at the next time of da (...)
- **DC-32** `docs/handbooks/gm-handbook.en.md:80` - Martwa nazwa "Pre-season checks" / "Kontrola przed sezonem". *Propozycja:* EN: "...it still holds nothing: a GM is asked at each start and the Season checklist shows the row *The module holds Foundry's settings*, until you press **Hold them again**." PL: "...dalej niczego nie trzyma: GM jest o to pytany przy każdym starcie, a Lista kontrolna sezonu pokazuje wiersz *Moduł trzyma ustawienia Foundry*, dopóki nie naciśniesz **Przejmij je znowu**."
- **DC-33** `docs/handbooks/gm-handbook.en.md:477` - Arkusz Monokumy: zakładka nazywa się teraz Personal, nie Biography. *Propozycja:* EN: "(nor Personal, Equipped or Experience)". PL: "(ani zakładki Personal, W ręku i Experience)".
- **DC-34** `docs/handbooks/gm-handbook.en.md:194` - Wiersz Experiences sprawdza tylko liczbę doświadczeń, nie ich wartość +2. *Propozycja:* EN: "Every student has at least 2 Experiences (the guide gives two at +2; the row counts them and does not read their value)". PL: "Każdy uczeń ma co najmniej 2 doświadczenia (przewodnik daje dwa na +2; wiersz je liczy, ale nie sprawdza ich wartości)".
- **DC-35** `docs/handbooks/gm-handbook.pl.md:526` - Tabela Despair Calls: "player"/"gracz" tam, gdzie efekt dotyczy ucznia. *Propozycja:* EN: "A student loses 2 Sanity", "One student cannot leave their room until the end of the time of day", "A student loses 2 Health", "One student cannot spend Hope Calls until the end of the time of day". PL: "Uczeń traci 2 Sanity", "Jeden uczeń nie może opuścić swojego pokoju do końca pory dnia", "Uczeń traci 2 Health", "Jeden uczeń nie może wydawać Hope Calls do końca pory dnia".
- **DC-36** `docs/handbooks/gm-handbook.pl.md:428` - Drobne usterki polszczyzny i rozjazdy PL z EN. *Propozycja:* PL 428: "...albo że rzut wspierający (osłona, ukrycie zamiaru) nie daje Hope: daje go tylko główny rzut akcji". PL 467/471: "panel zdarzeń" / "w panelu zdarzeń". PL 638: "Odznacz wszystkie trzynaście, a licznik będzie rósł i nigdy nie odpali. To pełnoprawne ustawienie: licznik buduje wtedy tylko klimat." PL 73: "Gracz albo Asystent GM-a, który wybrał wygląd dla siebie albo na swojej postaci, raz n (...)
- **DC-40** `docs/handbooks/gm-handbook.en.md:872` - Cytat wiersza podsłuchującego w liście Kogo słyszysz nie jest dosłowny (EN i PL). *Propozycja:* EN: "(*name listens in on room from room*)". PL: "(*imię podsłuchuje pokój pokój z pokoju pokój*)" albo opisowo: "(kto, którego pokoju i z którego pokoju słucha)".
- **DC-41** `docs/handbooks/gm-handbook.en.md:902` - EN: cytat odmowy przejścia jednokierunkowego nie jest dosłowny. *Propozycja:* EN: "(\"You cannot go through this passage from this side.\")".
- **DC-42** `docs/handbooks/gm-handbook.pl.md:849` - PL: cytat podpowiedzi przycisku arkusza w oknie Uczniowie nie jest dosłowny. *Propozycja:* PL: "(*Otwórz arkusz postaci imię*)".
- **DC-43** `docs/handbooks/gm-handbook.pl.md:1246` - PL: "tracker incydentu" w handbooku, a okno nazywa się Śledzenie incydentu. *Propozycja:* PL 1246: "**Śledzenie incydentu** (kafelek Morderstwo, gdy trwa; dalej: tracker)" albo zmienić tytuł w pl.json na "Tracker incydentu" i dopisać termin do docs/glossary.json.
- **DC-44** `docs/handbooks/gm-handbook.en.md:1335` - Faint jako znacznik: udany Misleading Trail nie zostawia Faint Remnantu. *Propozycja:* EN: "... a Prep Remnant left by a Search's tool, a Sabotage or a failed Misleading Trail carries it". PL 1335: "... Sabotage albo nieudany Misleading Trail".
- **DC-45** `docs/handbooks/gm-handbook.en.md:1095` - Wyzwalacz pułapki "somebody is alone in the room" działa przy wejściu do pustego pokoju. *Propozycja:* EN: "somebody enters the room and finds it empty;". PL: "ktoś wchodzi do pokoju i zastaje go pustym;".
- **DC-46** `docs/handbooks/gm-handbook.pl.md:796` - PL: angielska nazwa okna "Room setup" w polskim zdaniu i "akcja pomieszczenia" zamiast "akcja pokoju". *Propozycja:* PL 796: "Liczbę ustawioną w Ustawieniach pokoi i uzupełnienie ..."; PL 1196: "Akcja pokoju użyta obok ukrytego zabójcy ...".
- **DC-47** `lang/pl.json:3717` - pl.json: zdanie znalazcy przy dwóch świadkach ma błędny miejscownik "W {room}". *Propozycja:* pl.json: "W pokoju {room} znajdujesz ciało postaci {name}. Nie jesteś tu sam i nic nie zostaje ogłoszone, dopóki GM o tym nie zdecyduje." (rozważyć też formę bez rodzaju: "Ktoś jeszcze tu jest ...").
- **DC-49** `docs/handbooks/gm-handbook.en.md:1734` - Nazwy grup resetu cytowane inaczej niż w oknie Zresetuj sezon. *Propozycja:* EN 1734: "*Level Ups* takes the experiences a Level Up added", 2447: "so *Level Ups* treats it this way"; EN 1726/1734: "the body waiting for a GM's word" / "*The body waiting for a GM's word* clears the record of which bodies were found". PL 1726/1734: "znalezione ciało, które czeka na decyzję GM-a" / "*Znalezione ciało, które czeka na decyzję GM-a* czyści zapis, które ciała znaleziono".
- **DC-50** `docs/handbooks/gm-handbook.en.md:1620` - Cytaty z Closing Argument i przycisk Share niedosłowne. *Propozycja:* EN: "*The draw picked name. Volunteers: names.*", "*name continues the Closing Argument for time.*", "has no **Share a copy**". PL: "*Los wskazał postać imię. Kto się zgłosił: imiona.*", "*imię kontynuuje Closing Argument przez czas.*"; w PL ujednolicić placeholdery na polskie (imię, imiona, kto, czas).
- **DC-51** `docs/handbooks/gm-handbook.pl.md:1521` - PL: "Hope było" łamie zasadę rodzaju męskiego Hope. *Propozycja:* PL: "(od 1.2.130; wcześniej Hope płaciło się przed Sanity)" albo "(od 1.2.130; wcześniej Hope był przed Sanity)".
- **DC-52** `docs/handbooks/gm-handbook.pl.md:1646` - PL: urwane orzeczenie "nie bierze" w opisie obsady sali. *Propozycja:* PL: "..., a uczeń, którego nikt nie gra (postać testowa), w sali nie stoi."
- **DC-53** `docs/handbooks/gm-handbook.pl.md:1690` - PL: niespójne nazwy ustawienia Ograniczone animacje i panelu zdarzeń. *Propozycja:* PL 1690: "Gdy włączone są **Ograniczone animacje**, zamiast niej stoi nieruchoma klatka"; 1692: "z przełącznikiem, Esc i Ograniczonymi animacjami jak wyżej"; 1677: "w panelu zdarzeń".
- **DC-54** `docs/handbooks/gm-handbook.en.md:1699` - 16.1: zdanie o karcie dla stołu wstawione między "The boxes:" a listę, z nazwą pola, której nie ma. *Propozycja:* EN: przenieść zdanie za listę (po 1706) i napisać: "Since 1.2.130, with **Move to chapter** N ticked, the end also posts, last, one public card for the table: what starts over and what stays, each line only for a step that ran." PL: "Od 1.2.130, gdy zaznaczone jest **Przejdź do rozdziału** N, koniec postuje też na końcu jedną publiczną kartę dla stołu: ...".
- **DC-55** `docs/handbooks/gm-handbook.en.md:1812` - Tabela okna ustawień w 18 pomija Wide project windows. *Propozycja:* EN: dodać wiersz "| **Wide project windows** | on by default: Create a project, Edit project and Propose a project open wider on this screen (section 11) |". PL: "| **Szerokie okna projektów** | domyślnie włączone: okna tworzenia, edycji i propozycji projektu otwierają się szerzej na tym ekranie (sekcja 11) |" (etykietę PL wziąć z lang/pl.json DRPG.Settings.wideProjectWindows.name).
- **DC-56** `docs/handbooks/gm-handbook.en.md:2565` - 22.20: dziennik balansu umieszczony w "oknie ustawień", a to ustawienie gry. *Propozycja:* EN: "Since 1.2.116 the game settings (the panel's **Settings** tile) have, in **Rules at the table**, **The balance log records the rolls** (off at first)". PL: "Od 1.2.116 ustawienia gry (kafelek **Ustawienia gry** w panelu) mają w sekcji **Zasady przy stole** przełącznik **Dziennik balansu zapisuje rzuty**" (nazwę sekcji PL wziąć z lang/pl.json SettingsWindow.sections.rules).
- **DC-63** `docs/handbooks/player-handbook.en.md:362 (PL :362)` - Cytat karty sukcesu Dynamic Action nie zgadza się z lang (EN i PL). *Propozycja:* EN: "On a success your card reads \"A hit at Tier N. The GM decides what it gives you.\"" PL: "Przy sukcesie twoja karta mówi \"Sukces na Tier N. GM zdecyduje, co ci to daje.\""
- **DC-64** `docs/handbooks/player-handbook.pl.md:86,296,535,565,626` - Polski: rodzaj Hope, odmiana Truth Bulletu i drobne usterki. *Propozycja:* PL: :86 "Hope z rzutu zostaje twój."; :296 "Reroll, który zamienia twój Hope w Despair" (albo jaśniej: "Reroll, po którym rzut wypada z Despair zamiast z Hope"); :626 "Truth Bulletu"; :565 "(rozdział 10)"; :535 "Twoja następna akcja jest w całości za darmo, ile by kosztowała." albo "... za darmo, niezależnie od ceny."
- **DC-65** `docs/handbooks/player-handbook.pl.md:74,127,166,234,236,255,259,422,432,442,511` - Polski: niespójne nazwy i surowe placeholdery w cytatach. *Propozycja:* PL: :422 "*Imię przechodzi do pokoju Pokój.*" (albo "karta z imieniem i pokojem, do którego przeszedł"); :432 "*Słychać łomot przy drzwiach pokoju ...*" z nazwą zamiast {room}; jedno słowo w całym tekście (np. "briefing" także w :74); jedna nazwa Night Eclipse ("Eclipse przed Nocą" także w :442); :236 "w trybie „Naciśnij, aby mówić” mikrofon otwiera twój klawisz".
- **DC-66** `docs/handbooks/player-handbook.pl.md:75,572` - Parytet EN-PL: drobne różnice treści w dwóch wierszach. *Propozycja:* PL :75: "... plakietkę, gdy jesteś w Breakdown albo Wounded, tak jak widzi twoje imię i Health."; :572: "Czasem Monokuma pomaga." (albo EN "Yes, sometimes Monokuma helps.").
- **DC-67** `docs/handbooks/player-handbook.en.md:296 (PL :296)` - Zdublowane zdanie o Remnancie, który zostawiasz (EN i PL). *Propozycja:* EN: "When an action's card tells you that you leave a Remnant behind (...), its Truth Bullet is on your sheet straight away, ..." (bez pierwszego zdania). PL: "Gdy karta akcji mówi, że zostawiasz Remnant (...), jego Truth Bullet od razu trafia na twój arkusz, ...".
- **DC-68** `docs/handbooks/player-handbook.en.md:86,98,100,127,200,236,245,393,428,515 (PL te same)` - Historia wersji i szczegóły techniczne w treści rozdziałów 1-7 zamiast w aneksie (M10, O19). *Propozycja:* Przenieść znaczniki wersji do rozdziału 17 (albo listy zmian); :236 EN "While the microphone is struck through, gray or not, nobody hears you until it is lit again" / PL "Gdy mikrofon jest przekreślony, szary czy nie, nikt cię nie słyszy, dopóki znów nie zaświeci"; :428 EN "(after you reload the page the row is grayed until your barricade comes down)" / PL "(po odświeżeniu strony wiersz jest wysza (...)
- **DC-71** `lang/pl.json:3224` - Cytat kafelka obrony w PL nie zgadza się z UI: "Przebij 16" w handbooku, "Pobij" w lang (i lang niespójny sam ze sobą). *Propozycja:* Poprawić lang, nie handbook: "victim": "Przebij {n} (+{d} za {trait} ofiary)", "killer": "Przebij {n} (+{d} za {trait} zabójcy)" (glossary/PL konsekwentnie "Przebij").
- **DC-72** `docs/handbooks/player-handbook.en.md:1214` - 17.14 EN cytuje nieistniejący komunikat "Your message may not have been sent. ...". *Propozycja:* EN: "... the player reads \"Your message may have gone out. Check the conversation before you send it again; it's still in the box.\" and the message may be in the thread all the same."
- **DC-73** `docs/handbooks/player-handbook.en.md:1064` - Status strip Monocuba w Eclipse: cytat "Placement only." / "Tylko ustawianie." nie istnieje. *Propozycja:* EN: "... and both are; pointing at its actions says *You cannot spend actions during an Eclipse.*" PL: "... pełne są obie, a wiersz akcji po wskazaniu kursorem mówi *Podczas Eclipse nie wydajesz akcji.*"
- **DC-74** `docs/handbooks/player-handbook.en.md:1086` - Przycisk historii powiadomień to "Clear the history" / "Wyczyść historię", nie "Clear" / "Wyczyść". *Propozycja:* EN: "**Clear the history** in its window empties it". PL: "**Wyczyść historię** w tym oknie opróżnia historię" (albo "... czyści ją").
- **DC-75** `docs/handbooks/player-handbook.en.md:953` - Straw Poll: dwie trzecie liczonych tokenów, nie "dwie trzecie klasy". *Propozycja:* EN: "two thirds of the tokens counted on one side (a token on the line or outside both counts for neither) is a **Finding**". PL: "dwie trzecie liczonych tokenów po jednej stronie (token na linii albo poza strefami się nie liczy) to **Finding**".
- **DC-76** `docs/handbooks/player-handbook.en.md:745` - Rzut otwarcia: "opens again, up to 3 times" sugeruje 4 okna, kod daje 3. *Propozycja:* EN: "close its window and it opens again, 3 times in all, and after that the GM is told."
- **DC-77** `docs/handbooks/player-handbook.pl.md:1144` - PL 17.3: zgubiony nagłówek i błąd gramatyczny "zabiera z **Search Tokeny** pokoju". *Propozycja:* PL: "**Search Tokeny.** Wydanie Search Tokenu przez Search potwierdza przeglądarka GM-a. Odpowiedź, która nie przyjdzie w ciągu 5 sekund, jest spóźniona, a Search ze spóźnioną odpowiedzią nie jest liczone."
- **DC-78** `docs/handbooks/player-handbook.pl.md:1082` - PL 16: "zamek twojej sypialni ... przebity ścianą" nie ma sensu. *Propozycja:* PL: "..., wiadomość, że ktoś majstrował przy zamku twojej sypialni, wyważył go albo przebił ścianę do niej, ...". EN: "..., your bedroom's lock found picked or forced, or a wall broken through into it, ..."
- **DC-79** `docs/handbooks/player-handbook.pl.md:1250` - PL 17.17: "powiadomienie ..., które jest Foundry, a nie modułu" - kalka. *Propozycja:* PL: "starsza przy każdym wczytaniu dostaje czerwone powiadomienie, które pochodzi od Foundry, a nie od modułu."
- **DC-80** `docs/handbooks/player-handbook.en.md:907` - Główne rozdziały (8-16) mówią graczowi o przeglądarkach GM-a i wersjach, wbrew O19 i M10. *Propozycja:* Przenieść zdania o przeglądarce głównego GM-a z EN/PL 907 do 17.12 (tam już są), a w tekście zostawić: EN "When the button names someone other than the one the Objection reaches, you are told whom it went to." PL "Gdy Objection trafi w kogoś innego niż ten, kogo podał przycisk, dowiesz się, w kogo trafiło."; dopiski "(since 1.2.130)" przenieść do dodatku jako jedną linię historii zmian na rozdział (...)
- **DC-87** `scripts/action-project.mjs:1420` - sabotageRepairScale: komentarz podaje naprawe 12 -> trivial (3), a kod daje simpleRepair 2. *Propozycja:* "Sabotage's table, by the repair project it demands: 12 -> a simple repair (ACTIONS.sabotage.simpleRepair, 2 since E64) 18 -> complex (6) crit -> desperate (8)."
- **DC-88** `scripts/action-project.mjs:783` - Odwolania do plikow sprzed podzialow (E41, E54): funkcje opisane w gm-bridge.mjs/sheet.mjs lub 'above it' mieszkaja gdzie indziej. *Propozycja:* Zamienic nazwy plikow na obecne (bridge-runs-records.mjs, bridge-table.mjs, sheet-actions.mjs, sheet-sidebar.mjs); "see `abort` and ACT-07 above it" -> "see action-pipeline.mjs `abort` and ACT-07 there"; body-tile.mjs:321 -> "movement.mjs `isCorpseToken`: the dead student's own token, or a Monocub's corpse beside the token it walks", l.325 -> `onPreUpdateToken`; l.536-540 dopisac skull (`drawCorps (...)
- **DC-89** `scripts/bridge-guards.mjs:148` - Nieaktualne liczby w komentarzach: wiersze menu, kody bez wzorca, dlugosci plikow, etykiety. *Propozycja:* bridge-guards.mjs:148: "Six codes have no pattern: `relay` ..., `sheetPutBack` ..., `barricaded` and `onWatch` (movement.mjs's crossing veto names them itself), and `noGm` and `noAnswer` ..."; reszte uaktualnic do stanu kodu lub usunac liczby ("the rows", "the body's row", "its branches"), a ask-withdraw.mjs:12 opisac jako pomiar z 28.11.2026 z dopiskiem obecnej dlugosci.
- **DC-90** `scripts/a11y.mjs:163` - a11y.mjs: komentarz mowi o obserwowaniu 'kolumn modulu', a od E48 K4 obserwowany jest kazdy host SURFACES. *Propozycja:* l.163-165: "... on every window render and on every child-list change inside a host of SURFACES (each watched by its own observer since E48 K4)"; l.136: "... a frame after any change in the hosts watched below".
- **DC-91** `scripts/action-search.mjs:519` - action-search: komentarz mowi, ze akcja wraca przez `abort`, a kod uzywa giveBackAfterRoll po rzucie. *Propozycja:* "... the action comes back by the after-roll rule (`giveBackAfterRoll`, ROLL_REFUNDS.afterRoll) and the room keeps its token".
- **DC-97** `scripts/case-map.mjs:541` - Komentarze mapy sprawy umieszczaja przyciski kamery w rogu grafu, a od E99 runda 5 stoja w pasku pod grafem. *Propozycja:* W trzech miejscach: "the camera's buttons in a strip of their own under the graph (E99 round 5)".
- **DC-98** `scripts/bridge-runs-records.mjs:584` - Nieaktualne liczby w komentarzach (grupa). *Propozycja:* (a) "before the five below"; (b) "one of the six steps (announce since 2.0 line T3 EXP-GM-04)" i dopisac announce w bridge-wire.mjs:73; (c) "30 since 2.0 (askCardExpiry for messenger-app.mjs, heldAskOf and heldAskMaps for ask-withdraw.mjs)"; (d) dopisac `shift`; (e) "the 1800 lines D2-32 allows it for 1.2.130"; (f) "these four numbers".
- **DC-99** `scripts/bridge-wire.mjs:133` - Odwolania do zlego pliku lub nieistniejacego miejsca (grupa). *Propozycja:* Poprawic nazwy plikow: (a) bridge-runs-acts.mjs, (b) bridge-asks.mjs, (c) bridge-table.mjs / bridge-asks.mjs i "the bridge's run `handleCleanupTraces` calls", (d) `CLEANUP.actions.moveBody.rooms.critical`, (e) "over `sweepTruthBullets` below", (f) "this file does not import trial-progress.mjs".
- **DC-100** `scripts/case-view.mjs:22` - Drobne nieaktualne opisy ksztaltu, wartosci i tekstu (grupa). *Propozycja:* (a) "`nodeW` is 300 since owner-116 (240 at the E97 fix, 196 at C5)"; (b) dopisac `centre`; (c) "in the room the GM picks in the preview, the slot's planned room first"; (d) "`{ run, placed, given, nodes }`"; (e) "an Evident one"; (f) uzupelnic liste importow; (g) "the one with its own form" / "The rows picker"; (h) zacytowac tekst z en.json albo podac sam klucz settledUnconfirmed.
- **DC-101** `scripts/bridge-table.mjs:1008` - Bloki komentarzy w BRIDGE_ACTIONS stoja nad niewlasciwym wierszem (i jedna zla deklaracja kolejnosci w call-effects). *Propozycja:* Przeniesc blok OVERFLOW bezposrednio nad `[ACTION_OVERFLOW_ADD]`, a blok Observe pick nad `[ACTION_OBSERVE_PICK]`. W call-effects: "why this branch runs before the damage, progress and restriction branches".
- **DC-102** `scripts/bridge-wire.mjs:259` - Twierdzenie 'raz' przy motive.rule w trzech dalszych miejscach (uzupelnienie DC-14(c)). *Propozycja:* "pass or reject a motive (refused once it is passed; a rejected one can be ruled again)" w trzech miejscach.
- **DC-106** `scripts/eavesdrop-gm.mjs:315` - eavesdrop-gm.mjs: JSDoc registerEavesdrops mówi "At ready", a funkcja jest rejestrowana w init. *Propozycja:* "At init (module.mjs): the copy's listener on every client and the primary's listeners of every end; an owner's first ask waits for `ready`."
- **DC-107** `scripts/despair.mjs:1162` - despair.mjs: JSDoc buildOverflowCaption mówi, że podpis jest nad pulami, a jest pod nimi. *Propozycja:* "\"Despair overflow · 7/20\", under the pools that feed it (`renderDespairBar`)."
- **DC-108** `scripts/dice-sync.mjs:52` - dice-sync.mjs: "dwa przełączniki" i "oba flagi" - jest ich cztery i trzy. *Propozycja:* Nagłówek: "THE SWITCHES (four since E108: `forceDiceLook`, `diceLookKind`, `diceLookSource`, `diceDualityLook`)"; "once every switch holds the copy", "Every switch as it stands", "A switch moved"; holdSource: "Its three flags whole (the role looks since E108), a missing one deleted".
- **DC-109** `scripts/events.mjs:913` - Drobne opisy niezgodne z kodem (events, explain, doors-gm, eclipse). *Propozycja:* (a) "only ever put on a debate: every other mode ends itself (or its turn) at zero"; (b) "A single Close and nothing to fill in"; (c) "a barricade's subtle and faint, a force's evident where it was heard and subtle otherwise, a pick's by its band"; (d) "everyone gets the Eclipse's crossings (`eclipseAllowanceFor`)" i usunąć "the Move tile" z listy czytelników.
- **DC-110** `scripts/config.mjs:5217` - Nieaktualne liczby w komentarzach (grupa). *Propozycja:* "70 rows (counted 28.11.2026)", "(13 rows) and the 57 that fire once or twice"; "covers one file out of some three hundred" albo bez liczby.
- **DC-113** `scripts/facilities-gm.mjs:13` - Naglowek facilities-gm.mjs: akcja projektu 'raz na postac', choc od P2 limit jest wybierany (none / timeOfDay / day). *Propozycja:* "... a project's once per character by its limit (P2: none, this time of day - the default - or today, facilities.mjs `usedUp`)."
- **DC-114** `scripts/floor-machine.mjs:428` - floor-machine.mjs nadal mowi o 'minucie' Objection, choc Objection debaty trwa 30 s od E129. *Propozycja:* Zastapic 'minute' przez 'its seconds (`TRIAL.objectionSeconds`, 30 since E129; the Closing's exchange 60)' w l.428, 447 i 576.
- **DC-115** `scripts/fog.mjs:7` - Zaslona odwiedzonego pokoju opisana jako ~50% i 'polowa', a VEIL_ALPHA to 0.6 (zdejmowane 40%). *Propozycja:* l.7: "a veil - 60% fog (`VEIL_ALPHA`)"; l.1977 i 3378: "erase 1 - VEIL_ALPHA of it (40 %), which leaves the veil"; l.1988: "VEIL_ALPHA over the veil".
- **DC-116** `scripts/glass.mjs:1675` - Witraz: 'jedna szyba na piec barwiona', a prog hsh > 0.72 daje ok. 28% (jedna na 3-4). *Propozycja:* "about one filler pane in four (`hsh > 0.72`, 28 %)" w trzech miejscach.
- **DC-117** `scripts/fog.mjs:4989` - fog.mjs: STAIN 'cytowany, bo nie jest eksportowany', a glass-geometry.mjs eksportuje STAIN. *Propozycja:* "`STAIN` of glass-geometry.mjs (exported since E54; quoted here as numbers for PIXI, kept equal by hand)" albo import i konwersja hex -> liczba.
- **DC-118** `scripts/fog-diagnostics.mjs:23` - fog-diagnostics.mjs: kto czyta sceneUncoveredPercent - vault.mjs i diagnoseScenes - juz nieaktualne. *Propozycja:* "`sceneUncoveredPercent` (room-setup.mjs reads it through fog.mjs; fog.mjs's `diagnoseScenes` and season-setup.mjs read `sceneUncoveredShare`)".
- **DC-119** `scripts/fog-reveal.mjs:13` - Zestaw nieaktualnych licznikow w naglowkach rodziny fog (nazwy eksportowane, czytane, stan). *Propozycja:* Dopisac date pomiaru ('at E34, 1.2.70') albo zastapic liczby listami lub 'the names fog.mjs imports above'.
- **DC-120** `scripts/fog-reveal.mjs:893` - strokeHalo opisane 'Exported for R3430', a funkcja nie jest eksportowana. *Propozycja:* Usunac "Exported for R3430." albo zamienic na "Read by R3430 through `recolour` and `rewidth`."
- **DC-121** `scripts/frisk.mjs:1041` - frisk.mjs odsyla do wierszy action.friskAsk / friskUnseen 'w gm-bridge.mjs', ktore sa w bridge-table.mjs. *Propozycja:* Zamienic 'gm-bridge.mjs `action.friskAsk`' na 'bridge-table.mjs `action.friskAsk`' (i analogicznie dla friskUnseen, friskAnswer, friskFollow).
- **DC-122** `scripts/glass-geometry.mjs:16` - Drobne niezgodnosci opisu z kodem w glass.mjs, glass-geometry.mjs, glass-close.mjs, float-text.mjs i gm-campaign.mjs. *Propozycja:* (1) "The rails' band lift reads 9 degrees; a column leans 6 to 8 (`buildColumn`)"; (2) "the clock in the left column, the GM button among the corner's launchers"; (3) "larger than one and a half times the standing panes' median area"; (4) "(on lift, and on the frame `schedule` asks for)"; (5) l.530: "Moving the clock on is the HUD's and the panel's Next line"; (6) "on an Assistant GM the window st (...)
- **DC-125** `scripts/gm-store.mjs:465` - flatToSection: komentarz mowi o znaku wodnym plus jeden, a slaby znacznik to plus pol. *Propozycja:* "... at `weak` (the target section's watermark plus a half, `weakOf`), so it loses to anything real."
- **DC-126** `scripts/gm-panel.mjs:171` - Przestarzale liczby w komentarzach panelu GM-a (kafle, eksporty, liczba bledow). *Propozycja:* "The panel is seventeen tiles long (PANEL_SECTIONS: 5 + 3 + 4 + 5, counted 28.11.2026)" i usunac 'thirteen' w trzech pozostalych miejscach (np. 'every tile'); w naglowku 'gm-students.mjs 10 in all, gm-campaign.mjs 15'; w openFailureLog 'well over a thousand calls of `error()`' albo usunac liczbe.
- **DC-127** `scripts/gm-items.mjs:1768` - Drobne nieaktualne nazwy i opisy w komentarzach (grupa). *Propozycja:* (a) 'bullet.give is not quiet'; (b) 'renders it into `#ui-left-column-1`, at the top of the left rail' i usunac wzmianki o GM launcherze; (c) 'every field of the record but the swing memo and `silencedDead`'; (d) dodac `mark` (the time of day it began, `hideMark`) i 'a hide lasts until the end of its time of day, which a session break may fall inside'; (e) dopisac 'isPrimary(), text(key, data) (op (...)
- **DC-134** `scripts/look.mjs:13-14, 20-25` - look.mjs: nagłówek opisuje usuniętą notkę pod suwakiem, a "THE ONE READING" motywu nie jest jedynym odczytem. *Propozycja:* 13-14: usunąć "the line under the scale". 20-25: "The one reading where the setting is asked (the five readers DOC-16 named); the body class is still read directly elsewhere."
- **DC-135** `scripts/monocub.mjs:1114, 1132, 1140, 709; scripts/investigation.mjs:1753, 2720-2723, 2814; scripts/level-up.mjs:871-872, 676-681; scripts/motion.mjs:4, 89, 135, 162; scripts/messenger-gm.mjs:14, 753; scripts/key-remnants.mjs:826; scripts/mask-gm.mjs:37, 307, 921; scripts/module.mjs:506-508; scripts/movement-audit.mjs:14-15` - Nieaktualne liczby i nazwy w komentarzach (grupa). *Propozycja:* Zmienić 12 na 11 (albo pisać "the row's first tier"), "four tables" na "five tables" z CUB_BLOCKS, "three tabs" na "four tabs", "at the top" na "on its own tab", usunąć przykład +1 max Health, wskazać bridge-runs-acts.mjs i bridge-table.mjs, "three times" na "four times", "Look window" na "DRPG Settings window", "one-line" na "two-line", usunąć z settleConsole wzmiankę o liczniku, D2-06 z datą 24. (...)
- **DC-137** `scripts/movement.mjs:1776` - Komentarz w crossingVerdict mówi, że Morning Eclipse daje wolne rozstawienie, a config ma tylko Night. *Propozycja:* "The Night Eclipse places freely (config.mjs `ECLIPSE_FREE_PLACEMENT`): any room, no budget, no adjacency."
- **DC-138** `scripts/movement.mjs:3462` - Komentarz przy drpgRoomCrossed twierdzi, że traps.mjs jest jedynym słuchaczem hooka; movement.mjs sam go słucha (notePaidHere). *Propozycja:* "Two listeners today: the trap watcher (traps.mjs), which the hook exists for, and this file's `notePaidHere` (E17 C3), which reads `cost` for Refund last crossing."
- **DC-139** `scripts/murder.mjs:15` - Fasada murder.mjs i nagłówek murder-rules.mjs podają 69 nazw / 32 z reguł; od 83131bd3 jest 70 / 33 (refuseParkedBetrayal dodane wbrew regule fasady i nienazwane). *Propozycja:* W murder.mjs: "seventy names, thirty-four ..., thirty-three of murder-rules.mjs's and three ...; two of them came after the split, against the facade rule: `openingProposalFor` (E68 C9) and `refuseParkedBetrayal` (2.0 line T1 D2-28, 83131bd3), both for eclipse.mjs"; w murder-rules.mjs:49 "thirty-three"; albo eclipse.mjs niech importuje refuseParkedBetrayal z murder-rules.mjs.
- **DC-142** `scripts/music-play.mjs:368` - Komentarz schedule() mówi, że `immediate` ma dziś tylko Objection; bodyFound też ma immediate: true. *Propozycja:* "... see `immediate` in the catalogue: the Objection and the body's silence (`bodyFound`)."
- **DC-146** `scripts/music.mjs:54` - Drobne nieaktualne komentarze w grupie (liczby stanów, lista bez rozmiaru, look.mjs, nazwy funkcji). *Propozycja:* Poprawić każde zdanie na stan obecny: (1) "THE TRIAL IS SEVERAL STATES"; (2) usunąć cytat z apply; (3) "only where the rule has a size (`by` in config.mjs OVERFLOW.effects)"; (4) usunąć look.mjs z łańcucha; (5) "a Palm no GM was there to take (`nobodyTook`)"; (6) "... holds its row in memory until it is paid (`unpaid`) and writes it at the resolve"; (7) "A success closes it for the rest of the inc (...)
- **DC-150** `scripts/player-status.mjs:386` - Drobne nieaktualnosci w komentarzach (grupa). *Propozycja:* (1) 'free placement: both feet lit, anywhere'; 'Two feet whatever is left (E49 B2)'. (2) 'on the four stores'. (3) 'Called once at init.'. (4) 'the console warns'. (5) 'the report and Diagnostics' Foundry and modules still name both'. (6) 'the preNotes group's clear (`clearSeasonNotes`, above) writes ...'. (7) dopisac gm-store.mjs i spectator.mjs; 'stands last but one, before `liftSecretProjectMar (...)
- **DC-155** `scripts/reroll.mjs:1467` - Nieaktualne liczby w komentarzach (grupa). *Propozycja:* (1) '12 -> simple (ACTIONS.sabotage.simpleRepair, 2)'; (2) 'hand their four Hope back'; (3) 'every call site'; (4) 'its stylesheets'; (5) 'the requests'; (6) 'the footer Save and Cancel'; (7) dopisać 'and Observe's describe window (observe.mjs)'; (8) 'the Search's, the Sabotage's and the Dynamic action's'.
- **DC-156** `scripts/search-tokens.mjs:375` - Komentarze opisujące stan, którego już nie ma (grupa). *Propozycja:* (1) 'Room Setup's refill button (the - and + are `stepFor`)'; (2) 'with the question-mark icon'; (3) 'below'; (4) 'isRemnant, and fromIncident while its incident runs (D11)'; (5) usunąć akapit o `?? false` lub opisać ensureBedroomStash; (6) 'counts the roles that stopped broadcasting their pointer'.
- **DC-157** `scripts/remnants.mjs:2561` - Odwołania do plików-fasad lub nazw sprzed podziałów E41/E54/E49 (grupa). *Propozycja:* Podmienić nazwy plików na pliki roli z tabeli w .claude/rules/code.md: death.mjs, body.mjs, action-report.mjs, bridge-runs-records.mjs, action-observe.mjs, bridge-table.mjs, sheet-sidebar.mjs, sheet-header.mjs, action-search.mjs; 'Set the season up' -> 'Season setup'; w 2561: '(death.mjs `incidentVictimDied`, through this file's `handTiesOn`)'.
- **DC-163** `scripts/settings.mjs:2143` - Ustawienia: nieaktualne liczby, miejsca i odwolania w komentarzach (grupa). *Propozycja:* (1) "the thirteen that carry the flag" (lub bez liczby). (2) "27 on 28.11.2026, 26 before T5's `motivesEnabled`" i "(40 on 28.11.2026: 13 and 27)". (3) "...a row of the game's settings window's Foundry and the system section since E49 A1d". (4) "The settings window shows the total under the slider (settings-window.mjs `scaleNow`)." (5) "bridge-runs-acts.mjs `handleFacilityUse`". (6) "imports confi (...)
- **DC-164** `scripts/settings.mjs:1705` - settings.mjs: komentarze odklejone od rejestracji, ktora opisuja (grupa). *Propozycja:* Przeniesc kazdy z tych komentarzy bezposrednio nad rejestracje/funkcje, ktora opisuje (bez zmiany tresci).
- **DC-165** `scripts/secret.mjs:1626` - Drobne nieaktualne odwolania w secret.mjs, sfx*.mjs i sheet-audit.mjs (grupa). *Propozycja:* (1) "...: a returning reader's ask of the GMs (`secret.request`), a GM's reveal of a masked killer (`secret.unmask`), a GM's world loaded (`bridge.gmReady`), and a card's words (`secret.card`)". (2) Zaimportowac ACTION_GM_READY z bridge-wire.mjs albo napisac "bridge-wire.mjs's ..., spelled here". (3) Przeniesc JSDoc nad remember(). (4) "murder-rules.mjs, incident-store.mjs and cleanup.mjs". (5) "R (...)
- **DC-169** `scripts/stash-reach.mjs:224` - JSDoc openStashesHere obiecuje obiekt lub null, a funkcja zwraca tablice; komentarz w petli kaze szukac ukrytej skrytki Search. *Propozycja:* '@returns {{owner: Actor, room: string, items: Item[]}[]} - [] when none' oraz 'Hidden: needs a Find Stash (Analyze) - unless you are the Mastermind ...'.
- **DC-170** `scripts/tables-pools.mjs:615` - tables-pools.mjs: przyklad gasnicy jako przedmiotu jednej roli przeczy POOL_ROLES; 'counter strip' z chipami juz nie istnieje. *Propozycja:* Np. '... a fire extinguisher is a weapon and a cleaner, not a workshop tool' oraz '`short` for the room filter's options (the chips' strip until E49 A4)'.
- **DC-171** `scripts/tests-grid.mjs:6` - Drobne nieaktualne liczby i nazwy plikow w komentarzach (grupa). *Propozycja:* Poprawic liczby i nazwy: 'seventeen invariants' / 'The seventeen questions'; 'incident-store.mjs's one queue'; przeniesc JSDoc nad offerDark; '12 names'; 'clock.mjs `setClock`'; 'actions.mjs and roll-dialog.mjs'; '(see sheet-actions.mjs)'; '(death-fade.mjs)'; dopisac tests-css.mjs; 'two or three digits'; uzupelnic JSDoc lintCounts; 'by TABLE_PICK'.
- **DC-177** `scripts/tests-text.mjs:1351` - tests-text.mjs: T5 opisany jako czerwony tylko dla X5, X9, X15, X16, X18 i T16 jako 'bez allowlisty', a kod ma inaczej; numer linii w UI_LITERAL_ALLOW. *Propozycja:* T5: "FAIL since E57 (14.11.2026) for every X rule a matcher here reads (MODES); X5, X9, X15, X16 and X18 were the plan's first five." T16: "FAIL from E71; the plan's no-allowlist (decision 33) was amended at E57 C12 by SECOND_PERSON_ALLOW, each key with its call site." PROJECT_ACTOR: "(`ensureProjectActor` compares it)" zamiast numeru linii.
- **DC-178** `scripts/trial-progress.mjs:24` - trial-progress.mjs: liczby eksportów i opis wiersza code.md nieaktualne; 'oba pisarze są w tym pliku' po przeniesieniu do vote.mjs/verdict.mjs. *Propozycja:* "This file exports 28 names (28.11.2026; 24 before 2.0 line T3's sentence card), 14 of them re-exported by vote.mjs; code.md's row says 24." oraz "The two writers are vote.mjs `runVoteOp` (on the primary GM) and verdict.mjs `applyVerdict`; the record they write lives here."
- **DC-179** `scripts/trial-floor.mjs:1936` - Drobne martwe odwołania w plikach triala (grupa). *Propozycja:* Poprawić nazwy plików/funkcji: (a) "hud.mjs `buildTimeRow`, hud-elapsed.mjs `paintElapsed` and the room tile (room-tile.mjs)", "sync.mjs calls it"; (b) wypisać BAR_OPS w kolejności tablicy; (c) usunąć "an Objection running" z listy stanów bez primary; (d) "(trial-zones-ui.mjs `onZoneEntered`)", "the camps' 45 s, their 120 s to confer, then the turns"; (e) season-wipe.mjs, season-setup.mjs `holdSea (...)
- **DC-186** `scripts/vault.mjs:15` - Drobne nieaktualne liczby, nazwy i odwolania w komentarzach (grupa). *Propozycja:* Poprawic liczby i nazwy: "twelve of stash-reach.mjs's (thirteen at E41's base)"; wymienic hidden-stashes, mastermind i sequence jako dynamiczne wyjatki; "same six"; "four messages"; "settings-window.mjs `placeVoice`"; usunac zdanie o allRooms; "windows.mjs"; usunac wyjatek watch-gm.mjs; "its two callers"; death.mjs, key-remnants.mjs, sheet-audit.mjs `flagsAsHeld`.

## Pokrycie

| Plik | Przeczytany w całości | Uwagi |
| --- | --- | --- |
| docs/handbooks/gm-handbook.en.md | tak | każde twierdzenie z kodem (2. przejście, części H1-H5) |
| docs/handbooks/gm-handbook.pl.md | tak | każde twierdzenie z kodem (2. przejście, części H1-H5) |
| docs/handbooks/player-handbook.en.md | tak | każde twierdzenie z kodem (2. przejście, części H1-H5) |
| docs/handbooks/player-handbook.pl.md | tak | każde twierdzenie z kodem (2. przejście, części H1-H5) |
| docs/handbooks/player-brochure.en.md | tak | każde twierdzenie z kodem (2. przejście, części H1-H5) |
| docs/handbooks/player-brochure.pl.md | tak | każde twierdzenie z kodem (2. przejście, części H1-H5) |
| .github/release-notes/v1.2.130.md, CHANGELOG.md (wpis 1.2.130) | tak | 1. przejście |
| lang/en.json, lang/pl.json | nie | nowe i zmienione klucze 1.2.130 przeczytane w całości (ok. 500), reszta przez lint `text`, `parity` i cytaty handbooków |
| scripts/a11y.mjs | tak | 426 linii, C1 |
| scripts/action-analyze.mjs | tak | 576 linii, C1 |
| scripts/action-briefing.mjs | tak | 373 linii, C1 |
| scripts/action-doors.mjs | tak | 188 linii, C1 |
| scripts/action-dynamic.mjs | tak | 411 linii, C1 |
| scripts/action-facilities.mjs | tak | 195 linii, C1 |
| scripts/action-listen.mjs | tak | 438 linii, C1 |
| scripts/action-menus.mjs | tak | 695 linii, C1 |
| scripts/action-murder.mjs | tak | 437 linii, C1 |
| scripts/action-observe.mjs | tak | 364 linii, C1 |
| scripts/action-pipeline.mjs | tak | 1187 linii, C1 |
| scripts/action-project.mjs | tak | 1510 linii, C1 |
| scripts/action-report.mjs | tak | 481 linii, C1 |
| scripts/action-rest.mjs | tak | 44 linii, C1 |
| scripts/action-rolls.mjs | tak | 332 linii, C1 |
| scripts/action-search.mjs | tak | 723 linii, C1 |
| scripts/action-tail.mjs | tak | 182 linii, C1 |
| scripts/action-tamper.mjs | tak | 298 linii, C1 |
| scripts/action-watch.mjs | tak | 54 linii, C1 |
| scripts/actions.mjs | tak | 616 linii, C1 |
| scripts/allowed-now.mjs | tak | 146 linii, C1 |
| scripts/analyze.mjs | tak | 371 linii, C1 |
| scripts/announce.mjs | tak | 174 linii, C1 |
| scripts/anonymity.mjs | tak | 1088 linii, C1 |
| scripts/api.mjs | tak | 1785 linii, C1 |
| scripts/arrival-notices.mjs | tak | 51 linii, C1 |
| scripts/ask-withdraw.mjs | tak | 245 linii, C1 |
| scripts/assignments.mjs | tak | 226 linii, C1 |
| scripts/balance-log.mjs | tak | 176 linii, C1 |
| scripts/bedroom-keys.mjs | tak | 50 linii, C1 |
| scripts/body-tile.mjs | tak | 546 linii, C1 |
| scripts/body.mjs | tak | 1423 linii, C1 |
| scripts/boundary.mjs | tak | 707 linii, C1 |
| scripts/bridge-asks.mjs | tak | 1550 linii, C1 |
| scripts/bridge-guards.mjs | tak | 2351 linii, C1 |
| scripts/bridge-runs-acts.mjs | tak | 1205 linii, C2 |
| scripts/bridge-runs-records.mjs | tak | 1169 linii, C2 |
| scripts/bridge-table.mjs | tak | 1759 linii, C2 |
| scripts/bridge-wire.mjs | tak | 260 linii, C2 |
| scripts/call-effects.mjs | tak | 1453 linii, C2 |
| scripts/call-gm.mjs | tak | 1495 linii, C2 |
| scripts/call-pickers.mjs | tak | 637 linii, C2 |
| scripts/call-world.mjs | tak | 824 linii, C2 |
| scripts/calls.mjs | tak | 953 linii, C2 |
| scripts/camera-view.mjs | tak | 429 linii, C2 |
| scripts/card-takeover.mjs | tak | 206 linii, C2 |
| scripts/case-copy.mjs | tak | 404 linii, C2 |
| scripts/case-hints.mjs | tak | 76 linii, C2 |
| scripts/case-layout.mjs | tak | 213 linii, C2 |
| scripts/case-map.mjs | tak | 739 linii, C2 |
| scripts/case-realize.mjs | tak | 451 linii, C2 |
| scripts/case-schema.mjs | tak | 731 linii, C2 |
| scripts/case-summary.mjs | tak | 163 linii, C2 |
| scripts/case-trial.mjs | tak | 182 linii, C2 |
| scripts/case-view.mjs | tak | 864 linii, C2 |
| scripts/chapter.mjs | tak | 1257 linii, C2 |
| scripts/character.mjs | tak | 407 linii, C2 |
| scripts/chat-card.mjs | tak | 89 linii, C2 |
| scripts/chrome.mjs | tak | 195 linii, C2 |
| scripts/cleanup-reshape.mjs | tak | 837 linii, C2 |
| scripts/cleanup.mjs | tak | 3207 linii, C2 |
| scripts/clock.mjs | tak | 1405 linii, C3 |
| scripts/config.mjs | tak | 5954 linii, C3 |
| scripts/context-loss.mjs | tak | 74 linii, C3 |
| scripts/critical.mjs | tak | 125 linii, C3 |
| scripts/crossing-settle.mjs | tak | 122 linii, C3 |
| scripts/day-summary.mjs | tak | 289 linii, C3 |
| scripts/death-fade.mjs | tak | 341 linii, C3 |
| scripts/death.mjs | tak | 863 linii, C3 |
| scripts/despair-award.mjs | tak | 380 linii, C3 |
| scripts/despair.mjs | tak | 1436 linii, C3 |
| scripts/dh-settings.mjs | tak | 223 linii, C3 |
| scripts/diagnostics.mjs | tak | 2407 linii, C3 |
| scripts/dice-hold.mjs | tak | 289 linii, C3 |
| scripts/dice-look.mjs | tak | 586 linii, C3 |
| scripts/dice-sync.mjs | tak | 1179 linii, C3 |
| scripts/doors-gm.mjs | tak | 550 linii, C3 |
| scripts/eavesdrop-gm.mjs | tak | 335 linii, C3 |
| scripts/echoes-gm.mjs | tak | 129 linii, C3 |
| scripts/eclipse.mjs | tak | 1831 linii, C3 |
| scripts/enforced.mjs | tak | 1066 linii, C3 |
| scripts/events.mjs | tak | 1135 linii, C3 |
| scripts/explain.mjs | tak | 573 linii, C3 |
| scripts/facilities-gm.mjs | tak | 271 linii, C4 |
| scripts/facilities.mjs | tak | 464 linii, C4 |
| scripts/facility-editor.mjs | tak | 309 linii, C4 |
| scripts/facility-uses.mjs | tak | 129 linii, C4 |
| scripts/float-text.mjs | tak | 412 linii, C4 |
| scripts/floor-machine.mjs | tak | 704 linii, C4 |
| scripts/fog-diagnostics.mjs | tak | 907 linii, C4 |
| scripts/fog-doorways.mjs | tak | 1945 linii, C4 |
| scripts/fog-geometry.mjs | tak | 492 linii, C4 |
| scripts/fog-reveal.mjs | tak | 1675 linii, C4 |
| scripts/fog.mjs | tak | 5081 linii, C4 |
| scripts/forced-roll.mjs | tak | 227 linii, C4 |
| scripts/foundry-windows.mjs | tak | 510 linii, C4 |
| scripts/frisk.mjs | tak | 1419 linii, C4 |
| scripts/glass-blocks.mjs | tak | 88 linii, C4 |
| scripts/glass-close.mjs | tak | 486 linii, C4 |
| scripts/glass-geometry.mjs | tak | 1299 linii, C4 |
| scripts/glass.mjs | tak | 3902 linii, C4 |
| scripts/gm-bridge.mjs | tak | 480 linii, C4 |
| scripts/gm-campaign.mjs | tak | 537 linii, C4 |
| scripts/gm-items.mjs | tak | 2109 linii, C5 |
| scripts/gm-overlay.mjs | tak | 122 linii, C5 |
| scripts/gm-panel.mjs | tak | 1432 linii, C5 |
| scripts/gm-store.mjs | tak | 1851 linii, C5 |
| scripts/gm-stores.mjs | tak | 3501 linii, C5 |
| scripts/gm-students.mjs | tak | 981 linii, C5 |
| scripts/gm-team-dialog.mjs | tak | 860 linii, C5 |
| scripts/handbooks.mjs | tak | 587 linii, C5 |
| scripts/handover.mjs | tak | 1106 linii, C5 |
| scripts/hidden-stashes.mjs | tak | 354 linii, C5 |
| scripts/hide.mjs | tak | 434 linii, C5 |
| scripts/hover-name.mjs | tak | 367 linii, C5 |
| scripts/hud-elapsed.mjs | tak | 343 linii, C5 |
| scripts/hud.mjs | tak | 1701 linii, C5 |
| scripts/i18n-config.mjs | tak | 98 linii, C5 |
| scripts/i18n.mjs | tak | 150 linii, C5 |
| scripts/incident-store.mjs | tak | 1995 linii, C5 |
| scripts/infiltrate-reroll.mjs | tak | 212 linii, C5 |
| scripts/inventory.mjs | tak | 1447 linii, C5 |
| scripts/investigation.mjs | tak | 2893 linii, C6 |
| scripts/iso-shield.mjs | tak | 217 linii, C6 |
| scripts/key-remnants.mjs | tak | 1432 linii, C6 |
| scripts/level-up.mjs | tak | 1592 linii, C6 |
| scripts/live.mjs | tak | 1255 linii, C6 |
| scripts/lockpick-gm.mjs | tak | 245 linii, C6 |
| scripts/look.mjs | tak | 70 linii, C6 |
| scripts/mask-gm.mjs | tak | 967 linii, C6 |
| scripts/mastermind.mjs | tak | 893 linii, C6 |
| scripts/messenger-app.mjs | tak | 1988 linii, C6 |
| scripts/messenger-gm.mjs | tak | 789 linii, C6 |
| scripts/messenger.mjs | tak | 501 linii, C6 |
| scripts/migrate.mjs | tak | 2027 linii, C6 |
| scripts/module.mjs | tak | 753 linii, C6 |
| scripts/monocub.mjs | tak | 2149 linii, C6 |
| scripts/monokuma.mjs | tak | 435 linii, C6 |
| scripts/motion.mjs | tak | 571 linii, C6 |
| scripts/motives-ui.mjs | tak | 496 linii, C6 |
| scripts/motives.mjs | tak | 603 linii, C6 |
| scripts/movement-audit.mjs | tak | 516 linii, C6 |
| scripts/movement.mjs | tak | 4199 linii, C7 |
| scripts/murder-music.mjs | tak | 389 linii, C7 |
| scripts/murder-rules.mjs | tak | 5254 linii, C7 |
| scripts/murder-ui.mjs | tak | 1083 linii, C7 |
| scripts/murder.mjs | tak | 41 linii, C7 |
| scripts/music-play.mjs | tak | 1339 linii, C7 |
| scripts/music-states.mjs | tak | 445 linii, C7 |
| scripts/music.mjs | tak | 211 linii, C7 |
| scripts/narrow.mjs | tak | 433 linii, C7 |
| scripts/no-scrolling-text.mjs | tak | 116 linii, C7 |
| scripts/notice-centre.mjs | tak | 89 linii, C7 |
| scripts/notice-history-app.mjs | tak | 647 linii, C7 |
| scripts/notice-history.mjs | tak | 1325 linii, C7 |
| scripts/observe.mjs | tak | 1877 linii, C7 |
| scripts/open-cost.mjs | tak | 330 linii, C7 |
| scripts/overflow.mjs | tak | 1381 linii, C7 |
| scripts/own-ring.mjs | tak | 482 linii, C7 |
| scripts/palm.mjs | tak | 1074 linii, C7 |
| scripts/passages-gm.mjs | tak | 3398 linii, C8 |
| scripts/passages-tab.mjs | tak | 429 linii, C8 |
| scripts/passages.mjs | tak | 655 linii, C8 |
| scripts/patches.mjs | tak | 1657 linii, C8 |
| scripts/perf-counters.mjs | tak | 153 linii, C8 |
| scripts/perf-timings.mjs | tak | 76 linii, C8 |
| scripts/pick-receipt.mjs | tak | 91 linii, C8 |
| scripts/player-status.mjs | tak | 684 linii, C8 |
| scripts/popup.mjs | tak | 1507 linii, C8 |
| scripts/pre-session-note.mjs | tak | 483 linii, C8 |
| scripts/price.mjs | tak | 431 linii, C8 |
| scripts/private-rolls.mjs | tak | 2078 linii, C8 |
| scripts/projects-map.mjs | tak | 1032 linii, C8 |
| scripts/projects-secrecy.mjs | tak | 737 linii, C8 |
| scripts/projects-seen.mjs | tak | 406 linii, C8 |
| scripts/projects-tray.mjs | tak | 546 linii, C8 |
| scripts/projects-ui.mjs | tak | 1878 linii, C8 |
| scripts/projects.mjs | tak | 3034 linii, C8 |
| scripts/relay-guard.mjs | tak | 1287 linii, C8 |
| scripts/remnant-ghosts.mjs | tak | 60 linii, C8 |
| scripts/remnant-icons.mjs | tak | 261 linii, C8 |
| scripts/remnant-ring.mjs | tak | 880 linii, C9 |
| scripts/remnants.mjs | tak | 3552 linii, C9 |
| scripts/repair-window.mjs | tak | 254 linii, C9 |
| scripts/requirements.mjs | tak | 419 linii, C9 |
| scripts/reroll-receipts.mjs | tak | 174 linii, C9 |
| scripts/reroll.mjs | tak | 2197 linii, C9 |
| scripts/resource-guard.mjs | tak | 371 linii, C9 |
| scripts/resources.mjs | tak | 111 linii, C9 |
| scripts/rest.mjs | tak | 549 linii, C9 |
| scripts/roll-dialog.mjs | tak | 1362 linii, C9 |
| scripts/roll-draw.mjs | tak | 3221 linii, C9 |
| scripts/roll-marks.mjs | tak | 87 linii, C9 |
| scripts/room-setup.mjs | tak | 1644 linii, C9 |
| scripts/room-tile.mjs | tak | 794 linii, C9 |
| scripts/rooms.mjs | tak | 670 linii, C9 |
| scripts/rules.mjs | tak | 692 linii, C9 |
| scripts/safeword.mjs | tak | 508 linii, C9 |
| scripts/search-tokens.mjs | tak | 1110 linii, C9 |
| scripts/season-exceptions.mjs | tak | 189 linii, C9 |
| scripts/season-reset.mjs | tak | 169 linii, C9 |
| scripts/season-setup.mjs | tak | 1914 linii, C9 |
| scripts/season-wipe.mjs | tak | 1012 linii, C10 |
| scripts/secret.mjs | tak | 1929 linii, C10 |
| scripts/selection.mjs | tak | 101 linii, C10 |
| scripts/sequence.mjs | tak | 1305 linii, C10 |
| scripts/settings-window.mjs | tak | 612 linii, C10 |
| scripts/settings.mjs | tak | 4918 linii, C10 |
| scripts/sfx-play.mjs | tak | 857 linii, C10 |
| scripts/sfx.mjs | tak | 909 linii, C10 |
| scripts/sheet-actions.mjs | tak | 1572 linii, C10 |
| scripts/sheet-audit.mjs | tak | 3407 linii, C10 |
| scripts/sheet-fit.mjs | tak | 464 linii, C10 |
| scripts/sheet-header.mjs | tak | 1038 linii, C10 |
| scripts/sheet-inventory.mjs | tak | 1138 linii, C10 |
| scripts/sheet-item.mjs | tak | 434 linii, C10 |
| scripts/sheet-mode.mjs | tak | 156 linii, C10 |
| scripts/sheet-repaint.mjs | tak | 395 linii, C10 |
| scripts/sheet-sidebar.mjs | tak | 1264 linii, C11 |
| scripts/sheet.mjs | tak | 302 linii, C11 |
| scripts/sound-panel.mjs | tak | 535 linii, C11 |
| scripts/spectator-dead.mjs | tak | 523 linii, C11 |
| scripts/spectator-ui.mjs | tak | 193 linii, C11 |
| scripts/spectator.mjs | tak | 144 linii, C11 |
| scripts/stacking.mjs | tak | 149 linii, C11 |
| scripts/stash-reach.mjs | tak | 902 linii, C11 |
| scripts/stat-glyphs.mjs | tak | 64 linii, C11 |
| scripts/state-check.mjs | tak | 118 linii, C11 |
| scripts/states.mjs | tak | 673 linii, C11 |
| scripts/steps.mjs | tak | 150 linii, C11 |
| scripts/style-snapshot.mjs | tak | 202 linii, C11 |
| scripts/sync.mjs | tak | 646 linii, C11 |
| scripts/tables-editor.mjs | tak | 1699 linii, C11 |
| scripts/tables-entries.mjs | tak | 250 linii, C11 |
| scripts/tables-pools.mjs | tak | 1209 linii, C11 |
| scripts/tables.mjs | tak | 28 linii, C11 |
| scripts/tail-gm.mjs | tak | 181 linii, C11 |
| scripts/tests-css.mjs | tak | 1046 linii, C11 |
| scripts/tests-flows.mjs | tak | 506 linii, C11 |
| scripts/tests-glyphs.mjs | tak | 1497 linii, C11 |
| scripts/tests-grid.mjs | tak | 1741 linii, C11 |
| scripts/tests-kit.mjs | tak | 3234 linii, C11 |
| scripts/tests-lint.mjs | tak | 677 linii, C11 |
| scripts/tests-text.mjs | tak | 4263 linii, C12 |
| scripts/tests-tips.mjs | tak | 132 linii, C12 |
| scripts/tests-windows.mjs | tak | 549 linii, C12 |
| scripts/tests.mjs | tak | 721 linii, C12 |
| scripts/timed-effects.mjs | tak | 444 linii, C12 |
| scripts/token-hud.mjs | tak | 187 linii, C12 |
| scripts/trait-ruling.mjs | tak | 432 linii, C12 |
| scripts/transitions.mjs | tak | 262 linii, C12 |
| scripts/traps.mjs | tak | 1201 linii, C12 |
| scripts/trial-floor-ui.mjs | tak | 2179 linii, C12 |
| scripts/trial-floor.mjs | tak | 2022 linii, C12 |
| scripts/trial-modes.mjs | tak | 492 linii, C12 |
| scripts/trial-progress.mjs | tak | 804 linii, C12 |
| scripts/trial-prompt.mjs | tak | 419 linii, C12 |
| scripts/trial-scene.mjs | tak | 1807 linii, C12 |
| scripts/trial-speakers.mjs | tak | 284 linii, C12 |
| scripts/trial-zones-ui.mjs | tak | 843 linii, C12 |
| scripts/trial-zones.mjs | tak | 441 linii, C12 |
| scripts/trial.mjs | tak | 1877 linii, C12 |
| scripts/truth-bullets.mjs | tak | 2254 linii, C13 |
| scripts/ui-columns.mjs | tak | 68 linii, C13 |
| scripts/ui-hold.mjs | tak | 56 linii, C13 |
| scripts/ui-kit.mjs | tak | 1620 linii, C13 |
| scripts/undo-confirm.mjs | tak | 43 linii, C13 |
| scripts/use-items.mjs | tak | 1132 linii, C13 |
| scripts/user-match.mjs | tak | 311 linii, C13 |
| scripts/utils.mjs | tak | 1585 linii, C13 |
| scripts/vault-store.mjs | tak | 1695 linii, C13 |
| scripts/vault.mjs | tak | 41 linii, C13 |
| scripts/verdict-claim.mjs | tak | 48 linii, C13 |
| scripts/verdict-skips.mjs | tak | 66 linii, C13 |
| scripts/verdict.mjs | tak | 1510 linii, C13 |
| scripts/visibility.mjs | tak | 1438 linii, C13 |
| scripts/voice-client.mjs | tak | 993 linii, C13 |
| scripts/voice-panel.mjs | tak | 249 linii, C13 |
| scripts/voice-tile.mjs | tak | 2270 linii, C13 |
| scripts/voice.mjs | tak | 2854 linii, C13 |
| scripts/vote-gone.mjs | tak | 37 linii, C13 |
| scripts/vote.mjs | tak | 1231 linii, C13 |
| scripts/watch-gm.mjs | tak | 202 linii, C13 |
| scripts/window-scale.mjs | tak | 221 linii, C13 |
| scripts/windows.mjs | tak | 97 linii, C13 |
| scripts/world-secrets.mjs | tak | 515 linii, C13 |
| scripts/zone-geometry.mjs | tak | 175 linii, C13 |
| scripts/zone-machine.mjs | tak | 437 linii, C13 |
| scripts/tests-tier0.mjs | nie | 28011 linii; ciała testów, poza zakresem drugiego przejścia ze względu na koszt (limit konta); komentarze o tym, co test sprawdza, częściowo pokrywa rejestr R |
| scripts/tests-tier1.mjs | nie | 75526 linii; ciała testów, poza zakresem drugiego przejścia ze względu na koszt (limit konta); komentarze o tym, co test sprawdza, częściowo pokrywa rejestr R |
| scripts/tests-tier2.mjs | nie | 124207 linii; ciała testów, poza zakresem drugiego przejścia ze względu na koszt (limit konta); komentarze o tym, co test sprawdza, częściowo pokrywa rejestr R |

## Czego nie sprawdzono

- Pliki testów tier0, tier1 i tier2 (razem ok. 228 tys. linii): ich komentarzy nie czytano.
- Starsze klucze lang/ (sprzed 1.2.130) czytane tylko tam, gdzie cytuje je handbook albo dotyka ich lint.
- Nic nie działało na prawdziwym Foundry ani przy stole.
