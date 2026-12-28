import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreRound } from '../public/src/ScoreSystem.js';
const P = (n, score = 0) => [...'abcd'].slice(0, n).map((id) => ({ id, score, alive: true }));
const run = (c, n = Object.keys(c).length) => scoreRound(P(n), c);

test('mục tiêu theo N', () => {
  assert.equal(run({ a: 40, b: 60 }).target, 40);
  assert.equal(run({ a: 40, b: 50, c: 60 }).target, 40);
  assert.equal(run({ a: 35, b: 45, c: 55, d: 65 }).target, 40);
});
test('không chọn: -1, ngoài N và S', () => {
  const r = run({ a: 10, b: 30 }, 3);
  assert.equal(r.N, 2); assert.equal(r.S, 40); assert.equal(r.players[2].delta, -1);
});
test('chỉ một người chọn thì thắng; không ai chọn thì tất cả thua', () => {
  assert.deepEqual(run({ a: 50 }, 3).winners, ['a']);
  assert.deepEqual(run({}, 3).winners, []);
});
test('số trùng bị vô hiệu, cùng chọn 0 đều thua', () => {
  assert.deepEqual(run({ a: 0, b: 0, c: 0 }).winners, []);
  assert.deepEqual(run({ a: 0, b: 0, c: 30 }).winners, ['c']);
});
test('còn 2 người: 70 thắng 0, còn lại theo mục tiêu', () => {
  assert.deepEqual(run({ a: 0, b: 70 }).winners, ['b']);
  assert.deepEqual(run({ a: 1, b: 70 }).winners, ['a']);
  assert.deepEqual(run({ a: 0, b: 1 }).winners, ['a']);
});
test('loại ở -7, người đã loại không đổi điểm', () => {
  const r = scoreRound([...P(2, -6), { id: 'x', score: -7, alive: false }], { a: 10, b: 50 });
  assert.deepEqual(r.eliminated, ['b']); assert.equal(r.players[2].score, -7);
});
test('từ chối số không hợp lệ', () => {
  assert.equal(run({ a: 71, b: 2.5, c: 20 }).N, 1);
});
