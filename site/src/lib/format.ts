// Shared by the build and the mixer in the browser, so both print the same tokens.

export type TokenPart = { kind: string; name: string; declarations: [string, string][] };

/** One combination's tokens as a single :root block, with knob overrides applied. */
export function formatTokens(parts: TokenPart[], knobs: Record<string, string>) {
  const blocks = parts.map((part) =>
    [
      `  /* ${part.kind.slice(0, -1)}: ${part.name} */`,
      ...part.declarations.map(([name, value]) => `  ${name}: ${knobs[name] ?? value};`),
    ].join('\n'),
  );
  return `:root {\n  color-scheme: light dark;\n\n${blocks.join('\n\n')}\n}\n`;
}
