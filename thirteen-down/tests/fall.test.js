import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { newGame, run } from './harness.js';
import { blankSave } from '../src/game.js';
import { Clock, RANKS, TOP, toDial, toTempo, xpFor, rankOf, rng, FALL_SECONDS, WORLDS } from '../src/time.js';
import { LORE, RIVAL, swear, modsOf, MAX_OATHS } from '../src/lore.js';

const still = { x: 0, z: 0, hold: 0 }, dt = 1 / 60;
const save = xp => ({ ...blankSave(), first: false, xp });
const near = (a, b, e, m) => assert.ok(Math.abs(a - b) <= e, `${m || ''} expected about ${b}, got ${a}`);

test('there are thirteen worlds with nine people in each', () => {
  assert.equal(LORE.length, 13); assert.equal(WORLDS, 13);
  for (const l of LORE) { assert.equal(l.folk.length, 9); assert.ok(l.law && l.sov && l.says); }
  assert.equal(new Set(LORE.map(l => l.name)).size, 13);
});

test('without slowing time you fall for thirty seconds straight', () => {
  const g = newGame(save(0)); g.start('fall', 0); let t = 0; while (g.i === 0 && t < 60) { g.update(dt, still); if (g.audience) g.answer(false); t += dt; }
  near(t, FALL_SECONDS, .1, 'one world');
});

test('the first fall is thirty seconds through all thirteen, and holding on does nothing', () => {
  const g = newGame(); g.start('first'); const seen = new Set(); let t = 0; while (g.mode === 'fall' && t < 60) { seen.add(g.i); g.update(dt, { x: 0, z: 0, hold: 1 }); t += dt; }
  near(t, 30, .3, 'the whole fall'); assert.equal(seen.size, 13); assert.equal(g.mode, 'impact'); assert.equal(g.stats.met, 0); assert.equal(g.save.first, false);
});

test('slowing time stretches the same thirty seconds', () => {
  const g = newGame(save(xpFor(8))); g.start('fall', 0); let t = 0; while (g.i === 0 && t < 200) { g.update(dt, { x: 0, z: 0, hold: 1 }); if (g.audience) g.answer(false); t += dt; }
  assert.ok(t > 55, `took ${t}`); near(g.stats.world, 30, .2, 'world time');
});

test('the dial and tempo are inverses, and every rank goes slower than the last', () => {
  for (const t of [2, 1, .5, .25, .1, .03, .01, .005]) near(toTempo(toDial(t)), t, 1e-6); assert.equal(toTempo(1), 0);
  for (let r = 1; r <= TOP; r++) { assert.ok(RANKS[r] < RANKS[r - 1]); assert.equal(rankOf(xpFor(r)), r); } assert.equal(RANKS[TOP], 0); assert.equal(TOP, 13);
});

test('breath runs out, and time runs on until it returns', () => {
  const c = new Clock(0); let said; for (let i = 0; i < 60 * 60 && !said; i++) said = c.step(dt, { hold: 1 }); assert.equal(said, 'winded');
  for (let i = 0; i < 40; i++) c.step(dt, { hold: 1 }); assert.ok(c.tempo > .95, 'time is running again'); for (let i = 0; i < 60 * 4; i++) c.step(dt, {}); assert.equal(c.winded, false);
});

test('everyone in every world can be met', () => {
  const met = LORE.map(() => new Set());
  for (let seed = 1; seed <= 6; seed++) { const s = save(xpFor(TOP)); run(newGame(s, seed), 'fall', { skill: 1 }); for (const i in s.met) s.met[i].forEach((v, k) => v && met[i].add(k)); }
  met.forEach((m, i) => assert.equal(m.size, 9, `${LORE[i].name}: missing ${LORE[i].folk.filter((_, k) => !m.has(k)).map(f => f[0])}`));
});

test('nobody can be met at full speed, except in the garden', () => {
  const s = save(xpFor(TOP)); const g = newGame(s, 2); g.start('fall', 0);
  while (g.mode === 'fall') { if (g.audience) g.answer(false); const f = g.focus; g.update(1 / 30, { to: f ? { x: f.mark.x, z: f.mark.z } : { x: 0, z: 0 } }); }
  for (const i of [0, 1, 2, 3, 6, 7, 8, 9, 11, 12]) assert.equal((s.met[i] || []).filter(Boolean).length, 0, LORE[i].name);
});

