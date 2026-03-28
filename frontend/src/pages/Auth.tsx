import { Shield, Key, UserCheck, AlertTriangle, Clock } from "lucide-react";

const authLogs = [
  { id: 1, event: "Login Success", user: "juan@company.com", ip: "192.168.1.45", time: "2026-03-11 08:02:15", method: "Password" },
  { id: 2, event: "Login Success", user: "maria@company.com", ip: "192.168.1.23", time: "2026-03-11 07:55:30", method: "Google OAuth" },
  { id: 3, event: "Login Failed", user: "unknown@test.com", ip: "45.33.12.89", time: "2026-03-11 07:50:02", method: "Password" },
  { id: 4, event: "Password Reset", user: "ana@company.com", ip: "192.168.1.67", time: "2026-03-11 07:45:00", method: "Email Link" },
  { id: 5, event: "Token Refresh", user: "pedro@company.com", ip: "192.168.1.12", time: "2026-03-11 07:30:10", method: "JWT" },
  { id: 6, event: "Login Failed", user: "admin@company.com", ip: "103.25.60.1", time: "2026-03-11 06:15:22", method: "Password" },
];

const Auth = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Authentication</h1>
        <p className="mt-1 text-sm text-muted-foreground">Monitor login activity and security events</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Logins Today", value: "89", icon: UserCheck, color: "text-success" },
          { label: "Failed Attempts", value: "7", icon: AlertTriangle, color: "text-destructive" },
          { label: "Active Sessions", value: "47", icon: Key, color: "text-primary" },
          { label: "Avg. Session Time", value: "4h 12m", icon: Clock, color: "text-warning" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-muted p-2">
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
                <p className="text-xl font-bold text-card-foreground">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Logs Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-6 py-4">
          <Shield className="h-4 w-4 text-primary" />
          <h2 className="font-semibold text-card-foreground">Auth Logs</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Event</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">User</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">IP Address</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Method</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {authLogs.map((log) => (
              <tr key={log.id} className="transition-colors hover:bg-muted/30">
                <td className="px-6 py-3.5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      log.event.includes("Failed")
                        ? "bg-destructive/10 text-destructive"
                        : log.event.includes("Reset")
                        ? "bg-warning/10 text-warning"
                        : "bg-success/10 text-success"
                    }`}
                  >
                    {log.event}
                  </span>
                </td>
                <td className="px-6 py-3.5 text-sm font-mono text-card-foreground">{log.user}</td>
                <td className="px-6 py-3.5 text-sm font-mono text-muted-foreground">{log.ip}</td>
                <td className="px-6 py-3.5 text-sm text-muted-foreground">{log.method}</td>
                <td className="px-6 py-3.5 text-sm font-mono text-muted-foreground">{log.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Auth;
