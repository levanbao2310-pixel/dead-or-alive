// Ô chọn số: chỉ số nguyên 0–70, xác nhận một lần duy nhất mỗi vòng.
export default class NumberSelection {
  constructor(el) {
    el.innerHTML = `<p id="say"></p><label for="num">Số (0–70)</label>
      <input id="num" inputmode="numeric" maxlength="2" autocomplete="off">
      <button id="ok">Xác nhận</button><p id="msg" aria-live="polite"></p>`;
    this.input = el.querySelector('#num'); this.button = el.querySelector('#ok'); this.msg = el.querySelector('#msg');
    this.value = null;
    this.button.onclick = () => this.confirm();
    this.input.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') this.confirm(); };
  }
  confirm() {
    if (this.input.disabled) return;
    const raw = this.input.value.trim();
    if (!/^\d{1,2}$/.test(raw) || Number(raw) > 70) { this.msg.textContent = 'Nhập số nguyên từ 0 đến 70.'; return; }
    const value = Number(raw);
    if (!this.submit(value)) return;
    this.value = value;
    this.lock(`Đã xác nhận số ${this.value}. Chờ hết giờ.`);
  }
  lock(text) { this.input.disabled = this.button.disabled = true; this.msg.textContent = text; }
  reset() { this.value = null; this.input.value = ''; this.input.disabled = this.button.disabled = false; this.msg.textContent = ''; }
}
