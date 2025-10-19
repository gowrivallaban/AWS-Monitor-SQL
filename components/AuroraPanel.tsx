'use client';

import React from 'react';
import ChartLine from './ChartLine';
import Modal from './Modal';

export default function AuroraPanel({ account, region }: { account?: string; region?: string }) {
  const [overview, setOverview] = React.useState<{ clusters: any[]; instances: any[] } | null>(null);
  const [instanceId, setInstanceId] = React.useState<string | undefined>(undefined);
  const [points, setPoints] = React.useState<{ Timestamp: string; Value: number }[]>([]);
  const [metric, setMetric] = React.useState<'CPUUtilization' | 'FreeableMemory' | 'DatabaseConnections'>('CPUUtilization');
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [details, setDetails] = React.useState<any | null>(null);

  const loadOverview = React.useCallback(async () => {
    const url = new URL('/api/aurora/overview', window.location.origin);
    if (region) url.searchParams.set('region', region);
    if (account) url.searchParams.set('accountName', account);
    const r = await fetch(url);
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'failed');
    setOverview(j);
    if (!instanceId && j.instances[0]) setInstanceId(j.instances[0].id);
  }, [region, account, instanceId]);

  const loadMetric = React.useCallback(async () => {
    if (!instanceId) return;
    const url = new URL('/api/aurora/metrics', window.location.origin);
    if (region) url.searchParams.set('region', region);
    if (account) url.searchParams.set('accountName', account);
    url.searchParams.set('instanceId', instanceId);
    url.searchParams.set('metric', metric);
    url.searchParams.set('rangeMinutes', '60');
    url.searchParams.set('periodSec', '60');
    const r = await fetch(url);
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'failed');
    setPoints(j.points || []);
  }, [region, account, instanceId, metric]);

  const openDetails = React.useCallback(async (type: 'cluster' | 'instance', id: string) => {
    const url = new URL('/api/aurora/details', window.location.origin);
    if (region) url.searchParams.set('region', region);
    if (account) url.searchParams.set('accountName', account);
    url.searchParams.set('type', type);
    url.searchParams.set('id', id);
    const r = await fetch(url);
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'failed');
    setDetails(j.item ?? j);
    setDetailsOpen(true);
  }, [region, account]);

  React.useEffect(() => {
    let alive = true;
    loadOverview().catch(() => {});
    const t = setInterval(() => alive && loadOverview().catch(() => {}), 60_000);
    return () => { alive = false; clearInterval(t); };
  }, [loadOverview]);

  React.useEffect(() => {
    let alive = true;
    loadMetric().catch(() => {});
    const t = setInterval(() => alive && loadMetric().catch(() => {}), 60_000);
    return () => { alive = false; clearInterval(t); };
  }, [loadMetric]);

  return (
    <div className="border rounded p-3 bg-white shadow-sm">
      <div className="mb-2 font-semibold">Aurora Health</div>
      {!overview ? (
        <div className="text-sm text-gray-500">Loading Aurora overview...</div>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          <div className="border rounded p-3">
            <div className="font-medium mb-1">Clusters</div>
            <div className="text-3xl mb-2">{overview.clusters.length}</div>
            <div className="text-sm max-h-40 overflow-auto space-y-1">
              {overview.clusters.map(c => (
                <div key={c.id} className="flex items-center justify-between">
                  <span className="truncate" title={c.id}>{c.id}</span>
                  <button className="text-indigo-600 text-xs" onClick={() => openDetails('cluster', c.id)}>View Config</button>
                </div>
              ))}
            </div>
          </div>
          <div className="border rounded p-3">
            <div className="font-medium mb-1">Instances</div>
            <div className="text-3xl mb-2">{overview.instances.length}</div>
            <div className="text-sm max-h-40 overflow-auto space-y-1">
              {overview.instances.map(i => (
                <div key={i.id} className="flex items-center justify-between">
                  <span className="truncate" title={i.id}>{i.id}</span>
                  <div className="flex items-center gap-2">
                    <span className="ml-2 text-xs px-2 py-0.5 rounded bg-gray-100">{i.status}</span>
                    <button className="text-indigo-600 text-xs" onClick={() => openDetails('instance', i.id)}>View Config</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="border rounded p-3">
            <div className="font-medium mb-1">Instance Status</div>
            <div className="text-sm max-h-32 overflow-auto">
              {overview.instances.map(i => (
                <div key={i.id} className="flex items-center justify-between">
                  <span>{i.id}</span>
                  <span className="ml-2 text-xs px-2 py-0.5 rounded bg-gray-100">{i.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <label className="text-sm">Instance</label>
          <select className="border rounded px-2 py-1" value={instanceId ?? ''} onChange={e => setInstanceId(e.target.value)}>
            {overview?.instances.map(i => (
              <option key={i.id} value={i.id}>{i.id}</option>
            ))}
          </select>
          <label className="text-sm ml-2">Metric</label>
          <select className="border rounded px-2 py-1" value={metric} onChange={e => setMetric(e.target.value as any)}>
            <option value="CPUUtilization">CPUUtilization</option>
            <option value="FreeableMemory">FreeableMemory</option>
            <option value="DatabaseConnections">DatabaseConnections</option>
          </select>
        </div>
        <ChartLine data={points} yLabel={metric} />
      </div>

      <Modal title="Configuration" open={detailsOpen} onClose={() => setDetailsOpen(false)}>
        <pre className="text-xs whitespace-pre-wrap break-all">{JSON.stringify(details, null, 2)}</pre>
      </Modal>
    </div>
  );
}
