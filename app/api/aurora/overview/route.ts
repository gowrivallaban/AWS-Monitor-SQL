import { NextResponse } from 'next/server';
import { getConfig } from '../../../../lib/config';
import { listClusters, listInstances } from '../../../../lib/aws';
import type { DBCluster, DBInstance } from '@aws-sdk/client-rds';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const region = searchParams.get('region') ?? 'us-east-1';
  const accountName = searchParams.get('accountName') ?? undefined;

  const cfg = getConfig();
  const account = cfg.aws.accounts.find(a => a.name === accountName);

  try {
    const [clusters, instances] = await Promise.all([
      listClusters(region, account),
      listInstances(region, account),
    ]);

    const c = (clusters as DBCluster[]).map((x: DBCluster) => ({
      id: x.DBClusterIdentifier,
      status: (x as any).Status ?? (x as any).DBClusterStatus,
      engine: x.Engine,
      engineVersion: x.EngineVersion,
      endpoint: (x as any).Endpoint ?? (x as any).ReaderEndpoint,
    }));

    const i = (instances as DBInstance[]).map((x: DBInstance) => ({
      id: x.DBInstanceIdentifier,
      status: x.DBInstanceStatus,
      class: x.DBInstanceClass,
      engine: x.Engine,
      zone: x.AvailabilityZone,
      writer: (x as any).DBInstanceRole?.some((r: any) => r.Role === 'WRITER') ?? ((x as any).PromotionTier === 1),
    }));

    return NextResponse.json({ clusters: c, instances: i });
  } catch (e: any) {
    const warning = e?.message ?? 'Failed to fetch overview (check AWS credentials/profile)';
    return NextResponse.json({ clusters: [], instances: [], warning });
  }
}
