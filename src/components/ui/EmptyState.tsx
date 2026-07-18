import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon = '📦', title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-200 px-6 py-12 text-center">
      <span className="text-4xl">{icon}</span>
      <p className="font-medium text-brand-800">{title}</p>
      {description && <p className="text-sm text-brand-400">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
