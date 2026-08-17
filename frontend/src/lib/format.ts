import { RATING_BANDS } from "@/lib/performance";

export function formatDate(ms?: number | null): string {
  if (!ms) return "—";
  return new Date(ms).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(ms?: number | null): string {
  if (!ms) return "—";
  return new Date(ms).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatScore(score?: number | null): string {
  if (score === null || score === undefined) return "—";
  return `${Math.round(score * 10) / 10}%`;
}

export function initials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

export const ROLE_LABELS: Record<string, string> = {
  admin: "Administrator",
  evaluator: "Evaluator / Team Leader",
  teacher: "Teacher",
  staff: "Staff / HR",
};

export function roleLabel(role?: string | null): string {
  if (!role) return "Pending assignment";
  return ROLE_LABELS[role] ?? role;
}

export const SCORE_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Needs Improvement",
  3: "Average",
  4: "Good",
  5: "Excellent",
};

export function ratingColor(label: string): string {
  const band = RATING_BANDS.find((b) => b.label === label);
  switch (band?.color) {
    case "emerald":
      return "emerald";
    case "sky":
      return "sky";
    case "blue":
      return "blue";
    case "amber":
      return "amber";
    case "rose":
      return "rose";
    default:
      return "slate";
  }
}

export function relativeTime(ms?: number | null): string {
  if (!ms) return "—";
  const diff = Date.now() - ms;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(ms);
}
