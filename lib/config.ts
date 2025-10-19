import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { z } from 'zod';

const ColumnSchema = z.object({
  name: z.string(),
  label: z.string().optional(),
  type: z.enum(['string', 'number', 'boolean', 'date']).optional(),
});

const SectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['table', 'graph']),
  query: z.string(),
  refreshIntervalSec: z.number().int().positive().default(30),
  columns: z.array(ColumnSchema).optional(),
});

const AccountSchema = z.object({
  name: z.string(),
  profile: z.string().optional(),
  roleArn: z.string().optional(),
});

const ConfigSchema = z.object({
  brand: z.object({
    title: z.string().default('AWS Monitor SQL'),
    logoUrl: z.string().optional(),
  }).default({ title: 'AWS Monitor SQL' }),
  aws: z.object({
    accounts: z.array(AccountSchema).default([]),
    regions: z.array(z.string()).default(['us-east-1']),
  }).default({ accounts: [], regions: ['us-east-1'] }),
  sections: z.array(SectionSchema).default([]),
});

export type AppConfig = z.infer<typeof ConfigSchema>;
let cached: AppConfig | null = null;

export function getConfig(): AppConfig {
  if (cached) return cached;
  const filePath = path.join(process.cwd(), 'config', 'ui.yaml');
  let data: any = {};
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    data = YAML.parse(raw) || {};
  } catch (e) {
    // Use defaults
  }
  const parsed = ConfigSchema.parse(data);
  cached = parsed;
  return parsed;
}
