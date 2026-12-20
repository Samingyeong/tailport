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
