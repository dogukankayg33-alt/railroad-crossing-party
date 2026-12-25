// Kanalın sabit dünyası. render/kolaj.html içindeki kimliklerle birebir aynı olmalı (tools/test.mjs denetler).

export const KARAKTERLER = {
  kanka: 'Japanese crossing: yellow-black X sign, two red lamp eyes, "kan-kan" bell',
  vuvu: 'British box signal with amber and red lamps, two-tone yodel alarm',
  ding: 'American crossing: white X sign, loud "ding" bell',
  kroyts: 'German crossing with ONE big red lamp eye and red-white X sign, precise beeps',
  gokkusagi: 'ring of rainbow lamps spinning around, musical chime',
  dev: 'giant with a 3x4 grid of lamps, deep slow bell',
  minik: 'tiny pink crossing with a fast high bell',
  halka: 'spinning ring of red lamps, "woo-woo" siren',
  kule: 'tall tower of stacked lamp pairs',
  gece: 'blue lamps and blue X sign, soft chime',
  karpuz: 'watermelon head with lamp eyes',
  portakal: 'orange fruit head with lamp eyes',
  elma: 'red apple head with lamp eyes',
  limon: 'lemon head with lamp eyes',
  uzum: 'bunch of grapes head with pink lamp eyes',
  balon: 'golden balloon head',
  hoparlor: 'speaker-box head whose cones are glowing purple lamps, buzzer voice',
  saat: 'alarm-clock head, ringing bell voice',
  koni: 'traffic-cone head',
  hediye: 'gift-box head with a bow',
  fener: 'glowing street-lantern head, deep bell',
  top: 'beach-ball head',
  kek: 'cupcake head',
  robot: 'robot box head with blue lamps, beeping robot voice',
  yildiz: 'golden star head',
  ananas: 'pineapple head with a yellow-black crossbuck, tiny electronic chirp',
  cilek: 'strawberry head with pink lamp eyes, harmonic chime',
  domates: 'round tomato head with a red-white crossbuck',
  balkabagi: 'big pumpkin head with amber eyes, deep mechanical bell',
  donut: 'pink frosted donut head, birdy tweet voice',
  ordek: 'small rubber duck head, boop voice',
  kaktus: 'potted cactus head with a green crossbuck, beeping',
  caydanlik: 'red teapot head with amber eyes, siren voice',
  sut: 'milk carton head with blue lamps and a blue crossbuck, ding bell',
  muz: 'banana bunch head, European yodel alarm',
  dur: 'a real red octagon STOP-style road sign as the head, grumpy buzzing voice',
  ucgen: 'a real red-bordered triangle warning sign head',
  disk: 'a real round yellow railroad advance-warning disc head with a bell on top',
  trenucgen: 'a real triangle "train ahead" road sign head with a steam engine pictogram',
  bariyerucgen: 'a real triangle "gate ahead" road sign head',
  elmas: 'a real yellow diamond train warning sign head with LED eyes',
  girilmez: 'a real round red no-entry sign head, robot voice',
  mavikare: 'a real blue square tram sign head',
  hiz: 'a real round speed-limit sign head with a loudspeaker horn on top',
  isci: 'a real orange road-works diamond sign head, buzzing',
  maviok: 'a real round blue arrow sign head, tweeting',
  trafik: 'a real traffic light: its red, amber and green lenses are its blinking eyes',
  yaya: 'a real pedestrian signal box: red and green lenses are its eyes',
  kamera: 'a grey speed camera box with one big eye, robot voice',
  dolap: 'a grey railway control cabinet head with a speaker on top, deep bell',
  okkutu: 'a black box with glowing yellow arrows, Japanese kan-kan bell',
  // Renkliler (2026-12-25): düz renkli gövde, bir gözü gerçek geçit lambası, aksesuarlı
  bulutcuk: 'COLOR FRIEND: fluffy sky-blue cloud body, sleepy eye + blue lamp eye, yellow beret, soft chime',
  limonata: 'COLOR FRIEND: sunny yellow drop body, happy closed eye + amber lamp eye, little sprout leaf, xylophone voice',
  nane: 'COLOR FRIEND: mint green bean body with a golden crown, green lamp eye, tweeting voice',
  erik: 'COLOR FRIEND: tall purple square body with a black top hat, purple lamp eye, deep gong',
  mandalina: 'COLOR FRIEND: orange egg body with eyelashes and a blue cap, amber lamp eye, kazoo voice',
  kiraz: 'COLOR FRIEND: cherry red bean body with a gold star clip, red lamp eye, kan-kan bell',
  pamuk: 'COLOR FRIEND: small white cotton-cloud body with a red scarf, sleepy eye, water-drop voice',
  murekkep: 'COLOR FRIEND: ink-blue square robot body with ONE big white lamp eye and green antennas, robot beeps',
  fistik: 'COLOR FRIEND: tiny pistachio green drop body with a pink flower, pink lamp eye, boop voice',
  kakao: 'COLOR FRIEND: cocoa brown egg body with TWO red lamp eyes and a red beret, deep bell',
  sakiz: 'COLOR FRIEND: bubblegum pink bean body with eyelashes and a blue ribbon, high bell',
  cakil: 'COLOR FRIEND: big grey square body with cool black sunglasses and four arms, buzzing voice'
};
export const KARAKTER_IDLERI = Object.keys(KARAKTERLER);

