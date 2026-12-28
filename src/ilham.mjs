// Günlük hikâye çeşitliliği (2026-12-27): her gün Claude'a daha önce kullanılmamış fikir tohumları + mevsim/tatil bağlamı verilir.
// Seçilen tohumlar gecmis.json'a (ilhamlar) yazılır; havuz bitene kadar hiçbiri tekrar etmez.

// Büyük tur (ilk hikâye, geçit alayı) için temalar
export const TUR_TEMALARI = [
  'a food tour: bakery, ice-cream shop, fruit market, noodle stand, candy factory',
  'four seasons in one trip: cherry blossoms, summer beach, autumn leaves, snowy village',
  'a night-lights tour: moonlit sea, festival lanterns, neon city, fireworks, starry hill',
  'around the world: pyramids-like desert, rainforest, ice land, big city, island',
  'a weather tour: sunny field, rainy street, windy hill, snowstorm, rainbow',
  'a music tour: concert hall, drum festival, street band, karaoke, rooftop show',
  'a sports tour: stadium, swimming pool, ski slope, race track, playground',
  'a festival tour: New Year decorations, birthday party, autumn fair, winter lights street, summer festival',
  'a transport tour: harbor with boats, airport, bus terminal, cable car, big train station',
  'a nature tour: waterfall, flower garden, bamboo forest, volcano view, lake',
  'a toy-land tour: giant blocks, toy trains, ball pit, dollhouse street, bouncy castle',
  'an underwater/space dream tour through a magic portal',
  'a farm and animal tour: barn, rice field, zoo, aquarium, pony ride',
  'a colors tour: every place has one main color (red, yellow, green, blue, purple)',
  'a shapes tour: round places, square places, tall places, tiny places',
  'a city-workers tour: fire station, hospital, construction site, post office, police box'
];

// Diğer hikâyeler için fikir tohumları (sözsüz anlatılabilir, çocuk dostu, mutlu sonlu)
export const FIKIRLER = [
  'a crossing gets hiccups and every hiccup makes a different alarm sound',
  'a tiny crossing wants to be as loud as the giant crossing',
  'a crossing loses its voice (alarm) and searches for it everywhere',
  'a crossing sneezes and everybody swaps sounds',
  'a birthday cake must be delivered across town without dropping it',
  'a runaway balloon pulls a little crossing into the sky',
  'hide and seek: one crossing is very bad at hiding (its lamps keep blinking)',
  'a sleepy crossing cannot wake up for its train and friends try silly alarms',
  'a lost shoe: a crossing hops on one leg looking for its red sneaker',
  'a magic paint bucket changes every friend\'s colors',
  'a mirror twin: a crossing meets a copy that does everything backwards',
  'a shadow that runs away and must be caught',
  'an echo cave that answers with wrong sounds',
  'a snow day: first snow, sliding, snowman crossing, warm cocoa finale',
  'a beach day: sand castle, wave splash, crab chase, ice-cream melts',
  'a rainy day: puddle jumping, umbrella flies away, rainbow finale',
  'a windy day: gate arms spin like propellers and a crossing flies',
  'a crossing learns to dance for the big show and keeps tripping',
  'a talent show: every friend shows one strange skill',
  'a cooking contest: crossings bake a giant pancake that keeps flipping too high',
  'a magnet crossing that pulls everything metal toward it',
  'a crossing shrinks to ant size and explores a giant kitchen',
  'a crossing grows huge and must squeeze through a tunnel',
  'a treasure map leads to a box of new alarm bells',
  'a pirate ship adventure in a bathtub-sized harbor',
  'a robot crossing joins the team and does everything too fast',
  'a new baby crossing appears and everyone tries to make it laugh',
  'a crossing is scared of the dark and friends light the way with their lamps',
  'a race on roller skates through the city',
  'a picnic disturbed by ants, bees and a sudden rain',
  'a museum night: statues and dinosaur bones seem to move',
  'a school day: crossing kids learn colors, the teacher is a stop sign',
  'a doctor day: a crossing with a sore lamp visits the hospital',
  'a fire drill: siren crossings rush to put out a pretend fire',
  'a missing train: crossings wait and wait, then the train arrives with a surprise',
  'a lost kitten-shaped balloon must be returned to its owner',
  'a kite festival where one kite drags a crossing around',
  'a fishing trip that catches a boot, a tire and finally a big fish',
  'a camping night with a tent that keeps collapsing',
  'a haircut day: brush-head crossing gets silly hairstyles',
  'a gift exchange where every box contains a sound',
  'an orchestra: each crossing is an instrument and one keeps playing wrong',
  'a sports day: tug of war, relay race, three-legged race',
  'a swimming lesson: a crossing that sinks, floats and finally swims',
  'an elevator that stops at strange floors (jungle, ice, candy)',
  'a vending machine that gives out the wrong things',
  'a crossing that can only walk backwards for a day',
  'a crossing that turns into different shapes whenever it hears a whistle',
  'a train-spotting day: friends count trains of every color',
  'a building-block city that keeps falling down',
  'a bubble machine that traps friends in giant bubbles',
  'a slippery ice rink where nobody can stop',
  'an amusement park: roller coaster, teacups, fun house with mirrors',
  'a garden where planted alarm bells grow into new crossing friends',
  'a cold: a crossing with a runny nose whose alarm sounds stuffy',
  'a New Year countdown: friends race to ring the big bell at midnight',
  'a mochi-making day where the sticky mochi traps everyone',
  'a snowball fight that turns into a giant snowman',
  'a sound thief steals all alarm sounds and friends get them back',
  'a stuck gate arm that will not go down, friends help fix it'
];

