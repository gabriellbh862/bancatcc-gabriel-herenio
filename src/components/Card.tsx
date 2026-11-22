import type { ReactNode } from 'react';

interface CardProps {
  title: string;
  children: ReactNode;
}

export default function Card({ title, children }: CardProps) {
  return (
    <div className="card card-sistema mb-3">
      <div className="card-body p-4">
        <h5 className="card-title mb-3">{title}</h5>
        {children}
      </div>
    </div>
  );
}
