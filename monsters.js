// Characters: goofy hand-drawn SVG art + voices + scripted lines.
// Every word a monster can say is in this file. Edit freely.
// Lines call him Santo. The name box under Grown-ups can change it.

const eye = (x, y, r, iris) => {
  const slit = !['#7a4a1e', '#ff1a1a'].includes(iris); // apes and robots have round pupils
  return `<g class="eye"><ellipse cx="${x}" cy="${y}" rx="${r * 1.02}" ry="${r * .78}" fill="#07090a"/>
<ellipse cx="${x}" cy="${y + r * .06}" rx="${r * .82}" ry="${r * .56}" fill="${iris}"/>
<ellipse cx="${x}" cy="${y + r * .2}" rx="${r * .6}" ry="${r * .3}" fill="#fff" opacity=".18"/>
<ellipse cx="${x}" cy="${y + r * .06}" rx="${slit ? r * .13 : r * .32}" ry="${slit ? r * .5 : r * .32}" fill="#050505"/>
<circle cx="${x + r * .27}" cy="${y - r * .14}" r="${r * .14}" fill="#fff"/>
<circle cx="${x - r * .24}" cy="${y + r * .26}" r="${r * .07}" fill="#fff" opacity=".8"/>
<path d="M${x - r * 1.12} ${y - r * .18} Q${x} ${y - r * 1.15} ${x + r * 1.12} ${y - r * .18}" fill="none" stroke="#07090a" stroke-width="${r * .3}" stroke-linecap="round"/></g>`;
};

// Mouth: the .jaw group scales open and closed while talking.
const mouth = (x, y, w, h) => `<g class="jaw"><path d="M${x - w} ${y} Q${x} ${y - 8} ${x + w} ${y} Q${x + w * .8} ${y + h} ${x} ${y + h} Q${x - w * .8} ${y + h} ${x - w} ${y}Z" fill="#5a0f1c" stroke="#111" stroke-width="5"/>
<ellipse cx="${x}" cy="${y + h * .75}" rx="${w * .55}" ry="${h * .2}" fill="#ff6b81"/>
<path d="M${x - w * .8} ${y} l${w * .16} ${h * .26} l${w * .16} ${-h * .26} l${w * .16} ${h * .26} l${w * .16} ${-h * .26} M${x + w * .16} ${y} l${w * .16} ${h * .26} l${w * .16} ${-h * .26} l${w * .16} ${h * .26} l${w * .16} ${-h * .26}" fill="#fff"/></g>`;

const scene = (sky1, sky2, id, inner) => `<svg viewBox="0 0 500 600" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs>
<rect x="-500" width="1500" height="600" fill="url(#${id})"/>
<path fill="#00000055" d="M-300 600V420h60v-60h50v90h40V390h70v80h50V340h45v150h60V430h55v50h70V370h50v100h60V320h55v140h60V400h70v90h60V380h60v220z"/>
${inner}</svg>`;

const godzillaArt = (id) => scene('#12304f', '#3aa7a0', id, `<g class="body">
${[[120,230,-45],[105,310,-65],[110,400,-80],[135,150,-25],[380,230,45],[395,310,65],[390,400,80],[365,150,25]].map(([x,y,a]) =>
  `<path transform="translate(${x} ${y}) rotate(${a})" d="M-30 20 L-8 -48 L4 -18 L16 -40 L32 20Z" fill="#7fe9ff" stroke="#111" stroke-width="4"/>`).join('')}
<path d="M70 620 Q80 430 140 360 Q105 180 180 125 Q250 80 320 125 Q395 180 360 360 Q420 430 430 620Z" fill="#46604f" stroke="#111" stroke-width="6"/>
<path d="M165 620 Q170 470 250 440 Q330 470 335 620Z" fill="#8a9a78"/>
<ellipse cx="250" cy="290" rx="105" ry="72" fill="#55725d"/>
${eye(197, 200, 30, '#f5a623')}${eye(303, 200, 30, '#f5a623')}
<path d="M160 160 L230 178 M340 160 L270 178" stroke="#111" stroke-width="11" stroke-linecap="round"/>
<circle cx="222" cy="262" r="7" fill="#111"/><circle cx="278" cy="262" r="7" fill="#111"/>
${mouth(250, 298, 85, 90)}</g>`);

