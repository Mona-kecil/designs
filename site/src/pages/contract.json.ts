import type { APIRoute } from 'astro';
import { contract } from '../lib/catalog';

export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(contract, null, 2)}\n`, { headers: { 'Content-Type': 'application/json' } });
