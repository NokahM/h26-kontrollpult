# Fysikk 2 (PB2050): strategi for å bestå

Mål: bestå, ikke toppkarakter. Arket (ett A4, begge sider) skal bare dekke
det som gir sikre poeng. Grunnlag: de fire siste settene (des 2024, feb 2025,
des 2025, vår 2026), som har samme korte format som eksamen i morgen. Se også
`huskelapp.html` (full versjon), `prioritering.html` og `oversikt.html`.

> Karakteren settes «i utgangspunktet etter poeng». Grensen for E er vanligvis
> rundt 40 %. Sjekk gjerne emnebeskrivelsen, men planlegg for ca. 50 % for å ha margin.

## 1. Hvor poengene ligger

| Oppg. | Vekt | Hva (siste 4 sett)                                   | Vanskelighet  | Plan             |
|-------|------|------------------------------------------------------|---------------|------------------|
| 1     | 30 % | Serie-parallell: R_T, strøm, spenning, effekt         | lett          | **ta alt**       |
| 2     | 20 % | Knutepunkt (3 av 4) eller maske, 2–3 noder            | lett–middels  | **sett opp ligningene**, løs bare hvis 2×2 |
| 3     | 25 % | Superposisjon (3 av 4) eller Norton/Thévenin          | middels       | ta det du får til, én kilde om gangen |
| 4     | 25 % | Transient RC/RL, ofte via Thévenin, skisse            | middels–vanskelig | **plukk delpoeng**: startverdi, sluttverdi, τ, formel |

Realistisk regnestykke for å bestå:

- Oppgave 1: 25 av 30 (de første delspørsmålene er «vis at», så du kan regne videre med tallene selv om a) går galt)
- Oppgave 2: 10–15 av 20 (ligningene satt opp riktig gir mesteparten; i des 2024 og feb 2025 var det *bare* ligningene som ble spurt om)
- Oppgave 3: 8–12 av 25 (én hjelpekrets riktig er allerede halve oppgaven)
- Oppgave 4: 8–12 av 25 (Thévenin-forenkling, x_i, x_f, τ og formelen gir poeng hver for seg)

Sum: rundt 50–60 %. **Oppgave 1 og 2 alene gir ca. 40 %**, så de skal sitte.

## 2. Hva du kan droppe (og ikke bruke plass på arket til)

Dette har ikke vært med i de fire siste settene, eller er de tunge delspørsmålene
som koster mye tid for få poeng:

- Δ-Y-transformasjon og Wheatstone-bro (én gang hver, 2021 og 2023)
- Termistor, resistivitet, temperaturkoeffisient, kWh, virkningsgrad, indre resistans R_i
- Stige- og «baklengs»-varianter av oppgave 1 (2022)
- 3×3-determinanter (Sarrus) og alle 3×3-eksemplene. Kommer det 3 noder: sett opp
  ligningene ryddig og gå videre. Det er der poengene er.
- Maks effekt-virkningsgrad og effektkurver (behold bare én linje, se under)
- Spolespiss ved utkopling, «tid til en gitt verdi» (ln-regning), to-fase-transienter
  i detalj (den generelle formelen dekker dem likevel)
- Effekt levert av kilder (fortegn), potensialvandring som egen teknikk
- Grenstrømsanalyse som metode

## 3. Forslag til arket

Skriv det helst for hånd, stort og luftig. Det er bedre med færre ting du
finner fort, enn mye du ikke finner.

### Side 1: oppgave 1 og 3

**Grunnlover**

- U = R·I, P = U·I = I²R = U²/R
- KCL: sum inn = sum ut. KVL: sum spenninger rundt sløyfe = 0
- Serie: samme I, R_T = R1 + R2. Parallell: samme U, R1‖R2 = R1·R2/(R1+R2)
- Kontroll: P_tot = E·I_s = I_s²·R_T (oppgave 1 spør nesten alltid om total effekt)

**Deling**

- Spenningsdeling: U_x = (R_x / R_T)·E
- Strømdeling, to grener: I_1 = R_2/(R_1+R_2) · I  ← *den andre* R oppe
- Strømkilde inn i kretsen: V = I_s · R_T

**Oppskrift oppgave 1**

1. Tegn kretsen på nytt, merk noder (A, B, jord)
2. Forenkle innenfra og ut, skriv uttrykket med ‖ før tallene
3. I_s = E/R_T (eller V = I·R_T for strømkilde)
4. Gå tilbake ut: parallell → samme U, serie → samme I
5. Bruk metoden de ber om. Bruk «vis at»-tallene videre

Ta med **ett ferdig regnet eksempel** (des 2025 eller vår 2026, se
`huskelapp.html`). Det er den beste malen du kan ha.

**Nullstille kilder** (brukes i oppgave 3 og 4)

- Spenningskilde → **kortslutning** (ledning)
- Strømkilde → **brudd** (fjernes)

**Superposisjon (oppgave 3)**

