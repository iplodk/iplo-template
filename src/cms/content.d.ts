export declare const WEEKDAYS: readonly ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];

export type Weekday = (typeof WEEKDAYS)[number];

export interface Announcement {
  active: boolean;
  text: string;
  /** Inclusive calendar date, YYYY-MM-DD. Omitted means no bound. */
  start?: string;
  /** Inclusive calendar date, YYYY-MM-DD. Omitted means no bound. */
  end?: string;
}

export interface HoursDay {
  dayShort: Weekday;
  isOpen: boolean;
  hours?: string;
  note?: string;
}

export interface OpeningHoursContent {
  summary: string;
  note?: string;
  days: HoursDay[];
}

export interface MenuItem {
  name: string;
  price: string;
  description?: string;
  duration?: string;
}

export interface MenuGroup {
  title: string;
  subtitle?: string;
  defaultExpanded?: boolean;
  items: MenuItem[];
}

export interface MenuContent {
  groups: MenuGroup[];
}

export declare function calendarDateInCopenhagen(now: Date): string;
export declare function parseCalendarDate(value: unknown, field: string): string | undefined;
export declare function parseAnnouncement(input: unknown): Announcement;
export declare function isAnnouncementVisible(announcement: Announcement, now?: Date): boolean;
export declare function parseOpeningHours(input: unknown): OpeningHoursContent;
export declare function parseMenu(input: unknown): MenuContent;
