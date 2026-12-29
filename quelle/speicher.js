
/* ---------- Speicher auf dem Gerät ---------- */
/* Alles liegt in der Datenbank des Browsers (IndexedDB) auf diesem Gerät:
   daten = Einträge, bilder = Scans und Anhänge, info = letzte Sicherung und Ähnliches. Es gibt keinen Server. */
const zufall=()=>Date.now().toString(36)+'-'+[...crypto.getRandomValues(new Uint8Array(9))].map(b=>(b%36).toString(36)).join('');
let idb=null;
const dbAuf=()=>idb??=new Promise((ok,no)=>{const r=indexedDB.open('alltag-zwei',1);
  r.onupgradeneeded=()=>{for(const s of ['daten','bilder','info'])r.result.createObjectStore(s)};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();idb=null};d.onclose=()=>{idb=null};ok(d)};
  r.onerror=()=>{idb=null;no(r.error)}});
/* Ein Vorgang; bricht die Verbindung ab (das iPhone legt Apps schlafen), wird sie einmal neu geöffnet */
async function vorgang(s,art,f){for(let n=0;;n++)try{const d=await dbAuf();return await new Promise((ok,no)=>{const t=d.transaction(s,art),st=t.objectStore(s);let r,fehlt=false;
      t.oncomplete=()=>fehlt?no({code:'invalid_argument'}):ok(r?.result);t.onabort=t.onerror=()=>no(t.error||r?.error);r=f(st,()=>{fehlt=true})})}
  catch(e){if(e?.code==='invalid_argument')throw e;if(e?.name==='QuotaExceededError')throw{code:'quota_exceeded'};if(n)throw{code:'unavailable'};idb=null}}
const funk='BroadcastChannel' in self?new BroadcastChannel('alltag-zwei'):null;
const melden=()=>{funk?.postMessage(1);if(Date.now()-(inf.geaendert||0)>36e5)merk('geaendert',Date.now())};
const lager={doc:id=>({
  set:async d=>{await vorgang('daten','readwrite',s=>s.put(d,id));melden()},
  update:async p=>{await vorgang('daten','readwrite',(s,fehlt)=>{const r=s.get(id);r.onsuccess=()=>{r.result?s.put(deep(r.result,p),id):fehlt()};return r});melden()},
  delete:async()=>{await vorgang('daten','readwrite',s=>s.delete(id));melden()}})};
async function alles(s){const [k,v]=await Promise.all([vorgang(s,'readonly',t=>t.getAllKeys()),vorgang(s,'readonly',t=>t.getAll())]);return k.map((x,i)=>[x,v[i]])}

/* Notizen der App über sich selbst: start, geaendert, sicherung, ruhe, bereit, laeuft (Einspielen begonnen) */
let inf={};
const merk=(k,v)=>{inf[k]=v;return vorgang('info','readwrite',s=>s.put(v,k)).catch(()=>{})};

/* Bilder: als Rohdaten abgelegt, zum Anzeigen einmal geladen */
const urls=new Map();
const bilder={
  async put(id,b){const x={b:await b.arrayBuffer(),t:b.type};await vorgang('bilder','readwrite',s=>s.put(x,id));return id},
  upload(b){return this.put(zufall(),b)},
  async blob(id){const x=await vorgang('bilder','readonly',s=>s.get(id));return x?new Blob([x.b],{type:x.t}):null},
  async delete(id){await vorgang('bilder','readwrite',s=>s.delete(id));const u=urls.get(id);if(typeof u==='string')URL.revokeObjectURL(u);urls.delete(id)},
  ids:()=>vorgang('bilder','readonly',s=>s.getAllKeys())};