test('an ordinary player lands within three falls, but not before learning to stop', () => {
  for (const seed of [11, 12, 13]) {
    const r = rng(seed), s = save(0); let how, n = 0; do { const before = s.xp; const o = run(newGame(s, seed * 10 + n), 'fall', { skill: .45, person: true, rand: r }); how = o.how; n++; assert.ok(s.xp > before + 1500, 'a fall is worth something'); } while (how !== 'landed' && n < 4);
    assert.ok(n <= 3, `took ${n} falls`); assert.ok(s.xp >= xpFor(TOP));
  }
});

test('you only land by stopping just above the ground', () => {
  const go = (xp, plan) => { const g = newGame(save(xp)); g.start('fall', 12); let t = 0; while (g.mode === 'fall' && t < 300) { const m = g.left * g.w.V; g.update(dt, { x: 0, z: 0, want: plan(m) }); g.clock.breath = 100; t += dt; } return g.mode; };
  assert.equal(go(xpFor(TOP), m => m < 10 ? 1 : m < 40 ? .8 : null), 'landed'); assert.equal(go(xpFor(TOP), () => null), 'impact'); assert.equal(go(xpFor(TOP - 1), m => m < 40 ? 1 : null), 'impact');
});

test('a person with ordinary reactions can manage the landing', () => {
  for (const lag of [.2, .35, .5]) { const g = newGame(save(9999)); g.start('fall', 12); g.T = 24; const q = []; let t = 0;
    while (g.mode === 'fall' && t < 200) { const m = g.left * g.w.V, want = m < 26 ? 1 : m < 150 && g.clock.p < .42 ? 1 : 0; q.push(want); g.update(dt, { x: 0, z: 0, hold: q.length > lag / dt ? q.shift() : 0 }); t += dt; }
    assert.equal(g.mode, 'landed', `with ${lag} s reactions`); }
});

test('rewinding goes back up the way you came and gives people a second chance', () => {
  const g = newGame(save(xpFor(6))); g.start('fall', 1); while (g.T < 6) { g.update(dt, { x: Math.sin(g.T * 3), z: 0 }); } const e = g.w.encs.findLast(e => e.state === -1); assert.ok(e, 'somebody was missed');
  while (g.T < e.Te + 1.4) g.update(dt, { x: Math.sin(g.T * 3), z: 0 }); const T0 = g.T, x0 = g.pos.x, b = g.clock.breath; assert.equal(g.tryRewind(), true); assert.ok(g.clock.breath < b); while (g.rewind > 0) g.update(dt, still);
  near(T0 - g.T, 2.6, .1); assert.notEqual(x0, g.pos.x); assert.equal(e.state, 0); assert.equal(newGame(save(0)).tryRewind(), false);
});

test('an echo repeats exactly what you undid, and some people need both of you', () => {
  const g = newGame(save(9999), 3); g.start('fall', 1); while (g.T < 5) g.update(dt, { x: Math.sin(g.T * 4), z: Math.cos(g.T * 3) }); const T1 = g.T, was = [...g.history]; g.tryRewind(); assert.equal(g.echoes.length, 1); while (g.rewind > 0) g.update(dt, still);
  const e = g.echoes[0]; for (const T of [2.6, 3.5, 4.8]) { const i = Math.floor(T * 60) * 2; near(e.at(T).x, was[i], .8); near(e.at(T).z, was[i + 1], .8); } assert.equal(e.at(T1 + .5), null); assert.equal(e.at(1), null);
  const s = save(9999); run(newGame(s, 5), 'fall', { skill: 1 }); const pairs = Object.values(s.met).filter(m => m[8]).length; assert.ok(pairs >= 9, `met ${pairs} pairs`);
  const h = newGame(save(9999), 5); h.start('fall', 1); const d = h.w.encs[8]; h.T = d.Te - 1.3; while (h.T < d.Te + 1.2) h.update(dt, { to: { x: d.spots[0].x, z: d.spots[0].z }, want: d.p }); assert.notEqual(d.state, 1, 'nobody can do it alone');
});

