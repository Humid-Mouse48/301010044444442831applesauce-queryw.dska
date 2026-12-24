(() => {
  const url = 'https://qmxzlgftdtrmqlkmythc.supabase.co';
  const key = 'sb_publishable_m3_Ry6pJqb8JJGu0zNxOrw_95DjdeOG';
  const localKey = 'geekedExtensions';
  let client;
  function db() {
    try { if (window.parent !== window && window.parent.geekedAccount) return window.parent.geekedAccount; } catch(e) {}
    if (!client && window.supabase) client = window.supabase.createClient(url,key);
    return client;
  }
  function installed() { try { return JSON.parse(localStorage.getItem(localKey)||'[]'); } catch(e) { return []; } }
  function save(items) { localStorage.setItem(localKey,JSON.stringify(items)); }
  const overlay=document.createElement('dialog');
  overlay.id='nextension-store';
  overlay.style.cssText='width:min(560px,92vw);max-height:85vh;overflow:auto;background:var(--season-panel,#071912);color:var(--season-text,#fff);border:1px solid var(--season-border,#456);border-radius:18px;padding:20px;z-index:99999;font:14px system-ui';
  overlay.innerHTML='<h2>Extension Store</h2><p id="nx-status"></p><div id="nx-list"></div><hr><h3>Publish an extension</h3><p>JavaScript runs in the current proxy tab. Review code before running it.</p><input id="nx-name" placeholder="Extension name" maxlength="80"><textarea id="nx-code" placeholder="JavaScript code" rows="6" style="width:100%"></textarea><button id="nx-publish">Publish</button><button id="nx-close">Close</button>';
  document.body.appendChild(overlay);
  const el=id=>overlay.querySelector('#nx-'+id);
  const status=t=>el('status').textContent=t;
  let user=null;
  async function refresh() {
    el('list').replaceChildren();
    const d=db();
    if(!d){status('Account service unavailable.');el('publish').disabled=true;return;}
    const {data,error}=await d.auth.getUser();
    user=data?.user||null;
    el('publish').disabled=!user;
    if(!user){status('Sign in through the main site to use the store.');return;}
    status('Signed in. Extensions are not reviewed automatically.');
    const result=await d.from('proxy_extensions').select('id,name,code,author_id').order('created_at',{ascending:false});
    if(result.error){status('Store unavailable: '+result.error.message);return;}
    for(const item of result.data||[]){
      const row=document.createElement('div');row.style.cssText='padding:10px 0;border-bottom:1px solid #7775';
      const label=document.createElement('strong');label.textContent=item.name;row.appendChild(label);
      const review=document.createElement('button');review.textContent='View code';review.onclick=()=>{const p=document.createElement('pre');p.textContent=item.code;p.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';row.appendChild(p);review.disabled=true;};row.appendChild(review);
      const install=document.createElement('button');install.textContent='Install';install.onclick=()=>{let a=installed().filter(x=>x.id!==item.id);a.push(item);save(a);status('Installed '+item.name);renderInstalled();};row.appendChild(install);
      el('list').appendChild(row);
    }
    renderInstalled();
  }
  function renderInstalled(){
    let area=overlay.querySelector('#nx-installed');
    if(!area){area=document.createElement('div');area.id='nx-installed';el('list').after(area);}
    area.replaceChildren();const h=document.createElement('h3');h.textContent='Installed';area.appendChild(h);
    for(const item of installed()){
      const row=document.createElement('div');row.textContent=item.name+' ';
      const run=document.createElement('button');run.textContent='Run in tab';run.onclick=()=>{if(confirm('Run this extension in the current proxy tab? It can access that page and its data.')){try{window.geekedRunExtension(item.code);status('Executed '+item.name);}catch(e){status('Run failed: '+e.message);}}};row.appendChild(run);
      const remove=document.createElement('button');remove.textContent='Remove';remove.onclick=()=>{save(installed().filter(x=>x.id!==item.id));renderInstalled();};row.appendChild(remove);area.appendChild(row);
    }
  }
  el('publish').onclick=async()=>{
    const d=db();if(!d)return;
    const {data}=await d.auth.getUser();if(!data.user){status('Sign in first.');return;}
    const name=el('name').value.trim(),code=el('code').value.trim();
    if(!name||!code||code.length>100000){status('Enter a name and code (maximum 100,000 characters).');return;}
    const {error}=await d.from('proxy_extensions').insert({name,code,author_id:data.user.id});
    if(error){status(error.message);return;}el('name').value='';el('code').value='';await refresh();
  };
  el('close').onclick=()=>overlay.close();

  const toolbar=document.querySelector('.nav-toolbar');
  if(toolbar){
    const button=document.createElement('button');
    button.type='button';button.className='nav-btn';button.title='Extensions';button.setAttribute('aria-label','Extensions');button.setAttribute('aria-expanded','false');
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11H19V7a2 2 0 0 0-2-2h-4V3.5a2.5 2.5 0 0 0-5 0V5H4a2 2 0 0 0-2 2v3.5h1.5a2.5 2.5 0 0 1 0 5H2V19a2 2 0 0 0 2 2h4v-1.5a2.5 2.5 0 0 1 5 0V21h4a2 2 0 0 0 2-2v-4h1.5a2 2.5 0 0 0 0-5z" transform="translate(1 0) scale(.92)"/></svg>';
    const panel=document.createElement('div');
    panel.id='geeked-extension-panel';panel.hidden=true;
    panel.style.cssText='position:fixed;z-index:10000;right:12px;top:100px;width:min(340px,calc(100vw - 24px));max-height:70vh;overflow:auto;background:var(--season-panel,#071912);color:var(--season-text,#fff);border:1px solid var(--season-border,#456);border-radius:16px;padding:16px;box-shadow:0 12px 32px #0006;font:14px system-ui';
    const style=document.createElement('style');
    style.textContent='#geeked-extension-panel[hidden]{display:none!important}#geeked-extension-panel button,#nextension-store button{cursor:pointer;color:inherit;background:var(--season-panel-2,#26332f);border:1px solid var(--season-border,#567);border-radius:8px;padding:8px 12px;margin:4px 2px}#geeked-extension-panel button:hover,#nextension-store button:hover{filter:brightness(1.2)}#geeked-extension-panel .nx-entry{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #8884}#geeked-extension-panel .nx-entry span{flex:1;overflow-wrap:anywhere}#geeked-extension-panel h3{margin:0 0 10px}';
    document.head.appendChild(style);document.body.appendChild(panel);
    const anchor=document.getElementById('fullscreen-btn')||document.getElementById('menu-btn');
    if(anchor)toolbar.insertBefore(button,anchor);else toolbar.appendChild(button);
    function close(){panel.hidden=true;button.setAttribute('aria-expanded','false');}
    function draw(){
      panel.replaceChildren();
      const h=document.createElement('h3');h.textContent='Extensions';panel.appendChild(h);
      const items=installed();
      if(!items.length){const p=document.createElement('p');p.textContent='No extensions installed yet.';panel.appendChild(p);}
      for(const item of items){
        const row=document.createElement('div');row.className='nx-entry';
        const name=document.createElement('span');name.textContent=item.name;row.appendChild(name);
        const run=document.createElement('button');run.textContent='Run';run.onclick=()=>{if(confirm('Run this extension in the current proxy tab? It can access page data.')){try{window.geekedRunExtension(item.code);close();}catch(e){alert(e.message);}}};row.appendChild(run);
        const remove=document.createElement('button');remove.textContent='Remove';remove.onclick=()=>{if(confirm('Remove '+item.name+'?')){save(installed().filter(x=>x.id!==item.id));draw();}};row.appendChild(remove);panel.appendChild(row);
      }
      const store=document.createElement('button');store.textContent='Open Extension Store';store.style.width='100%';store.onclick=()=>{close();window.geekedOpenNextensions();};panel.appendChild(store);
    }
    button.onclick=()=>{if(!panel.hidden){close();return;}draw();panel.hidden=false;button.setAttribute('aria-expanded','true');const r=button.getBoundingClientRect();panel.style.top=Math.min(r.bottom+8,Math.max(8,window.innerHeight-panel.offsetHeight-8))+'px';};
    document.addEventListener('click',e=>{if(!panel.contains(e.target)&&!button.contains(e.target))close();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  }

  window.geekedOpenNextensions=()=>{overlay.showModal();refresh().catch(e=>status(e.message));};
})();
