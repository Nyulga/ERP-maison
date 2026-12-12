const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],media=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
let manual=root.classList.contains('calme');
function motion(){let off=manual||media.matches;root.classList.toggle('calme',off);$('#motion').setAttribute('aria-checked',String(off));$('#motion').disabled=media.matches;$('#motion span').textContent=media.matches?'Animations réduites (système)':'Moins d’animations';$('#replay').hidden=off;if(off)document.getAnimations().forEach(a=>a.cancel())}
$('#motion').onclick=()=>{manual=!manual;try{localStorage.setItem('traveo-motion',manual?'off':'on')}catch{}motion()};media.addEventListener('change',motion);motion();
const watch=new IntersectionObserver(items=>items.forEach(({target:t,isIntersecting:seen})=>{if(!seen)return;t.classList.remove('wait');if(t.matches('.conversation'))t.classList.add('playing');watch.unobserve(t)}));
all('.reveal').forEach(t=>{if(!root.classList.contains('calme'))t.classList.add('wait');watch.observe(t)});
$('#replay').onclick=()=>{let t=$('.conversation');t.classList.remove('playing');void t.offsetWidth;t.classList.add('playing')};
const eur=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',minimumFractionDigits:2}),money=c=>eur.formatToParts(c/100).map(p=>p.type==='group'?'\u00a0':p.value).join('');
const desktop=matchMedia('(min-width:851px)');
function loadShot(){if(desktop.matches)$('#shot img').src='assets/'+$('.tabs [aria-pressed=true]').dataset.screen+'.png'}
desktop.addEventListener('change',loadShot);
const dashboard=['En attente de réponse',money(3842000)+' HT','6 devis envoyés',[['À encaisser',money(986000)+' TTC'],['Devis envoyés ce mois','11'],['Marge moyenne','27,4 %'],['Taux d’acceptation','58 %']],'6 devis en attente de réponse pour un total de '+money(3842000)+' HT.'];
const views={'tableau-de-bord':dashboard,nuit:dashboard,clients:['Clients','Cabinet Morel','Lyon',[['Téléphone','04 78 00 00 14'],['Contact','contact@morel.example.com'],['Chantiers','2']],'Retrouvez les coordonnées et les chantiers d’un client.'],chantiers:['Cabinet Morel','2 chantiers','Lyon',[['Salle de réunion','2ᵉ étage'],['Open space','3ᵉ étage']],'Deux interventions à coordonner pour la même entreprise.'],devis:['Devis D-2026-0014',money(416100)+' HT','Salle de réunion · 12 places',[['Matériel HT',money(357600)],['Pose HT',money(58500)],['Marge provisoire',money(109080)],['À vérifier','1 prix manquant']],'Marge provisoire de '+money(109080)+' avant de chiffrer le boîtier de présentation.']};
function show(b){all('[data-screen]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));let id=b.dataset.screen,[label,val,note,rows,caption]=views[id];$('#legend').textContent=caption;$('#mobile').classList.toggle('dark',id==='nuit');$('#mobile').innerHTML='<div class="top">'+label+'<strong>'+val+'</strong>'+note+'</div>'+rows.map(([k,v])=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>').join('');let im=$('#shot img');loadShot();im.alt=b.textContent+' · Delorme';if(!root.classList.contains('calme'))$('.frame').animate([{opacity:.55,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320})}
all('[data-screen]').forEach(b=>b.onclick=()=>show(b));show($('[data-screen]'));
$('#shot').onclick=()=>{$('#large').src=$('#shot img').src;$('#large').alt=$('#caption').textContent=$('#shot img').alt;$('dialog').showModal()};$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()};
const equipment = [
  ['Téléviseur professionnel 75 pouces', 179000],
  ['Caméra de visioconférence', 129000],
  ['Support mural', 13900],
  ['Câblage et accessoires', 35700]
];
const materials = equipment.reduce((sum, [,price]) => sum + price, 0);
const purchases = 300620, hourly = 6500, perKm = 100;
const referenceHours = 9, suggestedHours = referenceHours + 2, suggestedKm = 60;
const initial = materials + referenceHours * hourly;
let km;
function renderQuote(selector, hours, distance) {
  const rows = [...equipment, ['Pose · '+hours+' h × 65 €', hours * hourly],
    [distance ? 'Trajet en plus · '+distance+' km × 1 €' : 'Trajet en plus · 0 km', distance * perKm]];
  $(selector).innerHTML = rows.map(([name,price],i) =>
    '<li'+((i===4 && hours!==referenceHours || i===5 && distance)?' class="changed"':'')+'><span>'+name+'</span><b>'+money(price)+'</b></li>'
  ).join('');
}
function calc() {
  const hours = Number($('#hours').value);
  const labor = (hours-referenceHours)*hourly, travel = km*perKm;
  const delta = labor+travel, total = initial+delta, gain = total-purchases;
  const signed = value => (value>0?'+':'')+money(value);
  $('#qty').value = km+' km';
  $('#minus').disabled = km===0;
  $('#plus').disabled = km===500;
  $('#time').textContent = hours+' h';
  renderQuote('#items', hours, km);
  $('#total').textContent = money(total);
  $('#difference').textContent = 'Lyon : '+signed(delta)+' HT par rapport à Grenoble. Pose : '+signed(labor)+' · Déplacement : '+signed(travel)+' · Matériel inchangé.';
  $('#gain').textContent = money(gain)+' · '+(gain/total).toLocaleString('fr-FR',{style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
  $('#bar').style.width = 100*gain/total+'%';
}
function reset() {
  km = suggestedKm;
  $('#hours').value = suggestedHours;
  calc();
}
renderQuote('#original',referenceHours,0);
$('#before').textContent = money(initial);
$('#cost').textContent = money(purchases);
$('#hours').oninput = calc;
$('#minus').onclick = () => {km-=10;calc()};
$('#plus').onclick = () => {km+=10;calc()};
$('#reset').onclick = reset;
reset();
$('#prepared').textContent = 'Avec 11 h de pose et 60 km de plus, le brouillon atteint '+$('#total').textContent+' HT. Rien n’a été envoyé.';
if(desktop.matches && !matchMedia('(pointer:coarse)').matches && !navigator.connection?.saveData){
  const load=(name,next)=>{const s=document.createElement('script');s.src='assets/'+name+'.js';if(next)s.onload=next;document.head.appendChild(s)};
  load('three.min',()=>load('room'));
}