test('a rift drops you somewhere else and brings you back to the same moment', () => {
  for (let i = 0; i < 12; i++) { const g = newGame(save(4000), 30 + i); g.start('fall', i); const r = g.w.rift, w = g.w, met = g.w.encs; assert.ok(r && r.to !== i && r.to < 12); g.T = -r.y / g.w.V - .2; g.pos.x = r.x; g.pos.z = r.z; const T = g.T; let n = 0; while (!g.stash && n++ < 60) g.update(dt, { to: r }); assert.ok(g.stash, `${LORE[i].name}: fell in`); assert.ok(g.w.rift, 'there is always another hole'); g.w.rift = null; assert.equal(g.i, r.to); assert.equal(g.tryRewind(), false);
    let t = 0; while (g.stash && t < 20) { g.update(dt, still); t += dt; } near(t, 30 / 13, .1); assert.equal(g.i, i); assert.equal(g.w, w); assert.equal(g.w.encs, met); near(g.T, T + .2, .1); assert.ok(!g.save.met[r.to]); assert.equal(g.save.reached, i); }
});

test('the Hour comes for stolen time, loses to free fall, and takes two seconds if it catches you', () => {
  const go = flee => { const g = newGame(save(9999), 8); g.start('fall', 5); g.w.encs.length = 0; g.w.obs.length = 0; g.w.rift = null; g.debt = 99; g.T = 3; g.update(dt, still); assert.ok(g.hunt); let t = 0; const T0 = g.T; while (g.hunt && t < 30) { g.clock.breath = 100; g.update(dt, { x: 0, z: 0, want: flee ? null : .5 }); t += dt; } return { g, t, T0 }; };
  const a = go(true); assert.equal(a.g.stats.taken, 0); assert.ok(a.t < 3); const b = go(false); assert.equal(b.g.stats.taken, 2); assert.ok(b.t > 2.5, 'there is time to react'); assert.ok(b.g.log.some(([k]) => k === 'caught')); assert.equal(b.g.clock.winded, true);
});

test('four meetings in a row bring on vertigo, and a miss breaks the run', () => {
  const g = newGame(save(9999), 9); g.start('fall', 0); const e = g.w.encs; for (let i = 0; i < 3; i++) g.met(e[i]); g.emit('missed', e[3]); assert.equal(g.streak, 0); for (let i = 0; i < 4; i++) g.met(e[i]); assert.ok(g.vertigo > 0); assert.equal(g.quick, .5); const b = g.clock.breath = 50; for (let i = 0; i < 60; i++) g.update(dt, { x: 0, z: 0, hold: 1 }); assert.ok(g.clock.breath >= b, 'time is free');
});

test('any two worlds can collide and still be played', () => {
  for (let i = 0; i < 13; i++) { const g = newGame(save(9999), 60 + i); g.start('fall', i, { collide: true }); assert.ok(g.w.mix >= 0 && g.w.mix !== i); const r = run(g, 'fall', { from: i, collide: true }); assert.ok(r.per[i].met >= 4, `${LORE[i].name} met ${r.per[i].met}`); }
});

test('next time, you fall beside the you from last time', () => {
  const s = save(500), a = newGame(s, 1); a.start('fall', 0); while (a.i === 0) { a.update(dt, { x: Math.sin(a.T), z: .3 }); if (a.audience) a.answer(false); } assert.ok(s.paths[0].length > 300 && JSON.stringify(s.paths[0]).length < 3000);
  const b = newGame(s, 2); b.start('fall', 0); while (b.T < 12) b.update(dt, { to: b.pastAt(b.T + .1) || { x: 0, z: 0 } }); assert.ok(b.log.some(([k]) => k === 'self'));
});

test('in Obverse the reflection you see is the one the gates want', () => {
  const g = newGame(save(9999)); g.start('fall', 8); for (const e of g.w.encs.filter(e => e.kind === 'gate')) assert.equal(e.Te - 1.2 > g.w.flipT, e.both, e.name);
});

