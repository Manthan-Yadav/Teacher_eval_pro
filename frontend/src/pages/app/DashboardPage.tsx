import { useAuth } from "@/hooks/use-auth";
import AdminDashboard from "@/pages/app/AdminDashboard";
import EvaluatorDashboard from "@/pages/app/EvaluatorDashboard";
import TeacherDashboard from "@/pages/app/TeacherDashboard";

export default function DashboardPage() {
  const { user } = useAuth();

  if (user?.role === "teacher") return <TeacherDashboard />;
  if (user?.role === "evaluator") return <EvaluatorDashboard />;
  if (user?.role === "admin" || user?.role === "staff") return <AdminDashboard />;

  return null;
}
