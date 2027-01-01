/* Demo: accordi in posizione aperta. Corde dalla sesta (mi grave) alla prima; x = non si suona. */
(() => {
  const CHORDS = [
    {short: 'Do', name: 'Do maggiore', frets: ['x', 3, 2, 0, 1, 0], tip: 'La sesta corda non si suona.'},
    {short: 'Sol', name: 'Sol maggiore', frets: [3, 2, 0, 0, 0, 3], tip: 'Si suonano tutte e sei le corde.'},
    {short: 'Re', name: 'Re maggiore', frets: ['x', 'x', 0, 2, 3, 2], tip: 'Parti dalla quarta corda.'},
    {short: 'La m', name: 'La minore', frets: ['x', 0, 2, 2, 1, 0], tip: 'Parti dalla quinta corda.'},
    {short: 'Mi m', name: 'Mi minore', frets: [0, 2, 2, 0, 0, 0], tip: 'Bastano due dita.'}
  ];
  const X = string => 40 + string * 36;
  const Y = fret => 50 + fret * 52;
  const box = document.getElementById('chords');
  function show(index) {
    const chord = CHORDS[index];
    document.getElementById('chord-name').textContent = chord.name;
    document.getElementById('chord-tip').textContent = chord.tip;
    const strings = chord.frets.map((_, s) => `<path d="M${X(s)} 50V258"/>`).join('');
    const frets = [1, 2, 3, 4].map(f => `<path d="M40 ${Y(f)}H220"/>`).join('');
    const marks = chord.frets.map((f, s) => f === 'x' || f === 0
      ? `<text x="${X(s)}" y="34">${f === 'x' ? '×' : '○'}</text>`
      : `<circle cx="${X(s)}" cy="${Y(f) - 26}" r="15"/>`).join('');
    document.getElementById('chord').innerHTML = `<g class="grid">${strings}${frets}</g><path class="nut" d="M38 50H222"/>${marks}`;
    [...box.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  box.innerHTML = CHORDS.map(chord => `<button type="button">${chord.short}</button>`).join('');
  [...box.children].forEach((button, index) => button.addEventListener('click', () => show(index)));
  show(0);
})();
