import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import RoomManager from '../RoomManager.js';
const client = () => { const log = {}; const send = (e, d) => { log[e] = structuredClone(d); }; return { log, send }; };
test('phòng 2 người: sẵn sàng, gửi một lần, reconnect, kết quả giống nhau', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const m = new RoomManager(), a = client(), b = client();
  const A = m.create('An<b>', a.send), B = m.join(A.room.code, 'Bình', b.send);
  m.start(A); assert.equal(A.room.phase, 'lobby');
  m.ready(B); m.start(A); assert.equal(A.room.phase, 'choosing');
  assert.equal(m.join(A.room.code, 'C', client().send), null);
  assert.equal(m.submit(A, 10), true); assert.equal(m.submit(A, 11), false);
  assert.equal(b.log.round.mine, null);
  m.disconnect(B); const b2 = client(), B2 = m.resume(A.room.code, b.log.joined.token, b2.send);
  m.submit(B2, 50); mock.timers.tick(35000);
  assert.deepEqual(a.log.result, b2.log.result); assert.equal(a.log.result.result.target, 24);
  assert.equal(A.p.name, 'Anb');
  mock.timers.reset();
});
