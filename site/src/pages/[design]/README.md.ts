import type { APIRoute } from 'astro';
import { designPaths, type Design } from '../../lib/designs';

export const getStaticPaths = designPaths;

export const GET: APIRoute = ({ props }) =>
  new Response((props.design as Design).readme, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
