import type { ReactNode } from "react";

interface Metric {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
}

export default function EventMetrics({ items }: { items: (Metric | false)[] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 rounded-lg border border-bt-blue-300 bg-bt-blue-500/40 p-4 tabular-nums sm:p-5 xl:flex xl:gap-6">
      {items.map(
        (item) =>
          item && (
            <div key={item.label} className="min-w-0 flex-1">
              <dt className="text-xs font-medium text-bt-blue-0">
                {item.label}
              </dt>
              <dd className="break-words text-lg font-semibold text-white">
                {item.value}
              </dd>
              {item.detail && (
                <dd className="text-xs text-bt-blue-100">{item.detail}</dd>
              )}
            </div>
          ),
      )}
    </dl>
  );
}
