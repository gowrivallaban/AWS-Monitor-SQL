import React from 'react';

type Brand = { title: string; logoUrl?: string };

type Props = {
  brand: Brand;
  accounts: { name: string }[];
  regions: string[];
  selectedAccount?: string;
  selectedRegion?: string;
  onChangeAccount: (v?: string) => void;
  onChangeRegion: (v?: string) => void;
};

export default function Header({ brand, accounts, regions, selectedAccount, selectedRegion, onChangeAccount, onChangeRegion }: Props) {
  return (
    <div className="flex items-center justify-between border-b pb-3">
      <div className="flex items-center gap-3">
        {brand.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brand.logoUrl} alt="logo" className="h-10 w-10 object-contain" />
        ) : (
          <div className="h-10 w-10 rounded bg-indigo-600" />
        )}
        <div className="text-2xl font-semibold">{brand.title}</div>
      </div>
      <div className="flex items-center gap-3">
        <select
          className="border rounded px-2 py-1"
          value={selectedAccount ?? ''}
          onChange={(e) => onChangeAccount(e.target.value || undefined)}
        >
          {accounts.map(a => (
            <option key={a.name} value={a.name}>{a.name}</option>
          ))}
        </select>
        <select
          className="border rounded px-2 py-1"
          value={selectedRegion ?? ''}
          onChange={(e) => onChangeRegion(e.target.value || undefined)}
        >
          {regions.map(r => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
