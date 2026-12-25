// Mouse, keys, touch and gamepad, all reduced to: where to drift, and how hard to hold on to time.
import { T } from './kit.js';
import { clamp, HASTE } from './time.js';

export class Input {
  constructor(el, cb) {
    this.el = el; this.cb = cb; this.keys = new Set(); this.depth = 1; this.mouse = null; this.down = false; this.stick = null; this.dialId = null; this.dialP = null; this.touch = matchMedia('(pointer:coarse)').matches; this.pad = null; this.padB = []; this.out = { x: 0, z: 0, to: null, hold: 0, haste: false, want: null }; this.ray = new T.Raycaster(); this.plane = new T.Plane(new T.Vector3(0, 1, 0), 0); this.hit = new T.Vector3();
    const steer = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey) { this.keys.clear(); return; } if (e.code === 'KeyM' && !e.repeat) { cb.mute(); return; } if (!cb.active()) { if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) cb.pause(); return; } if (['Space', ...steer].includes(e.code)) e.preventDefault(); if (e.repeat) return; this.keys.add(e.code); if (steer.has(e.code)) this.mouse = null; if (e.code === 'KeyR' || e.code === 'KeyQ') cb.rewind(); if (e.code === 'Escape' || e.code === 'KeyP') cb.pause(); });
    addEventListener('keyup', e => this.keys.delete(e.code)); addEventListener('blur', () => { this.clear(); cb.blur(); });
    el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('wheel', e => { if (cb.active()) { this.depth = clamp(this.depth - Math.sign(e.deltaY) * -.06, .12, 1); cb.depth(this.depth); } }, { passive: true });
    el.addEventListener('pointerdown', e => {
      if (!cb.active()) return; el.setPointerCapture?.(e.pointerId);
      if (e.pointerType === 'mouse') { if (e.button === 2) cb.rewind(); else this.down = true; this.mouse = [e.clientX, e.clientY]; return; }
      this.setTouch(); const z = cb.dialBox(); if (this.dialId === null && e.clientX > z.left - 26) { this.dialId = e.pointerId; this.setDial(e, z); } else if (!this.stick) this.stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 };
    });
    el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (e.button > -1 && cb.active()) { this.down = !!(e.buttons & 5); if (e.button === 2 && e.buttons & 2) cb.rewind(); }      // a second button arrives as a move
        if (this.mouse || Math.hypot(e.movementX, e.movementY) > 1) this.mouse = [e.clientX, e.clientY]; return; } if (e.pointerId === this.dialId) this.setDial(e, cb.dialBox()); else if (this.stick?.id === e.pointerId) { const s = this.stick; let dx = e.clientX - s.x0, dy = e.clientY - s.y0; const m = Math.hypot(dx, dy), R = 58; if (m > R) { s.x0 += dx * (1 - R / m); s.y0 += dy * (1 - R / m); dx *= R / m; dy *= R / m; } s.x = dx / R; s.y = dy / R; } });
    const up = e => { if (e.pointerType === 'mouse') { this.down = false; return; } if (e.pointerId === this.dialId) { this.dialId = null; this.dialP = null; } if (this.stick?.id === e.pointerId) this.stick = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  setTouch() { if (!this.touch) { this.touch = true; } document.body.classList.add('touch'); this.mouse = null; }
  setDial(e, z) { this.dialP = clamp(HASTE + (e.clientY - z.top) / z.height * (1 - HASTE), HASTE, 1); }
  clear() { this.keys.clear(); this.down = false; this.stick = null; this.dialId = null; this.dialP = null; }
  getPad() { const pads = navigator.getGamepads?.(); if (!pads) return null; for (let i = 0; i < pads.length; i++) if (pads[i]) return pads[i]; return null; }
  pollMenu() {
    const gp = this.getPad(); if (!gp) { this.padB = []; return; }
    const hit = i => !!gp.buttons[i]?.pressed && !this.padB[i];
    if (hit(9)) this.cb.pause();
    if (hit(0)) this.cb.confirm();
    if (hit(1)) this.cb.back?.();
    const move = (hit(13) || hit(15) ? 1 : 0) - (hit(12) || hit(14) ? 1 : 0);
    if (move) {
      const list = [...document.querySelectorAll('#screen button:not([disabled]), #screen input:not([disabled])')];
      if (list.length) { const idx = list.indexOf(document.activeElement); list[(idx + move + list.length) % list.length]?.focus(); }
    }
    this.padB = gp.buttons.map(b => b.pressed);
  }
  read(cam, y, turn = 0) {
    const k = this.keys, o = this.out, h = c => k.has(c) ? 1 : 0; o.x = h('KeyD') + h('ArrowRight') - h('KeyA') - h('ArrowLeft'); o.z = h('KeyS') + h('ArrowDown') - h('KeyW') - h('ArrowUp'); o.to = null; o.want = null;
    o.hold = this.down || k.has('Space') || k.has('ShiftLeft') || k.has('ShiftRight') ? this.depth : 0; o.deep = k.has('ShiftLeft') || k.has('ShiftRight'); o.haste = k.has('KeyF') || k.has('KeyE');
    if (this.stick) { o.x = this.stick.x; o.z = this.stick.y; } if (this.dialP !== null) o.want = Math.abs(this.dialP) < .03 ? 0 : this.dialP;
    if (['Digit1', 'Digit2', 'Digit3'].some(c => k.has(c))) { for (let i = 0; i < 3; i++) if (k.delete('Digit' + (i + 1))) this.cb.call(i); }
    const gp = this.getPad(); if (gp) { const d = v => Math.abs(v) < .14 ? 0 : v; const ax = d(gp.axes[0]), az = d(gp.axes[1]); if (ax || az) { o.x = ax; o.z = az; this.mouse = null; } const rt = gp.buttons[7]?.value || 0, lt = gp.buttons[6]?.value || 0; if (rt > .04) o.hold = rt; if (lt > .3) o.haste = true; const hit = i => gp.buttons[i]?.pressed && !this.padB[i]; if (hit(1) || hit(2)) this.cb.rewind(); o.deep ||= !!gp.buttons[5]?.pressed; if (o.deep && !o.hold) o.hold = 1; if (hit(9)) this.cb.pause(); [14, 12, 15].forEach((b, i) => { if (hit(b)) this.cb.call(i); }); if (hit(0)) this.cb.confirm(); this.padB = gp.buttons.map(b => b.pressed); }
    if (this.mouse && !o.x && !o.z) { const v = _v.set(this.mouse[0] / innerWidth * 2 - 1, 1 - this.mouse[1] / innerHeight * 2); this.ray.setFromCamera(v, cam); this.plane.constant = -y; const p = this.ray.ray.intersectPlane(this.plane, this.hit); if (p && p.distanceTo(cam.position) < 120) o.to = p; else { o.x = v.x; o.z = -v.y; } }
    if (turn && !o.to) { const c = Math.cos(turn), s = Math.sin(turn), x = o.x; o.x = x * c + o.z * s; o.z = o.z * c - x * s; }      // up on the screen stays up
    return o;
  }
}
const _v = new T.Vector2();
