import { useState, useEffect } from "react";
import { Search, Plus, MoreHorizontal, Mail, Phone, Edit2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Student {
  id: string; // Firebase key
  name: string;
  email?: string;
  department?: string;
  position?: string;
  status?: "active" | "inactive" | "on-leave";
  phone?: string;
  rfid_uid?: string;
  esp_id?: string;
}

const statusStyles: Record<string, string> = {
  active: "bg-success/10 text-success",
  inactive: "bg-muted text-muted-foreground",
  "on-leave": "bg-warning/10 text-warning",
};

const Personnel = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/personnel");
      const result = await response.json();
      if (result.success) {
        setStudents(result.data);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to fetch student data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleEdit = (student: Student) => {
    setEditingId(student.id);
    setEditName(student.name || "");
  };

  const handleSave = async (id: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/personnel/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName }),
      });
      const result = await response.json();
      if (result.success) {
        toast.success("Student updated");
        setEditingId(null);
        fetchStudents();
      } else {
        toast.error(result.error || "Update failed");
      }
    } catch (error) {
      console.error("Error updating student:", error);
      toast.error("Network error while updating");
    }
  };

  const filtered = students.filter(
    (e) =>
      (e.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (e.id || "").toLowerCase().includes(search.toLowerCase()) ||
      (e.rfid_uid || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Personnel (Students)</h1>
          <p className="mt-1 text-sm text-muted-foreground">{students.length} total records from Firebase</p>
        </div>
        <Button onClick={fetchStudents} variant="outline" className="mr-2">
           Refresh
        </Button>
        <Button>
          <Plus className="h-4 w-4" />
          Add Student
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 rounded-lg border border-input bg-card px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search students by name, ID, or RFID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <div className="flex h-32 items-center justify-center">
            <p className="text-sm text-muted-foreground">Loading student records...</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">ID / Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">RFID UID</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">ESP ID</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-sm text-muted-foreground">
                    No students found in Firebase
                  </td>
                </tr>
              ) : (
                filtered.map((emp) => (
                  <tr key={emp.id} className="transition-colors hover:bg-muted/30">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                          {(emp.name || "?")[0]}
                        </div>
                        <div>
                          {editingId === emp.id ? (
                            <div className="flex items-center gap-2">
                              <input 
                                className="rounded border border-input bg-background px-2 py-1 text-sm outline-none"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                autoFocus
                              />
                              <button onClick={() => handleSave(emp.id)} className="text-success hover:text-success/80">
                                <Check className="h-4 w-4" />
                              </button>
                              <button onClick={() => setEditingId(null)} className="text-destructive hover:text-destructive/80">
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <div>
                                <p className="text-sm font-medium text-card-foreground">{emp.name || "Unnamed Student"}</p>
                                <p className="text-xs text-muted-foreground">{emp.id}</p>
                              </div>
                              <button onClick={() => handleEdit(emp)} className="ml-1 text-muted-foreground hover:text-foreground">
                                <Edit2 className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-muted-foreground">{emp.rfid_uid || "—"}</td>
                    <td className="px-6 py-4 text-sm font-mono text-muted-foreground">{emp.esp_id || "—"}</td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[emp.status || "active"]}`}>
                        {emp.status || "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Personnel;
