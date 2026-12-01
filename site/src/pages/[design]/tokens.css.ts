import type { APIRoute } from 'astro';
import { designPaths, type Design } from '../../lib/designs';

export const getStaticPaths = designPaths;

export const GET: APIRoute = ({ props }) =>
  new Response((props.design as Design).tokens, { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
