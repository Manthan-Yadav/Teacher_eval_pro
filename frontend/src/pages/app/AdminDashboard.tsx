import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  TrendingUp,
  Users,
} from "lucide-react";
import { Link } from "react-router";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/app/PageHeader";
import { RatingBadge } from "@/components/app/RatingBadge";
import { StatCard } from "@/components/app/StatCard";
import { StatusBadge } from "@/components/app/StatusBadge";
import { formatScore } from "@/lib/format";

export default function AdminDashboard() {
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
        console.error("Failed to load admin dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Administrator dashboard"
        description="Overview of the evaluation system across your institution."
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Teachers" value={stats?.totalTeachers ?? 0} icon={Users} />
            <StatCard label="Evaluations Total" value={stats?.totalEvaluations ?? 0} icon={ClipboardCheck} />
            <StatCard label="Departments" value={stats?.totalDepartments ?? 0} icon={Building2} />
            <StatCard
              label="Average performance"
              value={stats?.averageScore === undefined ? "—" : formatScore(stats.averageScore)}
              icon={Gauge}
              tone="success"
            />
            <StatCard
              label="Pending evaluations"
              value={stats?.pendingEvaluations ?? 0}
              icon={TrendingUp}
              tone="warning"
            />
            <StatCard
              label="Completed"
              value={stats?.completedEvaluations ?? 0}
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              label="Overdue"
              value={evaluations.filter((e) => e.overdue).length}
              icon={AlertTriangle}
              tone="danger"
            />
            <StatCard
              label="Evaluation cycle"
              value="Spring Semester 2026"
              hint="Active academic session"
              icon={CalendarDays}
            />
          </div>

          <Card className="gap-4 py-6 shadow-sm">
            <CardHeader className="flex-row items-center justify-between px-6">
              <CardTitle className="text-base">Recent evaluations</CardTitle>
              <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                <Link to="/app/evaluations">
                  Manage evaluations
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="px-6">
              {evaluations.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No evaluations have been created yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Teacher</TableHead>
                        <TableHead>Evaluator</TableHead>
                        <TableHead>Session</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {evaluations.slice(0, 8).map((e) => (
                        <TableRow key={e._id}>
                          <TableCell className="font-medium">{e.teacherName}</TableCell>
                          <TableCell className="text-muted-foreground">{e.evaluatorName}</TableCell>
                          <TableCell className="text-muted-foreground">{e.sessionName}</TableCell>
                          <TableCell>
                            <StatusBadge status={e.status === "draft" ? "draft" : "submitted"} />
                          </TableCell>
                          <TableCell>
                            {e.status === "submitted" ? (
                              <RatingBadge rating={e.rating} percentage={e.percentage} />
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button asChild variant="ghost" size="sm" className="h-8 px-2">
                              <Link to={`/app/evaluations/${e._id}`}>
                                <ArrowRight className="size-3.5" />
                              </Link>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
