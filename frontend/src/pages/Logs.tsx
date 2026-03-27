import { Activity, Clock } from "lucide-react";

const logs = [
  { id: 1, action: "POST /api/auth/login", status: 200, duration: "45ms", time: "08:02:15", user: "juan@company.com" },
  { id: 2, action: "GET /api/personnel", status: 200, duration: "120ms", time: "08:01:30", user: "admin" },
  { id: 3, action: "POST /api/attendance/clock-in", status: 201, duration: "89ms", time: "07:55:30", user: "maria@company.com" },
  { id: 4, action: "POST /api/auth/login", status: 401, duration: "32ms", time: "07:50:02", user: "unknown@test.com" },
  { id: 5, action: "PUT /api/personnel/5", status: 200, duration: "67ms", time: "07:45:00", user: "admin" },
  { id: 6, action: "POST /api/auth/reset-password", status: 200, duration: "230ms", time: "07:30:10", user: "ana@company.com" },
  { id: 7, action: "GET /api/attendance/today", status: 200, duration: "95ms", time: "07:25:00", user: "admin" },
  { id: 8, action: "DELETE /api/personnel/12", status: 403, duration: "15ms", time: "06:15:22", user: "unknown" },
];

const Logs = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Activity Logs</h1>
        <p className="mt-1 text-sm text-muted-foreground">API request and system activity logs</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-6 py-4">
          <Activity className="h-4 w-4 text-primary" />
          <h2 className="font-semibold text-card-foreground">Request Logs</h2>
        </div>
        <div className="divide-y divide-border">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center justify-between px-6 py-3.5 transition-colors hover:bg-muted/30">
              <div className="flex items-center gap-4">
                <span
                  className={`w-10 text-center rounded font-mono text-xs font-bold ${
                    log.status < 300
                      ? "text-success"
                      : log.status < 400
                      ? "text-warning"
                      : "text-destructive"
                  }`}
                >
                  {log.status}
                </span>
                <span className="text-sm font-mono text-card-foreground">{log.action}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-xs text-muted-foreground">{log.user}</span>
                <span className="text-xs font-mono text-muted-foreground w-14 text-right">{log.duration}</span>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {log.time}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Logs;
