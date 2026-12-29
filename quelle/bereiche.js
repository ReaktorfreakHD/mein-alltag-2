/* ---------- Bereiche und Reiter ---------- */
const TABS={
  start:[],
  alltag:[['aufgaben','Aufgaben'],['termine','Kalender'],['gewohnheiten','Gewohnheiten'],['notizen','Notizen'],['listen','Listen'],['geburtstage','Geburtstage']],
  haushalt:[['einkauf','Einkaufsliste'],['essensplan','Essensplan'],['tiefkuehl','Tiefkühlfach'],['wartung','Putzen'],['projekte','Projekte']],
  finanzen:[['finanzen','Übersicht'],['budget',()=>esc(konto2())],['fixkosten','Fixkosten'],['kalender','Abbuchungen'],['vertraege','Verträge'],['schulden','Schulden'],['sparziele','Sparziele'],['einnahmen','Einnahmen']],
  arbeit:[['urlaub','Urlaub'],['archiv','Archiv'],['anotizen','Notizen'],['lernplan','Lernplan'],['wissen','Fachwissen'],['vorlagen','Vorlagen']],
  mehr:[]
};
const WO={start:'Mein Alltag 2',alltag:'Alltag',haushalt:'Haushalt',finanzen:'Finanzen',arbeit:'Arbeit',mehr:'Mehr'}, UNTER={haushalt:'mehr',ansicht:'mehr',steuern:'mehr'};
const NAV=['start','alltag','finanzen','arbeit','mehr'];
Object.assign(ICON,{
  alltag:ICON.aufgaben,
  mehr:'M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z',
  projekte:'M4 20l9-9M13 11l-2-2 3-3 1.500 1.500L18 5l2 2-2.500 2.500L19 11l-3 3-2-2M4 20h16',
  wissen:'M6 3h11l2 2v16H6zM6 17h13M9.500 7.500h6M9.500 11h4',
  vorlagen:'M8 8h12v12H8zM16 8V4H4v12h4',
  haushalt:'M5 3.500h14v17H5zM5 8h14M8 5.750h.01M12 17.500a3.250 3.250 0 1 0 0-6.500 3.250 3.250 0 0 0 0 6.500z',
  arbeit:'M3.500 8h17v11.500h-17zM9 8V4.500h6V8M3.500 13h17M12 12v2.500',
  essensplan:'M7 3.500v17M4.500 3.500V8a2.500 2.500 0 0 0 5 0V3.500M17 20.500v-6.500M17 14c-2 0-3-2-3-5s1.200-5.500 3-5.500z',
  termine:'M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4',
  listen:'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01',
  tiefkuehl:'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500',
  lernplan:'M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20',
  ansicht:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5'
});
const AREA={ansicht:'ansicht',steuern:'steuern'};WO.ansicht='Einstellungen';WO.steuern='Steuern';for(const a in TABS){AREA[a]??=a;TABS[a].forEach(t=>AREA[t[0]]=a)}
const cfg=()=>get('cfg')||{};
const setCfg=p=>merge('cfg',{kind:'cfg'},p);

/* ---------- Farben ---------- */
const WELT=[['pink','Pink','#fbd3e2','#b84678','#ec9fbd'],['nacht','Nachtblau','#0b1f4b','#d30f51','#a9c4ff'],['wein','Weinrot','#4c1021','#c42b55','#fdb1be'],['himmel','Himmelblau','#b0e1fe','#c2410c','#7ac8f5'],['salbei','Salbeigrün','#c4e2c9','#a8481f','#9dcba6'],['lavendel','Lavendel','#dfd0ff','#a92b72','#c7aff5']];
/* Eigene Namen im Speicher: Die erste App liegt unter derselben Adresse und benutzt dieselben Schlüssel ohne Vorsatz */
const store={get(k){try{return localStorage.getItem('alltag-zwei:'+k)}catch(e){return null}},set(k,v){try{localStorage.setItem('alltag-zwei:'+k,v)}catch(e){}}};
/* Die Wahl heißt hier "farbe" statt "look": Eine Sicherung aus der ersten App bringt so deren Farbe nicht mit */
function paint(farbe,mode){const r=document.documentElement;r.dataset.welt=farbe||'pink';if(mode&&mode!=='auto')r.dataset.mode=mode;else delete r.dataset.mode;leiste()}
function leiste(){const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle($('top')).backgroundColor}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',leiste);
paint(store.get('farbe'),store.get('mode'));
function repaint(){const c=cfg();store.set('farbe',c.farbe||'pink');store.set('mode',c.mode||'auto');paint(c.farbe,c.mode)}

/* ---------- Zuletzt erledigt ---------- */
const logs=w=>of('log').filter(x=>x.what===w).sort((a,b)=>b.at-a.at);
async function finish(x,what,p,text){const old=raw.get(x.id),id=fresh();
  if(!(p?await patch(x.id,p):await kill(x.id)))return;
  put(id,{kind:'log',what,name:x.name,ref:x.id,at:Date.now(),doc:old});logs(what).slice(49).forEach(l=>kill(l.id));
  toast(text,()=>{put(x.id,old);kill(id)})}
const doneRow=(id,name,at,act,area)=>`${tick(act,id,1,'Zurückholen: '+name)}<div class="row"><span><b>${esc(name)}</b><small>${at?rel(new Date(at)):''}${area?`, ${area}`:''}</small></span></div>`;
function recent(what){const a=[...logs(what).map(l=>({id:l.id,name:l.name,at:l.at,act:'unlog'})),...(what==='task'?of('task').filter(x=>x.done).map(x=>({id:x.id,name:x.name,at:x.doneAt||0,act:'task'})):[])].sort((x,y)=>y.at-x.at).slice(0,50),n=S.all?50:6;
  return a.length?sec('Zuletzt erledigt',`<div class="done">${list(a.slice(0,n).map(x=>doneRow(x.id,x.name,x.at,x.act)))}</div>${a.length>6?`<button class="add" data-do="all">${S.all?'Weniger anzeigen':`Alle ${a.length} anzeigen`}</button>`:''}`,'','Tippe auf den Haken, um etwas zurückzuholen.'):''}

/* ---------- Bausteine ---------- */
const url=u=>{u=String(u||'').trim();if(!u)return '';if(!/^[a-z]+:/i.test(u))u='https://'+u;return /^https?:\/\/[^\s]+$/i.test(u)?u:''};
const link=(u,t)=>url(u)?`<a class="chip" href="${esc(url(u))}" target="_blank" rel="noopener">${t||'Öffnen'}</a>`:'';
const cp=(id,f,t='Kopieren')=>`<button class="chip" data-do="copy" data-id="${esc(id)}" data-v="${f}">${t}</button>`;
const quick=(k,ph,btn,x='')=>`<form data-form="${k}"><input id="q-${k}" aria-label="${ph}" placeholder="${ph}" autocomplete="off" maxlength="300" enterkeyhint="done">${x}<button class="go">${btn}</button></form>`;
const PRIO={h:'Wichtig','':'Normal',n:'Niedrig'},pr=x=>x.prio==='h'?0:x.prio==='n'?2:1;
const wich=x=>x.prio==='h'?'<span class="neg">Wichtig</span>':'';
const byPrio=(a,b)=>pr(a)-pr(b)||a.name.localeCompare(b.name,'de');
const clip=s=>`<p class="pre">${esc(s)}</p>`;
const share=(n,m)=>m?Math.min(100,n/m*100):0;
const track=(n,m)=>`<span class="track"><i style="width:${share(n,m)}%"></i></span>`;

