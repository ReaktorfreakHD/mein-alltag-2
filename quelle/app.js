{
/* ---------- Grundlagen ---------- */
const $=i=>document.getElementById(i), dlg=$('dlg'), form=$('form');
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const MS=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'], WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
const WDL=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
/* Namen der beiden Konten, änderbar unter Einstellungen */
const konto1=()=>cfg().k1||'Hauptkonto', konto2=()=>cfg().k2||'Alltagskonto';
const RH={1:'Monatlich',3:'Quartal',6:'Halbjahr',12:'Jährlich'};
const HINT={3:'Zum Beispiel der Rundfunkbeitrag.',6:'Zum Beispiel Versicherungen mit halbjährlicher Zahlung.',12:'Zum Beispiel Kfz-Steuer, Haftpflicht oder Jahresabos.'};
const FIXCAT=['Miete','Versicherung','Schulden','Mobilverträge','Streamingdienste','Subs','Auto','Beiträge und Gebühren','Sonstiges'];
const EXPCAT=['Lebensmittel','Essen gehen','Freizeit','Drogerie','Kleidung','Unterwegs','Sonstiges'];
const nf=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}), n0=new Intl.NumberFormat('de-DE',{maximumFractionDigits:2});
const r2=n=>Math.round(n*100)/100||0;
const eur=n=>`<span class="euro">${nf.format(r2(n)).replace('-','−')}\u00a0€</span>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const parse=s=>{s=String(s).replace(/[\s€]/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return /^\d+(\.\d+)?$|^\.\d+$/.test(s)?r2(+s):NaN};
const svg=(p,b='0 0 24 24')=>`<svg viewBox="${b}" aria-hidden="true"><path d="${p}"/></svg>`;
const CHEV=svg('M1.5 1.5l6 6-6 6','0 0 9 15'), CL=svg('M6.5 1.5l-5 5.5 5 5.5','0 0 8 14'), BACK=svg('M10 2l-8 8 8 8','0 0 12 20'), FWD=svg('M2 2l8 8-8 8','0 0 12 20'), OK=svg('M2 8.5l4 4 8-9','0 0 16 16');
const ICON={
  start:'M3 11l9-7 9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6',
  finanzen:'M3 7h18v12H3zM3 11h18M7 15h4',
  aufgaben:'M4 6l1.5 1.5L8 5M4 12.5L5.5 14 8 11.5M4 19l1.5 1.5L8 18M11.5 6.5H20M11.5 13H20M11.5 19.5H20',
  einkauf:'M3 4h2.5l2.2 11h10.6L20.5 8H6.5M9 19.5h.01M17 19.5h.01',
  gewohnheiten:'M12 3a9 9 0 1 0 9 9M8.5 11.5l3 3L21 5',
  geburtstage:'M4 20V12h16v8zM4 15.5c2 1.6 3.300 1.600 5.300 0s3.300-1.600 5.300 0 3.300 1.600 5.400 0M12 12V8M12 5.500c-1-1 0-2 0-2.500 0 .5 1 1.500 0 2.500z',
  vertraege:'M6 3h9l4 4v14H6zM15 3v4h4M9.500 12h6M9.500 16h4',
  notizen:'M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 8.500h7M8.500 12h4',
  wartung:'M14.500 6.500a4 4 0 0 1 5-3.500l-2.500 2.500.5 1.500 1.500.5L21.500 5a4 4 0 0 1-5.500 5L8 18a2 2 0 0 1-3-3l8-8c.2-.2.5-.5 1.500-.5z'};

/* Datum: immer lokale Tage */
const day0=(d=new Date())=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd=s=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(s||'');return m?new Date(+m[1],m[2]-1,+m[3]):null};
const plus=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const last=(y,m)=>new Date(y,m+1,0).getDate();
const addM=(d,n,dom=d.getDate())=>{const f=new Date(d.getFullYear(),d.getMonth()+n,1);return new Date(f.getFullYear(),f.getMonth(),Math.min(dom,last(f.getFullYear(),f.getMonth())))};
const diff=(d,b=day0())=>Math.round((day0(d)-b)/864e5);
const at=o=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth()+o,1)};
const short=d=>`${WD[d.getDay()]}, ${d.getDate()}. ${MS[d.getMonth()]}`;
const long=d=>`${d.getDate()}. ${MON[d.getMonth()]} ${d.getFullYear()}`;
const rel=d=>{const n=diff(d);return n===0?'Heute':n===1?'Morgen':n===-1?'Gestern':short(d)};
const inT=n=>n===0?'heute':n===1?'morgen':n<0?`seit ${pl(-n,'Tag','Tagen')}`:n<61?`in ${n} Tagen`:`in ${Math.round(n/30.44)} Monaten`;
const when=d=>`<span class="when ${diff(d)<=0?'now':''}">${rel(d)}</span>`;
const monday=d=>plus(d,-((d.getDay()+6)%7));

/* ---------- Daten ---------- */
let docs=null, raw=new Map(), col=null, note='', S={off:0,som:0,q:'',cal:0,day:'',cat:'',list:'',k:'',all:false,aq:'',anote:'',steuer:''};
const MONEY={in:1,fix:1,move:1,save:1};
function norm(id,d){const x={...d,id,name:String(d.name??'')};
  if(MONEY[d.kind]){x.amount=Math.max(0,+d.amount||0);x.every=[1,3,6,12].includes(+d.every)?+d.every:1;x.month=Math.min(12,Math.max(1,+d.month||1));x.day=Math.min(31,Math.max(0,+d.day||0));x.cat=String(d.cat??'')}
  return x}
const of=k=>docs.filter(x=>x.kind===k);
const get=id=>docs.find(x=>x.id===id);
/* Speichern: eine Änderung nach der anderen je Eintrag, bei Störungen so lange wiederholen, bis sie sitzt */
const queue={},ops=new Map(),wakes=new Set();let base=new Map(),bad=0;
const deep=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])?deep(o[k]&&typeof o[k]==='object'?o[k]:{},b[k]):b[k];return o};
function rebuild(){raw=new Map(base);for(const o of ops.values()){if(o.t==='del')raw.delete(o.id);else if(o.t==='set')raw.set(o.id,o.d);else if(raw.has(o.id))raw.set(o.id,deep(raw.get(o.id),o.d))}docs=[...raw].map(([id,d])=>norm(id,d))}
function status(){const n=ops.size,e=$('state');e.className=bad?'bad':'';e.textContent=bad?'Nicht gespeichert, neuer Versuch läuft':n?'Speichert …':docs?'Gespeichert':''}
const nap=ms=>new Promise(r=>{const f=()=>{wakes.delete(f);r()};wakes.add(f);setTimeout(f,ms)});
function W(id,t,d){const key=Symbol(),run=async()=>{let n=0,ok=false;
    for(;;){if(!col&&!n)await nap(4000);
      try{if(!col)throw{code:'unavailable'};const r=col.doc(id);await(t==='set'?r.set(d):t==='upd'?r.update(d):r.delete());ok=true;break}
      catch(e){if(['quota_exceeded','invalid_argument','transform_error'].includes(e?.code)){toast(e.code==='quota_exceeded'?'Auf dem Gerät ist kein Platz mehr, die Änderung wurde nicht gespeichert.':'Diese Änderung konnte nicht gespeichert werden.');break}
        if(!n++){bad++;toast('Noch nicht gespeichert. Lass die App offen, sie versucht es weiter.')}status();await nap([2,4,8,15,30][Math.min(n-1,4)]*1000)}}
    if(n)bad--;ops.delete(key);if(ok)settle(id,t,d);else{rebuild();if(id==='cfg')repaint();draw()}status();return ok};
  ops.set(key,{id,t,d});if(docs){rebuild();if(id==='cfg')repaint();draw()}status();
  return queue[id]=(queue[id]||Promise.resolve()).then(run)}
/* bestätigte Änderung in den Grundbestand übernehmen, bis der Speicher sie selbst liefert */
function settle(id,t,d){if(t==='del')base.delete(id);else if(t==='set')base.set(id,d);else if(base.has(id))base.set(id,deep(base.get(id),d))}
const copy=o=>JSON.parse(JSON.stringify(o));
const put=(id,d)=>W(id,'set',copy(d));
const patch=(id,p)=>W(id,'upd',copy(p));
const kill=id=>W(id,'del');
const fresh=()=>zufall();
const make=d=>{const id=fresh();return put(id,d).then(ok=>ok&&id)};
/* Ändern mit Rückgängig */
async function change(id,p,text){const old=raw.get(id);if(await patch(id,p)&&text)toast(text,()=>put(id,old))}
async function remove(id,text){const old=raw.get(id);if(await kill(id))toast(text,()=>put(id,old))}
async function merge(id,b,p){return raw.has(id)?patch(id,p):put(id,{...b,...p})}

/* ---------- Finanzen rechnen ---------- */
/* Fester Ratenplan eines Kredits: erste und letzte Rate */
const span=d=>{const s=pd(d.start);return d.plan&&s&&+d.cnt>0?{s,e:addM(s,d.cnt-1)}:null};
const planOf=id=>{const d=of('debt').find(x=>x.fix===id);return d?span(d):null};
const over=x=>{const P=x.kind==='fix'&&planOf(x.id);return !!P&&P.e<day0()};
const avg=x=>over(x)?0:x.amount/x.every;
const due=(x,d)=>{const P=x.kind==='fix'&&planOf(x.id);if(P&&(ym(d)<ym(P.s)||ym(d)>ym(P.e)))return false;return x.every===1||(((d.getMonth()+1-x.month)%x.every)+x.every)%x.every===0};
const inMonth=(k,d)=>of(k).filter(x=>due(x,d));
const byAmount=(a,b)=>b.amount-a.amount||a.name.localeCompare(b.name,'de');
const title=(a,def)=>a.length===1?a[0].name:def;
function upcoming(days){const n=day0(),r=[];
  for(let i=0;i<days;i++){const d=plus(n,i),L=last(d.getFullYear(),d.getMonth());
    for(const x of of('fix'))if(x.day&&Math.min(x.day,L)===d.getDate()&&due(x,d))r.push({x,d,i})}
  return r}
/* Monatszins aus Kreditbetrag, Rate und Anzahl der Raten */
function solve(a,r,n){if(!(a>0)||r*n<=a+.005)return 0;let lo=0,hi=1;for(let i=0;i<80;i++){const z=(lo+hi)/2;r*(1-(1+z)**-n)/z>a?lo=z:hi=z}return (lo+hi)/2}
function schedule(d,rate){const P=span(d),a=+d.amount||0,n=+d.cnt;if(!P||!a)return null;
  let k=0;while(k<n&&addM(P.s,k)<=day0())k++;
  const z=solve(a,rate,n),q=(1+z)**k,rest=k>=n?0:Math.max(0,z?a*q-rate*(q-1)/z:a-rate*k);
  return {...P,a,n,k,z,rest,next:addM(P.s,k),open:rate*(n-k)}}
const debts=()=>of('debt').map(x=>{const f=x.fix&&of('fix').find(i=>i.id===x.fix),rate=f?f.amount/f.every:+x.rate||0,P=schedule(x,rate);
  return {...x,link:f,rate,P,known:!!P||(x.rest!=null&&x.rest!==''),rest:P?P.rest:+x.rest||0,zins:P?P.z*1200:+x.zins||0}});
const months=d=>Math.max(0,(d.getFullYear()-at(0).getFullYear())*12+d.getMonth()-at(0).getMonth());
/* Monate bis zur letzten Rate, gezählt ab diesem Monat, null = nie */
function payoff(list,extra=0){const a=list.filter(d=>d.known).map(d=>({id:d.id,b:d.rest,r:d.rate,z:d.zins,wait:d.P?months(d.P.next):!pd(d.start)?1:Math.max(months(pd(d.start)),d.paid===ym(day0())?1:0)})),out={};
  for(const d of a)if(!d.wait&&d.b>0)d.b=Math.max(0,d.b*(1+d.z/1200)-d.r);
  a.forEach(d=>out[d.id]=d.b<=.005?0:null);
  for(let m=1;m<=600&&a.some(d=>d.b>.005);m++){let pool=extra;
    for(const d of a)if(d.b>0&&m>=d.wait){d.b=d.b*(1+d.z/1200);d.b-=Math.min(d.b,d.r)}
    for(const d of [...a].sort((x,y)=>y.z-x.z||x.b-y.b))if(d.b>0&&pool>0){const p=Math.min(pool,d.b);d.b-=p;pool-=p}
    for(const d of a)if(out[d.id]===null&&d.b<=.005)out[d.id]=m}
  return out}
const loose=()=>{const d=debts(),p=payoff(d);return d.filter(x=>!x.link&&x.known&&x.rest>0&&x.rate>0).map(x=>({...x,n:p[x.id]??999}))};
function flow(){const f={in:sum(of('in'),avg),fix:sum(of('fix'),avg),debt:sum(loose(),x=>x.rate),move:sum(of('move'),avg),save:sum(of('save'),avg)};f.out=f.fix+f.debt+f.move+f.save;f.rest=r2(f.in-f.out);return f}
function monthNums(o){const m=at(o),s=k=>sum(inMonth(k,m),x=>x.amount),r={in:s('in'),fix:s('fix'),debt:sum(loose().filter(x=>x.n>=o&&!(pd(x.start)&&ym(m)<ym(pd(x.start)))),x=>x.rate),move:s('move'),save:s('save')};r.rest=r2(r.in-r.fix-r.debt-r.move-r.save);return r}
const ym=d=>iso(d).slice(0,7);
const spendId=k=>'ausgaben-'+k;
const spends=k=>Object.entries(get(spendId(k))?.e||{}).filter(([,v])=>v).map(([id,v])=>({id,d:String(v.d),a:+v.a||0,n:String(v.n??''),c:String(v.c||'Sonstiges')}));
function wallet(o=0){const d=at(o),k=ym(d),l=spends(k),b=sum(inMonth('move',d),x=>x.amount),u=sum(l,x=>x.a),left=r2(b-u),days=o===0?last(d.getFullYear(),d.getMonth())-new Date().getDate()+1:0;return {d,k,l,b,u,left,days}}

/* ---------- Andere Bereiche rechnen ---------- */
const REP={'':'Nie','1d':'Jeden Tag','1w':'Jede Woche','2w':'Alle 2 Wochen','1m':'Jeden Monat','3m':'Alle 3 Monate','1y':'Jedes Jahr'};
const UNIT={d:['Tag','Tage'],w:['Woche','Wochen'],m:['Monat','Monate'],y:['Jahr','Jahre']};
const step=(d,n,u,dom)=>u==='d'?plus(d,n):u==='w'?plus(d,7*n):addM(d,u==='y'?12*n:n,dom);
function nextRep(x){let d=pd(x.date),n=parseInt(x.rep),u=x.rep.slice(-1),i=0;do d=step(d,n,u,x.dom);while(diff(d)<=0&&++i<5000);return iso(d)}
const openTasks=()=>of('task').filter(x=>!x.done).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')||(a.time||'99').localeCompare(b.time||'99')||a.name.localeCompare(b.name,'de'));
function bday(x){const t=day0();let y=t.getFullYear(),mk=y=>new Date(y,x.month-1,Math.min(x.day,last(y,x.month-1))),d=mk(y);if(d<t)d=mk(++y);return {d,n:diff(d),age:x.year?y-x.year:null,gift:!!x.g?.[y],y}}
const bdays=()=>of('bday').map(x=>({x,...bday(x)})).sort((a,b)=>a.n-b.n);
/* Vertrag: nächster Kündigungstermin */
function contract(x){const t=day0(),no=+x.notice||0,P=planOf(x.id);let e=pd(x.end);
  if(P)return {s:'end',t:P.e<t?`Abbezahlt seit ${long(P.e)}`:`Letzte Rate am ${long(P.e)}`,o:7e9};
  const frist=no?`mit ${pl(no,'Monat','Monaten')} Frist`:'ohne Frist';
  if(!e)return {s:'open',t:'Laufzeit noch nicht eingetragen',o:9e9};
  if(x.quit)return {s:'quit',t:e<t?`Beendet am ${long(e)}`:`Gekündigt zum ${long(e)}`,o:8e9};
  if(x.ext==='x')return {s:'end',t:e<t?`Beendet am ${long(e)}`:`Endet von selbst am ${long(e)}`,o:7e9};
  const ext=+x.ext||0,dom=e.getDate();let dl=addM(e,-no),i=0;
  if(ext)while(dl<t&&i++<200){e=addM(e,ext,dom);dl=addM(e,-no)}
  if(dl<t)return {s:'free',t:`Jederzeit kündbar, ${frist}`,o:5e9};
  const n=diff(dl);return {s:n<=60?'soon':'run',t:`Kündigen bis ${long(dl)}`,sub:`Läuft bis ${long(e)}`,dl,n,o:n}}
const contracts=()=>of('fix').map(x=>({x,c:contract(x)})).sort((a,b)=>a.c.o-b.c.o||byAmount(a.x,b.x));
const cares=()=>of('care').map(x=>({x,d:pd(x.next)})).sort((a,b)=>(a.d||9e15)-(b.d||9e15));
function habit(x){const t=day0(),on=d=>!!x.done?.[iso(d)],goal=+x.goal||7,wk=m=>[0,1,2,3,4,5,6].filter(i=>on(plus(m,i))).length;
  let streak=0;if(goal===7){let d=on(t)?t:plus(t,-1);while(on(d)&&streak<3000){streak++;d=plus(d,-1)}}
  else{let m=monday(t);if(wk(m)>=goal)streak++;m=plus(m,-7);while(wk(m)>=goal&&streak<500){streak++;m=plus(m,-7)}}
  return {on,goal,week:wk(monday(t)),streak,unit:goal===7?['Tag','Tage']:['Woche','Wochen']}}

/* ---------- Bausteine ---------- */
const hero=(h,p,x='')=>`<div class="in"><h1>${h}</h1>${p?`<p>${p}</p>`:''}${x}</div>`;
const add=(k,t,pre)=>`<button class="add" data-do="new" data-id="${k}" data-v="${esc(JSON.stringify(pre||{}))}">${t}</button>`;
const go=(k,t)=>`<button class="go" data-do="new" data-id="${k}" data-v="{}">${t}</button>`;
const chip=(k,t,pre)=>`<button class="chip" data-do="new" data-id="${k}" data-v="${esc(JSON.stringify(pre||{}))}">${esc(t)}</button>`;
const tick=(a,id,on,label)=>`<button class="tick" data-do="${a}" data-id="${esc(id)}" aria-pressed="${!!on}" aria-label="${esc(label)}">${OK}</button>`;
const row=(x,sub,val='',k='')=>`<button class="row" data-do="edit" data-id="${esc(x.id)}" data-v="${k||x.kind}"><span><b>${esc(x.name)}</b>${sub?`<small>${sub}</small>`:''}</span><span class="val">${val}</span>${CHEV}</button>`;
const none=t=>`<li class="none">${t}</li>`;
const list=(a,e)=>`<ul class="list">${a.map(x=>`<li>${x}</li>`).join('')||none(e)}</ul>`;
const sec=(h,inner,right='',sub='',ic='')=>`<section><div class="head"><h2>${ic?svg(ICON[ic]):''}${h}</h2>${right}</div>${sub?`<p class="sub">${sub}</p>`:''}${inner}</section>`;
const bars=(o,tot)=>{const a=Object.entries(o).sort((x,y)=>y[1]-x[1]),mx=a[0]?.[1]||1;return `<ul class="bars">${a.map(([n,v])=>`<li><div><span>${esc(n)}</span><span>${eur(v)} <span class="sub">${Math.round(v/tot*100)||0} %</span></span></div><i style="width:${v/mx*100}%"></i></li>`).join('')}</ul>`};
const group=(a,k,v)=>a.reduce((o,x)=>(o[k(x)]=(o[k(x)]||0)+v(x),o),{});
const stepper=(o,h,a,lo,hi,extra='')=>`<div class="month"><button data-do="${a}" data-id="-1" aria-label="Voriger Monat" ${o<=lo?'disabled':''}>${BACK}</button><h1>${h}</h1><button data-do="${a}" data-id="1" aria-label="Nächster Monat" ${o>=hi?'disabled':''}>${FWD}</button></div>${extra}`;

/* ---------- Ansichten ---------- */
const V={};
V.finanzen=()=>{const f=flow();
  if(!of('in').length&&!of('fix').length)return {head:hero('Noch nichts eingetragen','Trag zuerst dein Gehalt ein, dann deine Fixkosten. Den Rest rechnet die App aus.'),body:`<section>${add('in','Einnahme eintragen')} ${add('fix','Fixkosten eintragen')}</section>`};
  const B=[['fix','fixkosten','Fixkosten',f.fix],['debt','schulden','Schuldenraten',f.debt],['move','budget',esc(konto2()),f.move],['save','sparziele',esc(title(of('save'),'Sparen')),f.save]].filter(b=>b[3]>0);
  if(f.rest>0)B.push(['rest','kalender','Übrig',f.rest]);
  const up=upcoming(31),wk=sum(up.filter(u=>u.i<7),u=>u.x.amount);
  return {head:`<div class="in"><div class="wide"><div><h1>${f.rest<0?`Im Monat fehlen ${eur(-f.rest)}`:`Im Monat bleiben ${eur(f.rest)} übrig`}</h1><p>${f.rest<0?`Auf das ${esc(konto1())} kommen ${eur(f.in)}, aber ${eur(f.out)} gehen ab.`:`So teilen sich die ${eur(f.in)} auf dem ${esc(konto1())} auf.`}${of('fix').some(x=>x.every>1)?' Seltenere Kosten sind anteilig pro Monat eingerechnet.':''}</p></div>
  <div class="stack">${B.map(b=>`<a class="b-${b[0]}" href="#${b[1]}" style="flex-grow:${Math.max(1,Math.round(b[3]))}"><span>${b[2]}</span><span class="num">${eur(b[3])}</span></a>`).join('')}</div></div></div>`,
  body:`<div class="two">${sec('Nächste Abbuchungen',list(up.slice(0,7).map(u=>`<button class="row day" data-do="edit" data-id="${esc(u.x.id)}" data-v="fix">${when(u.d)}<b>${esc(u.x.name)}</b>${eur(u.x.amount)}</button>`),'Trag bei deinen Fixkosten einen Buchungstag ein, dann erscheinen sie hier.'),'',wk?`In den nächsten 7 Tagen gehen ${eur(wk)} ab.`:'In den nächsten 7 Tagen geht nichts ab.')}
  ${(l=>l.length?sec('Seltene Abbuchungen',list(l.map(u=>`<button class="row day" data-do="edit" data-id="${esc(u.x.id)}" data-v="fix"><span class="when">${u.d.getDate()}. ${MS[u.d.getMonth()]}</span><span><b>${esc(u.x.name)}</b><small>${RH[u.x.every]}</small></span>${eur(u.x.amount)}</button>`)),'','Kosten, die nicht jeden Monat kommen.'):'')([...new Map(upcoming(366).filter(u=>u.x.every>1).reverse().map(u=>[u.x.id,u])).values()].reverse())}
  ${sec('Wohin die Fixkosten gehen',of('fix').length?bars(group(of('fix'),x=>x.cat||'Ohne Kategorie',avg),f.fix):'<p class="none">Noch keine Fixkosten.</p>','','Pro Monat, nach Kategorie.')}</div>`}};

V.budget=()=>{const w=wallet(S.som),l=[...w.l].sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id)),D={};l.forEach(x=>(D[x.d]??=[]).push(x));
  const nm=`${MON[w.d.getMonth()]} ${w.d.getFullYear()}`;
  return {head:`<div class="in">${stepper(S.som,nm,'som',-24,0)}<p class="lead">${w.left<0?'Über dem Budget':'Vom Budget noch da'}</p><p class="num huge">${eur(Math.abs(w.left))}</p><p>${eur(w.u)} von ${eur(w.b)} ausgegeben.${S.som===0&&w.left>0?` Bis zum Monatsende sind das ${eur(w.left/w.days)} pro Tag.`:''}</p><div class="meter"><i class="${w.left<0?'over':''}" style="width:${w.b?Math.min(100,w.u/w.b*100):0}%"></i></div>${S.som===0?go('exp','Ausgabe eintragen'):''}</div>`,
  body:`<div class="two">${sec('Ausgaben',Object.entries(D).map(([d,a])=>`<div style="margin-top:14px"><div class="head"><span class="when ${diff(pd(d))===0?'now':''}">${rel(pd(d))}</span>${eur(sum(a,x=>x.a))}</div>${list(a.map(x=>`<button class="row" data-do="exp" data-id="${esc(x.id)}" data-v="${w.k}"><span><b>${esc(x.n||x.c)}</b>${x.n?`<small>${esc(x.c)}</small>`:''}</span>${eur(x.a)}${CHEV}</button>`))}</div>`).join('')||`<p class="none">In diesem Monat ist noch nichts eingetragen.</p>`)}
  ${sec('Wofür du Geld ausgibst',l.length?bars(group(l,x=>x.c,x=>x.a),w.u):'<p class="none">Sobald du Ausgaben einträgst, siehst du hier die Aufteilung.</p>')}</div>
  <p class="info">Das Budget ist deine monatliche Überweisung auf das ${esc(konto2())}. Du änderst sie unter <a href="#einnahmen">Einnahmen</a>.</p>`}};

V.fixkosten=()=>{const a=of('fix'),F=sum(a,avg),res=sum(a.filter(x=>x.every>1),avg);
  return {head:hero(`${eur(F)} Fixkosten im Monat`,`Das sind ${eur(F*12)} im Jahr, abgebucht vom ${esc(konto1())}.${res?` Leg davon ${eur(res)} im Monat zurück, damit Quartals-, Halbjahres- und Jahreskosten gedeckt sind.`:''}`),
  body:[1,3,6,12].map(e=>{const g=a.filter(x=>x.every===e).sort(byAmount);
    return sec(RH[e],list(g.map(x=>row(x,[esc(x.cat),e>1?`ab ${MON[x.month-1]}`:'',x.day?`am ${x.day}.`:'',e>1?`${eur(avg(x))} im Monat`:'',planOf(x.id)?`${over(x)?'abbezahlt seit':'bis'} ${MON[planOf(x.id).e.getMonth()]} ${planOf(x.id).e.getFullYear()}`:''].filter(Boolean).join(', '),eur(x.amount))),`Nichts eingetragen. ${HINT[e]||''}`)+add('fix','Hinzufügen',{every:e}),g.length?eur(sum(g,x=>x.amount)):'')}).join('')}};

V.einnahmen=()=>{const s=(k,h,t,b)=>{const a=of(k).sort(byAmount);return sec(h,list(a.map(x=>row(x,[RH[x.every],x.every>1?`ab ${MON[x.month-1]}`:'',x.day?`am ${x.day}.`:''].filter(Boolean).join(', '),eur(x.amount))),'Nichts eingetragen.')+add(k,b,k==='move'?{name:'Überweisung '+konto2()}:{}),a.length?eur(sum(a,avg)):'',t)};
  return {head:hero(`${eur(sum(of('in'),avg))} Einnahmen im Monat`,'Schwankt dein Gehalt, trag den Mindestbetrag ein. Dann stimmt die Rechnung auch in schwachen Monaten.'),
  body:s('in','Einnahmen',`Was auf das ${esc(konto1())} kommt.`,'Einnahme hinzufügen')+s('move',`Überweisung auf das ${esc(konto2())}`,'Für Lebensmittel, Freizeit und alles, was nicht fix ist.','Überweisung hinzufügen')+s('save','Sparen und Rücklagen','Was du jeden Monat zur Seite legst.','Sparbetrag hinzufügen')}};

V.kalender=()=>{const o=S.off,d=at(o),m=d.getMonth(),y=d.getFullYear(),n=monthNums(o),L=last(y,m),now=new Date().getDate();
  const g=inMonth('fix',d).sort((a,b)=>(a.day||99)-(b.day||99)||byAmount(a,b));
  const yr=[...Array(12).keys()].map(o=>({o,q:at(o),...monthNums(o)})),mx=Math.max(1,...yr.map(r=>r.fix+r.debt));
  const line=(t,v)=>`<div><dt>${t}</dt><dd>${v}</dd></div>`;
  return {head:`<div class="in">${stepper(o,`${MON[m]} ${y}`,'off',0,11)}
  <dl class="sum">${line('Einnahmen',eur(n.in))}${line('Fixkosten',eur(-n.fix))}${n.debt?line('Schuldenraten',eur(-n.debt)):''}${n.move?line(esc(konto2()),eur(-n.move)):''}${n.save?line(esc(title(of('save'),'Sparen')),eur(-n.save)):''}${line(n.rest<0?'Fehlt in diesem Monat':'Übrig',eur(Math.abs(n.rest)))}</dl></div>`,
  body:`<div class="two">${sec('Abbuchungen',list(g.map(x=>{const t=Math.min(x.day,L),p=o===0&&x.day&&t<now;return `<button class="row day" data-do="edit" data-id="${esc(x.id)}" data-v="fix"><span class="when">${x.day?short(new Date(y,m,t)):'Offen'}</span><span><b>${esc(x.name)}</b>${p?'<small>Schon vorbei</small>':x.every>1?`<small>${RH[x.every]}</small>`:''}</span>${eur(x.amount)}</button>`}),'In diesem Monat geht nichts ab.'))}
  ${sec('Die nächsten 12 Monate',`<div class="year"><div class="yh"><span>Monat</span><span></span><span>Feste Kosten</span><span>Übrig</span></div>${yr.map(r=>`<button data-do="go" data-id="${r.o}" aria-pressed="${r.o===o}"><span>${MS[r.q.getMonth()]} ${String(r.q.getFullYear()).slice(2)}</span><span><i style="width:${(r.fix+r.debt)/mx*100}%"></i></span><span>${eur(r.fix+r.debt)}</span><span class="${r.rest<0?'neg':''}">${eur(r.rest)}</span></button>`).join('')}</div>`)}</div>`}};

V.schulden=()=>{const a=debts().sort((x,y)=>y.known-x.known||x.rest-y.rest),ex=+get('cfg')?.extra||0,p=payoff(a),q=payoff(a,ex),kn=a.filter(x=>x.known&&x.rest>0),miss=a.filter(x=>!x.known),tot=sum(kn,x=>x.rest),f=flow();
  const end=kn.length&&kn.every(x=>q[x.id]!=null)?Math.max(...kn.map(x=>q[x.id])):null,mm=n=>{const d=at(n);return `${MON[d.getMonth()]} ${d.getFullYear()}`};
  const h=!a.length?'Keine Schulden eingetragen':!kn.length?(miss.length?'Trag deine Restschuld ein':'Alles abbezahlt'):end!=null&&!miss.length?`Im ${mm(end)} bist du schuldenfrei`:`${eur(tot)} sind noch offen`;
  const sub=!a.length?'Trag offene Beträge ein, dann rechnet die App aus, wann du fertig bist.':[miss.length?`Bei ${miss.map(x=>esc(x.name)).join(' und ')} fehlt die Restschuld.`:'',end!=null&&!miss.length?`Offen sind noch ${eur(tot)}.`:'',...kn.filter(x=>q[x.id]==null).map(x=>x.rate?`Bei ${esc(x.name)} reicht die Rate nicht aus.`:`${esc(x.name)} hat noch keine Rate.`)].filter(Boolean).join(' ');
  return {head:hero(h,sub),
  tool:kn.length?`<div class="box"><label for="extra">Zusätzlich im Monat tilgen, in Euro</label><input id="extra" inputmode="decimal" autocomplete="off" style="max-width:220px;margin-top:5px" value="${ex?nf.format(ex):''}" placeholder="0,00"><p class="sub">${f.rest>0?`Übrig sind im Monat ${eur(f.rest)}.`:'Im Monat bleibt gerade nichts übrig.'} Der Betrag ist nur eine Rechnung, er ändert deine Übersicht nicht.</p>${f.rest>0&&ex!==f.rest?`<button class="add" data-do="extra" data-id="${f.rest}">Ganzen Rest einsetzen</button>`:''}</div>`:'',
  body:sec('Offene Beträge',`<div class="items">${a.map(x=>{const z=[x.rate?`Rate ${eur(x.rate)} im Monat${x.link?', in den Fixkosten enthalten':!x.P&&pd(x.start)>day0()?` ab ${MON[pd(x.start).getMonth()]} ${pd(x.start).getFullYear()}`:''}`:'Noch keine feste Rate',x.zins?`${x.P?'rund ':''}${n0.format(x.P?Math.round(x.zins*10)/10:x.zins)} % Zinsen`:''].filter(Boolean).join(', ');
    return `<div class="item">${row(x,z,x.known?eur(x.rest):'Offen')}${!x.known?'<p>Trag ein, wie viel noch offen ist. Das steht in deinem Kreditvertrag oder in der App der Bank.</p>':x.rest<=0?'<p>Abbezahlt.</p>':`${x.P?`<span class="track"><i style="width:${x.P.k/x.P.n*100}%"></i></span><p>${x.P.k} von ${x.P.n} Raten gezahlt, die nächste ist am ${long(x.P.next)} dran. Zusammen sind noch ${eur(x.P.open)} an Raten offen, davon ${eur(x.P.open-x.rest)} Zinsen.</p>`:''}<p>${q[x.id]!=null?`Abbezahlt im ${mm(q[x.id])}${ex&&p[x.id]!==q[x.id]?p[x.id]!=null?`, ohne den Zusatz erst im ${mm(p[x.id])}`:', aber nur mit dem Zusatz':''}.`:x.rate?'Mit der jetzigen Rate wird der Betrag nicht kleiner.':'Trag eine Rate ein oder rechne oben mit einem Zusatzbetrag, dann siehst du, wann du fertig bist.'}</p>`}${x.note?`<p>${esc(x.note)}</p>`:''}${x.known&&x.rest>0&&!x.P?`<div class="btns"><button class="chip" data-do="edit" data-id="${esc(x.id)}" data-v="pay">Zahlung eintragen</button></div>`:''}</div>`}).join('')||'<p class="none">Nichts eingetragen.</p>'}</div>${add('debt','Schulden hinzufügen')}`)}};

V.sparziele=()=>{const a=of('pot').map(x=>({...x,have:+x.have||0,target:+x.target||0,rate:+x.rate||0})),s=flow().save,pl_=sum(a.filter(x=>x.have<x.target),x=>x.rate);
  return {head:hero(a.length?`${eur(sum(a,x=>x.have))} für deine Ziele gespart`:'Worauf möchtest du sparen?',a.length?`${eur(s)} legst du im Monat zur Seite. ${pl_>s?`Verplant sind ${eur(pl_)}, das ist zu viel.`:`Davon sind ${eur(pl_)} für Ziele verplant.`}`:`Du legst im Monat ${eur(s)} zur Seite. Verteile sie auf Ziele, dann siehst du, wann du sie erreichst.`),
  body:sec('Sparziele',`<div class="items">${a.map(x=>{const left=x.target-x.have,m=x.rate?Math.ceil(left/x.rate-1e-9):0,d=m&&at(m);return `<div class="item">${row(x,`${eur(x.have)} von ${eur(x.target)}`,`${Math.min(100,Math.floor(x.have/x.target*100))||0} %`)}<span class="track"><i style="width:${Math.min(100,x.have/x.target*100)}%"></i></span><p>${left<=0?'Geschafft, das Ziel ist erreicht.':x.rate?`Mit ${eur(x.rate)} im Monat erreichst du es im ${MON[d.getMonth()]} ${d.getFullYear()}.`:`Es fehlen noch ${eur(left)}.`}</p>${left>0?`<div class="btns"><button class="chip" data-do="edit" data-id="${esc(x.id)}" data-v="dep">Einzahlen</button></div>`:''}</div>`}).join('')||'<p class="none">Noch kein Sparziel. Ein guter Anfang ist ein Notgroschen von drei Monatsausgaben.</p>'}</div>${add('pot','Sparziel hinzufügen')}${a.length?'':`<div class="chips">${chip('pot','Notgroschen',{name:'Notgroschen',target:r2(3*(flow().fix+flow().debt+flow().move))})}${chip('pot','Urlaub',{name:'Urlaub'})}${chip('pot','Neues Handy',{name:'Neues Handy'})}</div>`}`)}};

const AISLE=[['Obst und Gemüse',/apfel|äpfel|banane|tomate|gurke|kartoffel|zwiebel|salat|paprika|möhre|karotte|obst|gemüse|beere|zitrone|orange|knoblauch|avocado|brokkoli|pilz|champignon|traube|birne|zucchini/i],['Brot und Backwaren',/brot|brötchen|toast|croissant|kuchen|baguette/i],['Kühlregal',/milch|käse|joghurt|quark|butter|sahne|eier|\bei\b|wurst|schinken|fleisch|hähnchen|hack|fisch|lachs|tofu|skyr|mozzarella|speck/i],['Tiefkühl',/tiefkühl|\btk\b|pizza|eis\b|pommes/i],['Vorrat',/nudel|spaghetti|pasta|reis|mehl|zucker|salz|öl|essig|dose|bohne|linse|müsli|haferflocke|honig|marmelade|ketchup|senf|gewürz|soße|sauce|passierte|schokolade|chips|keks|nüsse|tee\b|kaffee/i],['Getränke',/wasser|saft|cola|bier|wein|limo|energy|getränk/i],['Drogerie',/zahn|shampoo|dusch|seife|deo|creme|rasier|windel|taschentuch|taschentücher|toilettenpapier|klopapier|kosmetik/i],['Haushalt',/spül|wasch|putz|müllbeutel|küchenrolle|schwamm|batterie|alufolie|backpapier|reiniger/i]];
const aisle=n=>/toast|knäcke/i.test(n)?'Brot und Backwaren':/spül|wasch|reiniger/i.test(n)?'Haushalt':/zahn/i.test(n)?'Drogerie':AISLE.find(a=>a[1].test(n))?.[0]||'Sonstiges';
const STD=['Milch','Brot','Eier','Butter','Käse','Joghurt','Äpfel','Bananen','Tomaten','Gurke','Kartoffeln','Zwiebeln','Nudeln','Reis','Hähnchen','Wasser','Kaffee','Toilettenpapier','Spülmittel','Zahnpasta'];
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
async function shop(names){let n=0;for(const s of names){const nm=s.trim().slice(0,80);if(!nm)continue;const x=of('shop').find(i=>same(i.name,nm));if(x&&x.on&&!x.done)continue;n++;if(x)await patch(x.id,{on:true,done:false});else await make({kind:'shop',name:nm,on:true,done:false,n:0})}return n}
V.einkauf=()=>{const a=of('shop').filter(x=>x.on),o=a.filter(x=>!x.done),dn=a.filter(x=>x.done),G={};o.forEach(x=>(G[x.grp||aisle(x.name)]??=[]).push(x));
  const ord=[...AISLE.map(x=>x[0]),'Sonstiges'],ks=Object.keys(G).sort((x,y)=>ord.indexOf(x)-ord.indexOf(y));
  const old=of('shop').filter(x=>!x.on).sort((x,y)=>(y.n||0)-(x.n||0)).map(x=>x.name),ch=[...old,...STD.filter(s=>!of('shop').some(x=>same(x.name,s)))].slice(0,24);
  const line=x=>`${tick('buy',x.id,x.done,(x.done?'Zurück auf die Liste: ':'Im Wagen: ')+x.name)}${row(x,'',esc(x.qty||''))}`;
  return {head:hero(o.length?`${o.length} Artikel fehlen noch`.replace(/^1 Artikel fehlen/,'1 Artikel fehlt'):a.length?'Alles im Wagen':'Die Liste ist leer',o.length?'Sortiert nach Abteilung, damit du im Laden nicht hin und her läufst.':a.length?'Schließ den Einkauf ab, dann ist die Liste bereit für das nächste Mal.':'Schreib auf, was fehlt, oder tippe unten auf einen Vorschlag.'),
  tool:`<form data-form="shop"><input id="q-shop" aria-label="Neuer Artikel" placeholder="Milch, Brot, Eier" autocomplete="off" maxlength="300" enterkeyhint="done"><button class="go">Auf die Liste</button></form>`,
  body:ks.map(k=>sec(k,list(G[k].sort((x,y)=>x.name.localeCompare(y.name,'de')).map(line)))).join('')+(dn.length?sec('Im Wagen',`<div class="done">${list(dn.map(line))}</div><button class="add" data-do="shopdone" data-id="">Einkauf abschließen</button>`):'')+(ch.length?sec('Vorschläge',`<div class="chips">${ch.map(c=>`<button class="chip" data-do="want" data-id="${esc(c)}">${esc(c)}</button>`).join('')}</div>`,'','Was du öfter kaufst, rückt nach vorn.'):'')}};
V.essensplan=()=>{const d=get('essensplan')?.days||{},t=new Date().getDay(),W7=[1,2,3,4,5,6,0],n=W7.filter(i=>d[i]?.name).length,ing=W7.flatMap(i=>d[i]?.name?String(d[i].ing||'').split(/[,\n]/):[]).filter(s=>s.trim()).length;
  return {head:hero(d[t]?.name?`Heute gibt es ${esc(d[t].name)}`:n?'Für heute ist nichts geplant':'Was gibt es diese Woche?',n?`${pl(n,'Tag ist','Tage sind')} geplant.`:'Plan die Woche einmal durch. Die Zutaten kommen mit einem Tipp auf die Einkaufsliste.'),
  body:sec('Diese Woche',`<ul class="list">${W7.map(i=>`<li><button class="row day" data-do="meal" data-id="${i}"><span class="when ${i===t?'now':''}">${WDL[i]}</span><span>${d[i]?.name?`<b>${esc(d[i].name)}</b>${d[i].ing?`<small>${esc(d[i].ing)}</small>`:''}`:'<span class="when">Noch offen</span>'}</span>${CHEV}</button></li>`).join('')}</ul>
  <div class="btns">${ing?`<button class="chip go" data-do="mealshop" data-id="">Zutaten auf die Einkaufsliste</button>`:''}${n?'<button class="chip" data-do="mealclear" data-id="">Woche leeren</button>':''}</div>`)}};

V.geburtstage=()=>{const a=bdays(),b=a[0];
  return {head:hero(b?(b.n===0?`Heute hat ${esc(b.x.name)} Geburtstag`:`${esc(b.x.name)} hat ${inT(b.n)} Geburtstag`):'Wen möchtest du nicht vergessen?',b?`Am ${long(b.d)}${b.age?`, wird ${b.age}`:''}.`:'Trag Familie und Freunde ein. Zwei Wochen vorher erscheint der Geburtstag auf der Startseite.'),
  body:sec('Als Nächstes',`<div class="items">${a.map(({x,d,n,age,gift,y})=>`<div class="item">${row(x,[short(d),age?`wird ${age}`:''].filter(Boolean).join(', '),n===0?'Heute':n===1?'Morgen':`${n} Tage`)}${x.ideas?`<p>Ideen: ${esc(x.ideas)}</p>`:''}${n<=60||gift?`<div class="btns"><button class="chip" data-do="gift" data-id="${esc(x.id)}" data-v="${y}" aria-pressed="${gift}">${gift?'Geschenk ist besorgt':'Geschenk besorgt?'}</button></div>`:''}</div>`).join('')||'<p class="none">Noch kein Geburtstag eingetragen.</p>'}</div>${add('bday','Geburtstag hinzufügen')}`)}};

V.vertraege=()=>{const a=contracts(),n=a.find(x=>x.c.dl),op=a.filter(x=>x.c.s==='open').length;
  return {head:hero(n?`${esc(n.x.name)}: Frist ${inT(n.c.n)}`:op?'Trag deine Laufzeiten ein':a.length?'Keine Frist steht an':'Noch keine Verträge',n?`Kündige bis zum ${long(n.c.dl)}, wenn du wechseln oder neu verhandeln willst.`:op?`Bei ${pl(op,'Vertrag fehlt','Verträgen fehlt')} das Laufzeitende. Du findest es in der Vertragsbestätigung oder im Kundenkonto.`:'30 Tage vor einer Frist erscheint der Vertrag auf der Startseite.'),
  body:sec('Deine Verträge',list(a.map(({x,c})=>row(x,`<span class="${c.s==='soon'?'neg':''}">${c.t}</span>${c.sub?`<br>${c.sub}`:''}${x.cnote?`<br>${esc(x.cnote)}`:''}`,eur(x.amount),'con')),'Verträge kommen aus deinen Fixkosten.')+add('fix','Vertrag hinzufügen'),'','Die Liste kommt aus deinen Fixkosten. Neue Verträge zählen dort automatisch mit.')
  +`<p class="info">Handy- und Internetverträge kannst du nach der Mindestlaufzeit jederzeit mit einem Monat Frist kündigen. Wähle dafür „Läuft unbefristet weiter“.</p>`}};

function noteCards(){const q=S.q.trim().toLowerCase(),a=of('note').filter(x=>!q||(x.name+' '+(x.text||'')).toLowerCase().includes(q)).sort((x,y)=>!!y.pin-!!x.pin||(y.upd||0)-(x.upd||0));
  return `<div class="notes">${a.map(x=>`<button data-do="edit" data-id="${esc(x.id)}" data-v="note"><b>${esc(x.name||'Ohne Titel')}</b>${x.text?`<span>${esc(x.text)}</span>`:''}<small>${x.pin?'Angepinnt, ':''}${x.upd?long(new Date(x.upd)):''}</small></button>`).join('')}</div>${a.length?'':`<p class="none">${q?'Keine Notiz passt zu deiner Suche.':'Noch keine Notiz.'}</p>`}`}
V.notizen=()=>{const n=of('note').length;return {head:hero(n?pl(n,'Notiz','Notizen'):'Schreib dir etwas auf','Für alles, was du schnell festhalten willst. Passwörter gehören besser in einen Passwortmanager.',go('note','Neue Notiz')),
  tool:n>3||S.q?`<div class="box"><input id="q-note" type="search" aria-label="Notizen durchsuchen" placeholder="Suchen" autocomplete="off"></div>`:'',body:noteCards()}};

const CARE=[['TÜV',24,'m'],['Zahnarzt',6,'m'],['Rauchmelder testen',1,'y'],['Kühlschrank reinigen',3,'m'],['Bettwäsche wechseln',2,'w'],['Waschmaschine reinigen',3,'m'],['Reisepass oder Ausweis',0,'y'],['Garantie',0,'y']];
const everyText=x=>+x.n===1?{d:'Jeden Tag',w:'Jede Woche',m:'Jeden Monat',y:'Jedes Jahr'}[x.u]:`Alle ${x.n} ${UNIT[x.u][1]}`;

/* ---------- Zeichnen ---------- */
const tab=()=>V[location.hash.slice(1)]?location.hash.slice(1):'start';
const prev={};
function set(id,html){if(prev[id]===html)return;const box=$(id),f=document.activeElement,s=f&&box.contains(f)&&f.dataset?.do?{...f.dataset}:null;prev[id]=html;box.innerHTML=html;
  if(s)[...box.querySelectorAll('[data-do]')].find(n=>n.dataset.do===s.do&&n.dataset.id===s.id&&n.dataset.v===s.v)?.focus({preventScroll:true})}
function draw(){const k=tab(),a=AREA[k],top=UNTER[a]||a;
  document.querySelectorAll('nav a').forEach(n=>n.hash==='#'+(TABS[top]?.[0]?.[0]||top)?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
  set('wo',k==='steuern'&&S.steuer?`<button data-do="steuer" data-id="">${CL}Steuern</button>`:UNTER[a]?`<a href="#${UNTER[a]}">${CL}${WO[UNTER[a]]}</a>`:WO[a]);status();
  if(!docs){if($('wait')&&note)$('wait').textContent=note;return}
  const v=V[k](),t=TABS[a]||[];
  set('head',v.head);set('sub',t.length?`<div class="in tabs">${t.map(([h,n])=>`<a href="#${h}" ${h===k?'aria-current="page"':''}>${typeof n==='function'?n():n}</a>`).join('')}</div>`:'');
  set('tool',v.tool||'');set('body',v.body);
  for(const [i,n] of [['q-note','q'],['q-know','k'],['q-anote','aq']])if($(i)&&$(i).value!==S[n])$(i).value=S[n]}
function edges(){const p=document.querySelector('.tabs');if(p){p.classList.toggle('l',p.scrollLeft>4);p.classList.toggle('r',p.scrollLeft+p.clientWidth<p.scrollWidth-4)}}
function route(){Object.assign(S,{day:'',list:'',all:false,anote:'',steuer:''});draw();scrollTo(0,0);const a=document.querySelector('.tabs [aria-current]');if(a){const p=a.parentElement;p.scrollLeft=a.offsetLeft-p.offsetLeft-(p.clientWidth-a.offsetWidth)/2}edges()}

/* ---------- Eingabemasken ---------- */
const opt=o=>Object.entries(o);
const mOpt=MON.map((m,i)=>[i+1,m]), dOpt=(z)=>[...(z?[[0,'Offen']]:[]),...[...Array(31).keys()].map(i=>[i+1,`${i+1}.`])];
const AM=['amount','Betrag je Buchung in Euro','money',{large:1,req:'Trag einen Betrag ein, zum Beispiel 49,90.'}], NM=['name','Name','text',{req:'Gib dem Eintrag einen Namen.'}];
const RHY=['every','Rhythmus','seg',{o:opt(RH),num:1,def:1}], DAY=['day','Buchungstag','sel',{o:dOpt(1),num:1,def:0,half:1}], MONTH=['month','Erster Monat','sel',{o:mOpt,num:1,def:()=>new Date().getMonth()+1,half:1,show:v=>+v.every>1}];
const F={
  in:['Einnahme',[AM,NM,RHY,DAY,MONTH]], move:['Überweisung',[AM,NM,RHY,DAY,MONTH]], save:['Sparbetrag',[AM,NM,RHY,DAY,MONTH]],
  fix:['Fixkosten',[AM,NM,['cat','Kategorie','text',{dl:()=>[...new Set([...of('fix').map(i=>i.cat).filter(Boolean),...FIXCAT])]}],RHY,DAY,MONTH]],
  con:['Vertrag',[['end','Laufzeit endet am','date'],['notice','Kündigungsfrist','sel',{o:[[0,'Keine'],[1,'1 Monat'],[2,'2 Monate'],[3,'3 Monate'],[6,'6 Monate']],num:1,def:1}],['ext','Danach','sel',{o:[['0','Läuft unbefristet weiter'],['1','Verlängert sich um 1 Monat'],['6','Verlängert sich um 6 Monate'],['12','Verlängert sich um 1 Jahr'],['x','Endet von selbst']],def:'0'}],['quit','Schon gekündigt','check'],['cnote','Notiz','area']],{nodel:1,hint:'Preis und Name änderst du in der Finanzplanung unter Fixkosten.',ok:x=>`${x.name}: Laufzeit gespeichert`}],
  debt:['Schulden',[NM,['plan','Kredit mit festem Ratenplan','check'],['rest','Noch offen in Euro','money',{large:1,empty:1,ph:'Leer lassen, wenn du es nicht weißt',show:v=>!v.plan}],['amount','Kreditbetrag in Euro','money',{large:1,show:v=>v.plan,req:'Trag den Kreditbetrag ein, zum Beispiel 5.000.'}],['fix','Rate','sel',{o:()=>[['','Kommt zu den Fixkosten dazu'],...of('fix').map(x=>[x.id,`Schon in den Fixkosten: ${x.name}`])],def:''}],['rate','Rate im Monat in Euro','money',{empty:1,half:1,show:v=>!v.fix}],['zins','Zinsen in % pro Jahr','money',{empty:1,half:1,ph:'0',show:v=>!v.plan}],['cnt','Anzahl der Raten','int',{half:1,ph:'48',show:v=>v.plan}],['start','Erste Rate am','date',{half:1,show:v=>v.plan||!v.fix}],['note','Notiz','area']],{fix:v=>{
    if(!v.plan){delete v.amount;return}
    const f=get(v.fix),r=f?f.amount/f.every:v.rate;
    if(!v.start)return ['Trag ein, wann die erste Rate fällig ist.','start'];
    if(!v.cnt)return ['Trag ein, wie viele Raten es insgesamt sind.','cnt'];
    if(!r)return ['Trag die monatliche Rate ein.','rate'];
    if(r*v.cnt<v.amount-1)return ['Die Raten ergeben zusammen weniger als den Kreditbetrag. Prüf bitte Rate und Anzahl.','cnt'];
    const P=schedule(v,r);v.rest=r2(P.rest);v.zins=r2(P.z*1200)}}],
  pay:['Zahlung',[['amount','Gezahlter Betrag in Euro','money',{large:1,req:'Trag den Betrag ein, den du gezahlt hast.'}]],{nodel:1,pre:x=>{const d=debts().find(i=>i.id===x.id);return {amount:d.rate?r2(Math.min(d.rate,d.rest)):''}},save:(x,v)=>change(x.id,{rest:r2(Math.max(0,(+x.rest||0)-v.amount)),paid:ym(day0())},`${nf.format(v.amount)} € bei ${x.name} abgezogen`)}],
  pot:['Sparziel',[NM,['target','Zielbetrag in Euro','money',{large:1,req:'Trag ein, wie viel du sparen willst.'}],['have','Schon gespart in Euro','money',{empty:1,half:1,z:1}],['rate','Im Monat in Euro','money',{empty:1,half:1,z:1}]]],
  dep:['Einzahlung',[['amount','Betrag in Euro','money',{large:1,req:'Trag einen Betrag ein.'}]],{nodel:1,pre:x=>({amount:+x.rate||''}),save:(x,v)=>change(x.id,{have:r2((+x.have||0)+v.amount)},`${nf.format(v.amount)} € für ${x.name} eingezahlt`)}],
  shop:['Artikel',[NM,['qty','Menge','text',{half:1,ph:'2 Stück',max:20}],['grp','Abteilung','sel',{half:1,o:()=>[['','Automatisch'],...AISLE.map(a=>[a[0],a[0]])],def:''}]]],
  meal:['Essen',[['name','Was gibt es?','text',{req:'Trag ein Gericht ein.'}],['ing','Zutaten, mit Komma getrennt','area',{ph:'Nudeln, Tomaten, Käse'}]]],
  habit:['Gewohnheit',[NM,['goal','Wie oft pro Woche?','seg',{o:[1,2,3,4,5,6,7].map(i=>[i,i]),num:1,def:7}]]],
  goal:['Ziel',[['name','Was willst du schaffen?','text',{req:'Gib dem Ziel einen Namen.'}],['now','Stand jetzt','money',{empty:1,half:1,z:1}],['to','Ziel','money',{half:1,req:'Trag eine Zahl als Ziel ein.'}],['unit','Einheit','text',{half:1,ph:'Bücher',max:20}],['by','Bis wann?','date',{half:1}]]],
  bday:['Geburtstag',[NM,['day','Tag','sel',{o:dOpt(0),num:1,def:()=>new Date().getDate(),half:1}],['month','Monat','sel',{o:mOpt,num:1,def:()=>new Date().getMonth()+1,half:1}],['year','Geburtsjahr, wenn bekannt','year'],['ideas','Geschenkideen','area']]],
  note:['Notiz',[['name','Titel','text'],['text','Text','area',{tall:1}],['pin','Oben anpinnen','check']],{fix:v=>{if(!v.name&&!v.text)return 'Schreib etwas auf, bevor du speicherst.';v.upd=Date.now()}}],
  care:['Eintrag',[NM,['next','Nächster Termin','date',{req:'Trag den nächsten Termin ein.'}],['n','Danach alle','int',{half:1,ph:'0 = einmalig'}],['u','Einheit','sel',{half:1,o:opt(UNIT).map(([k,v])=>[k,v[1]]),def:'m'}],['note','Notiz','area']]],
  exp:['Ausgabe',[['amount','Betrag in Euro','money',{large:1,req:'Trag einen Betrag ein, zum Beispiel 12,50.'}],['c','Kategorie','sel',{o:EXPCAT.map(c=>[c,c]),def:'Lebensmittel'}],['n','Wofür?','text',{ph:'Wocheneinkauf',half:1}],['d','Datum','date',{half:1,def:()=>iso(day0()),req:'Wähle ein Datum.'}]]]
};
const val=x=>typeof x==='function'?x():x;
let E_=null; /* offene Eingabe: {k,x,id,save,del} */
function control([k,label,type,o={}]){const id='f-'+k,c=[o.half&&'half',o.large&&'large',o.tall&&'tall'].filter(Boolean).join(' '),ph=o.ph?` placeholder="${esc(o.ph)}"`:'';
  if(type==='seg')return `<fieldset data-f="${k}"><legend>${label}</legend><div class="seg">${o.o.map(([v,t])=>`<label><input type="radio" name="${id}" id="${id}-${v}" value="${v}">${t}</label>`).join('')}</div></fieldset>`;
  if(type==='anh')return anhFeld(o);
  if(type==='check')return `<label class="check" data-f="${k}"><input type="checkbox" id="${id}">${label}</label>`;
  const inner=type==='sel'?`<select id="${id}">${val(o.o).map(([v,t])=>`<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`
    :type==='area'?`<textarea id="${id}" maxlength="20000"${ph}></textarea>`
    :type==='money'?`<input id="${id}" inputmode="decimal" autocomplete="off"${ph||' placeholder="0,00"'}>`
    :type==='int'||type==='year'?`<input id="${id}" inputmode="numeric" autocomplete="off" maxlength="4"${ph}>`
    :type==='date'||type==='time'?`<input id="${id}" type="${type}">`
    :`<input id="${id}" autocomplete="off" maxlength="${o.max||60}"${ph}${o.dl?` list="${id}-l"`:''}>${o.dl?`<datalist id="${id}-l">${o.dl().map(c=>`<option value="${esc(c)}">`).join('')}</datalist>`:''}`;
  return `<label class="${c}" data-f="${k}">${label}${inner}</label>`}
const read=([k,,t])=>t==='seg'?form.querySelector(`[name="f-${k}"]:checked`)?.value??'':t==='check'?$('f-'+k).checked:t==='anh'?copy(E_.anh||[]):$('f-'+k).value;
const write=([k,,t,o={}],v)=>{if(t==='seg'){const r=$(`f-${k}-${v}`);if(r)r.checked=true}else if(t==='check')$('f-'+k).checked=!!v;else if(t==='anh')anhSetzen(v);
  else if(t==='money')$('f-'+k).value=v===''||v==null||(o.z&&!+v)?'':typeof v==='number'?(o.plain||k==='now'||k==='to'||k==='zins'?n0.format(v):nf.format(v)):v;else $('f-'+k).value=v??''};
const vals=()=>Object.fromEntries(F[E_.k][1].map(f=>[f[0],read(f)]));
const sync=()=>{const v=vals();for(const [k,,,o={}] of F[E_.k][1])if(o.show)form.querySelector(`[data-f="${k}"]`).hidden=!o.show(v);F[E_.k][2]?.sync?.(v)};
const unfold=()=>{form.classList.remove('kurz');form.querySelector('[data-x=more]')?.remove()};
function open(k,x={},more={},draft){const [t,fs,o={}]=F[k];E_={k,x,id:x.id||null,...more};
  const isNew=!x.id&&!more.del,head=more.title||o.title||(k==='con'?x.name:k==='pay'?`Zahlung an ${x.name}`:k==='dep'?`Für ${x.name} einzahlen`:isNew?`${t} eintragen`:`${t} ändern`);
  form.innerHTML=`<h2 id="f-title">${esc(head)}</h2>${fs.map(control).join('')}${fs.some(f=>f[3]?.more)?'<button type="button" class="more" data-x="more">Mehr Angaben</button>':''}${o.hint?`<p class="hint">${o.hint}</p>`:''}<p class="err" id="f-err" role="alert" hidden></p><div class="act"><button type="submit" class="go">Speichern</button><button type="button" data-x="cancel">Abbrechen</button>${isNew||o.nodel?'':'<button type="button" class="del" data-x="del">Löschen</button>'}</div>`;
  const base={...x,...(o.pre?o.pre(x):{}),...draft};
  for(const f of fs)write(f,base[f[0]]??(isNew||k==='con'?val(f[3]?.def):f[3]?.def!==undefined&&typeof f[3].def!=='function'?f[3].def:undefined));
  form.className='kurz';for(const f of fs)if(f[3]?.more){form.querySelector(`[data-f="${f[0]}"]`).classList.add('extra');if((base[f[0]]||'')!==(val(f[3].def)||''))unfold()}
  if(draft)unfold();sync();dlg.showModal();dlg.scrollTop=0;
  if(isNew||o.pre){const f=$('f-'+(fs.find(f=>!base[f[0]]&&f[2]!=='seg')||fs[0])[0]);if(f&&f.type!=='date')f.focus()}else document.activeElement?.blur()}
const fail=(t,k)=>{if($('f-'+k)?.closest('.extra'))unfold();$('f-err').textContent=t;$('f-err').hidden=false;$('f-'+k)?.focus()};
form.addEventListener('change',()=>E_&&sync());
form.addEventListener('input',()=>{const e=$('f-err');if(e)e.hidden=true});
form.addEventListener('submit',async ev=>{ev.preventDefault();const {k,x,id}=E_,[t,fs,o={}]=F[k],v=vals(),d={};
  for(const [n,label,ty,q={}] of fs){let y=v[n];if(typeof y==='string')y=y.trim();
    if(q.show&&!q.show(v)){if(ty==='money')d[n]=0;else if(q.num)d[n]=+y;continue}
    if(ty==='money'){if(y===''&&q.empty)y=n==='rest'?'':0;else{y=parse(y);if(!(y>=0)||(q.req&&!y))return fail(q.req||'Hier passt nur eine Zahl, zum Beispiel 49,90.',n)}}
    else if(ty==='int'){y=y===''?0:/^\d+$/.test(y)?+y:NaN;if(isNaN(y))return fail('Hier passt nur eine ganze Zahl.',n)}
    else if(ty==='year'){if(y&&!(/^\d{4}$/.test(y)&&+y>1900&&+y<=new Date().getFullYear()))return fail('Das Geburtsjahr hat vier Ziffern, zum Beispiel 1998.',n);y=+y||0}
    else if(q.num)y=+y;
    if(q.req&&(y===''||y==null))return fail(q.req,n);
    d[n]=y}
  const bad=o.fix?.(d);if(bad)return Array.isArray(bad)?fail(...bad):fail(bad,fs[0][0]);
  if(!col)return fail('Der Speicher ist gerade nicht bereit. Deine Eingabe bleibt hier stehen.');
  if(E_.hold){const E=E_,go=form.querySelector('.act .go'),b=form.querySelectorAll('.act button,.scan button');E.busy=true;b.forEach(x=>x.disabled=true);go.textContent='Speichert …';const t=await E.hold(d);E.busy=false;if(E_!==E)return;
    if(!t)return dlg.close();b.forEach(x=>x.disabled=false);go.textContent='Speichern';return fail(t)}
  const E=E_;dlg.close();
  if(E.save)return E.save(d);if(o.save)return o.save(x,d);
  const nm=d.name||x.name||t;
  /* nur geänderte Felder schreiben, damit Änderungen aus einem anderen Fenster bleiben */
  if(id){const p=Object.fromEntries(Object.entries(d).filter(([n,y])=>JSON.stringify(y)!==JSON.stringify(x[n])));if(Object.keys(p).some(n=>n!=='upd'))change(id,p,o.ok?o.ok(x):`${nm} geändert`)}
  else{const nid=await make({kind:k,...EXTRA[k]?.(x),...d});if(nid)toast(`${nm} eingetragen`,()=>kill(nid))}});
form.addEventListener('click',e=>{const a=e.target.closest('[data-x]')?.dataset.x;if(!a)return;if(a==='more'){unfold();return}const E=E_;dlg.close();
  if(a==='del')E.del?E.del():remove(E.id,`${E.x.name||F[E.k][0]} gelöscht`)});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!form.querySelector('textarea'))dlg.close()});
