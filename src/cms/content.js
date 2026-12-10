// Parse the JSON files a customer edits in Sveltia CMS.
// The public site reads the result at build time. There is no runtime request.
//
// Plain JavaScript on purpose: Node refuses to run TypeScript from inside
// node_modules, and customer repos test their content with `node --test`.
// Types live in content.d.ts.

export const WEEKDAYS = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(field, message) {
  throw new Error(`${field} ${message}`);
}

function requiredString(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    fail(field, 'must be a non-empty string');
  }
  return value.trim();
}

function optionalString(value, field) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') fail(field, 'must be a string');
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function requiredBoolean(value, field) {
  if (typeof value !== 'boolean') fail(field, 'must be true or false');
  return value;
}

function optionalBoolean(value, field) {
  if (value === undefined || value === null) return undefined;
  return requiredBoolean(value, field);
}

function isRealCalendarDate(year, month, day) {
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.getUTCFullYear() === year && utc.getUTCMonth() === month - 1 && utc.getUTCDate() === day;
}

/** Calendar date in Denmark, so a build just after UTC midnight still uses the local day. */
export function calendarDateInCopenhagen(now) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Copenhagen',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const read = (type) => parts.find((part) => part.type === type)?.value;
  const year = read('year');
  const month = read('month');
  const day = read('day');
  if (!year || !month || !day) fail('date', 'could not be resolved in Europe/Copenhagen');
  return `${year}-${month}-${day}`;
}

/**
 * Date-only strings are kept as written.
 * A full timestamp is converted to the Copenhagen calendar date.
 */
export function parseCalendarDate(value, field) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') fail(field, 'must be a date');

  const match = DATE_ONLY.exec(value);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    if (!isRealCalendarDate(year, month, day)) fail(field, `is not a real date: ${value}`);
    return value;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) fail(field, `is not a real date: ${value}`);
  return calendarDateInCopenhagen(parsed);
}

export function parseAnnouncement(input) {
  if (!isRecord(input)) fail('announcement', 'must be an object');

  const start = parseCalendarDate(input.start, 'announcement.start');
  const end = parseCalendarDate(input.end, 'announcement.end');
  if (start && end && start > end) {
    fail('announcement', `start ${start} is after end ${end}`);
  }

  return {
    active: requiredBoolean(input.active, 'announcement.active'),
    text: typeof input.text === 'string' ? input.text.trim() : fail('announcement.text', 'must be a string'),
    ...(start ? { start } : {}),
    ...(end ? { end } : {}),
  };
}

/**
 * True when the banner should be baked into the static HTML.
 * Dates are inclusive. Missing dates mean "no bound".
 */
export function isAnnouncementVisible(announcement, now = new Date()) {
  if (!announcement.active || announcement.text.trim() === '') return false;
  const today = calendarDateInCopenhagen(now);
  if (announcement.start && today < announcement.start) return false;
  if (announcement.end && today > announcement.end) return false;
  return true;
}

function parseDay(input, index) {
  const field = `openingHours.days[${index}]`;
  if (!isRecord(input)) fail(field, 'must be an object');

  const dayShort = input.dayShort;
  if (typeof dayShort !== 'string' || !WEEKDAYS.includes(dayShort)) {
    fail(`${field}.dayShort`, `must be one of ${WEEKDAYS.join(', ')}`);
  }

  const isOpen = requiredBoolean(input.isOpen, `${field}.isOpen`);
  const hours = optionalString(input.hours, `${field}.hours`);
  const note = optionalString(input.note, `${field}.note`);
  if (isOpen && !hours) fail(`${field}.hours`, 'is required when the day is open');

  return {
    dayShort,
    isOpen,
    ...(hours ? { hours } : {}),
    ...(note ? { note } : {}),
  };
}

export function parseOpeningHours(input) {
  if (!isRecord(input)) fail('openingHours', 'must be an object');
  if (!Array.isArray(input.days) || input.days.length === 0) {
    fail('openingHours.days', 'must be a non-empty list');
  }

  const days = input.days.map((day, index) => parseDay(day, index));
  const seen = new Set();
  for (const day of days) {
    if (seen.has(day.dayShort)) fail('openingHours.days', `lists ${day.dayShort} more than once`);
    seen.add(day.dayShort);
  }

  const note = optionalString(input.note, 'openingHours.note');
  return {
    summary: requiredString(input.summary, 'openingHours.summary'),
    ...(note ? { note } : {}),
    days,
  };
}

function parseMenuItem(input, groupIndex, itemIndex) {
  const field = `menu.groups[${groupIndex}].items[${itemIndex}]`;
  if (!isRecord(input)) fail(field, 'must be an object');
  const description = optionalString(input.description, `${field}.description`);
  const duration = optionalString(input.duration, `${field}.duration`);
  return {
    name: requiredString(input.name, `${field}.name`),
    price: requiredString(input.price, `${field}.price`),
    ...(description ? { description } : {}),
    ...(duration ? { duration } : {}),
  };
}

function parseMenuGroup(input, groupIndex) {
  const field = `menu.groups[${groupIndex}]`;
  if (!isRecord(input)) fail(field, 'must be an object');
  if (!Array.isArray(input.items) || input.items.length === 0) {
    fail(`${field}.items`, 'must be a non-empty list');
  }

  const subtitle = optionalString(input.subtitle, `${field}.subtitle`);
  const defaultExpanded = optionalBoolean(input.defaultExpanded, `${field}.defaultExpanded`);
  return {
    title: requiredString(input.title, `${field}.title`),
    ...(subtitle ? { subtitle } : {}),
    ...(defaultExpanded === undefined ? {} : { defaultExpanded }),
    items: input.items.map((item, itemIndex) => parseMenuItem(item, groupIndex, itemIndex)),
  };
}

export function parseMenu(input) {
  if (!isRecord(input)) fail('menu', 'must be an object');
  if (!Array.isArray(input.groups) || input.groups.length === 0) {
    fail('menu.groups', 'must be a non-empty list');
  }
  return {
    groups: input.groups.map((group, index) => parseMenuGroup(group, index)),
  };
}
