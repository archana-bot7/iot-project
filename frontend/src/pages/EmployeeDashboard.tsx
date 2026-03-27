import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { CalendarDays, Clock, CheckCircle, XCircle, AlertTriangle, MinusCircle, LogOut } from "lucide-react";

const statusStyles: Record<string, string> = {
  present: "bg-success/10 text-success",
  late: "bg-warning/10 text-warning",
  absent: "bg-destructive/10 text-destructive",
  "half-day": "bg-info/10 text-info",
  "early-leave": "bg-warning/10 text-warning",
};

const statusIcons: Record<string, any> = {
  present: CheckCircle,
  late: AlertTriangle,
  absent: XCircle,
  "half-day": MinusCircle,
  "early-leave": AlertTriangle,
};

const EmployeeDashboard = () => {
  const { uid, logout } = useAuth();
  const today = new Date().toISOString().split("T")[0];

  const { data: records = [], isLoading } = useQuery({
    queryKey: ["my-attendance", uid],
    queryFn: async () => {
      if (!uid) return [];
      const res = await fetch(`http://localhost:5001/api/attendance?uid=${uid}`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!uid,
  });

  const sortedRecords = [...records].sort((a, b) => b.date.localeCompare(a.date));
  const todayRecord = records.find((r: any) => r.date === today);
  const presentDays = records.filter((r: any) => r.status === "present" || r.status === "late").length;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary font-mono">
              {uid?.substring(0, 2)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">My Attendance</h1>
              <p className="text-sm text-muted-foreground">UID: {uid}</p>
            </div>
          </div>
          <Button variant="outline" onClick={logout}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>

        {/* Today's Status */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <CalendarDays className="h-5 w-5 text-primary" />
            <h2 className="font-semibold text-card-foreground">Today's Attendance</h2>
            <span className="ml-auto text-sm text-muted-foreground">{today}</span>
          </div>
          {todayRecord ? (
            <div className="flex items-center gap-6">
              <span className={`rounded-full px-3 py-1.5 text-sm font-medium capitalize ${statusStyles[todayRecord.status]}`}>
                {todayRecord.status.replace("-", " ")}
              </span>
              <div className="flex items-center gap-1.5 text-sm text-card-foreground">
                <Clock className="h-4 w-4 text-muted-foreground" />
                In: {todayRecord.clock_in ?? "—"}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-card-foreground">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Out: {todayRecord.clock_out ?? "—"}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No attendance record for today yet.</p>
          )}
        </div>

        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5 text-center">
            <p className="text-xs text-muted-foreground">Total Records</p>
            <p className="text-2xl font-bold text-card-foreground">{records.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 text-center">
            <p className="text-xs text-muted-foreground">Days Present</p>
            <p className="text-2xl font-bold text-success">{presentDays}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5 text-center">
            <p className="text-xs text-muted-foreground">Attendance Rate</p>
            <p className="text-2xl font-bold text-primary">
              {records.length > 0 ? `${Math.round((presentDays / records.length) * 100)}%` : "—"}
            </p>
          </div>
        </div>

        {/* History */}
        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-6 py-4">
            <h2 className="font-semibold text-card-foreground">Attendance History</h2>
          </div>
          {isLoading ? (
            <div className="px-6 py-8 text-center text-sm text-muted-foreground">Loading...</div>
          ) : sortedRecords.length === 0 ? (
            <div className="px-6 py-8 text-center text-sm text-muted-foreground">No records found.</div>
          ) : (
            <div className="divide-y divide-border">
              {sortedRecords.map((rec) => {
                const Icon = statusIcons[rec.status] ?? MinusCircle;
                return (
                  <div key={rec.date} className="flex items-center justify-between px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${statusStyles[rec.status]?.split(" ")[1] ?? "text-muted-foreground"}`} />
                      <div>
                        <p className="text-sm font-medium text-card-foreground">{rec.date}</p>
                        {rec.notes && <p className="text-xs text-muted-foreground">{rec.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-xs text-muted-foreground">
                        {rec.clock_in ?? "—"} → {rec.clock_out ?? "—"}
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[rec.status]}`}>
                        {rec.status.replace("-", " ")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
