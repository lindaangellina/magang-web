interface KartuSkeletonProps {
  jumlah?: number;
}

// Pasangan BarisSkeleton untuk tampilan kartu (ponsel). Dipakai di dalam <ul>, jadi tiap kerangka berupa <li>.
export default function KartuSkeleton({ jumlah = 3 }: KartuSkeletonProps) {
  return (
    <>
      {Array.from({ length: jumlah }, (_, i) => (
        <li key={i} aria-hidden="true" className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
          <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-slate-600 motion-reduce:animate-none" />
          <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-600 motion-reduce:animate-none" />
          <div className="mt-3 h-5 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-slate-600 motion-reduce:animate-none" />
        </li>
      ))}
    </>
  );
}