dlg.addEventListener('close',()=>{const ids=E_?.ids;E_=null;if(ids?.size)setTimeout(()=>frei([...ids]),9000)});
dlg.addEventListener('cancel',e=>{if(E_?.busy)e.preventDefault()});

/* ---------- Aktionen ---------- */
let tt=0,undo=null;
function toast(t,u,l='Rückgängig',ms=7000){$('toast').firstElementChild.textContent=t;undo=u;$('toast').lastElementChild.textContent=l;$('toast').lastElementChild.hidden=!u;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,ms)}
$('toast').lastElementChild.addEventListener('click',()=>{$('toast').hidden=true;undo?.()});
const saveExp=(old,k)=>async v=>{const id=old?.id||fresh(),nk=v.d.slice(0,7),e={d:v.d,a:v.amount,n:v.n,c:v.c};
  if(old&&k!==nk&&!await patch(spendId(k),{e:{[id]:null}}))return;
  if(await merge(spendId(nk),{kind:'spend'},{e:{[id]:e}}))toast(`${nf.format(v.amount)} € eingetragen`,async()=>{await patch(spendId(nk),{e:{[id]:null}});if(old)await merge(spendId(k),{kind:'spend'},{e:{[id]:{d:old.d,a:old.a,n:old.n,c:old.c}}})})};
