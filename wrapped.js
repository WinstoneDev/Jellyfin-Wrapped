const messages = {
    "en": {
        "movie": "Movie",
        "episode": "Episode",
        "music": "Music",
        "untitled": "Untitled",
        "day": " active day",
        "days": " active days",
        "movies": "Movies",
        "shows": "TV shows",
        "intro": "Your year on replay.",
        "yearly": "Across the year",
        "spent": "You spent",
        "on": "on Jellyfin across ",
        "favorite": "Your favorite category",
        "peak": "Your busiest month",
        "rank": "By playback time",
        "best": "Your top title",
        "top": "Your top ",
        "credits": "Roll credits.",
        "lead": " on top · Peak in ",
        "replay": "↻  Replay my year",
        "resume": "Resume",
        "pause": "Pause",
        "loading": "Calculating…",
        "empty": "No plays recorded this year. Check the retention period in Playback Reporting.",
        "error": "History unavailable. Check your connection and Playback Reporting installation.",
        "launch": "My Wrapped",
        "later": "Later",
        "view": "View my year",
        "title": "Your year on Jellyfin",
        "invite": "Explore your top titles and busiest months. Open My Wrapped on the home screen anytime.",
        "year": "Year",
        "close": "Close",
        "prev": "Previous",
        "next": "Next"
    },
    "fr": {
        "movie": "Film",
        "episode": "Épisode",
        "music": "Musique",
        "untitled": "Sans titre",
        "day": " jour actif",
        "days": " jours actifs",
        "movies": "Films",
        "shows": "Séries",
        "intro": "Ton année en replay.",
        "yearly": "Sur les douze mois",
        "spent": "Tu as passé",
        "on": "sur Jellyfin, avec ",
        "favorite": "Ton univers préféré",
        "peak": "Ton mois record",
        "rank": "Par temps de lecture",
        "best": "Ton titre phare",
        "top": "Ton top ",
        "credits": "Générique de fin.",
        "lead": " en tête · Pic en ",
        "replay": "↻  Revoir mon année",
        "resume": "Reprendre",
        "pause": "Pause",
        "loading": "Calcul en cours…",
        "empty": "Aucune lecture enregistrée pour cette année. Vérifie la durée de conservation de Playback Reporting.",
        "error": "Historique indisponible. Vérifie ta connexion et l’installation de Playback Reporting.",
        "launch": "Mon Wrapped",
        "later": "Plus tard",
        "view": "Voir mon bilan",
        "title": "Ton année sur Jellyfin",
        "invite": "Découvre tes titres préférés et tes mois les plus actifs. Retrouve ton bilan à tout moment avec « Mon Wrapped » sur l’accueil.",
        "year": "Année",
        "close": "Fermer",
        "prev": "Précédent",
        "next": "Suivant"
    },
    "es": {
        "movie": "Película",
        "episode": "Episodio",
        "music": "Música",
        "untitled": "Sin título",
        "day": " día activo",
        "days": " días activos",
        "movies": "Películas",
        "shows": "Series",
        "intro": "Tu año en imágenes.",
        "yearly": "Durante el año",
        "spent": "Has pasado",
        "on": "en Jellyfin durante ",
        "favorite": "Tu categoría favorita",
        "peak": "Tu mes más activo",
        "rank": "Por tiempo de reproducción",
        "best": "Tu título favorito",
        "top": "Tu top ",
        "credits": "Créditos finales.",
        "lead": " en primer lugar · Máximo en ",
        "replay": "↻  Volver a ver mi año",
        "resume": "Reanudar",
        "pause": "Pausa",
        "loading": "Calculando…",
        "empty": "No hay reproducciones este año. Revisa la retención de datos en Playback Reporting.",
        "error": "Historial no disponible. Comprueba tu conexión y la instalación de Playback Reporting.",
        "launch": "Mi Wrapped",
        "later": "Más tarde",
        "view": "Ver mi resumen",
        "title": "Tu año en Jellyfin",
        "invite": "Descubre tus títulos favoritos y tus meses más activos. Abre Mi Wrapped en la pantalla de inicio cuando quieras.",
        "year": "Año",
        "close": "Cerrar",
        "prev": "Anterior",
        "next": "Siguiente"
    },
    "de": {
        "movie": "Film",
        "episode": "Folge",
        "music": "Musik",
        "untitled": "Ohne Titel",
        "day": " aktiver Tag",
        "days": " aktive Tage",
        "movies": "Filme",
        "shows": "Serien",
        "intro": "Dein Jahresrückblick.",
        "yearly": "Im ganzen Jahr",
        "spent": "Deine Wiedergabezeit",
        "on": "auf Jellyfin · ",
        "favorite": "Deine Lieblingskategorie",
        "peak": "Dein stärkster Monat",
        "rank": "Nach Wiedergabezeit",
        "best": "Dein Top-Titel",
        "top": "Deine Top ",
        "credits": "Abspann.",
        "lead": " vorn · Rekord im ",
        "replay": "↻  Noch einmal ansehen",
        "resume": "Fortsetzen",
        "pause": "Pause",
        "loading": "Wird berechnet…",
        "empty": "Keine Wiedergaben in diesem Jahr. Prüfe die Aufbewahrungsdauer in Playback Reporting.",
        "error": "Verlauf nicht verfügbar. Prüfe deine Verbindung und die Installation von Playback Reporting.",
        "launch": "Mein Wrapped",
        "later": "Später",
        "view": "Rückblick ansehen",
        "title": "Dein Jahr auf Jellyfin",
        "invite": "Entdecke deine Lieblingstitel und aktivsten Monate. Öffne Mein Wrapped jederzeit auf der Startseite.",
        "year": "Jahr",
        "close": "Schließen",
        "prev": "Zurück",
        "next": "Weiter"
    }
};
const preferences = globalThis.navigator?.languages || [globalThis.navigator?.language];
const language = preferences.map(code => code?.toLowerCase().split('-')[0])
    .find(code => Object.hasOwn(messages, code)) || 'en';
