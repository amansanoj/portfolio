// UTC keeps date-only Markdown slugs stable in every reader's time zone.
const day = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const clock = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'UTC' });

export function formatDate(value: string, includeTime = false) {
  const date = new Date(value);
  return day.format(date) + (includeTime ? ', ' + clock.format(date) : '');
}
