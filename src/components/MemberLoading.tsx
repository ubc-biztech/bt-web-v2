import { Button } from "@/components/ui/button";

export default function MemberLoading({
  statistics = false,
  error,
  retry,
}: {
  statistics?: boolean;
  error: boolean;
  retry: () => void;
}) {
  const panel =
    "rounded-xl border border-bt-blue-300/40 bg-bt-blue-500/40 p-3 sm:p-4";
  const bar = "rounded bg-bt-blue-300/60";
  return (
    <main
      className={
        statistics
          ? "mx-auto min-h-screen max-w-[1600px] space-y-4 py-4 sm:space-y-6 sm:px-6 sm:py-6 lg:px-8"
          : "mx-auto min-h-screen max-w-7xl space-y-6 px-4 pt-2 sm:px-6 lg:px-8"
      }
    >
      <header>
        <h1 className="text-xl font-semibold text-white sm:text-2xl">
          {statistics ? "Statistics Dashboard" : "Manage Members"}
        </h1>
        {!error && (
          <p role="status" className="mt-1 text-sm text-bt-blue-100">
            {statistics ? "Loading statistics…" : "Loading members…"}
          </p>
        )}
      </header>
      {error ? (
        <div role="alert" className="space-y-3">
          <p>Couldn’t load members.</p>
          <Button onClick={retry}>Try again</Button>
        </div>
      ) : (
        <div aria-hidden className="space-y-6">
          {statistics && (
            <div className="admin-placeholder flex h-24 items-center sm:h-9">
              <div className={`${bar} h-4 w-64 max-w-full`} />
            </div>
          )}
          <div
            className={
              statistics
                ? "grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4"
                : "grid grid-cols-2 gap-3 sm:grid-cols-4"
            }
          >
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className={panel}>
                <div className="admin-placeholder space-y-3">
                  <div className={`${bar} h-3 w-2/3`} />
                  <div className={`${bar} h-7 w-1/3`} />
                </div>
              </div>
            ))}
          </div>
          <div className={panel}>
            <div className={`admin-placeholder ${bar} mb-5 h-5 w-40`} />
            {statistics ? (
              <div className="admin-placeholder h-64 rounded-lg bg-bt-blue-400/50" />
            ) : (
              [1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="grid grid-cols-3 gap-6 border-t border-bt-blue-400 py-5"
                >
                  <div
                    className={`admin-placeholder ${bar} h-4 ${i % 2 ? "w-2/3" : "w-1/2"}`}
                  />
                  <div className={`admin-placeholder ${bar} h-4 w-5/6`} />
                  <div className={`admin-placeholder ${bar} h-4 w-1/3`} />
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </main>
  );
}
