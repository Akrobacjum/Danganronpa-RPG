// Składa docs/dev/v2/audit-130/CODE.md z probes/CODE-head.md i CODE.json (po merge.mjs).
// Użycie: node docs/dev/v2/audit-130/probes/merge.mjs && node docs/dev/v2/audit-130/probes/build-md.mjs
import fs from 'node:fs';
import path from 'node:path';

const dir = 'docs/dev/v2/audit-130';
const j = JSON.parse(fs.readFileSync(path.join(dir, 'CODE.json'), 'utf8'));
const head = fs.readFileSync(path.join(dir, 'probes', 'CODE-head.md'), 'utf8');
const cov = fs.readFileSync(path.join(dir, 'probes', 'coverage.md'), 'utf8');
const cell = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const count = s => j.findings.filter(x => x.severity === s).length;

let md = head.trimEnd() + '\n\n';
md += `## Znaleziska według wagi\n\n`;
md += `Liczby: **blocker ${count('blocker')}, major ${count('major')}, minor ${count('minor')}, nit ${count('nit')}** `;
md += `(razem ${j.findings.length}). Kolumna "Źródło" to id czytelnika w \`work/<porcja>.json\` - tam jest pełny dowód, `;
md += `scenariusz i próba obalenia. "Odczyt": red = czerwony odczyt próby albo harnessu, read = z czytania kodu.\n\n`;

md += `### Blocker\n\nBrak.\n\n### Major\n\n`;
for (const x of j.findings.filter(x => x.severity === 'major')) {
  md += `#### ${x.id} - ${x.title}\n\n`;
  md += `- **Gdzie:** \`${x.where}\`\n- **Obszar:** ${x.area}; **pewność:** ${x.confidence}; **odczyt:** ${x.verified}; **stół potrzebny:** ${x.needsTable ? 'tak' : 'nie'}; **źródło:** ${x.source}\n`;
  md += `- **Dowód:** ${x.evidence}\n- **Scenariusz:** ${x.repro}\n- **Skutek:** ${x.impact}\n- **Zalecenie:** ${x.recommendation}\n`;
  if (x.verification) md += `- **Weryfikacja niezależna:** ${x.verification}\n`;
  md += '\n';
}
for (const sev of ['minor', 'nit']) {
  md += `### ${sev === 'minor' ? 'Minor' : 'Nit'}\n\n| Id | Tytuł | Gdzie | Pewność | Odczyt | Źródło |\n| --- | --- | --- | --- | --- | --- |\n`;
  for (const x of j.findings.filter(x => x.severity === sev))
    md += `| ${x.id} | ${cell(x.title)}${x.verification ? ' *(zweryfikowane: ' + cell(x.verification).slice(0, 160) + ')*' : ''} | \`${cell(x.where).slice(0, 90)}\` | ${x.confidence} | ${x.verified} | ${x.source} |\n`;
  md += '\n';
}
md += `## Pokrycie: każdy plik\n\nKażdy plik \`scripts/\`, \`styles/\` i \`lang/\` z liczbą znalezisk, których pole "gdzie" zaczyna się od tego pliku. `;
md += `Pliki czytane w zakresach (tiery testów, \`danganronpa.css\`, \`pl.json\`) mają wypisane zakresy wszystkich porcji; zakresy zachodzą na siebie na granicach testów.\n\n`;
md += cov;
fs.writeFileSync(path.join(dir, 'CODE.md'), md.replace(/—/g, '-'));
console.log('CODE.md', md.length, 'bytes');
