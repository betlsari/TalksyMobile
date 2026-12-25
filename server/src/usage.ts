import { DurableObject } from 'cloudflare:workers';

export type Limit = { key: string; max: number };

/** Günlük kullanım sayaçları. Tek nesnedir; istekleri sırayla işlediği için sınır aşılamaz. */
export class Usage extends DurableObject<Env> {
  private sql = this.ctx.storage.sql;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql.exec('CREATE TABLE IF NOT EXISTS used (key TEXT PRIMARY KEY, day TEXT NOT NULL, n INTEGER NOT NULL) WITHOUT ROWID');
  }

  private count(key: string, day: string) {
    return this.sql.exec<{ n: number }>('SELECT n FROM used WHERE key = ? AND day = ?', key, day).toArray()[0]?.n ?? 0;
  }

  /** Dolan ilk sınırın sırası; hepsinde yer varsa null. Hak harcamaz. */
  full(day: string, limits: Limit[]): number | null {
    const i = limits.findIndex((l) => this.count(l.key, day) >= l.max);
    return i < 0 ? null : i;
  }

  /** Hepsinde yer varsa birer hak harcar. Yoksa hiçbirini harcamaz ve dolan sınırın sırasını döndürür. */
  take(day: string, limits: Limit[]): number | null {
    const full = this.full(day, limits);
    if (full !== null) return full;
    // Yeni günün ilk isteğinde dünkü sayaçlar (cihaz kimliği ve IP) silinir.
    const last = this.ctx.storage.kv.get<string>('day');
    if (last !== day) {
      this.sql.exec('DELETE FROM used WHERE day <> ?', day);
      this.ctx.storage.kv.put('day', day);
    }
    for (const { key } of limits) {
      this.sql.exec('INSERT INTO used VALUES (?, ?, 1) ON CONFLICT (key) DO UPDATE SET n = n + 1', key, day);
    }
    return null;
  }

  giveBack(day: string, key: string) {
    this.sql.exec('UPDATE used SET n = n - 1 WHERE key = ? AND day = ? AND n > 0', key, day);
  }
}