const DO={
  new(k,v){const p=JSON.parse(v||'{}');k==='exp'?open('exp',{},{save:saveExp()}):open(k,p)},
  exp(id,k){const x=spends(k).find(i=>i.id===id);if(x)open('exp',{...x,amount:x.a,id:null},{save:saveExp(x,k),title:'Ausgabe ändern',del:async()=>{if(await patch(spendId(k),{e:{[id]:null}}))toast('Ausgabe gelöscht',()=>patch(spendId(k),{e:{[id]:{d:x.d,a:x.a,n:x.n,c:x.c}}}))}})},
  off(d){S.off=Math.min(11,Math.max(0,S.off+ +d));draw()}, go(o){S.off=+o;draw();scrollTo({top:0})}, som(d){S.som=Math.min(0,Math.max(-24,S.som+ +d));draw()},
  extra(v){merge('cfg',{kind:'cfg'},{extra:+v})},
  buy(id){const x=get(id);if(x)patch(id,{done:!x.done})},
  want(n){shop([n])},
  async shopdone(){const a=of('shop').filter(x=>x.on&&x.done);await Promise.all(a.map(x=>patch(x.id,{on:false,done:false,n:(x.n||0)+1})));toast('Einkauf abgeschlossen',()=>a.forEach(x=>patch(x.id,{on:true,done:true,n:x.n||0})))},
  meal(i){const d=get('essensplan')?.days?.[i],w=v=>merge('essensplan',{kind:'meals'},{days:{[i]:v}});open('meal',{name:d?.name||'',ing:d?.ing||''},{title:`Essen am ${WDL[i]}`,save:async v=>{if(await w(v))toast(`${WDL[i]}: ${v.name}`)},del:d?.name?async()=>{if(await w({name:'',ing:''}))toast(`${WDL[i]} ist wieder frei`,()=>w(d))}:null})},
  async mealshop(){const d=get('essensplan')?.days||{},n=await shop([...new Set(Object.values(d).filter(x=>x?.name).flatMap(x=>String(x.ing||'').split(/[,\n]/)).map(s=>s.trim()).filter(Boolean))]);toast(n?`${n} Zutaten auf der Einkaufsliste`.replace(/^1 Zutaten/,'1 Zutat'):'Alle Zutaten stehen schon auf der Liste')},
  async mealclear(){const old=raw.get('essensplan');if(await kill('essensplan'))toast('Woche geleert',()=>put('essensplan',old))},
  habit(id,d){const x=get(id);if(x)patch(id,{done:{[d]:!x.done?.[d]}})},
  bump(id,n){const x=get(id);if(x)patch(id,{now:Math.max(0,r2((+x.now||0)+ +n))})},
  gift(id,y){const x=get(id);if(x)patch(id,{g:{[y]:!x.g?.[y]}})}
};
$('app').addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b.dataset.id,b.dataset.v)});
$('app').addEventListener('submit',async e=>{const k=e.target.dataset.form;if(!k)return;e.preventDefault();
  const i=$('q-'+k),t=i.value.trim();if(!t)return i.focus();if(!col)return toast('Der Speicher ist gerade nicht bereit.');i.value='';i.focus();
  if(k==='shop')return shop(t.split(','));
  const w=$('q-when')?.value,d=w?iso(plus(day0(),+w)):'';
  if(!await make(k==='task'?{kind:k,name:t,date:d,time:'',rep:'',note:'',prio:'',cat:S.cat||'',dom:d?+d.slice(8):0,done:false}:{kind:k,name:t,...EXTRA.li({list:S.list})})&&!i.value)i.value=t});
