import { Users, CalendarCheck, Shield, Activity, Clock, UserCheck, UserX, TrendingUp } from "lucide-react";
import StatCard from "@/components/StatCard";

const recentActivity = [
  { id: 1, action: "User login", user: "Juan Dela Cruz", time: "2 min ago", type: "auth" },
  { id: 2, action: "Clock in", user: "Maria Santos", time: "5 min ago", type: "attendance" },
  { id: 3, action: "New employee added", user: "Admin", time: "12 min ago", type: "personnel" },
  { id: 4, action: "Clock out", user: "Pedro Reyes", time: "18 min ago", type: "attendance" },
  { id: 5, action: "Password reset", user: "Ana Garcia", time: "25 min ago", type: "auth" },
  { id: 6, action: "Profile updated", user: "Carlos Mendoza", time: "30 min ago", type: "personnel" },
];

const typeColors: Record<string, string> = {
  auth: "bg-info/10 text-info",
  attendance: "bg-success/10 text-success",
  personnel: "bg-warning/10 text-warning",
};

const Dashboard = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">Overview of your capstone system</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Personnel"
          value={156}
          change="+12 this month"
          changeType="positive"
          icon={Users}
        />
        <StatCard
          title="Present Today"
          value={132}
          change="84.6% attendance rate"
          changeType="positive"
          icon={UserCheck}
        />
        <StatCard
          title="Absent Today"
          value={24}
          change="15.4% absence rate"
          changeType="negative"
          icon={UserX}
        />
        <StatCard
          title="Active Sessions"
          value={47}
          change="Currently online"
          changeType="neutral"
          icon={Activity}
        />
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 className="font-semibold text-card-foreground">Recent Activity</h2>
            <span className="text-xs text-muted-foreground">Live</span>
          </div>
          <div className="divide-y divide-border">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-6 py-3.5">
                <div className="flex items-center gap-3">
                  <span className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase ${typeColors[item.type]}`}>
                    {item.type}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-card-foreground">{item.action}</p>
                    <p className="text-xs text-muted-foreground">{item.user}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {item.time}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="text-sm font-semibold text-card-foreground">System Status</h3>
            <div className="mt-4 space-y-3">
              {[
                { label: "API Server", status: "Operational" },
                { label: "Database", status: "Operational" },
                { label: "WebSocket", status: "Operational" },
                { label: "Auth Service", status: "Operational" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    <span className="text-xs font-medium text-success">{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-card-foreground">Weekly Summary</h3>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Avg. Attendance</span>
                <span className="font-medium text-card-foreground">89.2%</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-2 rounded-full bg-primary" style={{ width: "89.2%" }} />
              </div>
              <div className="flex justify-between text-sm mt-4">
                <span className="text-muted-foreground">Auth Success Rate</span>
                <span className="font-medium text-card-foreground">97.8%</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-2 rounded-full bg-success" style={{ width: "97.8%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