const ozet = s => s.split(':')[0].split(' ').slice(0, 6).join(' ');

// Geçmişte kullanılmamışlardan, tarihe göre karışık sırayla seçer; havuz biterse en eskisinden yeniden başlar.
function sec(havuz, kullanilan, adet, tohum) {
  const sira = havuz.map((x, i) => ({ x, k: (Math.imul(i + 1, 2654435761) ^ tohum) >>> 0 })).sort((a, b) => a.k - b.k).map(o => o.x);
  const yeni = sira.filter(x => !kullanilan.includes(x));
  const eski = kullanilan.filter(x => havuz.includes(x)); // en eski kullanılan başta
  return [...yeni, ...eski].slice(0, adet);
}

export function gununIlhami(gecmis = [], tarih, hikayeSayisi = 3) {
  const kullanilan = gecmis.flatMap(g => g.ilhamlar || []);
  const tohum = [...String(tarih)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261);
  const tur = sec(TUR_TEMALARI, kullanilan, 1, tohum)[0];
  const fikirler = sec(FIKIRLER, kullanilan, Math.max(0, hikayeSayisi - 1), tohum ^ 0x9e3779b9);
  return { tur, fikirler, ilhamlar: [tur, ...fikirler], etiket: [tur, ...fikirler].map(ozet) };
}

// Mevsim ve yakın tatiller (Japonya + genel); hikâyelere güncel tat katar
export function mevsimNotu(tarih) {
  const d = new Date(tarih + 'T12:00:00Z'), ay = d.getUTCMonth() + 1, gun = d.getUTCDate();
  const mevsim = [12, 1, 2].includes(ay) ? 'winter' : ay <= 5 ? 'spring' : ay <= 8 ? 'summer' : 'autumn';
  const tatiller = [[1, 1, 'New Year / お正月'], [2, 3, 'Setsubun bean throwing'], [3, 3, 'Hinamatsuri'], [4, 5, 'cherry blossom season'], [5, 5, "Children's Day carp streamers"], [7, 7, 'Tanabata star festival'], [8, 15, 'summer festival & fireworks'], [10, 31, 'autumn harvest fair'], [12, 25, 'winter lights'], [12, 31, "New Year's Eve countdown"]];
  const yakin = tatiller.filter(([a, g]) => { const t = new Date(Date.UTC(d.getUTCFullYear(), a - 1, g)); const fark = (t - d) / 864e5; return fark >= -2 && fark <= 10 || fark + 365 <= 10 && fark + 365 >= -2 }).map(x => x[2]);
  return `Today is ${tarih} (${mevsim}).` + (yakin.length ? ` Coming up: ${yakin.join(', ')} — one story may gently use it (no religious content).` : '');
}
