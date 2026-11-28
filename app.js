const $ = (id) => document.getElementById(id);
const call = $('call'), stage = $('stage'), bubble = $('bubble'), statusEl = $('status');

let who = null, M = null, session = 0, stream = null, audio = null, analyser = null, rec = null;
let turns = 0, busy = false, ringTimer, clockTimer, loopId;
let noise = .01, talkingSince = 0, lastLoud = 0, peak = 0, loudMs = 0, quietSince = 0, heard = '', last = {};

const pick = (key) => {
  const list = M[key];
  let line;
  do line = list[Math.floor(Math.random() * list.length)]; while (list.length > 1 && line === last[key]);
  return (last[key] = line);
};
const show = (id) => document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// The name stays on this device; it is never written into the hosted files.
let kid = localStorage.getItem('kid') || 'Santo';
const named = (t) => t.replace(/Santo/g, () => kid || 'Santo');
const showTitle = () => ($('title').textContent = (kid || 'Santo') + '’s Monster Calls');
$('kid').value = kid;
$('kid').oninput = (e) => { kid = e.target.value.trim(); localStorage.setItem('kid', kid); showTitle(); };
showTitle();

// ---------- contacts ----------
for (const [key, m] of Object.entries(MONSTERS)) {
  const b = document.createElement('button');
  b.className = 'contact';
  b.innerHTML = m.art('c-' + key) + m.name;
  b.onclick = () => ring(key);
  $('contacts').append(b);
}
$('words').checked = localStorage.getItem('words') !== '0';
$('words').onchange = (e) => localStorage.setItem('words', e.target.checked ? '1' : '0');

$('elkey').value = elKey();
$('elkey').onchange = (e) => { localStorage.setItem('elKey', e.target.value.trim()); $('elstatus').textContent = ''; buildVoiceSettings(); };
buildVoiceSettings();
$('aikey').value = aiKey();
$('aikey').onchange = (e) => {
  localStorage.setItem('aiKey', e.target.value.trim());
  aiClient = null;
  if (e.target.value.trim()) { $('words').checked = true; localStorage.setItem('words', '1'); }
};
$('aitest').onclick = async () => {
  $('aistatus').textContent = aiKey() ? 'Testing…' : 'Paste a key first.';
  if (!aiKey()) return;
  aiReset();
  const text = await aiReply('godzilla', kid || 'Santo', 'Hi! What do you like to eat?');
  $('aistatus').textContent = text ? 'It works: ' + text : aiError || 'No answer.';
  aiReset();
};

// ---------- sounds ----------
function ctx() {
  audio ||= new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  return audio;
}
function tone(freq, start, len, type = 'sine', vol = .15, endFreq = freq) {
  const a = ctx(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(endFreq, t + len);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + .05);
  g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + len);
}
function roarSound({ f, len, chest, screech }) {
  const a = ctx(), t = a.currentTime;
  const out = a.createGain(), filter = a.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = screech ? 3500 : 1100;
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(.28, t + .15);
  out.gain.exponentialRampToValueAtTime(.001, t + len);
  filter.connect(out).connect(a.destination);
  for (const mult of [1, 1.48, 2.03]) {
    const o = a.createOscillator(), lfo = a.createOscillator(), depth = a.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * mult, t);
    o.frequency.linearRampToValueAtTime(f * mult * 1.7, t + len * .3);
    o.frequency.exponentialRampToValueAtTime(f * mult * .6, t + len);
    lfo.frequency.value = screech ? 14 : 27;
    depth.gain.value = f * mult * .18;
    lfo.connect(depth).connect(o.frequency);
    o.connect(filter);
    o.start(t); lfo.start(t); o.stop(t + len); lfo.stop(t + len);
  }
  if (chest) for (let i = 0; i < 10; i++) tone(120, len + i * .11, .1, 'sine', .5, 55);
  return len * 1000 + (chest ? 1200 : 0);
}

