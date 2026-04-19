import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export interface OwnerProfile {
  name: string;
  email: string;
  phone: string;
  gymName: string;
  password: string;
}

export interface GymMember {
  id: number;
  userId: number;
  name: string;
  email: string | null;
  phone: string | null;
  trainerId: number | null;
  trainerName: string | null;
  joiningDate: string;
  status: "active" | "inactive";
  password: string;
}

export interface GymTrainer {
  id: number;
  userId: number;
  name: string;
  email: string | null;
  phone: string | null;
  specialization: string;
  password: string;
}

export interface Payment {
  id: number;
  memberId: number;
  memberName: string;
  amount: number;
  planMonths: number | null;
  discount: number;
  status: "paid" | "due";
  dueDate: string;
  paidDate: string | null;
}

export interface Exercise {
  name: string;
  sets?: string;
  reps?: string;
  notes?: string;
}

export interface Meal {
  name: string;
  quantity?: string;
  calories?: string;
  notes?: string;
}

export interface WorkoutPlan {
  id: number;
  memberId: number;
  trainerId: number;
  dayOfWeek: string;
  exercises: Exercise[];
  notes: string;
}

export interface DietPlan {
  id: number;
  memberId: number;
  trainerId: number;
  dayOfWeek: string;
  meals: Meal[];
}

export interface AttendanceRecord {
  id: number;
  memberId: number;
  date: string;
  status: "present" | "absent";
  markedBy: "member" | "trainer" | "owner";
}

export interface ProgressRecord {
  id: number;
  memberId: number;
  date: string;
  weight: number;
}

interface GymDataContextType {
  ownerProfile: OwnerProfile;
  members: GymMember[];
  trainers: GymTrainer[];
  payments: Payment[];
  workoutPlans: WorkoutPlan[];
  dietPlans: DietPlan[];
  attendance: AttendanceRecord[];
  progress: ProgressRecord[];
  isLoading: boolean;
  registerOwner: (profile: OwnerProfile) => Promise<{ success: boolean; error?: string }>;
  updateOwnerProfile: (updates: Partial<OwnerProfile>) => Promise<void>;
  addMember: (member: Omit<GymMember, "id">) => Promise<void>;
  addTrainer: (trainer: Omit<GymTrainer, "id">) => Promise<void>;
  updateMember: (id: number, updates: Partial<GymMember>) => Promise<void>;
  updateTrainer: (id: number, updates: Partial<GymTrainer>) => Promise<void>;
  addPayment: (payment: Omit<Payment, "id">) => Promise<void>;
  updatePayment: (id: number, updates: Partial<Payment>) => Promise<void>;
  upsertWorkoutPlan: (plan: Omit<WorkoutPlan, "id"> & { id?: number }) => Promise<void>;
  upsertDietPlan: (plan: Omit<DietPlan, "id"> & { id?: number }) => Promise<void>;
  markAttendance: (record: Omit<AttendanceRecord, "id">) => Promise<void>;
  updateAttendance: (id: number, updates: Partial<AttendanceRecord>) => Promise<void>;
  addProgress: (record: Omit<ProgressRecord, "id">) => Promise<void>;
  authenticate: (identifier: string, password: string) => { user: { id: number; name: string; email: string | null; phone: string | null; role: "owner" | "trainer" | "member"; trainerId?: number | null; memberId?: number | null } } | null;
  reload: () => Promise<void>;
}

const GymDataContext = createContext<GymDataContextType>({} as GymDataContextType);

const DEFAULT_OWNER: OwnerProfile = {
  name: "Gym Owner",
  email: "owner@gym.com",
  phone: "9000000000",
  gymName: "GymPro Fitness",
  password: "owner123",
};

const defaultTrainers: GymTrainer[] = [
  { id: 1, userId: 2, name: "Alex Rivera", email: "alex@gym.com", phone: "9111111111", specialization: "Strength & Conditioning", password: "trainer123" },
  { id: 2, userId: 3, name: "Sam Chen", email: "sam@gym.com", phone: "9222222222", specialization: "Yoga & Flexibility", password: "trainer456" },
];

