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

const themes = [
    ['#5423ed','#e3ff69','#ff98d5','#ffffff'],
    ['#ff96c9','#4211ad','#ef4025','#200d39'],
    ['#dfff68','#5122de','#52b77b','#181035'],
    ['#181034','#ff936c','#9655ff','#fff5eb'],
    ['#4222cb','#ccff75','#fa89ee','#ffffff'],
    ['#ff603c','#211039','#ffc1de','#211039']
];
function element(tag, className, text='') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
}

function stories({days,monthly,total,top,kinds}, year) {
    const peak = Math.max(...monthly);
    const month = months[monthly.indexOf(peak)];
    const active = days + (days === 1 ? ' jour actif' : ' jours actifs');
    const categories = {Movie:'Films',Episode:'Séries',Audio:'Musique'};
    const ranked = [...kinds].sort((a,b)=>b[1]-a[1]);
    const [favorite, seconds] = ranked[0];
    const share = Math.round(100*seconds/total);
    const formatted = duration(total);
    return [
        {label:'Jellyfin Wrapped', heading:'Ton année en replay.', value:year},
        {label:'Sur les douze mois', heading:'Tu as passé', value:formatted, detail:'sur Jellyfin, avec '+active+'.'},
        {label:'Ton univers préféré', heading:categories[favorite], value:share+' %',
         rows:ranked.map(([kind,time])=>[categories[kind],time])},
        {label:'Ton mois record', heading:month[0].toUpperCase()+month.slice(1), value:duration(peak), monthly},
        {label:'Par temps de lecture', heading:top.length===1?'Ton titre phare':'Ton top '+top.length, rows:top},
        {label:'Jellyfin Wrapped · '+year, heading:'Générique de fin.', value:formatted,
         detail:active+' · '+categories[favorite]+' en tête · Pic en '+month, replay:true}
    ];
}

function renderStory(frame, story, index) {
    const [background, accent, ink, color] = themes[index];
    frame.dataset.step = index;
    frame.parentElement.style.color = color;
    frame.parentElement.style.setProperty('--bg', background);
    frame.style.setProperty('--accent', accent);
    frame.style.setProperty('--ink', ink);
    const copy = element('div','copy');
    copy.setAttribute('aria-live','polite');
    copy.append(element('div','kicker',story.label),element('h2','',story.heading));
    if (story.value) copy.append(element('div','value',story.value));
    if (story.detail) copy.append(element('div','detail',story.detail));
    story.rows?.forEach(([name,time],i)=>{
        const line = element('div','line');
        line.style.animationDelay = (i*90)+'ms';
        line.title = name;
        line.append(element('span','',name),element('b','',duration(time)));
        copy.append(line);
    });
    if (story.monthly) {
        const chart = element('div','chart');
        const max = Math.max(...story.monthly);
        story.monthly.forEach((seconds,i)=>{
            const bar = element('div','');
            bar.style.height = Math.max(1,100*seconds/max)+'%';
            if (seconds===max) bar.style.background = 'var(--accent)';
            bar.title = months[i]+' · '+duration(seconds);
            bar.setAttribute('role','img');
            bar.setAttribute('aria-label',bar.title);
            bar.append(element('small','',months[i][0].toUpperCase()));
            chart.append(bar);
        });
        copy.append(chart);
    }
    if (story.replay) {
        const replay = element('button','replay','↻  Revoir mon année');
        replay.type = 'button';
        copy.append(replay);
    }
    frame.querySelector('.copy').replaceWith(copy);
}

