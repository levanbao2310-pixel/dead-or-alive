import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import RoomManager from '../RoomManager.js';
import { scoreRound } from '../public/src/ScoreSystem.js';
const client = () => { const log = {}; return { log, send: (e, d) => { log[e] = structuredClone(d); } }; };
function setup(n) {
  const m = new RoomManager(), cs = Array.from({ length: n }, client);
  const hs = [m.create('p0', cs[0].send)];
  for (let i = 1; i < n; i++) { hs.push(m.join(hs[0].room.code, 'p' + i, cs[i].send)); m.ready(hs[i]); }
  m.start(hs[0]); return { m, cs, hs, room: hs[0].room };
}
test('đồng hạng chiến thắng đều +1', () => {
  const players = [...'abcd'].map((id) => ({ id, score: 0, alive: true }));
  const r = scoreRound(players, { a: 10, b: 20, c: 5, d: 40 });
  assert.equal(r.target, 15); assert.deepEqual(r.winners, ['a', 'b']);
  assert.deepEqual(r.players.map((p) => p.score), [1, 1, -1, -1]);
});
for (const n of [2, 3, 4]) test(`phòng ${n} người chơi đến hết: đồng bộ, loại ở -7`, () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const { m, cs, hs, room } = setup(n);
  for (let k = 0; k < 100 && room.phase === 'choosing'; k++) {
    const before = room.table;
    hs.forEach((h, i) => { if (before[i].alive) { assert.equal(m.submit(h, 10 + i), true); assert.equal(m.submit(h, 60), false); }
      else assert.equal(m.submit(h, 5), false); });
    mock.timers.tick(34999); assert.equal(room.phase, 'choosing'); mock.timers.tick(1);
    cs.forEach((c) => assert.deepEqual(c.log.result, cs[0].log.result));
    room.table.forEach((p) => assert.equal(p.alive, p.score > -7));
    mock.timers.tick(12000);
  }
  assert.equal(room.phase, 'lobby'); assert.equal(room.table.filter((p) => p.alive).length, 1);
  mock.timers.reset();
});
test('reconnect giữ điểm và lựa chọn; rời trận thì xử thua', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const { m, cs, hs, room } = setup(3);
  m.submit(hs[0], 1); m.submit(hs[1], 30); m.submit(hs[2], 60); mock.timers.tick(35000); mock.timers.tick(12000);
  m.submit(hs[1], 22); m.disconnect(hs[1]);
  const c = client(); m.resume(room.code, cs[1].log.joined.token, c.send);
  assert.equal(c.log.round.mine, 22); assert.equal(c.log.round.players[1].score, 1);
  m.disconnect(hs[2]); mock.timers.tick(60000);
  assert.equal(room.players.length, 2);
  mock.timers.reset();
});
