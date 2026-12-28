// Tính điểm thuần logic (server sẽ import lại ở Phase 6).
export const ELIMINATE_AT = -7;
const valid = (c) => Number.isInteger(c) && c >= 0 && c <= 70;

/** players: [{id, score, alive}], choices: {id: số}. Không sửa dữ liệu đầu vào. */
export function scoreRound(players, choices) {
  const active = players.filter((p) => p.alive);
  if (active.length < 2 || active.length > 4) throw new Error('Cần 2–4 người còn sống');
  const sent = active.filter((p) => valid(choices[p.id])); // không chọn: ngoài N và S
  const N = sent.length, S = sent.reduce((a, p) => a + choices[p.id], 0);
  const count = {};
  sent.forEach((p) => { count[choices[p.id]] = (count[choices[p.id]] || 0) + 1; });
  const eligible = sent.filter((p) => count[choices[p.id]] === 1); // số trùng: vô hiệu
  const distance = {}; // D = |5N·c − 4S|; khoảng cách thật = D / (5N)
  sent.forEach((p) => { distance[p.id] = Math.abs(5 * N * choices[p.id] - 4 * S); });

  let winners = [], rule = 'target';
  const zero = eligible.find((p) => choices[p.id] === 0);
  const top = eligible.find((p) => choices[p.id] === 70);
  if (active.length === 2 && N === 2 && zero && top) { winners = [top.id]; rule = '70-beats-0'; }
  else if (eligible.length) {
    const min = Math.min(...eligible.map((p) => distance[p.id]));
    winners = eligible.filter((p) => distance[p.id] === min).map((p) => p.id);
  } else rule = 'no-winner';

  const next = players.map((p) => {
    if (!p.alive) return { ...p, delta: 0 };
    const delta = winners.includes(p.id) ? 1 : -1;
    const score = p.score + delta;
    return { ...p, delta, score, alive: score > ELIMINATE_AT };
  });
  return { N, S, target: N ? (4 * S) / (5 * N) : null, distance, winners, rule, players: next,
    eliminated: next.filter((p, i) => players[i].alive && !p.alive).map((p) => p.id) };
}
