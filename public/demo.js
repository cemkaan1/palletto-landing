const form=document.getElementById('request-demo');
const sections=[...form.querySelectorAll('[data-step]')];
const progress=document.querySelector('.demo-progress'),caption=document.getElementById('step-caption'),number=document.getElementById('step-number');
const titles=['Geschäftliche E-Mail','Deine Kontaktdaten','Dein Einsatzbereich'];
const status=document.getElementById('demo-status'),submit=form.querySelector('button[type="submit"]');
let step=1,sending=false,requestId=crypto.randomUUID();
function showStep(value){
 step=value;sections.forEach(section=>{section.hidden=Number(section.dataset.step)!==step});
 caption.textContent=titles[step-1];number.textContent='Schritt '+step+' von 3';progress.setAttribute('aria-valuenow',String(step));
 [...progress.children].forEach((el,i)=>{el.classList.toggle('complete',i<step-1);el.classList.toggle('current',i===step-1)});
 if(step===3){document.getElementById('review-company').textContent=form.elements.company.value.trim();document.getElementById('review-email').textContent=form.elements.email.value.trim()}
 sections[step-1].querySelector('input,select,textarea')?.focus({preventScroll:true});
}
function isValid(){
 const fields=[...sections[step-1].querySelectorAll('input,select,textarea')];
 for(const field of fields){if(field.required&&field.type!=='checkbox'&&!field.value.trim())field.setCustomValidity('Bitte fülle dieses Feld aus.');else field.setCustomValidity('');if(!field.checkValidity()){field.reportValidity();field.focus();return false}}
 return true;
}
function next(){if(isValid()&&step<3)showStep(step+1)}
form.querySelectorAll('[data-next]').forEach(button=>button.addEventListener('click',next));
form.querySelectorAll('[data-back]').forEach(button=>button.addEventListener('click',()=>{if(!sending)showStep(Math.max(1,step-1))}));
form.addEventListener('input',e=>{e.target.setCustomValidity?.('');status.hidden=true});
form.addEventListener('submit',async e=>{
 e.preventDefault();if(step<3){next();return}if(!isValid()||sending)return;
 sending=true;submit.disabled=true;submit.textContent='Wird übermittelt …';status.hidden=true;
 try{
  const data=Object.fromEntries(new FormData(form));data.privacy=form.elements.privacy.checked;data.requestId=requestId;
  const response=await fetch('/api/demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const body=await response.json();
  if(!response.ok||!body.ok)throw Error(body.error||'Die Anfrage konnte nicht gesendet werden.');
  form.reset();form.hidden=true;progress.hidden=true;document.querySelector('.demo-progress-label').hidden=true;document.getElementById('demo-success').hidden=false;try{window.pallettoTrack&&window.pallettoTrack.demoTour()}catch(_){}
 }catch(error){status.textContent=error.message||'Bitte versuche es erneut.';status.classList.add('error');status.hidden=false}
 finally{sending=false;submit.disabled=false;submit.textContent='Demo anfragen'}
});
