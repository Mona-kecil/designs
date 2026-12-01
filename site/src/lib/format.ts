// The mix model, shared by the build and the mixer in the browser so both resolve tokens the same way.
import contract from '../../../contract.json';

export { contract };
export type Role = keyof typeof contract.fontRoles;
export const ROLES = Object.keys(contract.fontRoles) as Role[];
export const KNOBS = Object.keys(contract.knobs) as (keyof typeof contract.knobs)[];
export type Knob = (typeof KNOBS)[number];

export type Part = { kind: 'styles' | 'colors' | 'fonts'; name: string; title: string; declarations: [string, string][] };
export type Parts = Record<string, Part>; // keyed "styles:bento", "colors:monotone", "fonts:system"

export type Mix = {
  style: string;
  color: string;
  font: string;
  roles: Partial<Record<Role, string>>; // font roles taken from another pairing
  knobs: Partial<Record<Knob, string>>;
};

const part = (parts: Parts, kind: Part['kind'], name: string) => {
  const found = parts[`${kind}:${name}`];
  if (!found) throw new Error(`No ${kind} named ${name}.`);
  return found;
};
const value = (p: Part, token: string) => p.declarations.find(([name]) => name === token)?.[1];

/** Which knob a component kind owns, so a style change resets style knobs and a font change resets type knobs. */
export const knobsOwnedBy = (owner: 'style' | 'font') => KNOBS.filter((k) => contract.knobs[k].owner === owner);

export function knobDefault(parts: Parts, mix: Mix, knob: Knob) {
  const owner = contract.knobs[knob].owner === 'style' ? part(parts, 'styles', mix.style) : part(parts, 'fonts', mix.font);
  return value(owner, knob) ?? '0';
}

/** Tokens that differ from what the chosen style, color, and font already set: knob overrides and swapped font roles. */
export function overrides(parts: Parts, mix: Mix) {
  const result: Record<string, string> = {};
  for (const [role, source] of Object.entries(mix.roles) as [Role, string][]) {
    for (const token of contract.fontRoles[role]) {
      const v = value(part(parts, 'fonts', source), token);
      if (v) result[token] = v;
    }
  }
  for (const [knob, v] of Object.entries(mix.knobs)) if (v) result[knob] = v;
  return result;
}

/** One combination's tokens as a single :root block. */
export function formatTokens(parts: Parts, mix: Mix) {
  const changed = overrides(parts, mix);
  const roleOf = (token: string) => ROLES.find((r) => (contract.fontRoles[r] as string[]).includes(token));
  const blocks = (
    [
      ['color', part(parts, 'colors', mix.color)],
      ['font', part(parts, 'fonts', mix.font)],
      ['style', part(parts, 'styles', mix.style)],
    ] as const
  ).map(([label, p]) =>
    [
      `  /* ${label}: ${p.name} */`,
      ...p.declarations.map(([name, v]) => {
        const role = roleOf(name);
        const from = role && mix.roles[role] ? ` /* ${role} from ${mix.roles[role]} */` : '';
        return `  ${name}: ${changed[name] ?? v};${from}`;
      }),
    ].join('\n'),
  );
  return `:root {\n  color-scheme: light dark;\n\n${blocks.join('\n\n')}\n}\n`;
}

export function mixTitle(parts: Parts, mix: Mix) {
  const font = part(parts, 'fonts', mix.font).title;
  const swapped = Object.keys(mix.roles).length ? `${font}+` : font;
  return [part(parts, 'styles', mix.style).title, part(parts, 'colors', mix.color).title, swapped].join(' · ');
}

/** URL query for a mix: style, color, font, then any role or knob that differs. */
export function mixQuery(mix: Mix) {
  const query = new URLSearchParams({ style: mix.style, color: mix.color, font: mix.font });
  for (const [role, source] of Object.entries(mix.roles)) query.set(`${role}-font`, source);
  for (const [knob, v] of Object.entries(mix.knobs)) query.set(knob.slice(2), v);
  return query;
}

export function mixFromQuery(query: URLSearchParams, fallback: Mix): Mix {
  if (!query.has('style')) return structuredClone(fallback);
  return {
    style: query.get('style')!,
    color: query.get('color') ?? fallback.color,
    font: query.get('font') ?? fallback.font,
    roles: Object.fromEntries(ROLES.filter((r) => query.has(`${r}-font`)).map((r) => [r, query.get(`${r}-font`)!])),
    knobs: Object.fromEntries(KNOBS.filter((k) => query.has(k.slice(2))).map((k) => [k, query.get(k.slice(2))!])),
  };
}

export function sameMix(parts: Parts, a: Mix, b: Mix) {
  return (
    a.style === b.style &&
    a.color === b.color &&
    a.font === b.font &&
    ROLES.every((r) => (a.roles[r] ?? a.font) === (b.roles[r] ?? b.font)) &&
    KNOBS.every((k) => (a.knobs[k] ?? knobDefault(parts, a, k)) === (b.knobs[k] ?? knobDefault(parts, b, k)))
  );
}
