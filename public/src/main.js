import GameUI from './GameUI.js';
import { runMatch } from './match.js';
import { openMenu } from './MultiplayerClient.js';
let game;
if (window.Phaser) {
  const { default: RoomScene } = await import('./RoomScene.js');
  game = window.game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: 480, height: 270, pixelArt: true,
    backgroundColor: '#07080a', scene: [RoomScene],
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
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

// Chừa chỗ cho thanh trên và máy chọn số để không che phòng chơi (xoay ngang: máy nằm ở góc).
const fit = () => {
  const root = document.documentElement.style, side = matchMedia('(orientation:landscape) and (max-height:600px)').matches;
  root.setProperty('--top', `${document.getElementById('top').offsetHeight}px`);
  root.setProperty('--bot', side ? '0px' : `${document.getElementById('pick').offsetHeight + 24}px`);
  requestAnimationFrame(() => game?.scale.refresh());
};
const watch = new ResizeObserver(fit);
['top', 'pick'].forEach((id) => watch.observe(document.getElementById(id)));
addEventListener('resize', fit);

// Nút bật/tắt hiệu ứng; trình duyệt chỉ cho phát âm thanh sau một thao tác của người chơi.
let audio;
addEventListener('pointerdown', () => { audio ??= new AudioContext(); audio.resume(); if (room()?.fx) room().fx.audio = audio; });
const toggle = document.getElementById('fx');
toggle.onclick = () => { const fx = room()?.fx; if (!fx) return; fx.enabled = !fx.enabled; toggle.textContent = `Hiệu ứng: ${fx.enabled ? 'Bật' : 'Tắt'}`; };
