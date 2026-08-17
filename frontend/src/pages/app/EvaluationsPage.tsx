import { useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { toast } from "sonner";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
import { StatusBadge } from "@/components/app/StatusBadge";
import { useAuth } from "@/hooks/use-auth";
import { formatDate } from "@/lib/format";

function AssignDialog({ onClose, onAssigned }: { onClose: () => void; onAssigned: () => void }) {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [evaluators, setEvaluators] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);

  const [teacherId, setTeacherId] = useState("");
  const [evaluatorId, setEvaluatorId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [deadline, setDeadline] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadOptions() {
      try {
        const [tRes, eRes, sRes] = await Promise.all([
          api.get("/teachers"),
          api.get("/users/evaluators"),
          api.get("/sessions"),
        ]);
        setTeachers(tRes.data);
        setEvaluators(eRes.data);
        setSessions(sRes.data);
        if (sRes.data.length > 0) {
          setSessionId(sRes.data[0]._id);
        }
      } catch (err) {
        console.error("Failed to load assignment dropdown options:", err);
      }
    }
    loadOptions();
  }, []);

  const canSubmit = !!teacherId && !!evaluatorId && !!sessionId && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await api.post("/evaluations/assign", {
        teacherId,
        evaluatorId,
        sessionId,
        deadline: deadline ? new Date(deadline + "T23:59:59").toISOString() : undefined,
      });
      toast.success("Evaluation assigned", {
        description: "The evaluator has been notified.",
      });
      onAssigned();
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to assign evaluation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign evaluation</DialogTitle>
          <DialogDescription>
            Assign an evaluator to review a teacher for an academic session.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="assign-teacher">Teacher</Label>
            <Select value={teacherId} onValueChange={setTeacherId}>
              <SelectTrigger id="assign-teacher" className="w-full">
                <SelectValue placeholder="Select a teacher" />
              </SelectTrigger>
              <SelectContent>
                {teachers
                  .filter((t) => t.status === "active")
                  .map((t) => (
                    <SelectItem key={t._id} value={t._id}>
                      {t.userId?.name || "Teacher"} · {t.employeeId}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="assign-evaluator">Evaluator</Label>
            <Select value={evaluatorId} onValueChange={setEvaluatorId}>
              <SelectTrigger id="assign-evaluator" className="w-full">
                <SelectValue placeholder="Select an evaluator" />
              </SelectTrigger>
              <SelectContent>
                {evaluators.map((e) => (
                  <SelectItem key={e._id} value={e._id}>
                    {e.name} · {e.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="assign-session">Academic session</Label>
            <Select value={sessionId} onValueChange={setSessionId}>
              <SelectTrigger id="assign-session" className="w-full">
                <SelectValue placeholder="Select a session" />
              </SelectTrigger>
              <SelectContent>
                {sessions.map((s) => (
                  <SelectItem key={s._id} value={s._id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="assign-deadline">Deadline (optional)</Label>
            <Input
              id="assign-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {submitting ? "Assigning…" : "Assign evaluation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function EvaluationsPage() {
  const { user } = useAuth();
  const [evaluations, setEvaluations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [assignOpen, setAssignOpen] = useState(false);

  const isAdmin = user?.role === "admin" || user?.role === "staff";
  const isTeacher = user?.role === "teacher";

  const fetchEvaluations = async () => {
    try {
      const res = await api.get("/evaluations/mine");
      setEvaluations(res.data);
    } catch (err) {
      console.error("Failed to load evaluations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvaluations();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/evaluations/${id}`);
      toast.success("Evaluation deleted.");
      fetchEvaluations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete evaluation.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={isTeacher ? "My evaluations" : "Evaluations"}
        description={
          isTeacher
            ? "Your evaluation results and performance reports."
            : "Track evaluation progress and assignments across the institution."
        }
        actions={
          isAdmin ? (
            <Button className="gap-1.5" onClick={() => setAssignOpen(true)}>
              <Plus className="size-4" />
              Assign evaluation
            </Button>
          ) : undefined
        }
      />

      <Card className="gap-4 py-6 shadow-sm">
        <CardContent className="px-6">
          {loading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : evaluations.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ClipboardCheck className="size-6" />
                </EmptyMedia>
                <EmptyTitle>No evaluations yet</EmptyTitle>
                <EmptyDescription>
                  {isTeacher
                    ? "When an evaluator submits your evaluation, it will appear here."
                    : "Assign your first evaluation to get started."}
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
                    <TableHead>Session</TableHead>
                    {!isTeacher && <TableHead>Evaluator</TableHead>}
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {evaluations.map((e) => (
                    <TableRow key={e._id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{e.teacherName}</p>
                          <p className="text-xs text-muted-foreground">{e.employeeId}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {e.departmentName ?? "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{e.sessionName}</TableCell>
                      {!isTeacher && (
                        <TableCell className="text-muted-foreground">{e.evaluatorName}</TableCell>
                      )}
                      <TableCell>
                        <StatusBadge status={e.overdue ? "overdue" : e.status} />
                      </TableCell>
                      <TableCell>
                        {e.status === "submitted" ? (
                          <RatingBadge rating={e.rating} percentage={e.percentage} />
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {e.deadline ? formatDate(new Date(e.deadline).getTime()) : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button asChild variant="ghost" size="sm" className="gap-1.5 h-8">
                            <Link to={`/app/evaluations/${e._id}`}>
                              {e.status === "submitted" ? "Report" : "Open"}
                              <ArrowRight className="size-3.5" />
                            </Link>
                          </Button>
                          {isAdmin && user?.role === "admin" && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-8 text-muted-foreground hover:text-destructive"
                                  aria-label="Delete evaluation"
                                >
                                  <Trash2 className="size-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete evaluation?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This permanently removes the evaluation and all of
                                    its responses. This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-white hover:bg-destructive/90"
                                    onClick={() => handleDelete(e._id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {assignOpen && <AssignDialog onClose={() => setAssignOpen(false)} onAssigned={fetchEvaluations} />}
    </div>
  );
}
