const filters = document.querySelector('#filters');
const hall = filters.elements.namedItem('hall');
const available = filters.elements.namedItem('available');
const shows = document.querySelectorAll('#shows li');
const count = document.querySelector('#count');
const empty = document.querySelector('#empty');

function update() {
  let visible = 0;
  for (const show of shows) {
    const matchesHall = hall.value === 'all' || show.dataset.hall === hall.value;
    const hasSeats = show.dataset.available === 'yes';
    show.hidden = !matchesHall || (available.checked && !hasSeats);
    if (!show.hidden) visible++;
  }
  count.textContent = visible ? `${visible} ${visible === 1 ? 'show' : 'shows'}` : 'No shows match these filters.';
  empty.hidden = visible > 0;
}

filters.addEventListener('change', update);
filters.addEventListener('reset', () => {
  // The browser restores default values after the reset event.
  requestAnimationFrame(() => {
    update();
    hall.focus();
  });
});
filters.hidden = false;
update();