$('app').addEventListener('input',e=>{if(e.target.id==='q-note'){S.q=e.target.value;set('body',noteCards())}else if(e.target.id==='q-know'){S.k=e.target.value;set('body',knowList())}else if(e.target.id==='q-anote'){S.aq=e.target.value;set('body',anoteCards())}});
$('app').addEventListener('change',e=>{if(e.target.id==='restore'){const f=e.target.files[0];e.target.value='';if(f)restore(f);return}if(e.target.id==='extra'){const v=e.target.value.trim()===''?0:parse(e.target.value);if(v>=0)merge('cfg',{kind:'cfg'},{extra:v});else toast('Hier passt nur eine Zahl, zum Beispiel 100.')}});
addEventListener('hashchange',route);addEventListener('resize',edges);
$('sub').addEventListener('scroll',edges,true);
/* Reiter noch einmal antippen führt an den Anfang zurück */
document.addEventListener('click',e=>{const a=e.target.closest('nav a,#sub a');if(a&&a.hash===location.hash)route()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){behalten();if(neueFassung&&!dlg.open&&!view.open&&!ops.size)location.reload()}else{wakes.forEach(f=>f());draw();nachsehen()}});
addEventListener('pagehide',()=>behalten());

/*TEILE*/
$('nav').innerHTML=`<div>${NAV.map(k=>`<a href="#${TABS[k][0]?.[0]||k}">${svg(ICON[k])}${WO[k].replace('Mein Alltag 2','Start')}</a>`).join('')}</div>`;

