// NPC pixel art vẽ bằng code: thở, chớp mắt, đảo mắt, dây trói.
export const MOODS = ['neutral', 'nervous', 'smug', 'shocked', 'relieved'];
// Nhịp hành vi riêng của từng tính cách: tốc độ thở, tốc độ đảo mắt, độ cử động đầu.
const STYLE = {
  ANALYST: { breath: 1.5, gaze: 0.4, head: 1, idle: ['neutral', 'neutral', 'smug'] },
  PSYCHOLOGIST: { breath: 1.8, gaze: 0.9, head: 3, idle: ['neutral', 'smug', 'neutral'] },
  AGGRESSIVE: { breath: 2.8, gaze: 1.6, head: 2, idle: ['smug', 'nervous', 'neutral'] },
};

export default class Character {
  constructor(scene, seat, index) {
    this.seat = seat;
    this.g = scene.add.graphics({ x: seat.x, y: seat.y }).setDepth(2);
    this.phase = index * 1.7;
    this.style = STYLE[seat.name];
    this.mood = 'neutral';
    this.holdUntil = 0; // thời điểm hết biểu cảm do sự kiện ép
    this.now = 0;
    this.label = scene.add.text(seat.x, seat.y - 34, seat.name, { fontFamily: 'monospace', fontSize: '8px', color: '#c9c3b4' })
      .setOrigin(0.5).setDepth(6);
  }
  remove() { this.g.setVisible(false); this.label.setText(`${this.seat.name}: BỊ LOẠI`); }
  restore() { this.g.setVisible(true); this.label.setText(this.seat.name); }
  setExpression(mood, ms = 3000) {
    if (!MOODS.includes(mood)) return;
    this.mood = mood; this.holdUntil = this.now + ms;
  }
  update(t) {
    this.now = t;
    const { g, seat, style } = this, s = t / 1000 + this.phase;
    if (t > this.holdUntil) this.mood = style.idle[Math.floor(s / 5) % 3];
    const m = this.mood;
    const b = Math.round(Math.sin(s * style.breath * (m === 'nervous' ? 2 : 1)));
    const blink = m !== 'shocked' && s % 3.7 < 0.13;
    const look = Math.round(Math.sin(s * style.gaze));
    const turn = Math.round(Math.sin(s * style.gaze * 0.5) * style.head); // quay đầu quan sát
    const r = (c, x, y, w, h) => g.fillStyle(c).fillRect(x, y, w, h);
    const hx = (c, x, y, w, h) => r(c, x + turn, y + b, w, h); // phần đầu
    g.clear();
    r(seat.shirt, -24, 8 + b, 48, 38); r(seat.shirt, -31, 16 + b, 7, 28); r(seat.shirt, 24, 16 + b, 7, 28);
    r(0xb98b72, -6, 2 + b, 12, 9);
    hx(0xd1a387, -12, -22, 24, 27); hx(0xa87b66, 7, -22, 5, 27);
    hx(seat.hair, -14, -27, 28, 9); hx(seat.hair, -14, -20, 4, 14); hx(seat.hair, 10, -20, 4, 14);
    const browY = m === 'shocked' ? -16 : -14, tilt = m === 'nervous' ? 1 : m === 'smug' ? -1 : 0;
    for (const [ex, side] of [[-8, -1], [3, 1]]) {
      hx(0x3a2a24, ex, browY + (side < 0 ? tilt : 0), 3, 1);
      hx(0x3a2a24, ex + 3, browY + (side > 0 ? tilt : 0), 2, 1);
      if (blink || m === 'relieved') hx(0x6b4438, ex, -10, 5, 1);
      else {
        const h = m === 'shocked' ? 5 : m === 'smug' ? 2 : 3;
        hx(0xece6da, ex, -11, 5, h); hx(0x15171b, ex + 2 + look, -11, m === 'shocked' ? 1 : 2, h);
      }
    }
    if (m === 'shocked') hx(0x3b1d1d, -3, -3, 6, 5);
    else if (m === 'smug') { hx(0x7a4a40, -4, -1, 7, 1); hx(0x7a4a40, 3, -2, 2, 1); }
    else if (m === 'relieved') { hx(0x7a4a40, -3, 0, 6, 1); hx(0x7a4a40, -5, -1, 2, 1); hx(0x7a4a40, 3, -1, 2, 1); }
    else hx(0x7a4a40, -4, -1, 8, 1);
    if (m === 'nervous') hx(0x9fd4ff, 9, -18 + Math.floor((s * 6) % 8), 2, 3); // mồ hôi
    // Restraint: đai ngực, đai bụng, khóa cổ tay (giật nhẹ khi hoảng), khóa chân
    r(0x15110e, -25, 22, 50, 5); r(0x15110e, -25, 34, 50, 4); r(0x8b8f93, -4, 21, 8, 7);
    const tug = (m === 'nervous' || m === 'shocked') && s % 1.3 < 0.2 ? -2 : 0;
    for (const x of [-32, 23]) { r(0xd1a387, x + 1, 44 + tug, 7, 6); r(0x8b8f93, x, 40, 9, 4); }
    for (const x of [-18, 8]) { r(seat.shirt, x, 46, 10, 20); r(0x8b8f93, x - 1, 58, 12, 4); }
  }
}
