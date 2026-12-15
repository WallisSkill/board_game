// Talking in a room. A button in the header opens a small panel: come in to listen, switch the microphone on and off,
// silence someone, go out. Once in, a second button switches the microphone right from the header.
// The sound goes straight from browser to browser (WebRTC). The room passes on the messages with which two browsers
// find each other and says who may hear whom (src/voice.js): this browser only sends its voice to those.
// Big rooms (Ma Sói) go through Cloudflare instead (src/relay.js): one line up, and the room has Cloudflare hand down
// the voices this player may hear.
// Nothing is on until asked: coming in only listens, and the microphone is opened when it is switched on.
import { t, tr } from './i18n.js';
import { micVol, onMicVol, micHTML, fill } from './mic.js';

const ICE = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
const HEAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1zM20 14h-3v6h2a1 1 0 0 0 1-1z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const NOMIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" opacity=".45"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" opacity=".45"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const MAX = 12; // as many as a room lets in, unless it says otherwise (src/voice.js)
const LOUD = 0.035; // the level (RMS, 0..1) above which somebody is talking

const $btn = document.getElementById('voiceb'), $mic = document.getElementById('micb'), $box = document.getElementById('voice');
const $sink = document.createElement('div'); // the players' voices
$sink.hidden = true;
document.body.append($sink);

let C = null; // { esc, send, toast }
let room = null, R = null, me = null, on = false, open = false, talk = false, track = null, ac = null, meterTimer = null, queue = Promise.resolve();
let plan = { on: [], hear: [], tell: [], why: null };
let vid = null; // this time in, so that the others can tell a browser that came back from the one before
const peers = new Map(); // player id -> { pc, polite, making, ignore, their, sender, audio }; through Cloudflare only { audio }
let RL = null; // the line to Cloudflare: { pc, tx, mids: { mid: player id } }
const silenced = new Set(); // whom this player does not want to hear
const loud = new Set(); // who is talking now
const quietSince = new Map();
let drawn = ''; // the panel as last drawn
let raw = null, micIn = null, micGain = null; // the microphone as it comes, and turned up or down before it goes

// How loud each one is for this player, 0..2, kept on this device: by account where there is one, else by name.
const VOLS = 'bc-voice-vol';
const kept = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const vols = kept(VOLS, {});
onMicVol((v) => micGain && (micGain.gain.value = v)); // the knob in mic.js
const keyOf = (id) => { const p = R?.players.find((x) => x.id === id); return p ? (p.k ? 'k:' + p.k : 'n:' + p.name) : id; };
const volOf = (id) => vols[keyOf(id)] ?? 1;

export function init(ctx) {
  C = ctx;
  // The sliders: they change the sound as they move, and the panel is not redrawn under the finger.
  $box?.addEventListener('input', (e) => {
    const el = e.target.closest?.('input[data-vol]');
    if (!el) return;
    vols[keyOf(el.dataset.vol)] = el.value / 100;
    keep(VOLS, vols);
    const P = peers.get(el.dataset.vol);
    if (P) hearOf(el.dataset.vol, P);
    el.nextElementSibling.textContent = el.value + '%';
  });
}

// Called on every redraw: the room on screen (or none), the room's state and who this player is.
export function show(code, room_, myId) {
  if (code !== room) {
    if (on) leave(false);
    room = code;
    open = false;
    silenced.clear();
  }
  R = room_;
  me = myId;
  draw();
}

// The connection to the room came back: the room forgot that this browser was in.
export function hello() {
  if (!on) return;
  relayStop(); // its session at Cloudflare went with the connection
  C.send({ t: 'voice', on: true });
}

export function toggle() {
  open = !open;
  draw();
}

export async function join() {
  if (on) return;
  if (!window.RTCPeerConnection) return C.toast('Trình duyệt này không hỗ trợ nói chuyện bằng giọng.');
  on = true;
  vid = Math.random().toString(36).slice(2, 10);
  plan = { on: [], hear: [], tell: [], why: null };
  try {
    ac = new AudioContext(); // made on a tap, so that it may play
  } catch {}
  meterTimer = setInterval(measure, 120);
  C.send({ t: 'voice', on: true });
  draw();
}

