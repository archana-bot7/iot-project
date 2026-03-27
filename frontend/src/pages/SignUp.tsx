import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Database, UserPlus, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const SignUp = () => {
  const [rfidTag, setRfidTag] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rfidTag.trim() || !name.trim() || !email.trim()) return;

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5001/api/personnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          rfid_tag: rfidTag.trim(),
          name: name.trim(),
          email: email.trim(),
          role: "employee" // Default role for new signups
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to create account");
      }

      toast({
        title: "Success",
        description: "Account created successfully. You can now log in.",
      });
      navigate("/login");
    } catch (err) {
      toast({
        title: "Error",
        description: (err as Error).message || "Sign up failed",
        variant: "destructive",
      });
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
          <h1 className="mt-4 text-2xl font-bold text-foreground">Create Account</h1>
          <p className="mt-1 text-sm text-muted-foreground">Register your details in the system</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6 space-y-4">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-card-foreground">Full Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
                className="mt-1"
                disabled={loading}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-card-foreground">Email Address</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="mt-1"
                disabled={loading}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-card-foreground">RFID Tag / UID</label>
              <Input
                value={rfidTag}
                onChange={(e) => setRfidTag(e.target.value)}
                placeholder="Enter your RFID Tag or UID"
                required
                className="mt-1"
                disabled={loading}
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            <UserPlus className="h-4 w-4 mr-2" /> {loading ? "Creating Account..." : "Sign Up"}
          </Button>

          <div className="text-center text-sm">
            <Link to="/login" className="inline-flex items-center text-muted-foreground hover:text-primary">
              <ArrowLeft className="h-4 w-4 mr-1" /> Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUp;
