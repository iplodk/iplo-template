import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calendarDateInCopenhagen,
  isAnnouncementVisible,
  parseAnnouncement,
  parseMenu,
  parseOpeningHours,
} from '@iplo/template/cms';

const hours = {
  summary: 'Alle dage 9:00–19:00',
  note: 'Køkkenet lukker kl. 18:00',
  days: [
    { dayShort: 'Man', isOpen: true, hours: '09:00 - 19:00' },
    { dayShort: 'Tir', isOpen: false, note: 'Lukket' },
  ],
};

const menu = {
  groups: [
    {
      title: 'Frokost',
      subtitle: '',
      defaultExpanded: true,
      items: [{ name: 'Stjerneskud', description: 'Med rejer', price: '145 kr.' }],
    },
  ],
};

test('Copenhagen calendar date crosses midnight ahead of UTC', () => {
  assert.equal(calendarDateInCopenhagen(new Date('2026-01-15T22:30:00.000Z')), '2026-01-15');
  assert.equal(calendarDateInCopenhagen(new Date('2026-01-15T23:30:00.000Z')), '2026-01-16');
  assert.equal(calendarDateInCopenhagen(new Date('2026-07-15T21:30:00.000Z')), '2026-07-15');
  assert.equal(calendarDateInCopenhagen(new Date('2026-07-15T22:30:00.000Z')), '2026-07-16');
});

test('banner is visible only while active, with text, inside inclusive dates', () => {
  const now = new Date('2026-12-09T15:00:00.000Z');
  const base = { active: true, text: 'Lukket 24. december', start: '2026-12-09', end: '2026-12-09' };

  assert.equal(isAnnouncementVisible(base, now), true);
  assert.equal(isAnnouncementVisible({ ...base, active: false }, now), false);
  assert.equal(isAnnouncementVisible({ ...base, text: '  ' }, now), false);
  assert.equal(isAnnouncementVisible({ ...base, start: '2026-12-10' }, now), false);
  assert.equal(isAnnouncementVisible({ ...base, end: '2026-12-08' }, now), false);
  assert.equal(isAnnouncementVisible({ active: true, text: 'Hej' }, now), true);
  assert.equal(isAnnouncementVisible({ active: true, text: 'Hej', start: '2026-12-01' }, now), true);
  assert.equal(isAnnouncementVisible({ active: true, text: 'Hej', end: '2026-12-31' }, now), true);
});

test('announcement accepts empty dates and rejects an inverted range', () => {
  assert.deepEqual(parseAnnouncement({ active: false, text: '', start: null, end: '' }), {
    active: false,
    text: '',
  });
  assert.equal(
    parseAnnouncement({ active: true, text: 'x', start: '2026-12-24T00:00:00.000+01:00' }).start,
    '2026-12-24',
  );
  assert.throws(() => parseAnnouncement({ active: true, text: 'x', start: '2026-02-31' }), /not a real date/);
  assert.throws(
    () => parseAnnouncement({ active: true, text: 'x', start: '2026-12-28', end: '2026-12-24' }),
    /after end/,
  );
});

test('opening hours keep the note and reject a broken week', () => {
  const parsed = parseOpeningHours({ ...hours, note: '  ' });
  assert.equal(parsed.note, undefined);
  assert.equal(parsed.days[1].hours, undefined);
  assert.throws(() => parseOpeningHours({ ...hours, days: [{ dayShort: 'Man', isOpen: true }] }), /hours/);
  assert.throws(
    () =>
      parseOpeningHours({
        ...hours,
        days: [
          { dayShort: 'Man', isOpen: true, hours: '09:00 - 19:00' },
          { dayShort: 'Man', isOpen: true, hours: '09:00 - 19:00' },
        ],
      }),
    /more than once/,
  );
  assert.throws(() => parseOpeningHours({ ...hours, days: [{ dayShort: 'Monday', isOpen: false }] }), /dayShort/);
});

test('menu items may omit the description', () => {
  const parsed = parseMenu(menu);
  assert.equal(parsed.groups[0].subtitle, undefined);
  assert.equal(parsed.groups[0].items[0].description, 'Med rejer');
  assert.deepEqual(
    parseMenu({
      groups: [{ title: 'Drikke', items: [{ name: 'Kaffe', price: '45 kr.', description: '' }] }],
    }).groups[0].items[0],
    { name: 'Kaffe', price: '45 kr.' },
  );
  assert.throws(() => parseMenu({ groups: [{ title: 'Drikke', items: [{ name: 'Kaffe' }] }] }), /price/);
});

test('menu items keep an optional duration', () => {
  const item = parseMenu({
    groups: [{ title: 'Behandling', items: [{ name: 'Fodbehandling', price: '465 kr.', duration: ' 60 min ' }] }],
  }).groups[0].items[0];
  assert.deepEqual(item, { name: 'Fodbehandling', price: '465 kr.', duration: '60 min' });
});
