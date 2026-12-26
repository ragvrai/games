// Plays whole falls without a screen.
import { World } from '../src/world.js';
import { Game, blankSave } from '../src/game.js';
import { Bot, Person } from '../src/bot.js';
export function newGame(save = blankSave(), seed = 1) {
  const log = []; const g = new Game({ save, emit: (k, d) => log.push([k, d, g?.i]), resume: () => {}, build: (i, o) => { if (!o.hold && !g?.stash) g?.w?.dispose(); return new World(i, { ...o, seed: seed * 1000 + i }); } }); g.log = log; return g;
}
export function run(g, kind = 'fall', { skill = 1, from = 0, swear = () => false, person = false, collide = false, endless = false, call = false, rand = Math.random, dt = 1 / 30, limit = 3600 } = {}) {
  let rifts = 0; const bot = person ? new Person(skill, rand) : new Bot(skill), per = []; g.start(kind, from, { collide, endless }); let i = -1, t = 0;
  while (g.mode === 'fall' && t < limit) {
    if (g.stash) { rifts++; g.update(dt, bot.drive(g, dt)); t += dt; continue; }
    if (g.i !== i) { i = g.i; per[i] = { i: i + 1, met: 0, of: g.w.encs.length, real: 0, hits: g.stats.hits, motes: g.stats.motes, rank: g.rank, kinds: '' }; }
    if (g.audience) { per[i].court = 1; g.answer(swear(g.i)); }
    if (call && g.T > 6) for (const o of g.save.oaths) if (g.call(o)) break;
    const before = g.stats.met; g.update(dt, bot.drive(g, dt)); t += dt; const p = per[i]; if (g.i === i) { p.met += g.stats.met - before; p.real += dt; p.kinds = g.w.encs.map(e => e.state === 1 ? e.kind[0].toUpperCase() : '.').join(''); p.h = g.stats.hits - p.hits; p.m = g.stats.motes - p.motes + '/' + g.w.motes.length; }
  }
  return { how: g.mode, t, per, stats: g.stats, save: g.save };
}
