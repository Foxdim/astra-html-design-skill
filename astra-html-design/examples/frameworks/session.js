'use strict';

const form = document.querySelector('form');
const review = document.querySelector('#review');
const summary = document.querySelector('#summary');

form.addEventListener('submit', event => {
  event.preventDefault();
  const time = new FormData(form).get('time');
  summary.textContent = `Your choice: ${time}`;
  form.hidden = true;
  review.hidden = false;
  summary.focus();
});

document.querySelector('#edit').addEventListener('click', () => {
  review.hidden = true;
  form.hidden = false;
  form.querySelector('input:checked').focus();
});

form.querySelector('button').disabled = false;
