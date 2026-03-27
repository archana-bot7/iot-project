import { useState } from "react";
import { CalendarDays, Clock, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AttendanceRecord {
  id: number;
  name: string;
  date: string;
  clockIn: string;
  clockOut: string | null;
  status: "present" | "late" | "absent" | "half-day";
  hours: string;
}

const mockRecords: AttendanceRecord[] = [
  { id: 1, name: "Juan Dela Cruz", date: "2026-03-11", clockIn: "08:02", clockOut: "17:05", status: "present", hours: "9h 3m" },
  { id: 2, name: "Maria Santos", date: "2026-03-11", clockIn: "07:55", clockOut: "17:00", status: "present", hours: "9h 5m" },
  { id: 3, name: "Pedro Reyes", date: "2026-03-11", clockIn: "09:15", clockOut: "17:30", status: "late", hours: "8h 15m" },
  { id: 4, name: "Ana Garcia", date: "2026-03-11", clockIn: "08:00", clockOut: null, status: "present", hours: "—" },
  { id: 5, name: "Carlos Mendoza", date: "2026-03-11", clockIn: "—", clockOut: "—", status: "absent", hours: "0h" },
  { id: 6, name: "Rosa Aquino", date: "2026-03-11", clockIn: "08:10", clockOut: "12:00", status: "half-day", hours: "3h 50m" },
  { id: 7, name: "Miguel Torres", date: "2026-03-11", clockIn: "07:45", clockOut: "17:00", status: "present", hours: "9h 15m" },
  { id: 8, name: "Elena Bautista", date: "2026-03-11", clockIn: "08:30", clockOut: "17:15", status: "present", hours: "8h 45m" },
];

const statusStyles: Record<string, string> = {
  present: "bg-success/10 text-success",
  late: "bg-warning/10 text-warning",
  absent: "bg-destructive/10 text-destructive",
  "half-day": "bg-info/10 text-info",
};

const Attendance = () => {
  const [filter, setFilter] = useState<string>("all");

  const filtered = filter === "all" ? mockRecords : mockRecords.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Attendance</h1>
          <p className="mt-1 text-sm text-muted-foreground">March 11, 2026 — Today</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <CalendarDays className="h-4 w-4" />
            Select Date
          </Button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        {["all", "present", "late", "absent", "half-day"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {f === "all" ? "All" : f.replace("-", " ")}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Employee</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Clock In</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Clock Out</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Hours</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((rec) => (
              <tr key={rec.id} className="transition-colors hover:bg-muted/30">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {rec.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <span className="text-sm font-medium text-card-foreground">{rec.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{rec.date}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-sm text-card-foreground">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    {rec.clockIn}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5 text-sm text-card-foreground">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    {rec.clockOut ?? "—"}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-mono text-card-foreground">{rec.hours}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[rec.status]}`}>
                    {rec.status.replace("-", " ")}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Attendance;
