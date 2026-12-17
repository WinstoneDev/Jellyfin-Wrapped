import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const js=read('wrapped.js')+'\nconst template='+JSON.stringify(read('wrapped.html'))+';\n'+read('home.js');
const html=`<!doctype html><meta charset="utf-8"><body><div id="indexPage">Accueil</div><script type="module">
let user='example', month=10;
window.ApiClient={getCurrentUserId:()=>user,serverId:()=>'demo',getUrl:x=>x,ajax:async()=>[{Month:1,Day:'2026-01-01',Seconds:7200,Kind:'Movie',Title:user}]};
Date.prototype.getMonth=()=>month;
for(const k of Object.keys(localStorage))if(k.startsWith('wrapped-december/demo/'))localStorage.removeItem(k);
${js}
function check(ok,msg){if(!ok)throw Error(msg)}
check(!dialog.open && launch.isConnected,'November');
month=11;syncHome();check(dialog.open,'December');
dialog.querySelector('button').click();await new Promise(r=>setTimeout(r,25));
const find=selector=>dialog.querySelector(selector);
check(find('.frame').dataset.step==='0','opening');
find('.pause').click();
check(find('.jw').hasAttribute('data-paused'),'pause');
find('.nav button:last-child').click();
check(find('.value').textContent.includes('2 h'),'duration');
find('.track button:nth-child(5)').click();
check(find('.line').textContent.includes('example'),'top title');
find('.nav button:last-child').click();
find('.replay').click();
check(find('.frame').dataset.step==='0','replay');
find('.exit').click();
check(!dialog.open,'exit');
close();syncHome();check(!dialog.open,'repeat');
launch.click();check(dialog.open,'manual');
user='second';syncHome();check(dialog.open && !dialog.textContent.includes('example'),'switch');
user='';syncHome();check(!dialog.open && !launch.isConnected,'logout');
month=0;user='third';syncHome();check(!dialog.open && launch.isConnected,'January');
document.body.dataset.result='passed';
</script></body>`;
fs.writeFileSync(process.argv[2],html);
