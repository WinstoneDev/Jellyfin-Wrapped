import fs from 'node:fs';
import assert from 'node:assert/strict';
const js=fs.readFileSync('wrapped.js','utf8');
const {stats}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
assert.equal(stats([]).total,0);
const sample={Day:'2026-03-10',Month:3,Seconds:600,Kind:'Movie',Title:'Test'};
const summary=stats([sample,sample]);
assert.deepEqual([summary.days,summary.total,summary.monthly[2],summary.top[0][1]],[1,1200,1200,1200]);
const page=fs.readFileSync('wrapped.html','utf8');
fs.writeFileSync('demo.html',`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Wrapped · Démo</title><body style="background:#100e1c">${page.replace('Source · Playback Reporting.', 'Démo · Données fictives.')}<script type="module">
${js}
mount(document.querySelector('#jwPage'),year=>Array.from({length:156},(_,i)=>({
month:1+i%12,day:year+'-'+(1+i%12)+'-'+(1+i%27),seconds:200+((i*913+Number(year)*71)%5200),
title:['Les Orages','Le Signal · 01','Horizon bleu','Transit','Décembre','Delta','Nuit blanche'][i%7],
kind:['Movie','Episode','Audio','Movie','Audio','Movie','Audio'][i%7]
})));
</script></body></html>`);
