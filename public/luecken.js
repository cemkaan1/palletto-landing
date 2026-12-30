(() => {
  const demo = document.querySelector('#lu-demo');
  if (!demo) return;
  const $ = sel => demo.querySelector(sel);
  const initial = () => ({
    mi: {date:'Mittwoch, 09.12.', short:'09.12.', state:'open', prints:0, history: [{title:'Offene Lücke erkannt', detail:'09.12. · erwarteter Beleg fehlt'}]},
    fr: {date:'Freitag, 11.12.', short:'11.12.', state:'printed', prints:1, history: [{title:'Offene Lücke erkannt', detail:'11.12. · erwarteter Beleg fehlt'}, {title:'Formular gedruckt', detail:'11.12. · 15:20 Uhr · Büro'}]},
  });
  let cases = initial();
  let selected = 'mi';
  let action = null;
  const isOpen = c => c.state === 'open' || c.state === 'printed';
  const resetDetail = () => {
    action = null;
    $('#lu-action-detail').hidden = true;
    $('#lu-reason-field').hidden = true;
    $('#lu-reason').value = '';
    $('#lu-confirm').disabled = false;
  };
  function render(message) {
    const current = cases[selected];
    const open = Object.values(cases).filter(isOpen).length;
    $('#lu-open').textContent = String(open);
    $('#lu-closed').textContent = String(4 - open);
    Object.entries(cases).forEach(([key,c]) => {
      const day = $(`[data-day="${key}"]`);
      day.dataset.state = c.state;
      day.classList.toggle('active', key === selected);
      day.setAttribute('aria-pressed',String(key === selected));
      day.querySelector('.lu-day-icon').textContent = isOpen(c) ? '!' : '✓';
      day.querySelector('b').textContent = ({open:'Beleg fehlt',printed:'Gedruckt',done:'Beleg da',reason:'Abgehakt'})[c.state];
      day.querySelector('small').textContent = c.state === 'printed' ? 'Beleg fehlt' : c.state === 'reason' ? 'Mit Grund' : 'Fahrtag';
    });
    $('#lu-date').textContent = current.date;
    const label = $('#lu-case-status');
    label.className = 'lu-status ' + (current.state === 'reason' ? 'neutral' : current.state);
    label.textContent = current.state === 'printed' ? current.prints + ' × gedruckt · offen' : ({open:'Offene Lücke',done:'Beleg erfasst',reason:'Begründet abgehakt'})[current.state];
    $('#lu-case-text').textContent = ({
      open:'Der Fahrer war unterwegs. Für den festen Kunden wird ein Schein erwartet, es liegt aber keiner vor.',
      printed:'Das Formular wurde gedruckt. Solange weder ein Beleg noch eine Begründung vorliegt, bleibt diese Lücke offen.',
      done:'Der vorhandene Beleg wurde im Beispiel mit dem ursprünglichen Liefertag nacherfasst. Die Lücke ist geschlossen.',
      reason:'Der Vorgang wurde im Beispiel mit einem dokumentierten Grund geschlossen. Es wurde keine Mengenbuchung erzeugt.'
    })[current.state];
    $('#lu-controls').querySelectorAll('button').forEach(button => button.disabled = !isOpen(current));
    $('#lu-controls [data-action="print"] b').textContent = current.prints ? 'Erneut drucken' : 'Formular drucken';
    $('#lu-history').replaceChildren(...current.history.map(event => {
      const li = document.createElement('li');
      const dot = document.createElement('span');dot.className='lu-history-dot';dot.setAttribute('aria-hidden','true');
      const div = document.createElement('div'), title = document.createElement('b'), detail = document.createElement('small');
      title.textContent=event.title;detail.textContent=event.detail;div.append(title,detail);li.append(dot,div);return li;
    }));
    $('#lu-feedback').textContent = message || (isOpen(current) ? 'Wähle eine Aktion. Beim Drucken bleibt die Lücke offen.' : 'Dieser Vorgang ist abgeschlossen. Wähle den anderen Tag oder setze das Beispiel zurück.');
  }
  demo.querySelectorAll('button[data-day]').forEach(button => button.addEventListener('click', () => {
    selected = button.dataset.day;resetDetail();render();
  }));
  demo.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
    if (!isOpen(cases[selected])) return;
    action = button.dataset.action;
    $('#lu-action-detail').hidden = false;
    $('#lu-reason-field').hidden = action !== 'reason';
    $('#lu-reason').value='';
    $('#lu-confirm').disabled=action==='reason';
    const copy = {
      print:['Formular für eine Nachfrage','Im echten System wird das Formular gedruckt und der Druck dokumentiert. Hier wird nur der Status simuliert.','Druck simulieren'],
      backfill:['Vorhandenen Beleg nacherfassen','Im echten System sind Kunde, Fahrer und Liefertag vorbelegt. Nach Mengen- und Belegangaben folgt eine Prüfung vor dem Speichern. Hier wird die abgeschlossene Nacherfassung simuliert.','Nacherfassung simulieren'],
      reason:['Kein Beleg erforderlich','Nur abhaken, wenn keine Erfassung erwartet werden musste. Die Begründung wird dokumentiert.','Lücke begründet schließen']
    }[action];
    const b=document.createElement('strong');b.textContent=copy[0];
    const p=document.createElement('p');p.textContent=copy[1];
    $('#lu-action-text').replaceChildren(b,p);
    $('#lu-confirm').textContent=copy[2];
    if(action==='reason') $('#lu-reason').focus(); else $('#lu-confirm').focus();
  }));
  $('#lu-reason').addEventListener('change',()=>$('#lu-confirm').disabled=!$('#lu-reason').value);
  $('#lu-cancel').addEventListener('click',()=> {const old=action;resetDetail();$(`[data-action="${old}"]`).focus();});
  $('#lu-confirm').addEventListener('click', () => {
    const c=cases[selected];if(!action||!isOpen(c))return;
    if(action==='reason'&&!$('#lu-reason').value)return;
    const timestamp=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
    const detail='Vorschau · '+timestamp+' Uhr · Büro';
    let msg='';
    if(action==='print'){c.state='printed';c.prints++;c.history.push({title:'Formular gedruckt ('+c.prints+' ×)',detail});msg='Formular gedruckt. Die offene Lücke bleibt bestehen.';}
    if(action==='backfill'){c.state='done';c.history.push({title:'Beleg nacherfasst',detail:detail+' · Liefertag '+c.short});msg='Beleg nacherfasst. Die Lücke ist geschlossen.';}
    if(action==='reason'){c.state='reason';c.history.push({title:'Begründet abgehakt',detail:detail+' · '+$('#lu-reason').value});msg='Begründet abgehakt. Die Lücke ist geschlossen.';}
    resetDetail();render(msg);$(`[data-day="${selected}"]`).focus({preventScroll:true});
  });
  $('#lu-reset').addEventListener('click',()=>{cases=initial();selected='mi';resetDetail();render('Beispiel zurückgesetzt. Zwei Lücken sind offen.');});
  render();
})();
