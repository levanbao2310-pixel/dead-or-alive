// Client chỉ gửi ý định và hiển thị những gì server trả về.
const $ = (id) => document.getElementById(id);
export function openMenu(ui, table, runSolo) {
  const q = new URLSearchParams(location.search), menu = $('menu');
  if (q.has('players')) return runSolo(ui, table);
  menu.hidden = false;
  menu.innerHTML = `<h2>Dead or Alive</h2><input id="nick" maxlength="12" placeholder="Biệt danh">
    <input id="code" maxlength="8" placeholder="Mã phòng: LVB-1230" value="${(q.get('room') || '').replace(/[^a-z0-9-]/gi, '')}">
    <button id="create">Tạo phòng</button><button id="join">Vào phòng</button><button id="solo">Chơi với NPC</button><p id="err"></p>`;
  $('solo').onclick = () => { window.io && socket?.disconnect(); menu.hidden = true; runSolo(ui, table); };
  const socket = window.io?.();
  if (!socket) { $('err').textContent = 'Chưa có Socket.IO: chạy npm install.'; return; }


  let me, loop, end, names = {}, map = {}, seats = 4;
  const local = (id) => map[id] ?? id;
  const relabel = (players) => { // mình ngồi ở camera, người khác vào các ghế đối diện
    const ids = { 2: ['far'], 3: ['left', 'right'], 4: ['left', 'far', 'right'] }[players.length];
    let i = 0; map = {}; names = {}; seats = players.length;
    players.forEach((p) => { map[p.id] = p.id === me ? 'me' : ids[i++]; names[map[p.id]] = p.name; });
  };
  const list = (players) => players.map((p) => ({ ...p, id: local(p.id) })).sort((a, b) => (b.id === 'me') - (a.id === 'me'));
  const keys = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [local(k), v]));
  const leave = () => { socket.emit('leave'); sessionStorage.removeItem('doa'); location.href = location.pathname; };
  $('create').onclick = () => socket.emit('create', $('nick').value);
  $('join').onclick = () => socket.emit('join', { code: $('code').value.trim(), name: $('nick').value });
  ui.onExit(leave);
  socket.on('connect', () => { const s = sessionStorage.getItem('doa'); if (s) socket.emit('resume', JSON.parse(s)); });
  socket.on('joined', (d) => { me = d.you; sessionStorage.setItem('doa', JSON.stringify(d)); });
  socket.on('err', (m) => { if (m.startsWith('Phiên')) sessionStorage.removeItem('doa'); if ($('err')) $('err').textContent = m; else ui.say(m); });
  socket.on('lobby', (l) => {
    clearInterval(loop); menu.hidden = false;
    const host = l.host === me, link = `${location.origin}${location.pathname}?room=${l.code}`;
    menu.innerHTML = `<h2>Phòng ${l.code}</h2><button id="cc">Sao chép mã</button><button id="cl">Sao chép đường dẫn</button>
      <ul>${l.players.map((p) => `<li>${p.name} — ${!p.connected ? 'MẤT KẾT NỐI' : p.id === l.host ? 'CHỦ PHÒNG' : p.ready ? 'SẴN SÀNG' : 'chưa sẵn sàng'}</li>`).join('')}</ul>
      ${host ? `<label>Số NPC <select id="npc">${[...Array(5 - l.players.length)].map((_, i) => `<option ${i === l.npc ? 'selected' : ''}>${i}</option>`).join('')}</select></label><button id="go">Bắt đầu</button>` : `<p>Số NPC: ${l.npc}</p><button id="rd">Sẵn sàng</button>`}
      <button id="out">Rời phòng</button><p id="err"></p>`;
    const copy = (t) => () => { navigator.clipboard?.writeText(t); $('err').textContent = t; };
    $('cc').onclick = copy(l.code); $('cl').onclick = copy(link); $('out').onclick = leave;
    if (host) { $('npc').onchange = (e) => socket.emit('npc', Number(e.target.value)); $('go').onclick = () => socket.emit('start'); }
    else $('rd').onclick = () => socket.emit('ready');
  });
  let locked = [];
  const screens = () => { table.seats(seats, names); table.screens(Object.fromEntries(locked.map((id) => [local(id), '✓']))); };
  socket.on('round', (r) => {
    relabel(r.players); menu.hidden = true; $('result').hidden = true; table.reset();
    const players = list(r.players), alive = players.filter((p) => p.alive);
    ui.round(r.round, alive.length); ui.scores(players); locked = r.locked;
    table.seats(seats, names);
    setTimeout(() => table.eliminate(players.filter((p) => !p.alive && p.id !== 'me').map((p) => p.id), true), 100);
    ui.selection.submit = (v) => { socket.emit('submit', v); return true; };
    if (r.mine !== null) ui.selection.lock(`Đã xác nhận số ${r.mine}.`);
    else if (!r.open || !alive.some((p) => p.id === 'me')) ui.selection.lock('Đang chờ.');
    end = Date.now() + r.endsIn; clearInterval(loop); if (r.hurry) ui.hurry();
    const tick = () => { const left = Math.max(0, Math.ceil((end - Date.now()) / 1000)); ui.timer(left); if (left) screens(); else ui.selection.lock('Đã hết giờ.'); };
    loop = setInterval(tick, 200); tick();
  });
  socket.on('locked', (ids) => { locked = ids; });
  socket.on('hurry', (ms) => { end = Date.now() + ms; ui.hurry(); ui.timer(Math.ceil(ms / 1000)); });
  socket.on('result', async (d) => {
    clearInterval(loop); ui.timer(0);
    const before = list(d.before), choices = keys(d.choices);
    const result = { ...d.result, players: list(d.result.players), distance: keys(d.result.distance), winners: d.result.winners.map(local), eliminated: d.result.eliminated.map(local) };
    table.screens(choices); table.react(result);
    await new Promise((ok) => setTimeout(ok, ui.hurried ? 800 : 2000));
    if (result.eliminated.length) await table.eliminate(result.eliminated);
    const out = !result.players[0].alive;
    ui.scores(result.players); ui.addHistory(d.round, before, choices, result);
    ui.result(before, choices, result, d.over || out, { next: () => {}, newMatch: leave, exit: leave });
  });
}
