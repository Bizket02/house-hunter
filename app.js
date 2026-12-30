// app.js: turns the page into an app. Keeps every file on the phone, swaps in new versions between visits, and starts the game.
const $ = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const app = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, mobile = ios || /Android/.test(navigator.userAgent);
let tag = null, gone = 0; const say = (t, end) => { if (document.getElementById('invite')) return; if (!tag) { tag = $('div'); tag.id = 'pill'; tag.setAttribute('role', 'status'); document.body.append(tag); } tag.textContent = t; clearTimeout(gone); if (end) gone = setTimeout(() => { tag?.remove(); tag = null; }, end); };
let prompt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });

async function keep() { if (!('serviceWorker' in navigator)) return; const sw = navigator.serviceWorker, first = !sw.controller;
  sw.addEventListener('message', e => { const d = e.data || {}; if (!first) return; if (d.t === 'got') say(`Saving the game to your phone ${Math.round(d.n / d.of * 100)}%`); if (d.t === 'done') say('Saved to your phone. It works without internet now.', 7000); if (d.t === 'fail') say('Could not finish saving to your phone. Open it again with internet.', 8000); });
  try { const old = await sw.getRegistration(); if (old?.waiting && sw.controller) { /* a new version came down last time: change over before anything starts */ await new Promise(ok => { sw.addEventListener('controllerchange', () => location.reload(), { once: true }); old.waiting.postMessage('go'); setTimeout(ok, 4000); }); }
    await sw.register('./sw.js', { updateViaCache: 'none' }); } catch { }
  navigator.storage?.persist?.().catch(() => { }); }

function invite() { return new Promise(async play => { const { logo } = await import('./art.js'); const box = $('div'); box.id = 'invite'; const board = $('div', 'bd'); board.innerHTML = logo(); const card = $('div', 'cd'); card.append($('h2', '', 'Put it on your Home Screen'));
  const ol = $('ol'); for (const s of ios ? ['Tap the Share button in your browser.', 'Tap Add to Home Screen, then Add.', 'Open House Hunter from its new icon.'] : ['Open your browser menu.', 'Tap Add to Home screen or Install app.', 'Open House Hunter from its new icon.']) ol.append($('li', '', s)); card.append(ol, $('p', '', 'Stay online the first time you open the icon. After that it works without internet.'));
  if (!ios) { const b = $('button', 'red', 'Install'); b.hidden = !prompt; addEventListener('beforeinstallprompt', () => b.hidden = false); b.onclick = async () => { const p = prompt; if (!p) return; prompt = null; b.hidden = true; await p.prompt(); }; card.append(b); }
  const s = $('button', 'plain', 'Play in the browser instead'); s.onclick = () => { box.remove(); play(); }; card.append(s); box.append(board, card); document.body.append(box); tag?.remove(); tag = null; }); }

const saving = keep(); if (navigator.serviceWorker?.controller) await saving;
if (!app && mobile) await invite();
await import('./game.js');
