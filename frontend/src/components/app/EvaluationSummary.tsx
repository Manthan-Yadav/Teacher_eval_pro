import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertCircle, CalendarDays, ClipboardCheck, Lightbulb, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  computePerformance,
  recommendationsFor,
  type CriterionInput,
} from "@/lib/performance";
import { formatDate, formatScore } from "@/lib/format";
import { RatingBadge } from "@/components/app/RatingBadge";

interface EvaluationSummaryProps {
  criteria: CriterionInput[];
  responses: Array<{ criteriaId: string; score: number; comment?: string }>;
  percentage?: number;
  rating?: string;
  comments?: string;
  submittedAt?: number;
  evaluatorName?: string;
  sessionName?: string;
}

export function EvaluationSummary({
  criteria,
  responses,
  percentage,
  rating,
  comments,
  submittedAt,
  evaluatorName,
  sessionName,
}: EvaluationSummaryProps) {
  const result = computePerformance(criteria, responses);
  const finalPercentage = percentage ?? result.percentage;
  const finalRating = rating ?? result.rating;
  const recommendations = recommendationsFor(result.categories);

  const barData = result.categories.map((c) => ({
    name: c.name,
    percent: c.categoryPercent,
  }));
  const radarData = result.categories.map((c) => ({
    category: c.name,
    score: c.categoryPercent,
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* Score summary */}
      <Card className="gap-4 py-6 shadow-sm">
        <CardContent className="flex flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-[13px] font-medium text-muted-foreground">
              Overall performance
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-semibold tracking-tight tabular-nums text-foreground">
                {formatScore(finalPercentage)}
              </span>
              <span className="text-sm text-muted-foreground">of 100%</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <RatingBadge rating={finalRating} percentage={finalPercentage} />
              <Badge variant="outline" className="gap-1.5 border-transparent bg-muted text-muted-foreground">
                <ClipboardCheck className="size-3" />
                {submittedAt ? `Submitted ${formatDate(submittedAt)}` : "Not submitted"}
              </Badge>
              {evaluatorName && (
                <Badge variant="outline" className="gap-1.5 border-transparent bg-muted text-muted-foreground">
                  <User className="size-3" />
                  {evaluatorName}
                </Badge>
              )}
              {sessionName && (
                <Badge variant="outline" className="gap-1.5 border-transparent bg-muted text-muted-foreground">
                  <CalendarDays className="size-3" />
                  {sessionName}
                </Badge>
              )}
            </div>
          </div>
          <div className="w-full sm:w-56">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Rating scale
            </p>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-rose-400" style={{ width: "20%" }} />
              <div className="h-full bg-amber-400" style={{ width: "20%" }} />
              <div className="h-full bg-sky-400" style={{ width: "20%" }} />
              <div className="h-full bg-emerald-400" style={{ width: "40%" }} />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
              <span>0</span>
              <span>60 Satisfactory</span>
              <span>80 Good</span>
              <span>90+ Excellent</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category breakdown */}
      <Card className="gap-4 py-6 shadow-sm">
        <CardHeader className="px-6">
          <CardTitle className="text-base">Category breakdown</CardTitle>
          <CardDescription>
            Score per criterion (out of {criteria[0]?.maximumScore ?? 5}), weighted by its
            configured weightage.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead className="text-right">Weight</TableHead>
                  <TableHead className="text-right">Weighted score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.categories.map((c) => (
                  <TableRow key={c.criteriaId}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {c.score > 0 ? `${c.score} / ${c.maximumScore}` : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{c.weightage}%</TableCell>
                    <TableCell className="text-right tabular-nums font-medium">
                      {c.score > 0 ? `${c.weightedScore} / ${c.weightage}` : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="gap-4 py-6 shadow-sm">
          <CardHeader className="px-6">
            <CardTitle className="text-base">Scores by category</CardTitle>
            <CardDescription>Category percentage (score / maximum × 100)</CardDescription>
          </CardHeader>
          <CardContent className="px-4">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData} margin={{ top: 8, right: 8, left: -18, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={60}
                />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                <Tooltip
                  formatter={(value) => [`${value}%`, "Score"]}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    fontSize: 12,
                    background: "var(--popover)",
                    color: "var(--popover-foreground)",
                  }}
                />
                <Bar dataKey="percent" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="gap-4 py-6 shadow-sm">
          <CardHeader className="px-6">
            <CardTitle className="text-base">Performance profile</CardTitle>
            <CardDescription>Balanced view across all criteria</CardDescription>
          </CardHeader>
          <CardContent className="px-4">
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                />
                <Tooltip
                  formatter={(value) => [`${value}%`, "Score"]}
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    fontSize: 12,
                    background: "var(--popover)",
                    color: "var(--popover-foreground)",
                  }}
                />
                <Radar
                  dataKey="score"
                  stroke="var(--chart-1)"
                  fill="var(--chart-2)"
                  fillOpacity={0.35}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Comments */}
      {comments && (
        <Card className="gap-3 py-6 shadow-sm">
          <CardHeader className="px-6">
            <CardTitle className="text-base">Evaluator comments</CardTitle>
          </CardHeader>
          <CardContent className="px-6">
            <p className="text-sm leading-relaxed text-muted-foreground">{comments}</p>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card className="gap-4 py-6 shadow-sm">
        <CardHeader className="px-6">
          <CardTitle className="flex items-center gap-2 text-base">
            <Lightbulb className="size-4 text-amber-500" />
            Recommendations
          </CardTitle>
          <CardDescription>
            Automatically generated from categories scoring below 60%.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6">
          {recommendations.length === 0 ? (
            <div className="flex items-start gap-2.5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              All categories are performing at or above the 60% threshold. No
              improvement recommendations are needed at this time.
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {recommendations.map((recommendation, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 rounded-lg bg-accent/60 px-4 py-3 text-sm leading-relaxed text-accent-foreground"
                >
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                  {recommendation}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