export const ARKAPLANLAR = {
  'ray-cimen': 'railway across a green park with big trees', 'ray-col': 'railway in an orange desert', 'ray-kar': 'railway in a snowy field with pines',
  'ray-sakura': 'railway beside pink cherry blossoms', 'ray-deniz': 'railway along a turquoise seaside', 'ray-pirinc': 'railway between Japanese rice fields and green mountains',
  'ray-sonbahar': 'railway before a red-orange autumn forest', 'ray-gunbatimi': 'railway across a field at golden sunset', 'ray-gece-sehir': 'railway before a city skyline at night',
  'ray-yagmur': 'railway in a field on a rainy grey day', 'ray-istasyon': 'railway before a grand red-brick station', 'ray-tepeler': 'railway across rolling green hills',
  'persp-col': 'track to the horizon in a desert (camera on the rails)', 'persp-cimen': 'track to the horizon through meadows', 'persp-kar': 'track to the horizon through snow',
  'persp-gece': 'track to the horizon under a full moon', 'persp-tunel': 'track leading out of a stone tunnel', 'koridor': 'long corridor of yellow doors', 'market': 'supermarket aisle full of fruit',
  tiyatro: 'theater stage facing the seats', sahil: 'sandy beach dunes', 'oyuncak-oda': 'kid\'s playroom floor', 'su-alti': 'underwater sea floor', uzay: 'surface of the moon with Earth in the sky',
  'seker-diyari': 'candy land with giant lollipops', 'orman-yol': 'sunny forest clearing'
};
export const ARKAPLAN_IDLERI = Object.keys(ARKAPLANLAR);
const PERSP = ['persp-col', 'persp-cimen', 'persp-kar', 'persp-gece', 'persp-tunel', 'koridor', 'market'];
const YATAY = ARKAPLAN_IDLERI.filter(a => a.startsWith('ray-'));
// her tipin kullanabileceği arka planlar (motor uymayanı kendisi değiştirir)
export function uyumluArkaplan(tip) {
  if (tip === 'kosu') return PERSP;
  if (tip === 'tren' || tip === 'kovala') return YATAY;
  return ARKAPLAN_IDLERI.filter(a => !PERSP.includes(a));
}

export const TIPLER = {
  kosu: 'crossings run toward the camera one after another down the track, alarms getting louder, whoosh past the lens (needs a track-to-horizon / corridor / aisle background). Strong hook.',
  sayim: 'counting parade: crossing #1 walks in, rings, then #2 bigger with more lamps and arms... up to a giant rainbow one; all line up and ring together. Cast: the first id is the base design.',
  yuruyus: 'a group walks in, rings together, then each one transforms with a magic poof into a new surprising shape (fruit head, lamp ring, rainbow...), they dance, walk away',
  delik: 'one by one a crossing walks along, a hole opens, it falls in with a slide whistle, pops out transformed and sneezes twice',
  meyve: 'fruits roll in; a crossing rings its bell; each fruit transforms into a fruit-crossing with striped legs and an X sign, then they march away. Cast: the first id is the bell-ringing crossing.',
  sahne: 'stage show: crossings dance to music under colored spotlights, wave jumps, solos, confetti finale',
  birlesme: 'crossings jump into each other one by one and merge into a GIANT crossing that stomps and roars, then pops apart again',
  muz: 'COMEDY: each crossing walks in, steps on a banana peel, flips and lands flat on its back with stars spinning; every third one jumps over the peel proudly, then slips on a second peel and slides off screen',
  domino: 'COMEDY: a tiny crossing sneezes, the line falls like dominoes against a GIANT crossing, which wobbles, rings, then sneezes so hard everyone flies off screen; they poof back',
  trambolin: 'COMEDY: crossings bounce on a trampoline higher and higher, the last bounce launches them off the top of the screen and they fall back transformed',
  kovala: 'ACTION: a crossing dances on the rails, a train honks, it panics and runs, the train chases it, it dives aside at the last second and lands dizzy (needs a horizontal-track background)',
  tren: 'classic: crossings stand by the track, flash and lower their gates while real trains pass (bullet train, steam, freight, tram, night train), then dance'
};
export const TIP_IDLERI = Object.keys(TIPLER);
