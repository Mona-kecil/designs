// Ask a local Claude to review a design change against the written rules, using screenshots of the result.
//
//   node scripts/design-review.mjs <shots dir> <changed file>...
//
// Advisory: it prints findings and always exits 0. Runs on your own Claude login via `claude -p`.
// DESIGN_REVIEW_MODEL picks the model (default: sonnet).
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const [shotsArg, ...changed] = process.argv.slice(2);
const shots = resolve(shotsArg);
const ROOT = new URL('../..', import.meta.url).pathname;

const touchedTemplates = changed
  .filter((f) => f.startsWith('site/src/templates/'))
  .map((f) => basename(f, '.astro').toLowerCase());
const touchedStyles = changed.filter((f) => f.startsWith('styles/')).map((f) => f.split('/')[1]);
const pictures = readdirSync(shots)
  .filter((f) => f.endsWith('.png'))
  .filter((f) => {
    const [template, style] = basename(f, '.png').split('-');
    return (!touchedTemplates.length || touchedTemplates.includes(template)) && (!touchedStyles.length || touchedStyles.includes(style));
  })
  .slice(0, 10)
  .map((f) => join(shots, f));

const prompt = `You review a design change in this repository before it is committed. Report only clear breaks of the written rules. Be lenient: when in doubt, leave it out. A question with its answer, real data, and actions are fine.

Rules: read README.md (the "Every combination" section) and the README.md of each style under styles/.

Changed files:
${changed.map((f) => `- ${f}`).join('\n')}

Screenshots of the result (desktop, light). Look at each one:
${pictures.map((p) => `- ${p}`).join('\n')}

Look for:
- Explainer text: a tagline, subtitle, or description that only explains a heading, label, or button.
- Labels that repeat what the page already shows, such as a badge, step counter, or status that another element already says.
- Headings that are taglines instead of names for what the block holds.
- Content that contradicts itself, such as a selected toggle that doesn't match the numbers shown.
- Holes in the grid, or a block with a large empty area, visible in the screenshots.

Reply with one line per finding, "path:line: what to change", at most 8, most important first. If nothing clearly breaks a rule, reply with exactly: No findings.`;

process.stdout.write('Design review (advisory, skip with SKIP_DESIGN_REVIEW=1)...\n');
const run = spawnSync(
  'claude',
  ['-p', '--model', process.env.DESIGN_REVIEW_MODEL ?? 'sonnet', ...['Read', 'Glob', 'Grep'].flatMap((t) => ['--allowedTools', t])],
  { cwd: ROOT, input: prompt, encoding: 'utf8', timeout: 240_000 },
);
if (run.error || run.status !== 0) {
  console.log(`warn  design review skipped: ${run.error?.message ?? run.stderr.trim().split('\n').pop()}`);
} else {
  const out = run.stdout.trim();
  console.log(out.startsWith('No findings') ? 'No findings.' : out.split('\n').filter(Boolean).map((line) => `review  ${line}`).join('\n'));
}
process.exit(0);
