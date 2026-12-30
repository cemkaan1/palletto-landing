(() => {
  const panel = document.getElementById('portal-vorschau');
  if (!panel) return;
  const data = {
    epal: {name:'Europaletten',received:30,returned:6,label:'Aktueller Saldo',rows:[{nr:'PS-0001',date:'15.12.',received:30,returned:0,after:30},{nr:'PS-0002',date:'18.12.',received:0,returned:6,after:24}]},
    gb: {name:'Gitterboxen',received:10,returned:4,label:'Aktueller Saldo',rows:[{nr:'PS-0001',date:'15.12.',received:10,returned:0,after:10},{nr:'PS-0002',date:'18.12.',received:0,returned:4,after:6}]},
    chep: {name:'CHEP-Paletten',received:8,returned:3,label:'Verwalteter Mietbestand',rows:[{nr:'PS-0001',date:'15.12.',received:8,returned:0,after:8},{nr:'PS-0002',date:'18.12.',received:0,returned:3,after:5}]}
  };
  let art = 'epal', newest = true;
  const by = id => document.getElementById(id);
  const dialog = by('kp-dialog');
  const render = () => {
    const d = data[art];
    panel.querySelectorAll('[data-kp-art]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kpArt===art)));
    by('kp-balance-label').textContent=d.label;
    by('kp-balance').textContent=d.received-d.returned;
    by('kp-balance-text').textContent=d.name+' bei Ihnen'+(art==='chep'?' · kein Tauschsaldo':'');
    by('kp-received').textContent=d.received;
    by('kp-returned').textContent=d.returned;
    by('kp-sort').innerHTML=newest?'Neueste zuerst <span aria-hidden="true">↓</span>':'Älteste zuerst <span aria-hidden="true">↑</span>';
    by('kp-rows').innerHTML=(newest?[1,0]:[0,1]).map(i=>{const z=d.rows[i];return '<tr><td><strong>'+z.nr+'</strong><small>'+z.date+'</small></td><td>'+z.received+'</td><td>'+z.returned+'</td><td><b>'+z.after+'</b></td><td><button class="kp-doc-btn" type="button" data-kp-receipt="'+i+'">Ansehen ↗</button></td></tr>'}).join('');
  };
  panel.addEventListener('click', e=>{
    const tab=e.target.closest('[data-kp-art]'), receipt=e.target.closest('[data-kp-receipt]');
    if(tab){art=tab.dataset.kpArt;render();}
    if(receipt){
      const d=data[art],r=d.rows[Number(receipt.dataset.kpReceipt)];
      if(!r)return;
      by('kp-dialog-id').textContent=r.nr+' · '+r.date;
      by('kp-dialog-data').innerHTML=[['Ladungsträger',d.name],['Erhalten',r.received+' Stück'],['Zurückgegeben',r.returned+' Stück'],['Stand danach',r.after+' Stück'],['Kontotyp',art==='chep'?'Miete · keine Tauschforderung':'Tauschkonto']].map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+v+'</dd></div>').join('');
      dialog.showModal();
    }
  });
  by('kp-sort').addEventListener('click',()=>{newest=!newest;render()});
  by('kp-dialog-close').addEventListener('click',()=>dialog.close());
  by('kp-dialog-back').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click', e=>{if(e.target===dialog)dialog.close()});
  render();
})();
