const MEALS={p:"Déjeuner",d:"Dîner",s:"Souper",g:"Goûter"};
// Couche de stockage : remplacer load/save par des appels Supabase si besoin
const DB={load(k,d){try{return JSON.parse(localStorage.getItem("cb:"+k))??d}catch{return d}},save(k,v){try{localStorage.setItem("cb:"+k,JSON.stringify(v))}catch{toast("Sauvegarde impossible sur cet appareil")}}};
let MEMO={};
let user=DB.load("user",""),tab="home",S,H,C;
const defaults=()=>({budget:60,store:"Colruyt",days:5,meals:"ds",mult:1,prefs:{},aisles:{},adj:{},prices:{}});
const OLD={Carrefour:"Carrefour Belgique","Intermarché":"Intermarché Belgique"};
const fix=n=>OLD[n]||(STORES[n]?n:"Colruyt");
const label=n=>STORES[C.store].fr&&FR[n]||n;
function loadUser(){MEMO={};S={...defaults(),...DB.load("s:"+user,{})};H=DB.load("h:"+user,[]);
 S.store=fix(S.store);H.forEach(h=>h.store=fix(h.store));
 for(const k in OLD)if(S.aisles[k]){S.aisles[OLD[k]]=S.aisles[k];delete S.aisles[k]}
 C=H[0]||null}
