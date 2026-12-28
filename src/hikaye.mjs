// Claude her gün yeni, özgün HİKÂYELER kurgular. Çıktı yapılandırılmış JSON (json_schema).
// Yapı: video = birkaç kısa hikâye; hikâye = kahraman + yolculuk + katılan arkadaşlar + şakalar + final.
import Anthropic from '@anthropic-ai/sdk';
import { KARAKTERLER, KARAKTER_IDLERI } from './katalog.mjs';
import { MEKANLAR, MEKAN_IDLERI, OLAYLAR, ESKI_OLAYLAR, HIKAYELER, HIKAYE_IDLERI, STILLER, STIL_IDLERI, DUYGU_OLAYLARI, SES_OLAYLARI, SES_HIKAYELERI, GEZI_HIKAYESI } from './kurgu.mjs';

const SAHNE = {
  type: 'object', additionalProperties: false,
  required: ['olay', 'arkaplan', 'kadro', 'yeni', 'arac', 'stil'],
  properties: {
    olay: { type: 'string', enum: [...Object.keys(OLAYLAR), ...Object.keys(ESKI_OLAYLAR)] },
    arkaplan: { type: 'string', enum: MEKAN_IDLERI },
    kadro: { type: 'array', items: { type: 'string', enum: KARAKTER_IDLERI } },
    yeni: { type: 'string', enum: ['', ...KARAKTER_IDLERI] },
    arac: { type: 'string', enum: ['', 'arac-kamyon', 'arac-otobus', 'arac-araba', 'arac-itfaiye', 'arac-ambulans', 'tren'] },
    stil: { type: 'string', enum: STIL_IDLERI }
  }
};
const SEMA = {
  type: 'object', additionalProperties: false,
  required: ['baslik_jp', 'baslik_en', 'aciklama', 'etiketler', 'ozet', 'hikayeler', 'shortlar'],
  properties: {
    baslik_jp: { type: 'string' }, baslik_en: { type: 'string' }, aciklama: { type: 'string' },
    etiketler: { type: 'array', items: { type: 'string' } }, ozet: { type: 'string' },
    hikayeler: {
      type: 'array', items: {
        type: 'object', additionalProperties: false, required: ['tur', 'ad', 'ad_jp', 'sahneler'],
        properties: { tur: { type: 'string', enum: HIKAYE_IDLERI }, ad: { type: 'string' }, ad_jp: { type: 'string' }, sahneler: { type: 'array', items: SAHNE } }
      }
    },
    shortlar: {
      type: 'array', items: {
        type: 'object', additionalProperties: false, required: ['baslik_en', 'hikaye'],
        properties: { baslik_en: { type: 'string' }, hikaye: { type: 'integer' } }
      }
    }
  }
};

const liste = o => Object.entries(o).map(([k, v]) => `- ${k}: ${v}`).join('\n');

