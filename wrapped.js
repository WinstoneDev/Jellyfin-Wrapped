const months = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
function duration(s) {
    const m = Math.floor(s/60);
    return m ? (m>=60 ? Math.floor(m/60)+' h ' : '') + (m%60)+' min' : s+' s';
}
export function stats(rows) {
    const daily = new Set(), monthly = Array(12).fill(0), titles = new Map(), kinds = new Map();
    for (const r of rows) {
        const {month,day,kind,title,seconds} = Object.fromEntries(Object.entries(r).map(([k,v])=>[k.toLowerCase(),v]));
        if (!(month>=1 && month<=12 && seconds>0)) continue;
        daily.add(day);
        monthly[month-1]+=seconds;
        const key = ({Movie:'Film',Episode:'Épisode',Audio:'Musique'}[kind] || kind)+' · '+(title || 'Sans titre');
        titles.set(key,(titles.get(key)||0)+seconds);
        kinds.set(kind,(kinds.get(kind)||0)+seconds);
    }
    return {days:daily.size,monthly,total:monthly.reduce((a,b)=>a+b),top:[...titles].sort((a,b)=>b[1]-a[1]).slice(0,5),kinds};
}
export function mount(view,fetchYear) {
    const q=s=>view.querySelector(s), select=q('select'), status=q('[role=status]');
    const now=new Date().getFullYear();
    select.replaceChildren();
    for(let i=now;i>=2000;i--) select.add(new Option(i,i));
    let ticket=0;
    async function refresh(){
        const id=++ticket;
        q('.report').hidden=true;
        status.textContent='Calcul en cours…';
        try {
            const rows=await fetchYear(select.value);
            if(id!==ticket)return;
            const {days,monthly,total,top,kinds}=stats(rows);
            if(!total){status.textContent='Aucune lecture enregistrée pour cette année. Vérifie la période de conservation de Playback Reporting.';return;}
            status.textContent='';
            q('h1').textContent=duration(total);
            const breakdown=[['Movie','Films'],['Episode','Séries'],['Audio','Musique']].filter(([k])=>kinds.has(k)).map(([k,v])=>v+' '+duration(kinds.get(k)));
            q('.summary').textContent=[days+(days===1?' jour actif':' jours actifs'),...breakdown].join('   /   ');
            const max=Math.max(...monthly);
            q('.peak').textContent='Pic en '+months[monthly.indexOf(max)]+' · '+duration(max);
            q('.chart').replaceChildren(...monthly.map((s,i)=>{
                const bar=document.createElement('div'),lab=document.createElement('small');
                bar.style.height=Math.max(1,100*s/max)+'%';
                if(s===max)bar.style.background='#e0ff83';
                bar.title=months[i]+' · '+duration(s);
                bar.setAttribute('aria-label',bar.title);bar.setAttribute('role','img');
                lab.textContent=months[i][0].toUpperCase();bar.append(lab);return bar;
            }));
            q('.top').replaceChildren(...top.map(([name,time])=>{
                const line=document.createElement('div'),label=document.createElement('span'),value=document.createElement('b');
                line.className='line'; label.textContent=name;value.textContent=duration(time);
                line.append(label,value);return line;
            }));
            q('.report').hidden=false;
        } catch(e) {
            if(id===ticket)status.textContent='Historique indisponible. Vérifie ta connexion et l’installation de Playback Reporting sur le serveur.';
        }
    }
    select.onchange=refresh;
    return refresh();
}
export default function(view) {
    view.addEventListener('viewshow',()=>mount(view,year=>window.ApiClient.ajax({
        type:'GET',url:window.ApiClient.getUrl('Wrapped/'+year),dataType:'json'
    })));
}
