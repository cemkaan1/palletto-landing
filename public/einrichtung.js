(() => {
 const lists = {
  fahrer: ['Übersicht deiner Ladungsträger-Arten','Kunden- und Partnerstammdaten','Bestehende Kontensalden, sofern vorhanden','Fahrer und zuständige Mitarbeiter im Büro','Ein typischer Übergabe- oder Tauschvorgang'],
  halle: ['Ladungsträger-Arten und Zustandsklassen','Lagerbereiche und Depot','Bekannte Startbestände oder geplante Eröffnungsinventur','Hallenmitarbeiter und Verantwortliche','Typische Ein- und Ausgänge'],
  depots: ['Liste der Depots und Standorte','Ladungsträger-Arten je Standort','Bestandsdaten und Kontensalden, sofern vorhanden','Mitarbeiter und Zugriffsrechte je Standort','Typische Umlagerungen und Zuständigkeiten']
 };
 const keys = Object.keys(lists), state = Object.fromEntries(keys.map(k => [k, new Set()]));
 let active = 'fahrer';
 const buttons = [...document.querySelectorAll('.setup-option')], container = document.getElementById('setup-items');
 if (!container) return;
 function progress() { const n=state[active].size, total=lists[active].length;document.getElementById('setup-progress').textContent=`${n} von ${total} vorbereitet`;document.getElementById('setup-progress-bar').style.width=`${n/total*100}%`; }
 function show(key) { active=key; const btn=buttons.find(b=>b.dataset.choice===key); document.getElementById('setup-list-title').textContent=btn.querySelector('strong').textContent;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));container.replaceChildren(...lists[key].map((s,i)=>{const label=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');input.type='checkbox';input.checked=state[key].has(i);input.addEventListener('change',()=>{if(input.checked)state[key].add(i);else state[key].delete(i);progress()});span.textContent=s;label.append(input,span);return label}));progress(); }
 buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.choice)));show(active);
})();
