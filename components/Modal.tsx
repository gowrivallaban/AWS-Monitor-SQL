import React from 'react';

type Props = { title: string; open: boolean; onClose: () => void; children: React.ReactNode };

export default function Modal({ title, open, onClose, children }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded shadow-lg max-w-2xl w-full mx-4">
        <div className="flex items-center justify-between border-b p-3">
          <div className="font-semibold">{title}</div>
          <button className="px-2" onClick={onClose}>✕</button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
