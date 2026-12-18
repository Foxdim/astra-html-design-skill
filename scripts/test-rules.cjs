'use strict';

// Worked examples, not validators for an arbitrary app. All data is fictional.
const assert = require('node:assert/strict');
const { test } = require('node:test');

function calendarDay(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const ms = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) return NaN;
  // These are date labels, not local check-in timestamps.
  return ms / 86400000;
}

function conflicts(draft, records) {
  return records.some(saved => saved.id !== draft.id && !saved.cancelled &&
    draft.start < saved.end && saved.start < draft.end &&
    draft.resources.some(id => saved.resources.includes(id)));
}

function quote(stay, records, today) {
  const start = calendarDay(stay.arrive);
  const end = calendarDay(stay.leave);
  const firstDay = calendarDay(today);
  if (!Number.isInteger(stay.guests) || stay.guests < 1 || stay.guests > 3) return 'guests';
  if (!(firstDay <= start && start < end)) return 'dates';
  if (conflicts({ id: stay.id, start, end, resources: [stay.room] }, records)) return 'unavailable';
  // Minor units. Cleaning is once per stay. Breakfast is included.
  return (end - start) * 240000 + 60000;
}

const today = '2028-02-28';
const stay = { id: 'new', room: 'room:1', arrive: today, leave: '2028-03-01', guests: 1 };
const calendar = [{ id: 'saved', resources: ['room:1'], start: calendarDay('2028-03-01'), end: calendarDay('2028-03-04') }];

test('stay: inclusive capacity, leap day, single fee, included breakfast', () => {
  for (const guests of [1, 2, 3]) assert.equal(quote({ ...stay, guests }, calendar, today), 540000);
  for (const guests of ['', undefined, 0, -1, 1.5, 4, NaN]) {
    assert.equal(quote({ ...stay, guests }, calendar, today), 'guests');
  }
  assert.equal(quote({ ...stay, leave: '2028-02-29' }, calendar, today), 300000);
});

test('stay: invalid, past, reversed, overlapping, same record and adjacent bookings', () => {
  for (const change of [{ arrive: '' }, { arrive: '2028-02-27' }, { leave: '2028-02-30' },
    { leave: today }, { arrive: '2028-03-02' }]) {
    assert.equal(quote({ ...stay, ...change }, calendar, today), 'dates');
  }
  const duplicate = { ...stay, arrive: '2028-03-01', leave: '2028-03-04' };
  assert.equal(quote(duplicate, calendar, today), 'unavailable');
  assert.equal(quote({ ...duplicate, id: 'saved' }, calendar, today), 780000);
  assert.equal(quote({ ...stay, leave: '2028-03-05' }, calendar, today), 'unavailable');
  assert.equal(quote({ ...stay, arrive: '2028-03-04', leave: '2028-03-05' }, calendar, today), 300000);
});

test('studio: another room does not free the same engineer', () => {
  const records = [{ id: 's1', resources: ['room:A', 'person:7'], start: 570, end: 720 }];
  const session = { id: 's2', start: 600, end: 660, resources: ['room:B', 'person:7'] };
  assert.equal(conflicts(session, records), true);
  assert.equal(conflicts({ ...session, resources: ['room:A', 'person:8'] }, records), true);
  assert.equal(conflicts({ ...session, resources: ['room:B', 'person:8'] }, records), false);
  assert.equal(conflicts({ ...session, start: 720, end: 780 }, records), false);
  assert.equal(conflicts(session, [{ ...records[0], cancelled: true }]), false);
});
