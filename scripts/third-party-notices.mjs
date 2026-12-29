// Writes THIRD-PARTY-NOTICES.md: every production dependency in package-lock.json with its licence text.
// Run `npm run notices` before a release (after `npm install`).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const own = JSON.parse(readFileSync('package.json', 'utf8'));
const licenseFile = (dir) => {
  const f = readdirSync(dir).find((n) => /^(licen[sc]e|copying|notice)(\.|$)/i.test(n));
  return f ? readFileSync(join(dir, f), 'utf8').trim() : null;
};
const licenseName = (pkg) =>
  typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? (pkg.licenses ?? []).map((l) => l.type).join(' OR ') ?? 'UNKNOWN';

const entries = [];
for (const [path, info] of Object.entries(lock.packages)) {
  if (!path.startsWith('node_modules/') || info.dev || info.devOptional) continue;
  const dir = path;
  if (!existsSync(join(dir, 'package.json'))) continue; // optional platform build not installed here
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  entries.push({ name: pkg.name, version: pkg.version, license: licenseName(pkg) || 'UNKNOWN', text: licenseFile(dir), author: typeof pkg.author === 'string' ? pkg.author : pkg.author?.name, repo: typeof pkg.repository === 'string' ? pkg.repository : pkg.repository?.url });
}
entries.sort((a, b) => a.name.localeCompare(b.name));

const counts = {};
for (const e of entries) counts[e.license] = (counts[e.license] ?? 0) + 1;

let out = `# Third-party notices\n\n${own.name} (c) ${new Date().getFullYear()} ${own.author} is released under the MIT License (see LICENSE).\n\n`;
out += `It includes the open-source packages below, each under its own licence.\n\n`;
out += `Licence summary: ${Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}\n\n`;
for (const e of entries) {
  out += `## ${e.name} ${e.version}\n\nLicense: ${e.license}\n\n`;
  out += e.text ? '```text\n' + e.text.replace(/```/g, "'''") + '\n```\n\n' : `(no licence file shipped in the package; licence declared in its package.json${e.author ? `, author: ${e.author}` : ''}${e.repo ? `, repository: ${e.repo}` : ''})\n\n`;
}
writeFileSync('THIRD-PARTY-NOTICES.md', out);
console.log(`Wrote THIRD-PARTY-NOTICES.md: ${entries.length} packages`);
console.log('Licences:', counts);
console.log('Missing licence text:', entries.filter((e) => !e.text).map((e) => e.name).join(', ') || 'none');
