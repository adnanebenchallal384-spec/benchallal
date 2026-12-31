const T={fr:'Tableau|Pièces|Ventes|Dépenses|Réglages|Nom français|Nom arabe|Marque|Modèle|Année|Phase|Catégorie|Réf. OEM|Prix achat|Prix vente|Quantité|Seuil alerte|Rayon|Étage|Boîte|Section|Côté|Photo|Enregistrer|Ajouter une pièce|Modifier|Vendre|Client (facultatif)|Libellé|Montant|Date|Stock|Vendues|Stock faible|Recette jour|Recette mois|Bénéfice brut mois|Dépenses mois|Bénéfice net mois|Rechercher|Annuler|Sauvegarder|Restaurer|Export Excel (CSV)|Mot de passe (8 caractères min.)|Code PIN (vide = aucun)|Stock insuffisant|Remplacer toutes les données ?|Fichier ou mot de passe invalide|Mécanique|Électronique|Carrosserie|Fait|Prix réel unitaire|Du|Au|Recette|Bénéfice',
ar:'لوحة القيادة|القطع|المبيعات|المصاريف|الإعدادات|الاسم بالفرنسية|الاسم بالعربية|الماركة|الطراز|السنة|المرحلة|الفئة|مرجع OEM|سعر الشراء|سعر البيع|الكمية|حد التنبيه|الرف|الطابق|العلبة|القسم|الجهة|الصورة|حفظ|إضافة قطعة|تعديل|بيع|الزبون (اختياري)|البيان|المبلغ|التاريخ|المخزون|المباعة|مخزون منخفض|مداخيل اليوم|مداخيل الشهر|الربح الإجمالي للشهر|مصاريف الشهر|الربح الصافي للشهر|بحث|إلغاء|نسخ احتياطي|استرجاع|تصدير Excel (CSV)|كلمة المرور (8 أحرف على الأقل)|رمز PIN (فارغ = بدون)|المخزون غير كاف|استبدال كل البيانات؟|ملف أو كلمة مرور خاطئة|ميكانيك|إلكترونيك|هيكل|تم|سعر البيع الفعلي للوحدة|من|إلى|المداخيل|الربح'};
let lang='fr',tab=0,db,data=[],q='',from='',to='';
const t=i=>T[lang].split('|')[i],$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const all=k=>data.filter(x=>x.id[0]==k),get=id=>data.find(x=>x.id==id),uid=k=>k+crypto.randomUUID();
const money=n=>n.toFixed(2)+' DA',sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const tx=fn=>new Promise((ok,no)=>{const x=db.transaction('d','readwrite');fn(x.objectStore('d'));x.oncomplete=ok;x.onabort=x.onerror=()=>no(x.error)});
async function load(){await new Promise(ok=>{const r=db.transaction('d').objectStore('d').getAll();r.onsuccess=()=>{data=r.result;ok()}})}
async function save(put,del){await tx(s=>{put.forEach(x=>s.put(x));if(del)s.delete(del)});await load();render()}
const loc=p=>[17,18,19,20,21].map((l,i)=>p[F[12+i]]&&t(l)+' '+p[F[12+i]]).filter(Boolean).join(' / ');
const F=['fr','ar','brand','model','year','phase','cat','oem','buy','sell','qty','min','ray','etage','boite','section','cote'];
const input=(n,l,v='',type='text',extra='')=>`<label>${l}<input name="${n}" type="${type}" value="${esc(v)}" ${type=='number'?'min="0" step="any"':''} ${extra}></label>`;
function partForm(p={}){return `<form id="pf" data-id="${p.id||''}">`+F.map((n,i)=>n=='cat'?`<label>${t(11)}<select name="cat">${[49,50,51].map((l,j)=>`<option value="${j}" ${p.cat==j?'selected':''}>${t(l)}</option>`).join('')}</select></label>`:input(n,t(5+i),p[n]??(n=='min'?1:''),i>7&&i<12?'number':'text',(i<1||i>7&&i<12)?'required':'')).join('')+`<label>${t(22)}<input name="photo" type="file" accept="image/*"></label><button>${t(23)}</button></form>`}
function list(){const n=q.toLowerCase();return all('p').filter(p=>[...F.map(f=>p[f]),loc(p)].join(' ').toLowerCase().includes(n)||n.split(/\s+/).every(w=>[p.fr,p.ar,p.brand,p.model,p.oem].join(' ').toLowerCase().includes(w))).map(p=>`<div class="card ${p.qty<=p.min?'low':''}">${p.photo?`<img src="${esc(p.photo)}" alt="">`:''}<div><b>${esc(p.fr)}</b> ${esc(p.ar)}<br>${esc([p.brand,p.model,p.year,p.phase,p.oem].filter(Boolean).join(' · '))}<br><span class="loc">${esc(loc(p))}</span><br>${t(15)}: ${+p.qty}, ${money(+p.sell)}</div><button data-edit="${p.id}">${t(25)}</button>${p.qty>0?`<button data-sell="${p.id}">${t(26)}</button>`:''}</div>`).join('')}
function render(){
document.documentElement.lang=lang;document.documentElement.dir=lang=='ar'?'rtl':'ltr';$('#lang').textContent=lang=='ar'?'Français':'العربية';
$('nav').innerHTML=[0,1,2,3,4].map(i=>`<button data-tab="${i}" class="${i==tab?'on':''}">${t(i)}</button>`).join('');
const P=all('p'),S=all('s'),E=all('e'),m=day().slice(0,7),ms=S.filter(s=>s.date.startsWith(m)),rev=a=>sum(a,s=>s.price*s.qty),gain=a=>sum(a,s=>(s.price-s.cost)*s.qty),exp=sum(E.filter(e=>e.date.startsWith(m)),e=>+e.amount);
const card=(a,b)=>`<div class="card"><div>${a}</div><b>${b}</b></div>`;
let h='';
if(tab==0)h=[[31,sum(P,p=>+p.qty)],[32,sum(S,s=>s.qty)],[33,P.filter(p=>+p.qty<=+p.min).length],[34,money(rev(S.filter(s=>s.date==day())))],[35,money(rev(ms))],[36,money(gain(ms))],[37,money(exp)],[38,money(gain(ms)-exp)]].map(([l,v])=>card(t(l),v)).join('')+P.filter(p=>+p.qty<=+p.min).map(p=>`<div class="card low"><div>${esc(p.fr)} (${+p.qty})<br>${esc(loc(p))}</div></div>`).join('');
if(tab==1)h=`<input id="q" placeholder="${t(39)}" value="${esc(q)}"><details><summary>${t(24)}</summary>${partForm()}</details><div id="list">${list()}</div>`;
if(tab==2){const r=S.filter(s=>(!from||s.date>=from)&&(!to||s.date<=to)).sort((a,b)=>b.date.localeCompare(a.date));h=`<form>${input('from',t(54),from,'date')}${input('to',t(55),to,'date')}</form>`+card(t(56),money(rev(r)))+card(t(57),money(gain(r)))+r.map(s=>card(`${s.date} ${esc(s.name)} × ${s.qty}<br>${esc(s.client)}`,money(s.price*s.qty))+`<button data-undo="${s.id}">${t(40)}</button>`).join('')}
if(tab==3)h=`<form id="ef">${input('label',t(28),'','text','required')}${input('amount',t(29),'','number','required')}${input('date',t(30),day(),'date','required')}<button>${t(23)}</button></form>`+E.map(e=>card(`${e.date} ${esc(e.label)}`,money(+e.amount))+`<button data-del="${e.id}">${t(40)}</button>`).join('');
if(tab==4)h=`<form>${input('pw',t(44),'','password')}<button type="button" data-a="backup">${t(41)}</button><label>${t(42)}<input id="file" type="file"></label></form><form>${input('pin',t(45),'','password')}<button type="button" data-a="pin">${t(23)}</button></form><button data-a="csv">${t(43)}</button>`;
$('main').innerHTML=h}
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click()}
const b64=u=>{let s='';u.forEach(c=>s+=String.fromCharCode(c));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const key=async(pw,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const hash=async s=>b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
async function photo(f){const i=await createImageBitmap(f),k=Math.min(1,700/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75)}
document.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
if(b.id=='lang'){lang=lang=='fr'?'ar':'fr';localStorage.lang=lang;render()}
if(d.tab){tab=+d.tab;render()}
if(d.edit){b.closest('.card').outerHTML=partForm(get(d.edit))}
if(d.sell){const p=get(d.sell);b.closest('.card').outerHTML=`<form id="sf" data-id="${p.id}"><b>${esc(p.fr)}<br><span class="loc">${esc(loc(p))}</span></b>${input('qty',t(15),1,'number','required')}${input('price',t(53),p.sell,'number','required')}${input('client',t(27))}<button>${t(26)}</button></form>`}
if(d.undo){const s=get(d.undo),p=get(s.part);if(confirm(t(40)+' ?'))await save(p?[{...p,qty:+p.qty+s.qty}]:[],s.id)}
if(d.del&&confirm(t(40)+' ?'))await save([],d.del);
if(d.a=='pin'){const v=$('[name=pin]').value;v?localStorage.pin=await hash(v):localStorage.removeItem('pin');alert(t(52))}
if(d.a=='backup'){const pw=$('[name=pw]').value;if(pw.length<8)return alert(t(44));const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const c=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw,salt),new TextEncoder().encode(JSON.stringify(data)));download(`benchallal-${day()}.backup`,JSON.stringify({salt:b64(salt),iv:b64(iv),c:b64(new Uint8Array(c))}))}
if(d.a=='csv'){const cell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v)&&isNaN(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'},out=(n,k,c)=>download(n+'.csv','\ufeff'+[c,...all(k).map(x=>c.map(f=>x[f]))].map(r=>r.map(cell).join(';')).join('\r\n'));out('pieces','p',F);out('ventes','s',['date','name','qty','price','cost','client']);out('depenses','e',['date','label','amount'])}};
document.onsubmit=async e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
if(f.id=='pf'){const old=get(f.dataset.id),file=v.photo;v.photo=file.size?await photo(file):old?.photo||'';v.qty=Math.floor(v.qty);await save([{...v,id:old?.id||uid('p')}])}
if(f.id=='sf'){const p=get(f.dataset.id),n=+v.qty;if(!Number.isInteger(n)||n<1||n>p.qty)return alert(t(46));f.querySelector('button').disabled=true;await save([{...p,qty:p.qty-n},{id:uid('s'),part:p.id,name:p.fr,qty:n,price:+v.price,cost:+p.buy,client:v.client,date:day()}])}
if(f.id=='ef')await save([{...v,id:uid('e')}])};
document.oninput=e=>{if(e.target.id=='q'){q=e.target.value;$('#list').innerHTML=list()}};
document.onchange=async e=>{const el=e.target;if(el.name=='from'){from=el.value;render()}if(el.name=='to'){to=el.value;render()}
if(el.id=='file'){try{const o=JSON.parse(await el.files[0].text()),clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:un(o.iv)},await key($('[name=pw]').value,un(o.salt)),un(o.c)),rows=JSON.parse(new TextDecoder().decode(clear));if(!confirm(t(47)))return;await tx(s=>{s.clear();rows.forEach(x=>s.put(x))});await load();render();alert(t(52))}catch{alert(t(48))}}};
const open=indexedDB.open('benchallal',1);open.onupgradeneeded=()=>open.result.createObjectStore('d',{keyPath:'id'});
open.onsuccess=async()=>{db=open.result;lang=localStorage.lang||'fr';navigator.storage?.persist?.();if(localStorage.pin)while(await hash(prompt('PIN')||'')!=localStorage.pin);await load();render()};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
