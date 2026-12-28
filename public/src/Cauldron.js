// Chảo dầu cháy treo trên đầu: lửa, khói, quầng sáng đều là hoạt ảnh.
export default class Cauldron {
  constructor(scene, x, y) {
    this.g = scene.add.graphics({ x, y }).setDepth(7);
    this.seed = x / 37; this.lit = true; this.tilt = 0; this.x = x; this.y = y;
    scene.add.graphics({ x, y }).setDepth(6).lineStyle(1, 0x6d7278).lineBetween(-20, 4, -8, -y - 600).lineBetween(20, 4, 8, -y - 600);
  }
  update(t) {
    const g = this.g, s = t / 1000 + this.seed;
    g.clear(); g.rotation = this.tilt;
    if (this.lit) {
      g.fillStyle(0xff7a1a, 0.07 + Math.sin(s * 11) * 0.015).fillCircle(0, 2, 34);
      for (let i = 0; i < 6; i++) { // khói
        const p = (s * 0.35 + i / 6) % 1;
        g.fillStyle(0x8a8f96, 0.22 * (1 - p)).fillCircle(Math.sin(s + i * 2) * 8, -8 - p * 30, 3 + p * 6);
      }
      for (let i = 0; i < 7; i++) { // lửa
        const x = -18 + i * 6, h = 7 + Math.abs(Math.sin(s * (7 + i % 3) + i * 1.9)) * 11;
        g.fillStyle(0xe8561c).fillTriangle(x - 5, 4, x + 5, 4, x, 4 - h);
        g.fillStyle(0xffc548).fillTriangle(x - 2, 4, x + 2, 4, x, 4 - h * 0.55);
      }
    }
    g.fillStyle(0x3a3d42).fillRect(-23, 4, 46, 4);
    g.fillStyle(0x24262b).fillRect(-20, 8, 40, 7).fillRect(-14, 15, 28, 4);
  }
}
