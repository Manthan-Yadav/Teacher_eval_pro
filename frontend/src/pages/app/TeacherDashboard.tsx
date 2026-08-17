import { useEffect, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  FileText,
  GraduationCap,
  Lightbulb,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "@/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { PageHeader } from "@/components/app/PageHeader";
import { RatingBadge } from "@/components/app/RatingBadge";
import { formatDate, formatScore } from "@/lib/format";

export default function TeacherDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [statsRes, evalRes] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/evaluations/mine"),
        ]);
        setStats(statsRes.data);
        setEvaluations(evalRes.data);
      } catch (err) {
        console.error("Failed to load teacher dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const trendData = (stats?.trend || []).map((t: any) => ({
    name: t.sessionName,
    percentage: t.percentage,
  }));

  const strengths = (stats?.categoryBreakdown || [])
    .filter((c: any) => c.categoryPercent >= 80)
    .map((c: any) => ({ name: c.name, percent: c.categoryPercent }));

  const improvements = (stats?.categoryBreakdown || [])
    .filter((c: any) => c.categoryPercent < 80)
    .map((c: any) => ({ name: c.name, percent: c.categoryPercent }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="My performance"
        description="Your evaluation results and performance over time."
      />

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-40 rounded-xl lg:col-span-1" />
          <Skeleton className="h-40 rounded-xl lg:col-span-2" />
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Profile summary */}
            <Card className="gap-4 py-6 shadow-sm lg:col-span-1">
              <CardContent className="flex flex-col gap-4 px-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <GraduationCap className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold tracking-tight">Teacher Profile</p>
                    <p className="text-xs text-muted-foreground">Performance Portal</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2 lg:grid-cols-1">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Briefcase className="size-4 shrink-0 text-primary/70" />
                    Faculty Member
                  </span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <Building2 className="size-4 shrink-0 text-primary/70" />
                    Academic Department
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Latest score */}
            <Card className="gap-4 bg-primary py-6 text-primary-foreground shadow-sm lg:col-span-2">
              <CardContent className="flex flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-primary-foreground/70">
                    Current performance
                  </p>
                  {stats?.currentScore ? (
                    <>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-5xl font-semibold tracking-tight tabular-nums">
                          {formatScore(stats.currentScore)}
                        </span>
                        <span className="text-sm text-primary-foreground/60">of 100%</span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge className="border-transparent bg-white/15 text-white">
                          {stats.currentRating}
                        </Badge>
                      </div>
                    </>
                  ) : (
                    <p className="mt-3 text-sm text-primary-foreground/70">
                      No submitted evaluations yet.
                    </p>
                  )}
                </div>
                <div className="flex gap-6">
                  <div>
                    <p className="text-2xl font-semibold tabular-nums">
                      {stats?.totalEvaluations ?? 0}
                    </p>
                    <p className="text-xs text-primary-foreground/70">Completed</p>
                  </div>
                  <div>
                    <p className="text-2xl font-semibold tabular-nums">
                      {formatScore(stats?.currentScore ?? 0)}
                    </p>
                    <p className="text-xs text-primary-foreground/70">Average score</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Trend */}
            <Card className="gap-4 py-6 shadow-sm lg:col-span-2">
              <CardHeader className="px-6">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="size-4 text-primary" />
                  Performance trend
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4">
                {trendData.length === 0 ? (
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <TrendingUp className="size-6" />
                      </EmptyMedia>
                      <EmptyTitle>No trend data yet</EmptyTitle>
                      <EmptyDescription>
                        Your performance trend will appear after your first evaluation is submitted.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={trendData} margin={{ top: 8, right: 16, left: -14, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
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
                      <Line
                        type="monotone"
                        dataKey="percentage"
                        stroke="var(--chart-2)"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: "var(--chart-2)", strokeWidth: 2, stroke: "var(--card)" }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Strengths / improvements */}
            <Card className="gap-4 py-6 shadow-sm">
              <CardHeader className="px-6">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Award className="size-4 text-emerald-500" />
                  Strengths
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 px-6">
                {strengths.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Not available yet.</p>
                ) : (
                  strengths.map((s: any) => (
                    <div key={s.name} className="rounded-lg bg-emerald-50 px-4 py-3 dark:bg-emerald-500/10">
                      <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">{s.name}</p>
                      <p className="text-xs text-emerald-700/70 dark:text-emerald-400/70">
                        {s.percent}% category score
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
              <CardHeader className="px-6">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lightbulb className="size-4 text-amber-500" />
                  Areas for improvement
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 px-6">
                {improvements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Not available yet.</p>
                ) : (
                  improvements.map((s: any) => (
                    <div key={s.name} className="rounded-lg bg-amber-50 px-4 py-3 dark:bg-amber-500/10">
                      <p className="text-sm font-medium text-amber-800 dark:text-amber-300">{s.name}</p>
                      <p className="text-xs text-amber-700/70 dark:text-amber-400/70">
                        {s.percent}% category score
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Evaluation history */}
          <Card className="gap-4 py-6 shadow-sm">
            <CardHeader className="flex-row items-center justify-between px-6">
              <CardTitle className="text-base">Evaluation history</CardTitle>
              <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                <Link to="/app/evaluations">
                  View all
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="px-6">
              {evaluations.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <FileText className="size-6" />
                    </EmptyMedia>
                    <EmptyTitle>No evaluations yet</EmptyTitle>
                    <EmptyDescription>
                      Submitted evaluations will appear here with your scores and full reports.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <ul className="flex flex-col">
                  {evaluations.map((item) => (
                    <li
                      key={item._id}
                      className="flex items-center justify-between gap-3 border-b py-3 last:border-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                          <CalendarClock className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {item.sessionName || "Evaluation"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.submittedAt ? formatDate(new Date(item.submittedAt).getTime()) : "In progress"}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <RatingBadge rating={item.rating} percentage={item.percentage} />
                        <Button asChild variant="ghost" size="sm" className="h-8 px-2">
                          <Link to={`/app/evaluations/${item._id}`}>
                            <ArrowRight className="size-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
