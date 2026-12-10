// Tester kodeverkstedet: hvert løsningsforslag (pre[data-fasit]) skal gi null
// røde linjer og ingen manglende krav, og startkoden i feilsøkingsoppgavene
// (debug: true) skal gi røde linjer. Kjør fra site/:
//   node docs/test-kodeverksted.js        (V=1 viser alle linjer, S=1 startkoden)
const path = require('path');
const root = path.join(__dirname, '..');
process.argv[2] = path.join(root, 'assets/js/kodeverksted.js');
process.argv[3] = path.join(root, 'subjects/tsd3060/guides/kodeverksted.html');
const fs = require('fs');
const KV = require(process.argv[2]);
const html = fs.readFileSync(process.argv[3], 'utf8');
const un = s => s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&amp;/g,'&');
let fail = 0;
const re = /<article class="task" id="([^"]+)">[\s\S]*?<pre class="codeblock" data-fasit>([\s\S]*?)<\/pre>/g;
let m, n = 0;
function report(id, r, label) {
  console.log(`\n== ${id} (${label}): missing=[${r.missing.map(s=>s.key)}] count=${JSON.stringify(r.count)}`);
  r.rows.forEach(x => { if (['bad','warn','unknown'].includes(x.v) || process.env.V) console.log(`  ${x.n} [${x.v}] ${x.text}\n      ${x.msgs.map(m=>m[0]+': '+m[1]).join('\n      ')}`); });
}
while ((m = re.exec(html))) {
  n++;
  const id = m[1], task = KV.TASKS[id];
  if (!task) { console.log('NO TASK', id); fail++; continue; }
  const r = KV.analyze(task, un(m[2]));
  const ok = !r.missing.length && !r.count.bad;
  if (!ok || process.env.V || r.count.warn || r.count.unknown) report(id, r, ok ? 'fasit OK' : 'FASIT FEIL');
  if (!ok) fail++;
  const s = KV.analyze(task, task.start);
  if (task.debug) {
    const bad = s.count.bad || s.missing.length;
    console.log(`-- ${id} start: bad=${s.count.bad} missing=[${s.missing.map(x=>x.key)}]`);
    if (process.env.S) report(id, s, 'start');
    if (!bad) fail++;
  }
}
console.log(`\n${n} oppgaver, ${fail} feil`);
process.exit(fail ? 1 : 0);
