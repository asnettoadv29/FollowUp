import type { ReactNode } from 'react';

export function TopBar({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 bg-brand-700 px-5 pb-4 pt-[calc(env(safe-area-inset-top)+16px)] text-white">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-brand-200">{subtitle}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}
