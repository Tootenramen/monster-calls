// Voices. Two choices:
//  1. Free: the most natural voice the device has.
//  2. Lifelike (optional): ElevenLabs, with a key a grown-up saves on this device.
// NEVER write a key into any file: the website's files are public.
const elKey = () => localStorage.getItem('elKey') || '';
const elCache = new Map();
let elSource = null, elError = '';

// Higher score = more natural sounding. Novelty and "compact" voices sound the most robotic.
function voiceScore(v) {
  const n = v.name;
  let s = 0;
  if (/natural|neural|premium/i.test(n)) s += 100;
  if (/enhanced|siri/i.test(n)) s += 80;
  if (/online|google/i.test(n)) s += 40;
  if (/guy|davis|daniel|aaron|evan|nathan|tom|andrew|brian|christopher|male/i.test(n) && !/female/i.test(n)) s += 15;
  if (v.lang === 'en-US') s += 10;
  if (/compact|eloquence|albert|zarvox|bells|boing|bubbles|cellos|organ|trinoids|whisper|jester|superstar|wobble|bahh|bad news|good news|fred|ralph|junior|kathy|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed/i.test(n)) s -= 200;
  return s;
}
const englishVoices = () => speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en')).sort((a, b) => voiceScore(b) - voiceScore(a));
const deviceVoice = (who) => {
  const list = englishVoices();
  return list.find((v) => v.name === localStorage.getItem('voice-' + who)) || list[0] || null;
};

function elStop() {
  try { elSource?.stop(); } catch {}
  elSource = null;
}

// Speaks with ElevenLabs. Resolves false if it cannot, so the device voice is used instead.
async function elSpeak(who, part, text, stillWanted) {
  const voiceId = localStorage.getItem('el-' + who);
  if (!elKey() || !voiceId) return false;
  try {
    const id = voiceId + '|' + text;
    let data = elCache.get(id);
    if (!data) {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, {
        method: 'POST',
        headers: { 'xi-api-key': elKey(), 'content-type': 'application/json' },
        body: JSON.stringify({ text, model_id: 'eleven_flash_v2_5', voice_settings: { stability: .35, similarity_boost: .75, style: .5 } }),
        signal: AbortSignal.timeout(9000),
      });
      if (!res.ok) throw new Error('ElevenLabs error ' + res.status);
      data = await res.arrayBuffer();
      elCache.set(id, data);
      if (elCache.size > 60) elCache.delete(elCache.keys().next().value);
    }
    const a = ctx();
    const buffer = await a.decodeAudioData(data.slice(0));
    if (!stillWanted()) return true;
    const src = a.createBufferSource(), bass = a.createBiquadFilter();
    src.buffer = buffer;
    // Monster size: slower playback makes a bigger, deeper creature. Ghidorah's heads differ.
    src.playbackRate.value = { godzilla: .86, kong: .92, ghidorah: [1.08, .94, 1.16][part % 3], mecha: .95 }[who];
    bass.type = 'lowshelf';
    bass.frequency.value = 220;
    bass.gain.value = who === 'ghidorah' ? 0 : 6;
    src.connect(bass).connect(a.destination);
    elStop();
    elSource = src;
    await new Promise((done) => { src.onended = done; src.start(); setTimeout(done, (buffer.duration / src.playbackRate.value) * 1000 + 800); });
    elError = '';
    return true;
  } catch (e) {
    elError = e.message || String(e);
    console.warn(elError);
    return false;
  }
}

// ---------- Grown-ups settings ----------
function fillSelect(select, options, saved, blank) {
  select.replaceChildren(new Option(blank, ''), ...options.map(([value, label]) => new Option(label, value)));
  select.value = options.some(([v]) => v === saved) ? saved : '';
}
function buildVoiceSettings() {
  const box = document.getElementById('voicepick');
  box.replaceChildren();
  for (const [who, m] of Object.entries(MONSTERS)) {
    const row = document.createElement('p'), dev = document.createElement('select'), el = document.createElement('select'), test = document.createElement('button');
    dev.id = 'dev-' + who;
    el.id = 'el-' + who;
    el.hidden = !elKey();
    test.type = 'button';
    test.textContent = 'Hear it';
    const refresh = () => fillSelect(dev, englishVoices().map((v) => [v.name, v.name]), localStorage.getItem('voice-' + who), 'Best voice on this device');
    refresh();
    speechSynthesis.addEventListener('voiceschanged', refresh);
    dev.onchange = () => localStorage.setItem('voice-' + who, dev.value);
    el.onchange = () => localStorage.setItem('el-' + who, el.value);
    test.onclick = async () => {
      const line = 'Ohhh! It is Santooooo! What is up, duuude?';
      ctx();
      if (await elSpeak(who, 0, line, () => true)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(line);
      u.voice = deviceVoice(who);
      u.pitch = m.voices[0].pitch;
      u.rate = m.voices[0].rate;
      speechSynthesis.speak(u);
    };
    row.append(m.name + ': ', dev, ' ', el, ' ', test);
    box.append(row);
  }
  if (elKey()) loadElVoices();
}
async function loadElVoices() {
  const status = document.getElementById('elstatus');
  status.textContent = 'Loading voices…';
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': elKey() } });
    if (!res.ok) throw new Error('ElevenLabs error ' + res.status);
    const list = (await res.json()).voices.map((v) => [v.voice_id, v.name]);
    for (const who of Object.keys(MONSTERS)) {
      const select = document.getElementById('el-' + who);
      select.hidden = false;
      fillSelect(select, list, localStorage.getItem('el-' + who), 'Pick a lifelike voice');
    }
    status.textContent = 'Now pick a voice for each monster.';
  } catch (e) {
    status.textContent = e.message;
  }
}
