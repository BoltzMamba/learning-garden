import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { isValidCalendarDate } from '../src/lib/dates.ts';

export function syncCalendar(
  source = resolve('../project/Agent/AI_Fluent/backend/data/ai_fluent.db'),
  target = resolve('src/data/calendar-days.json'),
) {
  // A static build away from the owner's machine uses the committed dates.
  if (!existsSync(source)) return;
  const db = new DatabaseSync(source, { readOnly: true });
  try {
    const rows = db.prepare('SELECT DISTINCT checkin_date FROM checkins ORDER BY checkin_date').all();
    const dates = rows.map(({ checkin_date: date }) => {
      if (typeof date !== 'string' || !isValidCalendarDate(date)) throw new Error('Invalid calendar date');
      return date;
    });
    const next = JSON.stringify(dates, null, 2) + '\n';
    if (!existsSync(target) || readFileSync(target, 'utf8').replaceAll('\r\n', '\n') !== next) {
      writeFileSync(target, next);
    }
  } finally {
    db.close();
  }
}

if (import.meta.main) syncCalendar();