const bildDa=i=>/^[\w-]{4,80}$/.test(i||'');
/* Attribut für <img>: schon geladen, oder nachladen und dann einsetzen */
function bild(id){if(!bildDa(id))return '';const u=urls.get(id);if(typeof u==='string')return `src="${u}"`;
  if(!u){const p=bilder.blob(id).then(b=>b&&URL.createObjectURL(b)).catch(()=>null).then(x=>{if(urls.get(id)!==p)return x&&URL.revokeObjectURL(x);x?urls.set(id,x):urls.delete(id);
    document.querySelectorAll(`img[data-bild="${id}"]`).forEach(e=>{if(x)e.src=x;else e.dispatchEvent(new Event('error'))})});urls.set(id,p)}
  return `data-bild="${id}"`}

/* ---------- Dateien teilen und sichern ---------- */
const HANDY=matchMedia('(pointer:coarse)').matches&&!!navigator.canShare;
/* 'ok', 'weg' = abgebrochen, 'nein' = mehrere Dateien gehen hier nicht auf einmal, 'tippen' = das iPhone will dafür einen frischen Fingertipp */
async function abgeben(f){const l=[].concat(f);f=l[0];
  if(HANDY&&navigator.canShare({files:l}))try{await navigator.share({files:l});return 'ok'}catch(e){if(e?.name==='AbortError')return 'weg';if(e?.name==='NotAllowedError')return 'tippen'}
  if(l.length>1)return 'nein';
  const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return 'ok'}
async function ausgeben(f,fertig,ok,knopf=HANDY?'Speichern':'Herunterladen',sonst){const r=await abgeben(f);if(r==='ok')return ok?.();if(r==='nein')return sonst?.();if(r==='tippen')toast(fertig,()=>ausgeben(f,fertig,ok,knopf,sonst),knopf,6e4);else $('toast').hidden=true}
const alsText=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const alsDatei=s=>{const m=/^data:([\w.+-]+\/[\w.+-]+);base64,/.exec(String(s||'').slice(0,160));if(!m)return null;try{const t=atob(s.slice(m[0].length)),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new Blob([u],{type:m[1]})}catch(e){return null}};
/* Sicherung: alle Einträge, Bilder und Dateien in einer JSON-Datei. Jede Datei steht in einer eigenen Zeile,
   damit das Einspielen sie einzeln lesen kann und der Speicher vom Handy auch bei vielen Anhängen reicht. */
async function sicherung(){const e=[...raw].filter(([,d])=>!(d.kind==='scan'&&d.weg)).map(([id,daten])=>({id,daten})),t=[JSON.stringify({app:'Mein Alltag 2',fassung:2,stand:new Date().toISOString(),eintraege:e}).slice(0,-1)+',"bilder":{\n'];let n=0;
  for(const i of new Set(e.flatMap(x=>dateien(x.daten)))){const b=await bilder.blob(i);if(b)t.push(new Blob([`${n++?',\n':''}"${i}":"`,await alsText(b),'"']))}
  return {n:e.length,f:new File([...t,'\n}}'],`mein-alltag-2-sicherung-${iso(day0())}.json`,{type:'application/json'})}}
async function* zeilen(f){let rest=[];const dec=a=>new Blob(a).text();
  for(let o=0;o<f.size;o+=4e6){const u=new Uint8Array(await f.slice(o,o+4e6).arrayBuffer());let s=0;for(let i;(i=u.indexOf(10,s))>=0;s=i+1){rest.push(u.subarray(s,i));yield await dec(rest);rest=[]}rest.push(u.subarray(s))}
  if(rest.length)yield await dec(rest)}
