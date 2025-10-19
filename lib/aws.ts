import { CloudWatchClient, GetMetricStatisticsCommand } from '@aws-sdk/client-cloudwatch';
import { RDSClient, DescribeDBClustersCommand, DescribeDBInstancesCommand } from '@aws-sdk/client-rds';
import { fromIni, fromTemporaryCredentials } from '@aws-sdk/credential-providers';
import type { AwsCredentialIdentityProvider } from '@aws-sdk/types';

type Account = { name: string; profile?: string; roleArn?: string };

function credsForAccount(account?: Account): AwsCredentialIdentityProvider | undefined {
  if (!account) return undefined;
  if (account.roleArn) {
    return fromTemporaryCredentials({
      params: { RoleArn: account.roleArn, RoleSessionName: 'aws-monitor-sql' },
      masterCredentials: account.profile ? fromIni({ profile: account.profile }) : undefined,
    });
  }
  if (account.profile) return fromIni({ profile: account.profile });
  return undefined;
}

export function rdsClient(region: string, account?: Account) {
  return new RDSClient({ region, credentials: credsForAccount(account) });
}

export function cloudWatchClient(region: string, account?: Account) {
  return new CloudWatchClient({ region, credentials: credsForAccount(account) });
}

export async function listClusters(region: string, account?: Account) {
  const client = rdsClient(region, account);
  const res = await client.send(new DescribeDBClustersCommand({}));
  return res.DBClusters ?? [];
}

export async function listInstances(region: string, account?: Account) {
  const client = rdsClient(region, account);
  const res = await client.send(new DescribeDBInstancesCommand({}));
  return res.DBInstances ?? [];
}

export async function fetchMetric(region: string, account: Account | undefined, opts: {
  namespace: string;
  metricName: string;
  dimensions: { Name: string; Value: string }[];
  periodSec: number;
  stat: 'Average' | 'Maximum' | 'Minimum' | 'Sum' | 'SampleCount';
  rangeMinutes: number;
}) {
  const cw = cloudWatchClient(region, account);
  const end = new Date();
  const start = new Date(end.getTime() - opts.rangeMinutes * 60 * 1000);
  const cmd = new GetMetricStatisticsCommand({
    Namespace: opts.namespace,
    MetricName: opts.metricName,
    Dimensions: opts.dimensions,
    StartTime: start,
    EndTime: end,
    Period: opts.periodSec,
    Statistics: [opts.stat],
  });
  const res = await cw.send(cmd);
  return (res.Datapoints ?? [])
    .map(d => ({ Timestamp: d.Timestamp!, Value: (d as any)[opts.stat] as number }))
    .sort((a, b) => a.Timestamp.getTime() - b.Timestamp.getTime());
}