const kongArt = (id) => scene('#ff9a56', '#5b2a6e', id, `<g class="body">
<path d="M45 620 Q55 420 150 390 L350 390 Q445 420 455 620Z" fill="#3b2a22" stroke="#111" stroke-width="6"/>
<ellipse cx="250" cy="520" rx="90" ry="70" fill="#7a5a48"/>
<circle cx="107" cy="250" r="38" fill="#b98a6d" stroke="#111" stroke-width="6"/><circle cx="393" cy="250" r="38" fill="#b98a6d" stroke="#111" stroke-width="6"/>
<path d="M120 300 Q100 100 215 105 L250 75 L285 105 Q400 100 380 300 Q370 440 250 440 Q130 440 120 300Z" fill="#3b2a22" stroke="#111" stroke-width="6"/>
<path d="M155 230 Q160 165 215 180 Q250 195 285 180 Q340 165 345 230 Q385 330 330 390 Q290 425 250 425 Q210 425 170 390 Q115 330 155 230Z" fill="#c79877"/>
${eye(205, 235, 27, '#7a4a1e')}${eye(295, 235, 27, '#7a4a1e')}
<path d="M165 195 Q205 180 240 205 M335 195 Q295 180 260 205" stroke="#111" stroke-width="12" fill="none" stroke-linecap="round"/>
<ellipse cx="232" cy="291" rx="11" ry="8" fill="#111"/><ellipse cx="268" cy="291" rx="11" ry="8" fill="#111"/>
${mouth(250, 325, 68, 82)}</g>`);

// One King Ghidorah head, drawn around (x,y), with its neck.
const head = (x, y, n) => `<g class="neck n${n}">
<path d="M250 520 Q${x} 420 ${x} ${y + 40}" stroke="#111" stroke-width="70" fill="none" stroke-linecap="round"/>
<path d="M250 520 Q${x} 420 ${x} ${y + 40}" stroke="#e0a81e" stroke-width="58" fill="none" stroke-linecap="round"/>
<g class="head h${n}">
<path d="M${x - 40} ${y - 30} Q${x - 85} ${y - 100} ${x - 55} ${y - 110} Q${x - 45} ${y - 65} ${x - 15} ${y - 48}Z M${x + 40} ${y - 30} Q${x + 85} ${y - 100} ${x + 55} ${y - 110} Q${x + 45} ${y - 65} ${x + 15} ${y - 48}Z" fill="#fff1b8" stroke="#111" stroke-width="4"/>
<path d="M${x - 62} ${y - 15} Q${x - 50} ${y - 65} ${x} ${y - 58} Q${x + 50} ${y - 65} ${x + 62} ${y - 15} Q${x + 58} ${y + 62} ${x} ${y + 68} Q${x - 58} ${y + 62} ${x - 62} ${y - 15}Z" fill="#f2c230" stroke="#111" stroke-width="5"/>
${eye(x - 25, y - 18, 16, '#d4145a')}${eye(x + 25, y - 18, 16, '#d4145a')}
${mouth(x, y + 18, 40, 46)}</g></g>`;

const ghidorahArt = (id) => scene('#1b1038', '#8b2fc9', id, `<g class="body">
<path d="M240 460 L10 160 Q40 300 0 320 Q60 340 40 400 Q110 400 100 480 Q170 460 240 540Z M260 460 L490 160 Q460 300 500 320 Q440 340 460 400 Q390 400 400 480 Q330 460 260 540Z" fill="#b57a10" stroke="#111" stroke-width="5"/>
${head(130, 250, 1)}${head(370, 250, 3)}${head(250, 165, 2)}
<path d="M140 620 Q150 450 250 440 Q350 450 360 620Z" fill="#e0a81e" stroke="#111" stroke-width="6"/>
</g>`);

