(() => {
  const root=document.querySelector('.pk-demo-shell');
  if (!root) return;
  const number=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
  const defaults={epal:{name:'Europaletten',singular:'Europalette',start:12,out:24,in:18},box:{name:'Gitterboxen',singular:'Gitterbox',start:0,out:0,in:2},roll:{name:'Rollcontainer',singular:'Rollcontainer',start:0,out:1,in:1}};
  let state=structuredClone(defaults), active='epal';
  const byId=id=>document.getElementById(id);
  const fields={start:byId('pk-start'),out:byId('pk-out'),in:byId('pk-in')};
  const balance=byId('pk-balance'), panel=root.querySelector('.pk-demo-balance');
  const total=d=>d.start+d.out-d.in;
  const signed=n=>n>0?'+'+number.format(n):n<0?'−'+number.format(Math.abs(n)):'0';
  const safe=(n,min)=>Math.min(999999,Math.max(min,Number.isFinite(n)?Math.trunc(n):0));
  const read=()=>{ for(const k of Object.keys(fields)) state[active][k]=safe(fields[k].valueAsNumber,k==='start'?-999999:0); };
  function render(syncFields=false) {
    const d=state[active], saldo=total(d);
    if(syncFields) for(const k of Object.keys(fields)) fields[k].value=String(d[k]);
    byId('pk-active-name').textContent=d.name;
    for(const k of Object.keys(state)) byId('pk-type-'+k).textContent=signed(total(state[k]));
    root.querySelectorAll('[data-pk-type]').forEach(btn=>{
      const selected=btn.dataset.pkType===active;
      btn.classList.toggle('active',selected);btn.setAttribute('aria-pressed',String(selected));
    });
    balance.firstChild.nodeValue=signed(saldo);
    panel.dataset.status=saldo>0?'open':saldo<0?'owe':'settled';
    const count=number.format(Math.abs(saldo)), unit=Math.abs(saldo)===1?d.singular:d.name;
    byId('pk-indicator').textContent=saldo>0?'Kunde hat '+count+' '+unit:saldo<0?'Wir schulden '+count+' '+unit:'Ausgeglichen';
    byId('pk-explain').textContent=saldo>0?count+' '+unit+(Math.abs(saldo)===1?' steht':' stehen')+' laut Konto noch beim Kunden.':saldo<0?'Du musst laut Konto noch '+count+' '+unit+' an den Kunden zurückgeben.':'Für diesen Ladungsträgertyp steht laut Konto keine Rückgabe mehr aus.';
    byId('pk-old').textContent=signed(d.start);byId('pk-out-show').textContent=signed(d.out);byId('pk-in-show').textContent=signed(-d.in);byId('pk-end').textContent=signed(saldo);
  }
  for(const field of Object.values(fields)){
    field.addEventListener('input',()=>{read();render();});
    field.addEventListener('change',()=>{read();render(true);});
  }
  root.querySelectorAll('[data-pk-type]').forEach(button=>button.addEventListener('click',()=>{read();active=button.dataset.pkType;render(true);}));
  byId('pk-reset').addEventListener('click',()=>{state=structuredClone(defaults);active='epal';render(true);});
  render(true);
})();
