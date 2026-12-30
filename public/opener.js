// The product preview does not create an account or write any real data.
(() => {
  const tabs=[...document.querySelectorAll('[data-opener-tab]')];
  if (!tabs.length) return;
  function select(index, focus=false) {
    tabs.forEach((tab,i)=>{
      const active=i===index;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden=!active;
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>select(index));
    tab.addEventListener('keydown',e=>{
      let target;
      if(e.key==='ArrowRight')target=(index+1)%tabs.length;
      else if(e.key==='ArrowLeft')target=(index+tabs.length-1)%tabs.length;
      else if(e.key==='Home')target=0;
      else if(e.key==='End')target=tabs.length-1;
      else return;
      e.preventDefault();select(target,true);
    });
  });
})();
