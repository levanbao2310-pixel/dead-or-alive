export default class GameMaster {
  constructor(scene) { this.g = scene.add.graphics({ x: 240, y: 146 }).setDepth(4).setScale(1.5); }
  update(t) {
    const g = this.g, b = Math.sin(t / 1400) > 0 ? 1 : 0, sway = this.lookAt == null ? Math.round(Math.sin(t / 3100) * 2) : this.lookAt * 6;
    const r = (c, x, y, w, h) => g.fillStyle(c).fillRect(x, y, w, h);
    g.clear();
    g.fillStyle(0x000000, 0.55).fillEllipse(0, 38, 66, 14);
    g.fillStyle(0x0d0e12).fillTriangle(-30, 38, 30, 38, 0, -10 + b);
    g.lineStyle(1, 0xffe7b0, 0.8).lineBetween(-30, 38, 0, -10).lineBetween(30, 38, 0, -10);
    r(0x0d0e12, -16, 2 + b, 32, 26); r(0x8d1f24, -2, 8 + b, 4, 20);
    r(0xd8d4c8, -10 + sway, -18 + b, 20, 22); r(0x0d0e12, -12 + sway, -22 + b, 24, 7);
    r(0x0b0b0d, -6 + sway, -9 + b, 4, 2); r(0x0b0b0d, 3 + sway, -9 + b, 4, 2);
    r(0x8d1f24, -3 + sway, -1 + b, 6, 1);
  }
}
