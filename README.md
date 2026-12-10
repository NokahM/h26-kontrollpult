# H26 — semesterkontrollpult

Statisk nettside (ren HTML/CSS/JS, ingen build-steg) som samler ressurser for
høstsemesterets emner ett sted: en landingsside med oversikt, og en egen
temaside per emne.

**Live:** https://nokahm.github.io/h26-kontrollpult/ (GitHub Pages, deployes
automatisk fra `main`).

Teknikkene og mønstrene bak siden (arkitektur, temaer, lagring, formelpanel,
testing) er samlet i [`docs/teknikker.md`](docs/teknikker.md) for gjenbruk.

## Emner

| Kode      | Emne                              | Status |
|-----------|------------------------------------|--------|
| MoS       | Maskinvare og sikkerhet            | aktiv — ressurser lokalt |
| TSD3060   | Utvikling av sikre webtjenester    | aktiv — ressurser hos ekstern kilde |
| STAT      | Statistikk                         | kontefag — 88 eksamensoppgaver med løsning |
| PB2050    | Fysikk 2, elektrisitetslære        | kontefag — 12 kapitler, 41 eksamensoppgaver med løsning |

## Kjøre lokalt

Ingen build nødvendig — åpne `index.html` direkte i nettleseren, eller kjør
en enkel lokal server fra `site/`-mappen (unngår ev. `file://`-særtilfeller):

```
python -m http.server 8000
```

og åpne `http://localhost:8000`.

## Struktur

```
site/
  index.html                    landingsside
  subjects/<emne>/index.html    én side per emne
  subjects/<emne>/guides/       temasider (MoS, TSD3060)
  subjects/statistikk/oppgaver/ eksamensoppgaver etter tema, med løsningsforslag
  subjects/statistikk/quiz/     quizene (oppgavesett 2–5 fra emnet), med løsningsforslag
  assets/css/main.css           delt stilark + tema-tokens per emne
  assets/js/main.js             emneliste (SUBJECTS) → sidemeny, tittelfelt, innholdsfortegnelse, forside
  assets/js/status.js           status på oppgaver og kapitler (lagres i nettleseren)
  assets/js/formler.js          formelpanelet (Σ-knappen i toppfeltet)
  subjects/statistikk/formler.html  innholdet i formelpanelet for statistikk
  assets/js/math.js             laster MathJax fra CDN (kun statistikk-sidene)
  assets/js/begrep.js           forklaringsbobler på stiplede begrep (MoS og TSD3060)
  assets/js/kodeverksted.js     TSD3060-kodeverkstedet: skrivebokser med sjekk linje for linje
  assets/tikz/                  figurene (TikZ/pgfplots → inline SVG), se docs/teknikker.md §8.1
  assets/resources/<emne>/      ressursfiler (IKKE i git, se .gitignore)
```

## Legge til ressurser

**Ny side i et emne**: legg den inn i riktig gruppe i `SUBJECTS` øverst i
`assets/js/main.js`. Sidemenyen, forsideoversikten og «Blad x av y» i
tittelfeltet bygges fra den listen. Innholdsfortegnelsen i høyrekolonnen lages
automatisk fra `.section__label`, `.prose h2` og `.task` på siden. Sett
`data-updated="ÅÅÅÅ-MM-DD"` på `<body>` for datoen i tittelfeltet.

**MoS**: filene i `assets/resources/mos/` er kopiert fra `../MoS/` i
prosjektroten. Legg nye filer i mappen og en tilhørende rad i
`subjects/mos/index.html` sin ressursliste.

**MoS muntlig øving**: `subjects/mos/guides/muntlig-eksamen.html` samler 36 egenformulerte spørsmål fra forelesning 01–06 og lab 1–5. Hvert spørsmål har oppfølging, skjulte svarmomenter og egen status (`track: 'tasks'`). Kildehenvisninger per tema peker til originalenes sider/slides og kapittelguidene. Spørsmålene er øvingsmateriale, ikke offisielle eksamensoppgaver.

