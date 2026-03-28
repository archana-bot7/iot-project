import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Database, LogIn } from "lucide-react";

const Login = () => {
  const { uid, signIn } = useAuth();
  const [enteredUid, setEnteredUid] = useState("");
  const [password, setPassword] = useState("");

  if (uid) return <Navigate to="/" replace />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredUid.trim() && password.trim()) {
      signIn(enteredUid.trim());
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
          <p className="mt-1 text-sm text-muted-foreground">Enter your credentials to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-card-foreground">UID</label>
              <Input
                value={enteredUid}
                onChange={(e) => setEnteredUid(e.target.value)}
                placeholder="Enter your UID"
                required
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-card-foreground">Password</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="mt-1"
              />
            </div>
          </div>
          <Button type="submit" className="w-full">
            <LogIn className="h-4 w-4" /> Sign In
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;
