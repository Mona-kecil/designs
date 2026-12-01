import type { APIRoute } from 'astro';
import { presets, type Preset } from '../../lib/catalog';
import { presetMarkdown } from '../../lib/llms';

export const getStaticPaths = () => presets.map((preset) => ({ params: { name: preset.name }, props: { preset } }));

export const GET: APIRoute = ({ props }) =>
  new Response(presetMarkdown(props.preset as Preset), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
