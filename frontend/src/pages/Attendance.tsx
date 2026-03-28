import { useState, useEffect } from "react";
import { CalendarDays, Clock, Filter, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface AttendanceRecord {
  id: string;
  name: string;
  date: string;
  check_in: string;
  check_out: string | null;
  status: "present" | "late" | "absent" | "half-day";
  hours?: string;
}

const statusStyles: Record<string, string> = {
  present: "bg-success/10 text-success",
  late: "bg-warning/10 text-warning",
  absent: "bg-destructive/10 text-destructive",
  "half-day": "bg-info/10 text-info",
};

const formatTimestamp = (ts: string | number | undefined) => {
  if (!ts) return "—";
  const s = String(ts);
  if (s.length === 6) {
    // HHmmss -> HH:mm:ss
    return `${s.slice(0, 2)}:${s.slice(2, 4)}:${s.slice(4, 6)}`;
  }
  if (s.length === 4) {
    // HHmm -> HH:mm
    return `${s.slice(0, 2)}:${s.slice(2, 4)}`;
  }
  // Fallback to Date parsing if it looks like a full timestamp
  try {
    const d = new Date(s);
    if (!isNaN(d.getTime())) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
  } catch (e) {}
  return s;
};

const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 animate-in fade-in zoom-in duration-500">
    <div className="rounded-full bg-primary/5 p-6 mb-4">
      <Clock className="h-12 w-12 text-primary/40 animate-pulse" />
    </div>
    <h3 className="text-lg font-semibold text-foreground">Awaiting Scans...</h3>
    <p className="text-sm text-muted-foreground mt-1 max-w-[250px] text-center">
      The attendance roster is empty. Scan an RFID tag to see real-time records here.
    </p>
  </div>
);

const Attendance = () => {
  const [records, setRecords] = useState<AttendanceRecord[]>(() => {
    // Persistence: Hydrate from localStorage on initial load
    const cached = localStorage.getItem("attendance_cache");
    return cached ? JSON.parse(cached) : [];
  });
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/attendance");
      const result = await response.json();
      if (result.success) {
        // Map data if it's an object or array
        const data = Array.isArray(result.data) 
          ? result.data 
          : Object.keys(result.data).map(key => ({ id: key, ...result.data[key] }));
        
        setRecords(data);
        // Persistence: Update cache
        localStorage.setItem("attendance_cache", JSON.stringify(data));
      }
    } catch (error) {
      console.error("Error fetching attendance:", error);
      // Persistence: Don't clear records if fetch fails, just notify
      toast.error("Offline: Showing last-known-good roster.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleUpdateStatus = async (regNo: string, newStatus: string) => {
    try {
      const response = await fetch("http://localhost:5000/api/attendance/override", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regNo, status: newStatus }),
      });
      const result = await response.json();
      if (result.success) {
        toast.success(`Status updated to ${newStatus}`);
        fetchAttendance(); // Refresh
      } else {
        toast.error(result.error || "Update failed");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Network error while updating status");
    }
  };

  const filtered = filter === "all" ? records : records.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Attendance</h1>
          <p className="mt-1 text-sm text-muted-foreground">{new Date().toLocaleDateString()} — Today</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchAttendance} disabled={loading}>
            {loading ? "Syncing..." : "Refresh"}
          </Button>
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
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {loading && records.length === 0 ? (
          <div className="flex h-32 items-center justify-center">
            <p className="text-sm text-muted-foreground animate-pulse">Syncing with campus servers...</p>
          </div>
        ) : (
          <>
            {filtered.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Employee</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status Update</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filtered.map((rec) => (
                      <tr key={rec.id} className="transition-colors hover:bg-muted/30">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                              {rec.name ? rec.name.split(" ").map((n) => n[0]).join("") : "?"}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-card-foreground line-clamp-1">{rec.name || rec.id}</span>
                              <span className="text-[10px] text-muted-foreground font-mono">{rec.id}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {rec.date || (rec.check_in ? rec.check_in.split("T")[0] : "Today")}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5 text-sm text-card-foreground">
                            <Clock className="h-3 w-3 text-muted-foreground" />
                            {formatTimestamp(rec.check_in)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize border ${statusStyles[rec.status] || "bg-muted text-muted-foreground"}`}>
                            {rec.status || "absent"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {rec.status !== "present" && (
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 gap-1.5 text-xs text-success hover:bg-success/10 hover:text-success"
                              onClick={() => handleUpdateStatus(rec.id, "present")}
                            >
                              <CheckCircle className="h-3.5 w-3.5" />
                              Force Present
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Attendance;
