'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Header from '../components/Header';
import SectionRenderer from '../components/SectionRenderer';
import AuroraPanel from '../components/AuroraPanel';

type AppConfig = {
  brand: { title: string; logoUrl?: string };
  aws: { accounts: { name: string; profile?: string; roleArn?: string }[]; regions: string[] };
  sections: { id: string; name: string; type: 'table' | 'graph'; query: string; refreshIntervalSec?: number }[];
};

export default function Page() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [account, setAccount] = useState<string | undefined>(undefined);
  const [region, setRegion] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then((cfg: AppConfig) => {
      setConfig(cfg);
      setAccount(cfg.aws.accounts[0]?.name);
      setRegion(cfg.aws.regions[0]);
    });
  }, []);

  const accountObj = useMemo(() => config?.aws.accounts.find(a => a.name === account), [config, account]);

  if (!config) return <div className="text-gray-600">Loading configuration...</div>;

  return (
    <div className="space-y-6">
      <Header
        brand={config.brand}
        accounts={config.aws.accounts}
        regions={config.aws.regions}
        selectedAccount={account}
        selectedRegion={region}
        onChangeAccount={setAccount}
        onChangeRegion={setRegion}
      />

      <AuroraPanel account={account} region={region} />

      <div className="grid grid-cols-1 gap-6">
        {config.sections.map((sec) => (
          <SectionRenderer
            key={sec.id}
            section={sec}
            account={account}
            region={region}
          />
        ))}
      </div>
    </div>
  );
}
