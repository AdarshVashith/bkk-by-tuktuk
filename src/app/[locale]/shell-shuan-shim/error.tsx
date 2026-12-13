"use client";
export default function CatalogueError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-36 pt-28">
      <h1 className="text-3xl font-bold">We couldn’t load the food guide</h1>
      <p className="my-4">Please try again in a moment.</p>
      <button
        onClick={reset}
        className="rounded-full bg-[#ff8600] px-6 py-3 font-semibold"
      >
        Try again
      </button>
    </main>
  );
}
