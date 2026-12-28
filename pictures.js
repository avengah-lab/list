// Gives each job a little picture, so the list is quick to scan.
// "Fix the dripping tap" → 🚰, "Mow the lawn" → 🌱. Anything it doesn't know gets 📌.
// Add your own: put the word (lower case) and its emoji in the list below.

const PICTURES = [
  // Water & plumbing
  ['tap', '🚰'], ['faucet', '🚰'], ['leak', '💧'], ['drip', '💧'], ['drain', '🕳️'], ['blocked', '🪠'], ['plunger', '🪠'],
  ['toilet', '🚽'], ['loo', '🚽'], ['shower', '🚿'], ['bath', '🛁'], ['sink', '🚰'], ['hot water', '♨️'], ['pipe', '🔧'],
  ['hose', '🚿'], ['pool', '🏊'], ['spa', '♨️'],
  // Power & gadgets
  ['light', '💡'], ['bulb', '💡'], ['lamp', '💡'], ['switch', '💡'], ['power', '🔌'], ['plug', '🔌'], ['socket', '🔌'],
  ['charger', '🔌'], ['fuse', '⚡'], ['battery', '🔋'], ['batteries', '🔋'], ['smoke alarm', '🚨'], ['alarm', '🚨'],
  ['wifi', '📶'], ['wi-fi', '📶'], ['internet', '📶'], ['router', '📶'], ['modem', '📶'], ['tv', '📺'], ['telly', '📺'],
  ['remote', '📺'], ['computer', '💻'], ['laptop', '💻'], ['printer', '🖨️'], ['phone', '📱'], ['speaker', '🔊'],
  ['heat pump', '🌡️'], ['heater', '🔥'], ['fire', '🔥'], ['aircon', '❄️'], ['fan', '🌀'],
  // Kitchen & appliances
  ['fridge', '🧊'], ['freezer', '🧊'], ['oven', '🔥'], ['stove', '🔥'], ['microwave', '📦'], ['dishwasher', '🍽️'],
  ['dishes', '🍽️'], ['kettle', '☕'], ['toaster', '🍞'], ['coffee', '☕'], ['cook', '🍳'], ['dinner', '🍳'],
  ['lunch', '🥪'], ['bake', '🧁'], ['groceries', '🛒'], ['shopping', '🛒'],
  // Cleaning & tidying
  ['vacuum', '🧹'], ['hoover', '🧹'], ['sweep', '🧹'], ['mop', '🧽'], ['clean', '🧽'], ['wipe', '🧽'], ['scrub', '🧽'],
  ['dust', '🪶'], ['tidy', '✨'], ['declutter', '📦'], ['laundry', '🧺'], ['washing', '🧺'], ['iron', '👕'], ['fold', '👕'],
  ['bed', '🛏️'], ['sheets', '🛏️'], ['bins', '🗑️'], ['bin', '🗑️'], ['rubbish', '🗑️'], ['recycling', '♻️'], ['compost', '♻️'],
  ['window', '🪟'], ['curtain', '🪟'], ['blind', '🪟'], ['mirror', '🪞'],
  // Around the house
  ['door', '🚪'], ['handle', '🚪'], ['hinge', '🔩'], ['lock', '🔒'], ['key', '🔑'], ['shelf', '🪚'], ['shelves', '🪚'],
  ['cupboard', '🗄️'], ['drawer', '🗄️'], ['wardrobe', '🗄️'], ['furniture', '🛋️'], ['couch', '🛋️'], ['sofa', '🛋️'],
  ['chair', '🪑'], ['table', '🪑'], ['picture', '🖼️'], ['frame', '🖼️'], ['hang', '🖼️'], ['paint', '🎨'], ['wall', '🧱'],
  ['crack', '🧱'], ['tile', '🧱'], ['floor', '🪵'], ['carpet', '🧶'], ['stairs', '🪜'], ['ladder', '🪜'],
  ['roof', '🏠'], ['gutter', '🏠'], ['ceiling', '🏠'], ['mould', '🦠'], ['mold', '🦠'], ['squeak', '🔩'], ['screw', '🔩'],
  ['bolt', '🔩'], ['glue', '🧴'], ['tool', '🧰'], ['drill', '🪛'], ['assemble', '🧰'], ['build', '🔨'], ['nail', '🔨'],
  ['garage', '🏚️'], ['shed', '🏚️'], ['deck', '🪵'], ['fence', '🪵'], ['gate', '🚧'], ['letterbox', '📮'], ['mailbox', '📮'],
  // Patching, painting & repairs
  ['patch', '🩹'], ['hole', '🕳️'], ['fill', '🩹'], ['plaster', '🧱'], ['gib', '🧱'], ['grout', '🧱'], ['regrout', '🧱'],
  ['silicone', '🧴'], ['caulk', '🧴'], ['seal', '🧴'], ['touch up', '🎨'], ['repaint', '🎨'], ['stain', '🎨'],
  ['varnish', '🎨'], ['sand', '🪵'], ['skirting', '🪵'], ['trim', '🪵'], ['rot', '🪵'], ['rust', '🔩'],
  ['replace', '🔁'], ['repair', '🔧'], ['fix', '🔧'], ['sensor light', '💡'], ['security light', '💡'],
  ['downpipe', '🏠'], ['spouting', '🏠'], ['concrete', '🧱'], ['path', '🧱'], ['driveway', '🚗'],
  ['water blast', '💦'], ['waterblast', '💦'], ['moss', '🌿'], ['wasp', '🐝'], ['spider', '🕷️'], ['mice', '🐭'],
  ['rat', '🐭'], ['pest', '🐜'], ['ant', '🐜'],
  // Outside
  ['lawn', '🌱'], ['mow', '🌱'], ['grass', '🌱'], ['garden', '🌿'], ['weed', '🌿'], ['hedge', '🌳'], ['tree', '🌳'],
  ['prune', '✂️'], ['plant', '🪴'], ['water the', '🪴'], ['leaves', '🍂'], ['bbq', '🍖'], ['barbecue', '🍖'],
  ['car', '🚗'], ['tyre', '🛞'], ['tire', '🛞'], ['wof', '🚗'], ['rego', '🚗'], ['service', '🔧'], ['bike', '🚲'],
  ['trailer', '🚙'], ['boat', '🚤'],
  // Life admin
  ['bill', '💳'], ['pay', '💳'], ['bank', '🏦'], ['tax', '🧾'], ['insurance', '📋'], ['form', '📝'], ['sign', '✍️'],
  ['book', '📅'], ['appointment', '📅'], ['dentist', '🦷'], ['doctor', '🩺'], ['vet', '🐾'], ['call', '📞'], ['ring', '📞'],
  ['email', '📧'], ['post', '📮'], ['parcel', '📦'], ['return', '↩️'], ['renew', '🔁'], ['passport', '🛂'],
  ['school', '🎒'], ['homework', '📚'], ['library', '📚'], ['birthday', '🎂'], ['present', '🎁'], ['gift', '🎁'],
  // Pets & people
  ['dog', '🐶'], ['walk', '🐕'], ['cat', '🐱'], ['litter', '🐱'], ['fish', '🐟'], ['feed', '🥣'], ['chicken', '🐔'],
  ['baby', '👶'], ['kids', '🧒'], ['pick up', '🚗'], ['drop off', '🚗'],
];