const defaultMembers: GymMember[] = [
  { id: 1, userId: 4, name: "Jordan Blake", email: "jordan@email.com", phone: "9333333333", trainerId: 1, trainerName: "Alex Rivera", joiningDate: "2024-01-15", status: "active", password: "member123" },
  { id: 2, userId: 5, name: "Morgan Lee", email: "morgan@email.com", phone: "9444444444", trainerId: 2, trainerName: "Sam Chen", joiningDate: "2024-02-01", status: "active", password: "member456" },
  { id: 3, userId: 6, name: "Riley Park", email: "riley@email.com", phone: "9555555555", trainerId: 1, trainerName: "Alex Rivera", joiningDate: "2024-03-10", status: "active", password: "member789" },
];

const today = new Date().toISOString().split("T")[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];

const defaultPayments: Payment[] = [
  { id: 1, memberId: 1, memberName: "Jordan Blake", amount: 2500, planMonths: 1, discount: 0, status: "paid", dueDate: "2026-04-30", paidDate: "2026-04-01" },
  { id: 2, memberId: 2, memberName: "Morgan Lee", amount: 3000, planMonths: 3, discount: 500, status: "due", dueDate: "2026-04-20", paidDate: null },
  { id: 3, memberId: 3, memberName: "Riley Park", amount: 2500, planMonths: 1, discount: 0, status: "due", dueDate: "2026-04-15", paidDate: null },
];

const defaultWorkoutPlans: WorkoutPlan[] = [
  {
    id: 1, memberId: 1, trainerId: 1, dayOfWeek: "Monday",
    exercises: [
      { name: "Bench Press", sets: "4", reps: "10", notes: "" },
      { name: "Incline Dumbbell Press", sets: "3", reps: "12", notes: "" },
      { name: "Cable Flyes", sets: "3", reps: "15", notes: "" },
    ],
    notes: "Focus on chest mind-muscle connection"
  },
  {
    id: 2, memberId: 1, trainerId: 1, dayOfWeek: "Wednesday",
    exercises: [
      { name: "Squats", sets: "5", reps: "8", notes: "" },
      { name: "Leg Press", sets: "4", reps: "12", notes: "" },
      { name: "Leg Curls", sets: "3", reps: "15", notes: "" },
    ],
    notes: "Leg day - push yourself"
  },
  {
    id: 3, memberId: 3, trainerId: 1, dayOfWeek: "Tuesday",
    exercises: [
      { name: "Pull-ups", sets: "4", reps: "8", notes: "" },
      { name: "Barbell Rows", sets: "4", reps: "10", notes: "" },
      { name: "Lat Pulldown", sets: "3", reps: "12", notes: "" },
    ],
    notes: "Back & biceps"
  },
];

const defaultDietPlans: DietPlan[] = [
  {
    id: 1, memberId: 1, trainerId: 1, dayOfWeek: "Monday",
    meals: [
      { name: "Oatmeal with berries", quantity: "1 bowl", calories: "350", notes: "Pre-workout" },
      { name: "Grilled Chicken & Rice", quantity: "200g chicken, 150g rice", calories: "550", notes: "Post-workout" },
      { name: "Greek Yogurt", quantity: "200g", calories: "150", notes: "Evening snack" },
    ]
  },
];

const defaultAttendance: AttendanceRecord[] = [
  { id: 1, memberId: 1, date: today, status: "present", markedBy: "member" },
  { id: 2, memberId: 2, date: today, status: "absent", markedBy: "owner" },
  { id: 3, memberId: 1, date: yesterday, status: "present", markedBy: "member" },
  { id: 4, memberId: 2, date: yesterday, status: "present", markedBy: "member" },
];

const defaultProgress: ProgressRecord[] = [
  { id: 1, memberId: 1, date: "2026-03-01", weight: 85.5 },
  { id: 2, memberId: 1, date: "2026-03-08", weight: 84.8 },
  { id: 3, memberId: 1, date: "2026-03-15", weight: 84.2 },
  { id: 4, memberId: 1, date: "2026-03-22", weight: 83.5 },
  { id: 5, memberId: 1, date: "2026-03-29", weight: 82.9 },
  { id: 6, memberId: 1, date: "2026-04-05", weight: 82.1 },
  { id: 7, memberId: 1, date: "2026-04-12", weight: 81.5 },
];

let nextMemberId = 4;
let nextTrainerId = 3;
let nextPaymentId = 4;
let nextWorkoutPlanId = 4;
let nextDietPlanId = 2;
let nextAttendanceId = 5;
let nextProgressId = 8;

