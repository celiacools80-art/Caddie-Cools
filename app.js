const MEALS={p:"Déjeuner",d:"Dîner",s:"Souper",g:"Goûter"};
// Couche de stockage : remplacer load/save par des appels Supabase si besoin
const DB={load(k,d){try{return JSON.parse(localStorage.getItem("cb:"+k))??d}catch{return d}},save(k,v){try{localStorage.setItem("cb:"+k,JSON.stringify(v))}catch{toast("Sauvegarde impossible sur cet appareil")}}};
let user=DB.load("user",""),tab="home",S,H,C;
const defaults=()=>({budget:60,store:"Colruyt",days:5,meals:"ds",mult:1,prefs:{},aisles:{}});
const OLD={Carrefour:"Carrefour Belgique","Intermarché":"Intermarché Belgique"};
const fix=n=>OLD[n]||(STORES[n]?n:"Colruyt");
const label=n=>STORES[C.store].fr&&FR[n]||n;
function loadUser(){S={...defaults(),...DB.load("s:"+user,{})};H=DB.load("h:"+user,[]);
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
const total=(plan,m)=>plan.reduce((a,x)=>a+stats(R[x.id])[4]*m,0);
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
 // Ajustement budget : remplace le plat le plus cher par la meilleure alternative moins chère
 for(let k=0;k<60&&total(plan,S.mult)>S.budget;k++){
  const sorted=[...plan].sort((a,b)=>stats(R[b.id])[4]-stats(R[a.id])[4]);
  let done=false;
  for(const x of sorted){
   const c=R.filter(r=>r.meals.includes(x.m)&&allowed(r)&&stats(r)[4]<stats(R[x.id])[4]-.05).sort((a,b)=>plan.filter(p=>p.id===a.id).length-plan.filter(p=>p.id===b.id).length||stats(a)[4]-stats(b)[4])[0];
   if(c){x.id=c.id;done=true;break}
  }
  if(!done)break;
 }
 if(!plan.length)return toast("Aucune recette possible : retire des exclusions");
 C={date:new Date().toLocaleDateString("fr-BE"),store:S.store,budget:S.budget,days:S.days,mult:S.mult,plan};
 H.unshift(C);H=H.slice(0,20);persist();go("recipes");
 if(missing.size)toast("Aucune recette pour : "+[...missing].join(", "));
}
const aisles=store=>S.aisles[store]||STORES[store].o;
function shopping(){
 const q={};C.plan.forEach(x=>R[x.id].ing.forEach(([n,v])=>q[n]=(q[n]||0)+v*C.mult));
 return aisles(C.store).map(a=>[a,Object.keys(q).filter(n=>F[n][1]===a).sort().map(n=>[n,fmt(n,q[n])])]).filter(x=>x[1].length);
}
const fmt=(n,v)=>{const u=F[n][0];return u==="pc"?Math.ceil(v)+" pc":Math.ceil(v)+" "+u};
const blocked=()=>C&&C.plan.some(x=>!allowed(R[x.id]));
const multUI=()=>`<div class="row">${[1,2,3].map(n=>`<button data-mult="${n}" class="${C.mult===n?"on":""}">x${n}</button>`).join("")}<label>Personnes <input id="mult" type="number" inputmode="decimal" min="0.5" step="0.5" value="${C.mult}"></label></div>`;
function ticket(){const t=total(C.plan,C.mult),d=C.budget-t;return`<div class="ticket"><span>Total estimé</span><b>${eur(t)}</b><span class="${d<0?"bad":""}">${d<0?"Dépassement de "+eur(-d):"Reste "+eur(d)} sur ${eur(C.budget)}</span></div>`}
const macro=(a,m)=>`${Math.round(a[0]*m)} kcal, P ${Math.round(a[1]*m)} g, G ${Math.round(a[2]*m)} g, L ${Math.round(a[3]*m)} g`;
const views={
home:()=>`<h2>Une semaine de repas, une seule liste de courses.</h2><p>Choisis ton budget et ton magasin, coche tes repas, et fais tes courses rayon par rayon.</p>
<div class="note"><b>Sur iPhone :</b> ouvre cette page dans Safari, touche Partager, puis « Sur l’écran d’accueil ».</div>
<button class="main" data-go="${user?"setup":"account"}">Préparer mon caddie</button>`,
account:()=>`<h2>Mon compte</h2><p>Un pseudo suffit. Tout reste sur cet appareil, sans mot de passe : ne l’utilise pas pour des infos privées.</p>
<label>Pseudo <input id="pseudo" maxlength="30" value="${esc(user)}"></label><button class="main" id="login">Enregistrer le pseudo</button>
<h3>Historique</h3>${H.length?H.map((h,i)=>`<button class="line" data-open="${i}">${h.date}, ${h.store}, ${h.days} j, ${eur(total(h.plan,h.mult))}</button>`).join(""):"<p>Aucun caddie pour l’instant.</p>"}`,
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
${C.plan.map(x=>{const r=R[x.id],a=stats(r);return`<details><summary><small>Jour ${x.day}, ${MEALS[x.m].toLowerCase()}, ${r.type}</small><b>${r.name}</b><small>Par personne : ${macro(a,1)}</small></summary><p><b>Pour ${C.mult} :</b> ${macro(a,C.mult)}, ${eur(a[4]*C.mult)}</p><ul>${r.ing.map(([n,q])=>`<li>${fmt(n,q*C.mult)} ${label(n)}</li>`).join("")}</ul><p>${r.steps}</p></details>`}).join("")}
<button class="main" data-go="list">Voir ma liste</button>`,
list:()=>!C?empty():blocked()?stale():`<h2>Liste ${C.store}</h2>${ticket()}<button class="main" id="copy">Copier la liste</button>
${shopping().map(([a,items])=>`<h3>${a}<span><button data-move="${a}" data-d="-1" aria-label="Monter ${a}">↑</button><button data-move="${a}" data-d="1" aria-label="Descendre ${a}">↓</button></span></h3>${items.map(([n,q])=>`<label class="check item"><input type="checkbox"> <span>${label(n)}</span><b>${q}</b></label>`).join("")}`).join("")}
${links(C.store)}<p class="small">Le panier ne se remplit pas automatiquement : sans API officielle de l’enseigne, ajoute les articles toi-même. Les prix sont des estimations sur les quantités utilisées ; les paquets entiers coûteront plus cher.</p>`};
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
 if(d.move){const vis=shopping().map(x=>x[0]),o=[...aisles(C.store)],other=vis[vis.indexOf(d.move)+ +d.d];if(!other)return;
  const i=o.indexOf(d.move),j=o.indexOf(other);[o[i],o[j]]=[o[j],o[i]];S.aisles[C.store]=o;persist();return redraw()}
 if(b.id==="copy"){const t=`Courses ${C.store}\n`+shopping().map(([a,i])=>`\n${a.toUpperCase()}\n`+i.map(([n,q])=>`- ${label(n)} : ${q}`).join("\n")).join("\n");
  try{await navigator.clipboard.writeText(t);toast("Liste copiée")}catch{prompt("Copie ta liste :",t)}}
});
document.addEventListener("change",e=>{
 const t=e.target;
 if(t.dataset.s){const k=t.dataset.s;S[k]=k==="store"?t.value:Math.max(k==="mult"?.5:0,+t.value||0);persist();if(k==="store")redraw()}
 if(t.dataset.meal){S.meals=[..."pdsg"].filter(m=>document.querySelector(`[data-meal="${m}"]`).checked).join("");persist()}
 if(t.id==="mult"){C.mult=Math.max(.5,+t.value||1);persist();redraw()}
});
render();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
