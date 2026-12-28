import GameUI from './GameUI.js';
import { runMatch } from './match.js';
import { openMenu } from './MultiplayerClient.js';
let game;
if (window.Phaser) {
  const { default: RoomScene } = await import('./RoomScene.js');
  game = window.game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: 480, height: 270, pixelArt: true,
    backgroundColor: '#07080a', scene: [RoomScene],
    scale: { mode: Phaser.Scale.EXPAND },
  });
}
const room = () => game?.scene.getScene('room');
const table = {
  screens: (values) => room()?.setScreens?.(values),
  react: (r) => {
    room()?.actors?.forEach((a) => {
      const id = a.seat.id;
      a.setExpression(r.winners.includes(id) ? 'smug' : 'shocked', 6000);
    });
  },
  eliminate: (ids, quiet) => (quiet ? room()?.fx?.aftermath(ids) : room()?.fx?.play(ids)),
  stopFx: () => room()?.fx?.finish(),
  reset: () => room()?.fx?.reset(),
  seats: (n, names) => {
    const s = room(); if (!s?.actors) return;
    if (s.playerCount !== n) { s.playerCount = n; s.scene.restart({ players: n }); return; }
    s.actors?.forEach((a) => a.label.setText(names[a.seat.id] ?? a.seat.name));
  },
};
openMenu(new GameUI(), table, runMatch);

// Phòng chơi phủ kín màn hình; chỉ cần biết chiều cao thanh trên để đặt bảng lịch sử.
const bar = document.getElementById('top');
new ResizeObserver(() => document.documentElement.style.setProperty('--top', `${bar.offsetHeight}px`)).observe(bar);

const full = document.getElementById('full'), el = document.documentElement;
const enter = el.requestFullscreen ?? el.webkitRequestFullscreen;
full.hidden = !enter;
full.onclick = () => {
  if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
  else Promise.resolve(enter.call(el)).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
};