export function leave(tell = true) {
  if (!on) return;
  on = false;
  if (tell) C.send({ t: 'voice', on: false });
  for (const id of [...peers.keys()]) drop(id);
  relayStop();
  setMic(false);
  clearInterval(meterTimer);
  ac?.close().catch(() => {});
  ac = null;
  loud.clear();
  draw();
}

export async function mic() {
  if (!on) await join();
  await setMic(!talk);
}

export function silence(id) {
  if (silenced.has(id)) silenced.delete(id);
  else silenced.add(id);
  for (const [pid, P] of peers) hearOf(pid, P);
  draw();
}

async function setMic(want) {
  if (want && !track) {
    try {
      raw = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      let s = raw;
      if (ac) {
        // Through a volume knob on its way out.
        const out = ac.createMediaStreamDestination();
        micIn = ac.createMediaStreamSource(raw);
        micGain = ac.createGain();
        micGain.gain.value = micVol();
        micIn.connect(micGain).connect(out);
        s = out.stream;
      }
      track = s.getAudioTracks()[0];
      meterOf(me, s);
    } catch {
      C.toast('Chưa dùng được mic. Hãy cho phép trang này dùng micro trong trình duyệt.');
      want = false;
    }
    if (!on) want = false; // went out while the browser asked
  }
  talk = want;
  if (!want && track) {
    track.stop();
    raw?.getTracks().forEach((x) => x.stop()); // the browser's own light goes off too
    micIn?.disconnect();
    track = raw = micIn = micGain = null;
    meters.get(me)?.src.disconnect();
    meters.delete(me);
    loud.delete(me);
  }
  sendAll();
  draw();
}

/* ---------- From the room ---------- */
export function receivePlan(m) {
  if (!on) return;
  if (m.full) return C.toast(m.msg), leave(false);
  if (!plan.why && m.why && talk) C.toast(m.why);
  plan = m;
  if (m.relay) {
    for (const [id, P] of [...peers]) if (P.pc) drop(id);
    if (!RL) relayStart();
  } else {
    relayStop();
    for (const id of [...peers.keys()]) if (!m.on.includes(id)) drop(id);
    for (const id of m.on) if (!peers.has(id)) peer(id);
  }
  for (const [id, P] of peers) hearOf(id, P);
  sendAll();
  draw();
}

// From the room, about the line to Cloudflare. In turn, like the rest.
export function receiveRelay(m) {
  queue = queue.then(() => relayed(m)).catch((e) => console.warn('voice', e));
}

// One at a time: an answer must not overtake the offer it answers.
export function receiveSignal(m) {
  queue = queue.then(() => signal(m)).catch((e) => console.warn('voice', e));
}

async function signal({ from, d = {} }) {
  if (!on || !from || from === me) return;
  let P = peers.get(from);
  if (P && P.their && P.their !== d.v) {
    drop(from); // they came back: start again
    P = null;
  }
  P ||= peer(from);
  P.their = d.v;
  const pc = P.pc;
  if (d.sdp) {
    const offer = d.sdp.type === 'offer', clash = offer && (P.making || pc.signalingState !== 'stable');
    P.ignore = !P.polite && clash;
    if (P.ignore) return;
    await pc.setRemoteDescription(dtx(d.sdp));
    if (!offer) return;
    const x = pc.getTransceivers()[0];
    if (x && !P.sender) {
      x.direction = 'sendrecv';
      P.sender = x.sender;
      sendTo(from, P);
    }
    await pc.setLocalDescription();
    say(from, { sdp: pc.localDescription });
  } else if (d.ice) {
    try {
      await pc.addIceCandidate(d.ice);
    } catch (e) {
      if (!P.ignore) throw e;
    }
  }
}

// Asks the other side to send nothing while its player is quiet (Opus DTX): at a table of twelve mostly one talks,
// so the other lines carry next to nothing. The wish travels in the description the other side receives.
function dtx(d) {
  const pt = /a=rtpmap:(\d+) opus\/48000/i.exec(d.sdp || '')?.[1];
  if (!pt || /usedtx=1/.test(d.sdp)) return d;
  return { type: d.type, sdp: d.sdp.replace(new RegExp(`(a=fmtp:${pt} [^\\r\\n]*)`, 'g'), '$1;usedtx=1') };
}

