// Runs in the web client served by this Jellyfin server.
const dialog=document.createElement('dialog');
dialog.className='jw-dialog';
dialog.style.cssText='padding:0;border:none;border-radius:22px;background:#15102b';
const button=(text,action)=>{
    const el=document.createElement('button');
    el.type='button'; el.textContent=text; el.onclick=action;
    el.style.cssText='background:#ddff86;color:#191430;border:none;border-radius:30px;font:600 15px system-ui;padding:11px 17px;cursor:pointer;margin:5px';
    return el;
};
function clearReport(){
    dialog.firstElementChild?.disposeWrapped?.();
    dialog.replaceChildren();
}
const close=()=>{dialog.close();clearReport()};
const launch=button('Mon Wrapped',()=>openReport());
launch.style.cssText+=';position:fixed;bottom:calc(18px + env(safe-area-inset-bottom));right:16px;z-index:99;box-shadow:0 2px 20px #0005';
let account='';
function openReport(){
    const owner=account;
    if(!owner || owner!==identity())return;
    const container=document.createElement('div');
    container.innerHTML=template;
    const page=container.firstElementChild;
    page.className='';page.removeAttribute('data-role');page.removeAttribute('data-controller');
    const exit=page.querySelector('.exit');
    exit.hidden=false;
    exit.onclick=close;
    clearReport();
    dialog.append(page);
    if(!dialog.open)dialog.showModal();
    page.querySelector('.jw').focus();
    mount(page,async year=>{
        if(owner!==identity())throw Error();
        const api=window.ApiClient;
        const data=await api.ajax({type:'GET',url:api.getUrl('Wrapped/'+year),dataType:'json'});
        if(owner!==identity())throw Error();
        return data;
    });
}
function identity(){
    const api=window.ApiClient;
    const user=api?.getCurrentUserId?.();
    return user ? (api.serverId?.() || location.host)+'/'+user : '';
}
function syncHome(){
    const id=identity();
    if(account!==id){close();account=id}
    const home=/^#\/?home(?:\.html)?(?:[?&/]|$)/i.test(location.hash) ||
        !!document.querySelector('#indexPage:not(.hide):not([hidden])')?.getClientRects().length;
    if(!id || !home){launch.remove();if(dialog.open)close();return}
    if(!dialog.isConnected)document.body.append(dialog);
    if(!launch.isConnected)document.body.append(launch);
    const now=new Date();
    if(now.getMonth()!==11 || dialog.open || document.hidden)return;
    const key='wrapped-december/'+id+'/'+now.getFullYear();
    try{
        if(localStorage.getItem(key))return;
        const box=document.createElement('div');
        box.style.cssText='color:white;max-width:620px;padding:clamp(24px,6vw,72px);background:linear-gradient(125deg,#39168b,#932bc6);font:18px system-ui';
        box.innerHTML='<strong>JELLYFIN WRAPPED · '+now.getFullYear()+'</strong><h2 style="font-size:clamp(32px,5vw,58px);letter-spacing:-.04em;margin:24px 0">Ton année sur Jellyfin</h2><p>Découvre tes titres préférés et tes mois les plus actifs. Retrouve ton bilan à tout moment avec « Mon Wrapped » sur l’accueil.</p>';
        const later=button('Plus tard',close);
        later.style.background='white';
        box.append(button('Voir mon bilan',openReport),later);
        dialog.replaceChildren(box);dialog.showModal();
        localStorage.setItem(key,'1');
    }catch{ /* The manual button remains available without local storage. */ }
}
dialog.addEventListener('cancel',clearReport);
window.addEventListener('hashchange',syncHome);
window.addEventListener('pageshow',syncHome);
setInterval(syncHome,1000);
syncHome();
