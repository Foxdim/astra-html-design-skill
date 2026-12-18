'use strict';

const sessions = [
  { time: '09:00', tutor: 'June Park', booked: 4 },
  { time: '11:00', tutor: 'June Park', booked: 6 },
  { time: '14:00', tutor: 'Eli Shah', booked: 2 },
  { time: '16:00', tutor: 'Eli Shah', booked: 5 },
];
const capacity = 6;
const price = 85;
const dialog = document.querySelector('dialog');
const offer = document.querySelector('#offer');

if (offer) {
  const people = offer.elements.people;
  const review = document.querySelector('#review');
  for (const session of sessions) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'time';
    radio.value = session.time;
    radio.disabled = session.booked === capacity;
    radio.checked = !radio.disabled && !offer.querySelector(':checked');
    const state = document.createElement('small');
    state.textContent = radio.disabled ? 'Full' : `${capacity - session.booked} left`;
    label.append(radio, session.time, state);
    document.querySelector('#times').append(label);
  }

  function refresh() {
    const session = sessions.find(s => s.time === offer.elements.time.value);
    const left = session ? capacity - session.booked : 0;
    const amount = Math.min(Number(people.value) || 1, left);
    people.replaceChildren();
    for (let n = 1; n <= left; n++) people.add(new Option(n, n, false, n === amount));
    review.disabled = !left;
    review.textContent = left ? `Review visit · $${price * amount}` : 'No places left';
  }
  offer.onchange = refresh;
  offer.onsubmit = event => {
    event.preventDefault();
    document.querySelector('#summary').textContent = `${offer.elements.time.value} · ${people.value} × $${price} = $${price * people.value}`;
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  refresh();
} else {
  const list = document.querySelector('#classes');
  const filter = document.querySelector('#open-only');
  const input = document.querySelector('#booked');
  const result = document.querySelector('#result');
  let editing;
  input.max = capacity;
  for (const session of sessions) {
    const row = document.createElement('li');
    row.innerHTML = '<time></time><span class="tutor"></span><span class="scale" aria-hidden="true"></span><span class="status"></span><button>Edit</button>';
    row.querySelector('time').textContent = session.time;
    row.querySelector('.tutor').textContent = session.tutor;
    const button = row.querySelector('button');
    button.setAttribute('aria-label', `Edit ${session.time} class`);
    button.onclick = () => {
      editing = session;
      result.textContent = '';
      document.querySelector('#edit-title').textContent = `Edit ${session.time} class`;
      input.value = session.booked;
      dialog.showModal();
    };
    list.append(row);
  }

  function render() {
    let shown = 0;
    sessions.forEach((s, index) => {
      const row = list.children[index];
      const full = s.booked === capacity;
      row.hidden = filter.checked && full;
      if (!row.hidden) shown++;
      row.querySelector('.status').textContent = full ? 'Full' : `${s.booked} / ${capacity} booked`;
      const scale = row.querySelector('.scale');
      scale.replaceChildren();
      for (let n = 0; n < capacity; n++) {
        const seat = document.createElement('i');
        if (n < s.booked) seat.className = 'taken';
        scale.append(seat);
      }
    });
    document.querySelector('#empty').hidden = shown !== 0;
    document.querySelector('#count').textContent = `Showing ${shown} of ${sessions.length} classes`;
  }
  filter.onchange = () => { result.textContent = ''; render(); };
  document.querySelector('#cancel').onclick = () => dialog.close();
  document.querySelector('#edit').onsubmit = event => {
    event.preventDefault();
    if (!input.reportValidity()) return;
    editing.booked = input.valueAsNumber;
    dialog.close();
    render();
    const removed = filter.checked && editing.booked === capacity;
    if (removed) filter.focus();
    result.textContent = `${editing.time}: ${editing.booked} of ${capacity} booked.` + (removed ? ' Full class hidden by filter.' : '');
  };
  render();
}
