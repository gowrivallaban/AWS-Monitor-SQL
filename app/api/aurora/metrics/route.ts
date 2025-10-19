import { NextResponse } from 'next/server';
import { getConfig } from '../../../../lib/config';
import { fetchMetric } from '../../../../lib/aws';

const METRIC_MAP = {
  CPUUtilization: { namespace: 'AWS/RDS', stat: 'Average' as const },
  FreeableMemory: { namespace: 'AWS/RDS', stat: 'Average' as const },
  DatabaseConnections: { namespace: 'AWS/RDS', stat: 'Average' as const },
};

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const region = searchParams.get('region') ?? 'us-east-1';
  const accountName = searchParams.get('accountName') ?? undefined;
  const instanceId = searchParams.get('instanceId');
  const metric = searchParams.get('metric') as keyof typeof METRIC_MAP | null;
  const periodSec = Number(searchParams.get('periodSec') ?? '60');
  const rangeMinutes = Number(searchParams.get('rangeMinutes') ?? '60');

  if (!instanceId) return NextResponse.json({ error: 'instanceId required' }, { status: 400 });
  if (!metric || !(metric in METRIC_MAP)) return NextResponse.json({ error: 'unsupported metric' }, { status: 400 });

  const cfg = getConfig();
  const account = cfg.aws.accounts.find(a => a.name === accountName);

  try {
    const spec = METRIC_MAP[metric];
    const data = await fetchMetric(region, account, {
      namespace: spec.namespace,
      metricName: metric,
      dimensions: [{ Name: 'DBInstanceIdentifier', Value: instanceId }],
      periodSec,
      stat: spec.stat,
      rangeMinutes,
    });
    return NextResponse.json({ points: data });
  } catch (e: any) {
    const warning = e?.message ?? 'Failed to fetch metric (check AWS credentials/profile)';
    return NextResponse.json({ points: [], warning });
  }
}
