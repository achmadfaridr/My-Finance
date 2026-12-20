import React from 'react';

type BadgeVariant = 'blue' | 'green' | 'red' | 'amber' | 'slate';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  blue: 'bg-blue-500/15 text-blue-500',
  green: 'bg-emerald-500/15 text-emerald-500',
  red: 'bg-rose-500/15 text-rose-500',
  amber: 'bg-amber-500/15 text-amber-500',
  slate: 'bg-slate-500/15 text-slate-400',
};

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

export function Badge({ variant = 'blue', className = '', children }: BadgeProps) {
  return <span className={`fv-badge ${VARIANT_CLASSES[variant]} ${className}`}>{children}</span>;
}