test('fealty: three at most, and never to rivals', () => {
  for (let i = 0; i < 12; i++) assert.equal(RIVAL[RIVAL[i]], i); let o = []; ({ oaths: o } = swear(o, 0)); let r = swear(o, RIVAL[0]); assert.deepEqual(r, { oaths: [RIVAL[0]], broken: [0] });
  r = swear([0, 1, 2], 3); assert.equal(r.oaths.length, MAX_OATHS); assert.deepEqual(r.broken, [0]); for (let i = 0; i < 12; i++) assert.ok(Object.keys(modsOf([i])).length >= 2, `${LORE[i].short} has a boon and a burden`);
});

test('a sovereign notices three meetings, and a broken oath raises the price', () => {
  const s = save(xpFor(9)); let g = newGame(s, 4); g.start('fall', 0); g.favour = 3; g.T = g.w.sovT; g.update(dt, still); assert.equal(g.audience, true); const T = g.T; for (let i = 0; i < 60; i++) g.update(dt, still); assert.equal(g.T, T, 'time waits for the answer'); g.answer(true); assert.deepEqual(s.oaths, [0]); assert.equal(g.mods.steer, 1.5);
  g.start('fall', RIVAL[0]); g.favour = 3; g.T = g.w.sovT; g.update(dt, still); g.answer(true); assert.deepEqual(s.spurned, [0]);
  g.start('fall', 0); g.favour = 4; g.T = g.w.sovT; g.update(dt, still); assert.equal(g.audience, false);
});

test('nobody holds court at Home, and every other court can be drawn', async () => {
  const s = save(9999), g = newGame(s); g.start('fall', 12); g.favour = 8; g.T = g.w.dur * .86; for (let i = 0; i < 60; i++) { g.update(dt, still); assert.equal(g.audience, false); }
  const el = () => ({ getContext: () => ({}), getBoundingClientRect: () => ({}), clientWidth: 1, clientHeight: 1 }); globalThis.document = { querySelector: el }; globalThis.addEventListener = () => {}; globalThis.devicePixelRatio = 1; globalThis.innerWidth = 800;
  const { UI } = await import('../src/ui.js'), ui = new UI(); delete globalThis.document;
  for (let i = 0; i < 13; i++) { g.start('fall', i); assert.equal(!!g.w.sovT, i < 12, LORE[i].name); if (i < 12) for (const oaths of [[], [RIVAL[i]], [0, 1, 2]]) assert.match(ui.court(i, { ...s, oaths }), /Swear to/); }
});

test('no obstacle sits on top of a meeting, and there is always a way past', () => {
  for (let i = 0; i < 13; i++) { const g = newGame(save(9999), 21); g.start('fall', i); for (const o of g.w.obs) { const T = -o.y / g.w.V; if (o.path) Object.assign(o, o.path(T)); for (const e of g.w.encs) if (e.vr && Math.abs(T - e.Te) < e.win) { const p = e.place(T, {}); assert.ok(o.test(p.x, p.z, T) > 4, `${o.why} runs into ${e.name}`); } let free = 0; for (let a = 0; a < 24; a++) for (const r of [6, 14, 22, 28]) if (o.test(Math.cos(a / 24 * 6.283) * r, Math.sin(a / 24 * 6.283) * r, T) > 1.5) free++; assert.ok(free > 20, `${LORE[i].name}: ${o.why} blocks the way`); } }
});

