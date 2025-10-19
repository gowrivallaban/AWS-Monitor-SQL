'use client';

import React from 'react';
import Table from './Table';
import ChartLine from './ChartLine';

type Section = { id: string; name: string; type: 'table' | 'graph'; refreshIntervalSec?: number; columns?: { name: string }[] };

type Props = {
  section: Section & { query: string };
  account?: string;
  region?: string;
};

export default function SectionRenderer({ section }: Props) {
  const [columns, setColumns] = React.useState<string[]>([]);
  const [rows, setRows] = React.useState<any[]>([]);
  const interval = Math.max(5, section.refreshIntervalSec ?? 30);

  const load = React.useCallback(async () => {
    const r = await fetch('/api/query', { method: 'POST', body: JSON.stringify({ sectionId: section.id }), headers: { 'Content-Type': 'application/json' } });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'query failed');
    const cols: string[] = j.columns || [];
    if (section.columns && section.columns.length) {
      const prefer = section.columns.map(c => c.name);
      const ordered = prefer.filter(c => cols.includes(c));
      const rest = cols.filter(c => !prefer.includes(c));
      setColumns([...ordered, ...rest]);
    } else {
      setColumns(cols);
    }
    setRows(j.rows || []);
  }, [section.id, section.columns?.map(c => c.name).join('|')]);

  React.useEffect(() => {
    let alive = true;
    load().catch(() => {});
    const t = setInterval(() => alive && load().catch(() => {}), interval * 1000);
    return () => { alive = false; clearInterval(t); };
  }, [load, interval]);

  return (
    <div className="border rounded p-3 bg-white shadow-sm">
      <div className="mb-2 font-semibold">{section.name}</div>
      {section.type === 'table' ? (
        <Table columns={columns} rows={rows} />
      ) : (
        <ChartForRows columns={columns} rows={rows} />
      )}
    </div>
  );
}

function ChartForRows({ columns, rows }: { columns: string[]; rows: any[] }) {
  // Expect columns: ts, value
  const ti = columns.indexOf('ts');
  const vi = columns.indexOf('value');
  if (ti === -1 || vi === -1) return <div className="text-sm text-gray-500">Expected columns: ts, value</div>;
  const data = rows.map(r => ({ Timestamp: r['ts'], Value: Number(r['value']) })) as { Timestamp: string | Date; Value: number }[];
  return <ChartLine data={data} />;
}
