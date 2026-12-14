import fs from 'node:fs'; import { videoyaDok } from '../src/render.mjs';
const ep = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); if (process.argv[4] === 'kisa') ep.kisa = true;
const t = Date.now(); const r = await videoyaDok(ep, process.argv[3], { kapakYolu: process.argv[3].replace('.webm', '.jpg') });
console.log(JSON.stringify({ sure: r.sure, MB: (r.bayt / 1e6).toFixed(1), renderSn: ((Date.now() - t) / 1000).toFixed(0) }));
