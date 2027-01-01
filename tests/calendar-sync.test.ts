import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { syncCalendar } from '../scripts/calendar-sync.ts';
import { buildCalendarYear, countCheckins } from '../src/lib/calendar.ts';

test('sync exports only distinct dates and keeps them on machines without the database', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'calendar-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'test.db');
  const target = join(dir, 'days.json');
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE checkins(checkin_date TEXT, detail TEXT);
    INSERT INTO checkins VALUES ('2026-12-31','private'), ('2026-12-31','other')`);
  db.close();
  syncCalendar(path, target);
  syncCalendar(path, target);
  syncCalendar(join(dir, 'absent.db'), target);
  assert.deepEqual(JSON.parse(readFileSync(target, 'utf8')), ['2026-12-31']);
});

test('extra days count once without changing the base palette', () => {
  const counts = new Map([['2026-12-31', 2]]);
  const grid = buildCalendarYear(2026, counts, '2026-12-31', countCheckins([['2026-12-30', '2026-12-31', '2027-01-01'], ['2026-12-31', '2026-12-31']]));
  assert.equal(grid.total, 5);
  assert.equal(grid.activeDays, 2);
  assert.deepEqual(grid.weeks.flat().filter(c => c.count).map(c => [c.count, c.level]), [[1, 0], [4, 2]]);
});
