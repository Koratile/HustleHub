// Display helpers shared by every page.

// Money in HustleHub+ is stored as whole Rands, e.g. 850 means R850.
// Shown with a space between thousands, the way South African amounts are usually written.
export function formatRand(amount) {
  const value = Number(amount);
  const safe = Number.isFinite(value) ? value : 0;
  const [whole, cents] = safe.toFixed(2).split('.');
  const withSpaces = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `R${withSpaces}.${cents}`;
}

// Month names are written out here instead of asking the browser, because browsers and Node
// versions disagree on short month names (some show "Sept", others "Sep").
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2026-10-05T14:30:00.000Z" -> "5 Oct 2026" (in the computer's own time zone)
export function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

// "2026-10" -> "Oct 2026"
export function formatMonth(yearMonth) {
  const [year, month] = String(yearMonth).split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return String(yearMonth);
  return `${MONTHS[month - 1]} ${year}`;
}