const MONSTERS = {
  godzilla: {
    name: 'Godzilla', art: godzillaArt, voices: [{ pitch: .8, rate: .98 }], roar: { f: 95, len: 2.0 },
    hello: ['Ohhh! It is Santooooo! Lets gooo! What is up, duuude? How you doing?! It is your buddy Godzilla! Stomp stomp, I am so happy!'],
    chat: ['No way, dude! That is AWESOME!', 'Santo, my main dude! Tail high five! Whap!', 'Lets gooo! You are the coolest friend ever!', 'You are my best buddy, Santo.', 'I love talking with my friend Santo!', 'Whoa, really? Tell me more!', 'Ha ha ha! You are so funny, Santo.', 'My big lizard ears heard you!', 'That is awesome! What did you do today?', 'Hmm, Godzilla likes that. What is your favorite color?', 'Can you show me your biggest roar?', 'Show me your muscles! Wow, so strong!'],
    quiet: ['Santo? Are you still there?', 'Psst. Can you roar like me?', 'I am wiggling my tail. Can you wiggle too?'],
    roared: ['WHOA! That was a GIANT roar! You scared my socks off. And I do not even wear socks!'],
    dance: ['Dance party! Stomp, stomp, wiggle, wiggle!'],
    snack: ['Yum! Chomp chomp! Uh oh. BURP! Excuse me!'],
    joke: ['I tried to tie my shoes, but my arms are too short!', 'I sneezed and my blue fire toasted my own sandwich!', 'Kong thinks he is tall. I just stand on my tippy toes!'],
    love: ['Aww. Godzilla loves you too, Santo. Big lizard hug!'],
    bye: ['Bye bye, Santo! Stomp you later!'],
  },
  kong: {
    name: 'King Kong', art: kongArt, voices: [{ pitch: .9, rate: 1.05 }], roar: { f: 150, len: 1.6, chest: true },
    hello: ['Ohhh! It is Santooooo! Lets gooo! What is up, duuude? How you doing?! It is your buddy Kong! Ooh ooh ah ah!'],
    chat: ['Duuude! No way! That is so cool!', 'Santo, my best bud! Fist bump! Boom!', 'Lets gooo! I love hanging out with you!', 'I am so happy you called me, friend!', 'What made you smile today, Santo?', 'Ooh ooh! I like that!', 'Wow, Santo, you are so smart.', 'Kong is listening. Tell me more!', 'Ha ha! That tickles my brain!', 'What is your favorite animal?', 'Can you beat your chest like me?', 'High five! SMACK! Nice one!'],
    quiet: ['Santo? Where did you go? Peekaboo!', 'Can you make a funny face for Kong?', 'Pat your head, Santo! Kong is doing it too.'],
    roared: ['Ooh ah ah! What a mighty roar! You are the king of the jungle!'],
    dance: ['Monkey dance! Go Kong, go Santo!'],
    snack: ['A banana! My favorite! Nom nom nom. Thank you, buddy!'],
    joke: ['I put a banana in my ear. Now I cannot hear. Because there is a banana in my ear!', 'I tried to take a bath, but I only fit my big toe!', 'Godzilla says he is the king. But look at my fancy hair!'],
    love: ['Kong loves you too, buddy. Giant gorilla hug!'],
    bye: ['Bye bye, Santo! Kong is going to take a banana nap!'],
  },
  ghidorah: {
    name: 'King Ghidorah', art: ghidorahArt, voices: [{ pitch: 1.15, rate: 1.12 }, { pitch: .85, rate: 1.02 }, { pitch: 1.3, rate: 1.15 }], roar: { f: 420, len: 1.8, screech: true },
    hello: ['Ohhh! It is Santooooo!|Lets gooo! What is up, duuude?|How you doing?!'],
    chat: ['No way, dude!|No WAY!|Way!', 'Triple high five!|Boom boom!|Hey, I do not have hands!', 'Santo is the coolest!|Our coolest friend!|Lets gooo!', 'You are our friend!|Our best friend!|Our best, best, best friend!', 'Ooh, interesting!|Very interesting!|I was not listening. Say it again!', 'I like you, Santo.|No, I like Santo more!|We ALL like Santo!', 'What is your favorite food?|Is it pizza?|I hope it is pizza!', 'Which head is your favorite?|Pick me!|No, pick me, pick me!', 'Tell us more!|Yes, more!|More, more, more!'],
    quiet: ['Santo?|Are you hiding?|Peekaboo! Peekaboo! Peekaboo!', 'Can you count to three?|One for me, two for him,|and three for me!'],
    roared: ['WOW!|What a roar!|My ears are wiggling!'],
    dance: ['Dance time!|Wiggle your neck!|Whoa, I am getting all tangled up!'],
    snack: ['A snack! Mine!|No, mine!|Too late. I ate it. Yummy!'],
    joke: ['Who tooted?|Not me!|Hee hee. It was me!', 'My necks are tied in a knot!|Again?|It is not my fault!', 'I want to go left!|I want to go right!|I want a nap!'],
    love: ['We love you!|So much!|Three times as much!'],
    bye: ['Bye Santo!|See you soon!|Bye bye bye bye bye!'],
  },
};

