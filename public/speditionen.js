(() => {
  const keys=['drivers','cases','minutes','days','rate'];
  const defaults=[12,3,3,22,30];
  const fields=keys.map(k=>document.getElementById('sp-'+k));
  if(fields.some(f=>!f))return;
  const number=new Intl.NumberFormat('de-DE',{maximumFractionDigits:1});
  const currency=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
  function change(){
    const v=fields.map(f=>Math.min(Number(f.max),Math.max(0,Number(f.value)||0)));
    const hours=v[0]*v[1]*v[2]*v[3]/60;
    document.getElementById('sp-hours').textContent=number.format(hours)+' h';
    document.getElementById('sp-money').textContent=currency.format(hours*v[4]);
    document.getElementById('sp-annual').textContent=currency.format(hours*v[4]*12);
  }
  fields.forEach(f=>{f.addEventListener('input',change);f.addEventListener('change',()=>{f.value=Math.min(Number(f.max),Math.max(Number(f.min),Number(f.value)||0));change()});});
  document.getElementById('sp-reset').addEventListener('click',()=>{fields.forEach((f,i)=>f.value=defaults[i]);change()});
  change();
})();
