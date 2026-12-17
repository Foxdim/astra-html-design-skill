const jobs = [
  ['Night Market', '10:15', 120, 'review', '#ff5832', '#231e39', 'Black curves around a pale sun on orange'],
  ['Harbor Sessions', '10:45', 80, 'review', '#133d86', '#a1e7dc', 'Mint waves on deep blue'],
  ['Field Studies', '11:30', 24, 'ready', '#d6ed79', '#18553a', 'Green folds on a lime background'],
  ['Studio Open Day', '12:00', 65, 'review', '#efaddb', '#65264b', 'Plum curves around a pale sun on pink'],
  ['Tidal Notes', '13:15', 150, 'ready', '#392970', '#ffa887', 'Peach waves on purple'],
  ['New Forms', '15:40', 45, 'review', '#fdd878', '#97382c', 'Red folds on yellow'],
].map(([title, due, copies, state, paper, ink, alt], index) => {
  const forms = [
    '<circle cx="105" cy="94" r="62" fill="#fff2c9"/><path d="M0 173Q105 0 210 173V297H0Z"/>',
    '<path d="M0 111Q55 0 105 111T210 111V297H0Z"/>',
    '<path d="M15 280 15 100 75 25V280ZM75 280V175L135 75V280ZM135 280V210L195 105V280Z"/>',
  ];
  const cuts = Array.from({ length: 7 }, (_, n) =>
    `<path d="M0 ${180 + n * 16}q52 -64 105 0t105 0" stroke="${paper}" stroke-width="5" fill="none"/>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 297" fill="${ink}">
    <rect width="210" height="297" fill="${paper}"/>${forms[index % 3]}${index % 3 === 2 ? '' : cuts}</svg>`;
  return { id: 1042 + index, title, due, copies, state, alt, art: `data:image/svg+xml,${encodeURIComponent(svg)}` };
});

const find = selector => document.querySelector(selector);
const list = find('#jobs');
const query = find('#query');
const title = find('#title');
const change = find('#change');
const filters = [...document.querySelectorAll('[data-state]')];
const label = { review: 'Needs review', ready: 'Ready' };
let filter = 'all';
let selected = jobs[0];
let previous;

function render(message = '') {
  const term = query.value.trim().toLowerCase();
  const matches = jobs.filter(job => job.title.toLowerCase().includes(term) || String(job.id).includes(term));
  const byState = state => matches.filter(job => state === 'all' || job.state === state);
  for (const button of filters) {
    button.setAttribute('aria-pressed', button.dataset.state === filter);
    button.querySelector('span').textContent = byState(button.dataset.state).length;
  }
  const visible = byState(filter);
  if (!visible.includes(selected)) selected = visible[0];
  list.replaceChildren();
  for (const job of visible) {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.className = 'job';
    if (job === selected) button.setAttribute('aria-current', 'true');
    button.innerHTML = '<span class="identity"><img alt=""><span><strong></strong><small></small></span></span><span><span class="due-label">Due</span><time></time></span><span class="status"></span>';
    button.querySelector('img').src = job.art;
    button.querySelector('strong').textContent = job.title;
    button.querySelector('small').textContent = `#${job.id} · A3`;
    button.querySelector('time').textContent = job.due;
    const status = button.querySelector('.status');
    status.classList.add(job.state);
    status.textContent = label[job.state];
    button.setAttribute('aria-label', `${job.title}, #${job.id}, A3, Due today ${job.due}, ${label[job.state]}`);
    button.addEventListener('click', () => {
      selected = job;
      render(`${job.title} selected.`);
      if (find('#back').getClientRects().length) {
        title.focus({ preventScroll: true });
        find('.details').scrollIntoView({ block: 'start' });
      } else {
        focusJob();
      }
    });
    row.append(button);
    list.append(row);
  }
  find('#empty').hidden = Boolean(selected);
  find('.details').hidden = !selected;
  find('.notice').hidden = !previous;
  find('#updates').textContent = `${message} ${visible.length} ${visible.length === 1 ? 'job' : 'jobs'} shown.`;
  if (!selected) return;
  title.textContent = selected.title;
  find('#meta').textContent = `#${selected.id} · A3 · Uncoated paper`;
  find('#art').src = selected.art;
  find('#art').alt = selected.alt;
  find('#due').textContent = selected.due;
  find('#copies').textContent = `${selected.copies} copies`;
  find('#state').textContent = label[selected.state];
  change.textContent = selected.state === 'review' ? 'Mark ready' : 'Return to review';
}

function focusJob() {
  (find('.job[aria-current]') || find('#clear')).focus();
}

for (const button of filters) {
  button.addEventListener('click', () => {
    filter = button.dataset.state;
    render();
  });
}
query.addEventListener('input', () => render());
find('#back').addEventListener('click', focusJob);
find('#clear').addEventListener('click', () => {
  query.value = '';
  filter = 'all';
  render();
  query.focus();
});
change.addEventListener('click', () => {
  previous = { job: selected, state: selected.state };
  selected.state = selected.state === 'review' ? 'ready' : 'review';
  const message = `${selected.title}: ${label[selected.state]}.`;
  find('#message').textContent = message;
  render(message);
  find('#undo').focus();
});
find('#undo').addEventListener('click', () => {
  const { job, state } = previous;
  job.state = state;
  previous = undefined;
  selected = job;
  render(`${job.title} restored to ${label[state]}.`);
  focusJob();
});
render();
find('#app').hidden = false;
