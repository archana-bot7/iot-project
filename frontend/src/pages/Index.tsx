import { useState, useEffect } from "react";
import { Users, CalendarCheck, Shield, Activity, Clock, UserCheck, UserX, TrendingUp } from "lucide-react";
import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface ActivityItem {
  id: string;
  action: string;
  user: string;
  time: string;
  type: "auth" | "attendance" | "personnel";
}

const typeColors: Record<string, string> = {
  auth: "bg-info/10 text-info",
  attendance: "bg-success/10 text-success",
  personnel: "bg-warning/10 text-warning",
};

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPersonnel: 0,
    presentToday: 0,
    absentToday: 0,
    activeSessions: 0
  });
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch Personnel
      const personnelRes = await fetch("http://localhost:5000/api/personnel");
      const personnelData = await personnelRes.json();
      
      // Fetch Attendance
      const attendanceRes = await fetch("http://localhost:5000/api/attendance");
      const attendanceData = await attendanceRes.json();

      if (personnelData.success && attendanceData.success) {
        const personnelList = Array.isArray(personnelData.data) ? personnelData.data : Object.values(personnelData.data);
        const attendanceList = Array.isArray(attendanceData.data) ? attendanceData.data : Object.values(attendanceData.data);
        
        const total = personnelList.length;
        const present = attendanceList.filter((a: any) => a.status === "present").length;
        const absent = total - present;

        setStats({
          totalPersonnel: total,
          presentToday: present,
          absentToday: absent > 0 ? absent : 0,
          activeSessions: Math.floor(present * 0.4) // Mock active sessions for now
        });

        // Create recent activity from attendance
        const activity = attendanceList
          .slice(-6)
          .reverse()
          .map((a: any, index: number) => ({
            id: `act-${index}`,
            action: a.status === "check_in" ? "Clock in" : "Status Update",
            user: a.name || a.personnel_id || "Unknown",
            time: a.lastSeen ? new Date(a.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now",
            type: "attendance"
          }));
        
        if (activity.length > 0) {
           setRecentActivity(activity);
        } else {
          // Fallback if no activity
          setRecentActivity([
            { id: "1", action: "System started", user: "Admin", time: "Now", type: "auth" }
          ]);
        }
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const attendanceRate = stats.totalPersonnel > 0 
    ? ((stats.presentToday / stats.totalPersonnel) * 100).toFixed(1) 
    : "0";

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Overview of your capstone system</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchDashboardData} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Data"}
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Personnel"
          value={stats.totalPersonnel}
          change="Updated live"
          changeType="neutral"
          icon={Users}
        />
        <StatCard
          title="Present Today"
          value={stats.presentToday}
          change={`${attendanceRate}% attendance rate`}
          changeType="positive"
          icon={UserCheck}
        />
        <StatCard
          title="Absent Today"
          value={stats.absentToday}
          change={`${(100 - parseFloat(attendanceRate)).toFixed(1)}% absence rate`}
          changeType="negative"
          icon={UserX}
        />
        <StatCard
          title="Active Sessions"
          value={stats.activeSessions}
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
          <div className="divide-y divide-border min-h-[300px]">
            {recentActivity.length > 0 ? (
              recentActivity.map((item) => (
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
              ))
            ) : (
              <div className="flex h-full items-center justify-center p-12 text-sm text-muted-foreground">
                No recent activity recorded
              </div>
            )}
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
                <span className="font-medium text-card-foreground">{attendanceRate}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-2 rounded-full bg-primary" style={{ width: `${attendanceRate}%` }} />
              </div>
              <div className="flex justify-between text-sm mt-4">
                <span className="text-muted-foreground">System Health</span>
                <span className="font-medium text-card-foreground">98.2%</span>
              </div>
              <div className="h-2 rounded-full bg-muted">
                <div className="h-2 rounded-full bg-success" style={{ width: "98.2%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
