// H26 — navigasjon, tittelfelt og innholdsfortegnelse.
//
// Alt som går igjen på tvers av sidene bygges her fra én liste (SUBJECTS):
//   * sidemenyen: på forsiden de fire emnene, inne i et emne kun emnets sider
//   * høyrekolonnen: tittelfelt + «På denne siden» (fra overskriftene)
//   * emneoversikten på forsiden
// Ny side? Legg den til i riktig gruppe under, og lenk den fra emnesiden.
// track: 'page' gir siden én status (kapitler, uker); track: 'tasks' gir hver
// .task på siden egen status, og tasks: N er antallet oppgaver på siden.
// Statusene selv håndteres av status.js.
// formulas: '…/formler.html' gir emnet et formelpanel (formler.js).
// reminders: [{ id, title, html }] gir et påminnelsesbanner øverst på alle emnets
// sider og på forsiden (buildReminders).
(function () {
  var root = document.documentElement;
  var script = document.currentScript;
  var BASE = script.src.replace(/assets\/js\/main\.js([?#].*)?$/, '');
  var KEY = 'h26-sidebar';

  var SUBJECTS = [
    {
      id: 'mos', code: 'MoS', course: 'VE3270/TSD3050', kind: 'emne', short: 'Maskinvare og sikkerhet',
      mobile: true,
      name: 'Maskinvare og sikkerhet',
      desc: 'Bootloadere, SWD og UART, Bluetooth Low Energy, MQTT, effektanalyse og spenningsglitching.',
      scope: '6 kapitler med lab',
      href: 'subjects/mos/index.html',
      groups: [
        { label: 'Kapitler', items: [
          { n: '1', title: 'Introduksjon', part: 'Kapittel 1', track: 'page', href: 'subjects/mos/guides/01-intro.html' },
          { n: '2', title: 'Bootloader, SWD og UART', part: 'Kapittel 2', track: 'page', meta: 'lab 1', href: 'subjects/mos/guides/02-bootloader-swd-uart.html' },
          { n: '3', title: 'Bluetooth Low Energy', part: 'Kapittel 3', track: 'page', meta: 'lab 2', href: 'subjects/mos/guides/03-ble.html' },
          { n: '4', title: 'MicroPython og MQTT', part: 'Kapittel 4', track: 'page', meta: 'lab 3', href: 'subjects/mos/guides/04-micropython-mqtt.html' },
          { n: '5', title: 'Effektanalyse', part: 'Kapittel 5', track: 'page', meta: 'lab 4', href: 'subjects/mos/guides/05-effektanalyse.html' },
          { n: '6', title: 'Glitching', part: 'Kapittel 6', track: 'page', meta: 'lab 5', href: 'subjects/mos/guides/06-glitching.html' }
        ] },
        { label: 'Labene', items: [
          { n: 'L1', title: 'Lab 1: SWD og bootloader', part: 'Lab-oppsummering', track: 'page', href: 'subjects/mos/guides/lab-1.html' },
          { n: 'L2', title: 'Lab 2: Bluetooth LE', part: 'Lab-oppsummering', track: 'page', href: 'subjects/mos/guides/lab-2.html' },
          { n: 'L3', title: 'Lab 3: MicroPython og MQTT', part: 'Lab-oppsummering', track: 'page', href: 'subjects/mos/guides/lab-3.html' },
          { n: 'L4', title: 'Lab 4: Effektanalyse', part: 'Lab-oppsummering', track: 'page', href: 'subjects/mos/guides/lab-4.html' },
          { n: 'L5', title: 'Lab 5: Spenningsglitching', part: 'Lab-oppsummering', track: 'page', href: 'subjects/mos/guides/lab-5.html' }
        ] },
        { label: 'Eksamen', items: [
          { title: 'Muntlige eksamensspørsmål', part: 'Eksamensøving', meta: '36', tasks: 36, track: 'tasks', href: 'subjects/mos/guides/muntlig-eksamen.html' },
          { title: 'Puggeark', part: 'Eksamensøving', meta: 'mobil', href: 'subjects/mos/guides/puggeark.html' }
        ] },
        { label: 'Om emnet', items: [
          { title: 'Emneplan', part: 'Om emnet', href: 'subjects/mos/guides/emneplan.html' },
          { title: 'Ordliste', part: 'Om emnet', href: 'subjects/mos/guides/ordliste.html' }
        ] },
        { label: 'Miniprosjekt', items: [
          { title: 'Tillitskjeden og boot ROM', part: 'Miniprosjekt', href: 'subjects/mos/guides/tillitskjede.html' },
          { title: 'Fusée Gelée og pensum', part: 'Miniprosjekt', href: 'subjects/mos/guides/prosjekt.html' },
          { title: 'Rapportsammendrag', part: 'Miniprosjekt', href: 'subjects/mos/guides/prosjekt-rapport.html' },
          { title: 'Presentasjon', part: 'Miniprosjekt', meta: '10 min', href: 'subjects/mos/guides/presentasjon.html' },
          { title: 'Lysbilder', part: 'Miniprosjekt', meta: '19', href: 'subjects/mos/guides/lysbilder.html' },
          { title: 'Øvingsmanus', part: 'Miniprosjekt', meta: 'øving', href: 'subjects/mos/guides/ovingsmanus.html' }
        ] }
      ]
    },
    {
      id: 'tsd3060', code: 'TSD3060', course: 'TSD3060', kind: 'emne', short: 'Sikre webtjenester',
      name: 'Utvikling av sikre webtjenester',
      desc: 'HTTP-tjenere i C, SQL-injeksjon og autentisering, konteinere, HTML/XML/CSS, CGI, JavaScript og innlogging med sesjoner.',
      scope: '8 uker, JavaScript, øvingsplan, kodeverksted og prøveeksamen',
      href: 'subjects/tsd3060/index.html',
      groups: [
        { label: 'Uker', items: [
          { n: '33', title: 'HTTP, port 80/443 og REST', part: 'Uke 33', track: 'page', href: 'subjects/tsd3060/guides/33-http-rest.html' },
          { n: '34', title: 'SQLite, injeksjon og autentisering', part: 'Uke 34', track: 'page', href: 'subjects/tsd3060/guides/34-sqlite-injeksjon-autentisering.html' },
          { n: '35', title: 'chroot og konteinere', part: 'Uke 35', track: 'page', href: 'subjects/tsd3060/guides/35-chroot-konteinere.html' },
          { n: '36', title: 'Podman, Docker og Compose', part: 'Uke 36', track: 'page', href: 'subjects/tsd3060/guides/36-podman-docker-compose.html' },
          { n: '37', title: 'HTML, XML og CSS', part: 'Uke 37', track: 'page', href: 'subjects/tsd3060/guides/37-html-xml-css.html' },
          { n: '38', title: 'CGI og HTML-skjema', part: 'Uke 38', track: 'page', href: 'subjects/tsd3060/guides/38-cgi-html-skjema.html' },
          { n: 'JS', title: 'JavaScript og fetch', part: 'Hjemmelekse uke 38–39', track: 'page', href: 'subjects/tsd3060/guides/38-39-javascript.html' },
          { n: '39', title: 'Sammensatt eksempel', part: 'Uke 39', track: 'page', href: 'subjects/tsd3060/guides/39-sammensatt-eksempel.html' },
          { n: '40', title: 'Innlogging og sesjoner', part: 'Uke 40', track: 'page', href: 'subjects/tsd3060/guides/40-innlogging-sesjoner.html' }
        ] },
        { label: 'Eksamen', items: [
          { title: 'Eksamensoversikt', part: 'Eksamensforberedelse', href: 'subjects/tsd3060/guides/eksamensoversikt.html' },
          { title: 'Eksamensanalyse', part: 'Eksamensforberedelse', href: 'subjects/tsd3060/guides/eksamensanalyse.html' },
          { title: 'Øvingsplan', meta: '19', tasks: 19, track: 'tasks', part: 'Lese- og skriveoppgaver', href: 'subjects/tsd3060/guides/ovingsplan.html' },
          { title: 'Kodeverksted', meta: '13', tasks: 13, track: 'tasks', part: 'Skriv kode og få den sjekket', href: 'subjects/tsd3060/guides/kodeverksted.html' },
          { title: 'Prøveeksamen H26', meta: '7', tasks: 7, track: 'tasks', part: 'Prøveeksamen med sensorveiledning', href: 'subjects/tsd3060/guides/proveeksamen.html' }
        ] },
        { label: 'Om emnet', items: [
          { title: 'Emneplan', part: 'Om emnet', href: 'subjects/tsd3060/guides/emneplan.html' },
          { title: 'Ordliste', part: 'Om emnet', href: 'subjects/tsd3060/guides/ordliste.html' }
        ] },
        { label: 'Andre steder', items: [
          { title: 'Kurssystemet', meta: 'debbie', external: true, href: 'https://debbie.usn.no/tsd3060/' }
        ] }
      ]
    },
    {
      id: 'statistikk', code: 'PB2030', course: 'PB2030', kind: 'konte',
      formulas: 'subjects/statistikk/formler.html',
      name: 'Statistikk',
      desc: 'Eksamensoppgaver fra 13 tidligere sett, sortert på tema, med løsningsforslag.',
      scope: '88 oppgaver og 4 quizer',
      href: 'subjects/statistikk/index.html',
      groups: [
        { label: 'Start her', items: [
          { title: 'Eksamensoversikt', part: 'Eksamensforberedelse', href: 'subjects/statistikk/oppgaver/00-eksamensoversikt.html' },
          { title: 'Prioritering', part: 'Eksamensforberedelse', href: 'subjects/statistikk/oppgaver/prioritering.html' },
          { title: 'Formelsamling og tabeller', part: 'Vedlegg', href: 'subjects/statistikk/oppgaver/10-formelsamling.html' }
        ] },
        // Sortert etter hvor mange av de 13 settene temaet er med i; ved likt
        // antall etter andel av poengene i settene fra 2023 og senere.
        { label: 'Oppgaver etter tema', items: [
          { n: '8', title: 'Hypotesetesting', meta: '13', tasks: 13, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/08-hypotesetesting.html' },
          { n: '5', title: 'Normalfordeling', meta: '11', tasks: 11, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/05-normalfordeling.html' },
          { n: '6', title: 'Sentralgrenseteoremet', meta: '10', tasks: 10, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/06-sentralgrenseteoremet.html' },
          { n: '3', title: 'Diskrete fordelinger', meta: '12', tasks: 12, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/03-diskrete-fordelinger.html' },
          { n: '1', title: 'Sannsynlighet og hendelsestre', meta: '10', tasks: 10, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/01-sannsynlighet.html' },
          { n: '7', title: 'Konfidensintervall', meta: '12', tasks: 12, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/07-konfidensintervall.html' },
          { n: '2', title: 'Kombinatorikk og hypergeometrisk', meta: '8', tasks: 8, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/02-kombinatorikk.html' },
          { n: '4', title: 'Tetthet og eksponentialfordeling', meta: '7', tasks: 7, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/04-kontinuerlige-fordelinger.html' },
          { n: '9', title: 'Regresjon og korrelasjon', meta: '5', tasks: 5, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/statistikk/oppgaver/09-regresjon.html' }
        ] },
        { label: 'Quiz', items: [
          { n: 'Q1', title: 'Sannsynlighet', meta: '4', tasks: 4, track: 'tasks', part: 'Quiz med løsning', href: 'subjects/statistikk/quiz/quiz1-sannsynlighet.html' },
          { n: 'Q2', title: 'Diskrete fordelinger', meta: '5', tasks: 5, track: 'tasks', part: 'Quiz med løsning', href: 'subjects/statistikk/quiz/quiz2-diskrete-fordelinger.html' },
          { n: 'Q3', title: 'Normalfordeling og SGT', meta: '3', tasks: 3, track: 'tasks', part: 'Quiz med løsning', href: 'subjects/statistikk/quiz/quiz3-normalfordeling-sgt.html' },
          { n: 'Q4', title: 'Hypotesetest og regresjon', meta: '4', tasks: 4, track: 'tasks', part: 'Quiz med løsning', href: 'subjects/statistikk/quiz/quiz4-hypotesetest-regresjon.html' }
        ] }
      ]
    },
    {
      id: 'fysikk2', code: 'PB2050', course: 'PB1120/PB2050', kind: 'konte', short: 'Elektrisitetslære',
      formulas: 'subjects/fysikk2/formler.html',
      name: 'Fysikk 2, elektrisitetslære',
      desc: 'Tolv kapitler fra forelesningene og 41 eksamensoppgaver fra ti sett, sortert på oppgavetype, med løsningsforslag.',
      scope: '12 kapitler og 41 oppgaver',
      href: 'subjects/fysikk2/index.html',
      groups: [
        { label: 'Start her', items: [
          { title: 'Eksamensoversikt', part: 'Eksamensforberedelse', href: 'subjects/fysikk2/eksamen/oversikt.html' },
          { title: 'Prioritering', part: 'Eksamensforberedelse', href: 'subjects/fysikk2/eksamen/prioritering.html' },
          { title: 'Huskelappen (A4-arket)', part: 'Eksamensforberedelse', href: 'subjects/fysikk2/eksamen/huskelapp.html' },
          { title: 'Bestå-arket', part: 'Eksamensforberedelse', href: 'subjects/fysikk2/eksamen/bestaa.html' },
          { title: 'Eksamenssett', part: 'Eksamensforberedelse', href: 'subjects/fysikk2/eksamenssett.html' },
          { title: 'Kompendiet', part: 'Kursmateriell', href: 'subjects/fysikk2/kompendium.html' },
          { title: 'Se strømmen', part: 'Animasjoner', href: 'subjects/fysikk2/strom.html' }
        ] },
        // I samme rekkefølge som oppgavene står i settene: O1 er alltid serie-parallell,
        // O4 er alltid transient. O2 og O3 bytter på de tre metodetypene i midten.
        { label: 'Eksamensoppgaver etter type', items: [
          { n: 'A', title: 'Serie-parallell og effekt', meta: '11', tasks: 11, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/fysikk2/oppgaver/1-serie-parallell.html' },
          { n: 'B', title: 'Thévenin, Norton og maks effekt', meta: '7', tasks: 7, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/fysikk2/oppgaver/2-thevenin-norton.html' },
          { n: 'C', title: 'Superposisjon', meta: '5', tasks: 5, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/fysikk2/oppgaver/3-superposisjon.html' },
          { n: 'D', title: 'Maske- og knutepunktsanalyse', meta: '8', tasks: 8, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/fysikk2/oppgaver/4-maske-knutepunkt.html' },
          { n: 'E', title: 'Transienter i RC og RL', meta: '10', tasks: 10, track: 'tasks', part: 'Oppgaver med løsning', href: 'subjects/fysikk2/oppgaver/5-transienter.html' }
        ] },
        { label: 'Kapitler (forelesningene)', items: [
          { n: '1', title: 'Strøm, spenning og resistans', part: 'Kapittel 1', track: 'page', href: 'subjects/fysikk2/kapitler/01-strom-spenning-resistans.html' },
          { n: '2', title: 'Ohms lov, effekt og energi', part: 'Kapittel 2', track: 'page', href: 'subjects/fysikk2/kapitler/02-ohms-lov-effekt.html' },
          { n: '3', title: 'Seriekretser og KVL', part: 'Kapittel 3', track: 'page', href: 'subjects/fysikk2/kapitler/03-seriekretser-kvl.html' },
          { n: '4', title: 'Parallellkretser og KCL', part: 'Kapittel 4', track: 'page', href: 'subjects/fysikk2/kapitler/04-parallellkretser-kcl.html' },
          { n: '5', title: 'Serie-parallellkretser', part: 'Kapittel 5', track: 'page', href: 'subjects/fysikk2/kapitler/05-serie-parallell.html' },
          { n: '6', title: 'Kildekonvertering og superposisjon', part: 'Kapittel 6', track: 'page', href: 'subjects/fysikk2/kapitler/06-kildekonvertering-superposisjon.html' },
          { n: '7', title: 'Thévenin, Norton og maks effekt', part: 'Kapittel 7', track: 'page', href: 'subjects/fysikk2/kapitler/07-thevenin-norton.html' },
          { n: '8', title: 'Ligningssett og grenstrømmer', part: 'Kapittel 8', track: 'page', href: 'subjects/fysikk2/kapitler/08-grenstrom-cramer.html' },
          { n: '9', title: 'Maskestrømsanalyse', part: 'Kapittel 9', track: 'page', href: 'subjects/fysikk2/kapitler/09-maskestrom.html' },
          { n: '10', title: 'Knutepunktsanalyse', part: 'Kapittel 10', track: 'page', href: 'subjects/fysikk2/kapitler/10-knutepunkt.html' },
          { n: '11', title: 'Kondensatoren', part: 'Kapittel 11', track: 'page', href: 'subjects/fysikk2/kapitler/11-kondensatoren.html' },
          { n: '12', title: 'Spolen', part: 'Kapittel 12', track: 'page', href: 'subjects/fysikk2/kapitler/12-spolen.html' }
        ] }
      ]
    }
  ];

  /* ---- hjelpere --------------------------------------------------------- */

  function abs(href) { return /^https?:/.test(href) ? href : BASE + href; }
  function bare(u) { return decodeURI(u.split('#')[0].split('?')[0]); }
  var HERE = bare(location.href);
  function isHere(href) { return bare(abs(href)) === HERE; }
  // Stabil nøkkel for en side: 'statistikk/oppgaver/05-normalfordeling'
  function pageKey(href) { return href.replace(/^subjects\//, '').replace(/\.html$/, ''); }

  // h('a.navlink', {href: …}, [children]) — liten DOM-bygger
  function h(tag, attrs, kids) {
    var parts = tag.split('.');
    var el = document.createElement(parts[0]);
    if (parts.length > 1) el.className = parts.slice(1).join(' ');
    for (var k in attrs || {}) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === 'text') el.textContent = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    [].concat(kids || []).forEach(function (c) {
      if (c == null) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }

  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? m[3] + '.' + m[2] + '.' + m[1] : '';
  }

  function slug(text) {
    return text.toLowerCase()
      .replace(/[æ]/g, 'ae').replace(/[ø]/g, 'o').replace(/[å]/g, 'a')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'seksjon';
  }

  var subject = null, page = null;
  SUBJECTS.forEach(function (s) {
    if (HERE.indexOf(bare(abs('subjects/' + s.id + '/'))) === 0) subject = s;
  });
  if (subject) {
    if (isHere(subject.href)) page = { title: 'Oversikt', part: 'Oversikt' };
    subject.groups.forEach(function (g) {
      g.items.forEach(function (it) { if (!it.external && isHere(it.href)) page = it; });
    });
    document.body.setAttribute('data-subject', subject.id);
    if (subject.mobile) root.setAttribute('data-mobile', '');
  }

  var gridIcon = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="1.5" width="5" height="5"/><rect x="9.5" y="1.5" width="5" height="5"/><rect x="1.5" y="9.5" width="5" height="5"/><rect x="9.5" y="9.5" width="5" height="5"/></svg>';

  /* ---- sidemeny --------------------------------------------------------- */

  function navlink(item, subjectId) {
    var current = !item.external && isHere(item.href);
    return h('a.navlink', {
      href: abs(item.href),
      'aria-current': current ? 'page' : null,
      target: item.external ? '_blank' : null,
      rel: item.external ? 'noopener' : null,
      'data-subject': subjectId || null,
      'data-key': item.track ? pageKey(item.href) : null,
      'data-track': item.track || null
    }, [
      h('span.navlink__n', { text: item.n || '' }),
      h('span.navlink__title', { text: item.title }),
      item.meta ? h('span.navlink__meta', { text: item.meta }) : null
    ]);
  }

  function buildSidebar(aside) {
    var nav = h('nav.sidebar__nav', { 'aria-label': subject ? subject.name : 'Emner' });

    if (!subject) {
      aside.appendChild(h('a.sidebar__brand', { href: abs('index.html'), 'aria-current': 'page' }, [
        h('span.sidebar__brand-mark', {}, []), 'H26 kontrollpult'
      ]));
      aside.querySelector('.sidebar__brand-mark').innerHTML = gridIcon;
      [['emne', 'Emner'], ['konte', 'Kontefag']].forEach(function (grp) {
        nav.appendChild(h('div.sidebar__group-label', { text: grp[1] }));
        SUBJECTS.filter(function (s) { return s.kind === grp[0]; }).forEach(function (s) {
          nav.appendChild(h('a.navlink.navlink--subject', { href: abs(s.href), 'data-subject': s.id }, [
            h('span.navlink__code', { text: s.code }),
            h('span.navlink__title', { text: s.short || s.name })
          ]));
        });
      });
    } else {
      var home = h('a.sidebar__home', { href: abs('index.html') }, [h('span.sidebar__brand-mark'), 'Alle emner']);
      home.firstChild.innerHTML = gridIcon;
      aside.appendChild(home);

      aside.appendChild(h('div.sidebar__subject', {}, [
        h('span.sidebar__code', {}, [
          subject.code,
          subject.kind === 'konte' ? h('span.sidebar__kind', { text: 'kontefag' }) : null
        ]),
        h('span.sidebar__name', { text: subject.name })
      ]));

      nav.appendChild(navlink({ title: 'Oversikt', href: subject.href }));
      subject.groups.forEach(function (g) {
        nav.appendChild(h('div.sidebar__group-label', { text: g.label }));
        g.items.forEach(function (it) { nav.appendChild(navlink(it)); });
      });
      if (!subject.groups.length) {
        nav.appendChild(h('p.sidebar__empty', { text: 'Ingen sider ennå.' }));
      }
    }
    aside.appendChild(nav);
  }

  /* ---- høyrekolonne: tittelfelt + innhold ------------------------------- */

  function cell(label, value, cls) {
    return h('div.titleblock__cell' + (cls ? '.' + cls : ''), {}, [
      h('dt', { text: label }),
      value.nodeType ? h('dd', {}, [value]) : h('dd', { text: value })
    ]);
  }

  function buildRail(content) {
    var mainCol = h('div.content__main');
    var rem = buildReminders([subject], false);
    if (rem) mainCol.appendChild(rem);
    while (content.firstChild) mainCol.appendChild(content.firstChild);
    content.appendChild(mainCol);
    content.classList.add('has-rail');

    var statusEl = content.querySelector('.page-header__status');
    var scope = statusEl ? statusEl.textContent.trim() : '';
    scope = scope.replace(/^(\d+) oppgaver · (\d+) sett$/, '$1 oppgaver fra $2 eksamenssett');
    var updated = formatDate(document.body.getAttribute('data-updated'));

    // «Blad 5 av 12»: sidens plass blant emnets sider, oversikten medregnet
    var sheets = [subject.href];
    subject.groups.forEach(function (g) {
      g.items.forEach(function (it) { if (!it.external) sheets.push(it.href); });
    });
    var sheetNo = 0;
    sheets.forEach(function (href, i) { if (isHere(href)) sheetNo = i + 1; });
    var sheet = sheetNo ? sheetNo + ' av ' + sheets.length : '–';

    var block = h('dl.titleblock', {}, [
      cell('Emne', h('span', {}, [
        h('span.titleblock__code', { text: subject.course }),
        h('span.titleblock__name', { text: subject.name })
      ]), 'titleblock__cell--wide'),
      cell('Del', page ? page.part : '', 'titleblock__cell--wide'),
      cell('Omfang', scope || subject.scope, 'titleblock__cell--wide'),
      cell('Blad', sheet, 'titleblock__cell--sheet'),
      cell('Oppdatert', updated || '–')
    ]);

    // Innholdsfortegnelse: seksjoner, nummererte avsnitt og oppgaver
    var targets = [].slice.call(mainCol.querySelectorAll('.section__label, .prose h2, .task'));
    var list = h('ol.toc__list');
    var entries = [];
    var sectionNo = 0;
    var used = {};
    targets.forEach(function (t) {
      var level = 1, label, num = '';
      if (t.classList.contains('task')) {
        level = 2;
        var src = t.querySelector('.task__src');
        var title = t.querySelector('.task__title');
        label = (title ? title.textContent : '') ;
        num = src ? src.textContent.replace(/\s*&.*$/, '') : '';
      } else if (t.tagName === 'H2') {
        sectionNo += 1;
        num = String(sectionNo);
        label = t.textContent;
      } else {
        label = t.textContent;
      }
      if (!t.id) {
        var id = slug(label), base = id, i = 2;
        while (used[id] || document.getElementById(id)) id = base + '-' + i++;
        t.id = id;
      }
      used[t.id] = true;
      var a = h('a.toc__link', { href: '#' + t.id, title: (num ? num + ' · ' : '') + label.trim() }, [
        num ? h('span.toc__num', { text: num }) : null,
        h('span.toc__text', { text: label.trim() })
      ]);
      list.appendChild(h('li.toc__item.toc__item--l' + level, { 'data-task': level === 2 ? t.id : null }, [a]));
      entries.push({ target: t, link: a });
    });

    var rail = h('aside.rail', { 'aria-label': 'Om siden' }, [block]);
    if (entries.length > 1) {
      rail.appendChild(h('nav.toc', { 'aria-label': 'På denne siden' }, [
        h('p.toc__label', { text: 'På denne siden' }), list
      ]));
    }
    content.appendChild(rail);

    // Marker avsnittet du leser
    if (entries.length > 1) {
      var ticking = false;
      var spy = function () {
        ticking = false;
        var line = 120, current = entries[0];
        entries.forEach(function (e) { if (e.target.getBoundingClientRect().top <= line) current = e; });
        entries.forEach(function (e) {
          if (e === current) e.link.setAttribute('aria-current', 'true');
          else e.link.removeAttribute('aria-current');
        });
      };
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(spy); }
      }, { passive: true });
      spy();
    }
  }

  /* ---- påminnelser ------------------------------------------------------ */

  // reminders i SUBJECTS vises øverst på alle emnets sider og på forsiden.
  // «Jeg har øvd» krymper banneret til en smal linje, men fjerner det aldri.
  var RKEY = 'h26-paaminnelser';
  function doneMap() { try { return JSON.parse(localStorage.getItem(RKEY) || '{}'); } catch (e) { return {}; } }

  function reminderEl(s, r, showCode) {
    var key = s.id + '/' + r.id;
    var el = h('aside.reminder', { role: 'note', 'aria-label': 'Påminnelse', 'data-subject': s.id });
    var title = h('strong.reminder__title');
    var icon = h('span.reminder__icon', { 'aria-hidden': 'true' });
    var btn = h('button.reminder__toggle', { type: 'button' });
    var body = h('div.reminder__body');
    body.innerHTML = r.html;
    [].forEach.call(body.querySelectorAll('[data-site-href]'), function (a) {
      a.setAttribute('href', abs(a.getAttribute('data-site-href')));
    });
    function sync() {
      var done = !!doneMap()[key];
      if (done) el.setAttribute('data-done', 'true'); else el.removeAttribute('data-done');
      title.textContent = (done ? 'Øvd: ' : '') + r.title;
      icon.textContent = done ? '✓' : '!';
      btn.textContent = done ? 'Vis påminnelsen igjen' : 'Jeg har øvd';
    }
    btn.addEventListener('click', function () {
      var m = doneMap();
      if (m[key]) delete m[key]; else m[key] = new Date().toISOString().slice(0, 10);
      try { localStorage.setItem(RKEY, JSON.stringify(m)); } catch (e) { /* lagring blokkert */ }
      sync();
    });
    el.appendChild(h('div.reminder__head', {}, [
      icon,
      showCode ? h('span.reminder__code', { text: s.code }) : null,
      title, btn
    ]));
    el.appendChild(body);
    sync();
    return el;
  }

  function buildReminders(list, showCode) {
    var wrap = h('div.reminders');
    list.forEach(function (s) {
      (s.reminders || []).forEach(function (r) { wrap.appendChild(reminderEl(s, r, showCode)); });
    });
    return wrap.children.length ? wrap : null;
  }

  /* ---- forside: emneoversikt -------------------------------------------- */

  function buildOverview(host) {
    SUBJECTS.forEach(function (s) {
      var items = [];
      s.groups.forEach(function (g) {
        g.items.forEach(function (it) { if (!it.external) items.push(it); });
      });
      var list = items.length
        ? h('ol.subject__list', {}, items.map(function (it) {
            return h('li', {}, [h('a', { href: abs(it.href) }, [
              h('span.subject__n', { text: it.n || '' }),
              h('span.subject__item', { text: it.title })
            ])]);
          }))
        : h('p.subject__empty', { text: 'Ingen sider ennå.' });

      host.appendChild(h('section.subject', { 'data-subject': s.id, 'aria-labelledby': 'emne-' + s.id }, [
        h('p.subject__code', {}, [
          h('span', { text: s.course }),
          h('span.subject__kind', { text: s.kind === 'konte' ? 'Kontefag' : 'Emne' })
        ]),
        h('h2.subject__name', { id: 'emne-' + s.id }, [h('a', { href: abs(s.href), text: s.name })]),
        h('p.subject__desc', { text: s.desc }),
        h('p.subject__scope', { text: s.scope }),
        h('div.subject__progress', { 'data-progress': s.id }),
        list
      ]));
    });
  }

  /* ---- tema: lys / mørk ------------------------------------------------- */

  // Uten et lagret valg følger siden systemet. Valget settes allerede i <head>
  // (det lille skriptet der) så siden ikke blinker ved lasting.
  var THEME_KEY = 'h26-theme';
  var DARK_MQ = window.matchMedia('(prefers-color-scheme: dark)');
  var ICONS = {
    light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/>' +
      '<path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.35 5.35l1.55 1.55M17.1 17.1l1.55 1.55M5.35 18.65l1.55-1.55M17.1 6.9l1.55-1.55"/></svg>',
    dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.2 14.7A7.5 7.5 0 0 1 9.3 4.8a7.5 7.5 0 1 0 9.9 9.9z"/></svg>'
  };

  function buildThemeSwitch() {
    var bar = document.querySelector('.topbar');
    if (!bar) return;
    var group = h('div.theme-switch', { role: 'group', 'aria-label': 'Tema' });
    [['light', 'Lyst tema'], ['dark', 'Mørkt tema']].forEach(function (opt) {
      var btn = h('button', { type: 'button', 'data-theme-opt': opt[0], 'aria-label': opt[1], title: opt[1] });
      btn.innerHTML = ICONS[opt[0]];
      btn.addEventListener('click', function () {
        root.setAttribute('data-theme', opt[0]);
        try { localStorage.setItem(THEME_KEY, opt[0]); } catch (e) { /* lagring blokkert: gjelder bare denne siden */ }
        sync();
      });
      group.appendChild(btn);
    });
    function sync() {
      var cur = root.getAttribute('data-theme') || (DARK_MQ.matches ? 'dark' : 'light');
      [].forEach.call(group.children, function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-theme-opt') === cur ? 'true' : 'false');
      });
    }
    sync();
    if (DARK_MQ.addEventListener) DARK_MQ.addEventListener('change', sync);
    bar.appendChild(group);
  }

  /* ---- mobil: skuffer ---------------------------------------------------- */

  // Emner med mobile: true får mobiloppsett under 900 px (se «Mobil» i main.css):
  // menyknappen åpner sidemenyen som skuff fra venstre, og en egen knapp åpner
  // høyrekolonnen fra høyre. Lukkes med bakteppet, Esc eller et klikk på en lenke.
  var MOBILE_MQ = window.matchMedia('(max-width: 900px)');
  function isMobile() { return root.hasAttribute('data-mobile') && MOBILE_MQ.matches; }
  function toggleDrawer(which) {
    if (root.getAttribute('data-drawer') === which) root.removeAttribute('data-drawer');
    else root.setAttribute('data-drawer', which);
  }
  function closeDrawer() { root.removeAttribute('data-drawer'); }

  function buildDrawers() {
    if (!root.hasAttribute('data-mobile')) return;
    var backdrop = h('div.drawer-backdrop', { 'aria-hidden': 'true' });
    backdrop.addEventListener('click', closeDrawer);
    document.body.appendChild(backdrop);

    var bar = document.querySelector('.topbar');
    if (bar && document.querySelector('.rail')) {
      var btn = h('button.rail-toggle', { type: 'button', 'aria-label': 'Om siden og innhold', title: 'Om siden og innhold' });
      btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
        '<line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/>' +
        '<circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>';
      btn.addEventListener('click', function () { toggleDrawer('rail'); });
      bar.appendChild(btn);
    }

    ['.sidebar', '.rail'].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.addEventListener('click', function (e) { if (e.target.closest('a')) closeDrawer(); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
    var onChange = function () { if (!MOBILE_MQ.matches) closeDrawer(); };
    if (MOBILE_MQ.addEventListener) MOBILE_MQ.addEventListener('change', onChange);
  }

  /* ---- sidepanel skjul/vis ---------------------------------------------- */

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* privat modus */ } }

  root.setAttribute('data-sidebar', stored() || 'expanded');

  // Delt med status.js
  window.H26 = { SUBJECTS: SUBJECTS, subject: subject, page: page, abs: abs, h: h, pageKey: pageKey, isHere: isHere };

  function init() {
    var aside = document.querySelector('.sidebar');
    if (aside && !aside.children.length) buildSidebar(aside);

    var overview = document.querySelector('[data-overview]');
    if (overview) {
      var rems = buildReminders(SUBJECTS, true);
      if (rems) overview.parentNode.insertBefore(rems, overview);
      buildOverview(overview);
    }

    var content = document.querySelector('.content');
    if (content && subject) buildRail(content);

    document.querySelectorAll('[data-sidebar-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (isMobile()) { toggleDrawer('nav'); return; }
        var next = root.getAttribute('data-sidebar') === 'collapsed' ? 'expanded' : 'collapsed';
        root.setAttribute('data-sidebar', next);
        store(next);
      });
    });

    buildThemeSwitch();
    buildDrawers();

    window.H26.ready = true;
    document.dispatchEvent(new CustomEvent('h26:ready'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
