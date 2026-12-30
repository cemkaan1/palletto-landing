(() => {
  const out = document.getElementById('lc-out'), input = document.getElementById('lc-in');
  const label = document.getElementById('lc-result-label'), detail = document.getElementById('lc-result-detail'), diff = document.getElementById('lc-diff'), err = document.getElementById('lc-calc-error');
  if (!out || !input || !label || !detail || !diff || !err) return;
  const fmt = new Intl.NumberFormat('de-DE');
  function update() {
    const a=out.valueAsNumber, b=input.valueAsNumber;
    if (![a,b].every(v=>Number.isSafeInteger(v)&&v>=0&&v<=999999)) {
      label.textContent='Ungültige Eingabe'; detail.textContent=''; diff.textContent='–'; err.hidden=false; return;
    }
    err.hidden=true; const saldo=a-b;
    label.textContent=saldo>0?'Dein Kunde schuldet dir':saldo<0?'Du schuldest deinem Kunden':'Der Tausch ist ausgeglichen';
    detail.textContent=fmt.format(a)+' abgegeben − '+fmt.format(b)+' zurückgenommen';
    diff.textContent=fmt.format(Math.abs(saldo));
  }
  out.addEventListener('input',update);input.addEventListener('input',update);update();
})();
