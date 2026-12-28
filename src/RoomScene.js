import { SEATS, occupied } from './layout.js';
import Character, { MOODS } from './CharacterSystem.js';
import GameMaster from './GameMaster.js';
import CameraController from './CameraController.js';
import Cauldron from './Cauldron.js';
import drawSkeleton from './SkeletonProp.js';
import ExecutionAnimation from './ExecutionAnimation.js';

export default class RoomScene extends Phaser.Scene {
  constructor() { super('room'); }
  create() {
    const q = this.sys?.settings.data?.players ?? Number(new URLSearchParams(location.search).get('players'));
    this.playerCount = [2, 3, 4].includes(q) ? q : 4;
    this.cameraCtl = new CameraController(this);
    this.drawRoom();
    // Giữ phòng ở giữa khi khung hình nở theo kích thước màn hình
    const center = () => this.cameras.main.centerOn(240, 135);
    this.scale.on('resize', center); this.events.once('shutdown', () => this.scale.off('resize', center)); center();
    this.actors = occupied(this.playerCount).map((k, i) => new Character(this, SEATS[k], i));
    this.gm = new GameMaster(this);
    this.cauldrons = [...Object.values(SEATS).map((s) => new Cauldron(this, s.x, s.y - (s.y > 100 ? 72 : 58))),
      ...[new Cauldron(this, 325, 46)]]; // chảo của người chơi, ở mép trên tầm nhìn
    // chỉ những ghế có người mới đốt lửa
    const keys = [...Object.keys(SEATS), 'me'];
    this.cauldrons.forEach((c, i) => { c.lit = keys[i] === 'me' || occupied(this.playerCount).includes(keys[i]); });
    this.drawHands();
    drawSkeleton(this, 325, 95);
    this.cauldronOf = Object.fromEntries(keys.map((k, i) => [k, this.cauldrons[i]]));
    this.cauldrons.forEach((c) => { c.used = c.lit; });
    this.fx = new ExecutionAnimation(this);
    // màn hình của NPC: ta nhìn thấy mặt sau, nơi hiện số đã chọn
    this.monitors = {};
    for (const id of occupied(this.playerCount)) {
      const { x, y } = SEATS[id], m = this.add.graphics().setDepth(6);
      m.fillStyle(0x50565e).fillRect(x - 23, y + 24, 46, 30).fillStyle(0x0c1a16).fillRect(x - 20, y + 27, 40, 24);
      m.fillStyle(0x33373d).fillRect(x - 4, y + 54, 8, 5).fillRect(x - 12, y + 59, 24, 3);
      this.monitors[id] = this.add.text(x, y + 39, '…', { fontFamily: 'monospace', fontSize: '16px', color: '#7dffb0' }).setOrigin(0.5).setDepth(6);
    }
    // Phím thử Phase 2: 1–5 đổi biểu cảm tất cả NPC
    this.input?.keyboard.on('keydown', (e) => {
      const mood = MOODS[Number(e.key) - 1];
      if (mood) this.actors.forEach((a) => a.setExpression(mood));
    });
  }
  drawRoom() {
    const g = this.add.graphics();
    g.fillStyle(0x12161a).fillRect(-720, -600, 1920, 780);
    for (let y = -594; y < 180; y += 18)
      for (let x = -720 + ((y / 18) % 2 ? -20 : 0); x < 1200; x += 40) g.fillStyle(0x192025).fillRect(x + 1, y + 1, 38, 16);
    g.fillStyle(0x0b0c0e).fillRect(-720, 180, 1920, 700);
    for (const s of Object.values(SEATS)) { // ghế (luôn đủ, kể cả ghế trống)
      g.fillStyle(0x2b2421).fillRect(s.x - 35, s.y - 4, 70, 70);
      g.fillStyle(0x473a32).fillRect(s.x - 39, s.y - 8, 8, 76).fillRect(s.x + 31, s.y - 8, 8, 76);
    }
    const t = this.add.graphics().setDepth(3); // bàn vành tròn, giữa trống cho Game Master
    t.fillStyle(0x21160f).fillEllipse(240, 204, 440, 122);
    t.fillStyle(0x4a3122).fillEllipse(240, 196, 440, 120);
    t.lineStyle(2, 0x7a5638).strokeEllipse(240, 196, 420, 108);
    t.fillStyle(0x0b0c0e).fillEllipse(240, 196, 200, 68);
    t.lineStyle(3, 0x7a5638).strokeEllipse(240, 196, 200, 68);
    // ánh sáng tập trung vào Game Master
    const light = this.add.graphics().setDepth(5).setBlendMode(Phaser.BlendModes.ADD);
    for (let i = 0; i < 4; i++) light.fillStyle(0xffe7b0, 0.022).fillTriangle(240, 0, 180 - i * 12, 205, 300 + i * 12, 205);
    light.fillStyle(0xffe7b0, 0.07).fillEllipse(240, 204, 150, 34);
  }
  drawHands() {
    const g = this.add.graphics().setDepth(8);
    for (const [x, d] of [[92, 1], [388, -1]]) {
      g.fillStyle(0x2b2421).fillRect(x - 36, 248, 72, 22);
      g.fillStyle(0x222b35).fillRect(x - 20, 250, 40, 20);
      g.fillStyle(0xc4967b).fillRect(x - 16, 228, 32, 24);
      for (let f = 0; f < 4; f++) g.fillRect(x - 16 + f * 8, 218 + (f % 3 ? 0 : 4), 7, 12);
      g.fillRect(x + d * 16 - 4, 236, 8, 14);
      g.fillStyle(0x7c8288).fillRect(x - 24, 250, 48, 8);
      g.fillStyle(0xc7ccd0).fillRect(x - 3, 251, 6, 5);
    }
  }
  setScreens(values) {
    for (const [id, text] of Object.entries(this.monitors ?? {})) text.setText(String(values[id] ?? '…'));
  }
  update(t) {
    this.actors.forEach((a) => a.update(t));
    this.gm.update(t);
    this.cauldrons.forEach((c) => c.update(t));
    this.fx.update();
  }
}