const say = (to, d) => C.send({ t: 'rtc', to, d: { ...d, v: vid } });

/* ---------- One line to each other player ---------- */
// The one with the smaller id offers; the other answers (and gives way when both offer at once).
function peer(id) {
  const pc = new RTCPeerConnection({ iceServers: ICE });
  const audio = document.createElement('audio');
  audio.autoplay = true;
  $sink.append(audio);
  const P = { pc, polite: me > id, making: false, ignore: false, their: null, sender: null, audio };
  peers.set(id, P);
  if (me < id) P.sender = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender;
  pc.onnegotiationneeded = async () => {
    try {
      P.making = true;
      await pc.setLocalDescription();
      say(id, { sdp: pc.localDescription });
    } catch (e) {
      console.warn('voice', e);
    } finally {
      P.making = false;
    }
  };
  pc.onicecandidate = (e) => e.candidate && say(id, { ice: e.candidate });
  pc.ontrack = (e) => {
    play(id, P, e.streams[0] || new MediaStream([e.track]));
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed' && !P.polite) pc.restartIce();
    draw();
  };
  sendTo(id, P);
  hearOf(id, P);
  say(id, { hi: 1 });
  return P;
}

function drop(id) {
  const P = peers.get(id);
  if (!P) return;
  peers.delete(id);
  meters.get(id)?.src.disconnect();
  meters.delete(id);
  loud.delete(id);
  P.pc?.close();
  P.src?.disconnect();
  P.audio.srcObject = null;
  P.audio.remove();
}

// This player's voice goes to someone only while the microphone is on and the room says they may hear it.
function sendAll() {
  if (RL) RL.tx.sender.replaceTrack(talk && track && plan.tell.length ? track : RL.quiet).catch(() => {});
  else for (const [id, P] of peers) sendTo(id, P);
}
function sendTo(id, P) {
  P.sender?.replaceTrack(talk && track && plan.tell.includes(id) ? track : null).catch(() => {});
}
// Each voice plays through its own volume knob (up to twice as loud). The page's own <audio> stays silent: it is
// only there because some browsers pass nothing on from a line that plays nowhere.
function play(id, P, s) {
  P.src?.disconnect(); // a line can bring its voice again
  P.audio.srcObject = s;
  P.audio.play().catch(() => {});
  try {
    P.src = ac.createMediaStreamSource(s);
    P.out = ac.createGain();
    P.src.connect(P.out).connect(ac.destination);
  } catch {
    P.src = P.out = null; // no Web Audio: the plain <audio> plays, as loud as it goes
  }
  hearOf(id, P);
  meterOf(id, s);
}
function hearOf(id, P) {
  const v = plan.hear.includes(id) && !silenced.has(id) ? volOf(id) : 0;
  if (P.out) {
    P.audio.muted = true;
    P.out.gain.value = v;
  } else {
    P.audio.muted = !v;
    P.audio.volume = Math.min(1, v);
  }
}

/* ---------- Through Cloudflare ---------- */
// One line: the microphone goes up on it, and the voices the room lets this player hear come down it.
async function relayStart() {
  const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }], bundlePolicy: 'max-bundle' });
  // Cloudflare only hands on a voice that sends something: with the microphone off, this sends silence, which the
  // quiet mode (dtx) makes next to nothing.
  let quiet = null;
  try {
    // An empty one sends nothing at all: it needs something playing into it, here a tone turned all the way down.
    const out = ac.createMediaStreamDestination(), tone = ac.createOscillator(), off = ac.createGain();
    off.gain.value = 0;
    tone.connect(off).connect(out);
    tone.start();
    quiet = out.stream.getAudioTracks()[0];
  } catch {}
  const mine = (RL = { pc, tx: pc.addTransceiver('audio', { direction: 'sendonly' }), mids: {}, quiet });
  pc.ontrack = (e) => {
    const id = mine.mids[e.transceiver.mid];
    if (!id || RL !== mine) return;
    drop(id);
    const audio = document.createElement('audio');
    audio.autoplay = true;
    $sink.append(audio);
    const P = { audio, mid: e.transceiver.mid };
    peers.set(id, P);
    play(id, P, new MediaStream([e.track]));
    draw();
  };
  pc.onconnectionstatechange = () => draw();
  sendAll();
  await pc.setLocalDescription(await pc.createOffer());
  await new Promise((done) => {
    // Cloudflare is told every way to reach this browser at once, so wait for them all (or a moment).
    if (pc.iceGatheringState === 'complete') return done();
    pc.addEventListener('icegatheringstatechange', () => pc.iceGatheringState === 'complete' && done());
    setTimeout(done, 2000);
  });
  if (RL === mine) C.send({ t: 'sfu', k: 'pub', sdp: pc.localDescription.sdp, mid: mine.tx.mid });
}

