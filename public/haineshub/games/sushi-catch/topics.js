// What Maki can teach. Each topic either makes fresh questions (make) or draws from a list (bank).
// A question is { q, right, wrong: [three], why }. A bank row is [question, right, wrong, wrong, wrong, why].
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const one = a => a[R(0, a.length - 1)];
const shuffle = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
// Three different wrong numbers, taken from likely slips first, then from nearby numbers.
function near(right, slips, step = 1) {
  const out = new Set(slips.filter(n => n > 0 && n !== right && Number.isInteger(n)));
  for (let k = 1; out.size < 3; k++) { if (right + k * step > 0) out.add(right + k * step); if (right - k * step > 0) out.add(right - k * step); }
  return shuffle([...out].slice(0, 3));
}
const num = (q, right, slips, why, step) => ({ q, right: String(right), wrong: near(right, slips, step).map(String), why });

const TOPICS = [
  { name: 'Times tables', keys: 'times multiply multiplication multiplying table tables product', make() {
    const a = R(2, 10), b = R(2, 10); return num(`${a} × ${b} = ?`, a * b, shuffle([a * (b + 1), a * (b - 1), (a + 1) * b]), `${a} groups of ${b} make ${a * b}.`); } },
  { name: 'Division', keys: 'divide division dividing divided share sharing quotient', make() {
    const a = R(2, 10), b = R(2, 10); return num(`${a * b} ÷ ${a} = ?`, b, shuffle([b + 1, b - 1, b + 2]), `${a} × ${b} = ${a * b}, so ${a * b} ÷ ${a} = ${b}.`); } },
  { name: 'Adding and subtracting', keys: 'add adding addition plus subtract subtracting subtraction minus sum difference', make() {
    const a = R(120, 680), b = R(105, 300);
    if (Math.random() < .5) return num(`${a} + ${b} = ?`, a + b, shuffle([a + b - 10, a + b + 10, a + b + 100]), `Add the hundreds, tens and ones: ${a} + ${b} = ${a + b}.`, 10);
    return num(`${a + b} − ${b} = ?`, a, shuffle([a + 10, a - 10, a + 100]), `Check it by adding: ${a} + ${b} = ${a + b}.`, 10); } },
  { name: 'Rounding', keys: 'round rounding estimate estimating nearest', make() {
    const ten = Math.random() < .5, s = ten ? 10 : 100; let n; do n = ten ? R(12, 989) : R(110, 890); while (n % s === 0);
    const r = Math.round(n / s) * s, lo = Math.floor(n / s) * s;
    return num(`Round ${n} to the nearest ${ten ? 'ten' : 'hundred'}.`, r, [lo === r ? r + s : lo], n % s === s / 2 ? `${n} is exactly halfway between ${lo} and ${lo + s}. Halfway rounds up.` : `${n} is between ${lo} and ${lo + s}. It is closer to ${r}.`, s); } },
  { name: 'Fractions', keys: 'fraction fractions half halves third thirds fourth fourths eighth numerator denominator', make() {
    const k = R(1, 3);
    if (k === 1) { const [a, b, c, d] = one([[1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 4, 8], [1, 3, 2, 6], [2, 3, 4, 6], [1, 4, 2, 8], [3, 4, 6, 8]]);
      const wrong = shuffle(['1/8', '5/6', '3/8', '5/8', '7/8', '1/6']).filter(f => { const [n, m] = f.split('/'); return n * b !== a * m; }).slice(0, 3);
      return { q: `Which fraction is the same amount as ${a}/${b}?`, right: `${c}/${d}`, wrong, why: `Cut each piece of ${a}/${b} into ${d / b} equal parts and you get ${c}/${d}. It is the same amount.` }; }
    if (k === 2) { const n = R(1, 5), [b, s] = one([[[2, 3, 4, 6], 0], [[3, 4, 6, 8], 0]]);
      return { q: `Which is the biggest piece of cake?`, right: `1/${b[0]}`, wrong: b.slice(1).map(d => `1/${d}`), why: `Cutting a cake into fewer pieces makes each piece bigger. 1/${b[0]} is the biggest.` }; }
    const d = one([4, 6, 8]), [x, y, z, w] = shuffle([1, 2, 3, 4, 5, 6, 7].filter(n => n < d)).slice(0, 4).concat(d + 1).slice(0, 4).sort((p, q) => q - p);
    return { q: `Which fraction is greatest?`, right: `${x}/${d}`, wrong: [y, z, w].map(n => `${n}/${d}`), why: `The pieces are all the same size, so the most pieces wins. ${x}/${d} has the most.` }; } },
  { name: 'Area and perimeter', keys: 'area perimeter rectangle rectangles shape shapes geometry square', make() {
    let a = R(3, 9), b; do b = R(2, 8); while (b === a || a * b === 2 * (a + b)); const A = a * b, P = 2 * (a + b);
    return Math.random() < .5 ? num(`A rectangle is ${a} feet long and ${b} feet wide. What is its area in square feet?`, A, [P, a + b], `Area is the space inside. ${a} × ${b} = ${A}.`)
      : num(`A rectangle is ${a} feet long and ${b} feet wide. What is its perimeter in feet?`, P, [A, a + b], `Perimeter is the distance around. ${a} + ${b} + ${a} + ${b} = ${P}.`); } },
  { name: 'Weather and climate', keys: 'weather climate rain snow storm storms season seasons temperature thermometer', bank: [
    ['Which one tells about climate, not weather?', 'Deserts are dry most years', 'It is raining now', 'It was windy at recess', 'Snow may fall tonight', 'Climate is the usual pattern over many years. Weather is what happens day to day.'],
    ['What tool measures temperature?', 'Thermometer', 'Rain gauge', 'Wind vane', 'Ruler', 'A thermometer shows how hot or cold something is.'],
    ['What does a rain gauge measure?', 'How much rain fell', 'How fast wind blows', 'How hot it is', 'How cloudy it is', 'Rain collects in the gauge so you can measure it.'],
    ['What does a wind vane show?', 'Which way wind blows', 'How much it rained', 'How cold it is', 'When the sun sets', 'A wind vane points to where the wind is coming from.'],
    ['What is weather?', 'What the air is like right now', 'The usual pattern over many years', 'A kind of map', 'The shape of the land', 'Weather can change from hour to hour.'],
    ['What is climate?', 'The usual weather over many years', 'The weather today', 'A big storm', 'The time of day', 'Scientists look at many years of weather to describe a climate.'],
    ['Which is usually true near the North Pole?', 'It is cold most of the year', 'It is hot all year', 'It rains every day', 'It has no ice', 'Places near the poles have cold climates.'],
    ['How can a flood wall help a town?', 'It holds water back', 'It stops the rain', 'It makes wind slower', 'It warms the town', 'People can’t stop the rain, but they can build things that lower the danger.'],
    ['What does a lightning rod do?', 'Carries lightning safely to the ground', 'Stops the thunder', 'Makes the rain stop', 'Lights up the house', 'It gives lightning a safe path so it is less likely to harm a building.'],
    ['You hear thunder at recess. What should you do?', 'Go inside', 'Stand under a tree', 'Keep playing', 'Climb the slide', 'If you can hear thunder, lightning is close enough to be dangerous.'],
    ['A place has hot summers and very little rain. What is it most like?', 'A desert', 'A rain forest', 'The Arctic', 'A swamp', 'Deserts get very little rain.'],
    ['How do scientists find a weather pattern?', 'They record weather for a long time', 'They look outside once', 'They guess', 'They ask one person', 'Patterns only show up when you have lots of data.'] ] },
  { name: 'Animals and traits', keys: 'animal animals trait traits plant plants life cycle cycles habitat habitats inherit inherited science survive', bank: [
    ['Which trait does a puppy get from its parents?', 'Fur color', 'Knowing how to sit', 'A red collar', 'A scar', 'Inherited traits are passed from parents to their young.'],
    ['Which one is learned, not inherited?', 'Riding a bike', 'Eye color', 'Number of toes', 'Natural hair color', 'Nobody is born knowing how to ride a bike.'],
    ['What comes first in a butterfly’s life?', 'Egg', 'Caterpillar', 'Chrysalis', 'Adult butterfly', 'The order is egg, caterpillar, chrysalis, butterfly.'],
    ['What does a tadpole grow into?', 'A frog or toad', 'A fish', 'A snake', 'A turtle', 'Tadpoles grow legs and lose their tails.'],
    ['What do all living things do in their life cycles?', 'Are born, grow, and die', 'Learn to fly', 'Lay eggs', 'Grow fur', 'Life cycles look different, but all have a beginning, growth and an end.'],
    ['How does white fur help an arctic fox in winter?', 'It blends in with snow', 'It helps it swim', 'It makes it louder', 'It scares fish', 'Blending in is called camouflage.'],
    ['Why do cactuses have thick stems?', 'To store water', 'To catch bugs', 'To move around', 'To make shade for people', 'Stored water helps a cactus live through dry times.'],
    ['A pond dries up. Which animal has the hardest time?', 'A fish', 'A hawk', 'A rabbit', 'A fox', 'Fish need water to breathe, so they can’t leave when the pond dries up.'],
    ['Why do some animals live in groups?', 'It helps them find food and stay safe', 'They like the noise', 'They can’t walk alone', 'They all look alike', 'More eyes can spot danger and food.'],
    ['Two sunflowers have the same parents. One got very little sun. What will it likely be?', 'Smaller', 'Bigger', 'A rose', 'Exactly the same', 'The environment can change how a living thing grows.'],
    ['What is a habitat?', 'The place where a living thing lives', 'An animal’s baby', 'A kind of food', 'Something you do every day', 'A habitat gives food, water, shelter and space.'],
    ['How do sharp claws help an eagle?', 'They help it catch food', 'They help it see', 'They keep it warm', 'They help it sing', 'Eagles grab their food with their claws, called talons.'] ] },
  { name: 'Forces and magnets', keys: 'force forces motion magnet magnets magnetic push pull gravity friction move', bank: [
    ['What is a force?', 'A push or a pull', 'A kind of light', 'A sound', 'A color', 'Every push or pull is a force.'],
    ['Two teams pull a rope equally hard. What happens?', 'The rope stays still', 'It moves left', 'It moves right', 'It falls up', 'The forces are balanced, so nothing changes.'],
    ['One team pulls a rope harder. What happens?', 'The rope moves toward that team', 'The rope stays still', 'The rope moves away from that team', 'The rope disappears', 'Unbalanced forces make things start to move.'],
    ['Which one will a magnet pull?', 'An iron nail', 'A wood stick', 'A plastic cup', 'A rubber band', 'Magnets pull on iron and most steel.'],
    ['You put two north poles together. What do they do?', 'Push apart', 'Pull together', 'Nothing', 'Light up', 'Poles that are the same push apart.'],
    ['A north pole and a south pole are close. What do they do?', 'Pull together', 'Push apart', 'Nothing', 'Get hot', 'Opposite poles pull together.'],
    ['What force pulls a dropped ball down?', 'Gravity', 'Magnetism', 'Wind', 'Static electricity', 'Gravity pulls things toward Earth.'],
    ['You rub a balloon on your hair and your hair sticks up. Why?', 'Static electricity', 'Gravity', 'Magnets', 'Heat', 'Rubbing builds up static electricity, which can pull without touching.'],
    ['What happens when you kick a ball harder?', 'It goes faster', 'It gets heavier', 'It goes slower', 'It gets smaller', 'A stronger push changes its motion more.'],
    ['Which one can push or pull without touching?', 'A magnet', 'A shovel', 'A foot', 'A rope', 'Magnetic force works across a small space.'],
    ['A book rests on a table. The forces on it are…', 'Balanced', 'Unbalanced', 'Magnetic', 'Gone', 'Gravity pulls down and the table pushes up just as hard.'],
    ['A sled slides on grass and slows down. What slows it?', 'Friction', 'Magnetism', 'Sunlight', 'Sound', 'Friction happens when things rub together.'] ] },
  { name: 'Word meanings', keys: 'word words vocabulary synonym synonyms antonym antonyms opposite prefix suffix reading english spelling meaning', bank: [
    ['Which word means almost the same as “tiny”?', 'Small', 'Loud', 'Heavy', 'Tall', '“Tiny” and “small” are synonyms.'],
    ['Which word is the opposite of “ancient”?', 'New', 'Old', 'Dusty', 'Large', '“Ancient” means very, very old.'],
    ['Which word means almost the same as “brave”?', 'Bold', 'Sleepy', 'Afraid', 'Quiet', '“Brave” and “bold” are synonyms.'],
    ['Which word is the opposite of “generous”?', 'Selfish', 'Kind', 'Giving', 'Happy', 'A generous person shares. A selfish person does not.'],
    ['What does “unhappy” mean?', 'Not happy', 'Very happy', 'Happy again', 'Happy before', 'The beginning un- can mean “not.”'],
    ['What does “rewrite” mean?', 'Write again', 'Write badly', 'Not write', 'Write before', 'The beginning re- means “again.”'],
    ['What does “fearless” mean?', 'Without fear', 'Full of fear', 'Afraid again', 'A little scared', 'The ending -less means “without.”'],
    ['What does “misspell” mean?', 'Spell the wrong way', 'Spell again', 'Spell well', 'Stop spelling', 'The beginning mis- means “wrong.”'],
    ['Which word means almost the same as “enormous”?', 'Huge', 'Tiny', 'Quick', 'Soft', '“Enormous” means very, very big.'],
    ['“The path was so slick that Mia slipped.” What does “slick” mean?', 'Smooth and slippery', 'Long and straight', 'Dark and scary', 'Warm and dry', 'The word “slipped” is a clue.'],
    ['Which word is the opposite of “arrive”?', 'Leave', 'Come', 'Visit', 'Land', 'To arrive is to get to a place.'],
    ['“Leo was famished, so he ate three bowls of soup.” What does “famished” mean?', 'Very hungry', 'Very tired', 'Very cold', 'Very happy', 'He ate three bowls, so he must have been hungry.'] ] },
  { name: 'Maps and communities', keys: 'map maps community communities social studies geography government culture compass city', bank: [
    ['What does a map key (legend) tell you?', 'What the symbols mean', 'Who drew the map', 'What time it is', 'The weather', 'Look at the key to find out what each picture or color stands for.'],
    ['What does a compass rose show?', 'Directions', 'Flowers', 'How deep water is', 'City names', 'It shows north, south, east and west.'],
    ['You face north. What is behind you?', 'South', 'East', 'West', 'North', 'South is the opposite of north.'],
    ['The sun rises in the…', 'East', 'West', 'North', 'South', 'The sun rises in the east and sets in the west.'],
    ['What does a map scale help you find?', 'How far apart places are', 'How old a city is', 'How tall people are', 'How cold it is', 'The scale tells how much real distance the map shows.'],
    ['Which is a natural resource?', 'Water', 'A bicycle', 'A phone', 'A backpack', 'Natural resources come from nature.'],
    ['Why did many towns start near rivers?', 'People needed water', 'Rivers are quiet', 'Rivers keep it from raining', 'Rivers are always warm', 'Rivers gave water, food and a way to travel.'],
    ['What is a community?', 'People who live, work or play together', 'A kind of map', 'A mountain', 'A type of money', 'Your school and your town are both communities.'],
    ['Which one is part of a group’s culture?', 'The songs people share', 'The height of a hill', 'The number of clouds', 'The depth of a lake', 'Food, music, art, language and stories are all parts of culture.'],
    ['Who usually leads a city?', 'A mayor', 'The president', 'A governor', 'A coach', 'Mayors lead cities, governors lead states, and the president leads the country.'],
    ['Which is something people made?', 'A bridge', 'A mountain', 'A river', 'A forest', 'People change the land by building bridges, roads and dams.'],
    ['Which is the biggest?', 'A country', 'A city', 'A state', 'A neighborhood', 'Neighborhoods are in cities, cities are in states, and states are in countries.'] ] }
];
// Finds a topic from whatever the player typed. Returns null when Maki doesn't know it.
function findTopic(text) {
  const words = text.toLowerCase().match(/[a-z]+/g) || [];
  if (!words.length) return null;
  let best = null, top = 0;
  for (const t of TOPICS) {
    const keys = t.keys.split(' '), n = words.filter(w => keys.includes(w) || keys.includes(w + 's')).length + (t.name.toLowerCase() === text.trim().toLowerCase() ? 5 : 0);
    if (n > top) { top = n; best = t; }
  }
  return best;
}
// Deals questions: no repeats until a list runs out, and a missed question comes back later.
function dealer(topics) {
  const decks = new Map(), again = []; let count = 0;
  const draw = () => {
    const t = one(topics);
    if (t.make) return t.make();
    if (!decks.get(t)?.length) decks.set(t, shuffle(t.bank));
    const [q, right, a, b, c, why] = decks.get(t).pop(); return { q, right, wrong: [a, b, c], why };
  };
  return { next() { count++; const i = again.findIndex(x => x.at <= count); return i >= 0 ? again.splice(i, 1)[0].q : draw(); }, missed(q) { again.push({ q, at: count + 4 }); } };
}

