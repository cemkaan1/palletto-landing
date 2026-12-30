(() => {
  const get = id => document.getElementById(id);
  const fields = [get('ps-type'),get('ps-out'),get('ps-in'),get('ps-note')];
  const [type,out,input,note] = fields;
  if (fields.some(el => !el)) return;
  const fmt = new Intl.NumberFormat('de-DE');
  function update() {
    const a=out.valueAsNumber,b=input.valueAsNumber;
    get('ps-doc-type').textContent=type.value;
    get('ps-doc-note').textContent=note.value.trim() || 'Keine Notiz';
    const valid=[a,b].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=99999);
    get('ps-error').hidden=valid;
    get('ps-doc-out').textContent=valid?fmt.format(a):'–';
    get('ps-doc-in').textContent=valid?fmt.format(b):'–';
    const delta=a-b;
    get('ps-doc-diff').textContent=valid?(delta>0?'+':delta<0?'−':'')+fmt.format(Math.abs(delta)):'–';
    get('ps-doc-direction').textContent=!valid?'Bitte prüfe die Mengen.':delta>0?`Dein Kunde schuldet dir ${fmt.format(delta)} Stück.`:delta<0?`Du schuldest deinem Kunden ${fmt.format(-delta)} Stück.`:'Der Tausch ist ausgeglichen.';
  }
  for(const field of fields){field.addEventListener('input',update);field.addEventListener('change',update)}
  get('ps-reset').addEventListener('click',()=>{type.value='Europaletten';out.value='12';input.value='8';note.value='2 Ladungsträger beschädigt – Demo';update()});
  update();
})();
