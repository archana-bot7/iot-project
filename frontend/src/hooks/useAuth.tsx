import React, { createContext, useContext, useState, useEffect } from "react";

interface AuthContextType {
  uid: string | null;
  role: "admin" | "employee" | null;
  login: (uid: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [uid, setUid] = useState<string | null>(localStorage.getItem("uid"));
  const [role, setRole] = useState<"admin" | "employee" | null>(
    (localStorage.getItem("role") as "admin" | "employee") || null
  );
  const [loading, setLoading] = useState(false);

  const login = async (enteredUid: string) => {
    setLoading(true);
    try {
      // In a real app, you'd verify this with the backend.
      // For now, we follow the logic: 14567 is admin, others are employee.
      const determinedRole = enteredUid === "14567" ? "admin" : "employee";
      
      setUid(enteredUid);
      setRole(determinedRole);
      
      localStorage.setItem("uid", enteredUid);
      localStorage.setItem("role", determinedRole);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUid(null);
    setRole(null);
    localStorage.removeItem("uid");
    localStorage.removeItem("role");
  };

  return (
    <AuthContext.Provider value={{ uid, role, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
