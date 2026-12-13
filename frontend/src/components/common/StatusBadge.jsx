export function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();

  const styles = {
    confirmed: 'bg-green-50 text-[#16A34A] border-green-200',
    cancelled: 'bg-red-50 text-[#DC2626] border-red-200',
    soldout: 'bg-amber-50 text-[#D97706] border-amber-200',
    past: 'bg-slate-100 text-[#64748B] border-slate-200',
    upcoming: 'bg-[#EFF6FF] text-[#2563EB] border-blue-200',
  };

  const labels = {
    confirmed: 'CONFIRMED',
    cancelled: 'CANCELLED',
    soldout: 'SOLD OUT',
    past: 'PAST',
    upcoming: 'UPCOMING',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${
        styles[normalized] || 'bg-slate-100 text-[#64748B] border-slate-200'
      }`}
    >
      {labels[normalized] || String(status).toUpperCase()}
    </span>
  );
}