// Longest words first, so "smoke alarm" wins over "alarm" and "hot water" over "water".
const LONGEST_FIRST = [...PICTURES].sort((a, b) => b[0].length - a[0].length);

export function pictureFor(name) {
  const text = name.toLowerCase();
  // First look for a word at the start of a word, so "tap" matches "fix the tap"
  // but not "tape".
  for (const [word, emoji] of LONGEST_FIRST) {
    if (wholeWordStart(text, word)) return emoji;
  }
  // Then allow longer words inside other words, like "clean" in "spring-cleaning".
  for (const [word, emoji] of LONGEST_FIRST) {
    if (word.length >= 4 && text.includes(word)) return emoji;
  }
  return '📌';
}

// "tap" counts at "fix the tap" and "taps", but not inside "tape" or "staple":
// it must start a word, and after it come only an "s", or a non-letter.
function wholeWordStart(text, word) {
  for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) {
    const before = text[at - 1], after = text.slice(at + word.length);
    const startsWord = at === 0 || !/[a-z]/.test(before);
    const endsWord = !/^[a-z]/.test(after) || /^(s|es|ing|ed)(?![a-z])/.test(after) || word.length >= 5;
    if (startsWord && endsWord) return true;
  }
  return false;
}

// Each person gets their own colour, worked out from their name,
// so "Mum" is always the same colour on every phone.
const PERSON_COLOURS = ['#ff8a7a', '#ffb547', '#3ee0c5', '#a48bff', '#ff70b8', '#5cc3ff', '#7bdc5a', '#ffd84d'];

export function colourFor(person) {
  let n = 0;
  for (const ch of person) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return PERSON_COLOURS[n % PERSON_COLOURS.length];
}
