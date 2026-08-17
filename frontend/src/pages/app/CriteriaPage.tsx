import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/api";
import { Badge } from "@/components/ui/badge";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHeader } from "@/components/app/PageHeader";

export default function CriteriaPage() {
  const [criteria, setCriteria] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [weightage, setWeightage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchCriteria = async () => {
    try {
      const res = await api.get("/criteria");
      setCriteria(res.data);
    } catch (err) {
      console.error("Failed to load criteria:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCriteria();
  }, []);

  const totalWeight = criteria.reduce((sum, c) => sum + (c.weightage || 0), 0);

  const handleOpen = (item?: any) => {
    if (item) {
      setEditing(item);
      setName(item.name);
      setCategory(item.category);
      setDescription(item.description || "");
      setWeightage(item.weightage.toString());
    } else {
      setEditing(null);
      setName("");
      setCategory("");
      setDescription("");
      setWeightage("");
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!name || !category || !weightage) return;
    setSubmitting(true);
    try {
      const payload = {
        name,
        category,
        description,
        weightage: parseFloat(weightage),
        status: "active",
      };

      if (editing) {
        await api.put(`/criteria/${editing._id}`, payload);
        toast.success("Criterion updated");
      } else {
        await api.post("/criteria", payload);
        toast.success("Criterion created");
      }
      setDialogOpen(false);
      fetchCriteria();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save criterion");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/criteria/${id}`);
      toast.success("Criterion deleted");
      fetchCriteria();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete criterion");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Evaluation criteria"
        description="Configure weighted scoring dimensions and maximum scores."
        actions={
          <Button className="gap-1.5" onClick={() => handleOpen()}>
            <Plus className="size-4" />
            Add criterion
          </Button>
        }
      />

      <div className="flex items-center justify-between rounded-xl border bg-card p-4">
        <div>
          <p className="text-sm font-medium">Total weightage allocation</p>
          <p className="text-xs text-muted-foreground">
            Must equal 100% across all active criteria.
          </p>
        </div>
        <Badge variant={totalWeight === 100 ? "default" : "destructive"}>
          {totalWeight}% Allocated
        </Badge>
      </div>

      <Card className="gap-4 py-6 shadow-sm">
        <CardContent className="px-6">
          {loading ? (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Criterion</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Weightage</TableHead>
                    <TableHead>Max Score</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {criteria.map((c) => (
                    <TableRow key={c._id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.description}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{c.category}</TableCell>
                      <TableCell className="font-semibold">{c.weightage}%</TableCell>
                      <TableCell className="text-muted-foreground">{c.maximumScore}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleOpen(c)}>
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-destructive"
                            onClick={() => handleDelete(c._id)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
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

      {dialogOpen && (
        <Dialog open onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit criterion" : "Add criterion"}</DialogTitle>
              <DialogDescription>
                Configure scoring title, weight, and description.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-name">Name</Label>
                <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Teaching Quality" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-cat">Category</Label>
                <Input id="c-cat" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Pedagogy" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-weight">Weightage (%)</Label>
                <Input id="c-weight" type="number" value={weightage} onChange={(e) => setWeightage(e.target.value)} placeholder="20" />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="c-desc">Description</Label>
                <Textarea id="c-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={submitting}>
                {submitting ? "Saving…" : "Save criterion"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
