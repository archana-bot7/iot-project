import { useState, useEffect } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "@/lib/firebase";

export type RfidTapRecord = {
  regNo: string;
  name: string;
  uid: string;
  timestamp: string;
  lat: number;
  lng: number;
};

export const useRfidTaps = () => {
  const [taps, setTaps] = useState<Record<string, RfidTapRecord>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let timeoutId = setTimeout(() => {
      console.warn("RFID connection timed out. Forcing UI to unlock.");
      setLoading(false);
    }, 4000);

    const tapsRef = ref(db, "rfid_taps");
    
    const unsubscribe = onValue(
      tapsRef,
      (snapshot) => {
        clearTimeout(timeoutId);
        if (snapshot.exists()) {
          setTaps(snapshot.val());
        } else {
          setTaps({});
        }
        setLoading(false);
      },
      (error) => {
        console.error("Failed to read RFID taps data:", error);
        setLoading(false);
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  return { taps, loading };
};
