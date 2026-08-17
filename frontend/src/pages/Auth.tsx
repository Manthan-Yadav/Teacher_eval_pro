import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brand, BrandMark } from "@/components/app/Brand";
import { Loader2, Lock, Mail, UserRound } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router";
import { cn } from "@/lib/utils";

interface AuthProps {
  redirectAfterAuth?: string;
}

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@tprs.edu", password: "Password123!" },
  { label: "Evaluator", email: "evaluator1@tprs.edu", password: "Password123!" },
  { label: "Teacher", email: "teacher1@tprs.edu", password: "Password123!" },
];

function resolveRedirect(returnTo: string | null, fallback = "/app") {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return fallback;
}

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { signIn, isAuthenticated, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirect(searchParams.get("returnTo"), redirectAfterAuth);

  // Already signed in — skip the form.
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      if (mode === "signIn") {
        await signIn("password", { flow: "signIn", email, password });
      } else {
        await signIn("password", {
          flow: "signUp",
          email,
          password,
          name,
        });
      }
      navigate(redirect);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Authentication failed. Please try again.";
      setError(message.replace(/^\[.*?\]\s*/, ""));
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white 1px, transparent 1px), radial-gradient(circle at 80% 70%, white 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative">
          <Brand />
        </div>
        <div className="relative max-w-md">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">
            Evaluation your institution can rely on.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-primary-foreground/70">
            Teacher Eval Pro runs consistent, weighted evaluation cycles —
            teaching quality, subject knowledge, engagement, and
            professionalism scored on a clear 1–5 scale with defensible
            results.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { value: "6", label: "Scoring criteria" },
              { value: "1–5", label: "Score scale" },
              { value: "100%", label: "Weighted model" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-white/10 px-4 py-3">
                <p className="text-lg font-semibold tabular-nums">{stat.value}</p>
                <p className="text-xs text-primary-foreground/70">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-primary-foreground/50">
          © {new Date().getFullYear()} Teacher Eval Pro
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Brand />
          </div>
          <div className="hidden lg:mb-8 lg:block">
            <BrandMark />
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">
            {mode === "signIn" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {mode === "signIn"
              ? "Sign in to your console."
              : "Register to join your institution's evaluation system."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
            {mode === "signUp" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="auth-name">Full name</Label>
                <div className="relative">
                  <UserRound className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="auth-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="pl-9"
                    required
                    minLength={2}
                  />
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="auth-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@institution.edu"
                  className="pl-9"
                  required
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="auth-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signUp" ? "At least 8 characters" : "Your password"}
                  className="pl-9"
                  required
                  minLength={8}
                  autoComplete={mode === "signIn" ? "current-password" : "new-password"}
                />
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs leading-relaxed text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
                {error}
              </p>
            )}

            <Button type="submit" disabled={isLoading} className="mt-1 w-full">
              {isLoading && <Loader2 className="size-4 animate-spin" />}
              {mode === "signIn" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            {mode === "signIn" ? (
              <>
                New to Teacher Eval Pro?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signUp");
                    setError(null);
                  }}
                  className="font-medium text-primary hover:underline"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signIn");
                    setError(null);
                  }}
                  className="font-medium text-primary hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </p>

          <div className="mt-8 rounded-xl border bg-card p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Demo accounts
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Password for all accounts: <span className="font-mono">Password123!</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setMode("signIn");
                    setEmail(account.email);
                    setPassword(account.password);
                    setError(null);
                  }}
                  className={cn(
                    "rounded-lg border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors",
                    "hover:border-primary/40 hover:text-primary",
                  )}
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return <Auth {...props} />;
}
