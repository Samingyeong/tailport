// Never infer a missing month or day. Changing the year can invalidate a leap day.
const pad = n => String(n).padStart(2, '0');
export function birthFromParts(year, month, day, today = new Date()) {
  const y = today.getFullYear(), m = today.getMonth() + 1;
  if (!Number.isInteger(year) || year < 1900 || year > y) return '';
  if (!Number.isInteger(month) || month < 1 || month > (year === y ? m : 12)) return String(year);
  const ym = year + '-' + pad(month);
  const last = year === y && month === m ? today.getDate() : new Date(year, month, 0).getDate();
  return Number.isInteger(day) && day >= 1 && day <= last ? ym + '-' + pad(day) : ym;
}

// Choices for one part of the date. Years go back 40 (older saved years stay listed); nothing in the future.
export function birthOptions(part, year, month, today = new Date()) {
  const y = today.getFullYear(), m = today.getMonth() + 1;
  if (part === 'year') return Array.from({ length: Math.max(40, y - (year || y) + 1) }, (_, i) => y - i);
  const last = part === 'month' ? (year === y ? m : 12) : year === y && month === m ? today.getDate() : new Date(year, month, 0).getDate();
  return Array.from({ length: last }, (_, i) => i + 1);
}
