# Audyt 1.2.130 - game design

Audyt game designu modułu Danganronpa RPG 1.2.130 (main, 18aa599c). Tylko odczyt modułu; jedyne pliki tego audytu to
ten raport, `DESIGN.json` i `design-sim.mjs` (model Monte Carlo zasad z handbooków, nie kod modułu:
`node docs/dev/v2/audit-130/design-sim.mjs`). Dwa przejścia: pierwsze wyrywkowe (GD-01..GD-19), drugie w całości na
prośbę właściciela (GD-20..GD-45 i dopiski "Drugie przejście" przy starych ID); co przeczytano w całości, mówi tabela
"Pokrycie". W drugim przejściu źródła czytało równolegle 9 agentów; każde znalezisko, które weszło do raportu z wagą
major albo z dowodem z kodu, sprawdziłem sam w pliku i linii, które podaje. Pewność: **wysoka** = przeczytane w zasadach albo kodzie; **średnia** = rachunek na założeniach
(statystyki postaci, strategia graczy); **niska** = opinia projektowa bez danych. Żadna liczba tu nie pochodzi ze stołu
z ludźmi, bo takiego pomiaru nie ma (GD-01).

## Podsumowanie

Moduł ma spójny i dobrze uzasadniony szkielet liczbowy: prawie każda stała w `config.mjs` ma zapisany powód, a pętla
Daily Life - Eclipse - morderstwo - Investigation - Class Trial jest kompletna i wierna gatunkowi, z mocną agencją ofiary
i świadków w incydencie oraz bogatym zestawem trybów rozprawy. Najsłabsze miejsca nie są w kodzie, tylko w bodźcach i
progach: po 1.2.130 gra nie daje graczowi żadnego mechanicznego powodu, żeby zabić (stary motyw "powód do zabójstwa"
zniknął, nowy Monokuma Motive nagradza współpracę), a próg skazania (ponad połowa wydanych kart, remis i brak większości
to zły werdykt) mocno sprzyja zabójcy, gdy w kręgu zostaje 2-4 podejrzanych. Pułapka, klasyczna droga gatunku, według
modelu zabija w około 24-43% prób wobec 62-77% przy Direct Murder. Nowy system celów działa jako bramka całej klasy:
jeden niezaliczony albo wciąż trwający Monokuma Motive odbiera wszystkim Level Up za cele. Obciążenie GM-a jest duże
(handbook GM-a ma 92,8 tys. słów, ręcznie pisane cele i Key Remnanty, opis każdego znaleziska). Całość balansu oparta
jest na symulacji sezonu (E18), a D2-14 wyłącza sesje z ludźmi przed 2.0, więc tempo i ekonomia są niezmierzone przy
stole. Drugie przejście dodało dwa major: zgoda GM-a na Direct Murder w Eclipse nie wie, kto będzie ofiarą (ofiarą jest
każdy, kto zostanie z zabójcą sam, także ktoś, kto się nie zgodził), a Calle z przewagą i utrudnieniem kumulują się bez
limitu na cel, wbrew tekstowi handbooka o Support. Pozostałe nowe znaleziska to głównie niespójności tekstu z kodem,
mechaniki bez skutku (Findings, strefy rozprawy, skala Key Remnantów) i luki w broszurze. Liczby w config.mjs i w
handbookach zgadzają się (około 60 pozycji sprawdzonych przez agentów, plus porównanie PL i EN skryptem: 3938 par
linii, żadnej różnicy liczby). Znaleziska: 0 blocker, 8 major, 29 minor, 8 nit.

## Pokrycie

| Źródło | Przeczytane w całości | Uwagi |
| --- | --- | --- |
| `docs/handbooks/player-brochure.en.md` | tak | ja |
| `docs/handbooks/player-brochure.pl.md` | tak | agent; liczby porównane z EN skryptem linia po linii |
| `docs/handbooks/player-handbook.en.md` (1252 linie) | tak | ja |
| `docs/handbooks/player-handbook.pl.md` | tak | agent; liczby porównane z EN skryptem linia po linii |
| `docs/handbooks/gm-handbook.en.md` (2577 linii) | tak | trzech agentów: 1-1005, 1001-1752, 1753-2577; ja sekcje 7, 8, 12.5, 13, 15 |
| `docs/handbooks/gm-handbook.pl.md` | nie | liczby porównane z EN skryptem w całości (2577 par linii, 20 linii z różnicą zapisu, żadnej różnicy liczby; brak odsyłacza "section 14.1" w linii 391); zdania nie czytane |
| `scripts/config.mjs` (5954 linie) | tak, z wyjątkami | dwóch agentów; FLAGS (68-289) pobieżnie, wiersze SFX_EVENTS (5400-5819) nie |
| `scripts/murder-rules.mjs`, `traps.mjs`, `cleanup.mjs` | tak | agent |
| `scripts/investigation.mjs`, `key-remnants.mjs`, `vote.mjs`, `verdict.mjs`, `trial-progress.mjs`, `trial-modes.mjs`, `trial-zones.mjs` | tak | agent |
| `scripts/trial.mjs`, `trial-floor.mjs` | nie | części z regułami (Present, Objection, ceny, tryby) |
| `scripts/rules.mjs`, `price.mjs`, `actions.mjs`, `motives.mjs` | tak | agent |
| `scripts/overflow.mjs`, `despair.mjs`, `call-effects.mjs` | tak (kod), komentarze częściowo | agent |
| `scripts/level-up.mjs` | nie | bez 1365-1592 (migracja starych Level Upów) |
| `scripts/monocub.mjs`, `clock.mjs`, `eclipse.mjs`, `motives-ui.mjs` | nie | części z regułami; osąd Direct Murder w eclipse.mjs (745-775, 928-940, 1096-1112) czytałem sam |
| `scripts/incident-store.mjs`, `zone-machine.mjs`, `rest.mjs`, `roll-dialog.mjs`, `action-murder.mjs` | nie | punktowo, pod konkretne pytania |
| `scripts/trial-scene.mjs`, `trial-zones-ui.mjs`, `trial-floor-ui.mjs`, `trial-prompt.mjs` | nie | UI, poza zakresem |
| `docs/dev/v2/DECISIONS.md` (D2-01..D2-33) | tak | ja; ocena w sekcji "Decyzje" |
| `docs/dev/v2/SPEC-MOTIVES.md`, `TRIAGE-3.md` | tak | ja |
| `docs/dev/v2/LINE-T1..T5-REPORT.md` | tylko sekcje pytań do właściciela | wszystkie pytania sklasyfikowane w sekcji "Pytania do właściciela" |
| `docs/dev/v2/F1-*.md`, `F1-blind-*.md` | nie | ich pozycje streszcza TRIAGE-3 (przeczytany w całości) i plan; same pliki nie czytane |
| `docs/glossary.json` | nie | tylko wpisy sprawdzane przy terminologii PL |

## Zalety

1. **Liczby mają zapisane powody.** Np. koszt nieudanego Observe 1 Sanity, bo przy 2 "gracze przestają patrzeć"
   (`config.mjs:1308-1320`); New Rule 9 zamiast 12, bo przy 12 "kupione zero razy" (`config.mjs:3062`); próg Overflow 20
   z rachunkiem spill na porę dnia (`config.mjs:2709-2737`). Następny projektant wie, co ruszać i dlaczego.
2. **Ryzyko i nagroda w jednej liczbie.** Dynamic Action z odwróconą skalą (łatwiej - głośniejszy Remnant,
   player-handbook 4), Search broni zostawia Prep Remnant tym głośniejszy, im lepsze znalezisko, a drabiny Observe i
   Analyze są skrzyżowane (Faint trudny do zauważenia, łatwy do odczytania; Prep odwrotnie, player-handbook 8).
3. **Agencja ofiary i świadków w incydencie.** Ofiara zaczyna, ma Leave a Clue (12), Secure a Trace (15, Reinforced),
   Self-Defense, Survive i Role Reversal; trzecia osoba ma cztery różne wybory (Escape Together, Double Role Reversal,
   Partners in Crime, Averted Eyes), a czwarta przerywa incydent. Nawet ginąca ofiara może zostawić klasie dowód.
4. **Morderstwo zasila śledztwo.** Jakość rzutu otwarcia ustala liczbę Key Remnantów (5/4/3, `config.mjs` MURDER_OPENING),
   nieznalezione klucze kosztują Despair (3 za brak poniżej czterech, na każdego Monokumę), a sprzątanie w Stage 6 płaci
   się Sanity, której brak daje publiczną plakietkę Breakdown: limit sprzątania jest jednocześnie wskazówką dla klasy.
5. **Narzędzia dedukcji w Daily Life.** Listen, Echoes, Tail Someone, Keep Watch, Hide, Shut the Door, Pick the Lock i
   Force the Door dają informację i kontrinformację bez GM-a w większości przypadków.
6. **Class Trial wierny gatunkowi.** Nonstop Debate z OBJECTION!, Testimony, Panic Round, Closing Argument, Straw Poll,
   Logic Dive, Scrum Debate; Present za darmo, dziennik dowodów, Findings, tajne głosowanie, egzekucja na końcu rozprawy.
7. **Zmarli mają co robić.** Widz z widokiem mapy i kanałem zmarłych, Monocub z Confusion, Tinker, Redeem, Ask for Hope i
   Ghost Bet, Bribe od żywych, reguła Monocuba i "crime witness" ograniczające przecieki.
8. **Narzędzia bezpieczeństwa.** Zgoda gracza ofiary na Direct Murder, notatka przed sesją z granicami, safeword z
   anonimową kartą, "nic poza morderstwem nie zabija za zero Health" (player-handbook 1).
