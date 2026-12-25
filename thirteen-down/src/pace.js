// Trades pixels for smoothness when the machine is struggling, and gives them back when it is not.
// On a 60 Hz screen a comfortable frame and a barely-made one both read 16.7 ms, so the only way to know
// whether there is room for more is to try. A level that fails is remembered, and left alone for longer each time.
export class Pace {
  constructor() { this.quality = 1; this.ema = 16; this.hold = 0; this.skipN = 0; this.bad = 0; this.good = 0; this.clock = 0; this.raised = -1e9; this.top = 9; this.retry = 0; this.patience = 20000; }
  skip(n = 3) { this.skipN = Math.max(this.skipN, n); }      // building a world is not a slow machine
  step(ms) {                                                 // true when quality has changed
    if (this.skipN > 0) { this.skipN--; return false; }
    if (ms <= 0 || ms > 600) return false;                   // the tab was asleep
    this.ema += (Math.min(ms, 45) - this.ema) * .06; this.hold -= ms; this.clock += ms;
    if (this.hold > 0) return false;
    if (this.ema > 23.5) { this.bad++; this.good = 0; } else if (this.ema < 18.2) { this.good++; this.bad = 0; } else this.bad = this.good = 0;
    if (this.bad >= 24 && this.quality > .45) {
      const failed = this.clock - this.raised < 8000;
      if (failed) { this.top = this.quality; this.patience *= 3; this.retry = this.clock + this.patience; this.quality = this.before; } else this.quality = Math.max(.45, this.quality * .84);
      this.raised = -1e9; this.hold = 2500; this.ema = 17; this.bad = 0; return true;
    }
    if (this.good >= 90 && this.quality < 1) {
      let next = this.quality * 1.12; if (next > .97) next = 1; if (next >= this.top - .001 && this.clock < this.retry) return false;
      this.before = this.quality; this.quality = next; this.raised = this.clock; this.hold = 600; this.good = 0; return true;
    }
    return false;
  }
}
