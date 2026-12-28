// 4 giai đoạn: cảnh báo, cơ cấu nghiêng chảo, lửa khói, hậu quả. Chỉ là hiệu ứng, không đổi luật.
export const DURATION = 7500;
export default class ExecutionAnimation {
  constructor(scene) {
    this.scene = scene; this.enabled = true; this.ids = []; this.stage = 0; this.timer = null;
    this.g = scene.add.graphics().setDepth(9);
  }
  play(ids) {
    if (!this.enabled) { this.aftermath(ids); return Promise.resolve(); }
    this.ids = ids; this.start = performance.now(); this.stage = 0;
    return new Promise((done) => { this.done = done; this.timer = setTimeout(() => this.finish(), DURATION); });
  }
  finish() { clearTimeout(this.timer); this.aftermath(this.ids); this.ids = []; this.g.clear(); this.scene.gm.lookAt = null; this.done?.(); this.done = null; }
  aftermath(ids) {
    for (const id of ids) {
      const c = this.scene.cauldronOf[id]; c.tilt = 0.9; c.lit = false;
      this.scene.actors.find((a) => a.seat.id === id)?.remove();
    }
  }
  reset() {
    this.ids = []; this.finish();
    Object.values(this.scene.cauldronOf).forEach((c) => { c.tilt = 0; c.lit = c.used; });
    this.scene.actors.forEach((a) => a.restore());
  }
  update() {
    if (!this.ids.length) return;
    const e = performance.now() - this.start, g = this.g, stage = e < 1500 ? 1 : e < 3000 ? 2 : e < 4300 ? 3 : 4;
    g.clear();
    if (stage !== this.stage) {
      this.stage = stage; this.scene.cameraCtl.shake(stage > 2 ? 600 : 300);
      this.sound(stage);
    }
    g.fillStyle(0xd01818, 0.1 + 0.08 * Math.sin(e / 110)).fillRect(-720, -600, 1920, 1480);
    for (const id of this.ids) {
      const c = this.scene.cauldronOf[id], me = id === 'me';
      this.scene.gm.lookAt = me ? 0 : Math.sign(c.x - 240);
      c.tilt = Math.min(0.9, Math.max(0, (e - 1500) / 1500) * 0.9);
      if (stage < 3) continue;
      // Vùng toàn thân: người khác theo ghế, mình là cả màn hình.
      const seat = this.scene.actors.find((x) => x.seat.id === id)?.seat;
      const bx = me ? 240 : seat.x, top = me ? 0 : seat.y - 28, w = me ? 480 : 66, h = me ? 270 : 96;
      const pour = Math.min(1, (e - 3000) / 1300), burn = Math.min(1, Math.max(0, e - 4300) / 800);
      // Dầu đổ từ chảo, phủ dần từ đầu xuống chân
      if (e < 4800) g.fillStyle(0xb8720f, 0.9).fillRect((me ? 240 : c.x) - 5, c.y, 10, Math.max(0, top - c.y) + h * pour);
      g.fillStyle(0x6b3f08, 0.7).fillRect(bx - w / 2, top, w, h * pour);
      for (let i = 0; i < 9; i++) g.fillStyle(0xd99a2b, 0.9).fillRect(bx - w / 2 + (i + 0.3) * w / 9, top + ((e / 300 + i * 0.31) % 1) * h * pour, me ? 5 : 2, me ? 14 : 6);
      if (stage < 4) continue;
      // Bốc cháy toàn thân: ba lớp lửa từ chân lên đầu, khói bay lên
      g.fillStyle(0x14100d, 0.6 * burn).fillRect(bx - w / 2, top, w, h);
      for (let i = 0; i < 40; i++) {
        const x = bx - w / 2 + ((i * 0.618) % 1) * w, y = top + h - (i % 5) * h / 5;
        const f = (me ? 2.4 : 1) * burn * (16 + 12 * Math.abs(Math.sin(e / 90 + i * 1.7))), r = f * 0.32;
        g.fillStyle(0xe8561c, 0.9).fillTriangle(x - r, y, x + r, y, x + Math.sin(e / 130 + i) * r, y - f);
        g.fillStyle(0xffc548, 0.9).fillTriangle(x - r / 2, y, x + r / 2, y, x, y - f * 0.55);
      }
      for (let i = 0; i < 10; i++) {
        const k = (i / 10 + e / 1400) % 1;
        g.fillStyle(0x3b3d42, 0.55 * burn * (1 - k)).fillCircle(bx + Math.sin(i * 5 + e / 300) * w / 3, top - k * 60, (me ? 30 : 7) + k * (me ? 30 : 10));
      }
    }
  }
  sound(stage) { // âm thanh tổng hợp, không cần file
    const a = this.audio; if (!a || a.state !== 'running') return;
    const tone = (type, f, at, len) => {
      const o = a.createOscillator(), v = a.createGain();
      o.type = type; o.frequency.value = f; v.gain.setValueAtTime(0.08, a.currentTime + at);
      v.gain.exponentialRampToValueAtTime(0.001, a.currentTime + at + len);
      o.connect(v).connect(a.destination); o.start(a.currentTime + at); o.stop(a.currentTime + at + len);
    };
    if (stage === 1) for (let i = 0; i < 4; i++) tone('square', i % 2 ? 520 : 780, i * 0.35, 0.3);
    if (stage === 2) for (let i = 0; i < 6; i++) tone('sawtooth', 70 + (i % 2) * 40, i * 0.23, 0.18);
    if (stage >= 3) for (let i = 0; i < 40; i++) tone('sawtooth', 40 + Math.random() * 120, i * 0.05, 0.15);
  }
}
