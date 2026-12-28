// Nguồn dữ liệu chính thức của phòng. Không phụ thuộc Socket.IO nên test được.
import { randomInt, randomUUID } from 'node:crypto';
import { scoreRound } from './public/src/ScoreSystem.js';
import { chooseNumber } from './public/src/NPCController.js';
const NPC_IDS = ['left', 'far', 'right'];
const clean = (s) => String(s ?? '').replace(/[<>&"']/g, '').trim().slice(0, 12) || 'Ẩn danh';

// Cho phép gõ đủ "LVB-1230" hoặc chỉ 4 số.
const roomCode = (c) => { const s = String(c ?? '').trim().toUpperCase(); return /^\d{4}$/.test(s) ? `LVB-${s}` : s; };

export default class RoomManager {
  constructor({ seconds = 35, pause = 12, grace = 60 } = {}) { Object.assign(this, { seconds, pause, grace, rooms: new Map() }); }
  create(name, send) {
    let code;
    do code = `LVB-${String(randomInt(1000)).padStart(3, '0')}0`; while (this.rooms.has(code));
    this.rooms.set(code, { code, players: [], phase: 'lobby', npc: 0 });
    return this.join(code, name, send);
  }
  join(code, name, send) {
    const room = this.rooms.get(roomCode(code));
    const fail = (m) => { send('err', m); return null; };
    if (!room) return fail('Không tìm thấy phòng.');
    if (room.phase !== 'lobby') return fail('Trận đang diễn ra.');
    if (room.players.length >= 4) return fail('Phòng đã đủ 4 người.');
    const p = { id: randomUUID().slice(0, 8), token: randomUUID(), name: clean(name), ready: false, connected: true, send };
    room.players.push(p); room.npc = Math.min(room.npc, 4 - room.players.length);
    send('joined', { code: room.code, token: p.token, you: p.id });
    this.lobby(room); return { room, p };
  }
  resume(code, token, send) {
    const room = this.rooms.get(roomCode(code)), p = room?.players.find((x) => x.token === token);
    if (!p) { send('err', 'Phiên đã hết hạn.'); return null; }
    clearTimeout(p.drop); p.connected = true; p.send = send;
    send('joined', { code, token, you: p.id });
    if (room.phase === 'lobby') this.lobby(room); else send('round', this.snapshot(room, p));
    return { room, p };
  }
  cast(room, event, data) { room.players.forEach((p) => p.connected && p.send(event, data)); }
  lobby(room) {
    this.cast(room, 'lobby', { code: room.code, host: room.players[0]?.id, npc: room.npc,
      players: room.players.map(({ id, name, ready, connected }) => ({ id, name, ready, connected })) });
  }
  ready({ room, p }) { if (room.phase === 'lobby') { p.ready = !p.ready; this.lobby(room); } }
  setNpc({ room, p }, n) {
    if (room.phase !== 'lobby' || p !== room.players[0] || !Number.isInteger(n)) return;
    room.npc = Math.max(0, Math.min(n, 4 - room.players.length)); this.lobby(room);
  }
  start({ room, p }) {
    const others = room.players.slice(1);
    if (room.phase !== 'lobby' || p !== room.players[0]) return;
    if (room.players.length + room.npc < 2 || others.some((o) => !o.ready || !o.connected)) return p.send('err', 'Cần ít nhất 2 người và mọi người đã sẵn sàng.');
    room.table = [...room.players.map((x) => ({ id: x.id, name: x.name })), ...NPC_IDS.slice(0, room.npc).map((id) => ({ id: 'npc-' + id, name: 'NPC ' + id, npc: id }))]
      .map((x) => ({ ...x, score: 0, alive: true }));
    room.round = 0; room.history = []; this.next(room);
  }
  next(room) {
    const alive = room.table.filter((x) => x.alive);
    room.phase = 'choosing'; room.hurried = false; room.round++; room.choices = {}; room.end = Date.now() + this.seconds * 1000;
    // NPC chọn ngay lúc mở vòng, chỉ dựa trên lịch sử
    alive.filter((x) => x.npc).forEach((x) => { room.choices[x.id] = chooseNumber(x.npc, room.history, alive.map((a) => ({ id: a.npc ?? a.id }))); });
    room.players.forEach((p) => p.connected && p.send('round', this.snapshot(room, p)));
    room.timer = setTimeout(() => this.resolve(room), this.seconds * 1000);
  }
  snapshot(room, p) {
    return { round: room.round, players: room.table, endsIn: Math.max(0, room.end - Date.now()),
      mine: room.choices[p.id] ?? null, locked: Object.keys(room.choices), hurry: room.hurried, open: room.phase === 'choosing' };
  }
  submit({ room, p }, value) {
    const me = room.table?.find((x) => x.id === p.id);
    if (room.phase !== 'choosing' || !me?.alive || room.choices[p.id] !== undefined) return false;
    if (!Number.isInteger(value) || value < 0 || value > 70) return false;
    room.choices[p.id] = value; this.cast(room, 'locked', Object.keys(room.choices)); this.hurry(room); return true;
  }
  hurry(room) { // mọi người còn sống đã chọn: chỉ còn 3 giây
    if (room.phase !== 'choosing' || room.hurried || !room.table.every((x) => !x.alive || room.choices[x.id] !== undefined)) return;
    const ms = Math.min(3000, room.end - Date.now());
    room.hurried = true; room.end = Date.now() + ms;
    clearTimeout(room.timer); room.timer = setTimeout(() => this.resolve(room), ms);
    this.cast(room, 'hurry', ms);
  }
  resolve(room) {
    clearTimeout(room.timer);
    const before = room.table, result = scoreRound(before, room.choices);
    room.table = result.players; room.phase = 'result';
    // lịch sử dùng tên ghế của NPC để thuật toán đọc được
    room.history.push({ choices: Object.fromEntries(Object.entries(room.choices).map(([k, v]) => [k.replace('npc-', ''), v])), target: result.target });
    this.finishOrContinue(room, { round: room.round, before, choices: room.choices, result });
  }
  finishOrContinue(room, payload) {
    const alive = room.table.filter((x) => x.alive), over = alive.length < 2 || alive.every((x) => x.npc);
    if (payload) this.cast(room, 'result', { ...payload, over });
    if (!over) { room.timer = setTimeout(() => this.next(room), this.pause * 1000); return; }
    clearTimeout(room.timer); room.phase = 'lobby';
    room.players = room.players.filter((p) => p.connected);
    room.players.forEach((p) => { p.ready = false; });
    if (!room.players.length) this.rooms.delete(room.code);
  }
  disconnect({ room, p }) {
    p.connected = false;
    if (room.phase === 'lobby') this.lobby(room);
    p.drop = setTimeout(() => this.leave({ room, p }), this.grace * 1000);
  }
  leave({ room, p }) { // rời hẳn: đang đấu thì xử thua
    clearTimeout(p.drop);
    room.players = room.players.filter((x) => x !== p);
    const seat = room.table?.find((x) => x.id === p.id);
    if (!room.players.length) { clearTimeout(room.timer); this.rooms.delete(room.code); return; }
    if (room.phase === 'lobby') return this.lobby(room);
    if (seat?.alive) {
      seat.alive = false; delete room.choices[p.id];
      if (room.table.filter((x) => x.alive).length < 2) { this.finishOrContinue(room); this.cast(room, 'err', 'Trận kết thúc vì đối thủ đã rời.'); this.lobby(room); }
      else this.hurry(room);
    }
  }
}
