// Visual-only particles: dig debris and smoke (FR-DIG-07). Uses Math.random, which never
// touches gameplay (TC-12). Pooled rectangles keep memory flat (NFR-PERF-04).

const MAX = 120;

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.pool = [];
    for (let i = 0; i < MAX; i++) {
      const r = scene.add.rectangle(0, 0, 4, 4, 0xffffff).setVisible(false).setDepth(5);
      this.pool.push({ r, vx: 0, vy: 0, life: 0, grav: 0, fade: 1 });
    }
    this.next = 0;
  }

  spawn(x, y, color, vx, vy, life, grav, size = 4) {
    const p = this.pool[this.next];
    this.next = (this.next + 1) % MAX;
    p.r.setPosition(x, y).setFillStyle(color).setSize(size, size).setVisible(true).setAlpha(1);
    Object.assign(p, { vx, vy, life, max: life, grav });
  }

  /** Burst of debris where a tile was removed. */
  debris(cx, cy, color) {
    for (let i = 0; i < 10; i++) {
      this.spawn(cx + (Math.random() - 0.5) * 20, cy + (Math.random() - 0.5) * 20, color,
        (Math.random() - 0.5) * 160, -Math.random() * 140, 0.5 + Math.random() * 0.3, 600);
    }
  }

  smoke(x, y) {
    this.spawn(x + (Math.random() - 0.5) * 10, y, 0x6b7080, (Math.random() - 0.5) * 20, -40, 0.9, -10, 6);
  }

  sparkle(x, y, color) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      this.spawn(x, y, color, Math.cos(a) * 90, Math.sin(a) * 90, 0.45, 0, 3);
    }
  }

  update(dt) {
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      p.vy += p.grav * dt;
      p.r.x += p.vx * dt;
      p.r.y += p.vy * dt;
      p.r.setAlpha(Math.max(0, p.life / p.max));
      if (p.life <= 0) p.r.setVisible(false);
    }
  }
}
