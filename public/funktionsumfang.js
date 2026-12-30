(() => {
  const panel = document.querySelector('.fov-controls');
  if (!panel) return;
  const buttons = [...panel.querySelectorAll('[data-filter]')];
  const groups = [...document.querySelectorAll('[data-group]')];
  const input = document.getElementById('fov-search');
  const status = document.getElementById('fov-status');
  const empty = document.querySelector('.fov-empty');
  let active = 'alle';
  const normalize = value => value.toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
  function update() {
    const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    let count = 0;
    groups.forEach(group => {
      let visible = 0;
      group.querySelectorAll('[data-function]').forEach(card => {
        const words = normalize(card.textContent);
        const match = (active === 'alle' || active === group.dataset.group) && terms.every(term => words.includes(term));
        card.hidden = !match;
        if (match) visible++;
      });
      group.hidden = visible === 0;
      count += visible;
    });
    status.textContent = count + (count === 1 ? ' Funktion gefunden' : ' Funktionen gefunden');
    empty.hidden = count !== 0;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === active)));
  }
  buttons.forEach(button => button.addEventListener('click', () => {active = button.dataset.filter; update();}));
  input.addEventListener('input', update);
  document.getElementById('fov-reset').addEventListener('click', () => {active = 'alle'; input.value = ''; update(); buttons[0].focus();});
  panel.hidden = false;
  update();
})();