/* ---------- Kalender ---------- */
function dates(x,a,b){let d=pd(x.date);if(!d)return [];if(!x.rep)return d>=a&&d<=b?[d]:[];const n=parseInt(x.rep),u=x.rep.slice(-1),dom=+x.date.slice(8),r=[];let i=0;while(d<a&&i++<9000)d=step(d,n,u,dom);while(d<=b&&r.length<400){r.push(d);d=step(d,n,u,dom)}return r}
const ART={t:'Termin',u:'Urlaub',a:'Aufgabe',g:'Geburtstag',h:'Haushalt',e:'Frist'};
function entries(a,b){const r=[],put=(d,k,name,sub,x,v,time='')=>{if(d>=a&&d<=b)r.push({d,k,name,sub,x,v,time})};
  for(const x of of('event'))for(const d of dates(x,a,b))put(d,'t',x.name,[x.time?`${x.time}${x.end?` bis ${x.end}`:''} Uhr`:'',x.place].filter(Boolean).join(', '),x,'event',x.time);
  for(const x of openTasks()){const l=x.rep==='1d'?dates({...x,rep:''},a,b):dates(x,a,b);for(const d of l)put(d,'a',x.name,x.time?`${x.time} Uhr`:'Aufgabe',x,'task',x.time)}
  for(const x of of('bday'))for(let y=a.getFullYear();y<=b.getFullYear();y++)put(new Date(y,x.month-1,Math.min(x.day,last(y,x.month-1))),'g',x.name,x.year?`Wird ${y-x.year}`:'Geburtstag',x,'bday');
  for(const x of of('abw')){const s=pd(x.date),e=pd(x.end)||s;if(s)for(let d=s<a?a:s;d<=e&&d<=b;d=plus(d,1)){put(d,'u',x.name,[e>s?`Bis ${short(e)}`:'',menge(x.art,+x.n||0)].filter(Boolean).join(', '),x,'abw');if(+d!==+s&&+d!==+a&&diff(d))r[r.length-1].mid=true}}
  for(const {x,d} of cares())if(d)put(d,'h',x.name,'Haushalt',x,'care');
  for(const {x,c} of contracts())if(c.dl)put(c.dl,'e',`${x.name} kündigen?`,'Letzter Tag der Frist',x,'con');
  const ex=pd(get('lernplan')?.exam);if(ex)put(ex,'t','Prüfung',get('lernplan').name||'',{id:'lernplan'},'plan');
  return r.sort((p,q)=>p.d-q.d||(p.time||'99').localeCompare(q.time||'99')||p.name.localeCompare(q.name,'de'))}
V.termine=()=>{const o=S.cal||0,m=at(o),L=last(m.getFullYear(),m.getMonth()),end=plus(m,L-1),all=entries(m,end),by={};all.forEach(e=>(by[iso(e.d)]??=[]).push(e));
  const t=iso(day0()),sel=S.day&&S.day.slice(0,7)===ym(m)?S.day:'',lead=(m.getDay()+6)%7;
  const cells=[...Array(lead).fill('<span></span>'),...[...Array(L).keys()].map(i=>{const d=plus(m,i),k=iso(d),e=by[k]||[];return `<button data-do="day" data-id="${k}" class="${k===t?'today':''}" aria-pressed="${k===sel}" aria-label="${short(d)}, ${pl(e.length,'Eintrag','Einträge')}"><b>${i+1}</b><span class="dots">${[...new Set(e.map(x=>x.k))].slice(0,4).map(x=>`<i class="k-${x}"></i>`).join('')}</span></button>`})].join('');
  const show=Object.keys(by).sort().filter(k=>sel?k===sel:(o!==0||k>=t)&&by[k].some(e=>!e.mid));
  return {head:`<div class="in">${stepper(o,`${MON[m.getMonth()]} ${m.getFullYear()}`,'cal',-12,24)}<div class="cal" role="group" aria-label="Tage">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(w=>`<small>${w}</small>`).join('')}${cells}</div><div class="key">${Object.entries(ART).filter(([k])=>all.some(e=>e.k===k)).map(([k,v])=>`<span><i class="k-${k}"></i>${v}</span>`).join('')}</div></div>`,
  body:sec(sel?long(pd(sel)):o===0?'Ab heute':'Alle Einträge',show.map(k=>`<div class="dayb"><span class="when ${k===t?'now':''}">${rel(pd(k))}</span><ul class="list">${by[k].filter(e=>sel||!e.mid).map(e=>`<li><button class="row" data-do="edit" data-id="${esc(e.x.id)}" data-v="${e.v}"><span><b>${esc(e.name)}</b><small>${esc(e.sub)}</small></span><i class="dot k-${e.k}"></i>${CHEV}</button></li>`).join('')}</ul></div>`).join('')||`<p class="none">${sel?'An diesem Tag steht nichts an.':'In diesem Monat steht nichts mehr an.'}</p>`)
   +`<div class="btns">${add('event',sel?`Termin am ${pd(sel).getDate()}. ${MS[pd(sel).getMonth()]} eintragen`:'Termin eintragen',sel?{date:sel}:{})}${sel?'<button class="add" data-do="day" data-id="">Ganzen Monat zeigen</button>':''}</div>`}};

/* ---------- Start ---------- */
const wid=d=>'wasser-'+ym(d),glas=(d=day0())=>+get(wid(d))?.d?.[iso(d)]||0,glasZiel=()=>+cfg().glas||8;
const water=(t='Wasser')=>{const n=glas(),z=glasZiel();return `<div class="water"><span><b>${t}</b><small>${n} von ${z} Gläsern</small></span><button data-do="glas" data-id="-1" aria-label="Ein Glas weniger" ${n?'':'disabled'}>−</button><button data-do="glas" data-id="1" aria-label="Ein Glas mehr">+</button></div>`};
V.start=()=>{const t=day0(),A=[];
  const T=(d,p,id,v,name,sub,right='',tk='')=>A.push({d,p,h:`<button class="row" data-do="edit" data-id="${esc(id)}" data-v="${v}">${when(d)}<span><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>${right}</button>${tk}`});
  for(const x of openTasks()){const d=pd(x.date);if(d&&diff(d)<=14)T(d,pr(x)?3:1,x.id,'task',x.name,[x.prio==='h'?'Wichtig':'',x.time?`${x.time} Uhr`:''].filter(Boolean).join(', '),'',tick('task',x.id,0,'Erledigt: '+x.name))}
  for(const {x,d} of cares())if(d&&diff(d)<=14)T(d,4,x.id,'care',x.name,'Haushalt','',tick('care',x.id,0,'Erledigt: '+x.name));
  for(const e of entries(t,plus(t,14)))if('tgu'.includes(e.k)&&!e.mid)T(e.d,e.k==='g'?0:2,e.x.id,e.v,e.name,e.sub);
  for(const {x,c} of contracts())if(c.dl&&c.n<=30)T(c.dl,5,x.id,'con',`${x.name} kündigen?`,'Letzter Tag der Frist');
  const by={};for(const u of upcoming(8))(by[u.i]??=[]).push(u);
  for(const g of Object.values(by))A.push({d:g[0].d,p:6,h:`<a href="#kalender">${when(g[0].d)}<span><b>${g.length>1?`${g.length} Abbuchungen`:esc(g[0].x.name)}</b><small>${g.length>1?g.map(u=>esc(u.x.name)).join(', '):'Abbuchung'}</small></span>${eur(sum(g,u=>u.x.amount))}</a>`});
  A.sort((a,b)=>a.d-b.d||a.p-b.p);
  const w=wallet(),f=flow(),late=openTasks().filter(x=>x.date&&diff(pd(x.date))<0).length,td=openTasks().filter(x=>x.date&&!diff(pd(x.date))).length,ot=openTasks().length,sh=of('shop').filter(x=>x.on&&!x.done).length,bd=bdays()[0],cs=contracts(),cr=cs.find(c=>c.c.dl),op=cs.filter(c=>c.c.s==='open').length,ca=cares()[0],nn=of('note').length,ls=of('list').length,ev=entries(t,plus(t,6)).filter(e=>e.k==='t').length;
  const X=[['aufgaben','Aufgaben',late||td?[late&&`${late} überfällig`,td&&`${td} heute`].filter(Boolean).join(', '):ot?`${ot} offen`:'Nichts offen'],
    ['termine','Kalender',ev?`${pl(ev,'Termin','Termine')} in 7 Tagen`:'Keine Termine in 7 Tagen'],
    ['einkauf','Einkaufsliste',sh?`${sh} Artikel`:'Liste ist leer'],
    ['wartung','Putzen und Wartung',ca?.d?`${esc(ca.x.name)} ${inT(diff(ca.d))}`:'Noch nichts eingetragen'],
    ['geburtstage','Geburtstage',bd?`${esc(bd.x.name)} ${inT(bd.n)}`:'Noch keine eingetragen'],
    ['vertraege','Verträge',cr?`${esc(cr.x.name)}: Frist ${inT(cr.c.n)}`:op?`${op} ohne Laufzeit`:cs.length?'Keine Frist offen':'Noch keine'],
    ['notizen','Notizen',nn?pl(nn,'Notiz','Notizen'):'Noch keine'],
    ['listen','Listen',ls?pl(ls,'Liste','Listen'):'Noch keine']];
  const max=7;
  return {head:`<div class="in wide"><div><h1>${WDL[t.getDay()]}, ${t.getDate()}.\u00a0${MON[t.getMonth()]}</h1><p>${A.length?`${A.length===1?'Eine Sache':`${A.length} Sachen`} in den nächsten zwei Wochen.`:'In den nächsten zwei Wochen steht nichts an.'}</p><div class="neu">${[['task','Aufgabe'],['event','Termin'],['exp','Ausgabe']].map(([k,t])=>`<button data-do="new" data-id="${k}" data-v="{}" aria-label="${t} eintragen"><i aria-hidden="true">+</i>${t}</button>`).join('')}</div></div>${A.length?`<div><ul class="agenda">${A.slice(0,max).map(a=>`<li>${a.h}</li>`).join('')}</ul>${A.length>max?`<a class="more" href="#termine">Alles im Kalender ansehen</a>`:''}</div>`:''}</div>`,
  body:`${sicherBox()}${sec('Dein Geld',`<div class="money"><a href="#budget"><span><b>${esc(konto2())}</b><small>${w.l.length?(w.left<0?'über dem Budget in diesem Monat':`noch da, ${nf.format(w.left/w.days)} € pro Tag`):'Budget, noch keine Ausgabe eingetragen'}</small></span><span class="num">${eur(w.l.length?Math.abs(w.left):w.b)}</span></a><a href="#finanzen"><span><b>${esc(konto1())}</b><small>${f.rest<0?'fehlen im Monat':'bleiben im Monat übrig'}</small></span><span class="num">${eur(Math.abs(f.rest))}</span></a></div>`,'','','finanzen')}
  ${sec('Überblick',tiles(X),'','','mehr')}`}};

