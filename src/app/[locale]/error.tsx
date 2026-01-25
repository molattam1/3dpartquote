"use client"; // Error components must be Client Components

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-10 text-center">
      <h2>Something went wrong with the printer!</h2>
      <button onClick={() => reset()} className="mt-4 bg-black text-white p-2">
        Try again
      </button>
    </div>
  );
}
