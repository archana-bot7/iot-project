import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// Removed firebase import
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Users, UserCheck, UserX, Clock, CalendarDays, Filter, Search,
} from "lucide-react";

const updateAttendance = async (uid: string, date: string, data: any) => {
  const res = await fetch(`http://localhost:5001/api/attendance`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ uid, date, ...data }),
  });
  if (!res.ok) throw new Error("Failed to update attendance");
  return res.json();
};

const statusOptions = ["present", "absent", "late", "half-day", "early-leave"] as const;

const statusStyles: Record<string, string> = {
  present: "bg-success/10 text-success",
  late: "bg-warning/10 text-warning",
  absent: "bg-destructive/10 text-destructive",
  "half-day": "bg-info/10 text-info",
  "early-leave": "bg-warning/10 text-warning",
};

const AdminDashboard = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // TODO: Replace with backend API calls
  const { data: allUids = [] } = useQuery({
    queryKey: ["all-users"],
    queryFn: async () => {
      const res = await fetch("http://localhost:5001/api/users");
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: attendanceRecords = [] } = useQuery({
    queryKey: ["attendance", selectedDate],
    queryFn: async () => {
      const res = await fetch(process.env.Backend_URL + `/attendance?date=${selectedDate}`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  const upsertMutation = useMutation({
    mutationFn: async ({ uid, status, clockIn, clockOut, notes }: {
      uid: string; status: string; clockIn?: string; clockOut?: string; notes?: string;
    }) => {
      await updateAttendance(uid, selectedDate, {
        status,
        clock_in: clockIn,
        clock_out: clockOut,
        notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attendance", selectedDate] });
      toast({ title: "Attendance updated" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const combined = allUids.map((uid) => {
    const record = attendanceRecords.find((r) => r.uid === uid);
    return { uid, attendance: record };
  });

  // Also add UIDs from attendance that might not be in allUids
  attendanceRecords.forEach((r) => {
    if (!combined.find((c) => c.uid === r.uid)) {
      combined.push({ uid: r.uid, attendance: r });
    }
  });

  const filtered = combined
    .filter((e) => filter === "all" || (e.attendance?.status ?? "absent") === filter)
    .filter((e) => e.uid.toLowerCase().includes(searchQuery.toLowerCase()));

  const presentCount = combined.filter((e) => e.attendance?.status === "present" || e.attendance?.status === "late").length;
  const absentCount = combined.length - presentCount;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage employee attendance</p>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-44" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2"><Users className="h-5 w-5 text-primary" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Total Employees</p>
              <p className="text-2xl font-bold text-card-foreground">{combined.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-success/10 p-2"><UserCheck className="h-5 w-5 text-success" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Present</p>
              <p className="text-2xl font-bold text-card-foreground">{presentCount}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-destructive/10 p-2"><UserX className="h-5 w-5 text-destructive" /></div>
            <div>
              <p className="text-xs text-muted-foreground">Absent</p>
              <p className="text-2xl font-bold text-card-foreground">{absentCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-input bg-card px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by UID..."
            className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-48"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          {["all", ...statusOptions].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {f === "all" ? "All" : f.replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">UID</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Clock In</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Clock Out</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((emp) => (
              <AttendanceRow
                key={emp.uid}
                uid={emp.uid}
                attendance={emp.attendance}
                onSave={(data) => upsertMutation.mutate({ uid: emp.uid, ...data })}
              />
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-muted-foreground">
                  No employees found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

function AttendanceRow({
  uid,
  attendance,
  onSave,
}: {
  uid: string;
  attendance: any;
  onSave: (data: { status: string; clockIn?: string; clockOut?: string; notes?: string }) => void;
}) {
  const current = attendance;
  const [status, setStatus] = useState(current?.status ?? "absent");
  const [clockIn, setClockIn] = useState(current?.clock_in ?? "");
  const [clockOut, setClockOut] = useState(current?.clock_out ?? "");
  const [notes, setNotes] = useState(current?.notes ?? "");
  const [editing, setEditing] = useState(false);

  const curStatus = current?.status ?? "absent";
  if (!editing && status !== curStatus) {
    setStatus(curStatus);
    setClockIn(current?.clock_in ?? "");
    setClockOut(current?.clock_out ?? "");
    setNotes(current?.notes ?? "");
  }

  const styleClass = statusStyles[curStatus] || "bg-muted text-muted-foreground";

  return (
    <tr className="transition-colors hover:bg-muted/30">
      <td className="px-6 py-4">
        <span className="text-sm font-medium text-card-foreground font-mono">{uid}</span>
      </td>
      <td className="px-6 py-4">
        {editing ? (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-input bg-background px-2 py-1 text-xs text-foreground"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s.replace("-", " ")}</option>
            ))}
          </select>
        ) : (
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styleClass}`}>
            {curStatus.replace("-", " ")}
          </span>
        )}
      </td>
      <td className="px-6 py-4">
        {editing ? (
          <Input type="time" value={clockIn} onChange={(e) => setClockIn(e.target.value)} className="w-28 h-8 text-xs" />
        ) : (
          <div className="flex items-center gap-1.5 text-sm text-card-foreground">
            <Clock className="h-3 w-3 text-muted-foreground" />
            {current?.clock_in ?? "—"}
          </div>
        )}
      </td>
      <td className="px-6 py-4">
        {editing ? (
          <Input type="time" value={clockOut} onChange={(e) => setClockOut(e.target.value)} className="w-28 h-8 text-xs" />
        ) : (
          <div className="flex items-center gap-1.5 text-sm text-card-foreground">
            <Clock className="h-3 w-3 text-muted-foreground" />
            {current?.clock_out ?? "—"}
          </div>
        )}
      </td>
      <td className="px-6 py-4">
        {editing ? (
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. early leave" className="w-36 h-8 text-xs" />
        ) : (
          <span className="text-xs text-muted-foreground">{current?.notes || "—"}</span>
        )}
      </td>
      <td className="px-6 py-4">
        {editing ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { onSave({ status, clockIn, clockOut, notes }); setEditing(false); }}>Save</Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        ) : (
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Edit</Button>
        )}
      </td>
    </tr>
  );
}

export default AdminDashboard;
