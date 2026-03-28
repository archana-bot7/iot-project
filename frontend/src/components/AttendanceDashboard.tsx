import { useAttendance } from "@/hooks/useAttendance";
import { Users, UserCheck, UserX, Search } from "lucide-react";
import { useState } from "react";

const AttendanceDashboard = () => {
  const { attendance, loading } = useAttendance();
  const [searchQuery, setSearchQuery] = useState("");

  if (loading) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center space-y-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-primary"></div>
        <p className="text-sm font-medium text-muted-foreground animate-pulse">Establishing secure link...</p>
      </div>
    );
  }

  const filtered = attendance.filter((data) => 
    data.registrationNo.toLowerCase().includes(searchQuery.toLowerCase()) || 
    data.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCount = attendance.length;
  const presentCount = attendance.filter((data) => data.status === "present").length;
  const absentCount = totalCount - presentCount;

  return (
    <div className="mx-auto max-w-5xl space-y-10 p-4 pb-20 text-slate-900">
      
      {/* HEADER */}
      <div className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Attendance Dashboard</h1>
        <p className="mt-2 text-sm text-muted-foreground font-medium uppercase tracking-widest">Live Campus Feed</p>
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
            placeholder="Search by UID or Name..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground placeholder:font-medium" 
          />
        </div>
      </div>

      {/* PRIMARY TABLE */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-foreground">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Registration No.</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Name</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Last Seen</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {filtered.map((data) => {
                const isPresent = data.status === "present";
                const dateObj = new Date(data.lastSeen);
                const isDateValid = !isNaN(dateObj.getTime());
                const displaySeen = isDateValid ? dateObj.toLocaleString(undefined, {
                  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                }) : data.lastSeen;

                const rowClass = isPresent ? "bg-green-100/50 hover:bg-green-100/80" : "bg-red-100/50 hover:bg-red-100/80";

                return (
                  <tr key={data.registrationNo} className={`transition-colors ${rowClass}`}>
                    <td className="px-8 py-5 font-bold">{data.registrationNo}</td>
                    <td className="px-8 py-5 font-bold tracking-tight">{data.name}</td>
                    <td className="px-8 py-5">
                      <span className={`text-xs font-extrabold uppercase tracking-wide px-3 py-1 rounded-full ${isPresent ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-500"}`}>
                        {data.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 font-medium text-slate-600">{displaySeen || "—"}</td>
                    <td className="px-8 py-5 font-mono text-xs font-bold text-slate-500">
                      {data.lat && data.lng ? `${data.lat.toFixed(4)}, ${data.lng.toFixed(4)}` : "—"}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="bg-card px-8 py-16 text-center text-muted-foreground font-medium">
                    No active student records found.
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

export default AttendanceDashboard;