async function loadData<T>(key: string, defaults: T[]): Promise<T[]> {
  try {
    const stored = await AsyncStorage.getItem(key);
    if (stored) return JSON.parse(stored);
    await AsyncStorage.setItem(key, JSON.stringify(defaults));
    return defaults;
  } catch {
    return defaults;
  }
}

async function saveData<T>(key: string, data: T[]): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

export function GymDataProvider({ children }: { children: React.ReactNode }) {
  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile>(DEFAULT_OWNER);
  const [members, setMembers] = useState<GymMember[]>([]);
  const [trainers, setTrainers] = useState<GymTrainer[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reload = useCallback(async () => {
    const [ownerStored, m, t, p, wp, dp, att, prog] = await Promise.all([
      AsyncStorage.getItem("gym_owner_profile"),
      loadData<GymMember>("gym_members", defaultMembers),
      loadData<GymTrainer>("gym_trainers", defaultTrainers),
      loadData<Payment>("gym_payments", defaultPayments),
      loadData<WorkoutPlan>("gym_workout_plans", defaultWorkoutPlans),
      loadData<DietPlan>("gym_diet_plans", defaultDietPlans),
      loadData<AttendanceRecord>("gym_attendance", defaultAttendance),
      loadData<ProgressRecord>("gym_progress", defaultProgress),
    ]);
    if (ownerStored) setOwnerProfile(JSON.parse(ownerStored));
    setMembers(m);
    setTrainers(t);
    setPayments(p);
    setWorkoutPlans(wp);
    setDietPlans(dp);
    setAttendance(att);
    setProgress(prog);
    if (m.length > 0) nextMemberId = Math.max(...m.map(x => x.id)) + 1;
    if (t.length > 0) nextTrainerId = Math.max(...t.map(x => x.id)) + 1;
    if (p.length > 0) nextPaymentId = Math.max(...p.map(x => x.id)) + 1;
    if (wp.length > 0) nextWorkoutPlanId = Math.max(...wp.map(x => x.id)) + 1;
    if (dp.length > 0) nextDietPlanId = Math.max(...dp.map(x => x.id)) + 1;
    if (att.length > 0) nextAttendanceId = Math.max(...att.map(x => x.id)) + 1;
    if (prog.length > 0) nextProgressId = Math.max(...prog.map(x => x.id)) + 1;
  }, []);

  useEffect(() => {
    reload().finally(() => setIsLoading(false));
  }, [reload]);

  const registerOwner = useCallback(async (profile: OwnerProfile): Promise<{ success: boolean; error?: string }> => {
    const existing = await AsyncStorage.getItem("gym_owner_profile");
    if (existing) {
      return { success: false, error: "An owner account already exists. Please sign in." };
    }
    await AsyncStorage.setItem("gym_owner_profile", JSON.stringify(profile));
    setOwnerProfile(profile);
    return { success: true };
  }, []);

  const updateOwnerProfile = useCallback(async (updates: Partial<OwnerProfile>) => {
    const updated = { ...ownerProfile, ...updates };
    await AsyncStorage.setItem("gym_owner_profile", JSON.stringify(updated));
    setOwnerProfile(updated);
  }, [ownerProfile]);

  const addMember = useCallback(async (member: Omit<GymMember, "id">) => {
    const newMember = { ...member, id: nextMemberId++ };
    const updated = [...members, newMember];
    setMembers(updated);
    await saveData("gym_members", updated);
  }, [members]);

  const addTrainer = useCallback(async (trainer: Omit<GymTrainer, "id">) => {
    const newTrainer = { ...trainer, id: nextTrainerId++ };
    const updated = [...trainers, newTrainer];
    setTrainers(updated);
    await saveData("gym_trainers", updated);
  }, [trainers]);

  const updateMember = useCallback(async (id: number, updates: Partial<GymMember>) => {
    const updated = members.map(m => m.id === id ? { ...m, ...updates } : m);
    setMembers(updated);
    await saveData("gym_members", updated);
  }, [members]);

  const updateTrainer = useCallback(async (id: number, updates: Partial<GymTrainer>) => {
    const updated = trainers.map(t => t.id === id ? { ...t, ...updates } : t);
    setTrainers(updated);
    await saveData("gym_trainers", updated);
  }, [trainers]);

  const addPayment = useCallback(async (payment: Omit<Payment, "id">) => {
    const newPayment = { ...payment, id: nextPaymentId++ };
    const updated = [...payments, newPayment];
    setPayments(updated);
    await saveData("gym_payments", updated);
  }, [payments]);

  const updatePayment = useCallback(async (id: number, updates: Partial<Payment>) => {
    const updated = payments.map(p => p.id === id ? { ...p, ...updates } : p);
    setPayments(updated);
    await saveData("gym_payments", updated);
  }, [payments]);

  const upsertWorkoutPlan = useCallback(async (plan: Omit<WorkoutPlan, "id"> & { id?: number }) => {
    let updated: WorkoutPlan[];
    if (plan.id) {
      updated = workoutPlans.map(wp => wp.id === plan.id ? { ...wp, ...plan } as WorkoutPlan : wp);
    } else {
      const newPlan = { ...plan, id: nextWorkoutPlanId++ } as WorkoutPlan;
      updated = [...workoutPlans, newPlan];
    }
    setWorkoutPlans(updated);
    await saveData("gym_workout_plans", updated);
  }, [workoutPlans]);

  const upsertDietPlan = useCallback(async (plan: Omit<DietPlan, "id"> & { id?: number }) => {
    let updated: DietPlan[];
    if (plan.id) {
      updated = dietPlans.map(dp => dp.id === plan.id ? { ...dp, ...plan } as DietPlan : dp);
    } else {
      const newPlan = { ...plan, id: nextDietPlanId++ } as DietPlan;
      updated = [...dietPlans, newPlan];
    }
    setDietPlans(updated);
    await saveData("gym_diet_plans", updated);
  }, [dietPlans]);

  const markAttendance = useCallback(async (record: Omit<AttendanceRecord, "id">) => {
    const existing = attendance.find(a => a.memberId === record.memberId && a.date === record.date);
    let updated: AttendanceRecord[];
    if (existing) {
      updated = attendance.map(a => a.id === existing.id ? { ...a, ...record } : a);
    } else {
      updated = [...attendance, { ...record, id: nextAttendanceId++ }];
    }
    setAttendance(updated);
    await saveData("gym_attendance", updated);
  }, [attendance]);

  const updateAttendance = useCallback(async (id: number, updates: Partial<AttendanceRecord>) => {
    const updated = attendance.map(a => a.id === id ? { ...a, ...updates } : a);
    setAttendance(updated);
    await saveData("gym_attendance", updated);
  }, [attendance]);

  const addProgress = useCallback(async (record: Omit<ProgressRecord, "id">) => {
    const newRecord = { ...record, id: nextProgressId++ };
    const updated = [...progress, newRecord];
    setProgress(updated);
    await saveData("gym_progress", updated);
  }, [progress]);

  const authenticate = useCallback((identifier: string, password: string) => {
    const id = identifier.trim().toLowerCase();
    const pass = password.trim();

    // Check owner (registered or default)
    const emailMatch = ownerProfile.email.toLowerCase() === id;
    const phoneMatch = ownerProfile.phone === identifier.trim();
    if ((emailMatch || phoneMatch) && pass === ownerProfile.password) {
      return { user: { id: 1, name: ownerProfile.name, email: ownerProfile.email, phone: ownerProfile.phone, role: "owner" as const } };
    }

    // Check trainers
    for (const t of trainers) {
      const em = t.email && t.email.toLowerCase() === id;
      const ph = t.phone && t.phone === identifier.trim();
      if ((em || ph) && pass === t.password) {
        return { user: { id: t.userId, name: t.name, email: t.email, phone: t.phone, role: "trainer" as const, trainerId: t.id } };
      }
    }

    // Check members
    for (const m of members) {
      const em = m.email && m.email.toLowerCase() === id;
      const ph = m.phone && m.phone === identifier.trim();
      if ((em || ph) && pass === m.password) {
        return { user: { id: m.userId, name: m.name, email: m.email, phone: m.phone, role: "member" as const, memberId: m.id } };
      }
    }

    return null;
  }, [ownerProfile, trainers, members]);

  return (
    <GymDataContext.Provider value={{
      ownerProfile, members, trainers, payments, workoutPlans, dietPlans, attendance, progress, isLoading,
      registerOwner, updateOwnerProfile,
      addMember, addTrainer, updateMember, updateTrainer,
      addPayment, updatePayment,
      upsertWorkoutPlan, upsertDietPlan,
      markAttendance, updateAttendance,
      addProgress, authenticate, reload,
    }}>
      {children}
    </GymDataContext.Provider>
  );
}

export function useGymData() {
  return useContext(GymDataContext);
}
