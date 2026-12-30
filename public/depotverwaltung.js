/* Interactive presentation only – no connection to Palletto, no persistence. */
(() => {
 const root=document.getElementById('dp-dashboard'); if(!root)return;
 const $=id=>document.getElementById(id),set=(id,val)=>{$(id).textContent=val},fmt=n=>n.toLocaleString('de-DE');
 const depots=[
 {id:'bremen',name:'Bremen',region:'north',date:'12.12.',count:280,owed:80,debt:14,missing:12,gaps:4,status:'Prüfung nötig',tone:'risk',note:'12 Europaletten ungeklärt',hint:'Inventur wartet auf Freigabe · 4 offene Lücken'},
 {id:'dortmund',name:'Dortmund',region:'west',date:'02.11.',count:510,owed:150,debt:36,missing:0,gaps:0,status:'Inventur veraltet',tone:'warn',note:'Datenstand prüfen',hint:'Letzte freigegebene Inventur ist veraltet'},
 {id:'hamburg',name:'Hamburg',region:'north',date:'18.12.',count:420,owed:126,debt:24,missing:0,gaps:2,status:'Aktuell',tone:'ok',note:'2 offene Lücken',hint:'Fehlende Belege prüfen'}
 ];
 const names={all:'Gesamtes Unternehmen',north:'Region Nord',west:'Region West',hamburg:'Depot Hamburg',bremen:'Depot Bremen',dortmund:'Depot Dortmund'};
 function render(scope){
  if(!Object.hasOwn(names,scope))return;
  $('dp-scope').value=scope;
  const ds=depots.filter(d=>scope==='all'||d.region===scope||d.id===scope),sum=k=>ds.reduce((a,d)=>a+d[k],0),single=depots.find(d=>d.id===scope);
  set('dp-scope-name',names[scope]);set('dp-scope-count',`${ds.length} ${ds.length===1?'Depot':'Depots'}`);
  ['count','owed','debt','missing','gaps'].forEach(k=>set('dp-'+k,fmt(sum(k))));
  set('dp-freshness',new Set(ds.map(d=>d.date)).size>1?'Die Inventur-Stichtage unterscheiden sich. Die Summe ist ein Lagebild, kein punktgenauer Gesamtbestand.':`Letzte freigegebene Inventur: ${ds[0].date} Gezählt ist der bestätigte Stichtagsbestand, nicht der laufende Lagerbestand.`);
  $('dp-rows').innerHTML=ds.map(d=>`<tr><td><button type="button" data-depot="${d.id}">${d.name}</button></td><td>${d.date}</td><td>${fmt(d.count)}</td><td><span class="dp-pill ${d.tone}">${d.status}</span></td></tr>`).join('');
  const notes=ds.filter(d=>d.missing||d.gaps||d.status!=='Aktuell');set('dp-attention-count',`${notes.length} ${notes.length===1?'Hinweis':'Hinweise'}`);
  $('dp-attention-list').innerHTML=notes.length?notes.map(d=>`<button type="button" data-depot="${d.id}"><span class="dp-alert-icon ${d.tone==='risk'?'':'warn'}">!</span><span><b>${d.name} · ${d.note}</b><small>${d.hint}</small></span><span class="dp-caret" aria-hidden="true">›</span></button>`).join(''):'<p class="dp-attention-empty">Keine offenen Hinweise in diesem Bereich.</p>';
  $('dp-selected').hidden=!single;
  if(single){set('dp-detail-label',`Depot ${single.name} · Inventur ${single.date}`);set('dp-detail-title',`${fmt(single.count)} Europaletten zuletzt gezählt`);set('dp-detail-text',`${fmt(single.owed)} schulden Kunden dem Depot · ${fmt(single.debt)} schuldet das Depot Kunden · ${fmt(single.missing)} ungeklärter Fehlbestand · ${fmt(single.gaps)} offene Lücken.`);}
 }
 $('dp-scope').addEventListener('change',ev=>render(ev.target.value));
 root.addEventListener('click',ev=>{const btn=ev.target.closest('button[data-depot]');if(btn)render(btn.dataset.depot);});
 $('dp-back').addEventListener('click',()=>render('all'));
 document.querySelectorAll('[data-scope-link]').forEach(a=>a.addEventListener('click',()=>render(a.dataset.scopeLink)));
 render('all');
})();