const SISTEM = `You are the story writer of "Railroad Crossing Party", a YouTube channel of wordless railroad-crossing cartoons (踏切アニメ / fumikiri) for small children. Look: real photo backgrounds with colorful cartoon crossing-signal characters on top. Each character's flashing lamps are its eyes, its alarm sound is its voice (every character sounds different), its gate arms are its arms and its striped pole splits into walking legs with funny footstep sounds. No dialogue, no on-screen text: the STORY must be clear from what happens.

What works in this genre (studied from the most-watched channel of the genre):
- Every day is a set of SHORT STORIES; each one is uploaded as a separate 3-5 minute video (long 20-minute compilations get few views on this channel). Each story has a hero, a goal, a journey, friends who join one by one, gags, and a grand finale.
- The PLACE changes every scene (~10-13 s): the hero travels door → bridge → elevator → station → mountain → school… Real-world variety keeps kids watching.
- Accumulation: 1 → 2 → 3 … friends; the final scene is a big colorful crowd.
- Vehicles (truck roof, bus, train), magic portals, gift boxes, transformations into weird shapes, slapstick falls.
- THE GENRE'S BIGGEST HIT (11 million views, ~22 minutes) is simply a parade: a long line of 8-10 colorful crossings, each with its own funny walk and strange sound, travels through a NEW real place every ~8 seconds (snowy mountain with cherry blossoms, desert, city park, moonlit sea, cake shop…). Big crowds on screen + constant new places + strange sounds = kids keep watching.
- SOUNDS ARE THE STAR: the channel's most-watched video (thousands of views from 踏切 sound-collection viewers) was a story about a speaker crossing starting an alarm band. Kids love strange alarms, funny footsteps, sound mix-ups and alarm concerts.
- BIG EMOTIONS and silly mishaps: crying fountains of tears, screaming, splashing into water, a burnt bottom, being soaked by a rain cloud, cartoon dust-cloud fights with bonk sounds, bee chases. Kids laugh hardest at these, and every one of them ends happily.

A fixed animation engine renders everything. For each scene you choose: "olay" (what happens), "arkaplan" (the place), "kadro" (who is already there, the hero first), "yeni" (the character that joins in this scene, or ""), "arac" (vehicle for "binis", or ""), "stil" (how the cast walks in this scene).

Scene events:
${liste(OLAYLAR)}
${liste(ESKI_OLAYLAR)}

Places:
${liste(MEKANLAR)}
"kovala" and "tren" need a "ray-*" place.

Walking styles ("stil"): ${liste(STILLER)}

Characters:
${liste(KARAKTERLER)}

Story types to choose from (adapt freely, invent your own twist):
${liste(HIKAYELER)}

Rules:
- "hikayeler": exactly the number of stories the user asks for, each a DIFFERENT story type with a different hero, and different from the recent days listed by the user.
- Each story is uploaded as its OWN 3-5 minute video, so it must stand alone (its own hero, problem, mishaps and happy ending). Each story: 13 to 16 scenes. First scene introduces the hero ("yuru" or "katil"). Last scene is "final". Never the same "olay" twice in a row; use at least 5 different events per story; include at least 2 gags (dusme, muz, delik, domino, kovala) and at least one surprise (portal, hediye, sekil, buyume, binis).
- Every story needs AT LEAST 3 mishap/emotion scenes from: ${DUYGU_OLAYLARI.join(', ')} — spread through the story, each one different. Never the same event twice in a row; no event more than twice in a story; prefer events the recent days did not use.
- BIG TOUR: the FIRST story of every day MUST be type "${GEZI_HIKAYESI}" with 18 to 24 scenes: mostly "alay" scenes, every one in a DIFFERENT place (use as many different places as possible), with 4-6 other events (katil, a gag, an emotion, a sound swap, a ride) mixed in and a concert + final at the end. In this story "alay" may follow "alay". Other stories should also use 1-2 "alay" scenes.
- COLOR FRIENDS (bulutcuk, limonata, nane, erik, mandalina, kiraz, pamuk, murekkep, fistik, kakao, sakiz, cakil) are cute flat-color characters with one lamp eye. BALANCE: every cast must be about HALF Color Friends and HALF classic crossing characters (Japanese crossings, signals, barrier characters). Never fill a scene only with Color Friends; alternate heroes between the two families across stories.
- Start most stories with "yakin" (close-up intro of the hero) instead of a plain walk.
- SOUND FOCUS: at least ONE story per day must be a sound story (types: ${SES_HIKAYELERI.join(', ')}) and EVERY story must contain at least one sound scene from: ${SES_OLAYLARI.join(', ')}. Sound stories should name the sound in their titles (alarm, sounds, band, loud, カンカン, 音, サイレン).
- Vary "stil" from scene to scene so the walking always looks different ("kos" for chases, "sinsi" for spooky places, "sallan" after a fall, "mars" for proud moments…).
- Places must follow the story logically (a road trip moves through road places, a portal leads to a strange world, a school day happens at school, playground, stadium…). Never repeat a place inside a story.
- "kadro" grows: whoever joined ("yeni") is in "kadro" of the later scenes. Max 6 characters per scene. Mix classic crossings, real road signs (dur, ucgen, trafik, elmas, hiz, okkutu…) and funny object/fruit heads.
- "ad": catchy English YouTube title for this single story under 55 characters, 0-1 emoji (each story is uploaded as its own 3-5 minute video). "ad_jp": its Japanese 踏切アニメ-style title under 25 characters.
- "shortlar": 2 items; "hikaye" = index of the most exciting story; English "baslik_en" under 50 characters that makes kids want to watch.
- "baslik_jp": catchy Japanese title in the style of 踏切アニメ channels, under 30 characters. "baslik_en": catchy English title under 60 characters, 0-1 emoji, true to the content. Never use other brands' or franchises' names (no Sprunki, Incredibox, Minecraft, Poppy Playtime, etc.).
- "aciklama": 2-3 English sentences for parents listing the stories. "etiketler": 6-10 short English phrases that parents and kids actually type into YouTube search for THIS episode's ideas (e.g. "funny train cartoon", "halloween train", "color crossing"), most-searched first, 1-4 words each, no channel name. "ozet": one line naming the stories' ideas (used to avoid repeats).`;

export async function claudeHikaye(gecmis = [], hikayeSayisi = 4, ilham = null, mevsim = '') {
  const client = new Anthropic();
  const son = gecmis.slice(-21).map(g => `- ${g.tarih}: ${g.title || g.baslik_en} — ${g.premise || g.ozet}${g.hikayeler ? ` | stories: ${g.hikayeler.join(' / ')}` : ''}${g.turler ? ` [types: ${g.turler.join(', ')}]` : ''}`).join('\n') || '- (no videos yet)';
  // günün fikir tohumları: her gün farklı, daha önce kullanılmamış fikirler (src/ilham.mjs)
  const tohum = ilham ? `\n\nTODAY'S IDEAS (build the stories on these, add your own twists):\n- Story 1 (the big tour): ${ilham.tur}\n${ilham.fikirler.map((f, i) => `- Story ${i + 2}: ${f}`).join('\n')}` : '';
  const yanit = await client.beta.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 32000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'high', format: { type: 'json_schema', schema: SEMA } },
    system: SISTEM,
    messages: [{ role: 'user', content: `Recent days (do NOT repeat these stories, story types or heroes):\n${son}\n\n${mevsim}${tohum}\n\nWrite today's set: exactly ${hikayeSayisi} stories.` }]
  }).finalMessage();
  if (yanit.stop_reason === 'refusal') throw new Error(`Claude planı reddetti: ${yanit.stop_details?.category ?? 'bilinmiyor'}`);
  if (yanit.stop_reason === 'max_tokens') throw new Error('Claude yanıtı max_tokens sınırında kesildi');
  return JSON.parse(yanit.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}