// ---------- talking ----------
function flap(heads, on) {
  for (const h of heads) {
    const jaw = h.querySelector('.jaw');
    if (!jaw) continue; // no monster on screen yet
    clearInterval(jaw.t);
    jaw.style.transform = '';
    if (on) jaw.t = setInterval(() => (jaw.style.transform = `scaleY(${.15 + Math.random() * .85})`), 110);
  }
}
const allHeads = () => {
  const h = [...stage.querySelectorAll('.head')];
  return h.length ? h : [stage];
};

function speak(text, v, mine) {
  return new Promise((done) => {
    if (mine !== session) return done();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = deviceVoice(who);
    u.pitch = v.pitch;
    u.rate = v.rate;
    const end = () => { clearTimeout(guard); done(); };
    const guard = setTimeout(end, 2500 + text.length * 110); // some browsers never fire onend
    u.onend = u.onerror = end;
    speechSynthesis.speak(u);
  });
}

// Ghidorah lines use "|" so each head says its own part.
async function say(line, mine = session) {
  const parts = named(line).split('|');
  bubble.textContent = parts[0];
  await creatureNoise(who);
  for (let i = 0; i < parts.length && mine === session; i++) {
    const heads = allHeads();
    const target = parts.length > 1 ? [stage.querySelector('.head.h' + (i + 1))] : heads;
    bubble.textContent = parts[i];
    flap(target, true);
    if (!(await elSpeak(who, i, parts[i], () => mine === session)) && mine === session) {
      for (const bit of expressive(parts[i], M.voices[i % M.voices.length])) await speak(bit.text, bit, mine);
    }
    flap(target, false);
  }
}

async function playRecorded(key, mine) {
  bubble.textContent = '';
  flap(allHeads(), true);
  const ok = await playClip(key, () => mine === session);
  flap(allHeads(), false);
  return ok;
}
async function turn(kind, mine) {
  const key = clipFor(who, kind);
  if (key && (await playRecorded(key, mine))) return;
  if (mine !== session) return;
  await say(pick(kind), mine);
}

async function doRoar(mine) {
  const key = clipFor(who, 'roar');
  if (key) {
    call.classList.add('roaring');
    const ok = await playRecorded(key, mine);
    if (mine === session) call.classList.remove('roaring');
    if (ok) return;
  }
  call.classList.add('roaring');
  flap(allHeads(), true);
  await wait(bigRoar(M.roar));
  flap(allHeads(), false);
  call.classList.remove('roaring');
  if (mine === session) bubble.textContent = '';
}

// One monster "turn". The mic is ignored meanwhile so it does not answer itself.
async function act(kind, interrupt = false) {
  if (!M || (busy && !interrupt)) return;
  const mine = interrupt ? ++session : session;
  if (interrupt) {
    speechSynthesis.cancel(); elStop(); clipStop();
    flap(allHeads(), false);
    call.classList.remove('roaring', 'dance');
  }
  busy = true;
  stopRec();
  call.classList.remove('listening');
  statusEl.textContent = '';
  if (kind === 'roar') {
    await doRoar(mine);
  } else {
    if (kind === 'dance') {
      call.classList.add('dance');
      [392, 523, 659, 523, 392, 523, 659, 784, 659, 523, 659, 392].forEach((f, i) => tone(f, i * .3, .28, 'square', .08));
    }
    if (kind === 'snack') {
      const s = document.createElement('div');
      s.className = 'snack';
      s.textContent = who === 'mecha' ? '🔋' : who === 'kong' ? '🍌' : who === 'ghidorah' ? '🍕' : '🐟';
      call.append(s);
      setTimeout(() => s.remove(), 1300);
      await wait(1200);
    }
    await turn(kind, mine);
    if (kind === 'dance') { await wait(1500); call.classList.remove('dance'); }
    if (kind === 'roared') await doRoar(mine);
  }
  if (mine !== session) return;
  await wait(350);
  if (mine !== session) return;
  bubble.textContent = '';
  busy = false;
  listen();
}

