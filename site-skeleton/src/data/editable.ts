import announcementJson from './announcement.json';
import hoursJson from './opening-hours.json';
import menuJson from './menu.json';
import { isAnnouncementVisible, parseAnnouncement, parseMenu, parseOpeningHours } from '@iplo/template/cms';

// The three JSON files are edited by the customer in /admin. They are parsed
// at build time, so a broken file fails the build instead of the live site.
const announcement = parseAnnouncement(announcementJson);
const hours = parseOpeningHours(hoursJson);
const menu = parseMenu(menuJson);

export const schedule = {
  ...hours,
  preferredVariant: 'badge' as const,
};

export const priceGroups = menu.groups;

/** Text baked into the page, or null when the banner is off or outside its dates. */
export const bannerText = isAnnouncementVisible(announcement) ? announcement.text : null;
