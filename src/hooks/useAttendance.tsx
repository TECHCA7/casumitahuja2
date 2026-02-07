import { useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";
import { format } from "date-fns";

export interface AttendanceRecord {
  id: string;
  user_id: string;
  check_in: string | null;
  check_out: string | null;
  method: string;
  date: string;
  created_at: string;
}

export interface StaffAttendance extends AttendanceRecord {
  profiles?: {
    full_name: string | null;
  };
}

function generateDummyRecords(userId: string): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const now = new Date();

  for (let i = 1; i <= 14; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = format(date, "yyyy-MM-dd");

    // Skip weekends
    if (date.getDay() === 0 || date.getDay() === 6) continue;

    const checkIn = new Date(date);
    checkIn.setHours(9, Math.floor(Math.random() * 30), 0);

    const checkOut = new Date(date);
    checkOut.setHours(17 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60), 0);

    records.push({
      id: `att-${userId}-${i}`,
      user_id: userId,
      check_in: checkIn.toISOString(),
      check_out: checkOut.toISOString(),
      method: "button",
      date: dateStr,
      created_at: checkIn.toISOString(),
    });
  }

  return records;
}

export function useAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [allStaffRecords, setAllStaffRecords] = useState<StaffAttendance[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const today = format(new Date(), "yyyy-MM-dd");

  const fetchRecords = async () => {
    if (!user) return;

    const dummyRecords = generateDummyRecords(user.id);
    setRecords(dummyRecords);
    const todayRec = dummyRecords.find(r => r.date === today);
    setTodayRecord(todayRec || null);
    setLoading(false);
  };

  const fetchAllStaffAttendance = async (_month: string) => {
    const staffNames = ["CA Sumit Ahuja", "Ravi Kumar", "Priya Singh"];
    const staffRecords: StaffAttendance[] = [];

    staffNames.forEach((name, idx) => {
      const userId = `staff-${idx}`;
      const recs = generateDummyRecords(userId);
      recs.forEach(r => {
        staffRecords.push({
          ...r,
          profiles: { full_name: name },
        });
      });
    });

    setAllStaffRecords(staffRecords);
    return staffRecords;
  };

  useEffect(() => {
    fetchRecords();
  }, [user]);

  const checkIn = async (method: string = "button") => {
    if (!user) return null;

    if (todayRecord?.check_in) {
      toast({ title: "Already checked in", description: "You have already checked in today", variant: "destructive" });
      return null;
    }

    const now = new Date().toISOString();
    const newRecord: AttendanceRecord = {
      id: "att-today-" + Date.now(),
      user_id: user.id,
      check_in: now,
      check_out: null,
      method,
      date: today,
      created_at: now,
    };

    setTodayRecord(newRecord);
    setRecords([newRecord, ...records]);
    toast({ title: "Checked In", description: `Checked in at ${format(new Date(), "hh:mm a")}` });
    return newRecord;
  };

  const checkOut = async (method: string = "button") => {
    if (!user || !todayRecord) return null;

    if (!todayRecord.check_in) {
      toast({ title: "Not checked in", description: "Please check in first", variant: "destructive" });
      return null;
    }

    if (todayRecord.check_out) {
      toast({ title: "Already checked out", description: "You have already checked out today", variant: "destructive" });
      return null;
    }

    const now = new Date().toISOString();
    const updated = { ...todayRecord, check_out: now, method };

    setTodayRecord(updated);
    setRecords(records.map(r => r.id === updated.id ? updated : r));
    toast({ title: "Checked Out", description: `Checked out at ${format(new Date(), "hh:mm a")}` });
    return updated;
  };

  const getWeekStats = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekRecords = records.filter(r => new Date(r.date) >= weekAgo);
    const present = weekRecords.filter(r => r.check_in).length;
    return { present, absent: 7 - present };
  };

  return {
    records,
    todayRecord,
    allStaffRecords,
    loading,
    checkIn,
    checkOut,
    getWeekStats,
    fetchAllStaffAttendance,
    refetch: fetchRecords,
  };
}
