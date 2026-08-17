import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileText,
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
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { PageHeader } from "@/components/app/PageHeader";
import { RatingBadge } from "@/components/app/RatingBadge";
import { StatCard } from "@/components/app/StatCard";
import { StatusBadge } from "@/components/app/StatusBadge";
import { formatDate, formatScore } from "@/lib/format";

export default function EvaluatorDashboard() {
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
        console.error("Failed to load evaluator dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Evaluator dashboard"
        description="Manage your assigned teachers and submit performance evaluations."
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Assigned teachers"
              value={stats?.totalAssigned ?? 0}
              hint="Teachers under your review"
              icon={Users}
            />
            <StatCard
              label="Pending evaluations"
              value={stats?.pending ?? 0}
              hint="Awaiting your submission"
              icon={ClipboardCheck}
              tone="warning"
            />
            <StatCard
              label="Completed"
              value={stats?.completed ?? 0}
              hint="Submitted evaluations"
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              label="Overdue"
              value={stats?.overdue ?? 0}
              hint="Past the deadline"
              icon={AlertTriangle}
              tone="danger"
            />
          </div>

          <Card className="gap-4 py-6 shadow-sm">
            <CardHeader className="px-6">
              <CardTitle className="text-base">Assigned teachers</CardTitle>
            </CardHeader>
            <CardContent className="px-6">
              {evaluations.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Users className="size-6" />
                    </EmptyMedia>
                    <EmptyTitle>No teachers assigned</EmptyTitle>
                    <EmptyDescription>
                      Evaluations you are assigned to will appear here once an
                      administrator creates them.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Teacher</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Designation</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {evaluations.map((item) => (
                        <TableRow key={item._id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{item.teacherName}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.employeeId}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {item.departmentName ?? "—"}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {item.designation ?? "Faculty"}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={item.status} />
                          </TableCell>
                          <TableCell>
                            {item.status === "submitted" ? (
                              <RatingBadge
                                rating={item.rating}
                                percentage={item.percentage}
                              />
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                {item.deadline
                                  ? `Due ${formatDate(new Date(item.deadline).getTime())}`
                                  : "No deadline"}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button asChild variant="outline" size="sm" className="gap-1.5">
                              <Link to={`/app/evaluations/${item._id}`}>
                                {item.status === "submitted" ? (
                                  <>
                                    <FileText className="size-3.5" />
                                    View report
                                  </>
                                ) : (
                                  <>
                                    <ClipboardCheck className="size-3.5" />
                                    Start evaluation
                                  </>
                                )}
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
