import { useAuth } from "@/context/AuthContext";
import OwnerAttendance from "@/screens/owner/OwnerAttendance";
import TrainerAttendance from "@/screens/trainer/TrainerAttendance";
import MemberAttendance from "@/screens/member/MemberAttendance";
import React from "react";

export default function AttendanceScreen() {
  const { user } = useAuth();
  if (user?.role === "owner") return <OwnerAttendance />;
  if (user?.role === "trainer") return <TrainerAttendance />;
  if (user?.role === "member") return <MemberAttendance />;
  return null;
}
