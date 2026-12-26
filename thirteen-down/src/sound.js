// All sound is made here, live. The music runs on world-time: slow the world and the band stretches.
import { LORE } from './lore.js';
import { clamp, lerp } from './time.js';

const hz = n => 440 * Math.pow(2, (n - 69) / 12);
export class Sound {
  constructor() { this.on = true; this.ready = false; this.step = 0; this.acc = 0; this.i = 0; this.bus = null; this.quiet = false; this.song = [0, 2, 4, 1, 3, 0, 5, 2]; this.vol = 1.4; }
  wake() {
    if (this.ready) { if (this.c.state !== 'running') this.c.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; let c; try { c = this.c = new C(); } catch { return; } this.ready = true;
    this.out = c.createGain(); this.out.gain.value = this.on ? this.vol : 0; const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 6; this.out.connect(lim).connect(c.destination);
    this.tape = c.createBiquadFilter(); this.tape.type = 'lowpass'; this.tape.frequency.value = 12000; this.tape.Q.value = .4; this.tape.connect(this.out);
    this.music = c.createGain(); this.music.gain.value = .5; this.music.connect(this.tape); this.fx = c.createGain(); this.fx.gain.value = .9; this.fx.connect(this.out);
    // a room: exponentially dying noise
    const n = c.sampleRate * 2.6, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.8); }
    const rv = this.verb = c.createConvolver(); rv.buffer = b; const wet = c.createGain(); wet.gain.value = .42; rv.connect(wet).connect(this.tape);
    const nb = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const wind = c.createBufferSource(); wind.buffer = nb; wind.loop = true; this.wf = c.createBiquadFilter(); this.wf.type = 'bandpass'; this.wf.Q.value = .7; this.wf.frequency.value = 500; this.wg = c.createGain(); this.wg.gain.value = 0; wind.connect(this.wf).connect(this.wg).connect(this.out); wind.start();
    const lowN = c.createBufferSource(); lowN.buffer = nb; lowN.loop = true; lowN.playbackRate.value = .31; this.lf = c.createBiquadFilter(); this.lf.type = 'lowpass'; this.lf.frequency.value = 110; this.lg = c.createGain(); this.lg.gain.value = 0; lowN.connect(this.lf).connect(this.lg).connect(this.out); lowN.start();
    // the drone each world stands on
    this.drone = [0, 1, 2].map(k => { const o = c.createOscillator(), g = c.createGain(); o.type = k === 2 ? 'triangle' : 'sawtooth'; g.gain.value = k === 2 ? .12 : .035; o.connect(g); o.start(); return { o, g }; }); this.df = c.createBiquadFilter(); this.df.type = 'lowpass'; this.df.frequency.value = 420; this.dg = c.createGain(); this.dg.gain.value = 0; this.drone.forEach(d => d.g.connect(this.df)); this.df.connect(this.dg); this.dg.connect(this.music); this.dg.connect(this.verb); this.world(this.i);
  }
  toggle(v = !this.on) { this.on = v; if (this.ready) this.out.gain.setTargetAtTime(v ? this.vol : 0, this.c.currentTime, .05); return v; }
  setSuspended(hidden) { if (!this.ready) return; if (hidden && this.c.state === 'running') this.c.suspend().catch(() => {}); else if (!hidden && this.c.state !== 'running') this.c.resume().catch(() => {}); }
  world(i, mix = -1) {                   // colliding worlds share a band: one's notes, the other's instrument
    this.i = i; this.m = mix >= 0 ? { ...LORE[i].music, voice: LORE[mix].music.voice } : LORE[i].music; this.step = 0; this.acc = 0; if (!this.ready) return; const t = this.c.currentTime, r = this.m.root - 12;
    this.drone.forEach((d, k) => d.o.frequency.setTargetAtTime(hz(r + [0, 7.05, -12][k]), t, .4)); this.df.frequency.setTargetAtTime({ air: 700, hum: 330, choir: 520 }[this.m.pad], t, .5);
  }
  tone(f, t, { type = 'sine', a = .005, d = .4, g = .2, to = null, wet = .5, bus = null, cut = 0, bend = 0 } = {}) {
    const c = this.c, o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); if (bend) o.detune.setValueAtTime(bend, t); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + d);
    let n = o, q = null, w = null; if (cut) { q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(Math.max(80, cut * .3), t + d); o.connect(q); n = q; } n.connect(e); e.connect(bus || this.music); if (wet) { w = c.createGain(); w.gain.value = wet; e.connect(w).connect(this.verb); }
    o.onended = () => { o.disconnect(); q?.disconnect(); e.disconnect(); w?.disconnect(); };
    o.start(t); o.stop(t + a + d + .05);
  }
  hiss(t, { f = 3000, to = null, q = 1, d = .1, g = .2, type = 'bandpass', bus = null, a = .003 } = {}) {
    const c = this.c, s = c.createBufferSource(), k = c.createBiquadFilter(), e = c.createGain(); s.buffer = this.noise; k.type = type; k.Q.value = q; k.frequency.setValueAtTime(f, t); if (to) k.frequency.exponentialRampToValueAtTime(to, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + d); s.connect(k).connect(e).connect(bus || this.fx);
    s.onended = () => { s.disconnect(); k.disconnect(); e.disconnect(); };
    s.start(t, Math.random()); s.stop(t + a + d + .05);
  }
  deg(k, oct = 0) { const s = this.m.scale, n = s.length; return this.m.root + s[((k % n) + n) % n] + 12 * (Math.floor(k / n) + oct); }
  voice(kind, n, t, g, long, bend) {
    const f = hz(n);
    if (kind === 'pluck') { this.tone(f, t, { type: 'triangle', d: .5 * long, g: .2 * g, cut: 3200, bend }); this.tone(f * 2, t, { d: .16 * long, g: .06 * g, bend }); }
    else if (kind === 'keys') { this.tone(f, t, { d: 1.1 * long, g: .17 * g, bend, a: .008 }); this.tone(f * 3, t, { d: .18 * long, g: .035 * g, bend }); this.tone(f * 1.003, t, { type: 'triangle', d: .8 * long, g: .06 * g, bend }); }
    else if (kind === 'bell') { this.tone(f, t, { d: 1.9 * long, g: .13 * g, bend, wet: .8 }); this.tone(f * 2.76, t, { d: .8 * long, g: .045 * g, bend, wet: .8 }); this.tone(f * 5.4, t, { d: .3 * long, g: .02 * g, bend }); }
    else if (kind === 'tick') { this.tone(f, t, { type: 'square', d: .13 * long, g: .06 * g, cut: 2600, bend }); this.hiss(t, { f: 5200, q: 6, d: .03 * long, g: .09 * g, bus: this.music }); }
    else if (kind === 'reed') this.tone(f, t, { type: 'sawtooth', a: .05, d: .75 * long, g: .075 * g, cut: 1500, bend, wet: .7 });
    else if (kind === 'organ') for (const [h, q] of [[1, .07], [2, .05], [3, .025], [4, .02]]) this.tone(f * h, t, { type: h === 1 ? 'square' : 'sine', a: .012, d: .28 * long, g: q * g, cut: h === 1 ? 1300 : 0, bend, wet: .3 });
    else if (kind === 'drum') { this.tone(f, t, { type: 'triangle', d: .35 * long, g: .14 * g, cut: 1400, bend }); }
  }
  kick(t, g, long) { this.tone(110, t, { to: 42, d: .28 * long, g: .4 * g, wet: .1 }); }
  // Called every frame with how much world-time just passed.
  tick(dt, s) {
    if (!this.ready) return; const t = this.c.currentTime, k = s.paused ? .14 : s.playing ? 1 : .35, tempo = clamp(s.tempo, 0, 2);
    this.wg.gain.setTargetAtTime(s.paused ? .008 : s.playing ? .015 + .17 * Math.pow(Math.min(1.4, tempo), 1.4) : .02, t, .09); this.wf.frequency.setTargetAtTime(140 + 1150 * Math.pow(tempo, .7), t, .09); this.lg.gain.setTargetAtTime(s.paused ? .02 : s.playing ? .22 * Math.min(1.2, tempo) + .12 * s.dial : .05, t, .15);
    this.tape.frequency.setTargetAtTime(lerp(13000, 900, Math.pow(s.dial, .8)), t, .12); const drop = -1200 * Math.min(1, Math.max(0, s.dial)) * .75; this.bend = drop; for (const d of this.drone) d.o.detune.setTargetAtTime(drop * (s.back ? -1 : 1), t, .15); this.dg.gain.setTargetAtTime(this.quiet ? 0 : (.55 + .5 * s.dial) * k, t, .4); this.music.gain.setTargetAtTime(this.quiet ? .0 : .5, t, .3);
    // the Hour ticks in real time, faster as it closes (never while paused)
    if (!s.paused && s.hunt >= 0) { this.tk = (this.tk || 0) - dt; if (this.tk <= 0) { this.tk = clamp(s.hunt / 110, .09, .6); this.tt = !this.tt; this.hiss(t, { f: this.tt ? 2600 : 1900, q: 9, d: .05, g: .48 }); this.tone(this.tt ? 74 : 62, t, { d: .16, g: .3, wet: .1, bus: this.fx }); } }
    if (s.paused || this.quiet || !this.m) return;
    // sixteenths, counted in world-time; never quite stopping, however slow
    const rate = this.m.bpm / 60 * 4 * Math.max(.16, Math.pow(Math.max(tempo, .0001), .55)) * (s.rush || 1); this.acc += dt * rate * (s.back ? 0 : 1); let guard = 0; while (this.acc >= 1 && guard++ < 3) { this.acc -= 1; this.note(t + .02, clamp(1 / Math.max(.3, Math.sqrt(tempo + .02)), .8, 3.2), s); } if (this.acc > 2) this.acc = 0;
  }
  note(t, long, s) {
    const n = this.step++, m = this.m, bar = Math.floor(n / 16), b = n % 16, ch = this.song[bar % 8], lift = s.near ? 1 : 0, v = m.voice, e = [n * 7919 + this.i * 131, 0].map(q => (Math.sin(q) + 1) / 2)[0];
    const pat = { pluck: [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0], keys: [1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0], bell: [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], tick: [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1], reed: [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], organ: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1], drum: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0] }[v];
    if (pat[b]) this.voice(v, this.deg(ch + [0, 2, 4, 1, 5, 3, 6, 4][(n * 3 + bar) % 8], e > .8 ? 1 : 0), t, .8 + .4 * lift, long, this.bend);
    if (b === 0 || (b === 10 && bar % 2)) this.tone(hz(this.deg(ch, -2)), t, { type: 'triangle', d: 1.1 * long, g: .24, cut: 600, bend: this.bend, wet: .2, a: .01 });
    if (['drum', 'organ', 'tick', 'keys', 'pluck'].includes(v) && b % 8 === 0 && this.i !== 12) this.kick(t, v === 'drum' ? 1 : .55, Math.min(2, long)); if ((v === 'drum' || v === 'organ') && b % 8 === 4) this.hiss(t, { f: 1900, q: .8, d: .13 * long, g: .16, bus: this.music });
    if (['drum', 'tick', 'pluck', 'keys', 'organ'].includes(v) && b % 2 === (this.i % 2)) this.hiss(t, { f: 8200, q: 1.5, d: .03, g: .035 + .03 * e, bus: this.music, type: 'highpass' });
    if (b === 0 && bar % 2 === 0) for (const k of [0, 2, 4]) this.tone(hz(this.deg(ch + k, 0)), t, { type: m.pad === 'hum' ? 'triangle' : 'sawtooth', a: .9, d: 3.4 * long, g: m.pad === 'choir' ? .026 : .018, cut: m.pad === 'choir' ? 1300 : 900, wet: .9, bend: this.bend });
  }
  // ---- moments ----
  mote(n) { if (this.ready) { const t = this.c.currentTime; const f = hz(this.deg(n % 10, 1)); this.tone(f, t, { d: .16, g: .07, bus: this.fx }); this.tone(f * 2, t + .025, { d: .1, g: .03, bus: this.fx }); } }
  play(k, d) {
    if (!this.ready) return; const t = this.c.currentTime, B = { bus: this.fx }, ch = (ns, o = {}, gap = 0) => ns.forEach((n, i) => this.tone(hz(this.deg(n, o.oct ?? 0)), t + i * gap, { d: 1.6, g: .11, wet: .8, ...B, ...o }));
    if (k === 'slow') { this.hiss(t, { f: 2600, to: 160, d: .7, g: .22, q: .9, a: .02 }); this.tone(180, t, { to: 46, d: .8, g: .22, ...B }); }
    else if (k === 'fast') this.hiss(t, { f: 240, to: 2800, d: .4, g: .16, q: .9, a: .12 });
    else if (k === 'met') { ch([0, 2, 4, 7], {}, .07); ch([9, 11], { d: 2.4, g: .05 }, .12); this.hiss(t, { f: 6000, d: .8, g: .035, q: .6 }); }
    else if (k === 'note') ch([[0, 2, 4, 5, 7][d % 5], [0, 2, 4, 5, 7][d % 5] + 7], { d: 1.4, g: .13 });
    else if (k === 'sour') this.tone(hz(this.deg(-3)), t, { type: 'sawtooth', to: hz(this.deg(-5)), d: .3, g: .06, cut: 700, ...B });
    else if (k === 'hit') { this.hiss(t, { f: 900, to: 90, d: .5, g: .52, q: .5 }); this.tone(120, t, { to: 30, d: .5, g: .52, ...B }); }
    else if (k === 'graze') this.hiss(t, { f: 900, to: 3800, d: .22, g: .2, q: 2, a: .05 });
    else if (k === 'winded') { this.tone(300, t, { to: 90, d: .5, g: .14, type: 'triangle', ...B }); this.hiss(t, { f: 300, to: 3000, d: .6, g: .25, a: .2 }); }
    else if (k === 'enter') { this.hiss(t, { f: 160, to: 5200, d: 1.1, g: .3, q: .6, a: .3 }); this.tone(hz(this.m.root - 24), t, { d: 3, g: .35, ...B, wet: .9 }); ch([0, 4, 7], { d: 2.6, g: .06 }, .05); }
    else if (k === 'rank') { ch([0, 2, 4, 5, 7, 9], { d: 1.8, g: .09, type: 'triangle' }, .085); this.tone(hz(this.m.root - 24), t, { d: 2, g: .3, ...B }); }
    else if (k === 'rewind') { for (let i = 0; i < 9; i++) this.tone(260 + i * 90, t + i * .09, { to: 520 + i * 130, d: .08, g: .05, type: 'sawtooth', cut: 1800, ...B }); this.hiss(t, { f: 500, to: 4200, d: 1, g: .22, a: .5 }); }
    else if (k === 'strike') { this.hiss(t, { f: 7000, to: 300, d: .45, g: .55, q: .3 }); this.hiss(t + .05, { f: 220, to: 50, d: 1.6, g: .5, q: .4 }); }
    else if (k === 'drum') { this.tone(150, t, { to: 58, d: .4, g: .7, ...B }); this.hiss(t, { f: 1500, d: .08, g: .3 }); ch([d * 2, d * 2 + 4], { d: .5, g: .1, oct: 1 }); }
    else if (k === 'audience') { for (const n of [-24, -17, -12, -5]) this.tone(hz(this.m.root + n), t, { type: 'sawtooth', a: 1.4, d: 5, g: .07, cut: 500, wet: .9, ...B }); this.tone(44, t, { d: 3, g: .5, ...B }); }
    else if (k === 'swear') { this.tone(hz(this.m.root - 24), t, { d: 3, g: .45, ...B }); ch([0, 4, 7, 11, 14], { d: 3, g: .1, type: 'triangle' }, .12); this.hiss(t, { f: 90, d: .4, g: .52, q: .5 }); }
    else if (k === 'refuse') { ch([7, 4, 0], { d: 1.4, g: .08 }, .16); }
    else if (k === 'impact') { this.tone(90, t, { to: 24, d: 2.2, g: .5, ...B }); this.hiss(t, { f: 1800, to: 60, d: 1.8, g: .5, q: .3 }); }
    else if (k === 'landed') { ch([0, 2, 4, 7, 9, 11], { d: 5, g: .08 }, .34); this.tone(hz(this.m.root - 12), t, { d: 6, g: .2, ...B, wet: 1 }); }
    else if (k === 'vertigo') { for (let i = 0; i < 14; i++) this.tone(hz(this.deg(i, 0)), t + i * .045, { type: 'triangle', d: 1.4, g: .08, wet: .8, ...B }); this.hiss(t, { f: 300, to: 7000, d: 1.2, g: .3, a: .4, q: .6 }); }
    else if (k === 'hour') { for (const n of [0, 1, 6]) this.tone(hz(26 + n), t, { type: 'sawtooth', a: .05, d: 2.6, g: .2, cut: 700, wet: .8, ...B }); this.tone(34, t, { d: 2.4, g: .5, ...B }); }
    else if (k === 'caught') { this.tone(220, t, { to: 27, d: 1.3, g: .5, type: 'sawtooth', cut: 1400, ...B }); this.hiss(t, { f: 4000, to: 80, d: 1, g: .7, q: .4 }); }
    else if (k === 'back') { this.hiss(t, { f: 5200, to: 160, d: .8, g: .3, q: .6, a: .1 }); this.tone(hz(this.m.root - 24), t, { d: 2, g: .3, wet: .9, ...B }); }
    else if (k === 'call') { for (const n of [-24, -12, -5, 0]) this.tone(hz(this.m.root + n), t, { type: 'sawtooth', a: .5, d: 2, g: .1, cut: 900, wet: .9, ...B }); this.tone(30, t, { to: 70, a: .8, d: 1, g: .6, ...B }); this.hiss(t, { f: 90, to: 900, d: 1.5, g: .5, a: .9, q: .5 }); }
    else if (k === 'called') { this.tone(120, t, { to: 34, d: .9, g: .7, ...B }); this.hiss(t, { f: 2400, to: 120, d: .7, g: .6, q: .4 }); ch([0, 4, 7, 11], { d: 2.2, g: .09, type: 'triangle' }, .05); }
    else if (k === 'turn') { this.tone(300, t, { to: 75, a: .2, d: 1.5, g: .2, type: 'triangle', ...B }); this.tone(303, t, { to: 610, a: .2, d: 1.5, g: .12, type: 'triangle', ...B }); }
    else if (k === 'ui') this.tone(hz(76), t, { d: .09, g: .06, ...B });
  }
}