test('every file the page names exists', () => {
  const root = new URL('../', import.meta.url), html = fs.readFileSync(new URL('index.html', root), 'utf8'), css = fs.readFileSync(new URL('style.css', root), 'utf8');
  for (const [, f] of [...html.matchAll(/(?:src|href)="([^"#:]+)"/g), ...css.matchAll(/url\(([^)]+)\)/g)]) assert.ok(fs.existsSync(new URL(f, root)), f);
});

test('every sovereign answers when called, once in each world, and only those you serve', () => {
  const call = (i, prep) => { const s = save(9999); s.oaths = [i]; const g = newGame(s, 70 + i); g.start('fall', 1); g.T = 9; g.pos.y = -540; g.update(dt, still); prep?.(g); const T = g.T; assert.equal(g.call(i), true); assert.equal(g.call(i), false); while (g.calling) { g.update(dt, still); if (g.calling) assert.equal(g.T, T, 'the world waits'); } return g; };
  assert.equal(call(0).reach, 2.4); const l = call(1); l.hurt('a tram'); assert.equal(l.stats.hits, 0); const f = call(2, g => { g.clock.breath = 0; g.clock.winded = true; }); assert.equal(f.clock.winded, false); assert.ok(f.free > 14);
  const r = call(3), T = r.T; for (let i = 0; i < 120; i++) r.update(dt, { x: 1, z: 0 }); assert.equal(r.T, T); assert.ok(r.pos.x > 5, 'you still move'); assert.ok(call(4).stats.met >= 1); assert.ok(call(5).stats.motes > 5);
  const t = call(6); while (t.rewind > 0) t.update(dt, still); assert.ok(t.T < 3); assert.equal(t.echoes.length, 1); const u = call(7, g => { g.hunt = { h: 20, age: 0 }; }); assert.equal(u.hunt, null); assert.ok(u.vertigo > 0);
  const b = call(8); b.pos.x = 7; assert.equal(b.echoes[0].at(b.T).x, -7); const d = b.w.encs[8]; b.T = d.Te - 1.6; b.pos.y = -b.T * 60; b.w.obs.length = 0; b.echoes[0].left = 14; while (b.T < d.Te + .9 && d.state === 0) b.update(dt, { to: d.spots[0], want: d.p }); assert.equal(d.state, 1, 'your other half stands in for an echo');
  const w = call(9); for (let i = 0; i < 3; i++) { w.safe = 0; w.hurt('a tram'); } assert.equal(w.stats.hits, 0); w.safe = 0; w.hurt('a tram'); assert.equal(w.stats.hits, 1); assert.ok(call(10).stash); const q = call(11, g => { for (const e of g.w.encs.slice(0, 3)) e.state = -1; }); assert.ok(q.stats.met >= 3);
  const n = newGame(save(9999)); n.start('fall', 1); assert.equal(n.call(4), false);
});

test('Bottomless gets faster, never repeats a world back to back, and ends on the third time the Hour takes you', () => {
  const s = save(9999), g = newGame(s, 5); g.start('fall', 3, { endless: true }); const seen = []; let t = 0, V = 0; while (g.mode === 'fall' && t < 3000) { if (!g.stash && g.depth !== seen.length) { seen.push(g.i); assert.ok(g.w.V > V); V = g.w.V; } if (g.audience) g.answer(false); g.update(1 / 30, { x: 0, z: 0, hold: 1 }); t += 1 / 30; }
  assert.equal(g.mode, 'taken');
  // Each catch costs up to two seconds, less near the end of a world, and the next world is picked at random.
  const lost = g.log.filter(([k]) => k === 'caught').map(([, d]) => d); assert.equal(lost.length, 3); assert.ok(lost.every(d => d >= 0 && d < 2 + 1e-9), `${lost}`);
  assert.ok(seen.every((w, i) => w !== seen[i - 1] && w < 12)); assert.equal(s.reached, 0); assert.deepEqual(s.best, { worlds: g.stats.worlds, met: g.stats.met }); assert.equal(s.falls, 1);
const deep = [1, 2, 3, 4, 5, 6, 7].map(k => run(newGame(save(9999), k), 'fall', { endless: true, from: k, limit: 1500, skill: .5, person: true, rand: rng(k) }).stats.worlds).sort((a, b) => a - b); assert.ok(deep[3] >= 6 && deep[6] < 30, `an ordinary player gets a proper run, and it always ends: ${deep}`);
});

test('the sovereigns who know you gather at Home', () => {
  const s = save(9999); s.met = { 0: [1, 1, 1], 4: [1, 1, 1, 1], 9: [1] }; s.oaths = [4]; const g = newGame(s); g.start('fall', 12); assert.deepEqual(g.w.court, [4, 0]);
});

test('holding takes the dial to the next person, however early you start, and Shift goes past them', () => {
  const go = (steady, deep, early) => { const g = newGame(save(9999), 12); g.start('fall', 0); g.clock.steady = steady; const e = g.w.encs[2]; g.w.obs.length = 0; g.w.encs.forEach(q => { if (q !== e) q.state = -1; }); g.T = e.Te - early; g.pos.y = -g.T * 60; e.place(g.T); let t = 0; while (g.T < e.Te + 1 && t < 40 && e.state === 0) { g.update(dt, { to: { x: e.at.x, z: e.at.z }, hold: 1, deep }); g.clock.breath = 100; t += dt; } return e.state; };
  for (const early of [1.2, 2, 3]) assert.equal(go(true, false, early), 1, `started ${early} s early`); assert.notEqual(go(true, true, 2), 1); assert.notEqual(go(false, false, 2), 1, 'by hand, you would have overshot');
});

test('rewinding mid-encounter rolls back missed sub-steps in Chain, Spell, and Pluck', () => {
  // Chain (World III bells)
  const g1 = newGame(save(9999), 14); g1.start('fall', 2); const ch = g1.w.encs.find(e => e.kind === 'chain');
  g1.T = -ch.items[0].y / g1.w.V - .15; g1.pos.y = -g1.T * g1.w.V; g1.pos.x = 28; g1.pos.z = 28;
  while (ch.i === 0) g1.update(dt, still);
  assert.equal(ch.state, 0); assert.equal(ch.i, 1); assert.equal(ch.items[0].hit, -1);
  assert.equal(g1.tryRewind(), true);
  while (g1.rewind > 0) g1.update(dt, still);
  assert.equal(ch.i, 0, 'bell index rolled back'); assert.equal(ch.items[0].hit, 0, 'missed bell restored');
  // Spell (World V letters)
  const g2 = newGame(save(9999), 15); g2.start('fall', 4); const sp = g2.w.encs.find(e => e.kind === 'spell');
  g2.T = -sp.steps[0].y / g2.w.V - .15; g2.pos.y = -g2.T * g2.w.V; g2.pos.x = 28; g2.pos.z = 28;
  while (sp.i === 0) g2.update(dt, still);
  assert.equal(sp.state, 0); assert.equal(sp.i, 1);
  assert.equal(g2.tryRewind(), true);
  while (g2.rewind > 0) g2.update(dt, still);
  assert.equal(sp.i, 0, 'letter index rolled back');
  // Pluck (World X arrows)
  const g3 = newGame(save(9999), 16); g3.start('fall', 9); const pl = g3.w.encs.find(e => e.kind === 'pluck');
  g3.T = pl.items[0].land - .1; g3.pos.y = -g3.T * g3.w.V;
  while (pl.lost === 0) g3.update(dt, still);
  assert.equal(pl.state, 0); assert.equal(pl.items[0].got, -1);
  assert.equal(g3.tryRewind(), true);
  while (g3.rewind > 0) g3.update(dt, still);
  assert.equal(pl.lost, 0, 'missed arrow restored'); assert.equal(pl.items[0].got, 0);
});

test('Echo.at never returns NaN even across Hour-catch history gaps', () => {
  const g = newGame(save(9999), 20); g.start('fall', 3);
  while (g.T < 2) g.update(dt, { x: .5, z: -.3 });
  g.history.fill(NaN, Math.floor(1.0 * 60) * 2, Math.floor(1.5 * 60) * 2); // simulate gap from Hour catch
  g.rewind = 1.8; g.leaveEcho();
  const echo = g.echoes[0];
  for (let T = echo.t0; T <= echo.t1; T += .05) {
    const p = echo.at(T);
    if (p) { assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z), `NaN at T=${T}`); }
  }
});

test('Archivist call falls back when focus is null, and Home resets ground flag on rewind', () => {
  const s = save(9999); s.oaths = [4]; const g = newGame(s, 22); g.start('fall', 0);
  g.T = 0.05; g.pos.y = -3; g.focus = null; // too far from first encounter for focus
  assert.equal(g.call(4), true); while (g.calling) g.update(dt, still);
  assert.equal(g.stats.met, 1, 'Archivist met the next unmet encounter even with null focus');
  // Home ground/eager reset on rewind
  const h = newGame(save(9999), 23); h.start('fall', 12); h.T = h.w.dur * .85; h.pos.y = -h.T * h.w.V;
  h.update(dt, still); assert.equal(h.ground, true); assert.equal(h.clock.eager, 1.6);
  assert.equal(h.tryRewind(), true); while (h.rewind > 0) h.update(dt, still);
  assert.equal(h.ground, false, 'ground cleared above 20%'); assert.equal(h.clock.eager, 1, 'eager reset');
});

test('Quickgarden 0.9x hummingbird locks under Steady Dial and UI advice direction is accurate', async () => {
  const g = newGame(save(9999), 25); g.start('fall', 5); g.clock.steady = true;
  const hb = g.w.encs[1]; // tempo: 0.9, p ≈ 0.0215
  g.w.obs.length = 0; g.w.encs.forEach(q => { if (q !== hb) q.state = -1; });
  g.T = hb.Te - 1.5; g.pos.y = -g.T * g.w.V; hb.place(g.T);
  let t = 0; while (g.T < hb.Te + 1 && t < 20 && hb.state === 0) { g.update(dt, { to: { x: hb.at.x, z: hb.at.z }, hold: 1 }); g.clock.breath = 100; t += dt; }
  assert.equal(hb.state, 1, 'Steady Dial locked onto 0.9x hummingbird without overshooting');
  const el = () => ({ getContext: () => ({}), getBoundingClientRect: () => ({}), clientWidth: 1, clientHeight: 1 });
  globalThis.document = { querySelector: el }; globalThis.addEventListener = () => {}; globalThis.devicePixelRatio = 1; globalThis.innerWidth = 800;
  const { UI } = await import('../src/ui.js'), ui = new UI(); delete globalThis.document;
  g.clock.p = -0.14; // hasting (too fast for 0.9x hummingbird if out of band, ok for Pollen!)
  const pollen = g.w.encs[0];
  assert.notEqual(ui.advice(g, pollen), 'Faster', 'Pollen accepts haste without contradicting player');
  const slowTarget = { kind: 'meet', p: 0.015, hw: 0.005, tempo: 0.93, near: () => 1, rad: 9, held: false, hint: () => 'Match' };
  g.clock.p = 0; // faster than target (g.p < f.p - f.hw)
  assert.equal(ui.advice(g, slowTarget), 'Slow down');
});

test('picture quality settles instead of flickering, on any machine', async () => {
  const { Pace } = await import('../src/pace.js');
  for (const [cost, most, least] of [[8, 0, 1], [15, 0, 1], [18, 9, .8], [22, 9, .6], [30, 12, .5], [50, 5, .45], [170, 5, .45]]) {      // ms per frame at full quality, on a 60 Hz screen
    const p = new Pace(); let t = 0, n = 0, slow = 0, f = 0; while (t < 180000) { const ms = Math.ceil(cost * (.25 + .75 * p.quality ** 2) / 16.67 - 1e-9) * 16.67; if (p.step(ms)) n++; t += ms; f++; if (ms > 17) slow++; }
    assert.ok(n <= most, `${cost} ms: ${n} changes`); assert.ok(p.quality >= least - .01, `${cost} ms: ends at ${p.quality}`); if (cost < 40) assert.ok(slow / f < .08, `${cost} ms: ${(100 * slow / f).toFixed(0)}% slow frames`);
  }
  const p = new Pace(); for (let i = 0; i < 200; i++) p.step(33.3); assert.ok(p.quality < 1); for (let i = 0; i < 1500; i++) p.step(16.7); assert.equal(p.quality, 1, 'a passing hitch is forgiven');
});

test('rushing takes you to a fast resident, but all the way when the Hour is behind you', () => {
  const go = hunted => { const g = newGame(save(9999), 25); g.start('fall', 5); g.clock.steady = true; g.w.obs.length = 0; g.w.rift = null; const e = g.w.encs[3]; g.w.encs.forEach(q => { if (q !== e) q.state = -1; }); g.T = e.Te - 1.5; g.pos.y = -g.T * 60; if (hunted) g.hunt = { h: 60, age: 0 }; for (let i = 0; i < 25; i++) g.update(dt, { x: 0, z: 0, haste: true }); return [g.clock.p, e.p]; };
  const [p, mark] = go(false); near(p, mark, .005); assert.ok(go(true)[0] < mark - .02);
});

test('rabbit holes go as deep as you can aim, and always lead back to where you left', () => {
  const g = newGame(save(4000), 31); g.start('fall', 3); const w = g.w, r = w.rift; g.enterRift(); const T = g.T; let n = 1, prev = g.i; while (n < 6) { const q = g.w.rift; g.pos.x = q.x; g.pos.z = q.z; g.T = 1.84; g.pos.y = -g.T * g.w.V; while (g.hole === n && g.stash) g.update(dt, { to: q }); assert.equal(g.hole, ++n); assert.notEqual(g.i, prev); prev = g.i; }
  g.w.rift = null; while (g.stash) g.update(dt, still); assert.equal(g.w, w); assert.equal(g.i, 3); assert.equal(g.save.deepest, 6); assert.ok(r.used);
});

test('a loop door puts you above yourself, with everyone back and the Hour gone, three times', () => {
  let seen = 0; for (let i = 0; i < 12; i++) { const g = newGame(save(9999), 40 + i); g.start('fall', i); const q = g.w.loop; if (!q) continue; seen++; g.w.rift = null; g.w.obs.length = 0; g.T = -q.y / 60 - 3; g.pos.y = -g.T * 60;
    for (let k = 0; k < 3; k++) { const left = q.left; g.hunt = { h: 90, age: 0 }; let t = 0; while (q.left === left && t < 20) { g.update(dt, { to: q }); t += dt; } assert.equal(q.left, left - 1, LORE[i].name); near(g.T, -q.y / 60 - 2.5, .1); assert.equal(g.hunt, null); assert.ok(g.echoes[g.echoes.length - 1].at(g.T + .5), 'you are already there'); }
    while (g.T < -q.y / 60 + .3) g.update(dt, { to: q }); assert.equal(q.left, 0); } assert.ok(seen >= 9, `${seen} worlds have doors`);
});

test('the path you leave behind has no jumps to the middle, and other kinds of fall leave none', () => {
  const on = { x: 1, z: 0, hold: 0 }, go = (g, n) => { for (let i = 0; i < n; i++) g.update(1 / 60, on); };
  const g = newGame(); g.start('fall', 4); go(g, 400); g.hunt = { h: 2, age: 0 }; go(g, 600); g.keepPath(); const p = g.save.paths[4];
  for (let i = 12; i < p.length / 2; i++) assert.ok(p[i * 2] || p[i * 2 + 1], `point ${i}`);
  const e = newGame(); e.start('fall', 4, { endless: true }); go(e, 900); e.start('fall', 0); assert.deepEqual(Object.keys(e.save.paths), []);
});
test('nothing else happens once the Hour has taken you, and it counts only the time it took', () => {
  const g = newGame(); g.start('fall', 4, { endless: true }); g.lives = 1; g.hunt = { h: 2, age: 0 }; g.update(1 / 60, { x: 0, z: 0, hold: 0 }); assert.equal(g.mode, 'taken'); assert.equal(g.log.at(-1)[0], 'taken');
  const l = newGame(); l.start('fall', 4); l.T = l.w.sovT + .5; l.hunt = { h: 2, age: 0 }; l.toll(0); assert.equal(l.stats.taken, 0);
});
test('a star does not burn you while you are rewinding past it', () => {
  const g = newGame({ ...blankSave(), xp: 9000 }); g.start('fall', 11); const e = g.w.encs.find(q => q.kind === 'orbit'); g.T = e.Te + .2; e.place(g.T); g.pos.x = e.at.x; g.pos.z = e.at.z; g.pos.y = -g.T * g.w.V;
  e.update(g, 1 / 60, -1); assert.equal(g.stats.hits, 0); e.update(g, 1 / 60, .01); assert.equal(g.stats.hits, 1);
});
