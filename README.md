# AWS Monitor SQL

A reactive web app for monitoring data from PostgreSQL (including Amazon Aurora Postgres) and AWS RDS/Aurora services. The UI is driven by a YAML configuration that defines sections (tables/graphs), queries, refresh intervals, and column ordering.

## Features

- **YAML-driven UI** in `config/ui.yaml` for sections, queries, and refresh intervals
- **Branding**: set application title and optional logo
- **Dynamic sections**: render query results as a table or time-series graph
- **Per-section refresh** based on `refreshIntervalSec`
- **Column order**: respects YAML `columns` order, falls back to SELECT order
- **Aurora monitoring (initial)**: clusters/instances overview, per-instance metrics (CPUUtilization, FreeableMemory, DatabaseConnections), configuration modal
- **Graceful fallbacks** when DB or AWS is not configured to keep the UI usable

## Tech Stack

- Next.js 14 + React 18 + TypeScript
- TailwindCSS for styling
- PostgreSQL client: `pg`
- AWS SDK v3 for RDS and CloudWatch
- YAML parsing with `yaml`, runtime validation with `zod`

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL/Aurora Postgres instance (optional for demo; app returns sample data if `DATABASE_URL` is not set)
- AWS credentials (optional for demo; app returns empty metrics with a warning if not configured)

## Quick Start

1) Install dependencies

```bash
npm install
```

2) Configure environment

```bash
cp .env.example .env.local
# Edit .env.local and set DATABASE_URL
# Example: postgresql://user:password@localhost:5432/mydb
```

3) Configure the UI via YAML

Edit `config/ui.yaml`.

- Set `brand.title` and optionally `brand.logoUrl`
- Define AWS `accounts` and `regions` to control header dropdowns
- Add/modify `sections` with `id`, `name`, `type`, `refreshIntervalSec`, `query`, and optional `columns`

4) Run the dev server

```bash
npm run dev
```

- Open http://localhost:3000

5) Build for production

```bash
npm run build
npm start
```

## Configuration

### Environment

- `DATABASE_URL` (required for real DB data)
  - Example: `postgresql://user:password@host:5432/dbname`
  - If your connection requires SSL, include `sslmode=require` in the URL. The app will enable SSL with `rejectUnauthorized: false` automatically.

AWS credentials are resolved via the default SDK chain:

- Environment variables
- `~/.aws/credentials` and `~/.aws/config` profiles
- AWS SSO/IMDS if present

Specify your profile/role per account in `config/ui.yaml` (see below).

### YAML Schema (`config/ui.yaml`)

```yaml
brand:
  title: "AWS Monitor SQL"
  # logoUrl: "https://..."
aws:
  accounts:
    - name: default
      profile: default        # optional: name from ~/.aws/credentials
      roleArn: arn:aws:iam::123456789012:role/MonitoringRole   # optional
  regions: ["us-east-1", "us-west-2"]
sections:
  - id: active-sessions
    name: "Active Sessions"
    type: table              # table | graph
    refreshIntervalSec: 15
    query: |
      select pid, usename, datname, state, wait_event_type, wait_event,
             left(query, 120) as query, now() - query_start as running_for
      from pg_stat_activity
      where state <> 'idle'
      order by query_start desc
      limit 50
    # Optional explicit column ordering for UI
    columns:
      - { name: pid }
      - { name: usename }
      - { name: datname }
  - id: sample-timeseries
    name: "Sample Timeseries"
    type: graph
    refreshIntervalSec: 30
    query: |
      select (now() - make_interval(mins => s)) as ts, round(random()*100, 2) as value
      from generate_series(0, 60) as s
      order by ts asc
```

Notes:

- Graph sections expect a result set with `ts` and `value` columns.
- If `columns` is provided, the UI will order and display columns in that order when possible.

## App Structure

- `app/`
  - `page.tsx`: loads config and renders Header, AuroraPanel, and sections
  - `layout.tsx`, `globals.css`
  - `api/`
    - `config/route.ts`: returns validated config from YAML
    - `query/route.ts`: executes section query against Postgres; returns sample data if DB is not configured
    - `aurora/overview/route.ts`: lists clusters/instances; returns warnings with empty data if AWS not configured
    - `aurora/metrics/route.ts`: returns metric points; returns warnings with empty data on failure
    - `aurora/details/route.ts`: fetches cluster/instance configuration details for modal
- `components/`
  - `Header.tsx`: brand + account/region selectors
  - `AuroraPanel.tsx`: overview, metric selector, configuration modal
  - `SectionRenderer.tsx`: renders `table` or `graph` with auto-refresh and column control
  - `Table.tsx`, `ChartLine.tsx`, `Modal.tsx`
- `config/ui.yaml`: YAML configuration for the app
- `lib/`
  - `config.ts`: YAML loading + zod schema
  - `db.ts`: PostgreSQL connection and querying
  - `aws.ts`: RDS/CloudWatch helpers with profile/role assumption

## API Endpoints

- **GET** `/api/config`
  - Returns the app configuration derived from `config/ui.yaml`

- **POST** `/api/query`
  - Body: `{ sectionId: string }`
  - Executes the section’s SQL query against Postgres and returns `{ columns: string[], rows: any[] }`
  - If `DATABASE_URL` is not set, returns sample data with a `warning` field

- **GET** `/api/aurora/overview?region=...&accountName=...`
  - Returns `{ clusters: [...], instances: [...] }` or an empty set with `warning` if credentials not available

- **GET** `/api/aurora/metrics?region=...&accountName=...&instanceId=...&metric=CPUUtilization|FreeableMemory|DatabaseConnections&rangeMinutes=60&periodSec=60`
  - Returns `{ points: [{ Timestamp, Value }, ...] }` or empty with `warning`

- **GET** `/api/aurora/details?region=...&accountName=...&type=cluster|instance&id=...`
  - Returns `{ item: { ... } }` for configuration modal

## AWS Setup Tips

- To use a named profile from your AWS CLI config, set `aws.accounts[].profile` in `config/ui.yaml`.
- For cross-account access, set `aws.accounts[].roleArn` to an assumable role; optionally provide `profile` as the source credentials.
- Ensure selected `region` matches the Aurora resources you want to monitor.

## PostgreSQL Setup Tips

- Ensure the DB user has sufficient permissions for your queries.
- Some sample queries (e.g., `pg_stat_activity`) require appropriate privileges in Aurora Postgres.
- Set `DATABASE_URL` in `.env.local`. If you need SSL, add `sslmode=require` to the URL.

## Development

- Start: `npm run dev`
- Lint: `npm run lint`
- Build: `npm run build`
- Start (prod): `npm start`

TypeScript:

- If you see a type error for `pg`, install types:

```bash
npm i -D @types/pg
```

## Troubleshooting

- **Blank sections or sample data**
  - Set `DATABASE_URL` in `.env.local` and ensure connectivity
- **AWS data not showing**
  - Check `config/ui.yaml` profile/role for the selected account
  - Verify your AWS credentials and permissions; try `aws sts get-caller-identity`
- **Port 3000 in use**
  - Stop the other service or run `npm run dev -- -p 3001`
- **Next.js telemetry**
  - See https://nextjs.org/telemetry

## Roadmap (from instructions)

- Expand Aurora coverage: memory usage details, parameters, events, logs, metrics, alerts, notifications
- PostgreSQL introspection: tables health/performance/locks/indexes/statistics/invalid objects/tablespace
- Additional chart types and multi-series graphs
- Auth and RBAC

## License

Proprietary (update as needed).
