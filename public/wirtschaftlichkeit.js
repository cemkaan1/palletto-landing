(() => {
  const root = document.querySelector('.eco-main');
  if (!root) return;
  const by = id => document.getElementById('eco-' + id);
  const number = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 2});
  const currency = new Intl.NumberFormat('de-DE', {style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2});
  const hours = v => number.format(v) + ' Std.';
  const euro = v => currency.format(v === 0 ? 0 : v);
  const set = (id, value) => { by(id).textContent = value; };
  const rows = by('loss-rows');
  let sequence = 1;
  const defaults = {drivers:12,receipts:3,days:20,rate:30,manual:3,digital:1.5,prevent:0,monthly:'',setup:''};
  function value(input, optional=false) {
    if (optional && input.value.trim() === '' && !input.validity.badInput) {
      input.removeAttribute('aria-invalid'); return null;
    }
    const v=input.valueAsNumber;
    const valid=input.validity.valid && input.value.trim()!=='' && Number.isFinite(v) && v>=0;
    if (valid) input.removeAttribute('aria-invalid'); else input.setAttribute('aria-invalid','true');
    return valid ? v : NaN;
  }
  function calculate() {
    const drivers=value(by('drivers')), receipts=value(by('receipts')), days=value(by('days')), rate=value(by('rate')), manual=value(by('manual')), digital=value(by('digital')), prevent=value(by('prevent')),
      monthly=value(by('monthly'),true),setup=value(by('setup'),true);
    let loss=0;
    rows.querySelectorAll('[data-loss-row]').forEach(row => {
      const q=value(row.querySelector('[data-qty]')),p=value(row.querySelector('[data-price]'));
      loss += q*p;
    });
    const ok=[drivers,receipts,days,rate,manual,digital,prevent,loss,monthly,setup].every(v=>v===null||Number.isFinite(v));
    by('error').hidden=ok;
    by('output').hidden=!ok;
    by('print').disabled=!ok;
    if(!ok){
      set('error','Bitte überprüfe die markierten Eingaben. Mengen müssen gültige ganze Zahlen sein, Prozentwerte zwischen 0 und 100 liegen.');
      set('volume','–'); set('loss-base','–'); set('inline-time','–'); set('inline-money','–'); return;
    }
    const volume=drivers*receipts*days,before=volume*manual/60,after=volume*digital/60,delta=before-after;
    const timeMoney=delta*rate,timeYear=timeMoney*12,lossYear=loss*prevent/100,total=timeYear+lossYear;
    set('volume',number.format(volume)+(volume===1?' Beleg':' Belege'));
    set('loss-base',euro(loss));
    set('time-label',delta<0?'Zusätzliche Bürozeit / Monat':delta===0?'Keine Änderung der Bürozeit / Monat':'Freie Bürozeit / Monat');
    set('time',hours(Math.abs(delta)));
    set('inline-time',hours(Math.abs(delta))+(delta<0?' zusätzliche Bürozeit':delta===0?' Änderung der Bürozeit':' freie Bürozeit'));
    set('inline-money',euro(timeMoney)+' Zeitwert / Monat');
    set('time-money',euro(timeMoney)+' rechnerischer Zeitwert / Monat');
    set('before-h',hours(before));set('after-h',hours(after));set('before-money',euro(before*rate));set('after-money',euro(after*rate));
    const max=Math.max(before,after);
    by('before-bar').style.width=(max===0?0:before/max*100)+'%';
    by('after-bar').style.width=(max===0?0:after/max*100)+'%';
    set('time-year',euro(timeYear));set('loss-year',euro(lossYear));set('total',euro(total));
    by('net-box').hidden=monthly===null;
    if(monthly!==null){
      const net=total-monthly*12-(setup??0);
      set('net-label',setup!==null?'Modellwert im ersten Jahr nach Kosten':'Modellwert / Jahr nach laufenden Kosten');
      set('net',euro(net));
      set('net-note',setup!==null?'Inklusive der angegebenen einmaligen Kosten; kein garantierter Gewinn.':'Ohne einmalige Kosten; kein garantierter Gewinn.');
    }
  }
  function updateRows(){
    const list=[...rows.querySelectorAll('[data-loss-row]')];
    list.forEach(row=>row.querySelector('[data-remove]').hidden=list.length<=1);
    by('add').disabled=list.length>=15;
  }
  function addRow(){
    if(rows.children.length>=15) return;
    const i=++sequence,row=document.createElement('div');
    row.className='eco-loss-row';row.dataset.lossRow='';
    row.innerHTML='<label class="eco-field eco-kind" for="eco-kind-'+i+'">Ladungsträger-Art<input id="eco-kind-'+i+'" type="text" maxlength="60" placeholder="z. B. Gitterbox"></label><label class="eco-field" for="eco-qty-'+i+'">Ersatzstücke / Jahr<input id="eco-qty-'+i+'" data-qty type="number" inputmode="numeric" min="0" max="10000000" step="1" value="0" required></label><label class="eco-field" for="eco-price-'+i+'">Preis / Stück (€)<input id="eco-price-'+i+'" data-price type="number" inputmode="decimal" min="0" max="1000000" step="0.01" value="0" required></label><button class="eco-remove" type="button" data-remove aria-label="Ladungsträger-Art entfernen">×</button>';
    rows.append(row);updateRows();calculate();row.querySelector('input').focus();
  }
  by('add').addEventListener('click',addRow);
  rows.addEventListener('click',e=>{
    if(e.target.matches('[data-remove]')&&rows.children.length>1){e.target.closest('[data-loss-row]').remove();updateRows();calculate();by('add').focus();}
  });
  by('reset').addEventListener('click',()=>{
    for(const [id,v] of Object.entries(defaults))by(id).value=v;
    [...rows.children].slice(1).forEach(row=>row.remove());
    const row=rows.firstElementChild;
    row.querySelector('input[type=text]').value='Europalette';row.querySelector('[data-qty]').value=50;row.querySelector('[data-price]').value=20;
    updateRows();calculate();
  });
  root.addEventListener('input',e=>{if(e.target.matches('input'))calculate();});
  by('print').addEventListener('click',()=>window.print());
  updateRows();calculate();
})();
