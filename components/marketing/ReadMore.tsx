import type { ReactNode } from 'react';

export function ReadMore({ children, label = 'Read more' }: { children: ReactNode; label?: string }) {
  return (
    <details className="lx-more">
      <summary><span>{label}</span><span>Show less</span></summary>
      {children}
    </details>
  );
}
