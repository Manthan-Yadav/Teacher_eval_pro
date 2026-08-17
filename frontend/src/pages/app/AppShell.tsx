import { useState } from "react";
import {
  Bell,
  Building2,
  ClipboardCheck,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  UserCog,
  Users,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Brand } from "@/components/app/Brand";
import { NotificationsMenu } from "@/components/app/NotificationsMenu";
import { UserMenu } from "@/components/app/UserMenu";
import { initials, roleLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

function navForRole(role?: string): NavItem[] {
  const common: NavItem[] = [
    { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/evaluations", label: "Evaluations", icon: ClipboardCheck },
  ];
  if (role === "teacher") {
    common[1] = { to: "/app/evaluations", label: "My Evaluations", icon: ClipboardCheck };
    return [
      ...common,
      { to: "/app/notifications", label: "Notifications", icon: Bell },
    ];
  }
  if (role === "admin") {
    return [
      ...common,
      { to: "/app/teachers", label: "Teachers", icon: Users },
      { to: "/app/criteria", label: "Criteria", icon: ListChecks },
      { to: "/app/departments", label: "Departments", icon: Building2 },
      { to: "/app/users", label: "Users", icon: UserCog },
      { to: "/app/notifications", label: "Notifications", icon: Bell },
    ];
  }
  return [
    ...common,
    { to: "/app/teachers", label: "Teachers", icon: Users },
    { to: "/app/notifications", label: "Notifications", icon: Bell },
  ];
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const items = navForRole(user?.role);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <NavLink to="/" onClick={onNavigate} className="flex items-center">
          <Brand />
        </NavLink>
      </div>
      <Separator />
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/8 text-primary"
                  : "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
              )
            }
          >
            <item.icon className="size-[18px]" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <Separator />
      <div className="p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <Avatar className="size-8">
            {user?.image && <AvatarImage src={user.image} alt={user?.name ?? ""} />}
            <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
              {initials(user?.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {roleLabel(user?.role)}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground"
            onClick={handleSignOut}
            aria-label="Sign out"
          >
            <LogOut className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function AppShell() {
  const { user, signOut } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  if (!user?.role) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6">
        <Brand />
        <div className="max-w-md text-center">
          <h1 className="text-lg font-semibold tracking-tight">
            Your account is awaiting setup
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            An administrator needs to assign your role and link your profile
            before you can use the system. Please contact your institution's
            administrator.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={async () => {
            await signOut();
            navigate("/");
          }}
        >
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarContent onNavigate={() => setDrawerOpen(false)} />
        </SheetContent>

        {/* Main column */}
        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-1.5 lg:hidden">
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="-ml-1.5 text-muted-foreground"
                  aria-label="Open menu"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <Brand />
            </div>
            <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
              <span className="font-medium text-foreground">Teacher Eval Pro</span>
              <span>/</span>
              <span>Performance Evaluation</span>
            </div>
            <div className="flex items-center gap-1.5">
              <NotificationsMenu />
              <UserMenu />
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
            <Outlet />
          </main>
        </div>
      </Sheet>
    </div>
  );
}
