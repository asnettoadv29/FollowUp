import type { HTMLAttributes, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

export function Card({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div
      className={twMerge('rounded-2xl border border-brand-100 bg-white p-4 shadow-sm', className)}
      {...props}
    >
      {children}
    </div>
  );
}