// ---------- listening ----------
function listen() {
  call.classList.add('listening');
  statusEl.textContent = analyser ? named('👂 Your turn, Santo!') : 'Tap a button to play!';
  if (audio) ctx(); // some phones pause audio after the monster speaks
  talkingSince = 0; peak = 0; loudMs = 0; heard = ''; quietSince = performance.now();
  startRec();
}
function startRec(before = '') {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!$('words').checked) return;
  if (!SR) { statusEl.textContent = 'This browser cannot understand words'; return; }
  const r = (rec = new SR());
  let failed = false;
  r.lang = 'en-US';
  r.continuous = true;
  r.interimResults = true;
  r.onresult = (e) => {
    heard = (before + ' ' + [...e.results].map((x) => x[0].transcript).join(' ')).trim();
    // A quiet little voice may not move the loudness meter, so words count as talking too.
    talkingSince ||= performance.now();
    lastLoud = performance.now();
    statusEl.textContent = '🎤 ' + heard.slice(-60);
  };
  r.onerror = (e) => {
    if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network'].includes(e.error)) {
      failed = true;
      statusEl.textContent = 'Word listening is not working (' + e.error + ')';
    }
  };
  r.onend = () => { if (rec === r && !busy && !failed) setTimeout(() => { if (rec === r && !busy) startRec(heard); }, 250); };
  try { r.start(); } catch {}
}
function stopRec() {
  if (!rec) return;
  rec.onresult = null;
  try { rec.abort(); } catch {}
  rec = null;
}

// Turn taking by loudness: wait until he starts talking, then until he stops.
function micLoop() {
  let prev = performance.now();
  const buf = new Float32Array(1024);
  loopId = setInterval(() => {
    const now = performance.now(), dt = now - prev;
    prev = now;
    if (busy || !analyser) return;
    analyser.getFloatTimeDomainData(buf);
    const level = Math.sqrt(buf.reduce((s, x) => s + x * x, 0) / buf.length);
    $('meter').firstElementChild.style.width = Math.min(100, level * 600) + '%';
    if (level > Math.max(.015, noise * 2.5)) {
      talkingSince ||= now;
      lastLoud = now;
      peak = Math.max(peak, level);
      if (level > .2) loudMs += dt;
      if (!heard) statusEl.textContent = '🎤 I hear you!';
    } else {
      noise = noise * .97 + level * .03;
      if (talkingSince && now - lastLoud > 1600) {
        if (lastLoud - talkingSince < 200 && !heard) { talkingSince = 0; peak = 0; loudMs = 0; return; } // a bump, not a voice
        reply();
      } else if (!talkingSince && now - quietSince > 12000) act('quiet');
    }
    if (talkingSince && now - talkingSince > 12000) reply(); // never wait forever in a noisy room
  }, 60);
}
function reply() {
  if (heard && !aiKey()) {
    const answer = localAnswer(who, heard);
    if (answer) return answerWith(answer);
  }
  if (heard && aiKey()) {
    // Buttons-style commands stay scripted and instant.
    const cmd = KEYWORDS.find(([re, k]) => ['bye', 'roar', 'dance'].includes(k) && re.test(heard) && heard.split(/\s+/).length <= 4);
    if (!cmd) return think(heard);
  }
  const topic = TOPICS.find(([re]) => re.test(heard));
  if (topic && /\b(about|fact|facts|what|who)\b/i.test(heard)) return act(topic[1] === who ? 'fact' : 'about_' + topic[1]);
  const match = KEYWORDS.find(([re]) => re.test(heard));
  if (match) {
    const kind = match[1];
    if (kind === 'roar') return act('roared');
    return act(kind);
  }
  act(loudMs > 500 && peak > .25 ? 'roared' : ++turns % 3 ? 'chat' : 'fact');
}