/* ---------- Aufgaben ---------- */
V.aufgaben=()=>{const every=openTasks(),cats=[...new Set(every.map(x=>x.cat).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de')),c=cats.includes(S.cat)?S.cat:'',a=(c?every.filter(x=>x.cat===c):every),h=cares().filter(x=>x.d&&diff(x.d)<=0).length;
  const g=[['Überfällig',x=>x.date&&diff(pd(x.date))<0],['Heute',x=>x.date&&!diff(pd(x.date))],['Nächste 7 Tage',x=>x.date&&diff(pd(x.date))>0&&diff(pd(x.date))<=7],['Später',x=>x.date&&diff(pd(x.date))>7],['Ohne Datum',x=>!x.date]].map(([t,f])=>[t,a.filter(f).sort((x,y)=>(x.date||'').localeCompare(y.date||'')||pr(x)-pr(y))]).filter(x=>x[1].length),n=every.filter(x=>x.date&&diff(pd(x.date))<=0).length;
  const line=x=>`${tick('task',x.id,x.done,'Erledigt: '+x.name)}${row(x,[wich(x),x.date?rel(pd(x.date)):'',x.time?esc(x.time)+' Uhr':'',x.rep?REP[x.rep]:'',c?'':esc(x.cat||''),esc(x.note||'')].filter(Boolean).join(', '))}`;
  return {head:hero(n?`${pl(n,'Aufgabe','Aufgaben')} für heute`:every.length?'Heute ist nichts fällig':'Alles erledigt',(every.length?`Insgesamt ${every.length===1?'ist eine Aufgabe':`sind ${every.length} Aufgaben`} offen.`:'Schreib auf, was du nicht vergessen willst.')+(h?` Dazu ${h===1?'ist eine Haushaltsaufgabe':`sind ${h} Haushaltsaufgaben`} fällig, <a href="#wartung">hier ansehen</a>.`:'')),
  tool:quick('task','Neue Aufgabe','Eintragen','<select id="q-when" aria-label="Wann"><option value="0">Heute</option><option value="1">Morgen</option><option value="7">In einer Woche</option><option value="">Ohne Datum</option></select>'),
  body:(cats.length?`<div class="chips filter" role="group" aria-label="Kategorie">${['',...cats].map(k=>`<button class="chip" data-do="cat" data-id="${esc(k)}" aria-pressed="${k===c}">${esc(k)||'Alle'}</button>`).join('')}</div>`:'')+`<div class="cols">${g.map(([t,l])=>sec(t,list(l.map(line)))).join('')}</div>`+`<div>${add('task','Mit Wiederholung und weiteren Angaben',c?{cat:c}:{})}</div>`+recent('task')}};

/* ---------- Gewohnheiten, Supplements, Wasser ---------- */
const week=(x,h)=>{const t=day0();return `<div class="week">${[6,5,4,3,2,1,0].map(i=>{const d=plus(t,-i);return `<button class="${i?'':'today'}" data-do="habit" data-id="${esc(x.id)}" data-v="${iso(d)}" aria-pressed="${h.on(d)}" aria-label="${esc(x.name)}, ${short(d)}"><i>${d.getDate()}</i>${i?WD[d.getDay()]:'Heute'}</button>`}).join('')}</div>`};
V.gewohnheiten=()=>{const S_=k=>of(k).sort((x,y)=>x.name.localeCompare(y.name,'de')),a=S_('habit'),s=S_('supp'),all=[...a,...s],t=day0(),n=all.filter(x=>x.done?.[iso(t)]).length,g=of('goal');
  const block=(l,e)=>`<div class="items">${l.map(x=>{const h=habit(x);return `<div class="item">${row(x,x.kind==='supp'?esc(x.dose||'Jeden Tag'):h.goal===7?'Jeden Tag':`${h.week} von ${h.goal} diese Woche`,h.streak?`${pl(h.streak,h.unit[0],h.unit[1])} in Folge`:'')}${week(x,h)}</div>`}).join('')||`<p class="none">${e}</p>`}</div>`;
  const z=glasZiel();
  return {head:hero(!all.length?'Womit möchtest du anfangen?':n===all.length?'Für heute alles geschafft':`Heute ${n} von ${all.length} geschafft`,all.length?'Tippe auf einen Tag, um ihn abzuhaken. Auch vergessene Tage kannst du nachtragen.':'Fang mit einer oder zwei Gewohnheiten an. Kleine Schritte hältst du eher durch.'),
  body:`<div class="two">${sec('Gewohnheiten',block(a,'Noch keine Gewohnheit.')+add('habit','Gewohnheit hinzufügen')+(a.length?'':`<p class="sub sug">Vorschläge zum Antippen</p><div class="chips">${[['Sport',3],['Lesen',7],['Spazieren gehen',5],['Vor 23 Uhr schlafen',5]].map(([n,g])=>chip('habit',n,{name:n,goal:g})).join('')}</div>`))}
  <div>${sec('Supplements',block(s,'Noch nichts eingetragen.')+add('supp','Supplement hinzufügen'))}
  ${sec('Wasser',water('Heute')+`<div class="glasw">${[6,5,4,3,2,1,0].map(i=>{const d=plus(t,-i),k=glas(d);return `<span><b>${k}</b><i style="height:${Math.max(3,share(k,z)*.6)}px"></i>${i?WD[d.getDay()]:'Heute'}</span>`}).join('')}</div>`+`<button class="add" data-do="edit" data-id="cfg" data-v="glasziel">Tagesziel ändern</button>`)}</div></div>`
  +sec('Ziele',`<div class="items">${g.map(x=>{const w=+x.now||0,o=+x.to||1;return `<div class="item">${row(x,`${n0.format(w)} von ${n0.format(o)} ${esc(x.unit||'')}${x.by?`, bis ${long(pd(x.by))}`:''}`,`${Math.min(100,Math.floor(w/o*100))} %`)}${track(w,o)}<div class="btns"><button class="chip" data-do="bump" data-id="${esc(x.id)}" data-v="-1" aria-label="${esc(x.name)}: eins weniger" ${w<=0?'disabled':''}>− 1</button><button class="chip" data-do="bump" data-id="${esc(x.id)}" data-v="1" aria-label="${esc(x.name)}: eins mehr">+ 1</button></div></div>`}).join('')||'<p class="none">Noch kein Ziel. Zum Beispiel 12 Bücher in diesem Jahr.</p>'}</div>${add('goal','Ziel hinzufügen')}`)}};

/* ---------- Listen ---------- */
const LTYP=['Wunschliste','Merkliste','Sonstiges'];
V.listen=()=>{const L=of('list').sort((a,b)=>a.name.localeCompare(b.name,'de')),it=l=>of('li').filter(x=>x.list===l),cur=L.find(l=>l.id===S.list);
  if(cur){const a=it(cur.id).sort((x,y)=>(x.at||0)-(y.at||0)),o=a.filter(x=>!x.done),d=a.filter(x=>x.done),line=x=>`${tick('li',x.id,x.done,(x.done?'Wieder öffnen: ':'Abhaken: ')+x.name)}${row(x,esc(x.note||''),x.price?eur(x.price):'')}${url(x.url)?link(x.url,'Link'):''}`;
    return {head:hero(esc(cur.name),`${esc(cur.typ||'Sonstiges')}, ${o.length?`${o.length} offen`:a.length?'alles abgehakt':'noch leer'}.`,`<div class="btns"><button class="go alt" data-do="openlist" data-id="">Alle Listen</button><button class="go alt" data-do="edit" data-id="${esc(cur.id)}" data-v="list">Liste ändern</button></div>`),
    tool:quick('li','Neuer Eintrag','Hinzufügen'),body:sec('Offen',list(o.map(line),'Noch kein offener Eintrag.')+`<button class="add" data-do="new" data-id="li" data-v="${esc(JSON.stringify({list:cur.id}))}">Mit Notiz, Preis oder Link</button>`)+(d.length?sec('Abgehakt',`<div class="done">${list(d.map(line))}</div>`):'')}}
  const G=[...LTYP,...new Set(L.map(l=>l.typ).filter(t=>t&&!LTYP.includes(t)))].map(t=>[t,L.filter(l=>(l.typ||'Sonstiges')===t)]).filter(g=>g[1].length);
  const free=[['Meine Wünsche','Wunschliste'],['Filme und Serien','Merkliste'],['Bücher','Merkliste'],['Orte zum Besuchen','Merkliste'],['Packliste','Sonstiges']].filter(f=>!L.some(l=>same(l.name,f[0])));
  return {head:hero(L.length?pl(L.length,'Liste','Listen'):'Was möchtest du dir merken?','Für Wünsche, Filme, Bücher und alles, was sonst nirgends hinpasst.'),
  body:`<div class="cols">`+G.map(([t,l])=>sec(t,list(l.map(x=>{const a=it(x.id),o=a.filter(i=>!i.done).length;return `<button class="row" data-do="openlist" data-id="${esc(x.id)}"><span><b>${esc(x.name)}</b><small>${a.length?`${o} offen${a.length-o?`, ${a.length-o} abgehakt`:''}`:'Noch leer'}</small></span><span></span>${CHEV}</button>`})))).join('')+`</div>`+sec('Neue Liste anlegen',`<div class="chips">${free.map(f=>chip('list',f[0],{name:f[0],typ:f[1]})).join('')}${chip('list','Andere Liste',{})}</div>`)}};

/* ---------- Haushalt ---------- */
V.tiefkuehl=()=>{const a=of('frz').sort((x,y)=>(x.date||'9').localeCompare(y.date||'9')),age=x=>-diff(pd(x.date)||day0()),old=a.filter(x=>age(x)>=180).length;
  const say=n=>n<=0?'heute eingefroren':n<14?`seit ${pl(n,'Tag','Tagen')}`:n<61?`seit ${Math.floor(n/7)} Wochen`:`seit ${Math.floor(n/30.44)} Monaten`;
  return {head:hero(a.length?`${pl(a.length,'Sache','Sachen')} im Tiefkühlfach`:'Was liegt im Tiefkühlfach?',a.length?old?`${old===1?'Eine Sache liegt':`${old} Sachen liegen`} schon länger als 6 Monate drin. Brauch sie bald auf.`:'Das Älteste steht oben.':'Trag ein, was du einfrierst. Dann weißt du, was zuerst wegmuss.'),
  body:sec('Inhalt',list(a.map(x=>`${tick('used',x.id,0,'Verbraucht: '+x.name)}${row(x,`<span class="${age(x)>=180?'neg':''}">${say(age(x))}</span>`,esc(x.qty||''))}`),'Noch nichts eingetragen.')+add('frz','Etwas eintragen'),'',a.length?'Hak ab, was du verbraucht hast.':'')}};
const CLEAN=[['Bad putzen',1,'w'],['Staubsaugen',1,'w'],['Müll rausbringen',1,'w'],['Küche gründlich putzen',2,'w'],['Bettwäsche wechseln',2,'w'],['Fenster putzen',3,'m']];
V.wartung=()=>{const a=cares(),l=a.filter(x=>x.d&&diff(x.d)<=0).length,b=a[0],free=[...CLEAN,...CARE.filter(c=>c[0]!=='Bettwäsche wechseln')].filter(c=>!a.some(x=>same(x.x.name,c[0]))).slice(0,8),rt=({x})=>+x.n&&(x.u==='d'||x.u==='w'||(x.u==='m'&&+x.n===1));
  const line=({x,d})=>`${tick('care',x.id,0,'Erledigt: '+x.name)}${row(x,[+x.n?everyText(x):'Einmalig',esc(x.note||'')].filter(Boolean).join(', '),d?`<span class="${diff(d)<=0?'neg':''}">${diff(d)>300?long(d):rel(d)}</span>`:'')}`;
  const r=a.filter(rt),w=a.filter(x=>!rt(x));
  return {head:hero(l?`${pl(l,'Sache ist','Sachen sind')} fällig`:b?.d?`${esc(b.x.name)} ist ${inT(diff(b.d))} dran`:'Was vergisst du leicht?',b?'Hak ab, was erledigt ist. Der nächste Termin wird dann von selbst eingetragen.':'Trag Putzen, TÜV oder Zahnarzt einmal ein. Zwei Wochen vorher erscheint es auf der Startseite.'),
  body:`<div class="two">${sec('Putzen und Routinen',list(r.map(line),'Noch nichts eingetragen.')+add('care','Routine hinzufügen',{n:1,u:'w',next:iso(day0())}))}${sec('Wartung und Termine',list(w.map(line),'Noch nichts eingetragen.')+add('care','Eintrag hinzufügen'))}</div>`
  +(free.length?sec('Vorschläge',`<div class="chips">${free.map(c=>chip('care',c[0],{name:c[0],n:c[1],u:c[2],...(c[2]==='w'?{next:iso(day0())}:{})})).join('')}</div>`):'')+recent('care')}};
const STUFE={offen:'Offen',laeuft:'In Arbeit',fertig:'Fertig'};
V.projekte=()=>{const a=of('proj'),o=a.filter(x=>x.stage!=='fertig').sort((x,y)=>(y.stage==='laeuft')-(x.stage==='laeuft')||byPrio(x,y)),b=of('buy'),w=b.filter(x=>!x.done).sort(byPrio),d=[...a.filter(x=>x.stage==='fertig'),...b.filter(x=>x.done)],tot=sum(w,x=>+x.price||0),f=flow();
  const P=x=>`${tick('proj',x.id,x.stage==='fertig',(x.stage==='fertig'?'Wieder öffnen: ':'Fertig: ')+x.name)}${row(x,[wich(x),x.stage==='laeuft'?'In Arbeit':'',x.cost?`rund ${nf.format(x.cost)} €`:'',esc(x.note||'')].filter(Boolean).join(', '))}`;
  const B=x=>`${tick('bought',x.id,x.done,(x.done?'Wieder öffnen: ':'Gekauft: ')+x.name)}${row(x,[wich(x),esc(x.note||'')].filter(Boolean).join(', '),x.price?eur(x.price):'')}${link(x.url,'Link')}`;
  return {head:hero(o.length||w.length?[o.length&&pl(o.length,'Projekt','Projekte'),w.length&&pl(w.length,'Anschaffung','Anschaffungen')].filter(Boolean).map(t=>t.replace(' ','\u00a0')).join(' und ')+' offen':'Was steht zu Hause an?','Für Reparaturen, größere Vorhaben und Dinge, die du kaufen willst.'),
  body:`<div class="two">${sec('Reparaturen und Projekte',list(o.map(P),'Nichts zu reparieren.')+add('proj','Projekt hinzufügen'))}${sec('Anschaffungen',list(w.map(B),'Noch nichts geplant.')+add('buy','Anschaffung hinzufügen'),tot?eur(tot):'',tot&&f.rest>0?`Im Monat bleiben dir ${eur(f.rest)} übrig. Damit hättest du das Geld in ${pl(Math.ceil(tot/f.rest-1e-9),'Monat','Monaten')} zusammen.`:'')}</div>`+(d.length?sec('Fertig und gekauft',`<div class="done">${list(d.map(x=>x.kind==='buy'?B(x):P(x)))}</div>`):'')}};

/* ---------- Arbeit ---------- */
/* {kind:'urlaub', d:{Art:Guthaben}, arten:[{k,t,e}]}: k = Kürzel, t = Name, e = 't' Tage oder 'h' Stunden. Eingetragener Urlaub (kind 'abw') geht vom Guthaben ab. */
const ARTEN=[{k:'urlaub',t:'Urlaub',e:'t'},{k:'stunden',t:'Überstunden',e:'h'}],KZ=/^[a-z][\w-]{0,30}$/i;
function arten(){const u=get('urlaub')||{},a=(Array.isArray(u.arten)?u.arten:[]).filter(x=>x&&KZ.test(x.k)&&x.t).map(x=>({k:x.k,t:String(x.t),e:x.e==='h'?'h':'t'}));
  const n=[...Object.keys(u.d||{}).filter(k=>u.d[k]!=null),...of('abw').map(x=>x.art)].filter(k=>KZ.test(k||'')),l=a.length?a:n.length&&!n.some(k=>ARTEN.some(z=>z.k===k))?[]:ARTEN.slice();
  for(const k of n)if(!l.some(x=>x.k===k))l.push({k,t:k.toUpperCase(),e:'t'});return l}
const artVon=k=>arten().find(x=>x.k===k),std=k=>artVon(k)?.e==='h',urlName=t=>/urlaub/i.test(t)?t:`Urlaub (${t})`;
/* Heißt eine Art schon wie ihre Einheit („Stunden“), steht das Wort nur einmal da */
const gleich=(t,e)=>String(t).trim().toLowerCase()===einh(e).toLowerCase(),einh=(e,n)=>e==='h'?n===1?'Stunde':'Stunden':n===1?'Tag':'Tage',mengeE=(e,n)=>`${n0.format(n)} ${einh(e,n)}`,menge=(k,n)=>mengeE(std(k)?'h':'t',n);
const weg=k=>r2(sum(of('abw').filter(x=>x.art===k),x=>+x.n||0)),uebrig=k=>{const b=get('urlaub')?.d?.[k];return b==null?null:r2(+b-weg(k))};
/* Arbeitstage: Montag bis Freitag ohne bundesweite Feiertage */
function ostern(y){const a=y%19,b=y/100|0,c=y%100,d=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,e=(32+2*(b%4)+2*(c/4|0)-d-c%4)%7,f=d+e-7*((a+11*d+22*e)/451|0)+114;return new Date(y,(f/31|0)-1,f%31+1)}
const feier=d=>['1-1','5-1','10-3','12-25','12-26'].includes(`${d.getMonth()+1}-${d.getDate()}`)||[-2,1,39,50].includes(diff(d,ostern(d.getFullYear())));
function werktage(a,b){let n=0;a=pd(a);b=pd(b)||a;if(!a||b<a)return 0;for(let d=a,i=0;d<=b&&i<800;d=plus(d,1),i++)if(d.getDay()%6&&!feier(d))n++;return n}
const zeit=x=>{const a=pd(x.date),b=pd(x.end);return !a?'':b&&b>a?`${short(a)} bis ${short(b)}`:short(a)};
V.urlaub=()=>{const R=arten().map(x=>[x.k,esc(x.t),uebrig(x.k),x.e]),da=R.filter(x=>x[2]!=null),summe=e=>{const l=da.filter(x=>x[3]===e);return l.length&&mengeE(e,r2(sum(l,x=>x[2])))},t=iso(day0()),all=of('abw'),l=all.filter(x=>(x.end||x.date)>=t).sort((a,b)=>a.date.localeCompare(b.date)),v=all.filter(x=>(x.end||x.date)<t).sort((a,b)=>b.date.localeCompare(a.date));
  const line=x=>row(x,[zeit(x),esc(x.note||'')].filter(Boolean).join('<br>'),menge(x.art,+x.n||0));
  return {head:hero(da.length?`${[summe('t'),summe('h')].filter(Boolean).map(s=>s.replace(' ','\u00a0')).join(' und ')} übrig`:'Wie viel Urlaub hast du noch?',da.length?'Eingetragener Urlaub ist hier schon abgezogen.':'Trag einmal ein, was du noch hast. Danach trägst du nur noch deinen Urlaub ein, abgezogen wird automatisch.',`<div class="btns">${da.length?`${go('abw','Urlaub eintragen')}<button class="go alt" data-do="edit" data-id="urlaub" data-v="rest">Rest ändern</button>`:'<button class="go" data-do="edit" data-id="urlaub" data-v="rest">Resturlaub eintragen</button>'}</div>`),
  body:sec('Noch übrig',`<div class="frei" style="--n:${R.length===4?2:Math.min(3,R.length)}">${R.map(([k,t,n,e])=>`<button data-do="edit" data-id="urlaub" data-v="rest" aria-label="${t}: ${n==null?'noch nicht eingetragen':menge(k,n)}, ändern"><b>${t}</b><span class="num ${n<0?'neg':''}">${n==null?'–':n0.format(n).replace('-','−')}</span><small>${gleich(t,e)?'&nbsp;':einh(e,n)}</small></button>`).join('')}</div><button class="add" data-do="edit" data-id="urlaub" data-v="arten">Arten ändern</button>`)
  +scanBox()+`<div class="cols">`+sec('Geplanter Urlaub',list(l.map(line),'Noch kein Urlaub eingetragen.')+add('abw','Urlaub eintragen'))
  +(v.length?sec('Schon vorbei',list(v.slice(0,S.all?300:5).map(line))+(v.length>5?`<button class="add" data-do="all">${S.all?'Weniger anzeigen':`Alle ${v.length} anzeigen`}</button>`:'')):'')+`</div>`}};
V.vorlagen=()=>{const a=of('tpl').sort((x,y)=>x.name.localeCompare(y.name,'de'));
  return {head:hero(a.length?pl(a.length,'Vorlage','Vorlagen'):'Was brauchst du immer wieder?','Texte zum Kopieren und Links, die du oft öffnest. Keine Passwörter und keine Daten von Kunden.'),
  body:sec('Deine Vorlagen',`<div class="items">${a.map(x=>`<div class="item">${row(x,'')}${x.text?clip(x.text):''}<div class="btns">${x.text?cp(x.id,'text'):''}${link(x.url,'Link öffnen')}</div></div>`).join('')||'<p class="none">Noch keine Vorlage.</p>'}</div>${add('tpl','Vorlage hinzufügen')}`)}};
V.wissen=()=>{const a=knowList();return {head:hero(of('know').length?pl(of('know').length,'Eintrag','Einträge')+' Fachwissen':'Was willst du nachschlagen können?','Halte fest, woher etwas stammt und von wann es ist. Dann weißt du später, ob es noch gilt.'),
  tool:of('know').length>3||S.k?`<div class="box"><input id="q-know" type="search" aria-label="Fachwissen durchsuchen" placeholder="Suchen" autocomplete="off"></div>`:'',body:a}};
function knowList(){const q=(S.k||'').trim().toLowerCase(),a=of('know').filter(x=>!q||[x.name,x.text,x.src].join(' ').toLowerCase().includes(q)).sort((x,y)=>x.name.localeCompare(y.name,'de'));
  return sec('Deine Einträge',`<div class="items">${a.map(x=>`<div class="item">${row(x,[x.src?`Quelle: ${esc(x.src)}`:'',x.asof?`Stand ${long(pd(x.asof))}`:''].filter(Boolean).join(', '))}${x.text?clip(x.text):''}${url(x.url)?`<div class="btns">${link(x.url,'Quelle öffnen')}</div>`:''}</div>`).join('')||`<p class="none">${q?'Kein Eintrag passt zu deiner Suche.':'Noch kein Eintrag.'}</p>`}</div>${add('know','Eintrag hinzufügen')}`)}
V.lernplan=()=>{const P=get('lernplan')||{},all=of('learn').sort((a,b)=>(a.pos||0)-(b.pos||0)),dn=all.filter(x=>x.done),op=all.filter(x=>!x.done),ex=pd(P.exam),mo=monday(day0()),wk=x=>Math.round((monday(new Date(x.doneAt||0))-mo)/6048e5);
  const now=dn.filter(x=>wk(x)===0),W=ex&&ex>=day0()?Math.max(1,Math.round((monday(ex)-mo)/6048e5)):0,N=now.length+op.length,plan=W?op.map((x,j)=>({x,w:Math.min(W-1,Math.floor((now.length+j)*W/N))})):[],cur=W?plan.filter(p=>p.w===0).map(p=>p.x):[];
  const ab=w=>{const d=plus(mo,7*w);return `ab ${d.getDate()}. ${MS[d.getMonth()]}`},line=(x,v='')=>`${tick('learn',x.id,x.done,(x.done?'Wieder öffnen: ':'Gelernt: ')+x.name)}${row(x,esc(x.grp||''),v)}`,G={};op.forEach(x=>(G[x.grp||'Themen']??=[]).push(x));
  return {head:`<div class="in"><h1>${all.length?`${dn.length} von ${all.length} Themen gelernt`:P.name?esc(P.name):'Was möchtest du lernen?'}</h1><p>${all.length?[P.name?`${esc(P.name)}.`:'',ex?diff(ex)<0?`Die Prüfung war am ${long(ex)}.`:`Prüfung am ${long(ex)}, ${inT(diff(ex))}.${op.length?` Das sind rund ${n0.format(Math.ceil(N/W*10)/10)} Themen pro Woche.`:''}`:'Trag das Prüfungsdatum ein, dann verteilt die App die Themen auf die Wochen.'].filter(Boolean).join(' '):'Für eine Fortbildung, einen Kurs oder eine Prüfung. Trag die Themen ein, die App macht daraus einen Wochenplan.'}</p>${all.length?`<div class="meter"><i style="width:${share(dn.length,all.length)}%"></i></div>`:''}<div class="btns">${go('topics','Themen eintragen')}<button class="go alt" data-do="edit" data-id="lernplan" data-v="plan">${P.name||P.exam?'Kurs ändern':'Kurs und Prüfung eintragen'}</button></div></div>`,
  body:(W?sec('Diese Woche',list(cur.map(x=>line(x)),now.length?'Für diese Woche hast du alles geschafft.':'Diese Woche ist nichts eingeplant.'))+(plan.some(p=>p.w)?sec('Die nächsten Wochen',list(plan.filter(p=>p.w).map(p=>line(p.x,`<span class="when">${ab(p.w)}</span>`))),'','Schaffst du mehr oder weniger, verteilt sich der Rest neu.'):''):Object.entries(G).map(([g,l])=>sec(esc(g),list(l.map(x=>line(x))))).join(''))+(dn.length?sec('Gelernt',`<div class="done">${list(dn.sort((a,b)=>(b.doneAt||0)-(a.doneAt||0)).map(x=>line(x,x.doneAt?`<span class="when">${rel(new Date(x.doneAt))}</span>`:'')))}</div>`):'')+(all.length?'':sec('Themen','<p class="none">Noch keine Themen. Schreib sie untereinander, eins pro Zeile.</p>'))}};

/* ---------- Mehr ---------- */
const tiles=a=>`<div class="areas">${a.map(x=>`<a href="#${x[0]}">${svg(ICON[x[0]])}<span><b>${x[1]}</b><small>${x[2]}</small></span></a>`).join('')}</div>`;
const menu=a=>`<ul class="list menu">${a.map(x=>`<li><a class="row" href="#${x[0]}">${svg(ICON[x[0]])}<span><b>${x[1]}</b><small>${x[2]}</small></span>${CHEV}</a></li>`).join('')}</ul>`;
V.mehr=()=>{const n=(k,a,b,f=()=>1)=>{const c=of(k).filter(f).length;return c?pl(c,a,b):''},ca=cares()[0],m=Object.values(get('essensplan')?.days||{}).filter(x=>x?.name).length;
  return {head:hero('Mehr','Haushalt, Steuern und Einstellungen.'),
  body:`<div class="cols">`+sec('Haushalt',menu([['einkauf','Einkaufsliste',n('shop','Artikel','Artikel',x=>x.on&&!x.done)||'Liste ist leer'],['essensplan','Essensplan',m?`${pl(m,'Tag','Tage')} geplant`:'Noch nichts geplant'],['tiefkuehl','Tiefkühlfach',n('frz','Sache','Sachen')||'Noch leer'],['wartung','Putzen und Wartung',ca?.d?`${esc(ca.x.name)} ${inT(diff(ca.d))}`:'Noch nichts eingetragen'],['projekte','Projekte und Anschaffungen',[n('proj','Projekt','Projekte',x=>x.stage!=='fertig'),n('buy','Anschaffung','Anschaffungen',x=>!x.done)].filter(Boolean).join(', ')||'Nichts offen']]))
  +sec('Steuern',menu([['steuern','Steuerunterlagen',n('steuer','Unterlage','Unterlagen')||'Belege nach Jahren sammeln']]))
  +sec('App',menu([['ansicht','Einstellungen','Farben, Namen, Sicherung']]))+'</div>'}};
V.ansicht=()=>{const c=cfg(),lk=c.farbe||'pink',md=c.mode||'auto';
  return {head:hero('Einstellungen','Farben, Namen und Sicherung.'),
  body:sec('Farben',`<div class="welt">${WELT.map(w=>`<button data-do="look" data-id="${w[0]}" aria-pressed="${w[0]===lk}"><span style="background:${w[2]}"><i style="background:${w[3]}"></i><i style="background:${w[4]}"></i></span>${w[1]}</button>`).join('')}</div>`)
  +sec('Hell oder dunkel',`<div class="chips filter">${[['auto','Wie das Gerät'],['hell','Hell'],['dunkel','Dunkel']].map(m=>`<button class="chip" data-do="mode" data-id="${m[0]}" aria-pressed="${m[0]===md}">${m[1]}</button>`).join('')}</div>`)
  +sec('Sicherung',`<div class="btns"><button class="chip" data-do="backup">Sicherung erstellen</button>${einspielen}</div>`,'',`${inf.sicherung?`Letzte Sicherung: ${rel(new Date(inf.sicherung)).toLowerCase()==='heute'?'heute':long(new Date(inf.sicherung))}.`:'Du hast noch keine Sicherung.'} Die Datei enthält alle Einträge, Scans und Anhänge und hat kein Passwort. Speichere sie am besten in iCloud Drive oder auf deinem Computer. Beim Einspielen kommt nur dazu, was fehlt.`)
  +sec('Namen deiner Konten',list([row({id:'cfg',name:konto1()},'Für Gehalt und Fixkosten','','konten'),row({id:'cfg',name:konto2()},'Für Lebensmittel, Freizeit und Ähnliches','','konten')]))
  +sec('Diese App',`<p class="sub">${bereit?'Sie ist auf diesem Gerät gespeichert und läuft ohne Internet.':'Sie wird noch auf diesem Gerät gespeichert. Lass sie kurz mit Internet offen.'} Deine Einträge, Scans und Anhänge verlassen das Gerät nur, wenn du sie selbst teilst. Fassung vom ${FASSUNG}.</p>`)}};

/* ---------- Eingabemasken: Wichtiges zuerst, more:1 klappt erst bei Bedarf auf ---------- */
const URLF=['url','Link','text',{ph:'https://',max:500,more:1}],NOTE=['note','Notiz','area',{more:1}],PRI=['prio','Priorität','seg',{o:[['h','Wichtig'],['','Normal'],['n','Niedrig']],def:'',more:1}],REPF=['rep','Wiederholen','sel',{o:opt(REP).sort((a,b)=>a[0]?b[0]?0:1:-1),def:'',more:1}];
const grps=(k,f,...x)=>()=>[...new Set([...of(k).map(i=>i[f]).filter(Boolean),...x])];
Object.assign(F,{
  task:['Aufgabe',[['name','Was ist zu tun?','text',{req:'Schreib kurz auf, was zu tun ist.',max:120}],['date','Fällig am','date',{half:1,def:()=>iso(day0())}],['time','Uhrzeit','time',{half:1}],PRI,REPF,['cat','Kategorie','text',{dl:grps('task','cat','Privat','Job','Behörden','Gesundheit'),more:1}],NOTE],{fix:v=>{if(v.rep&&!v.date)v.date=iso(day0());v.dom=v.date?+v.date.slice(8):0;v.done=false}}],
  event:['Termin',[['name','Was steht an?','text',{req:'Gib dem Termin einen Namen.',max:120}],['date','Datum','date',{req:'Wähle ein Datum.',def:()=>iso(day0())}],['time','Von','time',{half:1}],['end','Bis','time',{half:1}],['place','Ort','text',{max:120,more:1}],REPF,NOTE]],
  supp:['Supplement',[NM,['dose','Menge und Zeitpunkt','text',{ph:'1 Kapsel zum Frühstück'}]]],
  glasziel:['Tagesziel',[['glas','Gläser am Tag','int',{ph:'8'}]],{nodel:1,title:'Tagesziel für Wasser',save:(x,v)=>setCfg({glas:Math.min(30,Math.max(1,v.glas||8))})}],
  frz:['Vorrat',[['name','Was hast du eingefroren?','text',{req:'Schreib auf, was du eingefroren hast.'}],['qty','Menge','text',{half:1,ph:'2 Portionen',max:30}],['date','Eingefroren am','date',{half:1,def:()=>iso(day0()),req:'Wähle ein Datum.'}]]],
  proj:['Projekt',[['name','Was ist zu tun?','text',{req:'Schreib kurz auf, worum es geht.',max:120}],['stage','Stand','seg',{o:opt(STUFE),def:'offen'}],PRI,['cost','Kosten in Euro, ungefähr','money',{empty:1,z:1,more:1}],NOTE]],
  buy:['Anschaffung',[['name','Was möchtest du kaufen?','text',{req:'Schreib auf, was du kaufen willst.',max:120}],['price','Preis in Euro, ungefähr','money',{empty:1,z:1}],PRI,URLF,NOTE]],
  list:['Liste',[NM,['typ','Art','seg',{o:LTYP.map(t=>[t,t]),def:'Merkliste'}]]],
  li:['Eintrag',[['name','Name','text',{req:'Gib dem Eintrag einen Namen.',max:200}],['price','Preis in Euro','money',{empty:1,z:1}],['url','Link','text',{ph:'https://',max:500}],['note','Notiz','area']]],
  tpl:['Vorlage',[NM,['text','Text','area',{tall:1}],['url','Link','text',{ph:'https://',max:500}]]],
  know:['Fachwissen',[['name','Thema','text',{req:'Gib dem Eintrag ein Thema.',max:120}],['text','Inhalt','area',{tall:1}],['src','Quelle','text',{max:200}],['asof','Stand vom','date'],['url','Link zur Quelle','text',{ph:'https://',max:500}]]],
  plan:['Kurs',[['name','Kurs oder Prüfung','text',{max:80}],['exam','Prüfung am','date']],{nodel:1,title:'Kurs und Prüfung',save:(x,v)=>merge('lernplan',{kind:'plan'},v)}],
  topics:['Themen',[['text','Themen, eins pro Zeile','area',{tall:1,req:'Trag mindestens ein Thema ein.'}],['grp','Fach, wenn du mehrere hast','text',{dl:grps('learn','grp')}]],{title:'Themen eintragen',nodel:1,save:async(x,v)=>{const l=v.text.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,200),p=Math.max(0,...of('learn').map(i=>i.pos||0)),ids=await Promise.all(l.map((name,i)=>make({kind:'learn',name:name.slice(0,200),grp:v.grp,pos:p+i+1,done:false})));toast(`${pl(l.length,'Thema','Themen')} eingetragen`,()=>ids.forEach(i=>i&&kill(i)))}}],
  learn:['Thema',[['name','Thema','text',{req:'Gib dem Thema einen Namen.',max:200}],['grp','Fach','text',{dl:grps('learn','grp')}]]]
});
const masken={
  konten:()=>['Konten',[['k1','Konto für Gehalt und Fixkosten','text',{ph:'Hauptkonto',max:40}],['k2','Konto für den Alltag','text',{ph:'Alltagskonto',max:40}]],{nodel:1,title:'Namen deiner Konten',save:(x,v)=>setCfg(v)}],
  rest:()=>['Resturlaub',arten().map(x=>[x.k,gleich(x.t,x.e)?esc(x.t):`${esc(x.t)}, ${einh(x.e)}`,'money',{empty:1,ph:'0',plain:1}]),{nodel:1,title:'Was hast du noch übrig?',hint:'Trag ein, was gerade noch da ist. Halbe Tage gehen auch, zum Beispiel 4,5.',save:async(x,v)=>{const p=Object.fromEntries(arten().map(a=>a.k).filter(k=>v[k]!==x[k]).map(k=>[k,r2(v[k]+weg(k))]));if(Object.keys(p).length&&await merge('urlaub',{kind:'urlaub'},{d:p}))toast('Resturlaub gespeichert')}}],
  arten:()=>['Arten',[0,1,2,3].flatMap(i=>[['t'+i,`${i+1}. Name`,'text',{half:1,max:20,more:i>1}],['e'+i,'Zählt in','sel',{half:1,o:[['t','Tagen'],['h','Stunden']],def:'t',more:i>1}]]),{nodel:1,title:'Welche Arten hast du?',hint:'Zum Beispiel Urlaub, Sonderurlaub oder Überstunden. Lass ein Feld leer, um eine Art zu entfernen.',
    fix:v=>{const a=arten();for(let i=0;i<4;i++)if(a[i]&&!v['t'+i]&&of('abw').some(x=>x.art===a[i].k))return [`Für ${a[i].t} ist noch Urlaub eingetragen. Lösch ihn zuerst.`,'t'+i];if(![0,1,2,3].some(i=>v['t'+i]))return ['Trag mindestens eine Art ein.','t0']},
    save:async(x,v)=>{const alt=arten(),l=[0,1,2,3].map(i=>({k:alt[i]?.k||'a'+zufall(),t:v['t'+i],e:v['e'+i]})).filter(a=>a.t).concat(alt.slice(4)),d=Object.fromEntries(alt.filter(a=>!l.some(b=>b.k===a.k)).map(a=>[a.k,null]));
      if(!await merge('urlaub',{kind:'urlaub'},{arten:l,...(Object.keys(d).length?{d}:{})}))return;for(const a of l)for(const u of of('abw'))if(u.art===a.k&&u.name!==urlName(a.t))await patch(u.id,{name:urlName(a.t)});toast('Arten gespeichert')}}],
  abw:()=>['Urlaub',[['art','Art','seg',{o:arten().map(x=>[x.k,esc(x.t)]),def:arten()[0].k}],['date','Von','date',{half:1,req:'Wähle den ersten Urlaubstag.',def:()=>iso(day0())}],['end','Bis','date',{half:1}],['tage','Tage, die abgezogen werden','money',{empty:1,z:1,plain:1,show:v=>!std(v.art)}],['std','Stunden, die abgezogen werden','money',{plain:1,ph:'8',req:'Trag ein, wie viele Stunden abgezogen werden.',show:v=>std(v.art)}],NOTE],{hint:'Lass „Bis“ leer, wenn es nur ein Tag ist. Bei Tagen zählt die App Montag bis Freitag ohne bundesweite Feiertage.',
    sync:v=>{const n=werktage(v.date,v.end);$('f-tage').placeholder=v.date?`${n}, automatisch gezählt`:'Wird automatisch gezählt'},
    fix:v=>{if(v.end&&v.end<v.date)return ['Das Ende liegt vor dem Anfang.','end'];const h=std(v.art);v.auto=!h&&!v.tage;v.n=h?v.std:v.tage||werktage(v.date,v.end);delete v.tage;delete v.std;v.name=urlName(artVon(v.art).t);if(!v.n)return ['In dieser Zeit liegt kein Arbeitstag. Trag die Tage selbst ein.','tage']}}]
};
/* Diese Masken hängen von deinen Daten ab und werden bei jedem Öffnen neu gebaut */
for(const k in masken)Object.defineProperty(F,k,{get:masken[k],enumerable:true});
const EXTRA={shop:()=>({on:true,done:false,n:0}),li:x=>({list:x.list,at:Date.now(),done:false}),buy:()=>({done:false})};

/* ---------- Aktionen ---------- */
Object.assign(DO,{
  edit(id,k){const x=get(id)||(['cfg','lernplan','urlaub'].includes(id)?{id}:null);if(!x)return;
    if(k==='konten')return open(k,{id,name:'',k1:x.k1||'',k2:x.k2||''});if(k==='arten')return open(k,{id,name:'',e2:'t',e3:'t',...Object.fromEntries(arten().slice(0,4).flatMap((a,i)=>[['t'+i,a.t],['e'+i,a.e]]))});
    if(k==='rest')return open(k,{id,name:'',...Object.fromEntries(arten().map(a=>[a.k,uebrig(a.k)]).filter(e=>e[1]!=null).map(([k,n])=>[k,Math.max(0,n)]))});
    if(k==='abw')return open(k,{...x,tage:x.auto||std(x.art)?'':x.n,std:std(x.art)?x.n:''});
    if(k==='glasziel')return open(k,{id,name:'',glas:glasZiel()});
    if(k==='list')return open(k,x,{del:async()=>{const a=[id,...of('li').filter(i=>i.list===id).map(i=>i.id)].map(i=>[i,raw.get(i)]);S.list='';await Promise.all(a.map(([i])=>kill(i)));toast(`${x.name} gelöscht`,()=>a.forEach(([i,d])=>put(i,d)))}});
    open(k,x)},
  all(){S.all=!S.all;draw()},cat(c){S.cat=c;draw()},
  cal(d){S.cal=Math.min(24,Math.max(-12,(S.cal||0)+ +d));S.day='';draw()},day(k){S.day=S.day===k?'':k;draw()},
  task(id){const x=get(id);if(!x)return;if(x.done)return change(id,{done:false},`${x.name} ist wieder offen`);
    if(x.rep&&x.date){const n=nextRep(x);return finish(x,'task',{date:n},`Erledigt, wieder am ${long(pd(n))}`)}
    change(id,{done:true,doneAt:Date.now()},`${x.name} erledigt`)},
  care(id){const x=get(id);if(!x)return;if(!+x.n)return finish(x,'care',null,`${x.name} erledigt`);const n=iso(step(day0(),+x.n,x.u));finish(x,'care',{next:n,last:iso(day0())},`Erledigt, wieder am ${long(pd(n))}`)},
  async unlog(id){const l=get(id);if(!l)return;const old=raw.get(l.ref),lg=raw.get(id);if(await put(l.ref,old?{...old,...(l.what==='care'?{next:l.doc.next}:{date:l.doc.date})}:l.doc)){kill(id);toast(`${l.name} zurückgeholt`,()=>{old?put(l.ref,old):kill(l.ref);put(id,lg)})}},
  glas(n){const t=day0(),id=wid(t);merge(id,{kind:'water'},{d:{[iso(t)]:Math.max(0,Math.min(40,glas()+ +n))}})},
  openlist(id){S.list=id;draw();scrollTo(0,0)},
  li(id){const x=get(id);if(x)patch(id,{done:!x.done})},
  learn(id){const x=get(id);if(x)change(id,x.done?{done:false}:{done:true,doneAt:Date.now()},x.done?`${x.name} ist wieder offen`:`${x.name} gelernt`)},
  bought(id){const x=get(id);if(x)change(id,{done:!x.done},x.done?`${x.name} ist wieder geplant`:`${x.name} gekauft`)},
  proj(id){const x=get(id);if(x)change(id,{stage:x.stage==='fertig'?'offen':'fertig'},x.stage==='fertig'?`${x.name} ist wieder offen`:`${x.name} ist fertig`)},
  used(id){const x=get(id);if(x)remove(id,`${x.name} verbraucht`)},
  async copy(id,f){const t=String(get(id)?.[f]||'');let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;a.className='vh';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}toast(ok?'Kopiert':'Kopieren ging nicht. Halte den Finger auf den Text und wähle Kopieren.')},
  look(k){setCfg({farbe:k})},mode(k){setCfg({mode:k})},
  async backup(){toast('Die Sicherung wird vorbereitet.');let s;try{s=await sicherung()}catch(e){return toast('Die Sicherung hat nicht geklappt. Versuch es gleich noch einmal.')}
    await ausgeben(s.f,'Die Sicherung ist fertig.',()=>{merk('sicherung',Date.now());toast(`Sicherung mit ${pl(s.n,'Eintrag','Einträgen')} erstellt`);draw()})},
  async spaeter(){await merk('ruhe',Date.now()+6048e5);draw()}
});
