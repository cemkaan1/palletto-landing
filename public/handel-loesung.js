(() => {
  const stages = [
    {stock:120,partner:120,event:'Ausgabe: −120 im Lager',desc:'120 Behälter sind dem Geschäftspartner zugeordnet.',result:'120 Behälter stehen zur Rückgabe aus. Dein Gesamtbestand von 240 eigenen Behältern bleibt unverändert.'},
    {stock:205,partner:35,event:'Teilrückgabe: +85 im Lager',desc:'Die offene Menge beim Partner sinkt von 120 auf 35 Stück.',result:'35 Behälter stehen noch zur Rückgabe aus. Dein Gesamtbestand von 240 eigenen Behältern bleibt unverändert.'},
    {stock:240,partner:0,event:'Rückgabe: +35 im Lager',desc:'Der Partner hat alle 120 Behälter zurückgegeben.',result:'Keine offene Rückgabe mehr. Alle 240 eigenen Behälter sind wieder im Lager gebucht.'}
  ];
  const byId=id=>document.getElementById(id);
  const buttons=[...document.querySelectorAll('.hdi-stage')];
  const format=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
  function setStage(i) {
    const s=stages[i];
    if(!s)return;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===i)));
    byId('hdi-stock').textContent=s.stock;
    byId('hdi-partner').textContent=s.partner;
    byId('hdi-open').textContent=s.partner+' Stück';
    byId('hdi-value').textContent=format.format(s.partner*24);
    byId('hdi-value').nextElementSibling.textContent=s.partner+' × 24 € angenommener Stückwert';
    byId('hdi-event').textContent=s.event;
    byId('hdi-event-desc').textContent=s.desc;
    byId('hdi-result').textContent=s.result;
    byId('hdi-bar-stock').style.width=(s.stock/240*100)+'%';
    byId('hdi-bar-partner').style.width=(s.partner/240*100)+'%';
  }
  buttons.forEach(b=>b.addEventListener('click',()=>setStage(Number(b.dataset.stage))));
  setStage(1);
})();
