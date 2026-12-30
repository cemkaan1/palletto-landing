const board=document.getElementById('flow-board'),canvas=document.getElementById('flow-lines'),ctx=canvas.getContext('2d');
const hub=document.getElementById('node-hub'),org=document.getElementById('node-org'),sources=[...document.querySelectorAll('[data-source]')],outputs=[document.getElementById('node-account'),document.getElementById('node-stock'),document.getElementById('node-record')];
const play=document.getElementById('play-flow'),message=document.getElementById('flow-message'),hubState=document.getElementById('hub-state');
let selected='driver',step=0,run=0,timers=[],animationId=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function rect(el){const b=board.getBoundingClientRect(),r=el.getBoundingClientRect();return {left:r.left-b.left,right:r.right-b.left,top:r.top-b.top,bottom:r.bottom-b.top,x:r.left-b.left+r.width/2,y:r.top-b.top+r.height/2}}
function path(a,b,fromSide,toSide){const pos=(p,s)=>s==='right'?{x:p.right,y:p.y}:s==='left'?{x:p.left,y:p.y}:s==='top'?{x:p.x,y:p.top}:{x:p.x,y:p.bottom};const f=pos(a,fromSide),t=pos(b,toSide);let pts;if(fromSide==='right'||fromSide==='left'){const m=(f.x+t.x)/2;pts=[f,{x:m,y:f.y},{x:m,y:t.y},t]}else{const m=(f.y+t.y)/2;pts=[f,{x:f.x,y:m},{x:t.x,y:m},t]}return pts}
function stroke(pts,active,time,muted=false){ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.lineWidth=active?2:1.1;ctx.strokeStyle=active?(muted?'#8a9ebd':'#ffb453'):'#7690b391';ctx.setLineDash(active?[6,8]:[3,7]);ctx.lineDashOffset=active&&!reduced?-time/35:0;ctx.stroke();ctx.setLineDash([])}
function draw(time=0){const box=board.getBoundingClientRect();if(!box.width||!box.height)return;const dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(box.width*dpr)||canvas.height!==Math.round(box.height*dpr)){canvas.width=Math.round(box.width*dpr);canvas.height=Math.round(box.height*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,box.width,box.height);const mobile=matchMedia('(max-width: 560px)').matches;const h=rect(hub);sources.forEach(el=>stroke(path(rect(el),h,mobile?'bottom':'right',mobile?'top':'left'),el.dataset.source===selected&&step>=1,time));stroke(path(rect(org),h,mobile?'top':'bottom',mobile?'bottom':'top'),step>=2,time,true);outputs.forEach((el,i)=>stroke(path(h,rect(el),mobile?'bottom':'right',mobile?'top':'left'),step>=3,time,selected==='hall'&&i===0))}
function animate(t){draw(t);if(step>0&&step<4&&!reduced)animationId=requestAnimationFrame(animate);else animationId=null}
function startAnimation(){if(!animationId&&!reduced)animationId=requestAnimationFrame(animate);else draw()}
function clearRun(){run++;timers.forEach(clearTimeout);timers=[];if(animationId){cancelAnimationFrame(animationId);animationId=null}}
function resetResults(){clearRun();step=0;hub.classList.remove('active');sources.forEach(el=>el.classList.remove('active'));outputs.forEach(el=>el.classList.remove('done','active','neutral'));hubState.textContent='Bereit zur Erfassung';document.getElementById('account-result').textContent=selected==='hall'?'Keine Kundenbuchung':'Saldo wird berechnet';document.getElementById('stock-result').textContent='Bestandswirkung';document.getElementById('record-result').textContent='Dokumentation';message.textContent=selected==='driver'?'Beispiel: 6 Europaletten abgegeben und 4 abgeholt.':'Beispiel: interner Zugang von 12 Europaletten – ohne Kundensaldo.';play.disabled=false;play.textContent='Beispielbuchung abspielen';draw()}
function choose(role){selected=role;sources.forEach(el=>{const active=el.dataset.source===role;el.classList.toggle('selected',active);el.setAttribute('aria-pressed',String(active))});resetResults()}
sources.forEach(el=>el.addEventListener('click',()=>choose(el.dataset.source)));
document.querySelectorAll('[data-role]').forEach(a=>a.addEventListener('click',()=>choose(a.dataset.role)));
function settle(){step=4;draw();play.disabled=false;play.textContent='Erneut abspielen'}
play.addEventListener('click',()=>{resetResults();const current=run;play.disabled=true;play.textContent='Beispiel wird verarbeitet …';step=1;document.getElementById('source-'+selected).classList.add('active');message.textContent=selected==='driver'?'Die Fahrer-App erfasst die Übergabe.':'Der Hallenmitarbeiter erfasst einen internen Zugang.';startAnimation();const later=(ms,fn)=>timers.push(setTimeout(()=>{if(current===run)fn()},reduced?0:ms));later(680,()=>{step=2;hub.classList.add('active');hubState.textContent='Bewegung zugeordnet';message.textContent='Palletto ordnet die Bewegung dem Standort und dem passenden Vorgang zu.';draw()});later(1450,()=>{step=3;hubState.textContent='Beispiel verarbeitet';outputs.forEach(e=>e.classList.add('done'));const account=document.getElementById('account-result'),stock=document.getElementById('stock-result'),record=document.getElementById('record-result');if(selected==='driver'){account.textContent='+2 EPAL · Kundensaldo';stock.textContent='−2 EPAL · Depotbestand';record.textContent='Palettenschein dokumentiert';message.textContent='Ergebnis: Kundenkonto +2 EPAL, Depotbestand −2 EPAL, Beleg dokumentiert.'}else{outputs[0].classList.remove('done');outputs[0].classList.add('neutral');account.textContent='Kein Kundensaldo betroffen';stock.textContent='+12 EPAL · Depotbestand';record.textContent='Interne Bewegung dokumentiert';message.textContent='Ergebnis: Bestand +12 EPAL, kein Kundensaldo, interne Bewegung dokumentiert.'}draw()});later(2050,settle)});
new ResizeObserver(()=>draw()).observe(board);window.addEventListener('load',()=>draw());document.fonts?.ready.then(()=>draw());resetResults();

