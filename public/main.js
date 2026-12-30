const tabs=[...document.querySelectorAll('[data-tab]')];
function chooseRole(role,focus=false){
  const next=tabs.find(b=>b.dataset.tab===role);if(!next)return;
  tabs.forEach(b=>{const active=b===next;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;document.getElementById(b.getAttribute('aria-controls')).hidden=!active;});
  if(focus)next.focus();
}
tabs.forEach((b,i)=>{b.addEventListener('click',()=>chooseRole(b.dataset.tab));b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i-1+tabs.length)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();chooseRole(tabs[next].dataset.tab,true);});});
document.querySelectorAll('[data-role]').forEach(a=>a.addEventListener('click',()=>chooseRole(a.dataset.role)));
const menu=document.querySelector('.menu-toggle'), nav=document.querySelector('.navigation');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Menü öffnen');}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');});
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{closeMenu();document.querySelectorAll('.nav-dropdown').forEach(d=>d.open=false);}));
document.addEventListener('click',e=>{if(!e.target.closest('.nav-dropdown'))document.querySelectorAll('.nav-dropdown').forEach(d=>d.open=false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();document.querySelectorAll('.nav-dropdown').forEach(d=>d.open=false);}});
const hours=document.getElementById('hours'),rate=document.getElementById('rate');
const eur=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
function updateCalc(){document.getElementById('hours-value').textContent=hours.value+' Std.';document.getElementById('rate-value').textContent=eur(+rate.value);document.getElementById('annual').textContent=eur(+hours.value*+rate.value*52);}
hours.addEventListener('input',updateCalc);rate.addEventListener('input',updateCalc);updateCalc();