/* Das iPhone beendet Apps im Hintergrund: Seite und offene Eingabe eine halbe Stunde lang behalten */
let back=null;
function behalten(){if(!docs)return;const d=E_&&!E_.save?{k:E_.k,id:E_.id,v:vals()}:null;store.set('stand',JSON.stringify({z:Date.now(),h:location.hash,S,q:['q-task','q-shop','q-li'].map(i=>[i,$(i)?.value||'']),d}))}
function wieder(){try{const b=JSON.parse(store.get('stand'));if(b&&Date.now()-b.z<18e5&&Date.now()>=b.z){back=b;if(!location.hash&&b.h)history.replaceState(null,'',b.h)}}catch(e){}}
function revive(){if(!back)return;const b=back;back=null;store.set('stand','');S={...S,...b.S};draw();b.q?.forEach(([i,v])=>{if(v&&$(i))$(i).value=v});const d=b.d;if(d&&F[d.k]&&(!d.id||get(d.id)))open(d.k,d.id?get(d.id):{},{},d.v)}

/* ---------- Ohne Internet ---------- */
/* sw.js legt die App-Dateien auf dem Gerät ab. Neue Fassungen lädt es im Hintergrund, sie gelten ab dem nächsten Öffnen. */
const FASSUNG='%STAND%';
let bereit=false,neueFassung=false,reg=null,geschaut=0;
function nachsehen(){if(reg&&Date.now()-geschaut>432e5){geschaut=Date.now();reg.update().catch(()=>{})}}
async function offlineMachen(){if(!('serviceWorker' in navigator)||!isSecureContext)return;
  try{const alt=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(alt)neueFassung=true});
    reg=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});geschaut=Date.now();await navigator.serviceWorker.ready;bereit=true;
    if(tab()==='ansicht')draw();if(!inf.bereit){await merk('bereit',true);toast('Fertig. Die App läuft jetzt auch ohne Internet.')}}catch(e){}}

/* ---------- Start ---------- */
const iPhone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
const installiert=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
async function laden(){const a=await alles('daten');base=new Map(a);rebuild()}
async function los(){draw();
  try{inf=Object.fromEntries(await alles('info'));await laden();col=lager}
  catch(e){note='Der Speicher auf diesem Gerät lässt sich nicht öffnen. Schließ die App ganz und öffne sie neu. Im privaten Modus des Browsers geht es nicht.';docs=null;draw();return}
  if(!inf.start)merk('start',Date.now());
  repaint();wieder();route();revive();aufraeumen();
  navigator.storage?.persist?.().catch(()=>{});
  if(funk)funk.onmessage=async()=>{try{await laden();repaint();draw()}catch(e){}};
  offlineMachen()}
/* Auf dem iPhone zuerst auf den Home-Bildschirm: Die App dort hat ihren eigenen Speicher */
if(iPhone&&!installiert()&&!store.get('browser')){document.body.classList.add('erst');$('inst').hidden=false;$('trotzdem').addEventListener('click',()=>{store.set('browser','1');document.body.classList.remove('erst');$('inst').hidden=true;los()});
  if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{})}
else los();
}