async function restore(file){let f,strom=null;
  try{const z=zeilen(file),kopf=(await z.next()).value||'';if(/"bilder":\{$/.test(kopf)){f=JSON.parse(kopf+'}}');strom=z}else f=JSON.parse(await file.text());if(!Array.isArray(f.eintraege))throw 0}
  catch(e){return toast('Das ist keine Sicherung dieser App.')}
  const leer=!inhalt(),da=new Set(await bilder.ids().catch(()=>[]));
  const a=f.eintraege.filter(x=>x&&typeof x.id==='string'&&/^[\w.~:@+-]{1,200}$/.test(x.id)&&x.daten&&typeof x.daten==='object'&&typeof x.daten.kind==='string'&&!(x.daten.kind==='scan'&&x.daten.weg));
  /* Einstellungen: nur ergänzen, was hier noch nicht gewählt ist */
  const c=a.find(x=>x.id==='cfg');if(c&&raw.has('cfg')){const p=Object.fromEntries(Object.entries(c.daten).filter(([k])=>!(k in raw.get('cfg'))));if(Object.keys(p).length)await patch('cfg',p)}
  const neu=a.filter(x=>!raw.has(x.id)),ist=[],soll=new Set(neu.flatMap(x=>dateien(x.daten)));let ohne=0,weg=0,voll=false;
  if(neu.length)toast('Die Sicherung wird eingespielt. Lass die App so lange offen.',null,'',6e5);
  /* zuerst die Dateien, dann die Einträge dazu */
  if(soll.size){await merk('laeuft',Date.now());
    const rein=async(i,s)=>{if(voll||!soll.has(i)||da.has(i))return;const b=alsDatei(s);if(b)try{await bilder.put(i,b);da.add(i)}catch(e){voll=e?.code==='quota_exceeded'}};
    try{if(strom)for await(const l of strom){const m=/^"([\w-]{4,80})":"/.exec(l.slice(0,100));if(m)await rein(m[1],l.slice(m[0].length,l.lastIndexOf('"')))}
      else for(const i of soll)await rein(i,f.bilder?.[i])}catch(e){}}
  const eins=async x=>{let d=x.daten;if(d.kind==='scan'&&!da.has(d.bild)){ohne++;return}
    if(Array.isArray(d.anh)){const g=d.anh.filter(y=>y&&typeof y==='object'&&(y.a==='l'||da.has(y.id)));weg+=d.anh.length-g.length;d={...d,anh:g}}
    if(await put(x.id,d))ist.push(x.id)};
  for(let i=0;i<neu.length;i+=5)await Promise.all(neu.slice(i,i+5).map(eins));
  if(soll.size)merk('laeuft',0);if(leer&&ist.length)merk('sicherung',Date.now());
  const alt=a.length-neu.length,fehlt=[ohne&&pl(ohne,'Scan','Scans'),weg&&pl(weg,'Anhang','Anhänge')].filter(Boolean).join(' und ');
  toast(`${pl(ist.length,'Eintrag','Einträge')} eingespielt${alt?`, ${alt} waren schon da`:''}.${fehlt?` ${fehlt} ${ohne+weg===1?'fehlt':'fehlen'}, weil ${voll?'auf dem Gerät kein Platz mehr ist':'die Dateien nicht in der Sicherung sind'}.`:''}`,ist.length?()=>ist.forEach(kill):null)}
const inhalt=()=>docs?docs.filter(x=>x.kind!=='cfg'&&x.kind!=='log').length:0;
/* Erinnerung: nach einer Woche ohne Sicherung, danach alle 30 Tage, aber nur wenn sich etwas geändert hat */
const sicherAlt=()=>Math.floor((Date.now()-(inf.sicherung||inf.start||Date.now()))/864e5);
const sicherBox=()=>{if(!inhalt())return sec('Willkommen',`<p class="sub">Alles, was du einträgst, bleibt auf diesem Gerät. Hast du schon eine Sicherung? Dann spiel sie hier ein.</p><div class="btns">${einspielen}</div>`);
  if(inf.ruhe>Date.now()||sicherAlt()<(inf.sicherung?30:7)||(inf.geaendert||0)<=(inf.sicherung||0))return '';
  return sec('Sicherung',`<p class="sub">${inf.sicherung?`Deine letzte Sicherung ist ${sicherAlt()} Tage alt.`:'Du hast noch keine Sicherung.'} Deine Daten liegen nur auf diesem Gerät.</p><div class="btns"><button class="go gross" data-do="backup">Jetzt sichern</button><button class="chip" data-do="spaeter">Nächste Woche</button></div>`)};
const einspielen='<input id="restore" type="file" accept=".json,application/json" class="vh"><label class="chip" for="restore">Sicherung einspielen</label>';