9. **Overflow zamienia zmarnowany Despair w presję.** Jedno losowe zaciemnienie z puli wybranej przez GM-a, z
   podłogami (nigdy poniżej 1 akcji, 1 przejścia, 1 Search Tokena), opróżniane werdyktem.
10. **Uczciwość rzutów.** Kości rzuca główny GM, a modyfikatory to lista GM-ów (model zaufania D2): w grze z ukrytą rolą
    gracz z konsolą nie podrobi wyniku. To rzadkie w modułach VTT i ważne dla gry społecznej.
11. **Onboarding gracza.** Broszura ma 2,2 tys. słów ("about six printed pages"); okno akcji pokazuje koszt, statystyki,
    progi i koszt Sanity; znaczek GM mówi, które akcje czekają na człowieka; okno rzutu jest zablokowane.
12. **Cele graczy są tajne naprawdę.** Magazyn GM-ów i prywatna kopia właściciela, nic w danych świata
    (`motives.mjs:23-31`), a cała mechanika jest opcjonalna jednym ustawieniem.

13. **Liczby configu i handbooków są zgodne.** Około 60 progów, cen, limitów i czasów sprawdzonych krzyżowo bez
    niezgodności liczby (drugie przejście); handbooki PL i EN nie różnią się żadną liczbą w 3938 parach linii.
14. **Dług Despair i limity Monocuba po stronie GM-a.** Zamiana Despair na Hope jest spłacana przy następnej porze, więc
    stół nie połączy Hope z ubytkiem puli (`despair.mjs:565-700`); limit ruchów Monocuba liczy wszystkich Monocubów razem,
    także nieudane ruchy (`monocub.mjs:1297-1316`).
15. **Głosowanie tajne i sprawdzane na GM-ie.** Jedna karta na osobę, kandydaci liczeni po stronie GM-a
    (`vote.mjs:188-229`), opłata Key Remnant raz na rozdział, odporna na podwójne kliknięcie (`key-remnants.mjs:782-841`).

## Znaleziska wg wagi

### Major

**GD-01. Balans 2.0 nie był sprawdzony z ludźmi przy stole.** (meta, pewność wysoka, wymaga stołu)
- Dowód: D2-14 "Sesje z ludźmi nie są etapem przed 2.0", kryterium "2 czyste sesje" usunięte. Liczby w `config.mjs`
  odwołują się do "the E18 season run", która jest symulacją ("The simulation measured...", `config.mjs:1308-1312`;
  "The simulation walked into this", `config.mjs:4737`). Testy na Forge (S0-S8) mierzą działanie, nie zabawę.
- Skutek: tempo pory dnia (30 min), rozprawa (270 min dla 16 graczy), ekonomia Hope i Despair, częstość morderstw i
  trafność werdyktów są nieznane. Znaleziska GD-02, GD-03, GD-06 są właśnie takimi miejscami, gdzie model może się mylić
  w obie strony.
- Rekomendacja: przed albo tuż po 2.0 jedna pełna rozdziałowa kampania testowa (5 sesji) z zapisem: liczba rzutów i
  Despair na porę dnia, czas rozprawy, wynik głosowania, czy padło morderstwo i dlaczego. CLAUDE.md "Measure, then say"
  dotyczy też balansu.