**MoS puggeark**: `subjects/mos/guides/puggeark.html` er generert fra `research/labs-eksamen.md` i det private repoet tegra-x1-exploit med `research/md2page.py` (`python3 research/md2page.py research/labs-eksamen.md <sti>/puggeark.html ÅÅÅÅ-MM-DD`). Rediger Markdown-filen og generer på nytt i stedet for å håndredigere HTML-en. Den inneholder ingen innlogginger; sjekk det før hver publisering.

**Statistikk**: `subjects/statistikk/oppgaver/` inneholder 88 oppgaver fra 13
tidligere PB2030-eksamenssett (juni 2020 – mai 2026), gruppert etter tema i
stedet for etter sitting, hver med et løsningsforslag som ligger skjult i et
`<details class="sol">`-element. Eksamens-PDF-ene ligger i
`assets/resources/statistikk/` (utenfor git, se under).

`subjects/statistikk/quiz/` har én side per quiz (oppgavesettene fra
emnet), nummerert fra 1 med tema i navnet, for eksempel
`quiz3-normalfordeling-sgt.html`. PDF-ene ligger med samme navn i
`assets/resources/statistikk/`. Delspørsmål som inngår i en oblig, er merket
med `<span class="tag">oblig</span>`.

**Figurer**: løsningene har 71 figurer (hendelsestrær, normalkurver med
skraverte arealer, testfigurer med forkastingsområde og teststyrke, søyler for
heltallskorreksjon, regresjonsplott og tettheter). De er tegnet i TikZ/pgfplots
og ligger som inline SVG mellom `<!-- tikz:navn -->`-markører. Tallene bak
figurene står i `assets/tikz/figurer.py`. Se `docs/teknikker.md` §8.1 for
hvordan du endrer eller lager nye.

Enkle flytdiagrammer uten tall (for eksempel tillitskjeden på MoS-siden
`prosjekt.html`) er håndtegnet inline SVG i `<figure class="flowfig">`. De
bruker klasser i stedet for farger (`.node`, `.node--root/--skip/--attack`,
`.edge`, `.t1`/`.t2`, `.lbl`), så de følger lyst og mørkt tema automatisk.

**Begrepsforklaringer**: MoS og TSD3060 har hver sin ordliste,
`subjects/<emne>/guides/ordliste.html`, med `<dl class="terms">` der hvert
begrep er en `<dt id="b-navn">` med en `<dd>` rett etter. På de andre sidene
skrives begrepet som `<a class="term" href="ordliste.html#b-navn">ord</a>`. Det
får stiplet strek, og et klikk viser forklaringen i en boble
(`assets/js/begrep.js`, som henter ordlisten første gang). Forklaringen skrives
dermed bare ett sted, og uten skript er ordet en vanlig lenke til ordlisten.
Lenk første forekomst per side, ikke i overskrifter eller kode. Siden må laste
`begrep.js`.

Sidene er vanlig, håndredigerbar HTML — legg til en ny oppgave ved å kopiere en
eksisterende `<article class="task">`-blokk. Matematikken skrives som LaTeX
mellom `\(…\)` (inline) og `\[…\]` (blokk), og rendres av MathJax som lastes
av `assets/js/math.js`. **Husk å skrive `&lt;` og `&gt;` i stedet for `<` og `>`
inne i formler** — nettleseren parser HTML før MathJax kjører, så en rå `<`
foran en bokstav blir tolket som starten på en tag og spiser resten av formelen.

**Desimaltall skrives med punktum** (`0.05`, `1.645`), også i norsk prosa, fordi
alle eksamenssettene fra 2023 og senere gjør det. Intervaller og
fordelingsparametre skilles derfor med komma: `[20.6, 26.8]`, `N(57.9, 14.0)`.

