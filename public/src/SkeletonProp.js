// Ghế trống có mô hình bộ xương: chỉ để trang trí, không tính là người chơi.
export default function drawSkeleton(scene, x, y) {
  const g = scene.add.graphics({ x, y }).setDepth(2);
  const r = (c, a, b, w, h) => g.fillStyle(c).fillRect(a, b, w, h);
  r(0x2b2421, -35, -4, 70, 70); r(0x473a32, -39, -8, 8, 76); r(0x473a32, 31, -8, 8, 76);
  const B = 0xcfc8b4, D = 0x17130f;
  r(B, -11, -22, 22, 20); r(B, -7, -2, 14, 8); r(D, -8, -14, 6, 7); r(D, 2, -14, 6, 7); r(D, -1, -5, 2, 3);
  for (let i = -5; i <= 3; i += 4) r(D, i, 2, 1, 4);
  r(B, -2, 6, 4, 40); r(B, -22, 9, 44, 3);
  for (let i = 0; i < 4; i++) r(B, -16 + i, 16 + i * 6, 32 - i * 2, 2);
  for (const s of [-22, 19]) { r(B, s, 12, 3, 18); r(B, s + (s < 0 ? -4 : 4), 29, 3, 16); r(B, s + (s < 0 ? -6 : 3), 44, 7, 4); }
  r(B, -15, 44, 30, 5);
}
