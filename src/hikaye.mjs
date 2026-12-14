// Claude her gün yeni, özgün bir bölüm planı yazar. Çıktı yapılandırılmış JSON (json_schema).
import Anthropic from '@anthropic-ai/sdk';
import { KARAKTERLER, KARAKTER_IDLERI, ARKAPLANLAR, ARKAPLAN_IDLERI, TIPLER, TIP_IDLERI, uyumluArkaplan } from './katalog.mjs';

const parcaSema = ekstra => ({
  type: 'object', additionalProperties: false,
  required: [...Object.keys(ekstra), 'tip', 'arkaplan', 'kadro'],
  properties: {
    ...ekstra,
    tip: { type: 'string', enum: TIP_IDLERI },
    arkaplan: { type: 'string', enum: ARKAPLAN_IDLERI },
    kadro: { type: 'array', items: { type: 'string', enum: KARAKTER_IDLERI } }
  }
});

const SEMA = {
  type: 'object', additionalProperties: false,
  required: ['baslik_jp', 'baslik_en', 'aciklama', 'etiketler', 'ozet', 'bolumler', 'shortlar'],
  properties: {
    baslik_jp: { type: 'string' },
    baslik_en: { type: 'string' },
    aciklama: { type: 'string' },
    etiketler: { type: 'array', items: { type: 'string' } },
    ozet: { type: 'string' },
    bolumler: { type: 'array', items: parcaSema({}) },
    shortlar: { type: 'array', items: parcaSema({ baslik_en: { type: 'string' } }) }
  }
};

const liste = o => Object.entries(o).map(([k, v]) => `- ${k}: ${v}`).join('\n');

const SISTEM = `You plan the daily video for a YouTube channel of wordless "railroad crossing animation" (踏切アニメ / fumikiri) cartoons for small children. The look: photorealistic background photos with colorful cartoon crossing-signal characters on top. Each character's flashing lamps are its eyes, its alarm bell is its voice, its gate arms are its arms, its striped pole splits into walking legs. There is no dialogue and no on-screen text.

A fixed animation engine renders everything. You choose, for each part of the video, a scene type, a background and a cast.

Scene types:
${liste(TIPLER)}

Backgrounds:
${liste(ARKAPLANLAR)}
Compatibility: "kosu" needs one of ${uyumluArkaplan('kosu').join(', ')}. "tren" and "kovala" need a "ray-*" background. All other types use any background that is not a track-to-horizon one.

Characters:
${liste(KARAKTERLER)}

Rules:
- "bolumler": exactly the number of parts the user asks for. Parts are short (~40 s) so the video never drags. The first part must be a strong hook ("kosu", "kovala", "muz" or "sayim"). The channel must be FUNNY and attention-grabbing: about half of the parts should be comedy/action types (muz, domino, trambolin, kovala, delik), mixed with the others. Use every scene type at least once when there are enough parts, never the same type twice in a row, vary the backgrounds (avoid repeating one), and often cast the real road-sign characters (dur, ucgen, trafik, elmas, hiz, okkutu...) next to classic crossings and fruit heads.
- "kadro": 3 to 7 character ids per part. Mix classic crossings with funny object heads.
- "shortlar": 2 vertical 9:16 Shorts; tip must be one of kosu, muz, kovala, domino, trambolin, delik, sayim, yuruyus, tren (the narrow screen suits few big characters; comedy types work best); pick the most exciting ideas of the day (same fields plus an English "baslik_en" under 50 characters that makes people want to watch).
- "baslik_jp": a short catchy Japanese title in the style of 踏切アニメ channels (e.g. ヘンテコな踏切大集合, 変身する踏切カンカン), under 30 characters.
- "baslik_en": catchy English title under 60 characters, 0-1 emoji. Be accurate to the content, no false clickbait. Never use other brands' or franchises' names (no Sprunki, Incredibox, Minecraft, Poppy Playtime, etc.).
- "aciklama": 1-2 English sentences for parents describing what happens.
- "etiketler": 6-10 English search phrases.
- "ozet": one line summarising the day's idea, used to avoid repeating days.
- Make each day feel different from the recent days the user lists.`;

export async function claudeHikaye(gecmis = [], parcaSayisi = 8) {
  const client = new Anthropic();
  const son = gecmis.slice(-20).map(g => `- ${g.tarih}: ${g.title || g.baslik_en} — ${g.premise || g.ozet}`).join('\n') || '- (no videos yet)';
  const yanit = await client.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'high', format: { type: 'json_schema', schema: SEMA } },
    system: SISTEM,
    messages: [{ role: 'user', content: `Recent days (do not repeat these ideas):\n${son}\n\nPlan today's video with exactly ${parcaSayisi} parts.` }]
  });
  if (yanit.stop_reason === 'refusal') throw new Error(`Claude planı reddetti: ${yanit.stop_details?.category ?? 'bilinmiyor'}`);
  if (yanit.stop_reason === 'max_tokens') throw new Error('Claude yanıtı max_tokens sınırında kesildi');
  return JSON.parse(yanit.content.filter(b => b.type === 'text').map(b => b.text).join(''));
}
