"use client";
export default function ExperienceError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="text-3xl font-bold">We couldn’t load this experience</h1>
      <p className="my-4">
        The booking service is temporarily unavailable. Please try again
        shortly.
      </p>
      <button
        onClick={reset}
        className="rounded-full bg-[#004c9e] px-6 py-3 text-white"
      >
        Try again
      </button>
    </main>
  );
}
