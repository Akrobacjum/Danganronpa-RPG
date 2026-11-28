# Audyt 1.2.130 - game design

Audyt game designu modułu Danganronpa RPG 1.2.130 (main, 18aa599c). Tylko odczyt modułu; jedyne pliki tego audytu to
ten raport, `DESIGN.json` i `design-sim.mjs` (model Monte Carlo zasad z handbooków, nie kod modułu:
`node docs/dev/v2/audit-130/design-sim.mjs`). Źródła: handbooki EN (PL to bliźniak, nie czytany osobno), `scripts/config.mjs`,
`scripts/motives.mjs`, `scripts/eclipse.mjs`, `scripts/level-up.mjs`, `docs/dev/v2/` (DECISIONS, SPEC-MOTIVES, TRIAGE-3,
LINE-T1..T5-REPORT). Pewność: **wysoka** = przeczytane w zasadach albo kodzie; **średnia** = rachunek na założeniach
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
stole. Znaleziska: 0 blocker, 6 major, 10 minor, 3 nit.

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

**GD-08. Level Upy bez limitu statystyki przy stałych progach.** (ekonomia, pewność wysoka co do faktu, średnia co do skutku)
- Dowód: `level-up.mjs:1021-1023` dodaje punkt bez górnej granicy; do 2 Level Upów na rozdział (werdykt + cele), sezon
  ma 6 rozdziałów; progi (Observe do 21, pułapka 20, Self-Defense 18) są stałe.
- Rachunek: Eye z +2 do +6 podnosi Observe ukrytego klucza (15) z 58% do ~83%; ofiara z Leg +6 robi Survive 18 w ~65%.
  Późne rozdziały są łatwiejsze dla śledczych i ofiar, pułapka jeszcze słabsza (GD-05).
- Rekomendacja: limit statystyki (np. +4 albo +5) albo progi rosnące z rozdziałem; zmierzyć w pierwszej kampanii.

**GD-09. Nagroda 3 Hope za cel często częściowo przepada.** (cele, pewność średnia)
- Dowód: Hope max 6, bez overflow (D2-24 #3, `motives.mjs:33`); przychód z rzutów ~0,6 Hope na rzut (Hope 46% za 1,
  krytyk 8% za 2). Gracz aktywny trzyma zwykle 3-6 Hope.
- Skutek: nagroda jest głównie symboliczna; realną nagrodą jest Level Up, który zależy od GD-07.
- Rekomendacja: dopuścić nadmiar ponad 6 do końca pory dnia albo zamienić nagrodę na coś trwałego (np. darmowy Talent).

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

### Nit

**GD-17. Ogłoszenie ciała przy dwóch świadkach, w kanonie przy trzech.** (gatunek, pewność wysoka co do reguły) Reguła
"two students ... at least one of them is not among its killers" (player-handbook 10). Zmiana jest rozsądna przy
mniejszym stole; warto ją nazwać w handbooku jako świadomą różnicę.

**GD-18. Dobry werdykt daje Level Up także ukrytemu zmarłemu.** (rozprawa, pewność wysoka) "A correct verdict's Level Up
is still yours too, as it is every student's the table thinks alive" (player-handbook 13). Potrzebne dla tajemnicy, ale
nagroda dla martwej postaci; przy kolejnym rozdziale bez znaczenia. Wystarczy zdanie w handbooku GM-a.

**GD-19. Nazwa zakładki "Personal" przy wyłączonych celach.** LINE-T5 pytanie 11.4: zakładka bez sekcji celów nazywa się
dalej "Personal". Przy wyłączonych celach wróciłbym do "Biography".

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
| D2-22, D2-29 (Breakdown przed Hope) | spójne z "Hope jest nagrodą", ale częstszy Breakdown po rozprawie (GD-12) |
| D2-23, D2-24 | dobra tajność i opcjonalność; skutki: brak bodźca do zabójstwa (#9, GD-02), bramka całej klasy (GD-07), nagroda Hope obcinana do 6 (#3, GD-09), zmarli bez celów (#7) spójne |
| D2-28 | usuwa przeciek "token wraca za dnia", ale nie współobecność (GD-04) i dodaje czekanie stołu (GD-10) |
| D2-29 (bez nadanego celu brak kompletu) | karze ucznia za pominięcie GM-a; przy 16 graczach realne (GD-06) |
| D2-30 | dobra: pochodzenie kopii Remnantu nie zdradza, kto komu dał dowód |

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

Pytania z tego audytu:

1. Czy każdy rozdział ma mieć morderstwo, i co po 2.0 ma skłaniać gracza do zabójstwa (GD-02)?
2. Czy próg "ponad połowa wydanych kart" ma zostać, czy liczyć głosy oddane albo pluralność z dogrywką (GD-03)?
3. Czy pułapka ma być tak przeżywalna (GD-05)? Model daje ~24-43% śmierci wobec ~62-77% przy Direct Murder.
4. Czy ofiara nieudanej próby może wiedzieć, kto to, z samej mapy (GD-04), czy D2-10 ma być spełnione naprawdę?
5. Czy statystyka ma mieć górny limit (GD-08)?
6. Kiedy pierwsza kampania testowa z ludźmi i co w niej mierzyć (GD-01)?