async function think(words) {
  const mine = session;
  busy = true;
  stopRec();
  call.classList.remove('listening');
  statusEl.textContent = '💭 Hmm…';
  const text = await aiReply(who, kid || 'Santo', words);
  if (mine !== session) return; // a button or hang up happened while waiting
  if (!text) { busy = false; return act('chat'); }
  statusEl.textContent = '';
  await say(text, mine);
  if (mine !== session) return;
  bubble.textContent = '';
  busy = false;
  listen();
}

async function answerWith(text) {
  const mine = session;
  busy = true;
  stopRec();
  call.classList.remove('listening');
  statusEl.textContent = '';
  await say(text, mine);
  if (mine !== session) return;
  bubble.textContent = '';
  busy = false;
  listen();
}

// ---------- call flow ----------
function ring(key) {
  who = key;
  M = MONSTERS[key];
  ctx();
  $('ringFace').innerHTML = M.art('r-' + key);
  $('ringName').textContent = M.name;
  show('ringing');
  const beep = () => { if (ctx().state === 'running') [0, .35].forEach((t) => { tone(880, t, .25); tone(1108, t, .25); }); };
  beep();
  clearInterval(ringTimer);
  ringTimer = setInterval(beep, 1800);
}

async function answer() {
  clearInterval(ringTimer);
  const mine = ++session;
  busy = true;
  aiReset();
  stage.innerHTML = M.art('s-' + who);
  call.dataset.who = who;
  $('callName').textContent = M.name;
  $('clock').textContent = '00:00';
  show('call');
  speechSynthesis.cancel(); elStop(); clipStop();
  speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); // unlock speech from this tap
  const t0 = Date.now();
  clockTimer = setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    $('clock').textContent = [s / 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
  }, 1000);

  const audioOpts = { echoCancellation: true, noiseSuppression: true };
  let s = null;
  for (const want of [{ video: { facingMode: 'user' }, audio: audioOpts }, { audio: audioOpts }, { video: true }]) {
    try { s = await navigator.mediaDevices.getUserMedia(want); break; } catch {}
  }
  if (mine !== session) return s?.getTracks().forEach((t) => t.stop()); // hung up while asking
  stream = s;
  $('self').srcObject = s;
  $('self').hidden = !s?.getVideoTracks().length;
  if (s?.getAudioTracks().length) {
    analyser = ctx().createAnalyser();
    analyser.fftSize = 1024;
    ctx().createMediaStreamSource(s).connect(analyser);
  }
  navigator.wakeLock?.request('screen').catch(() => {});
  document.documentElement.requestFullscreen?.().catch(() => {});
  micLoop();
  await turn('hello', mine);
  if (mine !== session) return;
  bubble.textContent = '';
  busy = false;
  listen();
}

function hangUp() {
  session++;
  busy = true;
  clearInterval(ringTimer);
  clearInterval(clockTimer);
  clearInterval(loopId);
  speechSynthesis.cancel(); elStop(); clipStop();
  stopRec();
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  analyser = null;
  flap(allHeads(), false);
  call.classList.remove('roaring', 'dance', 'listening');
  bubble.textContent = '';
  stage.innerHTML = '';
  show('home');
}

$('answer').onclick = answer;
$('decline').onclick = hangUp;
document.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => act(b.dataset.act, true)));

// Hold to hang up, so little fingers do not end the call by accident.
let holdTimer;
$('hang').onpointerdown = () => {
  $('hang').classList.add('holding');
  holdTimer = setTimeout(async () => {
    $('hang').classList.remove('holding');
    const mine = ++session;
    busy = true;
    speechSynthesis.cancel(); elStop(); clipStop();
    stopRec();
    await turn('bye', mine);
    if (mine === session) hangUp();
  }, 1000);
};
$('hang').onpointerup = $('hang').onpointerleave = $('hang').onpointercancel = () => {
  clearTimeout(holdTimer);
  $('hang').classList.remove('holding');
};
document.oncontextmenu = (e) => e.preventDefault();
speechSynthesis.getVoices();

// Opening the page: Godzilla is already calling. A tap anywhere switches the ringtone on.
$('ringing').onpointerdown = () => ctx();
ring('godzilla');
