// NPC chỉ thấy lịch sử các vòng đã công bố, không thấy lựa chọn vòng hiện tại.
const NOISE = { easy: 12, normal: 6, hard: 2 };
export function chooseNumber(id, history, alive, level = 'normal', rand = Math.random) {
  const noise = Math.round((rand() - 0.5) * (NOISE[level] ?? 6));
  const others = alive.filter((p) => p.id !== id);
  const past = (pid) => history.map((h) => h.choices[pid]).filter((c) => c !== undefined);
  let c;
  if (others.length === 1) { // đối đầu: số nhỏ thắng, riêng 70 thắng 0
    const h = past(others[0].id), zeros = h.filter((x) => x === 0).length / (h.length || 1);
    if (id === 'right') c = rand() < 0.2 ? 70 : rand() < 0.4 ? 0 : 1 + rand() * 25;
    else if (rand() < zeros) c = 70;
    else if (h.at(-1) === 70) c = 20 + noise;
    else c = id === 'far' && h.length ? h.at(-1) - 1 : 1 + rand() * 10;
  } else {
    const all = history.slice(-3).flatMap((h) => Object.values(h.choices));
    const mean = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 35;
    if (id === 'left') c = mean * 0.8 + noise;
    else if (id === 'far') { // dự đoán từng đối thủ rồi giải ra số tối ưu
      const sum = others.reduce((s, p) => { const h = past(p.id).slice(-2); return s + (h.length ? (h.reduce((a, b) => a + b, 0) / h.length) * 0.85 : 28); }, 0);
      c = (0.8 * sum) / (alive.length - 0.8) + noise;
    } else c = rand() < 0.1 ? 70 : mean * (0.3 + rand()) + noise;
  }
  return Math.max(0, Math.min(70, Math.round(c)));
}
