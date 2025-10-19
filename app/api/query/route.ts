import { NextResponse } from 'next/server';
import { getConfig } from '../../../lib/config';
import { querySql } from '../../../lib/db';
import type { FieldDef } from 'pg';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const sectionId: string | undefined = body.sectionId ?? undefined;
    if (!sectionId) return NextResponse.json({ error: 'sectionId required' }, { status: 400 });

    const cfg = getConfig();
    const section = cfg.sections.find(s => s.id === sectionId);
    if (!section) return NextResponse.json({ error: 'Unknown sectionId' }, { status: 404 });

    if (!process.env.DATABASE_URL) {
      if (section.type === 'graph') {
        const now = Date.now();
        const rows = Array.from({ length: 30 }, (_, i) => ({ ts: new Date(now - (29 - i) * 60_000).toISOString(), value: Math.round(Math.random() * 100) }));
        return NextResponse.json({ columns: ['ts', 'value'], rows, warning: 'DATABASE_URL not set. Returning sample data.' });
      }
      const rows = Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `row_${i + 1}`, value: Math.round(Math.random() * 1000) }));
      return NextResponse.json({ columns: ['id', 'name', 'value'], rows, warning: 'DATABASE_URL not set. Returning sample data.' });
    }

    const sql = section.query;
    const res = await querySql(sql);
    const columns = (res.fields as FieldDef[]).map((f: FieldDef) => f.name);
    return NextResponse.json({ columns, rows: res.rows });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'Query failed' }, { status: 500 });
  }
}
