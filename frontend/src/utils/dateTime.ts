/**
 * Собирает момент времени из значений полей <input type="date"> и <input type="time">.
 * Поля содержат локальное время пользователя, а на сервер время уходит в UTC (ISO 8601).
 * Если дата или время пустые или некорректные, возвращает null.
 */
export function localToIso(date: string, time: string): string | null {
  if (!date || !time) return null;
  const d = new Date(`${date}T${time}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

const dateTimeFmt = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" });
const dateFmt = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium" });
const timeFmt = new Intl.DateTimeFormat("ru-RU", { timeStyle: "short" });

/** «20 мая 2030 г., 10:00 – 12:00» или, если бронь переходит на другой день, обе даты целиком. */
export function formatRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (start.toDateString() === end.toDateString()) {
    return `${dateFmt.format(start)}, ${timeFmt.format(start)} – ${timeFmt.format(end)}`;
  }
  return `${dateTimeFmt.format(start)} – ${dateTimeFmt.format(end)}`;
}