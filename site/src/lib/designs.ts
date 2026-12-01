import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

// A design is a repo-root folder with README.md, tokens.css, and demo.astro.
const readmes = import.meta.glob<string>('../../../*/README.md', { query: '?raw', import: 'default', eager: true });
const tokens = import.meta.glob<string>('../../../*/tokens.css', { query: '?raw', import: 'default', eager: true });
const demos = import.meta.glob<AstroComponentFactory>('../../../*/demo.astro', { import: 'default', eager: true });

export const ORIGIN = 'https://design.monosodiums.com';

export type Design = {
  slug: string;
  title: string;
  summary: string;
  readme: string;
  tokens: string;
  Demo: AstroComponentFactory;
};

function describe(readme: string) {
  const title = readme.match(/^# (.+)$/m)?.[1]?.trim();
  const summary = readme
    .split('\n\n')
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith('#'));
  if (!title || !summary) throw new Error('A design README needs a # title and an opening paragraph.');
  return { title, summary: summary.replace(/\s+/g, ' ') };
}

export const designs: Design[] = Object.entries(demos)
  .map(([path, Demo]) => {
    const dir = path.slice(0, path.lastIndexOf('/'));
    const readme = readmes[`${dir}/README.md`];
    const css = tokens[`${dir}/tokens.css`];
    const slug = dir.slice(dir.lastIndexOf('/') + 1);
    if (readme === undefined || css === undefined) throw new Error(`${slug} needs README.md and tokens.css next to demo.astro.`);
    return { slug, ...describe(readme), readme, tokens: css, Demo };
  })
  .sort((a, b) => a.slug.localeCompare(b.slug));

export const designPaths = () => designs.map((design) => ({ params: { design: design.slug }, props: { design } }));