export function mount(view,fetchYear) {
    view.disposeWrapped?.();
    const root = view.querySelector('.jw');
    const find = selector=>root.querySelector(selector);
    const select = find('select');
    const status = find('[role=status]');
    const frame = find('.frame');
    const track = find('.track');
    const nav = find('.nav');
    const pause = find('.pause');
    const [previous,next] = nav.querySelectorAll('button');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const art = find('.art');
    art.replaceChildren();
    for (let i=0;i<32;i++) {
        const ring = element('i','');
        ring.style.setProperty('--i',i);
        art.append(ring);
    }
    select.replaceChildren();
    for (let year=new Date().getFullYear();year>=2000;year--) select.add(new Option(year,year));
    let ticket=0, timer, slides=[], current=0, elapsed=0, paused=reduced;
    view.disposeWrapped = ()=>{
        ticket++;
        clearInterval(timer);
    };
    function setPaused(value) {
        paused = value;
        root.toggleAttribute('data-paused',paused);
        pause.textContent = paused?'▶':'Ⅱ';
        pause.setAttribute('aria-label',paused?'Reprendre':'Pause');
    }
    function show(index) {
        if (!slides[index]) return;
        current = index;
        elapsed = 0;
        const last = index===slides.length-1;
        renderStory(frame,slides[index],index);
        previous.disabled = !index;
        next.disabled = last;
        pause.hidden = last;
        nav.querySelector('span').textContent = (index+1)+' / '+slides.length;
        [...track.children].forEach((button,i)=>{
            button.style.setProperty('--fill',i<index || last?'100%':'0%');
            button.setAttribute('aria-current',String(i===index));
        });
        clearInterval(timer);
        if (last) return;
        let start = performance.now();
        timer = setInterval(()=>{
            const now = performance.now();
            const delta = now-start;
            start = now;
            if (paused || document.hidden || !root.getClientRects().length) return;
            elapsed += Math.min(delta,250);
            const fraction = elapsed/(slides[index].rows?10000:7000);
            track.children[index].style.setProperty('--fill',Math.min(100,fraction*100)+'%');
            if (fraction>=1) show(current+1);
        },50);
    }
    previous.onclick = ()=>show(current-1);
    next.onclick = ()=>show(current+1);
    pause.onclick = ()=>setPaused(!paused);
    root.onkeydown = event=>{
        if (!slides.length || event.target===select) return;
        if (event.key==='ArrowRight') next.onclick();
        else if (event.key==='ArrowLeft') previous.onclick();
        else if (event.key===' ' && event.target===root && !pause.hidden) pause.click();
        else return;
        event.preventDefault();
        event.stopPropagation();
    };
    let origin;
    frame.onpointerdown = event=>{origin=event.clientX};
    frame.onpointercancel = ()=>{origin=undefined};
    frame.onpointerup = event=>{
        if (origin===undefined || event.target.closest('button')) return;
        const movement = event.clientX-origin;
        origin = undefined;
        const back = Math.abs(movement)>35 ? movement>0 : event.clientX-frame.getBoundingClientRect().left<frame.clientWidth*.33;
        show(current+(back?-1:1));
    };
    frame.onclick = event=>{
        if (event.target.closest('.replay')) {
            setPaused(reduced);
            show(0);
            root.focus();
        }
    };
    async function refresh() {
        view.disposeWrapped();
        const id = ticket;
        slides = [];
        frame.hidden = nav.hidden = pause.hidden = true;
        track.replaceChildren();
        root.style.color = 'white';
        status.textContent = 'Calcul en cours…';
        try {
            const rows = await fetchYear(select.value);
            if (id!==ticket) return;
            const report = stats(rows);
            if (!report.total) {
                status.textContent = 'Aucune lecture enregistrée pour cette année. Vérifie la durée de conservation de Playback Reporting.';
                return;
            }
            slides = stories(report,select.value);
            slides.forEach((slide,index)=>{
                const button = element('button','');
                button.type = 'button';
                button.setAttribute('aria-label',slide.label);
                button.append(element('i',''));
                button.onclick = ()=>show(index);
                track.append(button);
            });
            status.textContent = '';
            frame.hidden = nav.hidden = false;
            setPaused(reduced);
            show(0);
        } catch {
            if (id===ticket) status.textContent = 'Historique indisponible. Vérifie ta connexion et l’installation de Playback Reporting.';
        }
    }
    select.onchange = ()=>{
        root.focus();
        refresh();
    };
    return refresh();
}
export default function(view) {
    view.addEventListener('viewhide',()=>view.disposeWrapped?.());
    view.addEventListener('viewshow',()=>mount(view,year=>window.ApiClient.ajax({
        type:'GET',url:window.ApiClient.getUrl('Wrapped/'+year),dataType:'json'
    })));
}
