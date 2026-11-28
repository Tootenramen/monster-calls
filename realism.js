// Makes the drawings look solid: skin, fur and metal textures, depth shading and rim light,
// plus bigger roars. Textures are drawn once on a canvas, so tablets stay smooth.

function texture(kind, base) {
  const size = 160, c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // same texture every time
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  // draw everything wrapped around the edges so the tile has no seams
  const wrap = (fn, x, y) => { for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) fn(x + dx, y + dy); };
  const shade = (a) => (a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`);

  if (kind === 'scales' || kind === 'gold') {
    const step = kind === 'gold' ? 16 : 20;
    for (let row = 0; row < size / (step * .8); row++) {
      for (let col = 0; col < size / step; col++) {
        const x = col * step + (row % 2) * step / 2 + rnd() * 3, y = row * step * .8 + rnd() * 3;
        const r = step * (.46 + rnd() * .14), light = rnd() * .18;
        wrap((px, py) => {
          const grad = g.createRadialGradient(px - r * .35, py - r * .4, 1, px, py, r);
          grad.addColorStop(0, shade((kind === 'gold' ? .45 : .14) + light));
          grad.addColorStop(.65, shade(0));
          grad.addColorStop(1, shade(-.55));
          g.fillStyle = grad;
          g.beginPath();
          g.ellipse(px, py, r, r * .82, rnd() * .5, 0, 7);
          g.fill();
        }, x, y);
      }
    }
  } else if (kind === 'fur') {
    g.lineCap = 'round';
    for (let i = 0; i < 1500; i++) {
      const x = rnd() * size, y = rnd() * size, len = 7 + rnd() * 13, lean = (rnd() - .5) * 6;
      const tone = rnd() < .62 ? -(.2 + rnd() * .4) : .06 + rnd() * .22;
      wrap((px, py) => {
        g.strokeStyle = shade(tone);
        g.lineWidth = .6 + (i % 3) * .5;
        g.beginPath();
        g.moveTo(px, py);
        g.quadraticCurveTo(px + lean, py + len * .5, px + lean * 1.8, py + len);
        g.stroke();
      }, x, y);
    }
  } else if (kind === 'metal') {
    for (let y = 0; y < size; y++) { g.fillStyle = shade((rnd() - .5) * .22); g.fillRect(0, y, size, 1); }
    g.lineWidth = 2;
    for (const y of [2, 82]) {
      g.strokeStyle = shade(-.45); g.strokeRect(-4, y, size + 8, 80);
      g.fillStyle = shade(-.5);
      for (let x = 12; x < size; x += 34) { g.beginPath(); g.arc(x, y + 9, 3, 0, 7); g.fill(); }
    }
  } else { // leathery skin
    for (let i = 0; i < 1300; i++) {
      const x = rnd() * size, y = rnd() * size, r = .6 + rnd() * 2.6, tone = rnd() < .6 ? -(.1 + rnd() * .22) : .05 + rnd() * .14;
      wrap((px, py) => { g.fillStyle = shade(tone); g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); }, x, y);
    }
  }
  return c.toDataURL();
}

// Which flat colour in each drawing becomes which texture.
const SKINS = {
  godzilla: { '#46604f': ['scales', '#34463d'], '#55725d': ['scales', '#40564a'], '#8a9a78': ['hide', '#7b876a'] },
  kong: { '#3b2a22': ['fur', '#2e211b'], '#7a5a48': ['hide', '#5e4538'], '#b98a6d': ['hide', '#8d6a56'], '#c79877': ['hide', '#8f6c5a'] },
  ghidorah: { '#e0a81e': ['gold', '#c18d13'], '#f2c230': ['gold', '#d6a51c'], '#b57a10': ['hide', '#8c5b0a'] },
  mecha: { '#aab4c0': ['metal', '#8f9aa8'], '#6d7886': ['metal', '#59636f'], '#c9d1da': ['metal', '#b4bdc8'] },
};

for (const [key, skins] of Object.entries(SKINS)) {
  const draw = MONSTERS[key].art;
  let tiles = null;
  MONSTERS[key].art = (id) => {
    tiles ||= Object.entries(skins).map(([colour, [kind, base]]) => [colour, texture(kind, base)]);
    let svg = draw(id), defs = '';
    tiles.forEach(([colour, url], i) => {
      const name = `${id}-t${i}`;
      defs += `<pattern id="${name}" patternUnits="userSpaceOnUse" width="110" height="110"><image href="${url}" width="110" height="110"/></pattern>`;
      svg = svg.split(`fill="${colour}"`).join(`fill="url(#${name})"`).split(`stroke="${colour}"`).join(`stroke="url(#${name})"`);
    });
    // soft shadows instead of thick cartoon outlines
    svg = svg.replace(/stroke="#111"/g, 'stroke="#07090a"').replace(/stroke-width="[56]"/g, 'stroke-width="3"');
    // light from the upper left, dark toward the edges, laid over the monster only
    defs += `<radialGradient id="${id}-lit" gradientUnits="userSpaceOnUse" cx="190" cy="170" r="430"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#b9b9b9"/><stop offset="1" stop-color="#2b2b33"/></radialGradient>
      <filter id="${id}-solid" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feImage href="#${id}-none" result="none"/>
        <feMorphology in="SourceAlpha" operator="erode" radius="5" result="inner"/>
        <feGaussianBlur in="inner" stdDeviation="14" result="soft"/>
        <feDiffuseLighting in="soft" surfaceScale="14" diffuseConstant="1.15" lighting-color="#fff4e4" result="light"><feDistantLight azimuth="230" elevation="48"/></feDiffuseLighting>
        <feComposite in="SourceGraphic" in2="light" operator="arithmetic" k1=".85" k2=".35" result="lit"/>
        <feComposite in="lit" in2="SourceAlpha" operator="in"/>
      </filter>`.replace(/<feImage[^>]*\/>/, '');
    svg = svg.replace('<defs>', '<defs>' + defs);
    // Shading is applied to still body parts only: filtering moving mouths and eyes would slow a tablet.
    svg = svg.replace('<g class="body">', `<ellipse cx="250" cy="330" rx="230" ry="300" fill="#fff" opacity=".09"/><g class="body">`);
    if (!key.startsWith('ghid')) svg = svg.replace(/<path d="M(70 620|45 620)/, (m0) => m0.replace('<path ', `<path filter="url(#${id}-solid)" `));
    // vignette behind the character for depth
    return svg.replace('<ellipse cx="250" cy="330"', `<radialGradient id="${id}-vig" cx=".5" cy=".45" r=".7"><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-opacity=".7"/></radialGradient><rect x="-500" width="1500" height="600" fill="url(#${id}-vig)"/><ellipse cx="250" cy="330"`);
  };
}

// ---------- bigger roars: growling throat + breath noise + deep rumble + echo ----------
let echoBuffer = null, noiseBuffer = null;
function bigRoar({ f, len, chest, screech }) {
  const a = ctx(), t = a.currentTime, dur = len + .4;
  if (!noiseBuffer) {
    noiseBuffer = a.createBuffer(1, a.sampleRate * 3, a.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    echoBuffer = a.createBuffer(2, a.sampleRate * 1.4, a.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const e = echoBuffer.getChannelData(ch);
      for (let i = 0; i < e.length; i++) e[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / e.length, 3);
    }
  }
  const master = a.createDynamicsCompressor(), out = a.createGain(), verb = a.createConvolver(), wet = a.createGain();
  out.gain.setValueAtTime(.001, t);
  out.gain.exponentialRampToValueAtTime(.5, t + .18);
  out.gain.setValueAtTime(.5, t + len * .55);
  out.gain.exponentialRampToValueAtTime(.001, t + dur);
  verb.buffer = echoBuffer;
  wet.gain.value = .18;
  out.connect(master);
  out.connect(verb).connect(wet).connect(master);
  master.connect(a.destination);

  const grit = a.createWaveShaper(), throat = a.createBiquadFilter();
  grit.curve = Float32Array.from({ length: 512 }, (_, i) => Math.tanh((i / 256 - 1) * 3.5));
  throat.type = 'lowpass';
  throat.Q.value = 6;
  const top = screech ? 4200 : 1500;
  throat.frequency.setValueAtTime(top * .3, t);
  throat.frequency.exponentialRampToValueAtTime(top, t + len * .35);
  throat.frequency.exponentialRampToValueAtTime(top * .25, t + dur);
  grit.connect(throat).connect(out);

  const bend = (param, base) => {
    param.setValueAtTime(base * .75, t);
    param.exponentialRampToValueAtTime(base * 1.75, t + len * .3);
    param.linearRampToValueAtTime(base * 1.35, t + len * .6);
    param.exponentialRampToValueAtTime(base * .5, t + dur);
  };
  const play = (node) => { node.start(t); node.stop(t + dur); };
  for (const [mult, type, vol] of [[1, 'sawtooth', .32], [1.013, 'sawtooth', .3], [1.51, 'square', .12], [.5, 'triangle', .4]]) {
    const o = a.createOscillator(), v = a.createGain(), wobble = a.createOscillator(), depth = a.createGain();
    o.type = type;
    bend(o.frequency, f * mult);
    wobble.frequency.value = screech ? 19 : 31;
    depth.gain.value = f * mult * (screech ? .22 : .12);
    wobble.connect(depth).connect(o.frequency);
    v.gain.value = vol;
    o.connect(v).connect(grit);
    play(o);
    play(wobble);
  }
  const breath = a.createBufferSource(), band = a.createBiquadFilter(), air = a.createGain();
  breath.buffer = noiseBuffer;
  band.type = 'bandpass';
  band.Q.value = 1.3;
  bend(band.frequency, screech ? 2200 : 520);
  air.gain.value = .55;
  breath.connect(band).connect(air).connect(grit);
  play(breath);

  if (chest) for (let i = 0; i < 10; i++) tone(115, dur + i * .11, .1, 'sine', .55, 52);
  return len * 1000 + (chest ? 1500 : 300);
}
