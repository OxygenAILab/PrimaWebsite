import { chmodSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

export function openReservationStore(path) {
  if (path !== ":memory:") {
    mkdirSync(dirname(path), { recursive: true, mode: 0o750 });
  }
  const db = new DatabaseSync(path);
  if (path !== ":memory:") {
    chmodSync(path, 0o600);
    for (const suffix of ["-wal", "-shm"]) {
      if (existsSync(`${path}${suffix}`)) chmodSync(`${path}${suffix}`, 0o600);
    }
  }
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL DEFAULT '',
      display_name TEXT NOT NULL DEFAULT '',
      account_type TEXT NOT NULL DEFAULT 'user',
      reserved_at TEXT NOT NULL,
      reserved_at_ms INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS reservations_reserved_at_idx
      ON reservations(reserved_at_ms DESC);
  `);

  const countStatement = db.prepare("SELECT COUNT(*) AS count FROM reservations");
  const bySubjectStatement = db.prepare(`
    SELECT subject, email, display_name, account_type, reserved_at, reserved_at_ms
    FROM reservations
    WHERE subject = ?
  `);
  const insertStatement = db.prepare(`
    INSERT OR IGNORE INTO reservations
      (subject, email, display_name, account_type, reserved_at, reserved_at_ms)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const listStatement = db.prepare(`
    SELECT subject, email, display_name, account_type, reserved_at, reserved_at_ms
    FROM reservations
    ORDER BY reserved_at_ms ASC, id ASC
    LIMIT ?
  `);

  return {
    count() {
      return Number(countStatement.get().count ?? 0);
    },
    get(subject) {
      return bySubjectStatement.get(subject) ?? null;
    },
    reserve(account, now = Date.now()) {
      const reservedAt = new Date(now).toISOString();
      const result = insertStatement.run(
        account.subject,
        account.email ?? "",
        account.name ?? "",
        account.accountType ?? "user",
        reservedAt,
        now,
      );
      return {
        inserted: Number(result.changes ?? 0) > 0,
        reservation: bySubjectStatement.get(account.subject),
      };
    },
    list(limit = 1000) {
      const bounded = Math.max(1, Math.min(Number(limit) || 1000, 5000));
      return listStatement.all(bounded);
    },
    close() {
      db.close();
    },
  };
}
