/** Generate one date per calendar month, clamping short months without shifting the anchor. */
export function rentDates(start: string, end: string, after?: string) {
  const [year, month, day] = start.split("-").map(Number);
  const [fromYear, fromMonth] = (after ?? start).split("-").map(Number);
  const [endYear, endMonth] = end.split("-").map(Number);
  const first = 12 * (fromYear - year) + fromMonth - month;
  const last = 12 * (endYear - year) + endMonth - month;
  const dates: string[] = [];
  for (let offset = first; offset <= (after ? last : Math.min(last, 12)); offset++) {
    // Use a 400-year Gregorian cycle to avoid Date.UTC's special handling of years 0–99.
    const length = new Date(Date.UTC(2000 + year % 400, month + offset, 0)).getUTCDate();
    const index = year * 12 + month - 1 + offset;
    const date = `${String(Math.floor(index / 12)).padStart(4, "0")}-${String(index % 12 + 1).padStart(2, "0")}-${String(Math.min(day, length)).padStart(2, "0")}`;
    if (date <= end && (!after || date > after)) dates.push(date);
  }
  return dates;
}
