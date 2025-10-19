import React from 'react';

type Props = {
  columns: string[];
  rows: any[];
};

export default function Table({ columns, rows }: Props) {
  const [visible, setVisible] = React.useState<string[]>(columns);
  React.useEffect(() => setVisible(columns), [columns.join('|')]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 text-sm">
        {columns.map(c => (
          <label key={c} className="flex items-center gap-1">
            <input
              type="checkbox"
              checked={visible.includes(c)}
              onChange={(e) => {
                const checked = e.target.checked;
                setVisible(v => checked ? [...v, c] : v.filter(x => x !== c));
              }}
            />
            {c}
          </label>
        ))}
      </div>
      <div className="overflow-auto border rounded">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-100">
              {columns.filter(c => visible.includes(c)).map(c => (
                <th key={c} className="px-2 py-1 text-left font-medium border-b">{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="odd:bg-white even:bg-gray-50">
                {columns.filter(c => visible.includes(c)).map(c => (
                  <td key={c} className="px-2 py-1 border-b align-top">
                    {formatCell(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function formatCell(v: any) {
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'object') return JSON.stringify(v);
  return String(v);
}
