import { useState, useEffect } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "@/lib/firebase";

export type AttendanceRecord = {
  registrationNo: string; // Firebase unique key
  name: string;
  status: "present" | "absent";
  lastSeen: string;
  uid: string;
  lat: number;
  lng: number;
};

export const useAttendance = () => {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let timeoutId = setTimeout(() => {
      console.warn("Firebase connection timed out. Forcing UI to unlock.");
      setLoading(false);
    }, 4000);

    const attendanceRef = ref(db, "attendance");
    
    const unsubscribe = onValue(
      attendanceRef,
      (snapshot) => {
        clearTimeout(timeoutId);
        if (snapshot.exists()) {
          const data = snapshot.val();
          // Convert Firebase Object { key1: { ... }, key2: { ... } } to Array [ { registrationNo: key1, ... }, ... ]
          const mappedData: AttendanceRecord[] = Object.entries(data).map(([key, value]: [string, any]) => ({
            registrationNo: key,
            ...value,
          }));
          setAttendance(mappedData);
        } else {
          setAttendance([]);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Failed to read attendance data:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  return { attendance, loading };
};
