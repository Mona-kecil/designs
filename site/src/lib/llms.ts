import { ORIGIN, contract, find, ofKind, presets, resolvedTokens, type Component, type Preset } from './catalog';
import { mixQuery } from './format';

const knobList = Object.entries(contract.knobs)
  .map(([name, spec]) => `${name} (${spec.min}–${spec.max}${spec.unit}, set by the ${spec.owner})`)
  .join(', ');
const roleList = Object.entries(contract.fontRoles)
  .map(([role, tokens]) => `${role} (${tokens.join(', ')})`)
  .join('; ');

const head = `# Designs

> Mix-and-match design directions. Pick a style, a color theme, and a font, then tune the knobs. Every part follows one token contract, so any combination works, in any stack.

## How to adopt

1. Pick a preset below, or one style, one color, and one font. Optionally take a font role (heading, body, ui, mono) from another font.
2. A preset's .md has everything in one file. For your own mix, read each part's README.md for its rules.
3. Put the tokens in your app as CSS custom properties (or your stack's equivalent), applying any knob values you were asked for.
4. Build the style's rules in your own stack. A style's style.css is one example implementation, not code to copy.
5. In components, use only the role tokens below, never palette shades or literal values, so the color or font can change later.

## Token contract

- Color roles: ${contract.color.join(', ')}. Each is light-dark(light, dark). A color theme may add any number of palette shades beside them.
- Font tokens: ${contract.font.join(', ')}. Each is a literal value, so roles can be swapped between fonts: ${roleList}.
- Knobs: ${knobList}. Any can be overridden. Type sizes grow from --text-base by --scale-ratio: h1 is base × ratio⁴.
- Machine-readable: ${ORIGIN}/contract.json

Every color theme passes these floors in light and dark: text and muted on every surface 4.5:1, on-accent on accent 4.5:1, accent on surface 3:1.

## Rules for every combination

- No explainer text. A heading, label, or button says it all. If it needs a second line to make sense, rewrite it instead of adding a tagline, subtitle, or description.
`;

const componentLine = (c: Component) => {
  const files = Object.keys(c.files)
    .filter((f) => f !== 'README.md')
    .map((f) => `  - ${f}: ${ORIGIN}/${c.kind}/${c.name}/${f}`)
    .join('\n');
  return `- [${c.title}](${ORIGIN}/${c.kind}/${c.name}/README.md): ${c.summary}\n${files}`;
};

const presetLine = (p: Preset) =>
  `- [${p.title}](${ORIGIN}/presets/${p.name}.md): ${p.style} style, ${p.color} color, ${p.font} font` +
  Object.entries(p.roles).map(([role, font]) => `, ${role} from ${font}`).join('') +
  (Object.keys(p.knobs).length ? `, with ${Object.entries(p.knobs).map(([k, v]) => `${k}: ${v}`).join(', ')}` : '');

export const llmsIndex = () => `${head}
## Presets

${presets.map(presetLine).join('\n')}

## Styles

${ofKind('styles').map(componentLine).join('\n')}

## Colors

${ofKind('colors').map(componentLine).join('\n')}

## Fonts

${ofKind('fonts').map(componentLine).join('\n')}

## Optional

- [Everything in one file](${ORIGIN}/llms-full.txt)
`;

const previewUrl = (p: Preset) => `${ORIGIN}/?${mixQuery(p)}`;

const demote = (markdown: string) => markdown.trim().replace(/^#/gm, '##');

export const presetMarkdown = (p: Preset) => {
  const parts = [find('styles', p.style), find('colors', p.color), find('fonts', p.font), ...Object.values(p.roles).map((f) => find('fonts', f))].filter((c, i, all) => all.indexOf(c) === i);
  return `# ${p.title}

${parts.map((c) => `- ${c.kind.slice(0, -1)}: ${c.title}`).join('\n')}
- Live preview: ${previewUrl(p)}

## Tokens

\`\`\`css
${resolvedTokens(p).trim()}
\`\`\`

${parts.map((c) => demote(c.files['README.md']!)).join('\n\n')}
`;
};

export const llmsFull = () => `${head}
${presets.map((p) => presetMarkdown(p).replace(/^#/gm, '##')).join('\n\n')}

## Every component

${(['styles', 'colors', 'fonts'] as const)
  .flatMap(ofKind)
  .map(
    (c) =>
      `### ${c.kind}/${c.name}\n\n${demote(demote(c.files['README.md']!))}\n\n\`\`\`css\n${c.files['tokens.css']!.trim()}\n\`\`\`` +
      (c.files['style.css'] ? `\n\n\`\`\`css\n${c.files['style.css'].trim()}\n\`\`\`` : ''),
  )
  .join('\n\n')}
`;