// What the monsters recognise when "understand words" is on.
const KEYWORDS = [
  [/\b(bye|goodbye|see you)\b/i, 'bye'],
  [/\b(fact|facts|tell me)\b/i, 'fact'],
  [/\b(love|hug)\b/i, 'love'],
  [/\b(roar|rawr|raw)\b/i, 'roar'],
  [/\b(dance|dancing)\b/i, 'dance'],
  [/\b(eat|food|hungry|snack|banana|pizza|cookie)\b/i, 'snack'],
  [/\b(funny|joke|silly|toot|fart|poop)\b/i, 'joke'],
  [/\b(hi|hello|hey)\b/i, 'hello'],
];

const mechaArt = (id) => scene('#0a1a2f', '#a3283c', id, `<g class="body">
${[[135,170,-35],[110,260,-70],[110,360,-80],[365,170,35],[390,260,70],[390,360,80]].map(([x,y,a]) =>
  `<path transform="translate(${x} ${y}) rotate(${a})" d="M-26 20 L0 -55 L26 20Z" fill="#6d7886" stroke="#111" stroke-width="4"/>`).join('')}
<path d="M70 620 L95 430 L155 370 L135 180 L195 105 L305 105 L365 180 L345 370 L405 430 L430 620Z" fill="#aab4c0" stroke="#111" stroke-width="6"/>
<path d="M175 620 L185 475 L250 445 L315 475 L325 620Z" fill="#6d7886" stroke="#111" stroke-width="5"/>
<circle cx="250" cy="540" r="34" fill="#ff3b30" stroke="#111" stroke-width="6"/>
<path d="M150 225 L210 150 L290 150 L350 225 L335 345 L165 345Z" fill="#c9d1da" stroke="#111" stroke-width="5"/>
${eye(200, 210, 28, '#ff1a1a')}${eye(300, 210, 28, '#ff1a1a')}
<path d="M158 168 L235 190 M342 168 L265 190" stroke="#111" stroke-width="12"/>
${[[170,315],[330,315],[215,125],[285,125],[130,500],[370,500]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#4a525c"/>`).join('')}
${mouth(250, 290, 78, 82)}</g>`);

MONSTERS.mecha = {
  name: 'Mechagodzilla', art: mechaArt, voices: [{ pitch: .7, rate: 1 }], roar: { f: 260, len: 1.6, screech: true },
  hello: ['Beep boop! Ohhh! It is Santooooo! Lets gooo! What is up, duuude? How you doing?! My robot heart is going boom boom!'],
  chat: ['Beep beep! No way, dude! Awesomeness level one million!', 'Robot fist bump! Clank! Lets gooo!', 'Friend Santo, you are super duper cool!', 'Beep! That is very cool, Santo.', 'Saving that in my robot memory. You are my friend.', 'Boop boop. Tell me more, buddy!', 'My computer says you are awesome.', 'What did you play today, Santo?', 'Can you do a robot walk with me?'],
  quiet: ['Beep. Santo? My sensors miss you.', 'Can you talk like a robot? Beep boop!'],
  roared: ['Warning! Super mighty roar detected! Amazing, Santo!'],
  dance: ['Activating robot dance. Beep, boop, wiggle!'],
  snack: ['A battery! Crunch! Recharging. Thank you, friend!'],
  joke: ['I tried to eat a computer chip. I thought it was a potato chip!', 'Excuse me. My robot tummy made a beep toot!', 'I took a bath. Now my knees go squeak, squeak!'],
  love: ['Robot heart at one hundred percent. I love you too, Santo!'],
  bye: ['Powering down. Bye bye, Santo! Beep!'],
};

// Movie facts. FACTS: said by the monster about itself. ABOUT: said about a friend.
const FACTS = {
  godzilla: ['My very first movie came out in Japan in 1954. That was a long, long time ago!', 'In Japan they call me Gojira.', 'My Japanese name mixes the words for gorilla and whale!', 'I can shoot atomic breath, and my back spikes light up!', 'People call me the King of the Monsters!', 'I have my very own star on the Hollywood Walk of Fame!'],
  kong: ['My very first movie came out in 1933!', 'My home is a place called Skull Island.', 'In my first movie, I climbed the Empire State Building, a very tall building in New York!', 'In the movie Godzilla versus Kong, I swing a giant axe!', 'In one of my movies, I meet a young ape named Suko!', 'Godzilla and I first battled in a movie in 1962!'],
  ghidorah: ['We have three heads!|Two tails!|And two giant wings!', 'Our first movie|came out|in 1964!', 'We are golden!|So shiny!|Very, very shiny!', 'We shoot|zappy gravity beams|from our mouths!', 'In lots of our stories,|we come|from outer space!'],
  mecha: ['I am a giant robot built to look like Godzilla.', 'My first movie came out in 1974.', 'In my first movie, aliens from space built me!', 'In some movies, people built me instead.', 'In Godzilla versus Kong, Godzilla and Kong teamed up to stop me. Teamwork wins!'],
};
const ABOUT = {
  godzilla: ['Godzilla is called the King of the Monsters!', 'Godzilla first showed up in a movie in Japan in 1954.', 'Godzilla has atomic breath, and the back spikes light up!'],
  kong: ['King Kong lives on Skull Island!', 'Kong was in a movie way back in 1933.', 'Kong swings a giant axe in Godzilla versus Kong!'],
  ghidorah: ['King Ghidorah has three heads, two tails, and two big wings!', 'King Ghidorah is golden and shoots zappy gravity beams!', 'King Ghidorah first showed up in a movie in 1964.'],
  mecha: ['Mechagodzilla is a giant robot that looks like Godzilla!', 'Mechagodzilla first showed up in a movie in 1974.', 'Godzilla and Kong teamed up to stop Mechagodzilla in Godzilla versus Kong!'],
};
for (const [key, m] of Object.entries(MONSTERS)) {
  m.fact = FACTS[key].map((f) => (key === 'ghidorah' ? 'Want to know something, Santo?|' + f : 'Hey Santo, want to know something cool? ' + f));
  for (const other of Object.keys(ABOUT)) m['about_' + other] = ABOUT[other].map((f) => 'Oh, I know this one, Santo! ' + f);
}
// Checked in order, so "Mechagodzilla" comes before "Godzilla".
const TOPICS = [
  [/mecha|robot/i, 'mecha'],
  [/ghid|three.?head/i, 'ghidorah'],
  [/kong/i, 'kong'],
  [/zilla/i, 'godzilla'],
];