1. Sett referanseretning/polaritet for svaret i originalkretsen
2. Én krets per kilde, de andre nullstilt. **Tegn hver**
3. Regn hver med serie-parallell og deling
4. Summer med fortegn (mot referanseretningen = minus)
5. Aldri superposisjon på effekt: P = (I'+I'')²·R

**Thévenin/Norton (oppgave 3 eller 4a)**

1. Fjern lasten, merk a og b
2. R_Th: nullstill kilder, finn R mellom a og b
3. E_Th = spenningen a–b uten last (ofte en spenningsdeling)
4. Tegn ekvivalenten: E_Th i serie med R_Th
5. Norton: R_N = R_Th, I_N = E_Th/R_Th (= kortslutningsstrøm)
6. Maks effekt: R_L = R_Th, P_max = E_Th² / (4·R_Th)

### Side 2: oppgave 2 og 4

**Knutepunkt (sjablong)**

- Velg jord (noden med flest tilkoblinger). Antall ligninger = noder − 1
- For node k: (sum 1/R til noden)·V_k − (1/R mellom k og j)·V_j = sum strøm **inn** i noden fra strømkilder
- Spenningskilde E i serie med R mot jord: gjør om til strømkilde E/R inn i noden (R står igjen)
- Strøm i en R etterpå: I = (V_k − V_j)/R. Med kilde i grenen: ta med E (ikke bare V/R!)

**Maske (sjablong)**

- Alle maskestrømmer med klokka. Antall ligninger = antall «vinduer»
- For maske k: (sum R i masken)·I_k − (felles R)·I_j = sum E i masken
- E regnes + når maskestrømmen går fra − til + gjennom kilden
- Strøm i felles gren: I_1 − I_2

**2×2 med Cramer** (løse for hånd på kalkulator)

- a·x + b·y = e, c·x + d·y = f
- D = a·d − b·c, x = (e·d − b·f)/D, y = (a·f − e·c)/D
- Sjekk: sett svaret inn i den ene ligningen

**Transient (oppgave 4), formelen som dekker alt**

x(t) = x_f + (x_i − x_f)·e^(−t/τ)

- **x_i (startverdi)**: v_C og i_L kan ikke hoppe → samme verdi rett før og rett etter bryteren
- **x_f (sluttverdi)**: lenge etter: C = brudd, L = kortslutning
- **τ**: τ = R_Th·C eller τ = L/R_Th, der R_Th er sett fra C/L med kildene nullstilt, **etter** at bryteren er flyttet
- Opplading C: v_C = E_Th(1 − e^(−t/τ)), i_C = (E_Th/R_Th)·e^(−t/τ)
- Utlading C: v_C = V_0·e^(−t/τ)
- Innkopling L: i_L = (E_Th/R_Th)(1 − e^(−t/τ)), v_L = E_Th·e^(−t/τ)
- C i serie: C1·C2/(C1+C2) (to like: C/2). C i parallell: C1 + C2

**Oppskrift oppgave 4**: skriv hvert punkt som egen linje, de gir poeng hver for seg

1. Thévenin sett fra C/L (hvis de ber om det)
2. x_i
3. x_f
4. τ
5. Sett inn i formelen
6. Skisse: akser med enhet, start, sluttverdi stiplet, τ og 5τ på tidsaksen.
   i_C og v_L starter høyt og går mot 0; v_C og i_L stiger fra 0 mot sluttverdien

**Tall og prefikser**

- e^(−1) = 0,368, 1 − e^(−1) = 0,632; etter 5τ er transienten over
- k·mA = V, V/k = mA, k·µF = ms, mH/k = µs
- k 10³, m 10⁻³, µ 10⁻⁶, n 10⁻⁹. Kalkulator: ENG-knappen gir prefiks

**Feller**

- Kortslutning/brudd byttet om ved nullstilling
- Feil R i telleren i strømdeling
- Kildepolaritet «opp ned» (se hvor + står)
- τ med motstanden fra *før* bryteren ble flyttet

## 4. Plan i eksamenslokalet (3 timer)

1. **Les alle fire oppgavene først (5 min).** Sett en strek ved det du ser at du kan.
2. **Oppgave 1 (ca. 45 min).** Ta alt. Bruk «vis at»-tallene videre.
3. **Oppgave 2 (ca. 30 min).** Tegn, merk noder/masker, sett opp ligningene med sjablongen.
   Løs bare hvis det er 2×2.
4. **Oppgave 4 (ca. 35 min).** Skriv x_i, x_f, τ og formelen med tall. Lag en skisse,
   selv om du er usikker. Står det «Thévenin» i a), gjør det, det er samme metode som oppgave 3.
5. **Oppgave 3 (ca. 35 min).** Superposisjon: tegn og løs én hjelpekrets helt før du starter på neste.
6. Resten av tiden: gå tilbake til det du hoppet over.

Alltid: tegn kretsen på nytt, skriv formelen før tallene, ta med enheter.
Riktig fremgangsmåte gir poeng selv med regnefeil, og et blankt delspørsmål gir null.

## 5. Kvelden før

- Lag arket (ca. 1 time). Hold deg til listen over.
- Løs oppgave 1 og 2 fra **vår 2026** med bare arket og kalkulatoren, og sjekk mot
  løsningsforslaget. Mangler det noe på arket, før det inn.
- Rekker du mer: oppgave 4 fra **des 2024** (RC via Thévenin), den vanligste varianten.
- Sov. Det gir mer enn én time til med 3×3-determinanter.
