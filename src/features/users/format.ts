// How dates are written on the users screens. Everything is shown in London
// time, whatever the time zone of the person's computer.

const LONDON = "Europe/London";

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const shortDayFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  day: "numeric",
  month: "short",
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

// The London calendar day as "2026-11-16", for comparing two dates.
const dayKeyFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: LONDON,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// "12 Mar 2026"
export function formatDay(isoDate: string): string {
  return dayFormat.format(new Date(isoDate));
}

// "2 Nov"
export function formatShortDay(isoDate: string): string {
  return shortDayFormat.format(new Date(isoDate));
}

// When a person last signed in: "Today, 09:12", "Yesterday, 17:55",
// "31 Oct, 16:20", or "31 Dec 2025" for another year. "Never" when they have
// not signed in. `now` is passed in so the tests can choose the day.
export function formatLastActive(isoDate: string | null, now: Date): string {
  if (!isoDate) {
    return "Never";
  }

  const date = new Date(isoDate);
  const time = timeFormat.format(date);
  const day = dayKeyFormat.format(date);
  const today = dayKeyFormat.format(now);
  const yesterday = dayKeyFormat.format(new Date(now.getTime() - ONE_DAY_MS));

  if (day === today) {
    return `Today, ${time}`;
  }
  if (day === yesterday) {
    return `Yesterday, ${time}`;
  }

  // The first four letters of the day key are the year.
  const isThisYear = day.slice(0, 4) === today.slice(0, 4);
  if (isThisYear) {
    return `${formatShortDay(isoDate)}, ${time}`;
  }
  return formatDay(isoDate);
}
