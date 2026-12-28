import RoundManager from './RoundManager.js';
import { createState } from './GameState.js';
export function runMatch(ui, table) {
  const q = new URLSearchParams(location.search);
  const count = [2, 3, 4].includes(Number(q.get('players'))) ? Number(q.get('players')) : 4;
  let state, rounds, loop, wait;
  let gen = 0;
  const stop = () => { gen++; clearInterval(loop); clearTimeout(wait); table.stopFx(); };
  const newMatch = () => {
    stop(); state = createState(count);
    rounds = new RoundManager(state, { seconds: Number(q.get('time')) || 35, level: q.get('level') || 'normal' });
    ui.clear(); table.reset(); next();
  };
  const exit = () => { stop(); rounds.phase = 'idle'; ui.exit(newMatch); };
  const next = () => {
    rounds.start(Date.now());
    ui.round(state.round, state.players.filter((p) => p.alive).length); ui.scores(state.players);
    table.screens({}); ui.timer(rounds.timeLeft(Date.now()));
    loop = setInterval(() => {
      const now = Date.now();
      if (rounds.hurry(now)) ui.hurry();
      const left = rounds.timeLeft(now);
      ui.timer(left);
      table.screens(Object.fromEntries(rounds.locked(now).map((id) => [id, '✓'])));
      if (left) return;
      stop(); ui.selection.lock('Đã hết giờ. Công bố!');
      const { before, choices, result, over } = rounds.resolve();
      table.screens(choices); table.react(result);
      ui.say(result.target === null ? 'Không ai chọn số.' : `Mục tiêu là ${result.target.toFixed(2)}.`);
      const run = gen;
      wait = setTimeout(async () => {
        if (result.eliminated.length) await table.eliminate(result.eliminated);
        if (run !== gen) return;
        ui.scores(state.players); ui.addHistory(state.round, before, choices, result);
        ui.result(before, choices, result, over, { next, newMatch, exit });
      }, ui.hurried ? 800 : 3000);
    }, 200);
  };
  ui.onSubmit((v) => rounds.submit(v));
  ui.onExit(exit);
  newMatch();
}
