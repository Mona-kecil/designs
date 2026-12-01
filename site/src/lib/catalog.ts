import { contract, formatTokens, type Mix, type Parts } from './format';

// Every component lives at <kind>/<name>/ in the repo root; presets at presets/<name>.json.
const files = import.meta.glob<string>(['../../../styles/*/*', '../../../colors/*/*', '../../../fonts/*/*'], {
  query: '?raw',
  import: 'default',
  eager: true,
});
const presetFiles = import.meta.glob<PresetFile>('../../../presets/*.json', { import: 'default', eager: true });

export const ORIGIN = 'https://design.monosodiums.com';
export { contract };

export const KINDS = ['styles', 'colors', 'fonts'] as const;
export type Kind = (typeof KINDS)[number];
export const ATTRIBUTE: Record<Kind, string> = { styles: 'data-style', colors: 'data-color', fonts: 'data-font' };

export type Component = {
  kind: Kind;
  name: string;
  title: string;
  summary: string;
  files: Record<string, string>; // README.md, tokens.css, and style.css for styles
  declarations: [string, string][]; // tokens.css, in order
};

type PresetFile = Omit<Mix, 'roles' | 'knobs'> & { title: string } & Partial<Pick<Mix, 'roles' | 'knobs'>>;
export type Preset = Mix & { name: string; title: string };

function describe(readme: string) {
  const title = readme.match(/^# (.+)$/m)?.[1]?.trim();
  const summary = readme
    .split('\n\n')
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith('#'));
  if (!title || !summary) throw new Error('A component README needs a # title and an opening paragraph.');
  return { title, summary: summary.replace(/\s+/g, ' ') };
}

const byKey = new Map<string, Component>();
for (const [path, text] of Object.entries(files)) {
  const [kind, name, file] = path.split('/').slice(-3) as [Kind, string, string];
  const key = `${kind}/${name}`;
  const component = byKey.get(key) ?? { kind, name, title: '', summary: '', files: {}, declarations: [] };
  component.files[file] = text;
  byKey.set(key, component);
}
for (const component of byKey.values()) {
  Object.assign(component, describe(component.files['README.md'] ?? ''));
  component.declarations = [...(component.files['tokens.css'] ?? '').matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(
    (m) => [m[1]!, m[2]!.trim()] as [string, string],
  );
}

export const components = [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name));
export const ofKind = (kind: Kind) => components.filter((c) => c.kind === kind);
export const find = (kind: Kind, name: string) => {
  const component = byKey.get(`${kind}/${name}`);
  if (!component) throw new Error(`No ${kind} named ${name}.`);
  return component;
};

export const presets: Preset[] = Object.entries(presetFiles)
  .map(([path, data]) => ({
    ...data,
    roles: data.roles ?? {},
    knobs: data.knobs ?? {},
    name: path.slice(path.lastIndexOf('/') + 1, -'.json'.length),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

/** Component CSS scoped to [data-style], [data-color], or [data-font], so one page can switch between them. */
export function scopedCss(kinds: readonly Kind[] = KINDS) {
  return components
    .filter((c) => kinds.includes(c.kind))
    .map((c) => {
      const scope = `[${ATTRIBUTE[c.kind]}="${c.name}"]`;
      const tokens = (c.files['tokens.css'] ?? '').replaceAll(':root', scope);
      const style = c.files['style.css'] ? `${scope} {\n${c.files['style.css']}\n}` : '';
      return `${tokens}\n${style}`;
    })
    .join('\n');
}

/** What the mix model needs from each component. */
export const parts: Parts = Object.fromEntries(
  components.map((c) => [`${c.kind}:${c.name}`, { kind: c.kind, name: c.name, title: c.title, declarations: c.declarations }]),
);

export const resolvedTokens = (mix: Mix) => formatTokens(parts, mix);
