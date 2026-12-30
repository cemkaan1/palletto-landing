(() => {
  const num = new Intl.NumberFormat('de-DE');
  const eur = new Intl.NumberFormat('de-DE', {style:'currency',currency:'EUR'});
  const el = (id) => document.getElementById(id);
  const modes = {
    own: {title:'Rechnerischer Eigenbestand',total:1480, value:'Geschätzter Wert · 22.000 €',lager:1050,partner:350,transit:80,desc:'Aus den offenen Kundensalden',note:'Der Eigenbestand ist eine rechnerische Übersicht. Die Inventur bestätigt den tatsächlich gezählten Lagerbestand. Verbindlichkeiten und unbekannte Anfangsbestände müssen getrennt betrachtet werden.'},
    rental: {title:'Verwalteter Mietbestand',total:120, value:'Wiederbeschaffungswert · 2.400 €',lager:65,partner:45,transit:10,desc:'Stückzahlen bei Geschäftspartnern',note:'Miet-Ladungsträger werden separat geführt. Der Wiederbeschaffungswert ist kein eigenes Vermögen und die Partner-Menge keine Tauschforderung.'}
  };
  document.querySelectorAll('[data-stock]').forEach(button => button.addEventListener('click', () => {
    const d=modes[button.dataset.stock];
    document.querySelectorAll('[data-stock]').forEach(b=>{const active=b===button;b.classList.toggle('is-selected',active);b.setAttribute('aria-pressed',String(active));});
    el('bi-stock-title').textContent=d.title;
    el('bi-stock-total').replaceChildren(document.createTextNode(num.format(d.total)+' '),Object.assign(document.createElement('small'),{textContent:'Stück'}));
    el('bi-stock-value').textContent=d.value;
    for(const k of ['lager','partner','transit'])el('bi-'+k).textContent=num.format(d[k]);
    el('bi-partner-desc').textContent=d.desc;el('bi-stock-note').textContent=d.note;
  }));
  const rows=[...document.querySelectorAll('[data-calc-row]')];
  function valid(input) { return input.value!=='' && input.validity.valid; }
  function calculate(){
    let missing=0, loss=0, rentalMissing=0, rentalLoss=0, allValid=true;
    for(const row of rows){
      const count=row.querySelector('[data-count]'), price=row.querySelector('[data-value]'), out=row.querySelector('[data-diff]');
      if(!valid(count)||!valid(price)){allValid=false;out.textContent='–';out.classList.remove('is-ok','is-positive');continue;}
      const delta=Number(count.value)-Number(row.dataset.soll), short=Math.max(0,-delta), cost=short*Math.round(Number(price.value)*100);
      out.textContent=delta<0?'−'+num.format(-delta):delta>0?'+'+num.format(delta):'0';
      out.classList.toggle('is-ok',delta===0);out.classList.toggle('is-positive',delta>0);
      if(row.dataset.rental){rentalMissing+=short;rentalLoss+=cost;}else{missing+=short;loss+=cost;}
    }
    el('bi-missing').textContent=allValid?num.format(missing)+' Stück':'–';
    el('bi-loss').textContent=allValid?eur.format(loss/100):'–';
    el('bi-rental-loss').textContent=allValid?eur.format(rentalLoss/100):'–';
    el('bi-rental-missing').textContent=allValid?num.format(rentalMissing)+' fehlende Stück':'Bitte gültige Werte eingeben.';
  }
  rows.forEach(row=>row.querySelectorAll('input').forEach(input=>input.addEventListener('input',calculate)));
  el('bi-reset')?.addEventListener('click',()=>{rows.forEach(row=>row.querySelectorAll('input').forEach(input=>{input.value=input.defaultValue;}));calculate();});
  calculate();
})();
