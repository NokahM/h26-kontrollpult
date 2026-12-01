# H26 — semesterkontrollpult

Statisk studieside (HTML/CSS/vanilla JS, ingen byggesteg) for høstsemesteret
2026 ved USN. Fire emner: MoS, TSD3060, Statistikk (PB2030, konte) og Fysikk 2
(PB2050, konte). Brukeren følger fremdriften sin på oppgaver og kapitler her.

- **Repo:** NokahM/h26-kontrollpult, publisert med GitHub Pages:
  https://nokahm.github.io/h26-kontrollpult/
- **Språk:** innhold, kommentarer og svar til brukeren på norsk. Commit-meldinger
  på engelsk (conventional commits).
- **Kjøre lokalt:** `python -m http.server` i `site/` (emnesiden trenger http,
  ikke `file://`).

## Dokumentasjon

- `README.md` — struktur, legge til sider og ressurser, status på oppgaver,
  formelpanel, design. Les denne først.
- `docs/teknikker.md` — arkitektur, mønstre, cache-busting, testing med
  headless Edge og sjekklister.
- Toppkommentarene i `assets/js/*.js` — hvert skripts ansvar.
  `SUBJECTS` i `assets/js/main.js` er eneste kilde til emner og sider.

## MoS-presentasjonen (Fusée Gelée)

Lysbildene til miniprosjektet er HTML, ikke PowerPoint (Claude-tillegget i
PowerPoint er sperret på brukerens USN-konto): `subjects/mos/guides/lysbilder.html`.
Hvert lysbilde er en `<section>`, talenotatet er `<aside>` sist i den.
Presentatørvisning: P åpner et eget vindu med notater, neste lysbilde og
tidtaker, synkronisert med lysbildevinduet. Elementer med `data-step="k"` vises
trinnvis (→ viser neste trinn før neste lysbilde). Bilder ligger i
`assets/img/mos/` og er publisert: bare fritt lisensierte bilder (Wikimedia
Commons), kreditert på lysbildet og på lysbildet «Bildekilder». Brukeren presenterer fra én PC
med HDMI (Win+P → Utvid). Brukerveiledning og hurtigtaster står i seksjonen
«Vise lysbildene» (`#vise`) i `subjects/mos/guides/presentasjon.html`; bruk den
når brukeren spør hvordan det virker. Den eldre `BootROM_Fusee_Gelee.pptx` i
`Documents/ChatGPT/Maskinvare og sikkerhet/` er fra før faglærers
tilbakemelding og skal ikke brukes.

## Regler som ikke må brytes

- **Status-nøkler:** ikke endre `id` på eksisterende `<article class="task">`
  eller filnavn på sider med `track` i `SUBJECTS`. Lagret fremdrift går tapt.
- **Cache-busting:** etter endringer i CSS/JS, øk `?v=N` på asset-lenkene i
  alle HTML-sidene.
- **Desktop først** (16:10). Mobil finnes bare for emner med `mobile: true` i
  `SUBJECTS` (foreløpig MoS): under 900 px vises bare lesekolonnen, og
  sidemenyen og høyrekolonnen åpnes som skuffer (se «Mobil» i `main.css`).
  Desktop-oppsettet skal ikke endres av mobilreglene.
- **Kursmateriell** (`assets/resources/*/*`) er med vilje utenfor git. Unntak:
  TSD3060-kode i `assets/resources/tsd3060/{eksempler,losninger}/` publiseres,
  og det gjør også Fysikk 2-eksamenssettene med løsningsforslag i
  `assets/resources/fysikk2/Eksamensoppgaver/` (brukerens valg). Forelesninger,
  labhefter og kompendiet holdes lokalt.
- **Studieinnhold:** riktig fremgangsmåte slik den forventes på eksamen er
  viktigere enn eksakt svar.
