// input.js: keyboard, mouse and touch, turned into a move vector, an aim point and buffered actions.
export class Input {
  constructor(el) {
    this.k = new Set(); this.mx = 0; this.my = 0; this.lmb = false; this.rmb = false; this.wheel = 0; this.act = null; this.actT = 0; this.touch = null; this.stick = [0, 0]; this.live = false;
    addEventListener('keydown', e => { if (!this.live) return; if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; } this.k.add(e.code); if (e.code === 'Space') { e.preventDefault(); this.queue('dodge'); } if (e.code === 'KeyQ') this.queue('toll'); if (e.code === 'KeyJ') this.queue('slash'); if (/^Arrow/.test(e.code)) e.preventDefault(); this.onKey?.(e.code); });
    addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => { this.k.clear(); this.lmb = this.rmb = false; });
    el.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { this.mx = e.clientX; this.my = e.clientY; } });
    el.addEventListener('pointerdown', e => { if (!this.live || e.pointerType === 'touch') return; e.preventDefault(); window.focus(); this.mx = e.clientX; this.my = e.clientY; if (e.button === 0) { this.lmb = true; this.lmbNew = true; } if (e.button === 2) { this.rmb = true; this.queue('toll'); } });
    addEventListener('pointerup', e => { if (e.button === 0) this.lmb = false; if (e.button === 2) this.rmb = false; }); el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => { if (this.live) { e.preventDefault(); this.wheel += Math.sign(e.deltaY); } }, { passive: false });
  }
  queue(a) { this.act = a; this.actT = .28; }
  take() { const a = this.act; this.act = null; return a; }
  tick(dt) { if (this.act && (this.actT -= dt) < 0) this.act = null; }
  // screen-space direction, up = away from the camera
  dir() { const k = this.k; let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0), y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0); if (this.stick[0] || this.stick[1]) { x = this.stick[0]; y = -this.stick[1]; } const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y]; }
  bindTouch(stick, buttons) {
    const nub = stick.firstElementChild; let id = null, ox = 0, oy = 0;
    stick.addEventListener('pointerdown', e => { id = e.pointerId; stick.setPointerCapture(id); const r = stick.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; move(e); }); const move = e => { if (e.pointerId !== id) return; let x = (e.clientX - ox) / 46, y = (e.clientY - oy) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.stick = l < .15 ? [0, 0] : [x, y]; nub.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
    stick.addEventListener('pointermove', move); const end = e => { if (e.pointerId === id) { id = null; this.stick = [0, 0]; nub.style.transform = ''; } }; stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
    for (const b of buttons) b.addEventListener('pointerdown', e => { if (!this.live) return; e.preventDefault(); e.stopPropagation(); this.byTouch = e.pointerType === 'touch'; this.queue(b.dataset.act); });
  }
}
