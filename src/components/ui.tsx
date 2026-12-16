const button =
  "inline-flex shrink-0 items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-60";

export const primaryButton = `${button} bg-blue-600 text-white hover:bg-blue-700`;
export const secondaryButton = `${button} border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800`;
export const dangerButton = `${button} bg-red-600 text-white hover:bg-red-700`;

export const inputClass =
  "rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-base outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 dark:border-zinc-700 dark:bg-zinc-950";

export function ErrorMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm break-keep text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
    >
      <p>{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="font-semibold underline"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}

export function Loading() {
  return (
    <p role="status" className="py-12 text-center text-zinc-500">
      불러오는 중...
    </p>
  );
}
