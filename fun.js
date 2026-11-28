// 1. Livelier delivery for the computer voice, with monster noises.
// 2. "Be the Voice": a grown-up records lines and the app turns them into monster voices.
//    Recordings are saved only in this browser (IndexedDB). They are never uploaded.

// ---------- livelier delivery ----------
// A computer voice sounds flat when it reads a whole line one way, so say each sentence with its own energy.
function expressive(text, v) {
  return (text.match(/[^.!?]+[.!?]*/g) || [text]).map((s) => s.trim()).filter(Boolean).map((s, i) => {
    const shout = /!/.test(s), ask = /\?/.test(s), wiggle = (Math.random() - .5) * .08;
    const clamp = (n) => Math.max(.1, Math.min(2, n));
    return {
      text: s,
      pitch: clamp(v.pitch + (shout ? .14 : 0) + (ask ? .1 : 0) + (i % 2 ? -.05 : .03) + wiggle),
      rate: clamp(v.rate * (shout ? 1.08 : ask ? .97 : 1)),
    };
  });
}

// Little creature noises before a monster speaks.
function creatureNoise(who) {
  const chirp = (at, from, to, len, type, vol) => tone(from, at, len, type, vol, to);
  if (who === 'kong') [[0, 260, 420], [.17, 260, 430], [.36, 480, 330], [.53, 500, 340]].forEach(([at, a, b]) => chirp(at, a, b, .14, 'triangle', .22));
  else if (who === 'godzilla') { chirp(0, 95, 190, .28, 'sawtooth', .13); chirp(.24, 180, 80, .35, 'sawtooth', .13); }
  else if (who === 'ghidorah') [0, .12, .24].forEach((at, i) => chirp(at, 900 + i * 250, 1700 + i * 200, .11, 'triangle', .1));
  else [0, .1, .2, .3].forEach((at, i) => chirp(at, [880, 1320, 990, 1760][i], [880, 1320, 990, 1760][i], .08, 'square', .06));
  return new Promise((r) => setTimeout(r, who === 'kong' ? 700 : who === 'godzilla' ? 560 : 430));
}

// ---------- recordings ----------
// key = what the app is doing, label = button name, idea = something fun to say
const SLOTS = [
  ['hello', 'Answering the call', 'OHHH! IT’S SANTOOOO! LET’S GOOO! WHAT’S UP DUDEEE! HOW YOU DOING?!'],
  ['chat', 'Reaction 1', 'NO WAY DUDE! THAT IS SO COOL!'],
  ['chat2', 'Reaction 2', 'HAHAHA! SANTO, YOU’RE SO FUNNY!'],
  ['chat3', 'Reaction 3', 'OHHH YEAHHH! TELL ME MORE, BUDDY!'],
  ['roar', 'Roar', 'Your biggest, silliest roar!'],
  ['joke', 'Silly', 'Uh oh… who tooted?! … It was MEEE!'],
  ['dance', 'Dance', 'DANCE PARTY! GO SANTO, GO SANTO!'],
  ['love', 'When he says love you', 'Awww, I love you too, buddy! BIG MONSTER HUG!'],
  ['bye', 'Goodbye', 'BYE BYE SANTO! LOVE YOU DUDE! SEE YA!'],
];
const clipKeys = new Set(); // which recordings exist
const clipStore = (mode, fn) => new Promise((resolve, reject) => {
  const open = indexedDB.open('monster-voices', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('clips');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const tx = open.result.transaction('clips', mode), req = fn(tx.objectStore('clips'));
    tx.oncomplete = () => { open.result.close(); resolve(req.result); };
    tx.onerror = tx.onabort = () => { open.result.close(); reject(tx.error); };
  };
});

// Which recording (if any) fits what the monster is about to do.
function clipFor(who, kind) {
  const keys = (kind === 'chat' ? ['chat', 'chat2', 'chat3'] : [kind]).map((k) => who + '/' + k).filter((k) => clipKeys.has(k));
  return keys.length ? keys[Math.floor(Math.random() * keys.length)] : null;
}

