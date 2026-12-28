# Dead or Alive: King of Diamonds (Phase 6)
Cần Node.js 18+ và Internet (Phaser tải từ CDN).

    npm install
    npm start

Mở http://localhost:3000/?players=2 (hoặc 3, 4).

Phím 1–5: thử biểu cảm NPC. Test luật điểm: `npm test`.

## Luật bổ sung
- Không chọn số: -1, không tính vào N và S.
- Hai người trở lên chọn trùng số: số đó không thể thắng (-1), vẫn tính vào N và S.
- Còn 2 người: nếu một chọn 0, một chọn 70 thì 70 thắng.

Thử nhanh: thêm `&time=10` vào địa chỉ. Độ khó NPC: `&level=easy|normal|hard`.
