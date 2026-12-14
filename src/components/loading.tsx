export const Loading = () => {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 py-16"
    >
      <div
        aria-hidden="true"
        className="size-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600 dark:border-gray-700 dark:border-t-blue-400"
      />

      <p className="text-sm text-gray-500 dark:text-gray-400">
        読み込み中...
      </p>
    </div>
  );
};