"use client";

export function SymbolWordCloud({ data }: { data: { symbol: string; count: number }[] }) {
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground">No symbol data yet.</p>;

  const max = Math.max(...data.map((d) => d.count));

  return (
    <div className="flex flex-wrap gap-2 items-center justify-center p-4">
      {data.map((d) => {
        const ratio = d.count / (max || 1);
        const size = 0.75 + ratio * 1.25;
        const opacity = 0.4 + ratio * 0.6;
        return (
          <span
            key={d.symbol}
            className="text-violet-700 font-medium transition-all hover:text-violet-900 cursor-default"
            style={{ fontSize: `${size}rem`, opacity }}
            title={`${d.symbol}: ${d.count} occurrences`}
          >
            {d.symbol}
          </span>
        );
      })}
    </div>
  );
}
