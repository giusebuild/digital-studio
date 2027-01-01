/* Demo: orario, piano e prezzo di una palestra inventata. Nessun invio, nessun dato salvato. */
(() => {
  const DAYS = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì'];
  const TYPES = ['Forza', 'Mobilità', 'Funzionale'];
  const BANDS = ['Mattina', 'Pausa pranzo', 'Sera'];
  // [giorno, ora, tipo, fascia]
  const CLASSES = [
    [0, '07:30', 0, 0], [0, '13:00', 2, 1], [0, '18:30', 0, 2], [0, '19:30', 2, 2],
    [1, '07:30', 1, 0], [1, '13:00', 0, 1], [1, '18:30', 2, 2], [1, '19:30', 1, 2],
    [2, '07:30', 2, 0], [2, '13:00', 1, 1], [2, '18:30', 0, 2],
    [3, '07:30', 0, 0], [3, '13:00', 2, 1], [3, '18:30', 1, 2], [3, '19:30', 0, 2],
    [4, '07:30', 1, 0], [4, '13:00', 0, 1], [4, '18:30', 2, 2]
  ].map(([day, time, type, band], id) => ({id, day, time, type, band}));
  const MONTHLY = [0, 39, 59, 75, 89];
  const DISCOUNT = {1: 0, 3: 10, 12: 20};
  const PT_PRICE = 35;
  const MAX = MONTHLY.length - 1;

  function estimate(sessions, months, pt) {
    const base = MONTHLY[sessions];
    const discount = Math.round(base * DISCOUNT[months]) / 100;
    const coaching = pt * PT_PRICE;
    const monthly = Math.round((base - discount + coaching) * 100) / 100;
    return {base, discount, coaching, monthly, total: Math.round(monthly * months * 100) / 100};
  }
  if (typeof document === 'undefined') {
    module.exports = {estimate, CLASSES};
    return;
  }

  const $ = id => document.getElementById(id);
  const euro = value => value.toLocaleString('it-IT', {minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2}) + ' €';
  const label = item => `${TYPES[item.type]}, ${DAYS[item.day].toLowerCase()} ${item.time}`;
  const chosen = new Set([2, 13]);
  const filter = {type: null, band: null};

  function pills(id, names, key) {
    $(id).innerHTML = ['Tutto', ...names].map(name => `<button type="button">${name}</button>`).join('');
    [...$(id).children].forEach((button, index) => button.addEventListener('click', () => {
      filter[key] = index ? index - 1 : null;
      render();
    }));
  }
  pills('types', TYPES, 'type');
  pills('bands', BANDS, 'band');

  $('week').innerHTML = DAYS.map((day, index) => `<section><h3>${day}</h3>${CLASSES.filter(item => item.day === index).map(item => `<button type="button" data-id="${item.id}"><b>${item.time}</b>${TYPES[item.type]}</button>`).join('')}<p class="empty">Nessun corso</p></section>`).join('');
  $('week').addEventListener('click', event => {
    const button = event.target.closest('[data-id]');
    if (!button) return;
    const id = Number(button.dataset.id);
    if (!chosen.delete(id) && chosen.size < MAX) chosen.add(id);
    render();
  });
  $('length').addEventListener('change', render);
  $('pt').addEventListener('change', render);

  const selection = () => CLASSES.filter(item => chosen.has(item.id));
  const plan = () => estimate(chosen.size, Number($('length').value), Number($('pt').value));

  function render() {
    [['types', 'type'], ['bands', 'band']].forEach(([id, key]) => [...$(id).children].forEach((button, index) =>
      button.setAttribute('aria-pressed', String(filter[key] === (index ? index - 1 : null)))));
    document.querySelectorAll('[data-id]').forEach(button => {
      const item = CLASSES[button.dataset.id];
      const on = chosen.has(item.id);
      button.hidden = !on && ((filter.type !== null && item.type !== filter.type) || (filter.band !== null && item.band !== filter.band));
      button.disabled = !on && chosen.size >= MAX;
      button.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('.week section').forEach(day => {
      day.querySelector('.empty').hidden = Boolean(day.querySelector('[data-id]:not([hidden])'));
    });
    $('count').textContent = chosen.size >= MAX ? `Hai scelto ${MAX} corsi, il massimo a settimana. Togline uno per cambiarlo.` : `Hai scelto ${chosen.size} ${chosen.size === 1 ? 'corso' : 'corsi'} su ${MAX} a settimana.`;
    $('chosen').innerHTML = selection().map(item => `<li>${label(item)}</li>`).join('') || '<li>Scegli almeno un corso dall’orario.</li>';
    const ready = chosen.size > 0;
    const months = Number($('length').value);
    const result = plan();
    $('total').textContent = ready ? euro(result.monthly) : '–';
    $('per').textContent = ready ? 'al mese' : '';
    const rows = ready ? [
      [`${chosen.size} ${chosen.size === 1 ? 'corso' : 'corsi'} a settimana`, euro(result.base)],
      result.discount && ['Sconto durata', '−' + euro(result.discount)],
      result.coaching && ['Lezioni individuali', euro(result.coaching)],
      months > 1 && [`Totale per ${months} mesi`, euro(result.total)]
    ].filter(Boolean) : [];
    $('lines').innerHTML = rows.map(([name, value]) => `<tr><td>${name}</td><td>${value}</td></tr>`).join('');
    $('prepare').disabled = !ready;
    $('request').hidden = true;
  }

  $('prepare').addEventListener('click', () => {
    const result = plan();
    const months = Number($('length').value);
    $('text').value = [
      'Ciao, vorrei informazioni su questo piano:', '',
      ...selection().map(item => '- ' + label(item)), '',
      `Durata: ${months} ${months === 1 ? 'mese' : 'mesi'}`,
      `Lezioni individuali al mese: ${$('pt').value}`,
      `Stima vista sul sito: ${euro(result.monthly)} al mese`
    ].join('\n');
    $('request').hidden = false;
    $('copy').textContent = 'Copia il messaggio';
    $('request').scrollIntoView({block: 'nearest'});
  });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('text').value);
      $('copy').textContent = 'Messaggio copiato';
    } catch (_) {
      $('text').select();
      $('copy').textContent = 'Testo selezionato, ora copialo';
    }
  });
  render();
})();