**Fysikk 2** (PB1120/PB2050): `subjects/fysikk2/kapitler/` har ett kapittel per
forelesning (12, `track: 'page'`), med lenke til forelesnings- og lab-PDF-en.
`subjects/fysikk2/oppgaver/` har 41 oppgaver fra ti eksamenssett (des 2021 – vår
2026), sortert på type (A serie-parallell, B Thévenin/Norton, C superposisjon,
D maske/knutepunkt, E transienter). `subjects/fysikk2/eksamen/` har
eksamensoversikt, prioritering, huskelappen (et forslag til det tosidige
A4-arket, som skrives ut som nøyaktig to sider: `.a4` og `@media print` i
`main.css`) og bestå-arket (`bestaa.html`): strategi for å bestå og et ark med
formler, de fire siste settene og utvalgte eldre oppgaver løst, i tre spalter
med minimale marger (`@page bestaa`) og kretsfigurene kopiert
fra oppgavesidene. Skriftstørrelsen per ark styres med `--hl` (skjerm) og
`--hl-print` (utskrift). Formelpanelet ligger i `subjects/fysikk2/formler.html`. `subjects/fysikk2/kompendium.html` er en veiviser til
labheftet (`pb1120-digital-normal.pdf`), med sidelenker inn i PDF-en og oppgavene
merket etter eksamensrelevans. `subjects/fysikk2/eksamenssett.html` lenker til de ti
eksamenssettene med løsningsforslag. De ligger i
`assets/resources/fysikk2/Eksamensoppgaver/` og er, som et bevisst unntak fra
regelen under, med i git og publisert, så lenkene virker på GitHub Pages.

**Strømanimasjon**: likestrømskretsene i oppgavene har en «Vis strøm»-knapp
som viser strømmen som prikker langs ledningene, med fart proporsjonal med
strømstyrken (superposisjon med én knapp per kilde). Strømbanene og strømmene
står i `assets/tikz/strom.py`. Skriptet legger banene inn i `fy-*.tex` og
knappene inn i sidene. Kjør det, og bygg figurene med `build.py` etterpå.
Animasjonen styres av `assets/js/strom.js`. `subjects/fysikk2/strom.html`
viser to eksempler med strømmen synlig fra start.

Kretsskjemaene er tegnet med CircuiTikZ. Felles oppsett og konvensjoner står i
`assets/tikz/krets.tex`, og hver figur er en `fy-*.tex`. De bygges med samme
`build.py` som statistikkfigurene.

**TSD3060**: ressursene ligger på et eksternt, passordbeskyttet
kurssystem (debbie.usn.no). Innlogging er *bevisst* ikke lagt inn i denne
nettsiden eller i git — se den lokale filen `TSD3060-nettside.txt` i
`H26`-mappen (ett nivå over `site/`).

Eksempelkoden og løsningsforslagene fra kurssystemet (`eksempler/` og
`losninger/`) er speilet til `assets/resources/tsd3060/` og lenket fra hver
ukeside (kodelenkene øverst). I motsetning til annet kursmateriell er de
med i git og publiseres (brukeren regner koden som åpen kildekode), unntatt
PDF-er. Kompilerte programmer, tar-baller og ferdige rotfilsystemer er med
vilje utelatt. Hent på nytt ved å speile de to
katalogene fra debbie (Basic Auth, kataloglisting er på). To unntak ved
speilingen: debbie kjører `.cgi`-filer i stedet for å levere dem (403), så
de er kopiert ordrett fra `<pre>`-blokkene i notatene. Og kataloger med egen
`index.html` (for eksempel `web-app/` og `tjenerside_og_klientside/web/`)
viser ingen katalogliste, så filene der må hentes enkeltvis.

Praktiske fallgruver og feil i kursets eksempler markeres med
`<div class="pitfall">` (tittel i `.pitfall__title`).

## Hvorfor ressursfilene ikke er i git

