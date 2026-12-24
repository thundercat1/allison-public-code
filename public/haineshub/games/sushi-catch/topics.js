// The questions for every quiz game. Each topic either makes fresh questions (make) or draws from a list (bank).
// Questions have 5 levels: 1 is easiest, 3 is where everyone starts, 5 is hardest. make(L) gets the level.
// In a bank, "tiers" has one digit per row: 1 easy, 2 medium, 3 hard. See dealer() for how the level moves.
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
  { name: 'Times tables', keys: 'times multiply multiplication multiplying table tables product', make(L) {
    if (L === 5) {
      if (Math.random() < .5) { const a = R(3, 9), b = R(3, 9) * 10; return num(`${a} × ${b} = ?`, a * b, shuffle([a * b / 10, a * (b + 10), a * (b - 10)]), `${a} × ${b / 10} = ${a * b / 10}, and ${b} is ten times ${b / 10}. So the answer is ${a * b}.`, 10); }
      const a = R(3, 9), b = R(4, 9); return num(`${a} × ? = ${a * b}. What number is missing?`, b, shuffle([b + 1, b - 1, b + 2]), `${a} × ${b} = ${a * b}.`); }
    const a = L === 1 ? one([2, 5, 10]) : L === 2 ? one([2, 3, 4, 5, 10]) : L === 3 ? R(2, 10) : R(6, 9), b = L === 1 ? R(2, 5) : L === 2 ? R(2, 7) : L === 3 ? R(2, 10) : R(4, 9);
    return num(`${a} × ${b} = ?`, a * b, shuffle([a * (b + 1), a * (b - 1), (a + 1) * b]), `${a} groups of ${b} make ${a * b}.`); } },
  { name: 'Division', keys: 'divide division dividing divided share sharing quotient', make(L) {
    if (L === 5) { const a = R(3, 9), b = R(4, 9); return num(`? ÷ ${a} = ${b}. What number is missing?`, a * b, shuffle([a * (b + 1), a * (b - 1), a + b]), `Work backward: ${a} × ${b} = ${a * b}.`); }
    const a = L === 1 ? one([2, 5, 10]) : L === 2 ? one([2, 3, 4, 5, 10]) : L === 3 ? R(2, 10) : R(6, 9), b = L === 1 ? R(2, 5) : L === 2 ? R(2, 7) : L === 3 ? R(2, 10) : R(4, 9);
    return num(`${a * b} ÷ ${a} = ?`, b, shuffle([b + 1, b - 1, b + 2]), `${a} × ${b} = ${a * b}, so ${a * b} ÷ ${a} = ${b}.`); } },
  { name: 'Adding and subtracting', keys: 'add adding addition plus subtract subtracting subtraction minus sum difference', make(L) {
    if (L === 5) { const a = R(205, 480), b = R(125, 390); return Math.random() < .5 ? num(`? − ${b} = ${a}. What number is missing?`, a + b, shuffle([a + b - 10, a + b + 10, a + b - 100]), `Work backward by adding: ${a} + ${b} = ${a + b}.`, 10)
      : num(`${b} + ? = ${a + b}. What number is missing?`, a, shuffle([a + 10, a - 10, a + 100]), `Work backward by subtracting: ${a + b} − ${b} = ${a}.`, 10); }
    if (L === 1) { const a = R(2, 6) * 10 + R(1, 5), b = R(1, 3) * 10 + R(1, 4); return Math.random() < .5 ? num(`${a} + ${b} = ?`, a + b, shuffle([a + b - 10, a + b + 10, a + b + 1]), `Add the tens, then the ones: ${a} + ${b} = ${a + b}.`) : num(`${a + b} − ${b} = ?`, a, shuffle([a + 10, a - 10, a + 1]), `Check it by adding: ${a} + ${b} = ${a + b}.`); }
    const [a, b] = L === 2 ? [R(25, 79), R(16, 68)] : L === 3 ? [R(120, 480), R(25, 99)] : [R(120, 680), R(105, 300)];
    if (Math.random() < .5) return num(`${a} + ${b} = ?`, a + b, shuffle([a + b - 10, a + b + 10, a + b + (L === 2 ? 1 : 100)]), `Add the ${L === 2 ? '' : 'hundreds, '}tens and ones: ${a} + ${b} = ${a + b}.`, 10);
    return num(`${a + b} − ${b} = ?`, a, shuffle([a + 10, a - 10, a + (L === 2 ? 1 : 100)]), `Check it by adding: ${a} + ${b} = ${a + b}.`, 10); } },
  { name: 'Rounding', keys: 'round rounding estimate estimating nearest', make(L) {
    if (L === 5) { const h = R(2, 8) * 100, right = one([R(h - 50, h - 41), R(h + 40, h + 49)]); return { q: `Which number rounds to ${h} (nearest hundred)?`, right: String(right), wrong: shuffle([R(h - 70, h - 51), R(h + 50, h + 70), R(h + 80, h + 99)]).map(String), why: `Numbers from ${h - 50} to ${h + 49} round to ${h}.` }; }
    const s = L < 3 ? 10 : Math.random() < .5 ? 10 : 100; let n;
    do n = L < 3 ? R(11, 99) : R(110, 890); while (n % s === 0 || (L === 1 && n % 10 > 3 && n % 10 < 7) || (L === 3 && n % s === s / 2) || (L === 4 && Math.abs(n % s - s / 2) > s / 5));
    const r = Math.round(n / s) * s, lo = Math.floor(n / s) * s;
    return num(`Round ${n} to the nearest ${s === 10 ? 'ten' : 'hundred'}.`, r, [lo === r ? r + s : lo], n % s === s / 2 ? `${n} is exactly halfway between ${lo} and ${lo + s}. Halfway rounds up.` : `${n} is between ${lo} and ${lo + s}. It is closer to ${r}.`, s); } },
  { name: 'Fractions', keys: 'fraction fractions half halves third thirds fourth fourths eighth numerator denominator', make(L) {
    const kind = L === 1 ? one(['shaded', 'piece']) : L === 2 ? one(['piece', 'most']) : L === 3 ? one(['same', 'most', 'piece']) : L === 4 ? one(['same', 'missing']) : one(['missing', 'top', 'wholes']);
    if (kind === 'shaded') { const d = one([3, 4, 6, 8]), n = R(1, d - 1); return { q: `A pizza is cut into ${d} equal slices. You eat ${n}. What fraction did you eat?`, right: `${n}/${d}`, wrong: [`${d}/${n}`, `${n}/${d + 1}`, `${n + 1}/${d}`], why: `The bottom number is how many equal slices there are. The top is how many you ate.` }; }
    if (kind === 'same') { const [a, b, c, d] = one([[1, 2, 2, 4], [1, 2, 3, 6], [1, 2, 4, 8], [1, 3, 2, 6], [2, 3, 4, 6], [1, 4, 2, 8], [3, 4, 6, 8]]);
      const wrong = shuffle(['1/8', '5/6', '3/8', '5/8', '7/8', '1/6']).slice(0, 3);
      return { q: `Which fraction is the same amount as ${a}/${b}?`, right: `${c}/${d}`, wrong, why: `Cut each piece of ${a}/${b} into ${d / b} equal parts and you get ${c}/${d}. It is the same amount.` }; }
    if (kind === 'missing') { const [a, b] = one([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), k = R(2, L === 5 ? 4 : 2); return num(`${a}/${b} = ?/${b * k}. What number is missing?`, a * k, shuffle([a + b * k - b, a, a * k + 1]), `The bottom was multiplied by ${k}, so multiply the top by ${k} too. ${a} × ${k} = ${a * k}.`); }
    if (kind === 'top') { const n = R(2, 3), b = shuffle([4, 5, 6, 8, 10]).slice(0, 4).sort((x, y) => x - y); return { q: 'Which fraction is greatest?', right: `${n}/${b[0]}`, wrong: b.slice(1).map(d => `${n}/${d}`), why: `Each one has ${n} pieces. Cutting something into fewer pieces makes each piece bigger, so ${n}/${b[0]} is greatest.` }; }
    if (kind === 'wholes') { const d = one([3, 4, 6, 8]), w = R(2, 3); return num(`How many 1/${d} pieces make ${w} whole pizzas?`, d * w, shuffle([d + w, d, d * w - 1]), `One pizza has ${d} pieces, so ${w} pizzas have ${w} × ${d} = ${d * w}.`); }
    if (kind === 'piece') { const b = one([[2, 3, 4, 6], [3, 4, 6, 8]]);
      return { q: `Which is the biggest piece of cake?`, right: `1/${b[0]}`, wrong: b.slice(1).map(d => `1/${d}`), why: `Cutting a cake into fewer pieces makes each piece bigger. 1/${b[0]} is the biggest.` }; }
    const d = one([6, 8]), [x, y, z, w] = shuffle([1, 2, 3, 4, 5, 6, 7].filter(n => n < d)).slice(0, 4).sort((p, q) => q - p);
    return { q: `Which fraction is greatest?`, right: `${x}/${d}`, wrong: [y, z, w].map(n => `${n}/${d}`), why: `The pieces are all the same size, so the most pieces wins. ${x}/${d} has the most.` }; } },
  { name: 'Area and perimeter', keys: 'area perimeter rectangle rectangles shape shapes geometry square', make(L) {
    let a, b; do { a = L === 1 ? R(2, 5) : R(3, 9); b = L < 3 ? R(2, 5) : R(2, 8); } while (b === a || a * b === 2 * (a + b)); const A = a * b, P = 2 * (a + b);
    if (L === 1) return num(`A floor has ${a} rows of tiles with ${b} tiles in each row. How many tiles cover the floor?`, A, [a + b, A + b, A - 1], `${a} rows of ${b} is ${a} × ${b} = ${A}. That is the floor’s area.`);
    if (L === 5) return num(`A rectangle’s perimeter is ${P} feet. It is ${a} feet long. How many feet wide is it?`, b, [P - a, P / 2, b + 1], `Halfway around is ${P / 2} feet. ${P / 2} − ${a} = ${b}.`);
    if (L === 4 && Math.random() < .6) return num(`A rectangle’s area is ${A} square feet. It is ${a} feet long. How many feet wide is it?`, b, [A - a, b + 1, b - 1], `${a} × ${b} = ${A}, so it is ${b} feet wide.`);
    return L === 2 || Math.random() < .5 ? num(`A rectangle is ${a} feet long and ${b} feet wide. What is its area in square feet?`, A, [P, a + b], `Area is the space inside. ${a} × ${b} = ${A}.`)
      : num(`A rectangle is ${a} feet long and ${b} feet wide. What is its perimeter in feet?`, P, [A, a + b], `Perimeter is the distance around. ${a} + ${b} + ${a} + ${b} = ${P}.`); } },
  { name: 'Weather and climate', keys: 'weather climate rain snow storm storms season seasons temperature thermometer', tiers: '31122123322211113333', bank: [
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
    ['How do scientists find a weather pattern?', 'They record weather for a long time', 'They look outside once', 'They guess', 'They ask one person', 'Patterns only show up when you have lots of data.'],
    ['Which season is usually the coldest in Utah?', 'Winter', 'Summer', 'Spring', 'Fall', 'Winter days are short and the sun is low, so it stays cold.'],
    ['What falls from the clouds when it is very cold?', 'Snow', 'Sand', 'Leaves', 'Steam', 'When the air is cold enough, water in clouds falls as snow.'],
    ['What should you wear on a rainy day?', 'A raincoat', 'Sandals', 'A swimsuit', 'Sunglasses', 'Checking the weather helps you choose what to wear.'],
    ['Which kind of weather is best for flying a kite?', 'Windy', 'Snowy', 'Foggy', 'Stormy with lightning', 'Wind pushes on the kite and lifts it. Stay inside when there is lightning.'],
    ['It snowed once in a desert town. What can you say about its climate?', 'One snowy day doesn’t change it', 'It is now a snowy climate', 'It has no climate', 'It will snow every day', 'Climate is a pattern over many years, so one day can’t change it.'],
    ['A town got 2, 3 and 1 inches of rain in the last three Julys. What is the best guess for next July?', 'About 2 inches', 'About 10 inches', 'No rain for sure', 'About 20 inches', 'Patterns from past years help us predict.'],
    ['Which roof would likely hold up best in strong wind?', 'One tied tightly to the walls', 'One resting loosely on top', 'One made of paper', 'One with big gaps at the edges', 'Wind can get under a loose roof and lift it off.'],
    ['Two towns are equally warm. One gets far more rain. What is different?', 'Their climates', 'Their maps', 'Their time zones', 'Nothing', 'Climate includes both temperature and rain or snow.'] ] },
  { name: 'Animals and traits', keys: 'animal animals trait traits plant plants life cycle cycles habitat habitats inherit inherited science survive', tiers: '22112222231211113333', bank: [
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
    ['How do sharp claws help an eagle?', 'They help it catch food', 'They help it see', 'They keep it warm', 'They help it sing', 'Eagles grab their food with their claws, called talons.'],
    ['Which one is a baby cat?', 'A kitten', 'A calf', 'A chick', 'A cub', 'A kitten grows up to be a cat.'],
    ['What do plants need to grow?', 'Water and light', 'Toys', 'Music', 'Shoes', 'Plants use light and water to make their own food.'],
    ['Where would you most likely find a fish?', 'In a lake', 'In a tree', 'In the sand', 'In a cave wall', 'Fish live in water.'],
    ['What does a bird use to fly?', 'Wings', 'Beak', 'Tail only', 'Feet', 'Wings push against the air.'],
    ['A brown moth and a white moth rest on dark brown bark. Which is harder for birds to spot?', 'The brown moth', 'The white moth', 'Both the same', 'Neither can be seen', 'The brown moth blends in, so it is more likely to survive there.'],
    ['Snow melts early one year. Which rabbit is easiest for a fox to see on brown ground?', 'A white one', 'A brown one', 'A gray-brown one', 'They all look the same', 'A trait that helps in one place or time can hurt in another.'],
    ['A flamingo turns pink because of its food. What made that trait?', 'Its environment', 'Its name', 'Its nest shape', 'Its age only', 'Food is part of an animal’s environment, and it can change some traits.'],
    ['Two brown dogs have a white puppy. How could that happen?', 'The parents can pass on hidden traits', 'The puppy chose its color', 'Snow fell on it', 'It can never happen', 'Parents can carry a trait that you can’t see in them.'] ] },
  { name: 'Forces and magnets', keys: 'force forces motion magnet magnets magnetic push pull gravity friction move', tiers: '22212221123211113333', bank: [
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
    ['A sled slides on grass and slows down. What slows it?', 'Friction', 'Magnetism', 'Sunlight', 'Sound', 'Friction happens when things rub together.'],
    ['You push a toy car. What does it do?', 'Moves', 'Melts', 'Sings', 'Grows', 'A push can make something start to move.'],
    ['Which one is a pull?', 'Tugging a wagon toward you', 'Kicking a ball away', 'Pressing a doorbell', 'Shoving a box away', 'A pull moves something toward you.'],
    ['You let go of a pencil in the air. Where does it go?', 'Down', 'Up', 'Sideways', 'Nowhere', 'Gravity pulls it down.'],
    ['What could stick to a steel fridge by itself?', 'A magnet', 'A leaf', 'A sock', 'A spoonful of rice', 'Magnets pull on steel.'],
    ['You stand on the other side of the Earth. Which way is down?', 'Toward the center of Earth', 'Toward the sky', 'Toward the North Pole', 'There is no down', 'Gravity pulls everything toward the center of Earth.'],
    ['A swing goes back and forth 5 times in 10 seconds. How many times in 20 seconds?', 'About 10', 'About 5', 'About 20', 'About 2', 'Motion with a pattern can be predicted. Twice the time means about twice the swings.'],
    ['You want to test if a steeper ramp makes a car go faster. What should you change?', 'Only the ramp', 'The ramp and the car', 'The car and the floor', 'Everything', 'Change one thing at a time so you know what caused the difference.'],
    ['You move a magnet farther from a paper clip. What happens to its pull?', 'It gets weaker', 'It gets stronger', 'It stays the same', 'It turns into a push', 'Magnets pull harder when they are close.'] ] },
  { name: 'Word meanings', keys: 'word words vocabulary synonym synonyms antonym antonyms opposite prefix suffix reading english spelling meaning', tiers: '12221112232311113333', bank: [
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
    ['“Leo was famished, so he ate three bowls of soup.” What does “famished” mean?', 'Very hungry', 'Very tired', 'Very cold', 'Very happy', 'He ate three bowls, so he must have been hungry.'],
    ['Which word is the opposite of “hot”?', 'Cold', 'Warm', 'Red', 'Big', '“Hot” and “cold” are opposites, or antonyms.'],
    ['Which word means almost the same as “happy”?', 'Glad', 'Mad', 'Slow', 'Wet', '“Happy” and “glad” are synonyms.'],
    ['Which word is the opposite of “fast”?', 'Slow', 'Quick', 'Tall', 'Soft', '“Fast” and “slow” are antonyms.'],
    ['Which word means almost the same as “begin”?', 'Start', 'Stop', 'Sleep', 'Break', '“Begin” and “start” are synonyms.'],
    ['“The trail was so narrow that they walked in a single line.” What does “narrow” mean?', 'Not wide', 'Not long', 'Very bumpy', 'Very steep', 'They had to walk in one line, so there wasn’t much room.'],
    ['What does “unbreakable” mean?', 'Not able to be broken', 'Easy to break', 'Broken again', 'Broken before', 'un- means “not” and -able means “can be.”'],
    ['“It’s raining cats and dogs!” What does this mean?', 'It is raining very hard', 'Pets are falling', 'The rain is warm', 'The rain is ending', 'This saying doesn’t mean exactly what its words say.'],
    ['“Ana was reluctant to jump, so she stood at the edge for a long time.” What does “reluctant” mean?', 'Not sure she wanted to', 'Very excited', 'Very fast', 'Good at jumping', 'She waited a long time, so she didn’t really want to jump.'] ] },
  { name: 'Maps and communities', keys: 'map maps community communities social studies geography government culture compass city', tiers: '22312212132211113333', bank: [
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
    ['Which is the biggest?', 'A country', 'A city', 'A state', 'A neighborhood', 'Neighborhoods are in cities, cities are in states, and states are in countries.'],
    ['Which one is a map of the whole Earth shaped like a ball?', 'A globe', 'A ruler', 'A calendar', 'A clock', 'A globe is round like the Earth.'],
    ['On most maps, what color is water?', 'Blue', 'Red', 'Orange', 'Pink', 'Mapmakers usually use blue for oceans, lakes and rivers.'],
    ['Which one helps put out fires in a community?', 'A firefighter', 'A baker', 'A singer', 'A painter', 'Community helpers keep people safe.'],
    ['Which state is Salt Lake City in?', 'Utah', 'Texas', 'Florida', 'Maine', 'Salt Lake City is the capital of Utah.'],
    ['On a map, 1 inch means 10 miles. Two towns are 3 inches apart. How far is that?', '30 miles', '13 miles', '3 miles', '10 miles', 'Each inch is 10 miles, so 3 × 10 = 30 miles.'],
    ['You walk 2 blocks north, 1 block east, then 2 blocks south. Where are you?', '1 block east of the start', 'Back at the start', '1 block west of the start', '4 blocks north of the start', 'North and south cancel out, so only the block east is left.'],
    ['A dry town builds a canal from a river. What did the people do?', 'Changed their environment', 'Changed the weather', 'Moved the town', 'Drew a map', 'People change the land to get what they need, like water.'],
    ['Why might two towns far apart share the same foods?', 'People moved or traded between them', 'Foods float in the air', 'All towns have the same food', 'Maps carry food', 'Culture spreads when people travel, move and trade.'] ] }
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
// Deals questions and moves the difficulty to fit the player.
// 4 right in a row: one level up. 2 wrong out of the last 3: one level down. Then the counting starts again.
// Each topic has its own level, remembered on this device. "Surprise me" has one level for the whole mix.
const LEVELS = 5, START = 3, UP = 4, DOWN = 2;
const levels = { all: {}, load() { try { this.all = JSON.parse(localStorage.getItem('haineshub-levels') || '{}'); } catch (e) {} }, save() { try { localStorage.setItem('haineshub-levels', JSON.stringify(this.all)); } catch (e) {} } };
function dealer(topics) {
  levels.load();
  const key = topics.length > 1 ? 'mix' : topics[0].name, decks = new Map(), again = []; let count = 0, recent = [], seen = [];
  const level = () => levels.all[key] || START, move = by => { const was = level(); levels.all[key] = Math.max(1, Math.min(LEVELS, was + by)); recent = []; levels.save(); return level() !== was; };
  const draw = () => {
    const t = one(topics), L = level();
    if (t.make) { let q, tries = 0; do q = t.make(L); while (seen.includes(q.q) && tries++ < 20); seen = [...seen, q.q].slice(-5); return { ...q, level: L }; } // no repeats close together
    const tier = L < 2 ? 1 : L === 2 ? R(1, 2) : L === 3 ? 2 : L === 4 ? R(2, 3) : 3, id = t.name + tier;
    if (!decks.get(id)?.length) decks.set(id, shuffle(t.bank.filter((_, i) => +t.tiers[i] === tier)));
    const [q, right, a, b, c, why] = decks.get(id).pop(); return { q, right, wrong: [a, b, c], why, level: L };
  };
  return {
    level,
    // A missed question comes back later, once the player's level is high enough for it again.
    next() { count++; const i = again.findIndex(x => x.at <= count && x.q.level <= level()); return i >= 0 ? again.splice(i, 1)[0].q : draw(); },
    right() { recent.push(1); return recent.slice(-UP).length === UP && recent.slice(-UP).every(Boolean) && move(1); }, // true when the questions just got harder
    missed(q) { again.push({ q, at: count + 4 }); recent.push(0); if (recent.slice(-3).filter(x => !x).length >= DOWN) move(-1); }
  };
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
