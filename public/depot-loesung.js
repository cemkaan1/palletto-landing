(() => {
  const tabs=[...document.querySelectorAll('.dl-stage')], next=document.getElementById('dl-next');
  if(!next||tabs.length!==3)return;
  const states=[
    {north:600,transit:0,south:300,description:'Die 80 Europaletten stehen noch im Quell-Depot. Die Umlagerung wurde noch nicht versendet.',button:'Versand erfassen'},
    {north:520,transit:80,south:300,description:'80 Europaletten wurden versendet. Der Bestand im Quell-Depot sinkt; beim Ziel-Depot sind sie noch nicht angekommen.',button:'Empfang bestätigen'},
    {north:520,transit:0,south:380,description:'Das Ziel-Depot bestätigt alle 80 Europaletten. Sie zählen jetzt zum Lagerbestand des Ziel-Depots; die offene Umlagerung ist abgeschlossen.',button:'Beispiel neu starten'}];
  let step=0;
  const fmt=new Intl.NumberFormat('de-DE');
  function setStep(n){
    step=n;const s=states[n];
    for(const key of ['north','transit','south']){
      document.getElementById('dl-'+key).textContent=fmt.format(s[key]);
      document.getElementById('dl-bar-'+key).style.width=Math.min(100,s[key]/600*100)+'%';
    }
    document.getElementById('dl-total').textContent=fmt.format(s.north+s.transit+s.south)+' Stück';
    document.getElementById('dl-stage-text').textContent=s.description;
    next.textContent=s.button;
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===n)));
  }
  tabs.forEach((t,i)=>t.addEventListener('click',()=>setStep(i)));
  next.addEventListener('click',()=>setStep((step+1)%3));
  setStep(0);
})();
