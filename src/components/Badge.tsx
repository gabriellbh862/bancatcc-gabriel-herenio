import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';
}

export default function Badge({ children, variant = 'secondary' }: BadgeProps) {
  return <span className={`badge text-bg-${variant}`}>{children}</span>;
}
