import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Database, LogIn } from "lucide-react";

const Login = () => {
  const { login } = useAuth();
  const [enteredUid, setEnteredUid] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enteredUid.trim()) return;
    
    setLoading(true);
    setError("");
    try {
      // First, verify with backend as per original requirement
      const response = await fetch("http://localhost:5001/api/personnel/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: enteredUid.trim() })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Invalid UID or server error");
      }

      await login(enteredUid.trim());
      window.location.href = "/";
    } catch (err) {
      setError((err as Error).message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Database className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-foreground">IoT Attendance System</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enter your UID to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-card-foreground">UID</label>
            <Input
              value={enteredUid}
              onChange={(e) => setEnteredUid(e.target.value)}
              placeholder="Enter your UID"
              required
              className="mt-1"
              disabled={loading}
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Admin UID: 14567 • Any other UID for employee view
            </p>
          </div>
          {error && <div className="text-red-500 text-sm">{error}</div>}
          <Button type="submit" className="w-full" disabled={loading}>
            <LogIn className="h-4 w-4" /> {loading ? "Signing In..." : "Sign In"}
          </Button>
          <div className="text-center text-sm">
            <span className="text-muted-foreground">Don't have an account? </span>
            <button
              type="button"
              onClick={() => window.location.href = "/signup"}
              className="font-medium text-primary hover:underline"
            >
              Sign Up
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
