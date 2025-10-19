import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

type Point = { Timestamp: string | Date; Value: number };

type Props = { data: Point[]; yLabel?: string };

export default function ChartLine({ data, yLabel }: Props) {
  const d = data.map(p => ({
    t: typeof p.Timestamp === 'string' ? new Date(p.Timestamp) : p.Timestamp,
    v: p.Value,
  }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={d} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="t" tickFormatter={(v) => new Date(v).toLocaleTimeString()} type="number" domain={['dataMin', 'dataMax']} scale="time" />
          <YAxis label={yLabel ? { value: yLabel, angle: -90, position: 'insideLeft' } : undefined} />
          <Tooltip labelFormatter={(v) => new Date(v as number).toLocaleString()} />
          <Line type="monotone" dataKey="v" stroke="#2563eb" dot={false} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
