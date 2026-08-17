import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  submitted: "border-transparent bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  draft: "border-transparent bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  overdue: "border-transparent bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
  active: "border-transparent bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  inactive: "border-transparent bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400",
};

const labels: Record<string, string> = {
  submitted: "Submitted",
  draft: "Pending",
  overdue: "Overdue",
  active: "Active",
  inactive: "Inactive",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn(styles[status], className)}>
      {labels[status] ?? status}
    </Badge>
  );
}
