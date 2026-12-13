import { CalendarX2, AlertTriangle } from 'lucide-react';
import { Button } from './Button.jsx';

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <CalendarX2 className="h-10 w-10 text-[#94A3B8] mb-3" />
      <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-[#64748B]">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="secondary" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 px-6 py-10 text-center"
    >
      <AlertTriangle className="h-9 w-9 text-[#DC2626] mb-3" />
      <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-[#64748B]">{message}</p>}
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="mt-4">
          Try again
        </Button>
      )}
    </div>
  );
}