**GD-02. Brak mechanicznego bodźca do zabójstwa po usunięciu starego motywu.** (pętla i gatunek, pewność średnia, opinia)
- Dowód: `config.mjs:3044-3046` "Until 2.0 this was 'Motive', the guide's p. 16: a roleplay reason to kill ... The owner
  retired it (D2-24 #9)". SPEC-MOTIVES: Monokuma Motive "zawsze dotyczy współpracy"; Personal Motive może szkodzić, ale
  lista przykładów nie zawiera zabójstwa. Nagroda zabójcy przy złym werdykcie: Reinforced Level Up (3 picks, czeka na
  następny Level Up klasy) i jedna nowa zasada; przy dobrym werdykcie postać ginie. Rozdział zakłada morderstwo
  ("the third usually carries the murder", "The GM may stretch a chapter when no murder has happened yet").
- Rachunek: gracz-zabójca ryzykuje postać za 3 punkty rozwoju, które dostanie dopiero przy następnym dobrym werdykcie.
  W gatunku motyw Monokumy jest presją na zabójstwo; teraz Monokuma płaci 6 Despair (połowę puli 12), żeby dać
  wszystkim po 3 Hope.
- Skutek: częstość morderstw zależy w całości od ochotników z notatki przed sesją. Przy ostrożnym stole rozdziały mogą
  się wydłużać bez incydentu, a wtedy Investigation i Class Trial, najmocniejsze części modułu, nie dzieją się.
- Rekomendacja: dać Monokumie z powrotem narzędzie presji, np. drugi Despair Call "Motive to kill" obok Monokuma Motive
  (pytanie 9 w SPEC-MOTIVES miało tę opcję), albo jawny mechaniczny zysk Blackened (np. Reinforced Level Up od razu, w
  tajemnicy, albo "graduation" jako cel). To decyzja właściciela; warto ją podjąć świadomie.

**GD-03. Próg skazania strukturalnie sprzyja zabójcy.** (rozprawa, pewność średnia; reguła wysoka, liczby z modelu)
- Dowód: "A conviction needs more than half of the ballots issued ... A tie counts as a wrong vote unless the table
  settles it" (player-handbook 12; gm-handbook 15 "floor of half plus one"); karta niezwrócona liczy się do wydanych
  (TRIAL-06, LINE-T3 P1: tylko ostrzeżenie); KEY_REMNANTS `suspectRange: [2, 4]`; okno werdyktu po braku większości
  otwiera się na "Nobody is executed".
- Rachunek (`design-sim.mjs`, 15 kart, 3 podejrzanych, zabójca głosuje na kozła ofiarnego, niewinni trafiają z
  prawdopodobieństwem p, reszta rozkłada się równo): p = 0,5: skazanie 39% (przy zwykłej większości głosów, czyli
  pluralności, 68%); p = 0,6: 69% (88%); 2 nieobecnych przy p = 0,6: 44%. Przy 8 kartach i p = 0,6: 42%.
- Skutek: zabójca wygrywa często bez przekonania klasy, wystarczy rozproszyć głosy. Do tego zły werdykt bez większości
  może skończyć się bez egzekucji, a Blackened i tak dostaje nagrodę: zła rozprawa jest dla klasy tania (wypełnione
  pule i nowa zasada), dobra dla zabójcy jest śmiercią.
- Rekomendacja: rozważyć większość głosów oddanych zamiast wydanych, albo pluralność z dogrywką między dwoma
  najwyżej; co najmniej w konsoli podpowiedzieć "Start the vote over" przy braku większości, zamiast zostawiać to stołowi.

**GD-04. Nieudane otwarcie i tak zdradza ofierze, kto próbował.** (morderstwo, pewność średnio-wysoka, wymaga stołu)
- Dowód: Direct Murder trzyma się tylko, gdy przy świetle zabójca jest "alone with exactly one other person"
  (player-handbook 4). D2-10: powiadomienie ofiary "nie mówi, kto próbował"; D2-28 przeniosło rzut przed świt, a
  `eclipse.mjs:465-469` i gm-handbook 12.5 twierdzą: "the map by day tells nobody who tried". Przy porażce "nothing
  happens on the map" - token zabójcy zostaje w pokoju ofiary.
- Scenariusz: Noc, Kira deklaruje Direct Murder na Mio, oboje sami w pokoju. Rzut otwarcia 7, porażka. Światła wracają:
  Mio widzi w pokoju jedną osobę, Kirę, i dostaje "Someone tried to kill you, and failed." Wniosek jest natychmiastowy.
- Skutek: decyzja D2-10 nie jest spełniona w praktycznie każdym przypadku, a zdanie handbooka GM-a jest fałszywe.
  Częstość niska (porażka otwarcia ~5-9% przy statystyce +1/+2), ale skutek dla zabójcy duży: ujawniony bez ciała.
- Rekomendacja: albo przyjąć to świadomie i poprawić zdanie w handbookach, albo przy porażce przesunąć token zabójcy
  (np. do pokoju, z którego wszedł) przed zapaleniem świateł, albo nie mówić ofierze o próbie, gdy w pokoju byli sami.

**GD-05. Pułapka rzadko zabija.** (morderstwo, pewność średnia, wymaga stołu)
- Dowód: ofiara pułapki rzuca Eye/Head przeciw 20 (każdy sukces: pułapka się nie zamyka); w incydencie jest sama, ma
  przewagę na każdym rzucie, każda tura jest jej, drenaż 2 na turę od drugiej (gm-handbook 13.1-13.2). Okno GM-a nazywa
  to "losing double". Koszt pułapki: dwa tajne projekty, 7-10 postępu (player-handbook 9).
- Rachunek (`design-sim.mjs`, ofiara: Self-Defense z Hope, potem Survive, oba 18 z przewagą; ginie przy pustym Health i
  Sanity): ofiara +1: zauważa 21%, przeżywa incydent 48%, ginie 31%; ofiara +2: 25% / 51% / 24%; ofiara 0: 17% / 45% / 38%. Gdy budowniczy ma Body i Leg +1 lub więcej (ukryta obrona, +1 do Self-Defense i Survive, gm-handbook 13.2): ginie 29-43%.
  Direct Murder w tym samym modelu (zabójca +2, broń Tier 2, ofiara +1): ginie 75%, Survive 7%, Role Reversal 18%;
  ofiara z bronią: ginie 62%.
- Skutek: droga, która w gatunku jest typowa (pułapka, morderstwo bez konfrontacji), daje mniej niż 1 do 3 szansy przy
  większym koszcie i ryzyku Remnantów. Gracze szybko się tego nauczą i pułapki przestaną się pojawiać.
- Rekomendacja: zdecydować, czy to zamierzone. Jeśli nie: bez przewagi na rzutach kryzysu w pułapce, albo próg Survive
  zależny od skali projektu, albo drenaż 2 od pierwszej tury. Policzyć ponownie po zmianie.
- Drugie przejście: każda praca nad projektem morderstwa zostawia Remnant przez Hide the Traces (player-handbook 9,
  `config.mjs` INDIRECT_MURDER `hideTraces`). Przy Shadow 0 to 35% Obvious i 40% Evident na rzut, więc 4-8 prac budowy daje
  kilka łatwych śladów w pokoju pułapki. Pułapka jest więc zarazem mniej skuteczna i łatwiejsza do wyśledzenia niż
  Direct Murder.

**GD-06. Obciążenie GM-a rośnie liniowo z liczbą graczy i przy 16 osobach jest bardzo wysokie.** (GM, pewność średnia)
- Dowód: na rozdział GM pisze ręcznie Personal i Relationship Motive każdemu uczniowi, "bez gotowych wzorów"
  (SPEC-MOTIVES), i weryfikuje każde zgłoszenie; po morderstwie projektuje 3-5 Key Remnantów, autopsję, klasyfikuje
  Faint Prep; opisuje każdy znaleziony, jeszcze nieopisany Remnant ("you are told the GM is describing it", player-handbook
  11); rozstrzyga statystykę każdej akcji kryzysu z kilkoma statystykami, każdego Tail, Search na innej statystyce niż Eye,
  Talent, Dynamic, Observe Focus/Examine, projekty, reshape. Handbook GM-a: 92 800 słów (EN), handbook gracza 31 600.
- Rachunek: 16 graczy daje 32 ręcznie pisane cele na rozdział, plus ich zgłoszenia; D2-29 sprawia, że zapomniany cel
  odbiera uczniowi Level Up (GD-07).
- Skutek: przy jednym GM-ie kolejka decyzji staje się wąskim gardłem tempa (pora dnia ma 30 min). Gra wymaga
  w praktyce 2+ GM-ów, co handbook mówi ("shaped for at least two GMs"), ale moduł "works with one".
- Rekomendacja: w handbooku GM-a jedna strona "minimalny zestaw na pierwszą sesję" i jawna rekomendacja liczby GM-ów na
  liczbę graczy; dla celów opcja "bez Personal/Relationship" przy włączonym Monokuma Motive, albo cel "nie nadany" liczony
  jako neutralny.

**GD-20. Zgoda GM-a na Direct Murder w Eclipse nie wie, kto będzie ofiarą.** (morderstwo / bezpieczeństwo i zgoda, pewność średnia)
- Dowód: scripts/eclipse.mjs:747-770 (askGmToAllow), 1104-1112; scripts/action-murder.mjs:370-420; player-handbook.en.md 4 (Direct Murder). Deklaracja w Eclipse nie wskazuje ofiary: karta GM-a niesie zabójcę, jego notatkę i pokój, przyciski 'Allow: Body/Hand' i 'Refuse' (eclipse.mjs:747-770). Przy świetle ofiarą jest ten, kto stoi z zabójcą sam (`present !== 1` -> brak incydentu; inaczej `victimId` tej jednej osoby). Gdy GM zezwolił już w trakcie Eclipse, światła nie pytają drugi raz: `parked.approved === true ? parked.trait : await askAtTheLights(...)` (eclipse.mjs:1108-1112). Handbook: Direct Murder wymaga zgody gracza ofiary.
- Scenariusz albo rachunek: Noc: Kira (zgoda Mio w notatkach) deklaruje Direct Murder w pokoju muzycznym; GM klika 'Allow: Hand' od razu. Mio idzie gdzie indziej, a do pokoju muzycznego wchodzi sam Ren, który w notatce odmówił śmierci. Przy świetle otwarcie rzuca się na Rena bez pytania GM-a.
- Skutek: Ofiarą może zostać gracz bez zgody; jedyną zaporą jest to, że GM nie zezwoli przed światłami albo zamknie incydent po otwarciu, gdy Ren już wie, że ktoś na niego ruszył.
- Rekomendacja: Zezwolenie z Eclipse traktować jako warunkowe: przy świetle zawsze pokazać GM-owi nazwisko ofiary (albo pytać, gdy to nie osoba z notatki), albo pozwolić zabójcy wskazać ofiarę przy deklaracji i odrzucić otwarcie, gdy ktoś inny został z nim sam.

**GD-21. Calle z przewagą i utrudnieniem kumulują się bez limitu na cel, wbrew handbookowi.** (ekonomia Calli / uczciwość, pewność wysoka, wymaga stołu)
- Dowód: scripts/call-effects.mjs:186-195, 258-264 (alreadyArmed), 900-930 (refusalBeforePaying); scripts/roll-dialog.mjs:1082 (ADVANTAGE_CAP 3); player-handbook.en.md 5 (Support); config.mjs:2473. Handbook i config: 'A student who already holds an unused Support cannot get another, and you keep your Hope.' Kod: jedyna kontrola drugiej kopii to `alreadyArmed`, które dla przewagi i utrudnienia zwraca false ('advantage and disadvantage add up on the dice'); test tier 2 nazywa to zamierzonym ('those are meant to stack'). Limit to 3 kości. Despair Calls nie mają limitu na cel ani na porę (Monocub ma 1 na porę i 2 na dzień). Uzbrojone Calle nie wygasają z porą dnia (czyści je tylko użycie albo reset sezonu).
- Scenariusz albo rachunek: Investigation: dwóch kolegów daje śledczemu 2x Support, on dokłada Talent - 3 kości przewagi na Analyze. Albo odwrotnie: Monokuma kładzie 3x Obstacle (3 Despair) na Analyze kluczowego bulletu, porażka blokuje go do końca rozdziału. 3x Paranoia (6 Despair) to Breakdown bez rzutu; po złym werdykcie każda pula ma 12.
- Skutek: Tekst gracza obiecuje blokadę, której nie ma; wynik ważnych rzutów zależy od liczby przyjaciół w pokoju albo od woli Monokumy, a GM w roli antagonisty nie ma żadnego hamulca poza własną dyscypliną.
- Rekomendacja: Zdecydować i ujednolicić: albo 1 Support (i 1 Call kostkowy danego rodzaju) na cel, albo poprawić handbooki na 'przewaga z różnych źródeł sumuje się do 3 kości'. Dla Despair Calls limit na cel na porę dnia jak u Monocubów albo zasada w handbooku GM-a. Rozważyć wygaszanie uzbrojonych Calli z końcem pory dnia.

### Minor

**GD-07. Monokuma Motive jako bramka całej klasy, z odwróconym bodźcem dla GM-a.** (cele, pewność wysoka)
- Dowód: `motives.mjs:448-455` `levelUpReading`: zaznaczony tylko, gdy oba prywatne cele są "done" i
  `done === total` dla wszystkich Monokuma Motive rozdziału; trwający przy werdykcie liczy się jako niezaliczony (LINE-T5
  pytanie 4); uczeń bez nadanego celu "nie ma kompletu" (D2-29).
- Scenariusz: Monokuma daje "ukończcie projekt w bibliotece", a jeden uczeń ma tajny Personal Motive "sabotuj projekt".
  Jeśli sabotuje i projekt nie powstanie, nikt nie ma Level Upu za cele, łącznie z nim. Jeśli nie sabotuje, jego Personal
  Motive nie jest zaliczony. Szkodliwy cel osobisty sprzeczny z Monokuma Motive jest dla Level Upu przegrany zawsze.
- Bodziec GM-a: Monokuma Motive kosztuje 6 Despair, daje graczom Hope i dokłada próg do Level Upu. GM, który żadnego nie
  ogłosi, ułatwia klasie Level Up.
- Rekomendacja: trwający przy werdykcie Monokuma Motive wyłączyć z liczenia zamiast liczyć jako porażkę; w handbooku GM-a
  zdanie o konflikcie szkodliwego celu osobistego z Monokuma Motive; rozważyć cenę 3 (pytanie T5 8.2).
- Drugie przejście: kurs wymiany jest nietypowy - 6 Despair daje do 48 Hope przy 16 żywych, a każda inna zamiana Despair na
  Hope w module to 1:1 (gm-handbook 7). Kara za niewykonanie jest tylko ręczna ("The module carries out no penalty",
  gm-handbook 6.2).

**GD-08. Level Upy bez limitu statystyki przy stałych progach.** (ekonomia, pewność wysoka co do faktu, średnia co do skutku)
- Dowód: `level-up.mjs:1021-1023` dodaje punkt bez górnej granicy; do 2 Level Upów na rozdział (werdykt + cele), sezon
  ma 6 rozdziałów; progi (Observe do 21, pułapka 20, Self-Defense 18) są stałe.
- Rachunek: Eye z +2 do +6 podnosi Observe ukrytego klucza (15) z 58% do ~83%; ofiara z Leg +6 robi Survive 18 w ~65%.
  Późne rozdziały są łatwiejsze dla śledczych i ofiar, pułapka jeszcze słabsza (GD-05).
- Rekomendacja: limit statystyki (np. +4 albo +5) albo progi rosnące z rozdziałem; zmierzyć w pierwszej kampanii.
- Drugie przejście: opcja "statystyka +1" dominuje nad doświadczeniami (+1 do każdego rzutu i do maksimum Health albo Sanity,
  a doświadczenie działa tylko przez Talent za 1 Hope); Reinforced Level Up kumuluje się przy kolejnych złych werdyktach
  tego samego zabójcy (`level-up.mjs:1139-1186`, przy następnym dobrym werdykcie 1 + 6 wyborów), czego handbook nie mówi.

**GD-09. Nagroda 3 Hope za cel często częściowo przepada.** (cele, pewność średnia)
- Dowód: Hope max 6, bez overflow (D2-24 #3, `motives.mjs:33`); przychód z rzutów ~0,6 Hope na rzut (Hope 46% za 1,
  krytyk 8% za 2). Gracz aktywny trzyma zwykle 3-6 Hope.
- Skutek: nagroda jest głównie symboliczna; realną nagrodą jest Level Up, który zależy od GD-07.
- Rekomendacja: dopuścić nadmiar ponad 6 do końca pory dnia albo zamienić nagrodę na coś trwałego (np. darmowy Talent).
- Drugie przejście: pod zaciemnieniem Overflow "Despair" nagroda może wynieść 0 Hope, a cel i tak staje się "done" i nie da
  się go zaliczyć drugi raz (`motives.mjs:35-36`, `402-416`, `ruleRefusal`); to odpowiedź na pytanie T5 8.5.

**GD-10. Światła czekające na rzut otwarcia (D2-28) mogą zdradzać próbę morderstwa.** (morderstwo, pewność niska, wymaga stołu)
- Dowód: LINE-T1 sekcja 6: "zegar czeka na wynik", GM dostaje linię, gdy nikt nie rzuca. Rzut może czekać na wybór
  statystyki przez GM-a i na gracza.
- Skutek: Eclipse, które trwa wyraźnie dłużej niż zwykle, mówi stołowi "ktoś teraz otwiera morderstwo", szczególnie w
  Nocnym Zaćmieniu. Cały stół czeka bezczynnie.
- Rekomendacja: zmierzyć przy stole czas od "End Eclipse" do świateł z otwarciem i bez; jeśli różnica jest wyraźna,
  dodać krótkie sztuczne opóźnienie do każdego Eclipse albo ograniczyć czas na rzut i rzucać za gracza.

**GD-11. Przecieki przez konsolę są zaakceptowane, a gra jest grą z ukrytą rolą.** (uczciwość, pewność wysoka)
- Dowód: TRIAGE-3 EXP-PL-15 "zostaje" (konsola czyta, kto jest za "?", ukrytą śmierć, Sanity innych); MURDER-16 (aktor
  Widza powstaje przy śmierci); TRIAL-13 (wyciszony mikrofon zmarłego zdradza nieznalezioną śmierć); gm-handbook 13.1
  "A player who reads the browser's console ... can still tell who is behind the '?'".
- Skutek: uczciwość dedukcji zależy od zaufania przy stole; to w porządku, ale gracz o tym nie wie z handbooka gracza.
- Rekomendacja: jedno zdanie w broszurze i handbooku gracza ("konsola przeglądarki pokazuje tajemnice; nie zaglądamy"),
  jako zasada stołu, jak reguła Monocuba.
- Drugie przejście: handbook GM-a sam pisze, że wyciszenie zmarłych na starcie rozprawy jest jawne "on purpose" i zdradza
  śmierć, której nikt nie znalazł (gm-handbook 15, linie 1507 i 1517), co unieważnia "kept death" w chwili otwarcia
  rozprawy; liczba imion na karcie do głosowania to liczba Blackened z rejestru (`vote.mjs:457-460`).

**GD-12. Kolejność D2-22 (Sanity przed Hope) wypycha graczy z rozprawy w Breakdown.** (rozprawa, pewność średnia)
- Dowód: `config.mjs` PRICE_CHAINS: akcja, Sanity, Hope; ostatni znacznik Sanity to Breakdown (D2-29). Plakietka
  Breakdown jest publiczna (player-handbook 1); Breakdown trwa po rozprawie do Meal.
- Skutek: aktywny gracz (2 akcje, potem do 6 Objection/Analyze na Sanity) kończy rozprawę z niedogodnością na każdy rzut
  w następnym Daily Life i z Hope nietkniętym. Wcześniejsza kolejność zużywała Hope, który szybko wraca.
- Rekomendacja: nic nie zmieniać przed pomiarem; w handbookach jedno zdanie, że Breakdown z rozprawy zostaje do odpoczynku.

**GD-13. Relationship Motive, którego druga osoba ginie albo zostaje straconą.** (cele, pewność średnia)
- Dowód: SPEC-MOTIVES: cel "zawsze dotyczy innego gracza" (np. "dopilnować, by ktoś przeżył"); `motives.mjs` nie ma
  obsługi śmierci drugiej osoby (szukane: dead/target w pliku, tylko `holdsMotives` dla posiadacza, linia 85).
- Skutek: ofiara rozdziału albo stracony Blackened odbiera komuś cel bez jego winy; gracz traci Level Up za cele.
- Rekomendacja: w handbooku GM-a zasada: cel związany z osobą, która zginęła, GM ocenia ręcznie albo zastępuje.

**GD-14. Zgoda jest wymagana tylko dla Direct Murder.** (bezpieczeństwo, pewność wysoka co do tekstu)
- Dowód: player-handbook 4 "consented to by the victim's player" dla Direct Murder; dla pułapki i zdrady (betrayal) handbooki
  nie mówią o zgodzie; gm-handbook 13.1 "the victim's player's consent is a table agreement".
- Rekomendacja: jedno zdanie: każda śmierć gracza, także od pułapki i zdrady, wymaga zgody z notatki przed sesją ("open
  to dying").

**GD-15. Maska "?" za dnia i po przeżytym incydencie izoluje zabójcę głosowo.** (morderstwo, pewność średnia, D2-06, D2-12)
- Dowód: D2-12: przy otwarciu poza Eclipse maska zakładana, "choć stół widzi zamianę"; D2-06: po przeżytym incydencie
  maska i cichy pokój głosu do końca pory dnia albo wyjścia z pokoju.
- Skutek: maska za dnia nie ukrywa niczego (pokój widzi zamianę), a kosztuje zabójcę głos; po przeżytym incydencie
  zabójca jest wyłączony z rozmowy w pokoju na resztę pory dnia (~30 min), chyba że wyjdzie albo się ujawni.
- Rekomendacja: w handbooku gracza zdanie wprost, że wyjście z pokoju zdejmuje maskę i przywraca głos.

**GD-16. Mastermind ma narzędzia, ale nie ma celu.** (rola, pewność niska)
- Dowód: gm-handbook 8: kryjówka z widokiem tokenów, otwarte zamki, tajne przejścia, Despair na Hope 1:1, Final Truth
  Remnant na rozdział; Final Trial: trafnie - Mastermind stracony; źle - "nobody new dies".
- Skutek: gracz Mastermind nie ma w module warunku zwycięstwa ani nagrody poza przetrwaniem; jego motywacja zależy od GM-a.
- Rekomendacja: Personal Motive Masterminda jako jawnie opisany wzorzec w handbooku GM-a.

**GD-22. Hide przeczy zdaniu 'nikt nie podsłuchuje niewidziany' i zwalnia z rzutów krycia.** (spójność zasad / skradanie, pewność wysoka, wymaga stołu)
- Dowód: gm-handbook.en.md:408 vs 870; player-handbook.en.md 4 (Hide); scripts/config.mjs:2363 (coverTotal 99); scripts/hide.mjs. gm-handbook 870: 'Nobody can listen in unseen through this module ... Everybody in a room can see how many others are in it, silent ones included'. Hide (408): token, ramka i imię niewidoczne, mikrofon zatrzymany, a ukryty dalej słyszy pokój; listy głosu, wybory celu i Listen go pomijają. Podczas Hide każdy rzut krycia Shadow 'is not rolled and counts as passed' (Palm, Frisk, Tail, Pick the Lock, Take, krycie Sabotażu, pracy nad pułapką, sprzątania).
- Scenariusz albo rachunek: Zabójca robi Hide (1 akcja, Shadow 15, ok. 50%), potem pracuje nad pułapką przy innych w pokoju bez rzutu na ukrycie zamiaru i bez ryzyka Sanity przy sprzątaniu; słyszy rozmowy pokoju niepoliczony.
- Skutek: Zdanie w handbooku GM-a jest fałszywe od E129; Hide unieważnia koszt świadków w kilku akcjach naraz.
- Rekomendacja: Poprawić gm-handbook 870; rozważyć, by ukryty był liczony na głośniku pokoju albo by Hide nie zwalniał z krycia przy zbrodni (praca nad pułapką, sprzątanie, Take).

**GD-23. Sukces otwarcia z Despair jest dla zabójcy najlepszy, a opis tego nie mówi.** (morderstwo / balans, pewność średnia)
- Dowód: scripts/config.mjs:3895-3897 (MURDER_OPENING.killer); scripts/murder-rules.mjs:885-894, 1898; player-handbook.en.md 10; gm-handbook.en.md 13.1. Hope: 5 Key Remnantów i maska '?'. Despair: 4 klucze, ofiara traci całą Sanity (czyli Breakdown: utrudnienie na każdy jej rzut kryzysu) i Role Reversal. Maska ma małą wartość, gdy w pokoju jest tylko ofiara. Osobno: Finishing Blow trafia przy każdym krytyku (`success = ... || isCritical || total >= threshold`), więc 8,3% na turę także przy pełnym zdrowiu ofiary, za 1 Sanity zabójcy.
- Scenariusz albo rachunek: design-sim.mjs: przy Despair ofiara ma 0 Sanity i utrudnienie; Self-Defense spada z ok. 25% do ok. 13% (DC 18, cecha 0, rachunek agenta).
- Skutek: Gradient odwrotny niż w reszcie gry (Hope zwykle lepszy dla rzucającego); gracze i GM tego nie przewidzą.
- Rekomendacja: Zdanie w handbookach przy wierszu Despair ('ofiara walczy w Breakdown') albo wyrównanie kluczy (np. 5/5/3); zdanie, że Finishing Blow przechodzi krytykiem zawsze.

**GD-24. Werdykt to decyzja GM-a, a handbook gracza mówi, że rozstrzyga głosowanie; brak reguły przy dwóch Blackened.** (Class Trial, pewność wysoka)
- Dowód: scripts/verdict.mjs:233-239, 349-371, 558-564; gm-handbook.en.md 15 (The verdict; 1559, 1565, 1567); player-handbook.en.md 12 (922-929). Okno werdyktu oferuje 'They got it right' i 'They got it wrong' niezależnie od wyniku głosowania ('The module settles nothing for you'); 'wrong' wykonuje osobę wybraną przez GM-a z listy wszystkich żywych, nie koniecznie 'the accused'. Werdykt jest binarny: przy dwóch Blackened i jednym trafionym imieniu GM wybiera między nagrodą całej klasy (giną obaj Blackened) a karą (ginie trafiony Blackened i niewinny, trafiony Blackened dostaje Reinforced Level Up).
- Scenariusz albo rachunek: Zdrada daje dwóch Blackened; klasa wskazuje A i niewinnego C. Handbooki nie mówią, co zrobić.
- Skutek: Gracze myślą, że głos decyduje; przy dwóch Blackened wynik zależy od uznania GM-a bez wskazówki.
- Rekomendacja: Zdanie w handbooku gracza, że głosowanie wskazuje, a werdykt daje GM; reguła częściowego trafienia w handbooku GM-a (np. 'right' tylko, gdy wszystkie nazwiska z większością to Blackened).

**GD-25. Findings i tryby stref nie mają skutku mechanicznego; Straw Poll liczy tylko 'policzonych'.** (Class Trial / martwe mechaniki, pewność wysoka, wymaga stołu)
- Dowód: scripts/zone-machine.mjs:70-73; scripts/trial-zones.mjs:55-70; scripts/trial-progress.mjs:506-512, 630; player-handbook.en.md 12 (953); gm-handbook.en.md 15.2. Straw Poll: Finding, gdy większa strona ma 2/3 'of those counted' (`3 * larger >= 2 * counted`); handbook gracza mówi 'two thirds of the class'. Token na linii albo poza strefami się nie liczy, więc 2 osoby w strefie i 10 poza dają Finding 'The class thinks'. Logic Dive przy 0:0 kończy zestaw. Findings trafiają tylko na kartę otwarcia głosowania; nic nie zmienia werdyktu, nagród ani schematu sprawy; edytowany Finding dalej pokazuje 'Monokuma confirms'.
- Scenariusz albo rachunek: GM przygotowuje halę, dwie strefy i do 5 pytań Logic Dive, które nie mogą pytać o sprawcę; wynik jest tekstem.
- Skutek: Trzy tryby (Straw Poll, Logic Dive, Scrum Debate) to narracja kosztowna w przygotowaniu; dwie osoby mogą ogłosić 'wniosek klasy'.
- Rekomendacja: Minimum policzonych (np. połowa uczestników) i poprawka tekstu gracza; edycja zdejmuje 'confirmed'; w handbooku GM-a nazwać strefy trybami opcjonalnymi i powiedzieć, kiedy mają sens.

**GD-26. Objection nie ma limitu ani nagrody poza głosem.** (Class Trial / tempo, pewność średnia, wymaga stołu)
- Dowód: scripts/config.mjs PRICE_CHAINS.objection (1579-1586), TRIAL (4533); scripts/trial-floor.mjs:1051-1067; player-handbook.en.md 12 (896); gm-handbook.en.md 1549. Objection kosztuje akcję, potem Sanity, potem Hope; 'What it wins you is the floor ... it pays no Hope or anything else'. Brak limitu liczby; Overrule jest na pomyłkę, nie na słaby argument. Jedyne blokady to tryb.
- Scenariusz albo rachunek: Gracz ma 2 akcje, 6 Sanity i do 6 Hope: do ok. 14 Objection, każde 30 s mowy i 120 s repliki. Zabójca może przerywać oskarżyciela.
- Skutek: Możliwy stalling; z drugiej strony brak nagrody sprawia, że Objection opłaca się tylko społecznie.
- Rekomendacja: Limit Objection na gracza na rozprawę (np. 3) albo rosnąca cena; zostawić sens 'tylko głos', ale go nazwać.

**GD-27. Key Remnanty: Reveal za darmo, opłata trafia do pul GM-a, a kopia zabójcy liczy się jako znaleziona.** (śledztwo / uczciwość, pewność średnia, wymaga stołu)
- Dowód: scripts/key-remnants.mjs:686-705 (keyFeeOf), 598-630 (missingKeyRows), 737-815; gm-handbook.en.md 14.4 (1384, 1392, 1399), 15 (1630-1632); scripts/investigation.mjs:975-984; config.mjs KEY_REMNANTS.scale. Reveal 'costs nothing' i daje brakujący klucz każdemu uczestnikowi; kara za braki to 3 Despair na każdą pulę za klucz poniżej 4 (4 braki = 12 = pełna pula). Opłata liczy kopię każdego żywego, także zabójcy (`living.has(actor.id)`, bez wyłączenia sprawcy), a schemat sprawy kopii sprawcy nie liczy ('a Truth Bullet only the culprit holds does not count'); klucz trzymany tylko przez zabójcę nie trafia na listę do Reveal. GM sam wybiera widoczność i pokój klucza. Skala trivial..desperate nie ustala DC. Ostrzeżenie 'thin' i 'found 3 of 5' przy sprawie z 3 kluczami (investigation.mjs:975-984).
- Scenariusz albo rachunek: Zabójca robi Observe na kluczu i milczy: opłata go nie liczy jako braku, a GM nie może go ujawnić zwykłą drogą.
- Skutek: Kara za słabe śledztwo jest abstrakcyjna dla graczy (Despair Monokumy), a informacja i tak wraca przez Reveal; drobna luka dla zabójcy.
- Rekomendacja: Wyłączyć kopie Blackened z keyFeeOf i missingKeyRows; rozważyć koszt Reveal po stronie stołu; usunąć albo wykorzystać skalę; ujednolicić ostrzeżenie 'thin' z keyFeeOf.

**GD-28. Podpowiedź kafla Analyze mówi 'Hope przed Sanity', po D2-22 jest odwrotnie.** (spójność / onboarding, pewność wysoka)
- Dowód: scripts/config.mjs:1731-1733 (ACTIONS.analyze.hint); docs/text-style.md:690; PRICE_CHAINS.analyze. 'In a Class Trial you can only identify one; there, with no action left, you pay Hope, or Sanity once you have none.' Łańcuch i handbooki: akcja, Sanity, Hope (D2-22).
- Scenariusz albo rachunek: Gracz przed rozprawą czyta podpowiedź i sądzi, że ostatnia Sanity jest bezpieczna.
- Skutek: Podpowiedź myli dokładnie w miejscu, które kosztuje Breakdown (GD-12).
- Rekomendacja: Poprawić hint (i jego wpis w text-style.md) na kolejność D2-22.

**GD-29. Najtrudniejsze ślady kosztują w praktyce dużo Sanity albo cały rozdział.** (śledztwo / ekonomia Sanity, pewność średnia, wymaga stołu)
- Dowód: scripts/config.mjs:1228-1233 (OBSERVE_DC), 1320 (OBSERVE_FAIL_STRESS), 1428-1433 (ANALYZE_DC); player-handbook.en.md 8. Observe Prep Hidden 18, Faint Hidden 21; Analyze Prep Hidden 21; pudło Observe kosztuje 1 Sanity (Sanity 6), porażka Analyze blokuje bullet do końca rozdziału.
- Scenariusz albo rachunek: Rachunek agenta (cecha 0 / +2): DC 18 trafia 25% / 36% - ok. 4 próby i 3 Sanity na trafienie (2,8 i 1,8); DC 21 trafia 14% / 21% - ok. 7 prób. 'Look past the obvious' celuje w najtrudniejsze.
- Skutek: Ślady ukryte są w praktyce osiągalne tylko z przewagą (Support, GD-21) albo szczęściem; komentarz Z1 chciał uniknąć sytuacji, w której gracze przestają patrzeć.
- Rekomendacja: Koszt pudła zależny od DC albo świadoma decyzja i zdanie w handbooku GM-a, że Hidden to ślady 'dla wytrwałych'.

**GD-30. Sabotaż kosztuje mniej akcji niż naprawa.** (projekty / balans, pewność średnia, wymaga stołu)
- Dowód: scripts/config.mjs:2036-2066 (sabotaż: naprawa 2/6/8), 1796-1800 (Projects 12/18), PROJECT_SCALE. Sabotaż 12+ daje naprawę 2, 18+ - 6, krytyk - 8 postępu; praca daje +1 przy 12+, +2 przy 18+.
- Scenariusz albo rachunek: Rachunek agenta (cecha 0): oczekiwana naprawa ok. 2,5 postępu na jeden sabotaż, praca ok. 0,9-1,0 postępu na akcję, czyli ok. 2,7 akcji naprawy za 1 akcję sabotażu; z Toolem Tier 3 ok. 5.
- Skutek: Jeden sabotażysta zjada kilka akcji innych za każdą swoją; hamulcem jest tylko Remnant sabotażu.
- Rekomendacja: Zmierzyć przy stole; ewentualnie wyższe progi sabotażu albo mniejsza skala naprawy.

**GD-31. Dynamic Action jest lepszym kranem na przedmioty niż Search; efekty akcji pokoju bez budżetu.** (przedmioty / ekonomia, pewność średnia, wymaga stołu)
- Dowód: player-handbook.en.md 4 (Search, Dynamic Action); scripts/config.mjs:1660-1665, 2271-2276 (DYNAMIC_THRESHOLDS), 2402-2438 (FACILITIES.effects); gm-handbook.en.md 430-441. Search: 8/12/18 = Tier 0/1/2, zużywa Search Token, Tier 3 tylko krytykiem. Dynamic: 8/13/16/19 = Tier 0/1/2/3, bez tokena; zakaz 'lootowania' Dynamic-iem to ręczna odmowa GM-a. Handbook nazywa progi Dynamic 'gentler', a dla Tier 1 są wyższe (13 > 12). Akcja pokoju albo projektu może dawać do 3 Hope, 6 Health, 6 Sanity, 2 Free Move wszystkim obecnym, bez budżetu względem skali projektu.
- Scenariusz albo rachunek: Gracz opisujący 'buduję' dostaje Tier 2 na 16 zamiast 18 i Tier 3 na 19 (ok. 21% przy cesze 0); projekt Standard (4 postępu) daje na stałe akcję pełnego odpoczynku dla pokoju.
- Skutek: Uznaniowość GM-a jest jedynym hamulcem; zdanie 'gentler' częściowo nieprawdziwe.
- Rekomendacja: Ujednolicić progi albo wymagać tokena; poprawić zdanie; w handbooku GM-a wskazówka budżetu efektów akcji pokoju.

**GD-32. Zmarli i Monocuby mają mało do roboty i zależą od GM-a.** (zmarli i widzowie, pewność średnia, wymaga stołu)
- Dowód: scripts/config.mjs:3699-3841 (MONOCUB); gm-handbook.en.md 8 (663, 667, 681, 693-701), 15 (1507, 1517); player-handbook.en.md 13. Monocub: Confusion i Tinker kosztują akcję i 1 Hope; Hope bez GM-a to Redeem +1 na dobę; Ask for Hope zależy od kliknięcia GM-a. Confusion daje przewagę w 31% (16+), +1 w ok. 38%; Obstacle za 1 Despair daje utrudnienie na pewno. Zmarły bez roli Monocuba milczy i nie głosuje przez całą rozprawę (szacunek 270 min dla 16 graczy). Zmarli widzą wszystkie tokeny na mapie od razu, a reguła milczenia (Monocub Rule) dotyczy tylko Monocubów.
- Scenariusz albo rachunek: Ofiara z Nocy patrzy przez Investigation i Class Trial jako Widz: rozmawia tylko ze zmarłymi; po zaproszeniu na Monocuba ma ok. 1 znaczący ruch na dobę.
- Skutek: Zmarli są dobrze obsłużeni technicznie, ale ich wpływ jest mały; reguła 'nie mów żywym' nie obejmuje Widzów, którzy widzą wszystko.
- Rekomendacja: Źródło Hope Monocuba niezależne od GM-a (np. Redeem co porę), zasada milczenia dla wszystkich zmarłych w onboardingu, rola zmarłych w rozprawie (np. pytanie do GM-a albo głos doradczy).

**GD-33. Incydent: dwóch wchodzących anuluje morderstwo, bierny trzeci ma darmową zdradę, obrońca staje się Blackened.** (morderstwo / zasady, pewność wysoka, wymaga stołu)
- Dowód: scripts/murder-rules.mjs:3514-3541 (maybeThirdParty), 3614-3641 (crowdedOut), 3030-3092 (swapRoles); scripts/incident-store.mjs:1049-1053 (killerIds), 1811-1817, 1918-1932 (betrayalCandidate); player-handbook.en.md 10 (839-855). Pierwszy wchodzący zajmuje miejsce trzeciego, nawet gdy nic nie wybierze; drugi to 'czwarta osoba' - incydent kończy się bez ofiary i bez Blackened. Wejście w trakcie Stage 4 (otwarcie) nie daje wyboru i nie liczy się. Trzeci, który nic nie wybrał, nie jest Blackened i może potem zdradzić zabójcę bez deklaracji. Po Role Reversal Blackened to dawna ofiara (killerIds = killerId po zamianie); 'kills outright' krytycznego Role Reversal wykonuje GM ręcznie.
- Scenariusz albo rachunek: Dwóch przypadkowych przechodniów przez Free Move kasuje każde Direct Murder; ofiara, która przeżyła przez Role Reversal i zabiła napastnika, staje przed rozprawą jako Blackened.
- Skutek: Kilka nieopisanych zachowań, z których jedno ('nic nie wybieraj') dominuje Partners in Crime.
- Rekomendacja: Opisać w handbooku gracza: anulowanie przez dwóch, Stage 4, Blackened po Role Reversal; rozważyć wiązanie oferty zdrady z wyborem.

**GD-34. Broń w skrytce ocalona po incydencie; rękawice psują się tylko przy ogłoszeniu ciała.** (morderstwo / przedmioty, pewność średnia)
- Dowód: scripts/cleanup.mjs:3134-3140 (rememberedTools: `!isStashed` dla obu kategorii), 3064-3095; body.mjs:345; player-handbook.en.md 10 (835). Handbook mówi o oszczędzeniu tylko Cleaning Toola w skrytce; kod oszczędza też Murder Weapon w skrytce. Cleaning Tool psuje się tylko w `discoverBody`, nie przy publikacji śmierci z okna Students.
- Scenariusz albo rachunek: Zabójca chowa broń do skrytki przed końcem Stage 6 i używa jej przy następnym morderstwie.
- Skutek: Mniej dowodów niż obiecuje opis.
- Rekomendacja: Dopisać wyjątek do handbooka albo niszczyć broń także w skrytce; psuć rękawice także przy publikacji ręcznej.

**GD-35. Pułapki: nowy przedmiot w pokoju kasuje poprzedni, zauważona pułapka blokuje Eclipse, opisy się różnią.** (pułapki, pewność wysoka)
- Dowód: scripts/traps.mjs:511-523 (plantItem), 703-748, 288-295; scripts/murder-rules.mjs:956-991; scripts/eclipse.mjs:190; gm-handbook.en.md 1111, 1202-1207; player-handbook.en.md 770-775. 'A new plant replaces the room's last one whole', a kontrola zdrowia (`itemTrapsWithoutPlant`) tego nie widzi. Pułapka na przedmiot rusza tylko dla kogoś, kto szukał usable. Zauważona pułapka zostawia incydent w otwarciu, więc Eclipse nie startuje, dopóki GM nie zamknie trackera. GM handbook: ofiara z Hope 'may spend their Free Move ... and if they do they live'; handbook gracza: każdy sukces, z Free Move albo bez - pułapka się nie zamyka (kod jak gracz).
- Scenariusz albo rachunek: Dwie pułapki na przedmiot w jednym pokoju: starsza traci przedmiot po cichu.
- Skutek: Cicha utrata pracy zabójcy; zatrzymany stół, jeśli GM zapomni zamknąć tracker.
- Rekomendacja: Ostrzeżenie przy drugim plancie, poprawka kontroli; zdanie w 13.1 o Eclipse; ujednolicić opis sukcesu ofiary.

**GD-36. Overflow przy domyślnym progu 20 prawie nie działa przy małym stole.** (ekonomia Despair, pewność średnia, wymaga stołu)
- Dowód: scripts/config.mjs:2727-2742 (OVERFLOW.threshold, komentarz 'X ≈ 12 + players / 2'); gm-handbook.en.md 7. Próg 20 policzono z symulacji 16 graczy (spill ok. 4,2 na porę dnia). Formuła 12 + N/2 jest tylko podpowiedzią checklisty; Feed the Overflow nie ma limitu.
- Scenariusz albo rachunek: Przy 5 uczniach spill jest ok. 3 razy mniejszy, więc darkening wypada rzadko; GM-Monokuma może za to dosypać Despair i wymusić darkening w wybranym momencie.
- Skutek: Trzynaście darkeningów to dla typowego stołu 4-8 osób mechanika bez efektu, dopóki GM nie zmieni liczby.
- Rekomendacja: Domyślny próg jako funkcja liczby uczniów albo wymóg potwierdzenia progu przy starcie sezonu.

**GD-37. Broszura nie mówi, czym jest rzut, po co jest rozdział i czym są cele.** (onboarding, pewność wysoka, wymaga stołu)
- Dowód: docs/handbooks/player-brochure.en.md i .pl.md (0 trafień: d12, duality, Motive, Mastermind, Overflow); player-handbook.en.md 1, 2, 5.1, 6, 12. Broszura opisuje Hope z rzutów, ale nie mówi, że rzut to 2d12 + statystyka i wyższa kość decyduje o Hope/Despair, że okno akcji podaje liczbę do przebicia, ani że rzuty reakcji, otwarcia i kryzysu nie dają Hope. Brak: celów graczy (największa zmiana 1.2.130), kształtu rozdziału (3 x Daily Life, Investigation, Class Trial), Masterminda, listy Despair Calli, opcji Level Upu. Broszura nie mówi też, że GM wie, kto nacisnął safeword.
- Scenariusz albo rachunek: Nowy gracz po broszurze pyta 'co to znaczy rzut z Hope' i 'jak się tu wygrywa'.
- Skutek: Pierwsza sesja zaczyna się od tłumaczenia podstaw; cele 1.2.130 nie docierają do osoby, która czyta tylko broszurę.
- Rekomendacja: Dwa zdania o rzucie na górze, akapit 'jak wygląda rozdział i do czego dążysz', akapit o celach, linia o Despair Callach i Level Upie; zdanie 'GM wie, kto nacisnął safeword, pozostali nie'.

**GD-38. Checklista sesji nie zna celów, Masterminda ani ustawień zmieniających zasady.** (obciążenie GM-a / onboarding, pewność wysoka)
- Dowód: gm-handbook.en.md 21 (2044-2078), 1873, 2187, 2191. W sekcji 21 0 trafień 'motive' i 'Mastermind'. Brak kroku 'przed zatwierdzeniem morderstwa przeczytaj notatki zabójcy i ofiary' (1873 tego wymaga). Brak decyzji o ustawieniach, które zmieniają ekonomię: 'Lock players' resources' wyłączone pozwala graczowi wpisać leczenie, które zostaje; auto-zatwierdzanie statystyk.
- Scenariusz albo rachunek: GM idzie po liście i pomija Monokuma Motive, karty zgłoszeń celów, Masterminda.
- Skutek: Checklista nie zdejmuje z GM-a pamiętania tego, co doszło w 1.2.130 (GD-06).
- Rekomendacja: Dopisać wiersze o celach, Mastermindzie, notatkach przed zatwierdzeniem morderstwa i o dwóch ustawieniach.

**GD-39. Safeword: przycisk tylko na karcie, a pauza prawdopodobnie nie zatrzymuje zegarów rozprawy.** (bezpieczeństwo, pewność niska, wymaga stołu)
- Dowód: gm-handbook.en.md 19 (1860-1862), 4 (344), 22.15 (2387, 2409); scripts/ (grep `game.paused`: tylko events, hud, hud-elapsed, music, safeword; brak w trial*, vote, clock, frisk). Przycisk safeword stoi na karcie postaci; klawisz w Controls jest domyślnie nieprzypisany. Pauza zatrzymuje licznik minut HUD; pliki rozprawy i głosowania nie czytają pauzy, a tura, której czas minął, kończy się także w przeglądarkach uczestników.
- Scenariusz albo rachunek: Safeword w środku Panic Round albo głosowania: scena stoi, a zegar tury biegnie i może zamknąć turę gracza, który zatrzymał scenę.
- Skutek: Narzędzie bezpieczeństwa wymaga kliknięć w chwili, gdy jest najbardziej potrzebne, a po nim gracz może coś stracić.
- Rekomendacja: Sprawdzić w teście albo przy stole; jeśli tak, zegary rozprawy czytają pauzę, a checklista każe przypisać klawisz i przećwiczyć raz.

**GD-40. Niespójności tekstu zasad dla gracza.** (spójność zasad, pewność wysoka)
- Dowód: player-handbook.en.md 2 (110), 4 (381-382, 515), 10 (850-852), 12 (905, 913), 14 (1022-1033), 17.4 (1152), 17.12 (1192); player-brochure 26, 43, 71; gm-handbook 526, 530; scripts/actions.mjs:39-73. (1) 'Morderstwo tylko w Eclipse' a zdrada poza Eclipse jest zabójstwem bez deklaracji, a GM może otworzyć Direct Murder poza Eclipse. (2) Szablon notatki: 'pierwsze cztery pytania to twoje granice', a pierwsze to plan zabójstwa, a triggery (piąte) są poza czwórką; lista stoi po zdaniu o My notes. (3) Long Rest 'raz na sesję', a 17.4 'liczony w obrębie rozdziału', przy tempie Quick dzień gry liczy się jako sesja. (4) Objection w Closing Argument trwa 60 s, mówi to tylko dodatek. (5) Wounded liczy się przy odświeżeniu akcji, a nie 'od razu'. (6) Pain i Paranoia zabierają 'do' 2, handbook GM-a mówi '2'.
- Scenariusz albo rachunek: Gracz odpowiada 'bez zmian' na triggery, bo czyta, że granice to pierwsze cztery.
- Skutek: Drobne, ale każde zmienia decyzję przy stole.
- Rekomendacja: Poprawić sześć miejsc; dla Long Rest zdecydować 'raz na dzień gry' albo 'raz na rozdział'.

### Nit

**GD-17. Ogłoszenie ciała przy dwóch świadkach, w kanonie przy trzech.** (gatunek, pewność wysoka co do reguły) Reguła
"two students ... at least one of them is not among its killers" (player-handbook 10). Zmiana jest rozsądna przy
mniejszym stole; warto ją nazwać w handbooku jako świadomą różnicę.

**GD-18. Dobry werdykt daje Level Up także ukrytemu zmarłemu.** (rozprawa, pewność wysoka) "A correct verdict's Level Up
is still yours too, as it is every student's the table thinks alive" (player-handbook 13). Potrzebne dla tajemnicy, ale
nagroda dla martwej postaci; przy kolejnym rozdziale bez znaczenia. Wystarczy zdanie w handbooku GM-a.

**GD-19. Nazwa zakładki "Personal" przy wyłączonych celach.** LINE-T5 pytanie 11.4: zakładka bez sekcji celów nazywa się
dalej "Personal". Przy wyłączonych celach wróciłbym do "Biography".

**GD-41. Polska terminologia: 'schowana' w dwóch znaczeniach, 'skrytka' i 'schowek', 'pasmo'.** (onboarding PL, pewność średnia) 'Schowana' to sprzęt nie w ręku (stowed), 'schowasz' to do skrytki (stash); 'skrytka' (Find Stash) i 'schowek' (projekt zabezpieczający) to w EN jedno 'hiding place'; 'pasmo' (band) zamiast 'widoczność'. Gdzie: player-brochure.pl.md 62, 65, 67; player-handbook.pl.md 316, 500, 626, 633, 649, 826. Rekomendacja: Ujednolicić z glossary.json.

**GD-42. Calle i akcje, których nikt nie użyje.** (ekonomia / martwe mechaniki, pewność niska, wymaga stołu) Sprint (2 Hope, 1 przejście) przy Dash (1 akcja, średnio 1,83 przejścia); Burst (4 Hope) słabszy od innych Calli na ich zadaniach; Pain (4 Despair za 2 Health) wobec Paranoia (2 za 2 Sanity); Contraband 'opisywany i niekupowany' (komentarz w configu); Use an Item w kryzysie z oczekiwaną wartością około 0; broń Tier 1 i Tier 2 zadaje tyle samo (2) co Strike. Gdzie: scripts/config.mjs HOPE_CALLS (2471-2681), DESPAIR_CALLS (2866-3100; komentarz Contraband 3003-3013), CRISIS_ACTIONS (4036-4053, 4269-4318), INFILTRATE (Dash 2338-2340). Rekomendacja: Zmierzyć w kampanii testowej; potem przeceny albo usunięcie.

**GD-43. Drobne luki celów, odpoczynków i Monocuba.** (cele / zasady, pewność wysoka) Podmiana zaliczonego celu kasuje 'done' (podwójne Hope albo cicha utrata Level Upu); Relief omija Insomnię ('default taken, the owner to confirm'); Tinker bez limitu na projekt; komentarz level-up.mjs:5-6 mówi o Level Upie 'dla głosujących poprawnie', kod daje wszystkim ocalałym. Gdzie: scripts/motives.mjs:263; scripts/rest.mjs:316-318; config.mjs MONOCUB.tinker (caps null); level-up.mjs:5-6. Rekomendacja: Opisać albo zamknąć każde z czterech; potwierdzić Relief i Insomnię.

**GD-44. Martwe pola configu i przestarzałe komentarze o zasadach.** (spójność dokumentacji, pewność wysoka) Pola bez czytelnika poza testami; komentarze: 'THREE SLOTS' przy limicie 2, 'victim disadvantage at Night' przy `nightDisadvantage: false`, 'no fee' w investigation.mjs przy działającej opłacie, 'ONE minute' przy 30 s. Gdzie: scripts/config.mjs:11-26, 1006-1009 (TOOL_IN_HAND.advantage), 1014, 2271-2276 (górne granice pasm Dynamic), 2441 (timedUntil 'nextRoll'), 3882-3883, 4638 (closing.gmDecides); investigation.mjs:2510-2515; trial-floor.mjs:1054. Rekomendacja: Podłączyć albo usunąć pola; poprawić komentarze (CLAUDE.md: komentarz niezgodny z kodem jest gorszy niż brak).

**GD-45. Ukryta skrytka ('hiding place') nie jest rodzajem projektu.** (projekty / spójność, pewność średnia) Otwarta skrytka sypialni daje każdemu w pokoju jedną rzecz na porę dnia, aż zbuduje się 'hiding place', 'a project at your discretion'; GM ręcznie przełącza komórkę w Room setup. Lista rodzajów projektu (sześć) go nie zawiera. Gdzie: gm-handbook.en.md:978; player-handbook.en.md 4 (Kinds), 7 (649). Rekomendacja: Dodać rodzaj projektu albo zdanie 'zaproponuj jako własny projekt; GM ukrywa skrytkę w Room setup'.

## Decyzje D2-01..D2-33 - skutki uboczne

| Decyzja | Ocena |
| --- | --- |
| D2-01..D2-05, D2-13, D2-15..D2-21, D2-25, D2-27, D2-31, D2-32 | proces, wydanie, infrastruktura; bez skutków dla zasad gry |
| D2-06 | logiczna (przeżyta ofiara dalej nie wie, kto to); koszt: zabójca w cichym kanale do końca pory dnia (GD-15) |
| D2-07, D2-26 | przyjęcie rekomendacji; VOICE-01 (1,2-4,7 s ciszy przy zmianie pokoju) oznacza, że wchodzący nie słyszy pierwszych sekund rozmowy - drobne, ale wpływa na podsłuch w drzwiach |
| D2-08, D2-10 | intencja dobra, ale niespełniona przy współobecności (GD-04); ofiara, która wie o próbie, może też omijać zabójcę mimo reguły zgody |
| D2-09, D2-11, D2-33 | dobre: usuwają przeciek z jawnej puli Despair (EXP-GM-15) i nie karzą ofiary Despair-em za walkę |
| D2-12 | maska za dnia jest kosmetyczna, a kosztuje zabójcę głos (GD-15) |
| D2-14 | największe ryzyko projektowe: brak pomiaru z ludźmi (GD-01) |
| D2-22, D2-29 (Breakdown przed Hope) | spójne z "Hope jest nagrodą", ale częstszy Breakdown po rozprawie (GD-12); podpowiedź kafla Analyze nie została przepisana i mówi starą kolejność (GD-28) |
| D2-23, D2-24 | dobra tajność i opcjonalność; skutki: brak bodźca do zabójstwa (#9, GD-02), bramka całej klasy (GD-07), nagroda Hope obcinana do 6 (#3, GD-09), zmarli bez celów (#7) spójne |
| D2-28 | usuwa przeciek "token wraca za dnia", ale nie współobecność (GD-04) i dodaje czekanie stołu (GD-10) |
| D2-29 (bez nadanego celu brak kompletu) | karze ucznia za pominięcie GM-a; przy 16 graczach realne (GD-06) |
| D2-30 | dobra: pochodzenie kopii Remnantu nie zdradza, kto komu dał dowód |
| D2-24 #3 (bez overflow Hope) | pod zaciemnieniem Despair nagroda może wynieść 0, a cel jest zaliczony na stałe (GD-09) |
| D2-24 #7 (zmarli bez celów) | spójne; razem z milczeniem zmarłych na rozprawie zmniejsza ich udział (GD-32) |

## Pytania do właściciela

Z raportów linii, dotyczące zasad gry, z oceną domyślnej odpowiedzi:

| Pytanie | Domyślne linii | Ocena |
| --- | --- | --- |
| T5 8.2: koszt Monokuma Motive | 6 | rozważyć 3: Call daje graczom Hope i stawia próg Level Upu, więc przy 6 GM ma powód go nie używać (GD-07) |
| T5 8.3: uczeń bez nadanego celu | brak kompletu (D2-29) | zostawić, ale okno po werdykcie powinno wyraźnie mówić "GM nie nadał celu", żeby GM mógł zaznaczyć ręcznie |
| T5 8.4: Monokuma Motive trwający przy werdykcie | niezaliczony | zmienić na "nie liczony"; dziś cel z terminem przez koniec rozdziału blokuje Level Up całej klasy |
| T5 8.5: 3 Hope pod zaciemnieniem Despair | zapis GM-a, karta mówi ile doszło, nie dlaczego | karta powinna mówić "zaciemnienie Despair" wprost; inaczej gracz uzna to za błąd |
| T5 11.4: nazwa zakładki przy wyłączonych celach | "Personal" | wrócić do "Biography" (GD-19) |
| T2b 2 (DAY-05): akcja zwrócona po rzucie, Hope z rzutu zostaje | tak | w porządku: zwrot wyzwala ktoś inny albo GM, gracz nie zbuduje z tego farmy Hope |
| T3 P7 (INV-12): rzut uznany za nierozliczony bez automatycznego zwrotu | GM oddaje ręcznie | w porządku, ale to kolejna rzecz do pamiętania dla GM-a (GD-06) |
| T3 P12: koniec rozdziału nie zeruje Despair, odpoczynków ani stanów | nie zeruje | w porządku; Long Rest "once per session" i tak wraca z sesją |
| T3 P4: pominięty Reinforced Level Up na stałe | tak | w porządku |
| T1 P5: maska na ciele zabójcy do końca pory dnia | tak | w porządku |
| T4 5: ogłoszenie do pokoju bez Widzów i Monocubów | tylko żywi i GM-owie | Monocub jest po stronie GM-ów; rozważyć, by dostawał ogłoszenie pokoju, w którym stoi |
| T1 P2, P3 (zwrot akcji za drugą deklarację, odrzuconą zdradę, zgłoszenie zgubione przez GM-a) | tak | w porządku: gracz nie płaci za cudzy błąd |
| T1 P4 (Widz i Monocub nie widzą imienia nad "?") | tak | w porządku i spójne z regułą Monocuba |
| T1 P6 (powiadomienie ofiary od razu, bez imion) | tak | w porządku, ale bez skutku przy współobecności (GD-04) |
| T1 P7 (koniec Stage 6: podpowiedź zamiast przycisku "skończyłem") | podpowiedź | przycisk zdjąłby z GM-a jedną rzecz do pamiętania (GD-06); polecam przycisk |
| T1 P8 (rzut GM-a za gracza ma pierwszeństwo) | tak | w porządku |
| T1 P10 (pytanie o wyczerpaną ofiarę wraca po Anuluj) | zostaje | w porządku |
| T2 CALLS-03 Q1, Q2; EXP-PL-12 (słowa po odmowie, w oknach kryzysu, po wycofaniu) | odmowa czyści, wycofanie zachowuje | w porządku |
| T2b 1 (barykada po przeładowaniu) | obecne zachowanie | w porządku: rzadkie, a autor może przejść obok |
| T2c 1 (Moje notatki tylko w przeglądarce) | ta przeglądarka | w porządku dla zasad: notatek nie czyta GM, co jest celem |
| T2c 4 (znak "Rzucił GM" na kartach incydentu) | tylko karty akcji | rozważyć też karty incydentu: przejrzystość dla uczestników walki |
| T3 P1 (TRIAL-06: niezwrócone karty) | tylko ostrzeżenie | powiązane z GD-03: nieobecny głos działa jak głos za zabójcą; rozważyć liczenie kart oddanych |
| T3 P2 (werdykt przed ogłoszeniem wyniku) | może | w porządku, bo werdykt i tak jest decyzją GM-a (GD-24) |
| T3 P5, P6, P10, P17 (zdania o kopiach, obraz, karta rozdziału, pytanie przed rozprawą) | jak domyślnie | w porządku |
| T3 P8 (główny nie wykonuje sam niepotwierdzonego wyroku) | tylko przycisk | w porządku |
| T4 1 (kursor, pingi, linijka graczy wymagane wyłączone) | wymagane | w porządku: kursor i ping zdradzają pozycję przez mgłę |
| T4 2 (kafelki GM-a i ikony drzwi w odwiedzonych pokojach) | bez zmian | do decyzji po pomiarze; drobny przeciek informacji o pokojach |
| T5 8.1, 8.6-8.10, 11.1-11.3 | jak domyślnie | w porządku dla zasad; 8.7 (cele domyślnie włączone) powiększa obciążenie GM-a przy dużym stole (GD-06) |

Pozostałe pytania z raportów (T1 P9, P11-P13; T2 PRIM-01..08, CALLS-01, 04, 05, 07; T2b 3-4; T2c 2-3; T3 P3, P9, P11,
P13-P16, P18; T4 3-4, 6-11; T5 9) dotyczą sieci, ról GM-ów, UI, testów albo procesu, nie zasad gry, albo zostały już
rozstrzygnięte decyzjami (D2-28, D2-30, D2-33).

Pytania z tego audytu:

1. Czy każdy rozdział ma mieć morderstwo, i co po 2.0 ma skłaniać gracza do zabójstwa (GD-02)?
2. Czy próg "ponad połowa wydanych kart" ma zostać, czy liczyć głosy oddane albo pluralność z dogrywką (GD-03)?
3. Czy pułapka ma być tak przeżywalna (GD-05)? Model daje ~24-43% śmierci wobec ~62-77% przy Direct Murder.
4. Czy ofiara nieudanej próby może wiedzieć, kto to, z samej mapy (GD-04), czy D2-10 ma być spełnione naprawdę?
5. Czy statystyka ma mieć górny limit (GD-08)?
6. Kiedy pierwsza kampania testowa z ludźmi i co w niej mierzyć (GD-01)?
7. Czy zgoda GM-a na Direct Murder w Eclipse ma dotyczyć konkretnej ofiary (GD-20)?
8. Czy przewaga z Support i innych Calli ma się sumować do 3 kości, jak w kodzie, czy być blokowana, jak w handbooku, i czy
   Despair Calls mają mieć limit na cel (GD-21)?
9. Czy Hide ma zwalniać z rzutów krycia przy zbrodni (GD-22)?
10. Jak rozstrzygać werdykt przy dwóch Blackened i jednym trafionym imieniu (GD-24)?
11. Czy Findings i tryby stref mają dostać skutek mechaniczny, czy zostają narracją (GD-25)?
12. Long Rest: raz na dzień gry czy raz na rozdział (GD-40)?
