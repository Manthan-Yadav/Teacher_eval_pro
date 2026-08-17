import { Badge } from "@/components/ui/badge";
import { ratingColor } from "@/lib/format";
import { cn } from "@/lib/utils";

const colorClasses: Record<string, string> = {
  emerald: "border-transparent bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  sky: "border-transparent bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  blue: "border-transparent bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400",
  amber: "border-transparent bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  rose: "border-transparent bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
  slate: "border-transparent bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400",
};

export function RatingBadge({
  rating,
  percentage,
  className,
}: {
  rating?: string | null;
  percentage?: number | null;
  className?: string;
}) {
  if (!rating) {
    return (
      <Badge variant="outline" className={className}>
        Not rated
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className={cn(colorClasses[ratingColor(rating)], className)}>
      {rating}
      {percentage !== undefined && percentage !== null && (
        <span className="opacity-70">· {Math.round(percentage)}%</span>
      )}
    </Badge>
  );
}
