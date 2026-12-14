"use client";

type ErrorStateProps = {
  title: string;
  description?: string;
  onRetry?: () => void;
};

export const ErrorState = ({
  title,
  description,
  onRetry,
}: ErrorStateProps) => {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 py-16 text-center"
    >
      <h2 className="text-lg font-bold text-red-600 dark:text-red-400">
        {title}
      </h2>

      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 cursor-pointer rounded-md border px-4 py-2 hover:bg-gray-200 hover:text-gray-900 dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-100"
        >
          再読み込み
        </button>
      )}
    </div>
  );
};
