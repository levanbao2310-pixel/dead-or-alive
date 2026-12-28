// Máy trạng thái của một trận, không đụng tới DOM.
import { scoreRound } from './ScoreSystem.js';
import { chooseNumber } from './NPCController.js';
export default class RoundManager {
  constructor(state, { seconds = 35, level = 'normal' } = {}) { Object.assign(this, { state, seconds, level, phase: 'idle' }); }
  start(now) {
    const s = this.state, alive = s.players.filter((p) => p.alive);
    s.round++; this.phase = 'choosing'; this.end = now + this.seconds * 1000; this.mine = null;
    this.npc = alive.filter((p) => p.id !== 'me').map((p) => ({ id: p.id,
      value: chooseNumber(p.id, s.history, alive, this.level), at: now + this.seconds * 1000 * (0.15 + Math.random() * 0.55) }));
  }
  submit(value) {
    if (this.phase !== 'choosing' || this.mine !== null || !this.state.players[0].alive) return false;
    if (!Number.isInteger(value) || value < 0 || value > 70) return false;
    this.mine = value; return true;
  }
  timeLeft(now) { return Math.max(0, Math.ceil((this.end - now) / 1000)); }
  locked(now) { return this.npc.filter((n) => now >= n.at).map((n) => n.id); }
  hurry(now) { // trả về true đúng một lần, khi mọi người còn sống đã chọn
    const meDone = this.mine !== null || !this.state.players[0].alive;
    if (this.phase !== 'choosing' || this.hurried === this.state.round || !meDone || this.locked(now).length < this.npc.length) return false;
    this.hurried = this.state.round; this.end = Math.min(this.end, now + 3000); return true;
  }
  resolve() {
    if (this.phase !== 'choosing') return null;
    this.phase = 'result';
    const s = this.state, before = s.players;
    const choices = Object.fromEntries(this.npc.map((n) => [n.id, n.value]));
    if (this.mine !== null) choices.me = this.mine;
    const result = scoreRound(before, choices);
    s.players = result.players; s.history.push({ choices, target: result.target });
    const over = !s.players[0].alive || s.players.filter((p) => p.alive).length < 2;
    return { before, choices, result, over };
  }
}