`assets/resources/*/*` er ekskludert i `.gitignore`. Kursmateriell
(forelesningsslides, lab-PDF-er, bokkapittel) er opphavsrettsbeskyttet —
det bør ikke havne i et repo som pushes til en offentlig GitHub
Pages-side. Lenkene på MoS-siden fungerer lokalt og i et privat repo, men
filene følger ikke med i en offentlig publisering med mindre du bevisst
velger noe annet (privat repo, eller fjerne filene fra `.gitignore`).

## Status på oppgaver og kapitler

Hver statistikkoppgave og hvert kapittel eller hver uke i MoS og TSD3060 kan få
en av fire statuser: ikke gjort (standard), forstått, må repeteres og ikke
forstått. Det styres av `track` i `SUBJECTS` i `main.js`: `track: 'page'` gir
siden én status, og `track: 'tasks'` gir hver `<article class="task" id="…">` på
siden egen status (sett også `tasks: N` til antallet oppgaver på siden).
Oppgavens `id` er nøkkelen, så ikke endre id-en på en oppgave som allerede har
fått status. Alt dette er felles for alle emnene: en ny oppgaveside i et annet
emne får status, fremdrift og fargekoder uten ekstra kode.

Du setter status i oppgaveboksen eller øverst og nederst på kapittelsiden.
Oversikten vises flere steder:

- **Høyrekolonnen:** fremdrift for siden med antall per status (bare
  fargeforklaring, ikke klikkbar). Hver oppgave i «På denne siden» har en
  fargekodet boks: hvit = ikke gjort, rød = ikke forstått, gul = må repeteres,
  grønn = forstått.
- **Sidemenyen:** en fremdriftsstolpe per tema eller kapittel.
- **Emnesiden:** fire kolonner med lenker til nøyaktig hvilke oppgaver og
  kapitler som har hver status.
- **Forsiden:** en fremdriftslinje per emne.

Statusene lagres i nettleserens `localStorage` (`h26-status`). Lagringen er
knyttet til adressen, så localhost og GitHub Pages har hver sin. Bruk «Last ned
statusfil» og «Hent statusfil» nederst på forsiden for sikkerhetskopi eller
flytting. Emnesiden henter oppgavesidene for å liste oppgaver uten status, og
det virker bare over http (localhost eller GitHub Pages), ikke fra `file://`.

## Kodeverksted (TSD3060)

`subjects/tsd3060/guides/kodeverksted.html` har 13 skriveoppgaver med en kodeboks.
«Gå gjennom linje for linje» farger hver linje: grønn (riktig del av
løsningen), gul (virker, men kan bli bedre), rød (feil) og grå (ikke vurdert).
Til slutt listes kravene som mangler. Sjekken er regelbasert og kjører ikke
koden. Reglene, startkoden og hintene ligger i `TASKS` i
`assets/js/kodeverksted.js`, nøklet på oppgavens `id`. Oppgaveteksten og
løsningsforslaget (`pre[data-fasit]`) står i HTML-en. Koden brukeren skriver,
lagres i `localStorage` (`h26-kodeverksted`).

Ny oppgave: legg til en `<article class="task">` med `<div data-kv="id">` og
løsningsforslaget, legg reglene i `TASKS` og øk `tasks`/`meta` i `SUBJECTS`.
Kjør `node docs/test-kodeverksted.js`. Alle løsningsforslag skal bli grønne.

## Påminnelser

Et emne kan ha `reminders` i `SUBJECTS` (`main.js`), hver med `id`, `title` og
`html`. De vises som et rødt banner øverst på alle emnets sider og på forsiden.
Bruk vanlig tekst og Unicode i `html`, ikke LaTeX, fordi forsiden ikke laster
MathJax. «Jeg har øvd» krymper banneret til én grønn linje, men fjerner det
aldri. Valget lagres i `localStorage` (`h26-paaminnelser`), og knappen angrer det.
Ingen emner har påminnelser nå.

