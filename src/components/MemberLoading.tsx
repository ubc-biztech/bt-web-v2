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
  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-6 px-4 pt-2 sm:px-6 lg:px-8">
      <h1 className="text-xl font-semibold text-white sm:text-2xl">
        {statistics ? "Statistics Dashboard" : "Manage Members"}
      </h1>
      {error ? (
        <div role="alert" className="space-y-3">
          <p>Couldn’t load members.</p>
          <Button onClick={retry}>Try again</Button>
        </div>
      ) : (
        <>
          <p role="status" className="text-sm text-bt-blue-100">
            {statistics ? "Loading statistics…" : "Loading members…"}
          </p>
          <div aria-hidden className="space-y-6 motion-safe:animate-pulse">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 rounded-xl bg-bt-blue-500" />
              ))}
            </div>
            {statistics ? (
              <div className="h-72 rounded-xl bg-bt-blue-500" />
            ) : (
              <div className="space-y-4 rounded-xl border border-bt-blue-400 p-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-8 rounded-md bg-bt-blue-500" />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </main>
  );
}
