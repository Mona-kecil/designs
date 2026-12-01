import { ORIGIN, designs } from './designs';

const head = `# Designs

> Design directions: rules and token values, independent of any stack.

To adopt a design, read its README.md (the direction) and take the values from its tokens.css.
Build it in the app's own stack; the demo is one example, not code to copy.
`;

export const llmsIndex = () =>
  `${head}
## Designs

${designs
  .map(
    (d) =>
      `- [${d.title}](${ORIGIN}/${d.slug}/README.md): ${d.summary}\n` +
      `  Tokens: ${ORIGIN}/${d.slug}/tokens.css · Demo: ${ORIGIN}/${d.slug}/`,
  )
  .join('\n')}

## Optional

- [Everything in one file](${ORIGIN}/llms-full.txt)
`;

export const llmsFull = () =>
  `${head}
${designs
  .map(
    (d) =>
      `# ${d.slug}/README.md\n\n${d.readme.trim()}\n\n# ${d.slug}/tokens.css\n\n\`\`\`css\n${d.tokens.trim()}\n\`\`\``,
  )
  .join('\n\n')}
`;
