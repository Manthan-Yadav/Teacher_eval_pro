import { useEffect, useMemo, useState } from "react";
import { Edit2, Search, UserCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { StatusBadge } from "@/components/app/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";

export default function TeachersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "staff";

  const [teachers, setTeachers] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [evaluators, setEvaluators] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("all");

  // Edit Teacher Dialog State
  const [editTeacher, setEditTeacher] = useState<any | null>(null);
  const [editDeptId, setEditDeptId] = useState("");
  const [editDesignation, setEditDesignation] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Assign Evaluator Dialog State
  const [assignTeacher, setAssignTeacher] = useState<any | null>(null);
  const [selectedEvaluatorId, setSelectedEvaluatorId] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [deadline, setDeadline] = useState("");
  const [assigning, setAssigning] = useState(false);

  const fetchTeachersAndOptions = async () => {
    try {
      const [tRes, dRes, eRes, sRes] = await Promise.all([
        api.get("/teachers"),
        api.get("/departments"),
        api.get("/users/evaluators"),
        api.get("/sessions"),
      ]);
      setTeachers(tRes.data);
      setDepartments(dRes.data);
      setEvaluators(eRes.data);
      setSessions(sRes.data);

      if (eRes.data.length > 0 && !selectedEvaluatorId) {
        setSelectedEvaluatorId(eRes.data[0]._id);
      }
      if (sRes.data.length > 0 && !selectedSessionId) {
        setSelectedSessionId(sRes.data[0]._id);
      }
    } catch (err) {
      console.error("Failed to load teachers data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachersAndOptions();
  }, []);

  const handleOpenEdit = (t: any) => {
    setEditTeacher(t);
    setEditDeptId(t.departmentId?._id || t.departmentId || "");
    setEditDesignation(t.designation || "");
  };

  const handleSaveEdit = async () => {
    if (!editTeacher) return;
    setSubmitting(true);
    try {
      await api.put(`/teachers/${editTeacher._id}`, {
        departmentId: editDeptId,
        designation: editDesignation,
      });
      toast.success("Teacher profile updated successfully");
      setEditTeacher(null);
      fetchTeachersAndOptions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update teacher");
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenAssign = (t: any) => {
    setAssignTeacher(t);
    if (evaluators.length > 0) setSelectedEvaluatorId(evaluators[0]._id);
    if (sessions.length > 0) setSelectedSessionId(sessions[0]._id);
    setDeadline("");
  };

  const handleSaveAssign = async () => {
    if (!assignTeacher || !selectedEvaluatorId || !selectedSessionId) return;
    setAssigning(true);
    try {
      await api.post("/evaluations/assign", {
        teacherId: assignTeacher._id,
        evaluatorId: selectedEvaluatorId,
        sessionId: selectedSessionId,
        deadline: deadline ? new Date(deadline + "T23:59:59").toISOString() : undefined,
      });

      const assignedEval = evaluators.find((e) => e._id === selectedEvaluatorId);
      toast.success(`Assigned ${assignedEval?.name || "Evaluator"} to evaluate ${assignTeacher.userId?.name || "teacher"}`);
      setAssignTeacher(null);
      fetchTeachersAndOptions();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to assign evaluation");
    } finally {
      setAssigning(false);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return teachers.filter((t) => {
      const deptId = t.departmentId?._id || t.departmentId;
      if (departmentId !== "all" && deptId !== departmentId) return false;
      if (!term) return true;
      const name = t.userId?.name || "";
      const email = t.userId?.email || "";
      return [name, t.employeeId, t.designation, email]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [teachers, search, departmentId]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Teachers"
        description="Browse teaching staff, assign specific evaluators to teachers, and edit departments."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, employee ID, or designation…"
            className="pl-9"
          />
        </div>
        <Select value={departmentId} onValueChange={setDepartmentId}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="All departments" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All departments</SelectItem>
            {departments.map((d) => (
              <SelectItem key={d._id} value={d._id}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="gap-4 py-6 shadow-sm">
        <CardContent className="px-6">
          {loading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Users className="size-6" />
                </EmptyMedia>
                <EmptyTitle>No teachers found</EmptyTitle>
                <EmptyDescription>
                  Try adjusting your search or filter to find what you're looking for.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((t) => (
                    <TableRow key={t._id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar className="size-8">
                            {t.userId?.image && <AvatarImage src={t.userId.image} alt={t.userId?.name} />}
                            <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                              {initials(t.userId?.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{t.userId?.name || "Teacher"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="tabular-nums text-muted-foreground">
                        {t.employeeId}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {t.departmentId?.name ?? "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{t.designation}</TableCell>
                      <TableCell className="text-muted-foreground">{t.userId?.email ?? "—"}</TableCell>
                      <TableCell>
                        <StatusBadge status={t.status} />
                      </TableCell>
                      {isAdmin && (
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1.5 h-8 text-xs font-medium"
                              onClick={() => handleOpenAssign(t)}
                            >
                              <UserCheck className="size-3.5 text-primary" />
                              Assign Evaluator
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1.5 h-8 text-xs"
                              onClick={() => handleOpenEdit(t)}
                            >
                              <Edit2 className="size-3.5" />
                              Edit
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Assign Evaluator Dialog */}
      {assignTeacher && (
        <Dialog open onOpenChange={(open) => !open && setAssignTeacher(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Assign evaluator</DialogTitle>
              <DialogDescription>
                Select which evaluator will conduct the performance evaluation for{" "}
                <span className="font-semibold text-foreground">
                  {assignTeacher.userId?.name || "this teacher"}
                </span>{" "}
                ({assignTeacher.employeeId}).
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="assign-eval-select">Select Evaluator</Label>
                <Select value={selectedEvaluatorId} onValueChange={setSelectedEvaluatorId}>
                  <SelectTrigger id="assign-eval-select" className="w-full">
                    <SelectValue placeholder="Select an evaluator" />
                  </SelectTrigger>
                  <SelectContent>
                    {evaluators.map((e) => (
                      <SelectItem key={e._id} value={e._id}>
                        {e.name} ({e.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="assign-session-select">Academic Session</Label>
                <Select value={selectedSessionId} onValueChange={setSelectedSessionId}>
                  <SelectTrigger id="assign-session-select" className="w-full">
                    <SelectValue placeholder="Select session" />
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
                <Label htmlFor="assign-deadline-input">Deadline (optional)</Label>
                <Input
                  id="assign-deadline-input"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAssignTeacher(null)}>
                Cancel
              </Button>
              <Button onClick={handleSaveAssign} disabled={assigning || !selectedEvaluatorId}>
                {assigning ? "Assigning…" : "Assign evaluator"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Teacher Dialog */}
      {editTeacher && (
        <Dialog open onOpenChange={(open) => !open && setEditTeacher(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit teacher profile</DialogTitle>
              <DialogDescription>
                Update department and designation for {editTeacher.userId?.name || "this teacher"}.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-dept">Department</Label>
                <Select value={editDeptId} onValueChange={setEditDeptId}>
                  <SelectTrigger id="edit-dept" className="w-full">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((d) => (
                      <SelectItem key={d._id} value={d._id}>
                        {d.name} ({d.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="edit-desig">Designation</Label>
                <Input
                  id="edit-desig"
                  value={editDesignation}
                  onChange={(e) => setEditDesignation(e.target.value)}
                  placeholder="e.g. Senior Lecturer, Assistant Professor"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditTeacher(null)}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} disabled={submitting}>
                {submitting ? "Saving…" : "Save changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
