import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-sand-100">
      <div className="flex-1 pb-24">{children}</div>
      <BottomNav />
    </div>
  );
}
