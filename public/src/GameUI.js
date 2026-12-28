// Giao diện thuần hiển thị: nhận dữ liệu, không tự tính điểm.
import NumberSelection from './NumberSelection.js';
const $ = (id) => document.getElementById(id);
const status = (p) => (p.alive ? 'Còn sống' : 'Đã bị loại');

export default class GameUI {
  constructor() {
    this.selection = new NumberSelection($('pick'));
    $('quit').onclick = () => this.exitHandler();
    $('toggle').onclick = () => { $('history').hidden = !$('history').hidden; };
  }
  onSubmit(fn) { this.selection.submit = fn; }
  onExit(fn) { this.exitHandler = fn; }
  say(text) { $('say').textContent = `Quản trò: ${text}`; }
  clear() { $('log').innerHTML = ''; $('result').hidden = true; }
  exit(newMatch) {
    $('cd').hidden = true; this.selection.lock('Đã thoát.');
    $('result').innerHTML = '<h2>Bạn đã thoát trò chơi</h2><button id="again">Ván mới</button>';
    $('result').hidden = false; $('again').onclick = newMatch;
  }
  round(n, count) {
    this.hurried = false; $('cd').hidden = true; this.selection.reset(); this.say(`Vòng ${n} bắt đầu. Hãy chọn số.`); $('round').textContent = `Vòng ${n}`; $('count').textContent = `${count} người chơi`; $('target').textContent = 'Mục tiêu: trung bình × 0.8'; }
  timer(sec) { $('timer').textContent = sec; $('timer').classList.toggle('low', sec <= 10);
    $('cd').hidden = !(this.hurried && sec > 0); $('cdn').textContent = sec; }
  hurry() { this.hurried = true; this.say('Tất cả đã chọn. Công bố sau 3 giây.'); }
  scores(players) {
    $('scores').innerHTML = players.map((p) => `<li class="${p.alive ? '' : 'out'}"><span>${p.name}</span><b>${p.score}</b><small>${status(p)}</small></li>`).join('');
  }
  addHistory(n, players, choices, r) {
    const line = players.filter((p) => p.alive).map((p) => `${p.name}: ${choices[p.id] ?? '—'}`).join(', ');
    $('log').insertAdjacentHTML('afterbegin', `<li>Vòng ${n}, mục tiêu ${r.target?.toFixed(2) ?? '—'}. ${line}</li>`);
  }
  result(players, choices, r, over, actions) {
    const name = (id) => players.find((p) => p.id === id).name;
    const T = r.target?.toFixed(2) ?? '—';
    $('target').textContent = `Mục tiêu: ${T}`;
    const rows = r.players.filter((p, i) => players[i].alive).map((p) => `<tr class="${r.winners.includes(p.id) ? 'win' : ''}">
      <td>${p.name}</td><td>${choices[p.id] ?? 'không chọn'}</td>
      <td>${p.id in r.distance ? (r.distance[p.id] / (5 * r.N)).toFixed(2) : '—'}</td>
      <td>${p.delta > 0 ? '+1' : '-1'}</td><td>${p.score}</td></tr>`).join('');
    const who = r.winners.length ? `Thắng: ${r.winners.map(name).join(', ')}` : 'Không ai thắng';
    const out = r.eliminated.length ? `<p class="bad">Bị loại: ${r.eliminated.map(name).join(', ')}</p>` : '';
    $('result').innerHTML = `<h2>${who}</h2><p>${r.N} người đã chọn, tổng ${r.S}, mục tiêu ${T}${r.rule === '70-beats-0' ? ' (luật 70 thắng 0)' : ''}</p>
      <table><tr><th>Người chơi</th><th>Số</th><th>Khoảng cách</th><th>Điểm vòng</th><th>Tổng</th></tr>${rows}</table>${out}
      ${!r.players[0].alive ? '<h2 class="bad">Bạn đã bị loại</h2>' : over ? '<h2>Bạn là người sống sót</h2>' : ''}
      ${over ? '<button id="again">Ván mới</button> <button id="leave">Thoát trò chơi</button>' : '<button id="next">Vòng tiếp theo</button>'}`;
    $('result').hidden = false;
    const on = (id, fn) => { if ($(id)) $(id).onclick = () => { $('result').hidden = true; fn(); }; };
    on('next', actions.next); on('again', actions.newMatch); on('leave', actions.exit);
  }
}
