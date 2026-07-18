import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  children: ReactNode;
  fullWidth?: boolean;
}

const variants: Record<string, string> = {
  primary: 'bg-brand-700 text-white active:bg-brand-800 disabled:bg-brand-200',
  secondary: 'bg-accent-500 text-brand-900 active:bg-accent-600 disabled:bg-sand-200',
  ghost: 'bg-transparent text-brand-700 border border-brand-200 active:bg-brand-50',
  danger: 'bg-red-600 text-white active:bg-red-700 disabled:bg-red-200',
};

export function Button({ variant = 'primary', fullWidth, className = '', children, ...props }: ButtonProps) {
  return (
    <button
      className={twMerge(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed',
        variants[variant],
        fullWidth ? 'w-full' : '',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
