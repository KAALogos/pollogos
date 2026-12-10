(() => {
'use strict';
const KEY = 'pollogos-klucz';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const enc = window.PL_ENC;
async function derive(pass) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name: 'PBKDF2', salt: b64(enc.salt), iterations: enc.iter, hash: 'SHA-256'}, base, {name: 'AES-GCM', length: 256}, true, ['decrypt']);
}
async function open(key) {
  const buf = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b64(enc.iv)}, key, b64(enc.ct));
  const url = URL.createObjectURL(new Blob([buf], {type: 'text/javascript'}));
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const a = document.createElement('script'); a.src = 'app.js?v=7'; document.body.appendChild(a);
  document.body.classList.remove('locked');
}
async function saved() {
  const raw = localStorage.getItem(KEY); if (!raw) return false;
  try { const k = await crypto.subtle.importKey('raw', b64(raw), 'AES-GCM', true, ['decrypt']); await open(k); return true; }
  catch { localStorage.removeItem(KEY); return false; }
}
function form() {
  const app = document.getElementById('app');
  app.innerHTML = `<form class="gate" autocomplete="off">
    <div class="mark">Pol<span>LOGOS</span></div>
    <label for="pw">Hasło</label>
    <input id="pw" type="password" autocomplete="current-password" required>
    <button class="btn primary" type="submit">Wejdź</button>
    <p class="err" aria-live="polite"></p></form>`;
  const f = app.querySelector('form'), pw = f.querySelector('#pw'), err = f.querySelector('.err');
  pw.focus();
  f.onsubmit = async e => {
    e.preventDefault(); err.textContent = '';
    const btn = f.querySelector('button'); btn.disabled = true;
    try {
      const k = await derive(pw.value.trim());
      await open(k);
      const raw = new Uint8Array(await crypto.subtle.exportKey('raw', k));
      localStorage.setItem(KEY, btoa(String.fromCharCode(...raw)));
    } catch { err.textContent = 'Nieprawidłowe hasło.'; btn.disabled = false; pw.select(); }
  };
}
document.body.classList.add('locked');
saved().then(ok => ok || form());
})();
