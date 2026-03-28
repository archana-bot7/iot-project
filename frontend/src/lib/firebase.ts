import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, set, update, query, orderByChild, equalTo } from "firebase/database";

const firebaseConfig = {
  projectId: "iot-attendance-b31d6",
  databaseURL: "https://iot-attendance-b31d6-default-rtdb.firebaseio.com",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);

// Helper to get attendance for a specific user
export const getUserAttendance = async (uid: string) => {
  const snapshot = await get(ref(db, `attendance/${uid}`));
  if (!snapshot.exists()) return [];
  const data = snapshot.val();
  return Object.entries(data).map(([date, record]: [string, any]) => ({
    date,
    clock_in: record.clock_in || null,
    clock_out: record.clock_out || null,
    status: record.status || "absent",
    notes: record.notes || null,
  }));
};

// Helper to get all attendance for a specific date
export const getAllAttendanceByDate = async (date: string) => {
  const snapshot = await get(ref(db, "attendance"));
  if (!snapshot.exists()) return [];
  const allUsers = snapshot.val();
  const results: Array<{ uid: string; date: string; clock_in: string | null; clock_out: string | null; status: string; notes: string | null }> = [];
  
  for (const [uid, dates] of Object.entries(allUsers)) {
    const record = (dates as any)[date];
    if (record) {
      results.push({
        uid,
        date,
        clock_in: record.clock_in || null,
        clock_out: record.clock_out || null,
        status: record.status || "absent",
        notes: record.notes || null,
      });
    }
  }
  return results;
};

// Helper to get all unique UIDs
export const getAllUsers = async () => {
  const snapshot = await get(ref(db, "attendance"));
  if (!snapshot.exists()) return [];
  return Object.keys(snapshot.val());
};

// Helper to update attendance
export const updateAttendance = async (
  uid: string,
  date: string,
  data: { status: string; clock_in?: string; clock_out?: string; notes?: string }
) => {
  await set(ref(db, `attendance/${uid}/${date}`), {
    clock_in: data.clock_in || null,
    clock_out: data.clock_out || null,
    status: data.status,
    notes: data.notes || null,
  });
};