const t = messages[language];
const monthFormat = new Intl.DateTimeFormat(language, {month:'long'});
const months = Array.from({length:12}, (_, i) => monthFormat.format(new Date(2020,i,1)));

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
        const key = ({Movie:t.movie,Episode:t.episode,Audio:t.music}[kind] || kind)+' · '+(title || t.untitled);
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
    const active = days + (days === 1 ? t.day : t.days);
    const categories = {Movie:t.movies,Episode:t.shows,Audio:t.music};
    const ranked = [...kinds].sort((a,b)=>b[1]-a[1]);
    const [favorite, seconds] = ranked[0];
    const share = Math.round(100*seconds/total);
    const formatted = duration(total);
    return [
        {label:'Jellyfin Wrapped', heading:t.intro, value:year},
        {label:t.yearly, heading:t.spent, value:formatted, detail:t.on+active+'.'},
        {label:t.favorite, heading:categories[favorite], value:new Intl.NumberFormat(language,{style:'percent'}).format(share/100),
         rows:ranked.map(([kind,time])=>[categories[kind],time])},
        {label:t.peak, heading:month[0].toUpperCase()+month.slice(1), value:duration(peak), monthly},
        {label:t.rank, heading:top.length===1?t.best:t.top+top.length, rows:top},
        {label:'Jellyfin Wrapped · '+year, heading:t.credits, value:formatted,
         detail:active+' · '+categories[favorite]+t.lead+month, replay:true}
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
        const replay = element('button','replay',t.replay);
        replay.type = 'button';
        copy.append(replay);
    }
    frame.querySelector('.copy').replaceWith(copy);
}

export function mount(view,fetchYear) {
    view.disposeWrapped?.();
    const root = view.querySelector('.jw');
    root.lang = language;
    for (const control of root.querySelectorAll('[data-label]'))
        control.setAttribute('aria-label', t[control.dataset.label]);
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
        pause.setAttribute('aria-label',paused?t.resume:t.pause);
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
        status.textContent = t.loading;
        try {
            const rows = await fetchYear(select.value);
            if (id!==ticket) return;
            const report = stats(rows);
            if (!report.total) {
                status.textContent = t.empty;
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
            if (id===ticket) status.textContent = t.error;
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
