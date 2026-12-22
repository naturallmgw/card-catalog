// The course's tracks and modules as JSON, read by the NLM Learn hub
// (https://naturallmgw.github.io/) to show progress per course and per track.
import { T } from '../data/curriculum.js';

export function GET() {
  const tracks = T.map((t) => ({
    id: t.id,
    name: t.name,
    mods: t.mods.map((m) => ({ id: m[0], title: m[1], lesson: m[5] || null })),
  }));
  return new Response(JSON.stringify({ tracks }), { headers: { 'Content-Type': 'application/json' } });
}
