import type { ReactNode } from 'react';
import { Skeleton } from './ui';
import { cn } from '../lib/utils';
import { useCountUp } from '../hooks/useCountUp';

export function StatCard({ label, value, hint, icon, loading, emphasis }: { label: string; value: string; hint?: string; icon?: ReactNode; loading?: boolean; emphasis?: boolean }) {
  const shown = useCountUp(value, !loading);
  return (
    <div className={cn('rounded-2xl border border-line bg-card p-5 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/30 animate-pop-in', emphasis && 'border-primary/40 bg-gradient-to-br from-primary/10 to-transparent')}>
      <div className="flex items-center justify-between text-muted">
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
        {icon}
      </div>
      {loading ? <Skeleton className="mt-3 h-8 w-32" /> : <p className="num mt-2 text-2xl font-semibold tracking-tight sm:text-[1.7rem]">{shown}</p>}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
