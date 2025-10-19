import { NextResponse } from 'next/server';
import { getConfig } from '../../../lib/config';

export const runtime = 'nodejs';

export async function GET() {
  const cfg = getConfig();
  return NextResponse.json(cfg);
}
