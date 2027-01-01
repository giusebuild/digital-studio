/* Demo: catalogo e stima della tariffa. Nessun invio, nessun dato salvato. */
(() => {
  const FLEET = [
    {id: 'g55', name: 'Gommone 5,5 m', seats: 6, licence: false, rates: [120, 150, 190], info: 'Fino a 6 persone, senza patente'},
    {id: 'g70', name: 'Gommone 7 m', seats: 10, licence: true, rates: [220, 280, 350], info: 'Fino a 10 persone, patente o skipper'},
    {id: 'kayak', name: 'Kayak doppio', seats: 2, licence: false, rates: [30, 36, 45], info: 'Per 2 persone'},
    {id: 'sup', name: 'SUP', seats: 1, licence: false, rates: [20, 25, 30], info: 'Per 1 persona'}
  ];
  const EXTRAS = [
    {id: 'skipper', name: 'Skipper', price: 120, unit: 'al giorno', only: ['g55', 'g70']},
    {id: 'fridge', name: 'Ghiacciaia con ghiaccio', price: 8, unit: 'al giorno'},
    {id: 'masks', name: 'Maschera e boccaglio', price: 5, unit: 'a persona, al giorno', perPerson: true}
  ];
  // Stagione per mese (gennaio = 0). null = chiuso.
  const SEASON = [null, null, null, 0, 0, 1, 2, 2, 1, 0, null, null];
  const SEASON_NAME = ['bassa stagione', 'media stagione', 'alta stagione'];

  const parseDate = text => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
    return match ? new Date(+match[1], match[2] - 1, +match[3]) : null;
  };
  const extraAllowed = (extra, item) => !extra.only || extra.only.includes(item.id);

  function estimate({start, days, people, item, extras}) {
    if (!start) return {error: 'Scegli il primo giorno.'};
    if (!Number.isInteger(days) || days < 1 || days > 14) return {error: 'Scegli da 1 a 14 giorni.'};
    if (!Number.isInteger(people) || people < 1 || people > 10) return {error: 'Scegli da 1 a 10 persone.'};
    if (!item) return {error: 'Scegli un mezzo adatto al numero di persone.'};
    const bySeason = [0, 0, 0];
    for (let n = 0; n < days; n += 1) {
      const season = SEASON[new Date(start.getFullYear(), start.getMonth(), start.getDate() + n).getMonth()];
      if (season === null) return {error: 'Il noleggio è aperto da aprile a ottobre.'};
      bySeason[season] += 1;
    }
    const lines = [];
    let rental = 0;
    bySeason.forEach((count, season) => {
      if (!count) return;
      const amount = count * item.rates[season];
      rental += amount;
      lines.push([`${count} ${count === 1 ? 'giorno' : 'giorni'}, ${SEASON_NAME[season]}`, amount]);
    });
    const rate = days >= 7 ? 20 : days >= 3 ? 10 : 0;
    const discount = Math.round(rental * rate / 100);
    if (discount) lines.push([`Sconto ${rate}% per più giorni`, -discount]);
    let total = rental - discount;
    extras.filter(extra => extraAllowed(extra, item)).forEach(extra => {
      const amount = extra.price * days * (extra.perPerson ? people : 1);
      lines.push([extra.name, amount]);
      total += amount;
    });
    return {lines, total};
  }

  if (typeof document === 'undefined') {
    module.exports = {estimate, FLEET, EXTRAS};
    return;
  }

  const $ = id => document.getElementById(id);
  const euro = value => value.toLocaleString('it-IT') + ' €';
  const now = new Date();
  const year = now > new Date(now.getFullYear(), 6, 10) ? now.getFullYear() + 1 : now.getFullYear();
  $('start').value = `${year}-07-10`;

  $('items').innerHTML = FLEET.map((item, index) => `<label class="item" for="${item.id}"><input type="radio" name="item" id="${item.id}" value="${item.id}"${index ? '' : ' checked'}><span><b>${item.name}</b><small>${item.info}</small></span><span>da ${item.rates[0]} €<small>al giorno</small></span></label>`).join('');
  $('extras').innerHTML = EXTRAS.map(extra => `<label class="check" for="${extra.id}"><input type="checkbox" id="${extra.id}">${extra.name}, ${extra.price} € ${extra.unit}</label>`).join('');

  let current = null;
  function update() {
    const days = Number($('days').value);
    const people = Number($('people').value);
    FLEET.forEach(item => {
      const input = $(item.id);
      input.disabled = people > item.seats;
      input.closest('.item').hidden = $('nolicence').checked && item.licence;
      if (input.disabled || input.closest('.item').hidden) input.checked = false;
    });
    if (!document.querySelector('input[name="item"]:checked')) {
      const first = FLEET.find(item => !$(item.id).disabled && !$(item.id).closest('.item').hidden);
      if (first) $(first.id).checked = true;
    }
    const item = FLEET.find(option => $(option.id).checked);
    EXTRAS.forEach(extra => {
      $(extra.id).disabled = Boolean(item) && !extraAllowed(extra, item);
      if ($(extra.id).disabled) $(extra.id).checked = false;
    });
    const input = {start: parseDate($('start').value), days, people, item, extras: EXTRAS.filter(extra => $(extra.id).checked)};
    const result = estimate(input);
    current = result.error ? null : {...input, ...result};
    $('total').textContent = result.error ? '–' : euro(result.total);
    $('warning').textContent = result.error || '';
    $('lines').replaceChildren(...(result.lines || []).map(([label, amount]) => {
      const row = document.createElement('tr');
      row.append(document.createElement('td'), document.createElement('td'));
      row.children[0].textContent = label;
      row.children[1].textContent = euro(amount);
      return row;
    }));
    $('prepare').disabled = !current;
    $('request').hidden = true;
  }

  $('trip').addEventListener('input', update);
  $('trip').addEventListener('submit', event => event.preventDefault());
  $('prepare').addEventListener('click', () => {
    if (!current) return;
    $('text').value = [
      'Ciao, vorrei sapere se è disponibile:',
      '',
      `Mezzo: ${current.item.name}`,
      `Dal: ${current.start.toLocaleDateString('it-IT', {day: 'numeric', month: 'long', year: 'numeric'})}, per ${current.days} ${current.days === 1 ? 'giorno' : 'giorni'}`,
      `Persone: ${current.people}`,
      `Aggiunte: ${current.extras.map(extra => extra.name).join(', ') || 'nessuna'}`,
      `Stima vista sul sito: ${euro(current.total)}, carburante escluso`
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
  update();
})();
