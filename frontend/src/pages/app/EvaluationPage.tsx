import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Lock,
  Save,
  User,
} from "lucide-react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { api } from "@/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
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
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { EvaluationSummary } from "@/components/app/EvaluationSummary";
import { RatingBadge } from "@/components/app/RatingBadge";
import { ScoreScale } from "@/components/app/ScoreScale";
import { StatusBadge } from "@/components/app/StatusBadge";
import { computePerformance } from "@/lib/performance";
import { formatDate, formatScore } from "@/lib/format";

export default function EvaluationPage() {
  const { id } = useParams<{ id: string }>();
  const [evaluation, setEvaluation] = useState<any>(undefined);
  const [criteria, setCriteria] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [scores, setScores] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [overallComments, setOverallComments] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchEvaluationDetail = async () => {
    try {
      const [evalRes, criteriaRes] = await Promise.all([
        api.get(`/evaluations/${id}`),
        api.get("/criteria/active"),
      ]);
      const evalData = evalRes.data;
      const critData = criteriaRes.data;

      setEvaluation(evalData);
      setCriteria(critData);

      const nextScores: Record<string, number> = {};
      const nextComments: Record<string, string> = {};
      for (const response of evalData.responses || []) {
        nextScores[response.criteriaId] = response.score;
        nextComments[response.criteriaId] = response.comment ?? "";
      }
      setScores(nextScores);
      setComments(nextComments);
      setOverallComments(evalData.comments ?? "");
    } catch (err) {
      console.error("Failed to load evaluation detail:", err);
      setEvaluation(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchEvaluationDetail();
    }
  }, [id]);

  const responses = useMemo(
    () =>
      (criteria ?? [])
        .filter((c) => scores[c._id] !== undefined && scores[c._id] > 0)
        .map((c) => ({
          criteriaId: c._id,
          score: scores[c._id]!,
          comment: comments[c._id]?.trim() || undefined,
        })),
    [criteria, scores, comments],
  );

  const preview = useMemo(
    () => (criteria.length ? computePerformance(criteria, responses) : null),
    [criteria, responses],
  );

  const scoredCount = responses.length;
  const totalCount = criteria?.length ?? 0;
  const allScored = totalCount > 0 && scoredCount === totalCount;

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-24 rounded-xl" />
        <div className="grid gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (evaluation === null) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FileText className="size-6" />
          </EmptyMedia>
          <EmptyTitle>Evaluation not found</EmptyTitle>
          <EmptyDescription>
            The evaluation you're looking for doesn't exist or you don't have access to it.
          </EmptyDescription>
        </EmptyHeader>
        <Button asChild variant="outline">
          <Link to="/app/evaluations">Back to evaluations</Link>
        </Button>
      </Empty>
    );
  }

  const canEdit = evaluation.canEdit && evaluation.status === "draft";
  const isSubmitted = evaluation.status === "submitted";

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await api.post("/evaluations/save-draft", {
        evaluationId: evaluation._id,
        responses,
        comments: overallComments,
      });
      toast.success("Draft saved", {
        description: "You can continue this evaluation anytime.",
      });
      fetchEvaluationDetail();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save draft.");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await api.post("/evaluations/submit", {
        evaluationId: evaluation._id,
        responses,
        comments: overallComments,
      });
      toast.success("Evaluation submitted", {
        description: "The teacher has been notified and the evaluation is now locked.",
      });
      fetchEvaluationDetail();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit evaluation.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Button asChild variant="ghost" size="sm" className="w-fit gap-1.5 text-muted-foreground">
        <Link to="/app/evaluations">
          <ArrowLeft className="size-3.5" />
          Back to evaluations
        </Link>
      </Button>

      {/* Evaluation header */}
      <Card className="gap-4 py-6 shadow-sm">
        <CardContent className="flex flex-col gap-5 px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <User className="size-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight">
                  {evaluation.teacher?.user?.name ?? "Teacher"}
                </h1>
                <StatusBadge status={evaluation.status} />
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {evaluation.teacher?.employeeId} · {evaluation.teacher?.designation}
                {evaluation.teacher?.departmentName
                  ? ` · ${evaluation.teacher.departmentName}`
                  : ""}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" />
                  {evaluation.session?.name ?? "No session"}
                </span>
                {evaluation.deadline && (
                  <span className="flex items-center gap-1.5">
                    <AlertTriangle className="size-3.5 text-amber-500" />
                    Deadline {formatDate(new Date(evaluation.deadline).getTime())}
                  </span>
                )}
                {evaluation.evaluator && (
                  <span className="flex items-center gap-1.5">
                    <ClipboardCheck className="size-3.5" />
                    Evaluator: {evaluation.evaluator.name}
                  </span>
                )}
              </div>
            </div>
          </div>
          {canEdit && preview && (
            <div className="flex shrink-0 items-center gap-5 rounded-xl bg-accent/70 px-5 py-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Live preview
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {scoredCount} of {totalCount} scored
                </p>
              </div>
              <div className="text-right">
                <p className="text-xl font-semibold tabular-nums tracking-tight">
                  {formatScore(preview.percentage)}
                </p>
                <RatingBadge rating={preview.rating} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {isSubmitted ? (
        <EvaluationSummary
          criteria={criteria}
          responses={evaluation.responses}
          percentage={evaluation.percentage}
          rating={evaluation.rating}
          comments={evaluation.comments}
          submittedAt={evaluation.submittedAt ? new Date(evaluation.submittedAt).getTime() : undefined}
          evaluatorName={evaluation.evaluator?.name}
          sessionName={evaluation.session?.name}
        />
      ) : canEdit ? (
        <>
          {/* Scoring form */}
          <div className="flex flex-col gap-4">
            {criteria.map((criterion, index) => (
              <Card key={criterion._id} className="gap-4 py-5 shadow-sm">
                <CardHeader className="px-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-[15px]">
                        <span className="flex size-6 items-center justify-center rounded-md bg-primary/8 text-xs font-semibold text-primary">
                          {index + 1}
                        </span>
                        {criterion.name}
                      </CardTitle>
                      <CardDescription className="mt-1.5">
                        {criterion.description}
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="shrink-0 border-transparent bg-primary/8 text-primary">
                      {criterion.weightage}% weight
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-4 px-5">
                  <ScoreScale
                    value={scores[criterion._id] ?? 0}
                    onChange={(score) =>
                      setScores((prev) => ({ ...prev, [criterion._id]: score }))
                    }
                  />
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`comment-${criterion._id}`}
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Comment (optional)
                    </label>
                    <Textarea
                      id={`comment-${criterion._id}`}
                      value={comments[criterion._id] ?? ""}
                      onChange={(e) =>
                        setComments((prev) => ({
                          ...prev,
                          [criterion._id]: e.target.value,
                        }))
                      }
                      placeholder="Add a note about this criterion…"
                      rows={2}
                      className="resize-none text-sm"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Overall comments */}
          <Card className="gap-4 py-6 shadow-sm">
            <CardHeader className="px-6">
              <CardTitle className="text-base">Overall comments</CardTitle>
              <CardDescription>
                Summarize the teacher's overall performance for this evaluation cycle.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6">
              <Textarea
                value={overallComments}
                onChange={(e) => setOverallComments(e.target.value)}
                placeholder="Overall observations, strengths, and areas to focus on…"
                rows={4}
                className="resize-none text-sm"
              />
            </CardContent>
          </Card>

          <Separator />

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {allScored
                ? "All criteria scored — ready to submit."
                : `${totalCount - scoredCount} criteria still need a score.`}
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button variant="outline" onClick={handleSaveDraft} disabled={saving} className="gap-2">
                <Save className="size-4" />
                Save draft
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button disabled={!allScored || saving} className="gap-2">
                    <CheckCircle2 className="size-4" />
                    Submit evaluation
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Submit evaluation?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Once submitted, the evaluation is locked and can no longer be edited.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={saving}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={(e) => {
                        e.preventDefault();
                        handleSubmit();
                      }}
                      disabled={saving}
                    >
                      {saving ? "Submitting…" : "Confirm submission"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </>
      ) : (
        /* Pending, not editable by this user */
        <Card className="gap-4 py-8 shadow-sm">
          <CardContent className="flex flex-col items-center gap-3 px-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <Lock className="size-5" />
            </span>
            <h2 className="text-base font-semibold">Evaluation in progress</h2>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              This evaluation has not been submitted yet.
            </p>
            <StatusBadge status="draft" />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
