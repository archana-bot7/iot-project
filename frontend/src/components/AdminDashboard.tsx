import { useState } from "react";
import { useAttendance } from "@/hooks/useAttendance";
import { ref, update } from "firebase/database";
import { db } from "@/lib/firebase";
import { Switch } from "@/components/ui/switch";
import { Users, UserCheck, UserX, CalendarDays, Search } from "lucide-react";

const AdminDashboard = () => {
  const { attendance, loading } = useAttendance();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [searchQuery, setSearchQuery] = useState("");

  const handleToggle = async (regNo: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "present" ? "absent" : "present";
      const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
      
      const response = await fetch(`${backendUrl}/api/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ regNo, status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Backend API rejected manual override command.");
      }
    } catch (error) {
      console.error("Failed to explicitly override backend status:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-primary"></div>
        <p className="text-sm font-medium text-muted-foreground animate-pulse">Establishing secure link...</p>
      </div>
    );
  }

  const records = Object.entries(attendance);
  const filtered = records.filter(([regNo]) => regNo.toLowerCase().includes(searchQuery.toLowerCase()));

  const totalCount = records.length;
  const presentCount = records.filter(([, data]) => data.status === "present").length;
  const absentCount = totalCount - presentCount;

  return (
    <div className="mx-auto max-w-5xl space-y-10 p-4 pb-20">
      
      {/* HEADER & DATE */}
      <div className="flex flex-col items-center justify-center gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Admin Dashboard</h1>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-primary/20">
          <CalendarDays className="h-4 w-4 text-primary" />
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)} 
            className="bg-transparent text-sm font-medium text-foreground outline-none w-32" 
          />
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="flex items-center gap-5 rounded-2xl border border-border bg-card px-8 py-6 shadow-sm transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:shadow-md">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
            <Users className="h-6 w-6 text-blue-500" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Total People</p>
            <p className="mt-1 text-4xl font-medium text-foreground">{totalCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-5 rounded-2xl border border-border bg-card px-8 py-6 shadow-sm transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:shadow-md">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-green-100 dark:bg-green-900/30">
            <UserCheck className="h-6 w-6 text-green-500" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Present</p>
            <p className="mt-1 text-4xl font-medium text-foreground">{presentCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-5 rounded-2xl border border-border bg-card px-8 py-6 shadow-sm transition-all duration-300 hover:scale-105 hover:-translate-y-1 hover:shadow-md">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-100 dark:bg-red-900/30">
            <UserX className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Absent</p>
            <p className="mt-1 text-4xl font-medium text-foreground">{absentCount}</p>
          </div>
        </div>
      </div>

      {/* SEARCH PILL */}
      <div className="flex justify-center">
        <div className="flex w-full max-w-lg items-center gap-3 rounded-full border border-border bg-card px-6 py-3.5 shadow-sm transition-shadow focus-within:shadow-md">
          <Search className="h-5 w-5 text-muted-foreground shrink-0" />
          <input 
            type="text" 
            placeholder="Search by UID..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground placeholder:font-medium" 
          />
        </div>
      </div>

      {/* PRIMARY TABLE OVERRIDE */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-foreground">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Registration No.</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Entry Time</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Exit Time</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Total Duration</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map(([regNo, data]) => {
                const isPresent = data.status === "present";
                const dateObj = new Date(data.lastSeen);
                const displayEntry = !isNaN(dateObj.getTime()) ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : data.lastSeen;

                // Color mappings mapping exactly to the legacy mockup design
                const rowClass = isPresent ? "bg-green-100/50 hover:bg-green-100/80" : "bg-red-100/50 hover:bg-red-100/80";
                const textClass = isPresent ? "text-green-600" : "text-red-500";

                return (
                  <tr key={regNo} className={`transition-colors ${rowClass}`}>
                    <td className="px-8 py-5 font-bold">{regNo}</td>
                    <td className="px-8 py-5 font-medium">{displayEntry || "—"}</td>
                    <td className="px-8 py-5 font-medium text-muted-foreground">—</td>
                    <td className="px-8 py-5 font-bold">—</td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <span className={`text-xs font-extrabold uppercase tracking-wide ${textClass}`}>
                          {data.status}
                        </span>
                        <Switch 
                          checked={isPresent} 
                          onCheckedChange={() => handleToggle(regNo, data.status)} 
                          className={isPresent ? "data-[state=checked]:bg-blue-500" : ""}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="bg-card px-8 py-16 text-center text-muted-foreground font-medium">
                    No active roster found in the database.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
