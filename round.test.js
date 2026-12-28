import test from 'node:test';
import assert from 'node:assert/strict';
import RoundManager from '../public/src/RoundManager.js';
import { createState } from '../public/src/GameState.js';
test('chỉ nhận một lựa chọn', () => {
  const r = new RoundManager(createState(4)); r.start(0);
  assert.equal(r.submit(20), true); assert.equal(r.submit(30), false);
  assert.equal(r.resolve().choices.me, 20); assert.equal(r.resolve(), null); assert.equal(r.submit(1), false);
});
test('trận 2–4 người luôn kết thúc, NPC chọn hợp lệ', () => {
  for (const n of [2, 3, 4]) for (let i = 0; i < 50; i++) {
    const r = new RoundManager(createState(n)); let out, k = 0;
    do { r.start(0); r.submit(Math.floor(Math.random() * 71)); out = r.resolve();
      assert.ok(Object.values(out.choices).every((c) => Number.isInteger(c) && c >= 0 && c <= 70));
    } while (!out.over && ++k < 500);
    assert.ok(out.over);
  }
});
