import { NextResponse } from 'next/server';
import { getConfig } from '../../../../lib/config';
import { rdsClient } from '../../../../lib/aws';
import { DescribeDBClustersCommand, DescribeDBInstancesCommand } from '@aws-sdk/client-rds';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const region = searchParams.get('region') ?? 'us-east-1';
  const accountName = searchParams.get('accountName') ?? undefined;
  const type = searchParams.get('type'); // 'cluster' | 'instance'
  const id = searchParams.get('id');

  if (!type || !id) return NextResponse.json({ error: 'type and id required' }, { status: 400 });

  const cfg = getConfig();
  const account = cfg.aws.accounts.find(a => a.name === accountName);

  try {
    const rds = rdsClient(region, account);
    if (type === 'cluster') {
      const res = await rds.send(new DescribeDBClustersCommand({ DBClusterIdentifier: id }));
      const item = (res.DBClusters ?? [])[0];
      if (!item) return NextResponse.json({ error: 'Cluster not found' }, { status: 404 });
      return NextResponse.json({ item });
    } else if (type === 'instance') {
      const res = await rds.send(new DescribeDBInstancesCommand({ DBInstanceIdentifier: id }));
      const item = (res.DBInstances ?? [])[0];
      if (!item) return NextResponse.json({ error: 'Instance not found' }, { status: 404 });
      return NextResponse.json({ item });
    }
    return NextResponse.json({ error: 'Unsupported type' }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? 'Failed to fetch details' }, { status: 500 });
  }
}
