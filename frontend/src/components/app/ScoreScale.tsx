import { cn } from "@/lib/utils";
import { SCORE_LABELS } from "@/lib/format";

const SCORES = [1, 2, 3, 4, 5];

const selectedClasses: Record<number, string> = {
  1: "border-rose-400 bg-rose-50 text-rose-700 ring-1 ring-rose-300 dark:bg-rose-500/15 dark:text-rose-300",
  2: "border-amber-400 bg-amber-50 text-amber-700 ring-1 ring-amber-300 dark:bg-amber-500/15 dark:text-amber-300",
  3: "border-sky-400 bg-sky-50 text-sky-700 ring-1 ring-sky-300 dark:bg-sky-500/15 dark:text-sky-300",
  4: "border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-300 dark:bg-blue-500/15 dark:text-blue-300",
  5: "border-emerald-500 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300",
};

export function ScoreScale({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (score: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-stretch gap-1.5" role="radiogroup" aria-label="Score">
      {SCORES.map((score) => {
        const selected = value === score;
        return (
          <button
            key={score}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(score)}
            title={`${score} — ${SCORE_LABELS[score]}`}
            className={cn(
              "flex min-w-11 flex-1 flex-col items-center gap-0.5 rounded-lg border px-2 py-1.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-14",
              selected
                ? selectedClasses[score]
                : "border-border bg-background text-muted-foreground hover:border-input hover:bg-accent/60 hover:text-foreground",
            )}
          >
            <span className="tabular-nums leading-none">{score}</span>
            <span className="text-[9px] font-medium uppercase tracking-wide opacity-70 sm:text-[10px]">
              {SCORE_LABELS[score].split(" ")[0]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
