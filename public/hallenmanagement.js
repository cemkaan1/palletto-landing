/* Local, illustrative calculator only; no storage or requests. */
(() => {
  const root = document.getElementById('hm-demo'); if (!root) return;
  const $ = id => document.getElementById(id);
  const modes = {
    customer: {title:'Warenausgang', direction:'↑', field:'Geschäftspartner', value:'Kunde A', result:'Lager und Kundenkonto', text:'Der Ausgang reduziert den Lagerbestand. Die abgegebenen Ladungsträger werden dem Kunden zugeordnet.', second:'Kunde A · bei Partner', document:'Digitaler Palettenschein', desc:'Mit Mengen, Geschäftspartner und nachvollziehbarem Buchungsverlauf.'},
    internal: {title:'Wareneingang', direction:'↓', field:'Buchungsart', value:'Interner Zugang · ohne Partner', result:'Nur der Lagerbestand', text:'Der Zugang erhöht den Bestand im Depot Nord. Ohne Geschäftspartner entsteht keine neue Kundenforderung.', second:'Kunde A · unverändert', document:'Interne Hallenbuchung', desc:'Die Bewegung bleibt im Bestandsprotokoll nachvollziehbar.'},
    transfer: {title:'Umlagerung', direction:'⇄', field:'Zieldepot', value:'Depot Süd', result:'Vom Ausgang bis zum Empfang', text:'Der Ausgang reduziert Depot Nord. Die Mengen bleiben unterwegs, bis Depot Süd den Empfang bestätigt.', second:'Depot Süd · Bestand', document:'Offene Umlagerung', desc:'Das Zieldepot bestätigt den Empfang separat.'}
  };
  let mode='customer', e=12,g=4,step=0;
  const set=(id,value)=>{$(id).textContent=value;};
  const pair=(before,after)=>`${before} → ${after}`;
  function update(){
    const m=modes[mode],trans=mode==='transfer',internal=mode==='internal',received=trans&&step===2;
    root.querySelectorAll('[data-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode)));
    set('hm-action-title',m.title);set('hm-direction',m.direction);set('hm-field-label',m.field);set('hm-field-value',m.value);
    set('hm-epal',e);set('hm-gibo',g);set('hm-total',`${e+g} Stück`);
    set('hm-result-title',m.result);set('hm-result-text',received?'Depot Süd hat den Empfang bestätigt. Die Mengen stehen jetzt im Zielbestand und werden nicht mehr als unterwegs geführt.':m.text);
    set('hm-result-status',step===0?'Vorschau':received?'Empfangen (Simulation)':'Gebucht (Simulation)');
    set('hm-stock-e',pair(120,120+(internal?e:-e)));set('hm-stock-g',pair(32,32+(internal?g:-g)));
    set('hm-second-title',m.second);
    set('hm-second-e',trans?pair(80,80+(received?e:0)):pair(18,18+(internal?0:e)));
    set('hm-second-g',trans?pair(10,10+(received?g:0)):pair(6,6+(internal?0:g)));
    $('hm-transit').hidden=!trans;set('hm-transit-value',received?'0 / 0':`${e} / ${g}`);
    $('hm-receive').disabled=!(trans&&step===1);set('hm-receive',received?'Empfang bestätigt ✓':'Empfang simulieren →');
    set('hm-document',received?'Empfang dokumentiert':m.document);set('hm-document-desc',received?'Depot Süd wurde zugebucht; der Transport ist abgeschlossen.':m.desc);
    $('hm-book').disabled=step!==0||e+g===0;set('hm-book',step===0?'Buchung simulieren':'Buchung simuliert ✓');
    root.querySelectorAll('[data-counter]').forEach(btn=>{const val=btn.dataset.counter==='epal'?e:g;const max=btn.dataset.counter==='epal'?120:32;btn.disabled=step!==0||(btn.dataset.delta==='-1'?val<=0:val>=max);});
    set('hm-message',step===0?(e+g===0?'Wähle mindestens einen Ladungsträger.':'Verändere die Mengen oder buche die Bewegung.'):received?'Empfang simuliert. Keine Ladungsträger mehr unterwegs.':trans?'Versand simuliert. Bestätige jetzt den Empfang.':'Buchung simuliert. Die Mengen sind zugeordnet.');
  }
  root.querySelectorAll('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>{mode=btn.dataset.mode;step=0;update();}));
  document.querySelectorAll('[data-demo-mode]').forEach(link=>link.addEventListener('click',()=>{mode=link.dataset.demoMode;step=0;update();}));
  root.querySelectorAll('[data-counter]').forEach(btn=>btn.addEventListener('click',()=>{if(step!==0)return;const d=Number(btn.dataset.delta);if(btn.dataset.counter==='epal') e=Math.max(0,Math.min(120,e+d));else g=Math.max(0,Math.min(32,g+d));update();}));
  $('hm-book').addEventListener('click',()=>{if(step===0&&e+g>0){step=1;update();}});
  $('hm-receive').addEventListener('click',()=>{if(mode==='transfer'&&step===1){step=2;update();}});
  $('hm-reset').addEventListener('click',()=>{step=0;e=12;g=4;update();});update();
})();
