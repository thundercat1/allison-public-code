// Word parts and how they fit. No drawing in here.
// Main words: v = action, n = thing, a = describing word. "past" is used in "able to be ___".
const ROOT = {
  play: { v: 1, past: 'played' }, pack: { v: 1, past: 'packed' }, read: { v: 1, past: 'read' }, build: { v: 1, past: 'built' },
  spell: { v: 1, past: 'spelled' }, use: { v: 1, past: 'used' }, heat: { v: 1, past: 'heated' }, like: { v: 1, past: 'liked' }, view: { v: 1, past: 'viewed' },
  help: { v: 1, n: 1, past: 'helped' }, care: { n: 1 }, hope: { n: 1 }, color: { n: 1 }, fear: { n: 1 }, joy: { n: 1 },
  kind: { a: 1 }, fair: { a: 1 }, happy: { a: 1 }, tidy: { a: 1 }
};
const PRE = { un: 'means “not” or “do the opposite”', re: 'means “again”', mis: 'means “the wrong way”', pre: 'means “before”', dis: 'means “not” or “opposite”' };
const SUF = { ful: 'means “full of”', less: 'means “without”', er: 'means “someone or something that does it”', able: 'means “able to be”', ness: 'turns a describing word into a thing' };
const REAL = new Set(`replay repack reread rebuild reuse reheat review misread misspell misuse preview preheat unpack unkind unfair unhappy untidy unlike dislike
player packer reader builder speller user heater viewer helper playable readable usable likable viewable
playful helpful careful hopeful colorful fearful joyful helpless careless hopeless colorless fearless joyless useful useless
kindness fairness happiness tidiness unkindness unfairness unhappiness untidiness unhelpful unplayable unreadable unusable unlikable reusable rebuildable`.split(/\s+/));
// Real words whose meaning is not quite the sum of their parts.
const SPECIAL = {
  review: 'to look at again', preview: 'a look at something before', unpack: 'to take things out of a bag or box', unlike: 'not the same as', dislike: 'to not like',
  playful: 'full of fun', useful: 'full of use, or helpful', useless: 'without any use', careful: 'full of care, so nothing goes wrong', careless: 'without care', likable: 'easy to like', unlikable: 'not easy to like',
  helpless: 'without help, or not able to do it alone', unhappiness: 'being not happy', unhelpful: 'not full of help', player: 'someone who plays', user: 'someone who uses something', helper: 'someone who helps', heater: 'something that heats'
};
const join = (p, r, s) => {
  if (s && /[^e]e$/.test(r) && /^[aeiou]/.test(s)) r = r.slice(0, -1);
  if (s && /[^aeiou]y$/.test(r)) r = r.slice(0, -1) + 'i';
  return p + r + s;
};
// Returns { ok, text }: the meaning, or a plain reason the parts do not fit.
function meaning(p, r, s) {
  const w = join(p, r, s), R = ROOT[r];
  if (REAL.has(w) && SPECIAL[w]) return { ok: true, text: SPECIAL[w] };
  const no = text => ({ ok: false, text });
  let kind = R.v ? 'v' : R.n ? 'n' : 'a', text = r;
  const verb = p === 're' ? `${r} again` : p === 'mis' ? `${r} the wrong way` : p === 'pre' ? `${r} before` : p ? `do the opposite of ${r}` : r;
  if ((s === 'able' || s === 'er') && !R.v) return no(`-${s} needs an action word, like “play.” You can’t “${r}” something.`);
  if ((s === 'ful' || s === 'less') && !R.n) return no(`-${s} needs a thing you can have, like “hope.” Try it with another main word.`);
  if (s === 'ness' && !R.a) return no(`-ness needs a describing word, like “kind.” Try it with another main word.`);
  const wrongPre = p && p !== 'un' && p !== 'dis';
  if (s === 'able') {
    const able = `able to be ${R.past}`;
    text = !p ? able : p === 'un' || p === 'dis' ? `not ${able}` : `${able} ${p === 're' ? 'again' : p === 'mis' ? 'the wrong way' : 'before'}`;
  } else if (s === 'er') text = `someone or something that can ${verb}`;
  else if (s === 'ness') { if (wrongPre) return no(`${p}- needs an action word. “${r}” is a describing word.`); text = p ? `being not ${r}` : `being ${r}`; }
  else if (s) { if (wrongPre) return no(`${p}- needs an action word. “${join('', r, s)}” is a describing word.`); text = `${p ? 'not ' : ''}${s === 'ful' ? 'full of' : 'without'} ${r}`; }
  else if (kind === 'v') text = `to ${verb}`;
  else if (kind === 'a') { if (wrongPre) return no(`${p}- needs an action word, like “play.” “${r}” is a describing word.`); text = `not ${r}`; }
  else { if (wrongPre) return no(`${p}- needs an action word here. “${r}” is a thing.`); text = `no ${r}`; }
  return { ok: true, text };
}
