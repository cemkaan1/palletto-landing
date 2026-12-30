const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.navigation'),header=document.querySelector('.header');
const menus=[...document.querySelectorAll('.nav-dropdown')];
let switchingTimer;
function closeDropdowns(except=null){menus.forEach(d=>{if(d!==except)d.open=false})}
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Menü öffnen')}
menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Menü schließen':'Menü öffnen');if(!open)closeDropdowns()});
menus.forEach(d=>{
  const summary=d.querySelector('summary');
  summary.addEventListener('click',()=>{clearTimeout(switchingTimer);if(!d.open)closeDropdowns(d)});
  summary.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&matchMedia('(min-width: 1001px)').matches&&menus.some(m=>m.open)&&!d.open){clearTimeout(switchingTimer);switchingTimer=setTimeout(()=>{closeDropdowns(d);d.open=true},120)}});
  summary.addEventListener('pointerleave',()=>clearTimeout(switchingTimer));
});
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{closeMenu();closeDropdowns()}));
document.addEventListener('click',e=>{if(!e.target.closest('.nav-dropdown')&&!e.target.closest('.menu-toggle')){closeDropdowns();if(!header.contains(e.target))closeMenu()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const active=menus.find(d=>d.open);closeDropdowns();if(active)active.querySelector('summary').focus();else if(nav.classList.contains('open')){closeMenu();menu.focus()}}});
