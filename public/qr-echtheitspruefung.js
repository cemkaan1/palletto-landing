(() => {
 'use strict';
 const root=document.querySelector('.qr-main');if(!root)return;
 const e=id=>document.getElementById(id);
 // Decorative pseudo-QR only, deliberately not a scannable code.
 const pattern=root.querySelector('.qr-pattern');
 if(pattern){
  for(let y=0;y<15;y++)for(let x=0;x<15;x++){
   const cell=document.createElement('i');
   const finder=(x<5&&y<5)||(x>9&&y<5)||(x<5&&y>9);
   const cx=x%10,cy=y%10;
   if(finder?(cx===0||cx===4||cy===0||cy===4||(cx===2&&cy===2)):((x*13+y*7+x*y*3)%11<5))cell.classList.add('filled');
   pattern.append(cell);
  }
 }
 const cases={
  valid:{tone:'good',icon:'✓',title:'Echter Palettenschein',text:'Dieser Schein wurde mit Palletto erfasst. Bitte die Angaben mit dem gedruckten Blatt vergleichen.',nr:'PS-2026-00128',date:'18.12.2026 · 10:24 Uhr',qty:[24,18,4,4],sign:'✓ Unterschrift des Empfängers liegt vor.'},
  cancelled:{tone:'bad',icon:'!',title:'Palettenschein storniert',text:'Dieser Schein ist echt, wurde aber am 19.12.2026 storniert. Er hat keine Wirkung mehr.',nr:'PS-2026-00128',date:'18.12.2026 · 10:24 Uhr',qty:[24,18,4,4],sign:'✓ Unterschrift des Empfängers liegt vor.',ref:'Storniert durch PS-2026-00129 · ersetzt durch PS-2026-00130.'},
  correction:{tone:'good',icon:'✓',title:'Echter Korrekturbeleg',text:'Dieser Korrekturbeleg ersetzt den stornierten Palettenschein und enthält die korrigierten Angaben.',nr:'PS-2026-00130',date:'19.12.2026 · 08:15 Uhr',qty:[24,20,4,4],sign:'Korrektur im Büro erfasst.',ref:'Ersetzt PS-2026-00128 (storniert).'},
  reversal:{tone:'good',icon:'✓',title:'Echter Storno-Beleg',text:'Dieser Beleg hebt die Wirkung des ursprünglichen Palettenscheins vollständig auf.',nr:'PS-2026-00129',date:'19.12.2026 · 08:14 Uhr',qty:[18,24,4,4],sign:'Storno im Büro erstellt.',ref:'Hebt PS-2026-00128 vollständig auf.'},
  invalid:{tone:'bad',icon:'×',title:'Nicht bestätigt',text:'Zu diesem Prüfcode gibt es keinen passenden Palettenschein. Bitte den Beleg nicht ungeprüft akzeptieren und beim ausstellenden Unternehmen nachfragen.'}
 };
 function render(key){
  const c=cases[key];if(!c)return;
  root.querySelectorAll('[data-case]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.case===key)));
  e('qr-result-banner').className='qr-result-banner is-'+c.tone;
  e('qr-result-icon').textContent=c.icon;e('qr-result-title').textContent=c.title;e('qr-result-text').textContent=c.text;
  e('qr-result-details').hidden=!c.nr;
  if(c.nr){e('qr-detail-number').textContent=c.nr;e('qr-detail-date').textContent=c.date;['qr-ep-out','qr-ep-in','qr-gb-out','qr-gb-in'].forEach((id,i)=>e(id).textContent=c.qty[i]);e('qr-sign-status').textContent=c.sign;e('qr-ref').hidden=!c.ref;e('qr-ref').textContent=c.ref||'';}
 }
 root.querySelectorAll('[data-case]').forEach(b=>b.addEventListener('click',()=>render(b.dataset.case)));
})();
