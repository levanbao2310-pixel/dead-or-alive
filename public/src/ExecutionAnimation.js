// 4 giai đoạn: cảnh báo, cơ cấu nghiêng chảo, lửa khói, hậu quả. Chỉ là hiệu ứng, không đổi luật.
export const DURATION = 6000;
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
    const e = performance.now() - this.start, g = this.g, stage = e < 1500 ? 1 : e < 3000 ? 2 : 3;
    g.clear();
    if (stage !== this.stage) {
      this.stage = stage; this.scene.cameraCtl.shake(stage === 3 ? 600 : 300);
      this.sound(stage);
    }
    g.fillStyle(0xd01818, 0.1 + 0.08 * Math.sin(e / 110)).fillRect(0, 0, 480, 270);
    for (const id of this.ids) {
      const c = this.scene.cauldronOf[id], me = id === 'me';
      this.scene.gm.lookAt = me ? 0 : Math.sign(c.x - 240);
      c.tilt = Math.min(0.9, Math.max(0, (e - 1500) / 1500) * 0.9);
      if (stage < 3) continue;
      const p = Math.min(1, (e - 3000) / 2000), w = me ? 240 : 34, floor = me ? 270 : c.y + 130;
      for (let i = 0; i < 24; i++) { // dầu cháy đổ xuống rồi khói phủ kín
        const k = (i * 0.137 + e / 700) % 1, x = (me ? 240 : c.x) + Math.sin(i * 7.3 + e / 200) * w * k;
        g.fillStyle(i % 2 ? 0xff7a1a : 0xffc548, 0.85 * (1 - p * 0.6)).fillTriangle(x - 7, c.y + k * (floor - c.y), x + 7, c.y + k * (floor - c.y), x, c.y + k * (floor - c.y) - 22);
        g.fillStyle(0x3b3d42, 0.7 * p).fillCircle(x, floor - (i % 6) * 18, (me ? 46 : 16) + (i % 4) * 5);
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
    if (stage === 3) for (let i = 0; i < 40; i++) tone('sawtooth', 40 + Math.random() * 120, i * 0.05, 0.15);
  }
}
