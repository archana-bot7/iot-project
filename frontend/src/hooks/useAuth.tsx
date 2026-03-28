import { createContext, useContext, useState, ReactNode } from "react";

const ADMIN_UID = "14567";

type UserRole = "admin" | "employee";

interface AuthContextType {
  uid: string | null;
  role: UserRole | null;
  loading: boolean;
  signIn: (uid: string) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [uid, setUid] = useState<string | null>(() => localStorage.getItem("app_uid"));
  const [role, setRole] = useState<UserRole | null>(() => {
    const stored = localStorage.getItem("app_uid");
    return stored ? (stored === ADMIN_UID ? "admin" : "employee") : null;
  });

  const signIn = (enteredUid: string) => {
    localStorage.setItem("app_uid", enteredUid);
    setUid(enteredUid);
    setRole(enteredUid === ADMIN_UID ? "admin" : "employee");
  };

  const signOut = () => {
    localStorage.removeItem("app_uid");
    setUid(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider value={{ uid, role, loading: false, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