loadUser();
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),eur=n=>n.toFixed(2).replace(".",",")+" €";
const persist=()=>{DB.save("s:"+user,S);DB.save("h:"+user,H)};
function toast(t){const e=$("#toast");e.textContent=t;e.className="on";setTimeout(()=>e.className="",2000)}
const factor=n=>F[n][0]==="pc"?1:.01;
const stats=r=>r.ing.reduce((a,[n,q])=>a.map((v,i)=>v+F[n][i+2]*q*factor(n)),[0,0,0,0,0]); // kcal,P,G,L,€
const allowed=r=>r.ing.every(([n])=>S.prefs[n]!==-1);
// Paquets : toutes les combinaisons, la moins chère ; dès 4 personnes, meilleur prix unitaire si ≤ 10 % plus cher
const packsOf=n=>P[n].split(",").map(x=>{const[z,p]=x.replace("*","").split(":").map(Number);return{s:z,p,fam:x.includes("*")}});
const sz=(n,v)=>{const u=F[n][0];return u==="pc"?v+" pc":v>=1000?v/1000+(u==="ml"?" l":" kg"):v+" "+u};
const cents=v=>Math.round(v*100)/100;
// priorité : prix réel du magasin, puis prix réel « tous magasins » ou estimation, ajusté du % du magasin
function priceOf(n,k,store){
 const key=n+"|"+k.s,own=S.prices[store]?.[key];if(own)return{p:own,real:true};
 const all=S.prices["*"]?.[key];return{p:cents((all||k.p)*(1+(S.adj[store]||0)/100)),real:!!all};
}
function buy(n,need,m,store){
 const key=[n,need,m>=4,store].join("|");if(MEMO[key])return MEMO[key];
 const packs=packsOf(n).map(k=>({...k,...priceOf(n,k,store)})),all=[];
 (function walk(i,qty,cost,list,real){
  if(i===packs.length){if(qty>=need)all.push({qty,cost,list,real});return}
  const k=packs[i],max=Math.ceil(Math.max(0,need-qty)/k.s);
  for(let c=0;c<=max;c++)walk(i+1,qty+c*k.s,cost+c*k.p,c?[...list,c+" × "+(k.fam?"Format familial ":"Paquet ")+sz(n,k.s)]:list,real||(c>0&&k.real))
 })(0,0,0,[],false);
 all.sort((a,b)=>a.cost-b.cost||a.qty-b.qty);
 let best=all[0];
 if(m>=4)best=all.filter(x=>x.cost<=all[0].cost*1.1).sort((a,b)=>a.cost/a.qty-b.cost/b.qty||a.cost-b.cost)[0];
 return MEMO[key]={need,text:best.list.join(" + "),cost:best.cost,real:best.real};
}
function basket(plan,m,store){
 const q={};plan.forEach(x=>R[x.id].ing.forEach(([n,v])=>q[n]=(q[n]||0)+v*m));
 return Object.fromEntries(Object.entries(q).map(([n,v])=>[n,buy(n,Math.ceil(v-1e-6),m,store)]));
}
const total=(plan,m,store=S.store)=>Object.values(basket(plan,m,store)).reduce((a,x)=>a+x.cost,0);
function generate(){
 if(!S.meals)return toast("Coche au moins un repas");
 if(!(S.budget>0))return toast("Indique un budget");
 const used={},plan=[],missing=new Set();
 const score=r=>(used[r.id]||0)*10-r.ing.filter(([n])=>S.prefs[n]===1).length+Math.random()*2;
 for(let day=1;day<=S.days;day++)for(const m of"pdsg"){
  if(!S.meals.includes(m))continue;
  const pool=R.filter(r=>r.meals.includes(m)&&allowed(r));
  if(!pool.length){missing.add(MEALS[m]);continue}
  const want=plan.length%3===2?"plaisir":"sain",typed=pool.filter(r=>r.type===want);
  const r=(typed.length?typed:pool).map(r=>[score(r),r]).sort((a,b)=>a[0]-b[0])[0][1];
  used[r.id]=(used[r.id]||0)+1;plan.push({day,m,id:r.id});
 }
 // Ajustement budget : à chaque tour, l'échange qui réduit le plus le prix réel du caddie
 for(let k=0;k<60;k++){
  const now=total(plan,S.mult);if(now<=S.budget)break;
  let best=null;
  plan.forEach((x,i)=>R.filter(r=>r.id!==x.id&&r.meals.includes(x.m)&&allowed(r)).forEach(r=>{
   const t=total(plan.map((p,j)=>j===i?{...p,id:r.id}:p),S.mult);
   if(t<now-.05){const sc=t+.3*plan.filter(p=>p.id===r.id).length;if(!best||sc<best.sc)best={i,id:r.id,sc}}
  }));
  if(!best)break;plan[best.i].id=best.id;
 }
 if(!plan.length)return toast("Aucune recette possible : retire des exclusions");
 C={date:new Date().toLocaleDateString("fr-BE"),store:S.store,budget:S.budget,days:S.days,mult:S.mult,plan};
 H.unshift(C);H=H.slice(0,20);persist();go("recipes");
 if(missing.size)toast("Aucune recette pour : "+[...missing].join(", "));
}
const aisles=store=>S.aisles[store]||STORES[store].o;
function shopping(){
 const q=basket(C.plan,C.mult,C.store);
 return aisles(C.store).map(a=>[a,Object.keys(q).filter(n=>F[n][1]===a).sort().map(n=>[n,fmt(n,q[n].need),q[n].text,eur(q[n].cost),q[n].real])]).filter(x=>x[1].length);
}
const fmt=(n,v)=>{const u=F[n][0];return u==="pc"?Math.ceil(v)+" pc":Math.ceil(v)+" "+u};
const blocked=()=>C&&C.plan.some(x=>!allowed(R[x.id]));
const multUI=()=>`<div class="row">${[1,2,3].map(n=>`<button data-mult="${n}" class="${C.mult===n?"on":""}">x${n}</button>`).join("")}<label>Personnes <input id="mult" type="number" inputmode="decimal" min="0.5" step="0.5" value="${C.mult}"></label></div>`;
function ticket(){const t=total(C.plan,C.mult,C.store),d=C.budget-t;return`<div class="ticket"><span>Total estimé</span><b>${eur(t)}</b><span class="${d<0?"bad":""}">${d<0?"Dépassement de "+eur(-d):"Reste "+eur(d)} sur ${eur(C.budget)}</span></div>`}
const macro=(a,m)=>`${Math.round(a[0]*m)} kcal, P ${Math.round(a[1]*m)} g, G ${Math.round(a[2]*m)} g, L ${Math.round(a[3]*m)} g`;
const views={
home:()=>`${$("header .logo").outerHTML.replace('class="logo"','class="hero"')}<h2>Une semaine de repas, une seule liste de courses.</h2><p>Choisis ton budget et ton magasin, coche tes repas, et fais tes courses rayon par rayon.</p>
<div class="note"><b>Sur iPhone :</b> ouvre cette page dans Safari, touche Partager, puis « Sur l’écran d’accueil ».</div>
<button class="main" data-go="${user?"setup":"account"}">Préparer mon caddie</button>`,
account:()=>`<h2>Mon compte</h2><p>Un pseudo suffit. Tout reste sur cet appareil, sans mot de passe : ne l’utilise pas pour des infos privées.</p>
<label>Pseudo <input id="pseudo" maxlength="30" value="${esc(user)}"></label><button class="main" id="login">Enregistrer le pseudo</button>
<h3>Historique</h3>${H.length?H.map((h,i)=>`<button class="line" data-open="${i}">${h.date}, ${h.store}, ${h.days} j, ${eur(total(h.plan,h.mult,h.store))}</button>`).join(""):"<p>Aucun caddie pour l’instant.</p>"}`,
setup:()=>`<h2>Mon caddie</h2>
<label>Budget de la semaine (€) <input data-s="budget" type="number" inputmode="decimal" min="1" value="${S.budget}"></label>
<label>Magasin <select data-s="store">${Object.keys(STORES).map(n=>`<option ${n===S.store?"selected":""}>${n}</option>`).join("")}</select></label>
${links(S.store)}
<label>Nombre de jours <select data-s="days">${[1,2,3,4,5,6,7].map(n=>`<option ${n===S.days?"selected":""}>${n}</option>`).join("")}</select></label>
<label>Personnes <input data-s="mult" type="number" min="0.5" step="0.5" value="${S.mult}"></label>
<h3>Repas</h3>${Object.entries(MEALS).map(([k,v])=>`<label class="check"><input type="checkbox" data-meal="${k}" ${S.meals.includes(k)?"checked":""}> ${v}</label>`).join("")}
<button data-go="prefs">Mes goûts et exclusions</button><button class="main" data-gen>Générer mon caddie</button>`,
prefs:()=>`<h2>Mes goûts</h2><p>Un aliment exclu n’apparaît ni dans les recettes ni dans la liste. Pour une allergie, vérifie toujours les étiquettes.</p>
${AISLES.map(a=>`<h3>${a}</h3>${Object.keys(F).filter(n=>F[n][1]===a).map(n=>`<div class="pref"><span>${n}</span>${[[1,"Aimé"],[-1,"Exclu"]].map(([v,l])=>`<button data-pref="${n}" data-v="${v}" aria-pressed="${S.prefs[n]===v}" class="${S.prefs[n]===v?(v>0?"on":"no"):""}">${l}</button>`).join("")}</div>`).join("")}`).join("")}
<button class="main" data-go="setup">Terminer</button>`,
recipes:()=>!C?empty():blocked()?stale():`<h2>Mes recettes</h2>${ticket()}${multUI()}
${C.plan.map(x=>{const r=R[x.id],a=stats(r);return`<details><summary><small>Jour ${x.day}, ${MEALS[x.m].toLowerCase()}, ${r.type}</small><b>${r.name}</b><small>Par personne : ${macro(a,1)}</small></summary><p><b>Pour ${C.mult} :</b> ${macro(a,C.mult)}</p><ul>${r.ing.map(([n,q])=>`<li>${fmt(n,q*C.mult)} ${label(n)}</li>`).join("")}</ul><p>${r.steps}</p></details>`}).join("")}
<button class="main" data-go="list">Voir ma liste</button>`,
list:()=>!C?empty():blocked()?stale():`<h2>Liste ${C.store}</h2>${ticket()}<button class="main" id="copy">Copier la liste</button>
${shopping().map(([a,items])=>`<h3>${a}</h3>${items.map(([n,q,t,c,real])=>`<label class="item"><input type="checkbox" data-done="${n}" ${C.done?.includes(n)?"checked":""}><span class="nom">${label(n)}</span><span><small>Recette</small>${q}</span><span><small>À l’achat</small><b>${t}</b> <small class="prix">${c}${real?" · prix réel":""}</small></span></label>`).join("")}`).join("")}
${links(C.store)}<p class="small">Le panier ne se remplit pas automatiquement : sans API officielle de l’enseigne, ajoute les articles toi-même. Le total compte des paquets entiers ; formats et prix sont indicatifs et identiques pour toutes les enseignes.</p>`};
let tStore="",tScope="store",OPEN=new Set();
views.tune=()=>{const st=tStore||(tStore=C?.store||S.store),sk=tScope==="all"?"*":st;
 return`<h2>Ajuster mes prix réels</h2>
<label>Magasin <select id="tstore">${Object.keys(STORES).map(n=>`<option ${n===st?"selected":""}>${n}</option>`).join("")}</select></label>
<label>Ajustement global pour ce magasin (%) <input id="adj" type="text" value="${S.adj[st]||0}"></label>
<p class="small">Exemple : -10 ou 5. Il ne modifie pas les prix réels saisis pour ce magasin.</p>
<label>Les prix que je saisis valent pour <select id="scope"><option value="store">ce magasin seulement</option><option value="all" ${tScope==="all"?"selected":""}>tous les magasins</option></select></label>
<h3>Prix des paquets</h3>${AISLES.map(a=>`<details data-a="${a}" ${OPEN.has(a)?"open":""}><summary><b>${a}</b></summary>${Object.keys(F).filter(n=>F[n][1]===a).map(n=>packsOf(n).map(k=>{
 const key=n+"|"+k.s,v=S.prices[sk]?.[key],now=priceOf(n,k,st);
 return`<div class="pref"><span>${n}, ${sz(n,k.s)}${k.fam?" (familial)":""}<small>${now.real?"Prix réel enregistré":"Prix estimé"} : ${eur(now.p)}</small></span><input class="px" data-price="${key}" type="text" inputmode="decimal" aria-label="Prix réel ${n} ${sz(n,k.s)}" placeholder="€" value="${v??""}">${v?`<button data-reset="${key}">Réinitialiser</button>`:""}</div>`}).join("")).join("")}</details>`).join("")}
<h3>Ordre des rayons</h3>${aisles(st).map(a=>`<div class="pref"><span>${a}</span><button data-move="${a}" data-d="-1" aria-label="Monter ${a}">↑</button><button data-move="${a}" data-d="1" aria-label="Descendre ${a}">↓</button></div>`).join("")}`};
function setPrice(key,v){const sk=tScope==="all"?"*":tStore,o=S.prices[sk]||(S.prices[sk]={});if(v>0)o[key]=cents(v);else delete o[key];MEMO={};persist();redraw()}
document.addEventListener("toggle",e=>{const a=e.target.dataset?.a;if(a)e.target.open?OPEN.add(a):OPEN.delete(a)},true);
const empty=()=>`<h2>Pas encore de caddie</h2><button class="main" data-go="setup">Créer mon caddie</button>`;
const stale=()=>`<h2>Tes exclusions ont changé</h2><p>Ce caddie contient un aliment désormais exclu.</p><button class="main" data-gen>Générer un nouveau caddie</button>`;
function links(n){const s=STORES[n];return`<div class="row"><a href="${s.url}" target="_blank" rel="noopener">Site ${n}</a>${s.cc?`<a href="${s.cc}" target="_blank" rel="noopener">${s.ccl}</a>`:""}</div>${s.info?`<p class="small">${s.info}</p>`:""}`}
function render(){$("#app").innerHTML=views[tab]();document.querySelectorAll("nav button").forEach(b=>b.className=b.dataset.go===tab?"on":"")}
function go(t){tab=t;render();scrollTo(0,0)}
const redraw=()=>{const y=scrollY;render();scrollTo(0,y)};
document.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.go)return go(d.go);
 if("gen"in d)return generate();
 if(b.id==="login"){const p=$("#pseudo").value.trim();if(!p)return toast("Écris un pseudo");
  const guest=!user&&{S,H};user=p;DB.save("user",p);
  if(guest&&!DB.load("s:"+p)){({S,H}=guest);persist()}else loadUser();return go("setup")}
 if(d.open){C=H[d.open];return go("recipes")}
 if(d.mult){C.mult=+d.mult;persist();return redraw()}
 if(d.pref){S.prefs[d.pref]=S.prefs[d.pref]===+d.v?0:+d.v;persist();return redraw()}
 if(d.move){const o=[...aisles(tStore)],i=o.indexOf(d.move),j=i+ +d.d;if(j<0||j>=o.length)return;
  [o[i],o[j]]=[o[j],o[i]];S.aisles[tStore]=o;persist();return redraw()}
 if(d.reset)return setPrice(d.reset,0);
 if(b.id==="gear"){tStore="";return go("tune")}
 if(b.id==="copy"){const t=`Courses ${C.store}\n`+shopping().map(([a,i])=>`\n${a.toUpperCase()}\n`+i.map(([n,q,t,c])=>`- ${label(n)}\n  Recette : ${q}\n  À l’achat : ${t} (${c})`).join("\n")).join("\n")+`\n\nTotal estimé : ${eur(total(C.plan,C.mult,C.store))}`;
  try{await navigator.clipboard.writeText(t);toast("Liste copiée")}catch{prompt("Copie ta liste :",t)}}
});
document.addEventListener("change",e=>{
 const t=e.target,num=()=>parseFloat(t.value.replace(",","."));
 if(t.id==="tstore"){tStore=t.value;return redraw()}
 if(t.id==="scope"){tScope=t.value;return redraw()}
 if(t.id==="adj"){S.adj[tStore]=Math.max(-90,Math.min(200,num()||0));MEMO={};persist();return redraw()}
 if(t.dataset.done){C.done=(C.done||[]).filter(n=>n!==t.dataset.done);if(t.checked)C.done.push(t.dataset.done);persist()}
 if(t.dataset.price)return setPrice(t.dataset.price,num());
 if(t.dataset.s){const k=t.dataset.s;S[k]=k==="store"?t.value:Math.max(k==="mult"?.5:0,+t.value||0);persist();if(k==="store")redraw()}
 if(t.dataset.meal){S.meals=[..."pdsg"].filter(m=>document.querySelector(`[data-meal="${m}"]`).checked).join("");persist()}
 if(t.id==="mult"){C.mult=Math.max(.5,+t.value||1);persist();redraw()}
});
render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
