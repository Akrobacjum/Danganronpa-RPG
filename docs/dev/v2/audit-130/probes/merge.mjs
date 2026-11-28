// Scala wyniki czytelników (docs/dev/v2/audit-130/work/*.json) w CODE.json i tabele do CODE.md.
// Użycie: node docs/dev/v2/audit-130/probes/merge.mjs [verdicts.json]
// verdicts.json (opcjonalnie): { "<id czytelnika>": {"verdict":"keep|drop|adjust", "severity":"...", "note":"..."} }
// - wynik weryfikacji niezależnej; "drop" usuwa znalezisko, "adjust" zmienia wagę.
import fs from 'node:fs';
import path from 'node:path';

const dir = 'docs/dev/v2/audit-130';
const work = path.join(dir, 'work');
const verdicts = {};
const vdir = path.join(dir, 'probes', 'verify');
if (fs.existsSync(vdir)) for (const f of fs.readdirSync(vdir).filter(f => f.endsWith('.json')).sort())
  Object.assign(verdicts, JSON.parse(fs.readFileSync(path.join(vdir, f), 'utf8')));
if (process.argv[2]) Object.assign(verdicts, JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
const rank = { blocker: 0, major: 1, minor: 2, nit: 3 };
const conf = { high: 0, medium: 1, low: 2 };

const chunks = fs.readdirSync(work).filter(f => f.endsWith('.json')).sort()
  .map(f => { try { return JSON.parse(fs.readFileSync(path.join(work, f), 'utf8')); } catch (e) { return { chunk: f, broken: String(e) }; } });

const files = []; const strengths = []; const raw = []; const dropped = [];
for (const c of chunks) {
  if (c.broken) { console.error('broken', c.chunk, c.broken); continue; }
  for (const f of c.files ?? []) files.push({ ...f, chunk: c.chunk });
  for (const s of c.strengths ?? []) strengths.push({ ...s, chunk: c.chunk });
  for (const x of c.findings ?? []) {
    const v = verdicts[x.id];
    if (v?.verdict === 'drop') { dropped.push({ ...x, note: v.note }); continue; }
    const y = { ...x, chunk: c.chunk };
    if (v?.severity) y.severity = v.severity;
    if (v?.confidence) y.confidence = v.confidence;
    if (v?.note) y.verification = v.note;
    raw.push(y);
  }
}
const red = x => (x.verified === 'red' ? 0 : 1);
raw.sort((a, b) => (rank[a.severity] ?? 9) - (rank[b.severity] ?? 9) || red(a) - red(b) || (conf[a.confidence] ?? 9) - (conf[b.confidence] ?? 9));
const findings = raw.map((x, i) => ({
  id: `CD-${String(i + 1).padStart(2, '0')}`, source: x.id, title: x.title, severity: x.severity, area: x.area,
  where: x.where, evidence: x.evidence, repro: x.repro, impact: x.impact, recommendation: x.recommendation,
  confidence: x.confidence, needsTable: !!x.needsTable, verified: x.verified, ...(x.verification ? { verification: x.verification } : {}),
}));
const out = { audit: 'code', strengths: strengths.map(({ title, detail, evidence }) => ({ title, detail, evidence })), findings };
fs.writeFileSync(path.join(dir, 'CODE.json'), JSON.stringify(out, null, 2) + '\n');

// Pokrycie: każdy plik scripts/, styles/, lang/ musi mieć wpis.
const all = [
  ...fs.readdirSync('scripts').filter(f => f.endsWith('.mjs')).map(f => 'scripts/' + f),
  ...fs.readdirSync('styles').map(f => 'styles/' + f), ...fs.readdirSync('lang').map(f => 'lang/' + f),
];
const byPath = new Map();
for (const f of files) { const p = f.path; (byPath.get(p) ?? byPath.set(p, []).get(p)).push(f); }
const perFile = new Map();
for (const x of findings) { const p = (x.where ?? '').split(':')[0]; perFile.set(p, (perFile.get(p) ?? 0) + 1); }
const rows = all.map(p => {
  const e = byPath.get(p) ?? [];
  const ok = e.length && e.every(x => x.readFully);
  const ranges = e.map(x => typeof x.lines === 'string' ? x.lines : '').filter(Boolean).join(', ');
  return { p, read: e.length ? (ok ? 'tak' : 'częściowo') : 'nie', ranges, n: perFile.get(p) ?? 0, chunks: [...new Set(e.map(x => x.chunk))].join(', ') };
});
const sev = s => findings.filter(x => x.severity === s).length;
let md = `| Plik | Przeczytany | Porcje | Znaleziska |\n| --- | --- | --- | --- |\n`;
for (const r of rows) md += `| ${r.p}${r.ranges ? ' (' + r.ranges + ')' : ''} | ${r.read} | ${r.chunks} | ${r.n} |\n`;
fs.writeFileSync(path.join(dir, 'probes', 'coverage.md'), md);
let fm = '';
for (const x of findings) {
  fm += `### ${x.id} [${x.severity}] ${x.title}\n\n- **Gdzie:** \`${x.where}\` (obszar: ${x.area}; pewność: ${x.confidence}; stół potrzebny: ${x.needsTable ? 'tak' : 'nie'}; odczyt: ${x.verified ?? '-'}; źródło: ${x.source})\n`;
  fm += `- **Dowód:** ${x.evidence}\n- **Scenariusz:** ${x.repro}\n- **Skutek:** ${x.impact}\n- **Zalecenie:** ${x.recommendation}\n`;
  if (x.verification) fm += `- **Weryfikacja niezależna:** ${x.verification}\n`;
  fm += '\n';
}
fs.writeFileSync(path.join(dir, 'probes', 'findings.md'), fm);
let sm = '';
for (const s of strengths) sm += `- **${s.title}** - ${s.detail} (\`${s.evidence}\`)\n`;
fs.writeFileSync(path.join(dir, 'probes', 'strengths.md'), sm);
const unread = rows.filter(r => r.read !== 'tak').map(r => r.p);
fs.writeFileSync(path.join(dir, 'probes', 'unread.txt'), unread.join('\n') + '\n');
console.log(`chunks ${chunks.length}; files covered ${rows.filter(r => r.read === 'tak').length}/${rows.length}; findings ${findings.length}: blocker ${sev('blocker')}, major ${sev('major')}, minor ${sev('minor')}, nit ${sev('nit')}; dropped ${dropped.length}; strengths ${strengths.length}`);
