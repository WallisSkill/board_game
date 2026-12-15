// This player's microphone, in a room or not: how loud it goes out (the knob voice.js sends through) and a way to try
// it. The same few controls stand in the voice panel and on the profile page.
// Trying records three seconds while a bar shows the level, then plays them back: nothing goes to anybody else, and
// there is no live loop for a speaker to howl through.
import { t } from './i18n.js';

const KEY = 'bc-voice-mic', SECONDS = 3;
const kept = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? 1; } catch { return 1; } };
let vol = kept(), heard = null, busy = false;

export const micVol = () => vol;
// voice.js turns its knob when this one moves.
export const onMicVol = (f) => (heard = f);

// The controls. A slider gets its place from fill(), after drawing, so that a panel drawn again only when it changed
// does not change under a finger.
export const micHTML = () => `<div class="mic-set">
  <label><span>${t`Âm lượng mic`}</span><span class="vc-vol"><input type="range" min="0" max="200" step="10" data-micvol aria-label="${t`Âm lượng mic của bạn`}"><output></output></span></label>
  <div class="mic-try"><button class="ghost" data-mictest>${t`Thử mic`}</button><i class="mic-lvl" aria-hidden="true"><b></b></i></div>
  <p class="mic-say hint" aria-live="polite"></p></div>`;

export function fill(root = document) {
  for (const el of root.querySelectorAll('input[data-micvol]')) {
    el.value = Math.round(vol * 100);
    el.nextElementSibling.textContent = el.value + '%';
  }
  for (const b of root.querySelectorAll('[data-mictest]')) b.disabled = busy;
}

document.addEventListener('input', (e) => {
  const el = e.target.closest?.('input[data-micvol]');
  if (!el) return;
  vol = el.value / 100;
  try { localStorage.setItem(KEY, JSON.stringify(vol)); } catch {}
  for (const x of document.querySelectorAll('input[data-micvol]')) if (x !== el) x.value = el.value;
  for (const x of document.querySelectorAll('input[data-micvol]+output')) x.textContent = el.value + '%';
  heard?.(vol);
});
document.addEventListener('click', (e) => e.target.closest?.('[data-mictest]') && test());

// What the trial says, wherever its controls are now (the page may have been drawn again meanwhile).
const say = (text) => document.querySelectorAll('.mic-say').forEach((p) => (p.textContent = text));
const level = (x) => document.querySelectorAll('.mic-lvl b').forEach((b) => (b.style.width = Math.min(100, x * 400) + '%'));

async function test() {
  if (busy) return;
  busy = true;
  fill();
  let raw = null, ac = null;
  try {
    raw = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    ac = new AudioContext();
    const src = ac.createMediaStreamSource(raw), knob = ac.createGain(), an = ac.createAnalyser(), out = ac.createMediaStreamDestination();
    knob.gain.value = vol;
    an.fftSize = 512;
    src.connect(knob);
    knob.connect(an);
    knob.connect(out);
    const buf = new Float32Array(an.fftSize), parts = [];
    const rec = window.MediaRecorder ? new MediaRecorder(out.stream) : null;
    if (rec) rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    rec?.start();
    const end = Date.now() + SECONDS * 1000;
    await new Promise((done) => {
      const tick = () => {
        an.getFloatTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += v * v;
        level(Math.sqrt(sum / buf.length));
        const left = Math.ceil((end - Date.now()) / 1000);
        if (left <= 0) return done();
        say(t`Nói thử vài câu… ${left}`);
        setTimeout(tick, 60);
      };
      tick();
    });
    level(0);
    raw.getTracks().forEach((x) => x.stop()); // the browser's light goes off before the playback
    if (!rec) return say(t`Mic đang nhận tiếng. Trình duyệt này không phát lại được.`);
    const blob = await new Promise((done) => ((rec.onstop = () => done(new Blob(parts, { type: rec.mimeType }))), rec.stop()));
    say(t`Đang phát lại giọng bạn…`);
    const a = document.createElement('audio');
    a.src = URL.createObjectURL(blob);
    await new Promise((done) => ((a.onended = a.onerror = done), a.play().catch(done)));
    URL.revokeObjectURL(a.src);
    say(t`Nghe rõ chưa? Nhỏ hay to quá thì kéo thanh âm lượng mic rồi thử lại.`);
  } catch {
    say(t`Chưa dùng được mic. Hãy cho phép trang này dùng micro trong trình duyệt.`);
  } finally {
    raw?.getTracks().forEach((x) => x.stop());
    ac?.close().catch(() => {});
    level(0);
    busy = false;
    fill();
  }
}
