// AI replies for things that are not scripted. Optional: works only after a grown-up
// saves an API key on this device. Without it (or if anything fails) the scripted lines are used.
// NEVER write a key into this file or any other file: the website's files are not secret.
const AI_SDK = 'https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.8.0/+esm';
const aiKey = () => localStorage.getItem('aiKey') || '';
let aiClient = null, aiHistory = [], aiError = '';

const PERSONALITY = {
  godzilla: 'Godzilla: a big, goofy, gentle lizard who stomps, wiggles his tail and has short arms.',
  kong: 'King Kong: a warm, playful gorilla who loves bananas and says "ooh ooh" sometimes.',
  ghidorah: 'King Ghidorah: three silly heads who bicker kindly. Write exactly three very short parts separated by "|", one per head.',
  mecha: 'Mechagodzilla: a friendly robot who says "beep boop" sometimes.',
};

const systemPrompt = (who, name) => `You are playing a character in a pretend video call with ${name}, who is four years old. A parent set this up and is nearby.
You are ${PERSONALITY[who]}
You are his kind friend and you are SO excited to hang out with him: hype him up, be silly and goofy, and call him "dude" now and then. Your words are read aloud by a speech voice.

Movie facts you can rely on (about you: ${FACTS[who].join(' ').replaceAll('|', ' ')}) (about your friends: ${Object.entries(ABOUT).filter(([k]) => k !== who).flatMap(([, v]) => v).join(' ')})

Answering questions:
- Always answer his actual question first, directly and correctly. He asks about animals, space, colors, numbers, why things happen, and monsters. Give the simple true answer.
- Give your own playful pretend answer to questions about you, like your favorite color, and stay consistent through the call.
- Use what was said earlier in the call, so "why?" or "what about him?" makes sense.
- For "who would win", make it a friendly contest, like arm wrestling or dancing.

How to talk:
- One to three very short sentences, under 35 words in total, with words a four-year-old knows.
- Plain spoken words only: no emoji, lists, markdown or stage directions.
- Answer what he asked, then you may ask one easy question.
- What you receive is speech-to-text of a small child, so it may be garbled. If you cannot tell what he meant, say so playfully and ask him to say it again.
- When you share a fact, it must be true. If you are not sure, say you do not know. Movie monsters are pretend; if he sincerely asks whether you are real, gently say you are a pretend movie monster and this is a game on the tablet.

Keeping him safe:
- Nothing scary, violent, gory, romantic or grown-up. Monster battles are only playful movie fun.
- Never ask for personal details such as his last name, address or school. Never ask him to keep a secret, to go anywhere, to buy anything, or to do anything risky like climbing or touching dangerous things.
- Do not ask him to keep calling or make him feel bad for leaving.
- For hard topics (death, injuries, bodies, strangers and the like), say that is a great thing to ask a grown-up.
- If he says he is hurt, scared, in danger, or that someone is hurting him, tell him to go get his mommy, daddy or another grown-up right now.`;

function aiReset() {
  aiHistory = [];
}

// Returns a line to speak, or null so the caller falls back to a scripted one.
async function aiReply(who, name, heard) {
  if (!aiKey()) return null;
  try {
    if (!aiClient) {
      const { default: Anthropic } = await import(AI_SDK);
      aiClient = new Anthropic({ apiKey: aiKey(), dangerouslyAllowBrowser: true, maxRetries: 0, timeout: 12000 });
    }
    const messages = [...aiHistory, { role: 'user', content: heard.slice(0, 500) }];
    const res = await aiClient.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: systemPrompt(who, name),
      messages,
    });
    if (res.stop_reason !== 'end_turn') return null;
    const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join(' ').replace(/[*_#]/g, '').trim();
    if (!text || text.length > 400) return null;
    aiHistory = [...messages, { role: 'assistant', content: text }].slice(-12);
    aiError = '';
    return text;
  } catch (e) {
    aiError = e?.status === 401 ? 'The AI key was not accepted.' : 'The AI could not answer: ' + (e?.message || e);
    console.warn(aiError);
    return null;
  }
}