## Formelpanel

Emner med `formulas` i `SUBJECTS` (`main.js`) får en Σ-knapp i toppfeltet. Den
åpner et halvgjennomsiktig panel fra høyre med formler, korte forklaringer og
eksempler. Panelet blokkerer ikke siden bak, så du kan jobbe med en oppgave
mens det er åpent. Tastatur: `F` åpner og lukker, `Esc` lukker. Om panelet var
åpent, huskes mellom sidene.

Klikk på en regel i panelet for å **feste** den. Panelet lukkes, og regelen blir
liggende i et flytende, halvgjennomsiktig kort oppe til høyre. Kortet kan dras
etter overskriften, eller flyttes med piltastene når overskriften har fokus, og
fjernes med ×. Størrelsen endres med håndtaket nede til høyre (dra, eller
piltaster når håndtaket har fokus; dobbeltklikk nullstiller). Skrift og
Venn-diagram skalerer med bredden, symbolboksen får flere kolonner når kortet
blir bredt, og formler som ikke får plass skaleres ned. Du kan feste flere
regler samtidig. Festede regler med posisjon og
størrelse huskes per emne (`h26-formler-pins-<emne>`). Regelens id bygger på
seksjonens id og regelens overskrift, så endrer du en overskrift i formelfila,
forsvinner et kort som var festet med den gamle.

Innholdet ligger i en egen fil per emne, for statistikk
`subjects/statistikk/formler.html`. Hver `<section id="…" data-short="…">` blir
en hopp-lenke, og hver regel er en `<div class="rule">` med overskrift, formel
(`\[ … \]`), forklaring og eventuelt eksempel. Flere formler i samme regel
stables med `\begin{gathered} … \\ … \end{gathered}` så de får plass i
panelet. For å gi fysikk 2 et formelpanel senere: lag
`subjects/fysikk2/formler.html` og sett `formulas` på emnet. Filen hentes med
`fetch`, så panelet virker via localhost og GitHub Pages, ikke fra `file://`.

## Design

Laget for PC-skjerm. Rotskriften skalerer med bredden som er tilgjengelig for
innholdet (skjermbredde minus sidemenyen når den er åpen), og hovedkolonnen
fyller resten. Hele layouten står i rem og ser derfor lik ut på 16:10 og 16:9 i
alle størrelser, bare større eller mindre. Lukkes sidemenyen, brukes plassen.

Emner med `mobile: true` i `SUBJECTS` (foreløpig MoS) har også et mobiloppsett
under 900 px: bare lesekolonnen vises, menyknappen åpner sidemenyen som en skuff
fra venstre, og knappen øverst til høyre åpner tittelfelt og «På denne siden»
fra høyre. Bakteppet, Esc eller et klikk på en lenke lukker skuffen.

Oppsettet har tre kolonner: sidemeny med sidene i gjeldende emne, en lesekolonne
på omtrent 44rem, og en høyrekolonne med tittelfelt og «På denne siden».
Tittelfeltet (emne, del, omfang, blad, oppdatert) er lånt fra tekniske tegninger.

Hver side setter `<body class="theme-…">`, som velger emnefargen `--accent` i
`assets/css/main.css`. Fargen brukes kun som tekst: kode, nummer, markering av
gjeldende side.

Temaet velges med sol- og måneknappene oppe til høyre i toppfeltet. Uten et
valg følger siden systemets innstilling.
Valget lagres i `localStorage` (`h26-theme`) og settes av et lite skript i
`<head>`, så siden ikke blinker ved lasting. Det lyse temaet har lysegrå bunn
(`#f4f5f7`), og emne- og statusfargene er mørkere enn i det mørke temaet slik at
teksten holder minst 4,5:1 i kontrast.

Skrift: Barlow og Barlow Semi Condensed til grensesnitt og titler, Literata til
lesetekst. Formlene rendres av MathJax.
