// H26 — kodeverksted for TSD3060.
//
// Skriv kode i en boks, og få den sjekket linje for linje: grønn = riktig del
// av løsningen, gul = virker, men kan bli bedre, rød = feil, grå = ikke vurdert.
// Til slutt listes kravene som mangler.
//
// Sjekken er regelbasert, ikke en ekte kjøring: hver oppgave i TASKS har
//   steps  krav som må finnes (regex eller funksjon), med «after» for
//          rekkefølge (f.eks. kroppen etter den tomme linja)
//   bad    kjente feil (rødt), warn: svakheter (gult)
//   hints  hint som vises ett om gangen
// For shell vises også hva echo/printf sender til klienten (stdout), med
// \r og \n som egne merker, slik at koblingen stdout = HTTP-respons blir synlig.
//
// Siden: subjects/tsd3060/guides/kodeverksted.html. Hver oppgave er en
// <article class="task" id="…"> med <div data-kv="…"> der boksen bygges.
// Løsningsforslaget står i siden (pre[data-fasit]); docs/teknikker.md viser
// hvordan fasitene testes mot sjekkeren.
// Koden lagres i localStorage under 'h26-kodeverksted'.
(function () {
  'use strict';

  /* ---- shell: dele opp linjer og finne hva som skrives ------------------ */

  // Fjerner kommentar på slutten (# etter mellomrom, utenfor fnutter).
  function stripComment(lang, line) {
    if (lang === 'http' || lang === 'html' || /^\s*#!/.test(line)) return line;
    var q = null, depth = 0;
    for (var i = 0; i < line.length; i++) {
      var c = line[i], prev = i ? line[i - 1] : ' ';
      if (q) { if (c === q && prev !== '\\') q = null; continue; }
      if (c === '"' || c === "'" || c === '`') { q = c; continue; }
      if (lang === 'c' || lang === 'js') {
        if (c === '/' && line[i + 1] === '/') return line.slice(0, i);
        continue;
      }
      if (c === '(') depth++;
      if (c === ')') depth--;
      if (c === '#' && /\s/.test(prev) && depth <= 0) return line.slice(0, i);
    }
    return line;
  }

  function isComment(lang, t) {
    if (lang === 'sh' || lang === 'docker' || lang === 'yaml') return /^#(?!!)/.test(t);
    if (lang === 'c' || lang === 'js') return /^(\/\/|\/\*|\*)/.test(t);
    if (lang === 'html') return /^<!--/.test(t);
    return false;
  }

  // Linjer som bare er struktur (fi, done, }, …): nøytrale, ikke «ukjente».
  function isStruct(lang, t) {
    if (lang === 'sh') return /^(fi|else|then|do|done|esac|;;|exit(\s+\d+)?|break|continue|\{|\})\s*;?\s*$/.test(t);
    if (lang === 'c' || lang === 'js') return /^[\s{}()\[\];,]*(else)?[\s{}()\[\];,]*$/.test(t) || /^return\b[^;]*;$/.test(t);
    if (lang === 'html') return /^<\/?(html|head|body|!doctype)\b[^>]*>$/i.test(t);
    return false;
  }

  // Deler en shellinje i setninger (; && ||) og hver setning i rørdeler (|),
  // utenfor fnutter og $( ).
  function splitSh(code) {
    var stmts = [], parts = [], cur = '', q = null, depth = 0;
    function endPart() { parts.push(cur.trim()); cur = ''; }
    function endStmt() { endPart(); if (parts.join('')) stmts.push(parts); parts = []; }
    for (var i = 0; i < code.length; i++) {
      var c = code[i], n = code[i + 1];
      if (q === "'") { cur += c; if (c === "'") q = null; continue; }
      if (c === '$' && n === '(') { depth++; cur += '$('; i++; continue; }
      if (depth > 0) { if (c === ')') depth--; cur += c; continue; }
      if (q === '"') { cur += c; if (c === '\\') { cur += n || ''; i++; } else if (c === '"') q = null; continue; }
      if (c === "'" || c === '"') { q = c; cur += c; continue; }
      if (c === '\\') { cur += c + (n || ''); i++; continue; }
      if (c === ';') { endStmt(); continue; }
      if ((c === '&' && n === '&') || (c === '|' && n === '|')) { endStmt(); i++; continue; }
      if (c === '|') { endPart(); continue; }
      cur += c;
    }
    endStmt();
    return stmts;
  }

  // Ord i en shellsetning, med fnuttene tolket slik skallet gjør.
  function words(s) {
    var out = [], cur = null, q = null, depth = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s[i], n = s[i + 1];
      if (q === "'") { if (c === "'") q = null; else cur += c; continue; }
      if (depth > 0) { if (c === '(') depth++; if (c === ')') depth--; cur += c; continue; }
      if (c === '$' && n === '(') { if (cur === null) cur = ''; depth++; cur += '$('; i++; continue; }
      if (q === '"') {
        if (c === '\\' && /["\\$`]/.test(n || '')) { cur += n; i++; continue; }
        if (c === '"') q = null; else cur += c;
        continue;
      }
      if (/\s/.test(c)) { if (cur !== null) { out.push(cur); cur = null; } continue; }
      if (cur === null) cur = '';
      if (c === "'" || c === '"') { q = c; continue; }
      if (c === '\\') { cur += n || ''; i++; continue; }
      cur += c;
    }
    if (cur !== null) out.push(cur);
    return out;
  }

  function unescape(s) {
    return s.replace(/\\(.)/g, function (m, c) {
      return c === 'r' ? '\r' : c === 'n' ? '\n' : c === 't' ? '\t' : c === '\\' ? '\\' : m;
    });
  }

  // Hva én setning skriver: { to: 'stdout'|'stderr'|'fil'|'rør', text }.
  function shOut(stmt) {
    var parts = Array.isArray(stmt) ? stmt : [stmt];
    var w = words(parts[0]);
    while (w.length && /^(then|else|do|elif|!)$/.test(w[0])) w.shift();
    if (!w.length || (w[0] !== 'echo' && w[0] !== 'printf')) return null;
    var cmd = w.shift(), to = 'stdout', args = [];
    for (var i = 0; i < w.length; i++) {
      var a = w[i];
      if (/^(1?>&2)$/.test(a)) { to = 'stderr'; continue; }
      if (/^2>/.test(a)) { if (a === '2>') i++; continue; }
      if (/^>>?$/.test(a)) { to = 'fil'; i++; continue; }
      if (/^>>?\S/.test(a)) { to = 'fil'; continue; }
      args.push(a);
    }
    if (parts.length > 1) to = 'rør';
    var text;
    if (cmd === 'echo') {
      var nl = true, esc = false;
      while (args.length && /^-[ne]+$/.test(args[0])) {
        if (args[0].indexOf('n') >= 0) nl = false;
        if (args[0].indexOf('e') >= 0) esc = true;
        args.shift();
      }
      text = args.join(' ');
      if (esc) text = unescape(text);
      if (nl) text += '\n';
    } else {
      var fmt = unescape(args.shift() || ''), k = 0;
      text = fmt.replace(/%(%|[-0-9.]*[sdbc])/g, function (m, f) {
        return f === '%' ? '%' : (args[k++] || '');
      });
    }
    return { to: to, text: text, cmd: cmd };
  }

  function visible(text) {
    return text.replace(/\r/g, '␍').replace(/\n/g, '␊').replace(/\t/g, '→');
  }

  /* ---- hjelpere for regler ---------------------------------------------- */

  // Krav som gjelder det en echo/printf sender til klienten.
  function out(re) {
    return function (code, ctx) {
      return ctx.outs.some(function (o) { return o.to === 'stdout' && re.test(o.text); });
    };
  }
  function blankOut(code, ctx) {
    return ctx.outs.some(function (o) { return o.to === 'stdout' && /^\r?\n$/.test(o.text); });
  }

  var SHEBANG = { key: 'sb', label: 'Shebang (#!/bin/sh)', re: /^#!\s*\/bin\/(ba)?sh\b/, first: true,
    ok: 'Shebang: kjernen starter skriptet med /bin/sh.' };
  var CGI_STATUS = { fn: out(/^HTTP\/1/), msg: 'Et CGI-skript skriver ikke statuslinja. Det gjør webtjeneren (httpd). Vil du endre status, skriv «Status: 404 Not Found» i hodet.' };
  var CAT_STDIN = { re: /\$\(\s*cat(\s+-)?\s*\)|^\s*cat\s*(-\s*)?$/, msg: 'cat leser til filslutt, men klienten lukker ikke forbindelsen (den venter på svar). Skriptet henger. Les nøyaktig CONTENT_LENGTH byte.' };

  function cgiHead(ctLabel) {
    return [
      SHEBANG,
      { key: 'ct', label: ctLabel || 'Content-Type i hodet', fn: out(/^content-type:\s*text\/(plain|html)/i),
        ok: 'Hodelinje: forteller nettleseren hva kroppen er.' },
      { key: 'tom', label: 'Tom linje etter hodet', fn: blankOut, after: ['ct'],
        ok: 'Tom linje: hodet er slutt, resten er kroppen.' }
    ];
  }

  /* ---- oppgavene -------------------------------------------------------- */

  var TASKS = {

    'k1-http-respons': {
      lang: 'http',
      start: '',
      steps: [
        { key: 'status', label: 'Statuslinje med 200 OK', re: /^HTTP\/1\.[01]\s+200\s+OK\s*$/i, first: true,
          ok: 'Statuslinje: protokoll, statuskode og tekst.' },
        { key: 'ct', label: 'Content-Type for JSON', re: /^content-type:\s*application\/json/i, after: ['status'],
          ok: 'Kroppen er JSON.' },
        { key: 'cookie', label: 'Set-Cookie med SESJONSID=abc123', re: /^set-cookie:\s*SESJONSID=abc123\b/i, after: ['status'],
          ok: 'Tjeneren ber nettleseren lagre kapselen.',
          check: function (c) {
            var m = [];
            if (!/;\s*httponly\b/i.test(c)) m.push(['bad', 'Mangler HttpOnly: da kan JavaScript (og et XSS-angrep) lese kapselen.']);
            if (!/;\s*secure\b/i.test(c)) m.push(['bad', 'Mangler Secure: da kan kapselen sendes over vanlig HTTP.']);
            if (!/;\s*max-age=3600\b/i.test(c) && !/;\s*expires=/i.test(c)) m.push(['bad', 'Mangler Max-Age=3600 (én time).']);
            if (!/;\s*samesite=/i.test(c)) m.push(['warn', 'Tips: SameSite=Strict hindrer at kapselen sendes med forespørsler fra andre nettsteder (CSRF).']);
            return m;
          } },
        { key: 'tom', label: 'Tom linje mellom hode og kropp', re: /^$/, after: ['status'], repeat: false,
          ok: 'Tom linje (\\r\\n): slutten på hodet.' },
        { key: 'kropp', label: 'Kroppen (JSON)', re: /^\s*[\[{].*[\]}]\s*$/, after: ['tom'],
          ok: 'Kroppen: det fetch-koden får med svar.json().' }
      ],
      bad: [
        { re: /^cookie:/i, msg: 'Cookie: er hodet klienten sender. Tjeneren bruker Set-Cookie:.' },
        { re: /^HTTP\/\d(\.\d)?\s+(?!200)\d{3}/i, msg: 'Feil statuskode: innloggingen lyktes, så det er 200 OK.' },
        { re: /^200\s+OK/i, msg: 'Statuslinja begynner med protokollen: HTTP/1.1 200 OK.' },
        { re: /^(?!HTTP\/)[^:{\[]+$/, when: function (ctx) { return !ctx.seen.tom; },
          msg: 'Hodelinjer har formen «Navn: verdi».' },
        { re: /^(GET|POST|PUT|DELETE)\s+\//, msg: 'Dette er en forespørselslinje. Oppgaven ber om responsen.' }
      ],
      hints: [
        'Responsen består av: statuslinje, hodelinjer, én tom linje, kropp.',
        'Kapselen settes med Set-Cookie: navn=verdi, fulgt av attributter skilt med semikolon.',
        'HttpOnly = ikke tilgjengelig for JavaScript. Secure = bare over HTTPS. Max-Age = levetid i sekunder.'
      ]
    },

    'k2-cgi-get': {
      lang: 'sh',
      start: '#!/bin/sh\n',
      steps: cgiHead().concat([
        { key: 'qs', label: 'Henter navnet fra QUERY_STRING',
          fn: function (c) { return /\$\{?QUERY_STRING/.test(c) && /(cut|sed|awk|tr|#|%|IFS)/.test(c); },
          ok: 'Webtjeneren har lagt alt etter ? i URL-en i QUERY_STRING.' },
        { key: 'svar', label: 'Skriver «Hei <navn>» til klienten', fn: out(/hei.*\$/i), after: ['tom', 'qs'],
          ok: 'Kroppen: stdout går til klienten.' }
      ]),
      bad: [
        CGI_STATUS,
        { re: /\bread\b|\bhead\s+-c|\bdd\b|CONTENT_LENGTH/, msg: 'Ved GET er det ingen kropp å lese. Dataene står i QUERY_STRING.' },
        { re: /^\s*(export\s+)?QUERY_STRING=/, msg: 'Webtjeneren setter QUERY_STRING. Ikke overskriv den.' },
        { re: /\$_GET|\brequest\.|params\[/, msg: 'Dette er ikke shell. I et CGI-skript i shell kommer parameterne i miljøvariabelen QUERY_STRING.' }
      ],
      hints: [
        'Et CGI-skript skriver resten av HTTP-hodet (minst Content-Type) og så en tom linje. Statuslinja skriver webtjeneren.',
        'Ved GET legger webtjeneren alt etter ? i URL-en i QUERY_STRING, f.eks. navn=Ola.',
        'cut -f2 -d= gir det som står etter =. Bruk $( … ) for å lagre det i en variabel.'
      ]
    },

    'k3-cgi-post': {
      lang: 'sh',
      start: '#!/bin/sh\n',
      steps: cgiHead().concat([
        { key: 'metode', label: 'Sjekker REQUEST_METHOD', re: /\$\{?REQUEST_METHOD/, optional: true,
          ok: 'Bra: avviser alt som ikke er POST.' },
        { key: 'busybox', label: 'Omgår busybox-feilen', re: /CONTENT_LENGTH=\$\{?HTTP_CONTENT_LENGTH/, optional: true,
          ok: 'Busybox-httpd legger lengden i HTTP_CONTENT_LENGTH. Dette er trikset fra kurset.' },
        { key: 'les', label: 'Leser kroppen: nøyaktig CONTENT_LENGTH byte fra stdin',
          re: /(head\s+-c|dd\b.*count=|read\s+-n)\s*.*\$\{?(HTTP_)?CONTENT_LENGTH/,
          ok: 'Kroppen kommer på stdin. CONTENT_LENGTH sier hvor mange byte.' },
        { key: 'del', label: 'Deler kroppen på & og =',
          fn: function (c) { return /(cut|tr|sed|awk|IFS)/.test(c) && /[&=]/.test(c.replace(/^\s*\w+=/, '')); },
          ok: 'Kroppen er f.eks. fornavn=Ola&etternavn=Nordmann.' },
        { key: 'felt', label: 'Plukker ut feltene', re: /\[\s*"\$\{?\w+\}?"\s*=\s*"(fornavn|etternavn)"/, optional: true, multi: true,
          ok: 'Lagrer verdien når navnet stemmer.' },
        { key: 'svar', label: 'Skriver hilsenen med begge navnene', fn: out(/hei.*\$\{?\w+.*\$\{?\w+/i), after: ['tom', 'les'],
          ok: 'Kroppen i svaret.' }
      ]),
      bad: [
        CGI_STATUS, CAT_STDIN,
        { re: /\$\{?QUERY_STRING/, msg: 'Ved POST ligger skjemadataene i kroppen (stdin), ikke i QUERY_STRING.' }
      ],
      warn: [
        { re: /\bread\s+(-r\s+)?\w+\s*$/, msg: 'read leser til linjeskift, og kroppen har ikke nødvendigvis et. Bruk head -c "$CONTENT_LENGTH".' }
      ],
      hints: [
        'Ved POST sender nettleseren skjemadataene i kroppen. Webtjeneren gir dem til skriptet på stdin og setter CONTENT_LENGTH.',
        'KROPP=$(head -c "$CONTENT_LENGTH") leser nøyaktig kroppen. cat ville hengt.',
        'Del opp: for P in $(echo "$KROPP" | tr \'&\' \' \'); do … done, og cut -f1 -d= / cut -f2 -d= inni løkka.'
      ]
    },

    'k4-feilsok-cgi': {
      lang: 'sh', debug: true,
      start: [
        '#!/bin/sh',
        'echo "HTTP/1.1 200 OK"',
        'echo "Content-Type: text/html;charset=utf-8"',
        'KROPP=$(cat)',
        'NAVN=$(echo "$QUERY_STRING" | cut -f2 -d=)',
        'echo "<p>Hei $NAVN</p>"',
        ''
      ].join('\n'),
      steps: cgiHead('Content-Type: text/html').concat([
        { key: 'les', label: 'Leser kroppen med CONTENT_LENGTH',
          re: /(head\s+-c|dd\b.*count=|read\s+-n)\s*.*\$\{?(HTTP_)?CONTENT_LENGTH/,
          ok: 'Nøyaktig CONTENT_LENGTH byte fra stdin.' },
        { key: 'navn', label: 'Henter navnet fra kroppen',
          fn: function (c) { return /(cut\s.*-f\s*2|#navn=|sed|awk)/.test(c) && !/QUERY_STRING/.test(c); },
          ok: 'Kroppen er navn=Ola, så navnet står etter =.' },
        { key: 'svar', label: 'Svaret etter den tomme linja', fn: out(/hei/i), after: ['tom'],
          ok: 'Kroppen i svaret.' }
      ]),
      bad: [
        CGI_STATUS, CAT_STDIN,
        { re: /\$\{?QUERY_STRING/, msg: 'Skjemaet bruker POST: dataene står i kroppen, ikke i QUERY_STRING.' }
      ],
      hints: [
        'Det er fire feil. To er i hodet, én i hvordan kroppen leses, og én i hvor navnet hentes fra.',
        'Hvem skriver statuslinja når skriptet kjøres som CGI av httpd? Og hva skiller hodet fra kroppen?',
        'Hvorfor henger cat? Hva sier CONTENT_LENGTH?'
      ]
    },

    'k5-fetch': {
      lang: 'js',
      start: '// Siden: http://localhost:8080   API-et: http://localhost:1234\n\nfunction login() {\n\n}\n',
      steps: [
        { key: 'fn', label: 'Funksjonen login()', re: /function\s+login\s*\(|\blogin\s*=\s*(async\s+)?(function|\()/,
          ok: 'Funksjonen knappen kaller (onclick=\'login()\').' },
        { key: 'bruker', label: 'Leser brukernavnet fra #bruker',
          re: /(querySelector\(\s*['"`]#bruker['"`]\s*\)|getElementById\(\s*['"`]bruker['"`]\s*\))\.value/, after: ['fn'],
          ok: 'Henter verdien i feltet.' },
        { key: 'passord', label: 'Leser passordet fra #passord',
          re: /(querySelector\(\s*['"`]#passord['"`]\s*\)|getElementById\(\s*['"`]passord['"`]\s*\))\.value/, after: ['fn'],
          ok: 'Henter verdien i feltet.' },
        { key: 'api', label: 'API-ets opphav http://localhost:1234', re: /https?:\/\/localhost:1234/,
          ok: 'Annet opphav enn siden (port 1234 ≠ 8080): CORS og kapsler må tillates av API-et.' },
        { key: 'sti', label: 'Stien /login/<bruker>', re: /\/?login\/(['"`]|\$\{)/,
          ok: 'Ressursen: brukeren som logger inn.' },
        { key: 'fetch', label: 'fetch( … )', re: /\bfetch\s*\(/, after: ['fn'],
          ok: 'Sender forespørselen og gir et Promise.' },
        { key: 'metode', label: "method: 'put'", re: /method\s*:\s*['"`]put['"`]/i,
          ok: 'PUT, slik rest.sh forventer for /login/.' },
        { key: 'kropp', label: 'Passordet i JSON-kroppen', fn: function (c) { return /\bbody\s*:/.test(c) && /passord/.test(c); },
          ok: 'Kroppen: {"passord":"…"}.' },
        { key: 'cred', label: "credentials: 'include'", re: /credentials\s*:\s*['"`]include['"`]/,
          ok: 'Nettleseren lagrer Set-Cookie fra API-et og sender kapselen med senere kall.' },
        { key: 'ct', label: "Content-Type: application/json", re: /['"`]?content-type['"`]?\s*:\s*['"`]application\/json/i,
          ok: 'Forteller tjeneren at kroppen er JSON (og utløser preflight).' },
        { key: 'then', label: 'Behandler svaret', re: /\.then\s*\(|\bawait\b/, optional: true,
          ok: 'Behandler svaret når det kommer.' }
      ],
      bad: [
        { re: /credentials\s*:\s*['"`](same-origin|omit)['"`]/, msg: 'Med same-origin eller omit sendes og lagres ikke kapsler mot et annet opphav (port 1234 ≠ 8080).' },
        { re: /method\s*:\s*['"`](get|post|delete)['"`]/i, msg: 'Oppgaven ber om PUT, som rest.sh bruker for /login/.' },
        { re: /mode\s*:\s*['"`]no-cors['"`]/, msg: 'no-cors gir et svar du ikke kan lese. Løsningen er CORS-hoder på tjeneren.' },
        { re: /localhost:8080/, msg: 'localhost:8080 er siden selv. API-et er på port 1234.' }
      ],
      warn: [
        { re: /withCredentials/, msg: 'withCredentials hører til XMLHttpRequest. Med fetch heter det credentials: \'include\'.' },
        { re: /body\s*:\s*\{/, msg: 'body må være en tekst. Bruk JSON.stringify({ passord: passord }).' }
      ],
      hints: [
        'fetch(url, { method, body, credentials, headers }). Det er fire ting i objektet.',
        'Siden og API-et har ulikt opphav. Uten credentials: \'include\' blir kapselen fra Set-Cookie ikke lagret.',
        'Lag URL-en med new URL(\'/login/\' + bruker, \'http://localhost:1234\').'
      ]
    },

    'k6-cors': {
      lang: 'sh', crlf: true,
      start: '#!/bin/sh\n# … her er forespørselen lest inn, som i rest.sh …\n\n',
      steps: [
        { key: 'sb', label: 'Shebang', re: SHEBANG.re, optional: true, ok: SHEBANG.ok },
        { key: 'status', label: 'Statuslinja (HTTP/1.1 200 OK)', fn: out(/^HTTP\/1\.[01] 200 OK/),
          ok: 'Hjemmelaget tjener: skriptet skriver selv statuslinja.' },
        { key: 'ct', label: 'Content-Type: application/json', fn: out(/^content-type:\s*application\/json/i), after: ['status'],
          ok: 'Kroppen er JSON.' },
        { key: 'origin', label: 'Access-Control-Allow-Origin: http://localhost:8080',
          fn: out(/^access-control-allow-origin:\s*http:\/\/localhost:8080\s*\r?\n?$/i), after: ['status'],
          ok: 'Bare kode fra dette opphavet får lese svaret.' },
        { key: 'metoder', label: 'Access-Control-Allow-Methods med PUT', fn: out(/^access-control-allow-methods:.*\bPUT\b/i), after: ['status'],
          ok: 'Preflight: PUT er tillatt.' },
        { key: 'hoder', label: 'Access-Control-Allow-Headers: Content-Type', fn: out(/^access-control-allow-headers:.*content-type/i), after: ['status'],
          ok: 'Preflight: klienten får sende Content-Type: application/json.' },
        { key: 'cred', label: 'Access-Control-Allow-Credentials: true', fn: out(/^access-control-allow-credentials:\s*true/i), after: ['status'],
          ok: 'Kapsler kan sendes med og settes.' },
        { key: 'tom', label: 'Tom linje etter hodene', fn: blankOut, after: ['status', 'ct', 'origin', 'metoder', 'hoder', 'cred'],
          ok: 'Slutten på hodet.' }
      ],
      bad: [
        { fn: out(/^access-control-allow-origin:\s*\*/i), msg: 'Med credentials er * ikke lov. Nettleseren avviser svaret. Skriv det eksakte opphavet.' },
        { fn: out(/^access-control-allow-origin:[ \t]*(?![ \t*])(?!http:\/\/localhost:8080[ \t]*\r?\n?$)/i),
          msg: 'Opphavet er der koden ble lastet fra: http://localhost:8080 (protokoll, vert og port, uten / på slutten).' },
        { fn: out(/^access-control-allow-credentials:[ \t]*(?![ \t]|true)/i), msg: 'Verdien må være true.' }
      ],
      hints: [
        'Fire Access-Control-hoder: hvilket opphav, hvilke metoder, hvilke hoder, og om kapsler er tillatt.',
        'Origin = protokoll + vert + port til siden, ikke til API-et.',
        'Skriptet snakker rå HTTP (som rest.sh): printf "…\\r\\n" på hver linje, og til slutt printf "\\r\\n".'
      ]
    },

    'k7-sri': {
      lang: 'html',
      start: '<!-- script-elementet -->\n\n\n<!-- kommandoen som lager integrity-verdien -->\n\n',
      steps: [
        { key: 'tag', label: '<script src="https://cdn.example.org/lib.js">',
          re: /<script\b[^>]*\bsrc\s*=\s*["']https:\/\/cdn\.example\.org\/lib\.js["']/i,
          ok: 'Skriptet hentes fra en annen tjener enn siden.' },
        { key: 'integ', label: 'integrity="sha384-…"', re: /\bintegrity\s*=\s*["']sha(256|384|512)-[A-Za-z0-9+\/=]+["']/i,
          ok: 'Nettleseren hasher fila og nekter å kjøre den hvis hashen ikke stemmer.' },
        { key: 'cross', label: 'crossorigin="anonymous"', re: /\bcrossorigin\b/i,
          ok: 'Henter fila med CORS, slik at nettleseren får sjekke integriteten.' },
        { key: 'slutt', label: '</script>', re: /<\/script>/i, ok: 'script-elementet må lukkes.' },
        { key: 'hash', label: 'Hasher fila binært (openssl dgst -sha384 -binary)',
          re: /openssl\s+dgst\s+-sha(256|384|512)\b.*-binary|sha(256|384|512)sum.*\|\s*xxd\s+-r\s+-p/,
          ok: 'Hashen av fila, som rå byte.' },
        { key: 'b64', label: 'Koder hashen med base64', re: /base64/, after: ['hash'],
          ok: 'integrity-verdien er base64 av hashen.' }
      ],
      bad: [
        { re: /integrity\s*=\s*["'](md5|sha1)-/i, msg: 'SRI støtter bare sha256, sha384 og sha512.' }
      ],
      warn: [
        { re: /integrity\s*=\s*["']sha\d+-[0-9a-f]{40,}["']/, msg: 'Ser ut som heks. Verdien skal være base64 av hashen.' },
        { re: /openssl\s+dgst(?!.*-binary)/, msg: 'Uten -binary får du heks, og base64 av heks blir feil verdi.' },
        { re: /sha(256|384|512)sum(?!.*xxd)/, msg: 'sha384sum gir heks. Gjør det om til byte (xxd -r -p) før base64.' }
      ],
      hints: [
        'Attributtet heter integrity, og verdien er algoritme-base64, f.eks. sha384-oqVu….',
        'For en fil fra et annet opphav trengs også crossorigin="anonymous".',
        'openssl dgst -sha384 -binary lib.js | openssl base64 -A'
      ]
    },

    'k8-containerfile': {
      lang: 'docker',
      start: '',
      steps: [
        { key: 'from', label: 'FROM alpine', re: /^FROM\s+alpine(:\S+)?\s*$/i, first: true,
          ok: 'Grunnbildet: lite (busybox + apk), liten angrepsflate.' },
        { key: 'apk', label: 'RUN apk add sqlite jq uuidgen', re: /^RUN\s+apk\s+(--no-cache\s+)?add\b.*\bsqlite\b/i, after: ['from'],
          ok: 'Installerer programmene rest.sh trenger, når bildet bygges.',
          check: function (c) {
            var m = [];
            if (!/\bjq\b/.test(c)) m.push(['bad', 'Mangler jq: rest.sh leser JSON-kroppen med jq.']);
            if (!/\buuidgen\b/.test(c)) m.push(['bad', 'Mangler uuidgen: trengs for nye sesjons-ID-er.']);
            return m;
          } },
        { key: 'api', label: 'COPY api', re: /^(COPY|ADD)\s.*\bapi\b/i, after: ['from'],
          ok: 'Den statisk kompilerte tjeneren kopieres inn i bildet.' },
        { key: 'sh', label: 'COPY rest.sh', re: /^(COPY|ADD)\s.*\brest\.sh\b/i, after: ['from'],
          ok: 'Skriptet tjeneren starter for hver forespørsel.' },
        { key: 'expose', label: 'EXPOSE 80', re: /^EXPOSE\s+80\s*$/i,
          ok: 'Dokumenterer at tjeneren lytter på port 80 inne i konteineren.' },
        { key: 'cmd', label: 'CMD /api 80', re: /^(CMD|ENTRYPOINT)\s+(\[\s*"(\.?\/)?api"\s*,\s*"80"\s*\]|(\.?\/)?api\s+80\s*$)/i,
          after: ['api'], ok: 'Kommandoen som kjøres når konteineren startes.' }
      ],
      bad: [
        { re: /^RUN\s+.*\bapi\s+80/i, msg: 'RUN kjøres når bildet bygges. Tjeneren skal startes med CMD når konteineren starter.' },
        { re: /apt(-get)?\s+install/i, msg: 'alpine bruker apk, ikke apt.' },
        { re: /^EXPOSE\s+(1234|8080|8090)\b/i, msg: 'EXPOSE gjelder porten inne i konteineren (80). Porten på verten settes med ports i compose eller podman run -p.' },
        { re: /^(CMD|ENTRYPOINT).*\b(1234|8080)\b/i, msg: 'Inne i konteineren lytter tjeneren på 80. 1234 er porten på verten.' }
      ],
      warn: [
        { re: /^FROM\s+(ubuntu|debian|fedora)/i, msg: 'Virker, men gir et større bilde og større angrepsflate enn alpine.' },
        { re: /chmod\s+a\+w/, msg: 'chmod a+w gir alle skrivetilgang. En svakhet sensor liker at du påpeker.' }
      ],
      hints: [
        'Fem–seks linjer: FROM, RUN, COPY, EXPOSE, CMD.',
        'RUN kjøres når bildet bygges. CMD kjøres når konteineren startes.',
        'api lytter på porten du gir som argument: /api 80.'
      ]
    },

    'k9-compose': {
      lang: 'yaml',
      start: '',
      steps: [
        { key: 'services', label: 'services:', re: /^services:\s*$/, first: true, ok: 'Toppnivået: tjenestene (konteinerne).' },
        { key: 'web', label: 'Tjenesten web', re: /^\s+web:\s*$/, after: ['services'], ok: 'Web-konteineren (busybox-httpd).' },
        { key: 'webbuild', label: 'build: ./web', re: /^\s+build:\s*\.?\/?web\/?\s*$/, after: ['web'], ok: 'Bygges fra Containerfile i ./web.' },
        { key: 'webport', label: '8080:80 for web', re: /^\s+-\s*["']?8080:80["']?\s*$|ports:\s*\[\s*["']?8080:80/, after: ['web'],
          ok: 'Port 8080 på verten → port 80 i konteineren.' },
        { key: 'db', label: 'Tjenesten for API-et', re: /^\s+(db2|db|api):\s*$/, after: ['services'], ok: 'API-konteineren.' },
        { key: 'dbbuild', label: 'build: ./db2', re: /^\s+build:\s*\.?\/?db2\/?\s*$/, after: ['db'], ok: 'Bygges fra Containerfile i ./db2.' },
        { key: 'dbport', label: '1234:80 for API-et', re: /^\s+-\s*["']?1234:80["']?\s*$|ports:\s*\[\s*["']?1234:80/, after: ['db'],
          ok: 'Port 1234 på verten → port 80 i konteineren.' },
        { key: 'ports', label: 'ports:', re: /^\s+ports:\s*$/, optional: true, multi: true, ok: 'Liste over portkoblinger VERT:KONTEINER.' }
      ],
      bad: [
        { re: /^\s+-\s*["']?80:(8080|1234)/, msg: 'Rekkefølgen er VERT:KONTEINER. Tjeneren lytter på 80 inne i konteineren.' },
        { raw: true, re: /^\t|^ *\t/, msg: 'YAML tillater ikke tabulator i innrykk.' },
        { re: /^(web|db2|db|api):/, msg: 'Tjenestene må rykkes inn under services:.' },
        { re: /^\s+ports:\s*["']?\d/, msg: 'ports er en liste: skriv hver kobling på egen linje med «- ».' }
      ],
      warn: [
        { re: /^\s+image:/, msg: 'image henter et ferdig bilde. Her skal bildene bygges fra mappene (build).' }
      ],
      hints: [
        'services: på toppen, og under den én blokk per konteiner med to mellomroms innrykk.',
        'Hver tjeneste har build: (mappa med Containerfile) og ports: (en liste).',
        'Portkobling: - 8080:80 betyr port 8080 på verten til port 80 i konteineren.'
      ]
    },

    'k10-innlogging': {
      lang: 'sh', crlf: true, debug: true,
      start: [
        '# Hodet er lest inn som i rest.sh: TAB, RAD, REQUEST_METHOD, CONTENT_LENGTH og HTTP_COOKIE er satt.',
        '# Statuslinja og CORS-hodene er skrevet, men ikke den tomme linja.',
        '',
        'if [ "$TAB" = "login" ] && [ "$REQUEST_METHOD" = "PUT" ]; then',
        '    KR=$(dd bs=1 count=$CONTENT_LENGTH status=none)',
        '    PW=$(echo "$KR" | jq -r \'.passord\')',
        '',
        '    LAGRET=$(echo "SELECT passordhash FROM Person WHERE brukerid=\'$RAD\'" | sqlite3 /person.db)',
        '',
        '    if [ "$PW" = "$LAGRET" ]; then',
        '        SID=$(echo "$HTTP_COOKIE" | cut -f2 -d=)',
        '        echo "UPDATE Person SET sesjonsid=\'$SID\' WHERE brukerid=\'$RAD\'" | sqlite3 /person.db',
        '        printf "Set-Cookie: SESJONSID=$SID\\r\\n"',
        '        echo \'{"melding":"innlogget"}\'',
        '    else',
        '        printf "\\r\\n"',
        '        echo \'{"feilmelding":"feil brukernavn eller passord"}\'',
        '    fi',
        '    exit',
        'fi',
        ''
      ].join('\n'),
      steps: [
        { key: 'gren', label: 'Innloggingsgrenen (PUT /login/…)', fn: function (c) { return /\$\{?TAB/.test(c) && /login/.test(c); },
          ok: 'Bare PUT /login/<bruker> kommer hit.' },
        { key: 'kropp', label: 'Leser kroppen (CONTENT_LENGTH)', re: /(head\s+-c|dd\b.*count=)\s*.*\$\{?CONTENT_LENGTH/,
          ok: 'Nøyaktig CONTENT_LENGTH byte.' },
        { key: 'pw', label: 'Henter passordet fra JSON', re: /jq\b.*passord/, ok: 'jq plukker ut feltet.' },
        { key: 'lagret', label: 'Henter lagret hash', re: /SELECT\s+passordhash/i, ok: 'Hashen (med salt) fra databasen.' },
        { key: 'salt', label: 'Henter saltet', re: /cut\s.*-f\s*3\b.*\$|^\s*SALT=/, optional: true,
          ok: 'Saltet står mellom $-tegnene i den lagrede hashen: $5$SALT$HASH.' },
        { key: 'hash', label: 'Hasher det innsendte passordet (mkpasswd)', re: /\bmkpasswd\b/, after: ['lagret'],
          ok: 'Samme salt og algoritme som den lagrede: like hasher betyr riktig passord.' },
        { key: 'sml', label: 'Sammenligner hash med lagret hash',
          fn: function (c) { return /^(if|elif)\b/.test(c) && /\$\{?LAGRET/.test(c) && !/\$\{?PW\b/.test(c); },
          after: ['hash'], ok: 'Passordet selv lagres aldri, bare hashen.' },
        { key: 'uuid', label: 'Ny sesjons-ID med uuidgen', re: /\$\(\s*uuidgen\s*\)/, after: ['sml'],
          ok: 'Alltid en NY ID ved innlogging: hindrer sesjonsfiksering.' },
        { key: 'lagre', label: 'Lagrer sesjons-ID-en på brukeren', re: /UPDATE\s+Person\s+SET\s+sesjonsid/i, after: ['uuid'],
          ok: 'Tjeneren husker hvilken bruker ID-en hører til.' },
        { key: 'cookie', label: 'Set-Cookie med HttpOnly', fn: out(/^set-cookie:\s*\w+=\$/i), after: ['uuid'],
          ok: 'Nettleseren lagrer kapselen og sender den med senere kall.',
          check: function (c) {
            var m = [];
            if (!/httponly/i.test(c)) m.push(['bad', 'Mangler HttpOnly: JavaScript (og XSS) kan lese sesjons-ID-en.']);
            if (!/samesite/i.test(c)) m.push(['warn', 'Tips: SameSite=Strict, som i rest.sh.']);
            return m;
          } },
        { key: 'tom', label: 'Tom linje før kroppen', fn: blankOut, multi: true, ok: 'Slutten på hodet.' },
        { key: 'svar', label: 'Svar etter den tomme linja', fn: out(/"melding"/), after: ['cookie'],
          ok: 'Kroppen.',
          check: function (c, ctx) {
            return (ctx.last.tom || -1) > (ctx.last.cookie || -1) ? [] :
              [['bad', 'Kroppen skrives før den tomme linja. Nettleseren tolker {"melding"…} som en (ugyldig) hodelinje.']];
          } },
        { key: 'feil', label: 'Feilmelding ved feil passord', fn: out(/feilmelding/), optional: true, ok: 'Svar ved feil passord.' }
      ],
      bad: [
        { re: /\bSID=.*HTTP_COOKIE|SESJONSID=.*HTTP_COOKIE/, msg: 'Sesjonsfiksering: gjenbruker ID-en klienten sendte. En angriper kan plante sin ID. Lag en ny med uuidgen.' },
        { fn: function (c) { return /^(if|elif)\b/.test(c) && /\$\{?PW\b/.test(c) && /LAGRET/.test(c); },
          msg: 'Sammenligner klartekstpassordet med hashen: blir aldri likt. Hash først med mkpasswd og det lagrede saltet.' }
      ],
      warn: [
        { re: /\$\{?PW\b.*>&2|>&2.*\$\{?PW\b/, msg: 'Passordet skrives til stderr og havner i loggen.' }
      ],
      hints: [
        'Det er fire feil: én i sammenligningen, én i sesjons-ID-en, én i kapselen og én i hodet.',
        'Saltet står i den lagrede hashen: $5$SALT$HASH, så cut -f3 -d\'$\'. mkpasswd -m SHA-256 -S "$SALT" "$PW".',
        'Hva skjer hvis angriperen sender sin egen SESJONSID før offeret logger inn? Og hvor er den tomme linja i den vellykkede grenen?'
      ]
    },

    'k11-tilgang': {
      lang: 'sh', crlf: true, debug: true,
      start: [
        '# BRUKERID er hentet fra sesjons-ID-en i kapselen (som i rest.sh).',
        '# RAD er brukerid-en i URL-en: DELETE /person/<RAD>',
        '# Statuslinja og CORS-hodene er skrevet.',
        '',
        'if [ -z "$BRUKERID" ]; then',
        '    printf "\\r\\n"; echo \'{"feilmelding":"Ikke innlogget"}\'; exit',
        'fi',
        '',
        'if [ "$REQUEST_METHOD" = "DELETE" ]; then',
        '    echo "DELETE FROM Person WHERE brukerid=\'$RAD\'" | sqlite3 /person.db',
        '    printf "\\r\\n"',
        '    echo \'{"melding":"Slettet"}\'',
        'fi',
        ''
      ].join('\n'),
      steps: [
        { key: 'auth', label: 'Autentisering: er brukeren innlogget?', re: /-z\s+"?\$\{?BRUKERID/,
          ok: 'Autentisering: hvem er du? (sesjons-ID → BRUKERID)' },
        { key: 'acl', label: 'Tilgangskontroll: RAD må være BRUKERID',
          fn: function (c) {
            return (/^(if|elif|\[)/.test(c) && /\$\{?RAD\b/.test(c) && /\$\{?BRUKERID\b/.test(c)) ||
                   (/DELETE\s+FROM/i.test(c) && /\$\{?BRUKERID\b/.test(c));
          },
          after: ['auth'], ok: 'Tilgangskontroll: hva får du gjøre? Bare din egen rad.' },
        { key: 'nekt', label: 'Avviser med feilmelding', fn: function (c, ctx) {
            return ctx.seen.acl && out(/feilmelding/)(c, ctx) && !out(/ikke innlogget/i)(c, ctx);
          }, optional: true, ok: 'Svarer uten å slette.' },
        { key: 'slett', label: 'Slettingen skjer etter tilgangskontrollen', re: /DELETE\s+FROM/i, after: ['acl'],
          ok: 'Sletter bare når kontrollen er bestått.' },
        { key: 'metode', label: 'DELETE-grenen', re: /REQUEST_METHOD.*DELETE/, optional: true, ok: 'Grenen for sletting.' },
        { key: 'tom', label: 'Tom linje', fn: blankOut, optional: true, multi: true, ok: 'Slutten på hodet.' },
        { key: 'svar', label: 'Svar', fn: out(/melding/), optional: true, multi: true, ok: 'Kroppen i svaret.' }
      ],
      bad: [
        { re: /^\s*BRUKERID=.*\$\{?RAD\b/, msg: 'Ikke ta identiteten fra URL-en. Den styrer klienten selv.' }
      ],
      hints: [
        'Autentisering (hvem er du) er gjort. Det som mangler er tilgangskontroll (hva får du gjøre).',
        'Sammenlign RAD fra URL-en med BRUKERID fra sesjonen før DELETE.',
        'Alternativ: legg kontrollen i SQL-en: WHERE brukerid=\'$RAD\' AND brukerid=\'$BRUKERID\'.'
      ]
    },

    'k12-preparert': {
      lang: 'c',
      start: '#include <stdio.h>\n#include <sqlite3.h>\n\nint main(int argc, char *argv[]) {\n\n}\n',
      steps: [
        { key: 'inc', label: '#include <sqlite3.h>', re: /#\s*include\s*<sqlite3\.h>/, ok: 'SQLite-biblioteket.' },
        { key: 'inc2', label: 'Andre include', re: /#\s*include\s*<(?!sqlite3)/, optional: true, ok: 'Standardbibliotek.' },
        { key: 'main', label: 'main med argc/argv', re: /int\s+main\s*\(\s*int\s+argc/, ok: 'Brukerid kommer som argv[1].' },
        { key: 'decl', label: 'Håndtak', re: /sqlite3(_stmt)?\s*\*/, optional: true, multi: true, ok: 'Peker til database eller kommando.' },
        { key: 'argc', label: 'Sjekker argumentene', re: /\bargc\s*(!=|<|==|>)/, optional: true, ok: 'Bra: avslutter uten argument.' },
        { key: 'sql', label: 'SQL med plassholder ?', re: /"[^"]*SELECT[^"]*\?[^"]*"/i,
          ok: 'Plassholderen ? fylles inn etter at kommandoen er kompilert.' },
        { key: 'open', label: 'sqlite3_open', re: /sqlite3_open(_v2)?\s*\(/, ok: 'Åpner databasen.' },
        { key: 'prep', label: 'sqlite3_prepare_v2', re: /sqlite3_prepare(_v2|_v3)?\s*\(/, after: ['open'],
          ok: 'Kompilerer SQL-en FØR verdien er kjent: strukturen ligger fast.' },
        { key: 'bind', label: 'sqlite3_bind_text(stmt, 1, argv[1], …)', re: /sqlite3_bind_text\s*\(\s*\w+\s*,\s*1\s*,/, after: ['prep'],
          ok: 'Verdien bindes som data. \' ; -- i den blir bare tegn.' },
        { key: 'step', label: 'sqlite3_step', re: /sqlite3_step\s*\(/, after: ['bind'], ok: 'Kjører kommandoen, én rad om gangen.' },
        { key: 'col', label: 'sqlite3_column_text(stmt, 0)', re: /sqlite3_column_text\s*\(\s*\w+\s*,\s*0\s*\)/, after: ['step'],
          ok: 'Første (og eneste) kolonne i raden.' },
        { key: 'fin', label: 'sqlite3_finalize', re: /sqlite3_finalize\s*\(/, after: ['step'], ok: 'Frigjør kommandoen.' },
        { key: 'close', label: 'sqlite3_close', re: /sqlite3_close\s*\(/, after: ['open'], ok: 'Lukker databasen.' }
      ],
      bad: [
        { re: /\b(s|sn)printf\s*\(.*(SELECT|WHERE|INSERT|UPDATE|DELETE|sql)/i, msg: 'Limer verdien inn i SQL-teksten. Det er nettopp dette som gir SQL-injeksjon.' },
        { re: /strcat\s*\(\s*\w*sql/i, msg: 'Limer verdien inn i SQL-teksten. Det er nettopp dette som gir SQL-injeksjon.' },
        { re: /'\?'/, msg: 'Plassholderen skal stå uten fnutter. \'?\' er bare tegnet ?.' },
        { re: /sqlite3_bind_\w+\s*\(\s*\w+\s*,\s*0\s*,/, msg: 'Plassholderne nummereres fra 1.' }
      ],
      warn: [
        { re: /sqlite3_exec\s*\(/, msg: 'sqlite3_exec kjører en ferdig SQL-tekst. Med brukerdata trengs prepare + bind.' }
      ],
      hints: [
        'Rekkefølgen er: open, prepare, bind, step, finalize, close.',
        'sqlite3_prepare_v2(db, sql, -1, &stmt, NULL), der -1 betyr «les til \\0».',
        'while (sqlite3_step(stmt) == SQLITE_ROW) printf("%s\\n", sqlite3_column_text(stmt, 0));'
      ]
    },

    'k13-basic-auth': {
      lang: 'sh', crlf: true,
      start: '# Hjemmelaget tjener (som api.c): skriptet skriver hele responsen.\n# Authorization-hodet er lest inn i HTTP_AUTHORIZATION, f.eks. «Basic b2xhOjEyMw==».\n\n',
      steps: [
        { key: 'test', label: 'Sjekker om Authorization mangler', re: /-z\s+"?\$\{?HTTP_AUTHORIZATION/,
          ok: 'Første forespørsel har ikke hodet.' },
        { key: 's401', label: 'HTTP/1.1 401 Unauthorized', fn: out(/^HTTP\/1\.[01] 401/), after: ['test'],
          ok: '401: autentisering kreves.' },
        { key: 'www', label: 'WWW-Authenticate: Basic realm="…"', fn: out(/^WWW-Authenticate:\s*Basic\s+realm=/i), after: ['s401'],
          ok: 'Får nettleseren til å spørre om brukernavn og passord.' },
        { key: 'tom', label: 'Tom linje etter hodet', fn: blankOut, after: ['www'], multi: true, ok: 'Slutten på hodet.' },
        { key: 'basic', label: 'Fjerner «Basic » foran',
          fn: function (c) { return /\$\{?HTTP_AUTHORIZATION/.test(c) && /(cut|#|awk|sed)/.test(c) && !/-z/.test(c); },
          ok: 'Verdien er «Basic <base64>».' },
        { key: 'dekod', label: 'Dekoder base64', re: /base64\s+(-d|--decode|-di|-id)\b/, ok: 'Gir navn:passord i klartekst.' },
        { key: 'navn', label: 'Navnet (før :)', re: /cut\s+(.*-f\s*1\b.*-d\s*['"]?:|-d\s*['"]?:['"]?\s+-f\s*1\b)/,
          ok: 'Brukernavnet.' },
        { key: 'pass', label: 'Passordet (etter :)', re: /cut\s+(.*-f\s*2-?\b.*-d\s*['"]?:|-d\s*['"]?:['"]?\s+-f\s*2-?)/,
          ok: 'Passordet.' }
      ],
      bad: [
        { fn: out(/^HTTP\/1\.[01] 403/), msg: '403 betyr «ikke lov», og nettleseren spør ikke om passord. Bruk 401 med WWW-Authenticate.' }
      ],
      warn: [
        { re: /base64(?!\s+(-d|--decode|-di|-id)\b)\s*\)?\s*$/, msg: 'base64 uten -d koder. Du skal dekode.' },
        { fn: out(/^WWW-Authenticate:\s*Basic\s*\r?\n?$/i), msg: 'Ta med realm="…": navnet nettleseren viser i dialogen.' }
      ],
      hints: [
        'Uten hodet: 401 Unauthorized + WWW-Authenticate: Basic realm="…" + tom linje, og exit.',
        'Med hodet: fjern «Basic », dekod med base64 -d, og del på :.',
        'Husk at base64 er koding, ikke kryptering: Basic Auth krever HTTPS.'
      ]
    }
  };

  /* ---- analysen ---------------------------------------------------------- */

  var COMMON_WARN = {
    sh: function (row, ctx, task) {
      ctx.outs.forEach(function (o) {
        if (o.to !== 'stdout') return;
        var body = o.text.replace(/\r?\n$/, '');
        var head = /^[A-Za-z-]+:\s|^HTTP\//.test(body) || body === '';
        if (o.cmd === 'printf' && !/\n$/.test(o.text))
          row.msgs.push(['warn', 'printf legger ikke til linjeskift. Neste utskrift havner på samme linje.']);
        else if (task.crlf && head && !/\r\n$/.test(o.text))
          row.msgs.push(['warn', 'Skriptet snakker rå HTTP: hodelinjer og den tomme linja skal slutte med \\r\\n (bruk printf).']);
      });
    }
  };

  function analyze(task, src) {
    var lines = src.replace(/\r\n?/g, '\n').split('\n');
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
    var ctx = { seen: {}, last: {}, lines: lines };
    var rows = [], codeLines = 0;
    var steps = task.steps;

    lines.forEach(function (raw, i) {
      var row = { n: i + 1, text: raw, v: 'none', msgs: [], outs: [] };
      var t = raw.trim();
      rows.push(row);
      var httpBlank = task.lang === 'http' && !t;
      if (!t && !httpBlank) { row.v = 'blank'; return; }
      if (isComment(task.lang, t)) { row.v = 'comment'; return; }

      // YAML: innrykket betyr noe, så bare slutten trimmes
      var code = stripComment(task.lang, raw);
      code = task.lang === 'yaml' ? code.replace(/\s+$/, '') : code.trim();
      ctx.outs = task.lang === 'sh' ? splitSh(code).map(shOut).filter(Boolean) : [];
      row.outs = ctx.outs;
      var isFirst = codeLines === 0;
      codeLines++;

      function hit(r) {
        if (r.when && !r.when(ctx)) return false;
        if (r.fn) return r.fn(code, ctx, i);
        return r.re.test(r.raw ? raw : code);
      }

      (task.bad || []).forEach(function (r) { if (hit(r)) row.msgs.push(['bad', r.msg]); });
      (task.warn || []).forEach(function (r) { if (hit(r)) row.msgs.push(['warn', r.msg]); });

      steps.forEach(function (s) {
        if (ctx.seen[s.key] && !s.multi) {
          // Samme krav igjen (f.eks. en hodelinje i begge grenene): godkjent, uten ny rekkefølgesjekk
          if (s.repeat !== false && hit(s)) row.msgs.push(['ok', s.ok]);
          return;
        }
        if (!hit(s)) return;
        var early = (s.after || []).filter(function (k) { return !ctx.seen[k]; });
        if (s.first && !isFirst) row.msgs.push(['bad', s.label + ' må stå på første linje.']);
        early.forEach(function (k) {
          row.msgs.push(['bad', 'Mangler før denne linja: «' + labelOf(steps, k) + '».']);
        });
        if (s.check) s.check(code, ctx, i).forEach(function (m) { row.msgs.push(m); });
        ctx.seen[s.key] = true;
        ctx.last[s.key] = i;
        row.msgs.push(['ok', s.ok]);
      });

      if (COMMON_WARN[task.lang]) COMMON_WARN[task.lang](row, ctx, task);

      var kinds = row.msgs.map(function (m) { return m[0]; });
      if (kinds.indexOf('bad') >= 0) row.v = 'bad';
      else if (kinds.indexOf('warn') >= 0) row.v = 'warn';
      else if (kinds.indexOf('ok') >= 0) row.v = 'ok';
      else if (isStruct(task.lang, t)) row.v = 'struct';
      else row.v = 'unknown';
    });

    var required = steps.filter(function (s) { return !s.optional; });
    var missing = required.filter(function (s) { return !ctx.seen[s.key]; });
    var count = { ok: 0, warn: 0, bad: 0, unknown: 0 };
    rows.forEach(function (r) { if (r.v in count) count[r.v]++; });
    return { rows: rows, missing: missing, required: required.length, count: count };
  }

  function labelOf(steps, key) {
    for (var i = 0; i < steps.length; i++) if (steps[i].key === key) return steps[i].label;
    return key;
  }

  var KV = { TASKS: TASKS, analyze: analyze, shOut: shOut, splitSh: splitSh, visible: visible };
  if (typeof window !== 'undefined') window.KV = KV;
  if (typeof module !== 'undefined' && module.exports) module.exports = KV;
  if (typeof document === 'undefined') return;

  /* ---- grensesnittet ----------------------------------------------------- */

  var STORE = 'h26-kodeverksted';
  function loadAll() { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { return {}; } }
  function saveCode(id, code) {
    var all = loadAll(); all[id] = code;
    try { localStorage.setItem(STORE, JSON.stringify(all)); } catch (e) { /* lagring blokkert */ }
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(label, cls, onclick) {
    var b = el('button', 'btn ' + (cls || ''), label);
    b.type = 'button';
    b.addEventListener('click', onclick);
    return b;
  }

  // Utskriften med \r og \n som egne merker, så CRLF synes
  function bytes(text) {
    var span = el('span', 'kv-row__bytes');
    text.split(/(\r|\n|\t)/).forEach(function (part) {
      if (!part) return;
      if (part === '\r' || part === '\n' || part === '\t')
        span.appendChild(el('span', 'kv-ctl', part === '\r' ? '\\r' : part === '\n' ? '\\n' : '\\t'));
      else span.appendChild(document.createTextNode(part));
    });
    return span;
  }

  var ICON = { ok: '✓', warn: '!', bad: '✗', unknown: '?', blank: '', comment: '#', struct: '·', none: '' };
  var LANG = { sh: 'shell', js: 'JavaScript', c: 'C', http: 'HTTP-respons', docker: 'Containerfile', yaml: 'compose.yaml', html: 'HTML og shell' };

  function mount(host) {
    var id = host.getAttribute('data-kv');
    var task = TASKS[id];
    if (!task) return;
    var saved = loadAll()[id];

    host.classList.add('kv');
    host.innerHTML = '';

    var bar = el('div', 'kv__bar');
    bar.appendChild(el('span', 'kv__lang', LANG[task.lang] || task.lang));
    var status = el('span', 'kv__status', 'Skriv koden, og trykk «Gå gjennom» (Ctrl+Enter).');
    bar.appendChild(status);
    host.appendChild(bar);

    var ed = el('div', 'kv__ed');
    var gutter = el('pre', 'kv__gutter');
    gutter.setAttribute('aria-hidden', 'true');
    var ta = el('textarea', 'kv__ta');
    ta.spellcheck = false;
    ta.setAttribute('wrap', 'off');
    ta.setAttribute('aria-label', 'Koden din (' + (LANG[task.lang] || task.lang) + ')');
    ta.setAttribute('autocapitalize', 'off');
    ta.setAttribute('autocomplete', 'off');
    ta.value = saved != null ? saved : task.start;
    ed.appendChild(gutter); ed.appendChild(ta);
    host.appendChild(ed);

    var view = el('ol', 'kv__view');
    view.hidden = true;
    host.appendChild(view);

    var summary = el('div', 'kv__summary');
    summary.hidden = true;
    host.appendChild(summary);

    var hintBox = el('ol', 'kv__hints');
    hintBox.hidden = true;
    host.appendChild(hintBox);

    var actions = el('div', 'kv__actions');
    host.appendChild(actions);

    var result = null, pos = 0, timer = null, hintsShown = 0;

    function resize() {
      var n = ta.value.split('\n').length;
      ta.rows = Math.max(6, n + 1);
      var s = '';
      for (var i = 1; i <= Math.max(n, 6); i++) s += i + '\n';
      gutter.textContent = s;
    }
    resize();

    ta.addEventListener('input', function () { resize(); saveCode(id, ta.value); });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        var a = ta.selectionStart, b = ta.selectionEnd;
        ta.setRangeText('    ', a, b, 'end');
        resize(); saveCode(id, ta.value);
      } else if (e.key === 'Escape') {
        ta.blur();
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        start(true);
      }
    });

    function renderRows() {
      view.innerHTML = '';
      result.rows.forEach(function (r, i) {
        var li = el('li', 'kv-row is-pending');
        li.setAttribute('data-v', r.v);
        li.appendChild(el('span', 'kv-row__n', String(r.n)));
        li.appendChild(el('span', 'kv-row__icon', ICON[r.v]));
        var main = el('div', 'kv-row__main');
        main.appendChild(el('code', 'kv-row__code', r.text || ' '));
        r.outs.forEach(function (o) {
          var lbl = o.to === 'stdout' ? '→ klienten: ' : o.to === 'stderr' ? '→ stderr (loggen, ikke klienten): ' :
                    o.to === 'rør' ? '→ inn i neste kommando i røret' : '→ fil';
          var d = el('div', 'kv-row__out' + (o.to === 'stdout' ? '' : ' kv-row__out--side'));
          d.appendChild(el('span', 'kv-row__outlbl', lbl));
          if (o.to === 'stdout' || o.to === 'stderr') d.appendChild(bytes(o.text));
          main.appendChild(d);
        });
        var msgs = el('ul', 'kv-row__msgs');
        var order = { bad: 0, warn: 1, ok: 2 };
        r.msgs.slice().sort(function (a, b) { return order[a[0]] - order[b[0]]; }).forEach(function (m) {
          var mi = el('li', 'kv-msg kv-msg--' + m[0], m[1]);
          msgs.appendChild(mi);
        });
        if (r.v === 'unknown') msgs.appendChild(el('li', 'kv-msg kv-msg--unknown', 'Ikke vurdert: sjekkeren kjenner ikke igjen linja. Vurder den selv.'));
        if (msgs.children.length) main.appendChild(msgs);
        li.appendChild(main);
        li.title = 'Klikk for å redigere linje ' + r.n;
        li.addEventListener('click', function () { edit(i); });
        view.appendChild(li);
      });
    }

    function reveal(i) {
      var li = view.children[i];
      if (!li) return;
      [].forEach.call(view.querySelectorAll('.is-current'), function (x) { x.classList.remove('is-current'); });
      li.classList.remove('is-pending');
      li.classList.add('is-current');
    }

    function quiet(i) {
      var v = result.rows[i] && result.rows[i].v;
      return v === 'blank' || v === 'comment' || v === 'struct';
    }

    function step() {
      if (!result) return;
      // tomme linjer og kommentarer tas med i samme steg
      while (pos < result.rows.length && quiet(pos)) { reveal(pos); pos++; }
      if (pos < result.rows.length) { reveal(pos); pos++; }
      while (pos < result.rows.length && quiet(pos)) { reveal(pos); pos++; }
      var cur = view.querySelector('.is-current');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
      if (pos >= result.rows.length) finish();
      else status.textContent = 'Linje ' + pos + ' av ' + result.rows.length;
    }

    function play() {
      stopTimer();
      timer = setInterval(function () { step(); if (!result || pos >= result.rows.length) stopTimer(); renderActions(); }, 700);
      renderActions();
    }
    function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }

    function start(animate) {
      stopTimer();
      result = analyze(task, ta.value);
      if (!result.rows.length) { status.textContent = 'Skriv noe først.'; return; }
      pos = 0;
      renderRows();
      ed.hidden = true; view.hidden = false; summary.hidden = true;
      if (animate) play();
      else { while (pos < result.rows.length) { reveal(pos); pos++; } finish(); }
      renderActions();
    }

    function finish() {
      stopTimer();
      [].forEach.call(view.querySelectorAll('.is-pending'), function (x) { x.classList.remove('is-pending'); });
      var cur = view.querySelector('.is-current');
      if (cur) cur.classList.remove('is-current');
      pos = result.rows.length;
      var c = result.count, done = result.required - result.missing.length;
      status.textContent = 'Ferdig: ' + done + ' av ' + result.required + ' krav oppfylt.';
      summary.innerHTML = '';
      var head = el('p', 'kv__sumhead');
      var good = !result.missing.length && !c.bad;
      head.appendChild(el('strong', null, good ? 'Alt på plass. ' : done + ' av ' + result.required + ' krav oppfylt. '));
      var parts = [];
      if (c.ok) parts.push(c.ok + ' grønne');
      if (c.warn) parts.push(c.warn + ' gule');
      if (c.bad) parts.push(c.bad + ' røde');
      if (c.unknown) parts.push(c.unknown + ' ikke vurdert');
      head.appendChild(document.createTextNode('Linjer: ' + parts.join(', ') + '.' +
        (good ? ' Sammenlign med løsningsforslaget' + (c.warn || c.unknown ? ', og se på de gule og grå linjene.' : '.') : '')));
      summary.appendChild(head);
      if (result.missing.length) {
        summary.appendChild(el('p', 'kv__sumsub', 'Mangler:'));
        var ul = el('ul', 'kv__missing');
        result.missing.forEach(function (s) { ul.appendChild(el('li', null, s.label)); });
        summary.appendChild(ul);
      }
      summary.classList.toggle('is-good', good);
      summary.hidden = false;
      renderActions();
    }

    function edit(line) {
      stopTimer();
      result = null;
      view.hidden = true; summary.hidden = true; ed.hidden = false;
      status.textContent = 'Skriv koden, og trykk «Gå gjennom» (Ctrl+Enter).';
      renderActions();
      ta.focus();
      if (typeof line === 'number') {
        var ls = ta.value.split('\n'), off = 0;
        for (var k = 0; k < line && k < ls.length; k++) off += ls[k].length + 1;
        var end = off + (ls[line] || '').length;
        ta.setSelectionRange(end, end);
      }
    }

    function hint() {
      var hs = task.hints || [];
      if (hintsShown >= hs.length) return;
      hintBox.appendChild(el('li', null, hs[hintsShown]));
      hintsShown++;
      hintBox.hidden = false;
      renderActions();
    }

    function reset() {
      if (ta.value !== task.start && !confirm('Sette tilbake til startkoden? Det du har skrevet i denne oppgaven slettes.')) return;
      ta.value = task.start;
      saveCode(id, ta.value);
      resize();
      edit();
    }

    function renderActions() {
      actions.innerHTML = '';
      var hs = task.hints || [];
      if (!result) {
        actions.appendChild(btn('▶ Gå gjennom linje for linje', '', function () { start(true); }));
        actions.appendChild(btn('Sjekk alt', 'btn--ghost', function () { start(false); }));
      } else {
        var running = pos < result.rows.length;
        if (running) {
          actions.appendChild(btn(timer ? '⏸ Pause' : '▶ Fortsett', '', function () { if (timer) { stopTimer(); renderActions(); } else play(); }));
          actions.appendChild(btn('Neste linje', 'btn--ghost', function () { stopTimer(); step(); renderActions(); }));
          actions.appendChild(btn('Vis alt', 'btn--ghost', function () { finish(); }));
        }
        actions.appendChild(btn('✎ Rediger', running ? 'btn--ghost' : '', function () { edit(); }));
        if (!running) actions.appendChild(btn('▶ Gå gjennom igjen', 'btn--ghost', function () { start(true); }));
      }
      var sp = el('span', 'kv__spacer');
      actions.appendChild(sp);
      if (hs.length) {
        var hb = btn(hintsShown < hs.length ? 'Hint ' + (hintsShown + 1) + ' av ' + hs.length : 'Ingen flere hint', 'btn--ghost', hint);
        hb.disabled = hintsShown >= hs.length;
        actions.appendChild(hb);
      }
      if (!result) actions.appendChild(btn('Nullstill', 'btn--ghost', reset));
    }
    renderActions();
  }

  function init() { [].forEach.call(document.querySelectorAll('[data-kv]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