let clipSource = null;
function clipStop() {
  try { clipSource?.stop(); } catch {}
  clipSource = null;
}
// Plays a recording as a monster: bigger or smaller voice, extra bass or robot buzz, and a little echo.
async function playClip(key, stillWanted = () => true) {
  try {
    const blob = await clipStore('readonly', (s) => s.get(key));
    if (!blob) return false;
    const a = ctx(), buffer = await a.decodeAudioData(await blob.arrayBuffer());
    if (!stillWanted()) return true;
    const who = key.split('/')[0];
    clipStop();
    const src = a.createBufferSource(), bass = a.createBiquadFilter(), boost = a.createGain(), limit = a.createDynamicsCompressor();
    src.buffer = buffer;
    src.playbackRate.value = { godzilla: .8, kong: .87, ghidorah: 1.22, mecha: .93 }[who];
    bass.type = 'lowshelf';
    bass.frequency.value = 250;
    bass.gain.value = who === 'ghidorah' ? -3 : 8;
    boost.gain.value = 1.4;
    src.connect(bass).connect(boost).connect(limit).connect(a.destination);
    const echo = a.createDelay(), fade = a.createGain();
    echo.delayTime.value = who === 'ghidorah' ? .07 : .11;
    fade.gain.value = .22;
    boost.connect(echo).connect(fade).connect(limit);
    if (who === 'mecha') { // robot buzz: mix in a copy whose volume flutters very fast
      const ring = a.createGain(), osc = a.createOscillator();
      ring.gain.value = 0;
      osc.frequency.value = 55;
      osc.connect(ring.gain);
      boost.connect(ring).connect(limit);
      osc.start();
      src.addEventListener('ended', () => osc.stop());
    }
    clipSource = src;
    await new Promise((done) => {
      src.addEventListener('ended', done);
      src.start();
      setTimeout(done, (buffer.duration / src.playbackRate.value) * 1000 + 800);
    });
    return true;
  } catch (e) {
    console.warn('Recording could not play', e);
    return false;
  }
}

// ---------- recorder in Grown-ups ----------
async function buildStudio() {
  const box = document.getElementById('studio'), status = document.getElementById('studiostatus');
  const who = document.getElementById('studiowho').value;
  let recorder = null;
  box.replaceChildren();
  for (const [slot, label, idea] of SLOTS) {
    const key = who + '/' + slot, row = document.createElement('div');
    const text = document.createElement('p'), rec = document.createElement('button'), hear = document.createElement('button'), del = document.createElement('button');
    const draw = () => {
      text.textContent = (clipKeys.has(key) ? '✅ ' : '') + label + ': “' + idea + '”';
      hear.hidden = del.hidden = !clipKeys.has(key);
    };
    rec.type = hear.type = del.type = 'button';
    rec.textContent = '⏺ Record';
    hear.textContent = '▶ Hear it';
    del.textContent = 'Delete';
    rec.onclick = async () => {
      if (rec.dataset.on) return recorder?.stop();
      if (box.querySelector('[data-on]')) return; // one at a time
      rec.dataset.on = '1';
      let mic;
      try {
        mic = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        recorder = new MediaRecorder(mic);
        recorder.ondataavailable = (e) => chunks.push(e.data);
        const stopped = new Promise((r) => (recorder.onstop = r));
        recorder.start();
        const limit = setTimeout(() => recorder.state === 'recording' && recorder.stop(), 15000);
        rec.textContent = '⏹ Stop';
        status.textContent = 'Recording! Be LOUD and silly.';
        await stopped;
        clearTimeout(limit);
        await clipStore('readwrite', (s) => s.put(new Blob(chunks, { type: recorder.mimeType }), key));
        clipKeys.add(key);
        status.textContent = 'Saved on this device. Tap Hear it.';
      } catch (e) {
        status.textContent = 'Could not record: ' + (e.message || e.name);
      }
      mic?.getTracks().forEach((t) => t.stop());
      delete rec.dataset.on;
      rec.textContent = '⏺ Record';
      draw();
    };
    hear.onclick = () => { ctx(); playClip(key); };
    del.onclick = async () => { await clipStore('readwrite', (s) => s.delete(key)); clipKeys.delete(key); draw(); };
    draw();
    row.className = 'slot';
    row.append(text, rec, ' ', hear, ' ', del);
    box.append(row);
  }
}
(async () => {
  const select = document.getElementById('studiowho');
  for (const [key, m] of Object.entries(MONSTERS)) select.add(new Option(m.name, key));
  select.onchange = buildStudio;
  try { (await clipStore('readonly', (s) => s.getAllKeys())).forEach((k) => clipKeys.add(k)); } catch {}
  buildStudio();
})();
