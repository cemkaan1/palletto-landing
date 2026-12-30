(() => {
  const rows=[...document.querySelectorAll('.lgs-table-row')];
  const reset=document.getElementById('lgs-reset');
  if(rows.length!==3||!reset)return;
  const number=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
  const currency=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
  function calculate(){
    let missing=0,extra=0,cost=0;
    for(const row of rows){
      const input=row.querySelector('input'), expected=Number(row.dataset.expected);
      const actual=Math.min(Number(input.max),Math.max(0,Math.floor(Number(input.value)||0)));
      const diff=actual-expected,delta=row.querySelector('.lgs-delta');
      delta.classList.remove('is-minus','is-even','is-plus');
      delta.classList.add(diff<0?'is-minus':diff>0?'is-plus':'is-even');
      delta.querySelector('[data-delta]').textContent=(diff<0?'−':diff>0?'+':'')+number.format(Math.abs(diff));
      if(diff<0){missing-=diff;cost-=diff*Number(row.dataset.value);}
      else{extra+=diff;}
    }
    document.getElementById('lgs-missing').textContent=number.format(missing)+' Stück';
    document.getElementById('lgs-extra').textContent=number.format(extra)+' Stück';
    document.getElementById('lgs-cost').textContent=currency.format(cost);
  }
  rows.forEach(row=>{const input=row.querySelector('input');input.addEventListener('input',calculate);input.addEventListener('change',()=>{input.value=Math.min(Number(input.max),Math.max(0,Math.floor(Number(input.value)||0)));calculate()});});
  reset.addEventListener('click',()=>{rows.forEach(row=>{const input=row.querySelector('input');input.value=input.defaultValue;});calculate()});
  calculate();
})();
