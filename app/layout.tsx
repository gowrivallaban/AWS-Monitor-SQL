import './globals.css';
import React from 'react';

export const metadata = {
  title: 'AWS Monitor SQL',
  description: 'Reactive UI to monitor data based on PostgreSQL and AWS Aurora',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <div className="max-w-7xl mx-auto p-4">{children}</div>
      </body>
    </html>
  );
}