const details={
driver:{title:'Digitale Palettenscheine',text:'Fahrer dokumentieren Übergaben direkt vor Ort. Mengen, Unterschriften und Fotos werden je Beleg erfasst. Der Palettenschein kann direkt nach der Erfassung vor Ort per E-Mail versendet werden; im Büro sind die Bewegungen nachvollziehbar.',items:['Abgabe und Rücknahme nach Ladungsträgertyp','Unterschriften von Fahrer und Empfänger, Fotos und kundenbezogene Foto-Pflicht','Direkter E-Mail-Versand des erfassten Belegs','Persönliche Fahrer-Zugangslinks, Mehrsprachigkeit und Offline-Modus','Druckausgabe, Belegnacherfassung und QR-Prüfung'],links:[['Digitale Palettenscheine','/palettenschein-digitalisieren'],['Fahrer-App','/palettentausch-app']]},
stock:{title:'Bestand & Inventur',text:'Sieh die geführten Mengen deiner unterschiedlichen Ladungsträger am Standort, getrennt von deinen Kundenkonten. Bewegungen und Stichtagsinventuren machen Fehlbestände und möglichen Schwund sichtbar.',items:['Zukauf, Verschrottung und Bestandsbewegungen','Unterscheidung der Ladungsträgertypen','Inventuren mit Qualitätsklassifizierung','Soll-Ist-Vergleich und Bewegungsverlauf'],links:[['Ladungsträgerverwaltung','/ladungstraeger-verwaltung']]},
account:{title:'Lademittelkonten & Salden',text:'Verwalte die Konten deiner Kunden und Geschäftspartner, ohne die Salden nach jeder Bewegung von Hand nachzurechnen.',items:['Kundenbilanzen und offene Lademittelforderungen','Anfangssalden und Gegenbuchungen','Verschiedene Ladungsträgertypen','Kundenportal und CSV-Export','Offene Rückgaben nachverfolgen'],links:[['Palettenkonto-Software','/palettenkonto-software'],['Rückforderungen','/rueckforderungen']]},
hall:{title:'Hallenmanagement',text:'Interne Ladungsträgerbewegungen können vor Ort erfasst und einem Depot zugeordnet werden, beispielsweise bei der Containerentladung.',items:['Wareneingang und Warenausgang von Ladungsträgern','Erfassung ohne Empfängerunterschrift','Hallenmitarbeiter und Gerätezuordnung','Zuordnung der Bewegung zum Standort'],links:[['Interaktive Prozessdemo','#bereiche']]},
org:{title:'Depot & Organisation',text:'Strukturiere Palletto passend zu deinen Standorten und Verantwortlichkeiten – von einem einzelnen Betrieb bis zu mehreren Regionen und Depots.',items:['Organisationsstruktur mit Regionen und Depots','Individuelle Mitarbeiter- und Rollenverwaltung','Standortbezogene Bestände','Depotübergreifende Umlagerungen'],links:[['Individuelle Einrichtung besprechen','#einrichtung']]},
control:{title:'Kontrolle & Auswertung',text:'Finde fehlende Belege und mache Abläufe nachvollziehbar. Informiere Kunden über ihre eigenen Konten und stelle Berichte für die weitere Verarbeitung bereit.',items:['Lücken-Check und Nacherfassung','QR-Echtheitsprüfung und Druckhistorie','Kundenportal','CSV, PDF und tägliche E-Mail-Auswertungen','Änderungsprotokolle'],links:[['Lücken-Erkennung','/luecken-erkennung'],['Kundenportal','/kunden-portal'],['QR-Prüfung','/echtheitspruefung-qr-code']]}
};
const dialog=document.getElementById('feature-dialog');let lastTrigger=null;
document.querySelectorAll('[data-detail]').forEach(button=>button.addEventListener('click',()=>{lastTrigger=button;const d=details[button.dataset.detail];document.getElementById('detail-title').textContent=d.title;document.getElementById('detail-text').textContent=d.text;const list=document.getElementById('detail-list');list.replaceChildren(...d.items.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));const links=document.getElementById('detail-links');links.replaceChildren(...d.links.map(([text,href])=>{const a=document.createElement('a');a.textContent=text;a.href=href;a.className='textlink';if(href.startsWith('#'))a.onclick=()=>dialog.close();return a}));dialog.showModal()}));
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>lastTrigger?.focus({preventScroll:true}));
const calcIds=['drivers-calc','receipts-calc','days-calc','rate-calc','manual-calc','digital-calc'];
const calcFields=calcIds.map(id=>document.getElementById(id));
const softwareField=document.getElementById('software-calc'),netPanel=document.getElementById('calc-net');
const eur=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
const fmt=n=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:1}).format(n);
function updateCalc(){
 const error=document.getElementById('calc-error');
 if(calcFields.some(f=>!f.value.trim()||!f.checkValidity()||!Number.isFinite(+f.value))||(softwareField.value.trim()&&(!softwareField.checkValidity()||!Number.isFinite(+softwareField.value)))){
   error.textContent='Bitte gib gültige Werte innerhalb der zulässigen Bereiche ein.';error.hidden=false;
   for(const id of ['monthly-count','manual-cost','digital-cost','manual-hours','digital-hours','saved-hours','saved-money','annual-potential'])document.getElementById(id).textContent='–';netPanel.hidden=true;return;
 }
 error.hidden=true;
 const [drivers,receipts,days,rate,manual,digital]=calcFields.map(f=>+f.value);
 const count=drivers*receipts*days, current=count*manual/60, future=count*digital/60, delta=current-future;
 document.getElementById('monthly-count').textContent=fmt(count);
 document.getElementById('manual-hours').textContent=fmt(current)+' Std.';
 document.getElementById('digital-hours').textContent=fmt(future)+' Std.';
 document.getElementById('manual-cost').textContent=eur(current*rate);
 document.getElementById('digital-cost').textContent=eur(future*rate);
 document.getElementById('calc-result-label').textContent=delta<0?'Rechnerischer Mehraufwand / Monat':'Rechnerisches Zeitpotenzial / Monat';
 document.getElementById('saved-hours').textContent=fmt(Math.abs(delta))+' Std.';
 document.getElementById('saved-money').textContent=eur(Math.abs(delta)*rate)+(delta<0?' zusätzlicher rechnerischer Zeitaufwand':' rechnerischer Zeitwert')+' pro Monat';
 document.getElementById('annual-potential').textContent=eur(Math.abs(delta)*rate*12)+' pro Jahr vor Softwarekosten · Annahme, keine garantierte Geldeinsparung.';
 netPanel.hidden=!softwareField.value.trim();
 if(!netPanel.hidden)document.getElementById('net-value').textContent=eur(delta*rate-(+softwareField.value))+' / Monat';
}
[...calcFields,softwareField].forEach(f=>f.addEventListener('input',updateCalc));updateCalc();

// Separate replacement-cost estimate: no assumed loss reduction or combined savings.
const lossQty=document.getElementById('loss-qty'),lossPrice=document.getElementById('loss-price'),lossCost=document.getElementById('loss-cost'),lossError=document.getElementById('loss-error');
function updateLoss(){
 const valid=[lossQty,lossPrice].every(f=>f.value.trim()&&f.checkValidity()&&Number.isFinite(+f.value));
 lossError.hidden=valid;lossError.textContent=valid?'':'Bitte gib eine gültige Stückzahl und einen gültigen Stückpreis ein.';
 const total=Math.round(+lossQty.value * +lossPrice.value * 100)/100;
 lossCost.textContent=valid?new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',minimumFractionDigits:Number.isInteger(total)?0:2,maximumFractionDigits:2}).format(total):'–';
}
[lossQty,lossPrice].forEach(f=>f.addEventListener('input',updateLoss));updateLoss();