// ---------- Fish: weights are in pounds. Chance is out of 100. ----------
const RARITY = [
  { name: 'Common', chance: 50, color: '#5d7f89', fish: [['Bluegill', 1, 2, '#5b8fb0', '#f0a94a'], ['Yellow perch', 1, 3, '#d9b53a', '#e58a3a']] },
  { name: 'Uncommon', chance: 28, color: '#2a8a4a', fish: [['Rainbow trout', 5, 10, '#7fae8f', '#e58aa0'], ['Channel catfish', 7, 14, '#7a8792', '#c9d2d6']] },
  { name: 'Rare', chance: 15, color: '#2467c4', fish: [['Striped bass', 15, 26, '#9fb4bd', '#46606b'], ['King salmon', 18, 34, '#d8694f', '#f2b8a0']] },
  { name: 'Epic', chance: 5.5, color: '#8a3fc0', fish: [['Halibut', 45, 75, '#8d7a55', '#d8c89a'], ['Yellowfin tuna', 50, 90, '#2f5f9a', '#ffd257']] },
  { name: 'Legendary', chance: 1.5, color: '#b86a00', fish: [['White sturgeon', 120, 180, '#c9ccc4', '#8b9188']] }
];
// Every fifth right answer in a row is a lucky cast: rare or better.
function hook(streak) {
  let r = Math.random() * 100, i = 0;
  if (streak && streak % 5 === 0) r = 78 + Math.random() * 22;
  while (i < 4 && r >= RARITY[i].chance) r -= RARITY[i++].chance;
  const f = one(RARITY[i].fish); return { tier: i, name: f[0], lbs: R(f[1], f[2]), a: f[3], b: f[4] };
}
const PLACES = [{ name: 'Pond', goal: 50, secs: 180 }, { name: 'Lake', goal: 100, secs: 180 }, { name: 'Ocean', goal: 200, secs: 240 }];