function relayStop() {
  if (!RL) return;
  RL.pc.close();
  RL.quiet?.stop();
  RL = null;
  for (const id of [...peers.keys()]) drop(id);
}

async function relayed(m) {
  const L = RL;
  if (!on || !L) return;
  if (m.k === 'answer') return L.pc.setRemoteDescription(dtx({ type: 'answer', sdp: m.sdp }));
  if (m.k === 'mids') return void Object.assign(L.mids, m.mids);
  if (m.k === 'gone') {
    for (const mid of m.mids || []) {
      const id = L.mids[mid];
      delete L.mids[mid];
      if (id && peers.get(id)?.mid === mid) drop(id);
    }
    return draw();
  }
  if (m.k === 'offer') {
    Object.assign(L.mids, m.mids);
    await L.pc.setRemoteDescription(dtx({ type: 'offer', sdp: m.sdp })); // every new description must ask again
    await L.pc.setLocalDescription(await L.pc.createAnswer());
    if (RL === L) C.send({ t: 'sfu', k: 'answer', sdp: L.pc.localDescription.sdp });
  }
}

/* ---------- Who is talking ---------- */
const meters = new Map(); // player id -> { src, an, buf }
function meterOf(id, stream) {
  if (!ac) return;
  meters.get(id)?.src.disconnect();
  try {
    const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser();
    an.fftSize = 512;
    src.connect(an);
    meters.set(id, { src, an, buf: new Float32Array(an.fftSize) });
  } catch {}
}
function measure() {
  const was = [...loud].join();
  const now = Date.now();
  for (const [id, x] of meters) {
    x.an.getFloatTimeDomainData(x.buf);
    let sum = 0;
    for (const v of x.buf) sum += v * v;
    const heard = id === me ? talk : plan.hear.includes(id) && !silenced.has(id);
    if (heard && Math.sqrt(sum / x.buf.length) > LOUD) loud.add(id), quietSince.delete(id);
    else if (loud.has(id) && now - (quietSince.get(id) ?? quietSince.set(id, now).get(id)) > 350) loud.delete(id), quietSince.delete(id);
  }
  if ([...loud].join() !== was) draw();
  else mark();
}

// The seat of whoever is talking gets a green microphone in its corner. The table is redrawn on every move, so this
// is done again each time; a mark already there is left alone, so that it does not start its pulse again.
export function mark() {
  for (const li of $box.querySelectorAll('li[data-id]')) li.classList.toggle('loud', on && loud.has(li.dataset.id));
  const want = new Set();
  if (on && R) for (const id of loud) {
    const i = R.players.find((p) => p.id === id)?.i;
    if (i == null || i < 0) continue;
    const els = R.game === 'ma-soi' ? [document.querySelectorAll('#app .roster>div')[i]] : document.querySelectorAll(`#app [data-seat="${i}"],#app .opp[data-p="${i}"]`);
    for (const el of els) if (el) want.add(el);
  }
  for (const b of document.querySelectorAll('#app .talkmic')) if (!want.has(b.parentElement)) b.remove();
  for (const el of want) {
    if (el.querySelector(':scope>.talkmic')) continue;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.insertAdjacentHTML('beforeend', `<i class="talkmic" aria-hidden="true">${MIC}</i>`);
  }
}

