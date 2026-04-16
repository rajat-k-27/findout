export default function ScoreBoard({ score, timeLeft }) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 p-4">
      <div className="mx-auto flex w-full max-w-xl items-center justify-between rounded-2xl border border-white/20 bg-black/35 px-4 py-3 text-sm backdrop-blur-xl">
        <p className="font-semibold text-amber-100">Love collected: {score} ❤️</p>
        <p className="rounded-full bg-white/15 px-3 py-1 font-bold text-white">
          {Math.max(0, Math.ceil(timeLeft))}s
        </p>
      </div>
    </header>
  );
}
