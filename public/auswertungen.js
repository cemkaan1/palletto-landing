(() => {
 'use strict';
 const root = document.querySelector('.aw-main'); if (!root) return;
 const data = {
  epal:{name:'Europaletten',month:[[160,100,80],[90,60,50],[-10,20,30]],week:[[175,30,25],[95,20,15],[-16,5,9]]},
  gibo:{name:'Gitterboxen',month:[[12,20,14],[8,10,9],[0,0,2]],week:[[17,8,7],[8,3,2],[-2,0,0]]}
 };
 let art='epal',period='month';
 const fmt=n=>n.toLocaleString('de-DE').replace('-', '−');
 const signed=n=>n>0?'+'+fmt(n):fmt(n);
 const el=id=>document.getElementById(id);
 function render(){
  const model=data[art], rows=model[period].map(([opening,out,incoming],i)=>({name:'Kunde '+String.fromCharCode(65+i),opening,out,incoming,saldo:opening+out-incoming}));
  const sum=k=>rows.reduce((total,row)=>total+row[k],0);
  el('aw-opening').textContent=fmt(sum('opening'));el('aw-out').textContent=fmt(sum('out'));el('aw-in').textContent=fmt(sum('incoming'));el('aw-net').textContent=signed(sum('saldo'));
  const positive=rows.reduce((n,r)=>n+Math.max(0,r.saldo),0),negative=rows.reduce((n,r)=>n+Math.max(0,-r.saldo),0);
  el('aw-side').textContent=fmt(positive)+' bei Kunden · '+fmt(negative)+' Verpflichtungen';el('aw-caption').textContent='Kundenkonten · '+model.name;
  const filter=el('aw-filter').value;
  const visible=rows.filter(r=>filter==='all'||(filter==='positive'&&r.saldo>0)||(filter==='negative'&&r.saldo<0));
  el('aw-rows').replaceChildren(...visible.map(r=>{
   const tr=document.createElement('tr'); const name=document.createElement('th');name.scope='row';name.textContent=r.name;tr.append(name);
   [r.opening,r.out,r.incoming].forEach(n=>{const td=document.createElement('td');td.textContent=fmt(n);tr.append(td);});
   const td=document.createElement('td'),span=document.createElement('span');span.className=r.saldo>0?'aw-positive':r.saldo<0?'aw-negative':'aw-neutral';span.textContent=r.saldo>0?'Kunde hat '+fmt(r.saldo):r.saldo<0?'Wir schulden '+fmt(-r.saldo):'Ausgeglichen';td.append(span);tr.append(td);return tr;
  }));
  root.querySelectorAll('[data-art]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.art===art)));
  root.querySelectorAll('[data-period]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.period===period)));
 }
 root.querySelectorAll('[data-art]').forEach(b=>b.addEventListener('click',()=>{art=b.dataset.art;render()}));
 root.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{period=b.dataset.period;render()}));
 el('aw-filter').addEventListener('change',render);
 render();
})();
