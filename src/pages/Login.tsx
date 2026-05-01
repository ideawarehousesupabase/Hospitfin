import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { HospitFinLogo } from "@/components/HospitFinLogo";
import { Loader2, Eye, EyeOff, UserPlus, LogIn } from "lucide-react";

type Mode = "login" | "register";

export default function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const switchMode = () => {
    setMode((m) => (m === "login" ? "register" : "login"));
    setError(null);
    setPassword("");
    setConfirmPassword("");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register") {
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (!role.trim()) {
        setError("Please enter your role / designation.");
        return;
      }
    }

    setLoading(true);

    let res: { ok: boolean; error?: string };
    if (mode === "login") {
      res = await login(email, password);
    } else {
      res = await register(email, password, name, role);
    }

    setLoading(false);

    if (res.ok) {
      const dest =
        (location.state as { from?: { pathname: string } } | null)?.from
          ?.pathname ?? "/";
      navigate(dest, { replace: true });
    } else {
      setError(res.error ?? "Something went wrong.");
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{
        backgroundImage:
          "radial-gradient(1000px 500px at 80% -10%, hsl(var(--primary) / 0.10), transparent 60%), radial-gradient(800px 400px at -10% 110%, hsl(var(--info-purple) / 0.08), transparent 60%)",
      }}
    >
      <div className="absolute left-6 top-6">
        <div className="rounded-md bg-sidebar px-3 py-2">
          <HospitFinLogo />
        </div>
      </div>

      <div className="w-full max-w-[420px] hf-card p-6 sm:p-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-2">
          {mode === "login" ? (
            <LogIn className="h-5 w-5 text-primary" />
          ) : (
            <UserPlus className="h-5 w-5 text-primary" />
          )}
          <h1 className="text-[20px] font-semibold text-foreground">
            {mode === "login" ? "Sign in to HospitFin" : "Create your account"}
          </h1>
        </div>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {mode === "login"
            ? "Financial intelligence for independent hotels."
            : "Register to get started with HospitFin."}
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {/* Name (register only) */}
          {mode === "register" && (
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-foreground">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Alex Morgan"
                autoComplete="name"
                className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-foreground">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@company.com"
              autoComplete="email"
              className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
            />
          </div>

          {/* Role (register only) */}
          {mode === "register" && (
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-foreground">
                Role / Designation
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                placeholder="e.g. CFO, Finance Manager"
                className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
              />
            </div>
          )}

          {/* Password */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-[12px] font-medium text-foreground">
                Password
              </label>
              {mode === "login" && (
                <button
                  type="button"
                  className="text-[11px] text-primary hover:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder={mode === "register" ? "Min. 6 characters" : "••••••••"}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 pr-10 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password (register only) */}
          {mode === "register" && (
            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-foreground">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className="w-full rounded-md border border-[hsl(var(--card-border))] bg-card px-3 py-2 pr-10 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12px] text-destructive">
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-[8px] bg-primary px-3 py-2.5 text-[13px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "login" ? "Sign in" : "Create account"}
          </button>

          {/* Toggle between login / register */}
          <div className="text-center text-[12px] text-muted-foreground">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={switchMode}
                  className="font-medium text-primary hover:underline"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={switchMode}
                  className="font-medium text-primary hover:underline"
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
