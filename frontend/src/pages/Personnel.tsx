import { useState } from "react";
import { Search, Plus, MoreHorizontal, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  position: string;
  status: "active" | "inactive" | "on-leave";
  phone: string;
}

const mockEmployees: Employee[] = [
  { id: 1, name: "Juan Dela Cruz", email: "juan@company.com", department: "Engineering", position: "Software Developer", status: "active", phone: "+63 912 345 6789" },
  { id: 2, name: "Maria Santos", email: "maria@company.com", department: "HR", position: "HR Manager", status: "active", phone: "+63 923 456 7890" },
  { id: 3, name: "Pedro Reyes", email: "pedro@company.com", department: "Engineering", position: "QA Engineer", status: "on-leave", phone: "+63 934 567 8901" },
  { id: 4, name: "Ana Garcia", email: "ana@company.com", department: "Finance", position: "Accountant", status: "active", phone: "+63 945 678 9012" },
  { id: 5, name: "Carlos Mendoza", email: "carlos@company.com", department: "Marketing", position: "Marketing Lead", status: "inactive", phone: "+63 956 789 0123" },
  { id: 6, name: "Rosa Aquino", email: "rosa@company.com", department: "Engineering", position: "DevOps Engineer", status: "active", phone: "+63 967 890 1234" },
  { id: 7, name: "Miguel Torres", email: "miguel@company.com", department: "Operations", position: "Operations Manager", status: "active", phone: "+63 978 901 2345" },
  { id: 8, name: "Elena Bautista", email: "elena@company.com", department: "Finance", position: "Financial Analyst", status: "active", phone: "+63 989 012 3456" },
];

const statusStyles: Record<string, string> = {
  active: "bg-success/10 text-success",
  inactive: "bg-muted text-muted-foreground",
  "on-leave": "bg-warning/10 text-warning",
};

const Personnel = () => {
  const [search, setSearch] = useState("");

  const filtered = mockEmployees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.department.toLowerCase().includes(search.toLowerCase()) ||
      e.position.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Personnel</h1>
          <p className="mt-1 text-sm text-muted-foreground">{mockEmployees.length} total employees</p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          Add Employee
        </Button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 rounded-lg border border-input bg-card px-3 py-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search personnel..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Department</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Position</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((emp) => (
              <tr key={emp.id} className="transition-colors hover:bg-muted/30">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {emp.name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-card-foreground">{emp.name}</p>
                      <p className="text-xs text-muted-foreground">{emp.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{emp.department}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{emp.position}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusStyles[emp.status]}`}>
                    {emp.status.replace("-", " ")}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                      <Mail className="h-3.5 w-3.5" />
                    </button>
                    <button className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                      <Phone className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <button className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Personnel;
