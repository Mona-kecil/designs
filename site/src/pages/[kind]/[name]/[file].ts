import type { APIRoute } from 'astro';
import { components } from '../../../lib/catalog';

const TYPES: Record<string, string> = {
  'README.md': 'text/markdown; charset=utf-8',
  'tokens.css': 'text/css; charset=utf-8',
  'style.css': 'text/css; charset=utf-8',
};

export const getStaticPaths = () =>
  components.flatMap((c) =>
    Object.entries(c.files).map(([file, text]) => ({ params: { kind: c.kind, name: c.name, file }, props: { file, text } })),
  );

export const GET: APIRoute = ({ props }) =>
  new Response(props.text as string, { headers: { 'Content-Type': TYPES[props.file as string] ?? 'text/plain; charset=utf-8' } });