/* ---------- Drawing ---------- */
function draw() {
  if (!$btn) return;
  const here = !!room;
  $btn.hidden = !here;
  $mic.hidden = !here || !on;
  if (!here) return Object.assign($box, { hidden: true, innerHTML: (drawn = '') });
  const others = (R?.players || []).filter((p) => p.v && p.id !== me).length;
  $btn.innerHTML = HEAD + (on && others ? `<i>${others}</i>` : '');
  $btn.classList.toggle('on', on);
  $btn.classList.toggle('loud', on && [...loud].some((id) => id !== me));
  $btn.setAttribute('aria-expanded', open);
  $btn.setAttribute('aria-label', on ? t`Kênh thoại, ${others + 1} người đang trong kênh` : t`Kênh thoại`);
  $btn.title = t`Kênh thoại`;
  const hush = on && talk && plan.why;
  $mic.innerHTML = talk && !hush ? MIC : NOMIC;
  $mic.classList.toggle('live', talk && !hush);
  $mic.classList.toggle('loud', loud.has(me) && !hush);
  $mic.title = hush ? tr(plan.why) : talk ? t`Tắt mic` : t`Bật mic`;
  $mic.setAttribute('aria-label', $mic.title);
  $mic.setAttribute('aria-pressed', talk);
  $box.hidden = !open;
  // Only when something in it changed: a button redrawn under a finger loses the tap. Who talks is marked by mark().
  const h = open ? panel() : '';
  if (h !== drawn) {
    $box.innerHTML = drawn = h;
    // The sliders take their places here, not in the drawing, so that moving one does not redraw the panel.
    for (const el of $box.querySelectorAll('input[data-vol]')) {
      el.value = Math.round(volOf(el.dataset.vol) * 100);
      el.nextElementSibling.textContent = el.value + '%';
    }
    fill($box);
  }
  mark();
}

// A volume slider for one player's voice, 0 to 200%.
const slider = (id, label) => `<span class="vc-vol"><input type="range" min="0" max="200" step="10" data-vol="${C.esc(id)}" aria-label="${C.esc(label)}"><output></output></span>`;

function panel() {
  const E = C.esc, head = `<header><b>${t`Kênh thoại`}</b><button class="ghost" data-a="voice" aria-label="${t`Đóng`}">×</button></header>`;
  const full = (R?.players || []).filter((p) => p.v).length >= (R?.vcap || MAX);
  if (!on) return `${head}<p>${t`Nói chuyện bằng giọng với mọi người trong phòng. Vào kênh là chỉ nghe, mic chỉ bật khi bạn bấm.`}</p>${full ? `<p class="why">${t`Kênh thoại đã đủ ${R?.vcap || MAX} người.`}</p>` : `<button class="btn" data-a="vc-in">${t`Vào kênh thoại`}</button>`}`;
  const people = (R?.players || []).filter((p) => p.id !== me);
  const row = (p) => {
    const state = !p.v ? t`chưa vào kênh` : !plan.hear.includes(p.id) ? t`bạn không nghe được lúc này` : (RL ? peers.has(p.id) : peers.get(p.id)?.pc.connectionState === 'connected') ? '' : t`đang kết nối…`;
    const off = silenced.has(p.id);
    return `<li data-id="${E(p.id)}"${p.v ? '' : ' class="out"'}><span><b>${E(p.name)}</b>${state ? `<small>${state}</small>` : ''}</span>${p.v ? `<button class="ghost${off ? ' off' : ''}" data-a="vc-mute" data-id="${E(p.id)}" aria-pressed="${off}" aria-label="${off ? t`Nghe lại ${p.name}` : t`Tắt tiếng ${p.name}`}">${off ? '🔇' : '🔊'}</button>${slider(p.id, t`Âm lượng của ${p.name}`)}` : ''}</li>`;
  };
  return `${head}
    <button class="btn vc-mic${talk ? ' live' : ''}" data-a="vc-mic" aria-pressed="${talk}">${talk ? MIC + t`Đang bật mic` : NOMIC + t`Bật mic để nói`}</button>
    ${micHTML()}
    ${plan.why ? `<p class="why">${E(tr(plan.why))}</p>` : ''}
    <ul>${people.map(row).join('') || `<li class="out">${t`Chưa có ai khác trong phòng.`}</li>`}</ul>
    <button class="ghost vc-out" data-a="vc-out">${t`Rời kênh thoại`}</button>`;
}
