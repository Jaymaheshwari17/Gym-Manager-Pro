import { useAuth } from "@/context/AuthContext";
import OwnerPlans from "@/screens/owner/OwnerPlans";
import TrainerPlans from "@/screens/trainer/TrainerPlans";
import MemberPlans from "@/screens/member/MemberPlans";
import React from "react";

export default function PlansScreen() {
  const { user } = useAuth();
  if (user?.role === "owner") return <OwnerPlans />;
  if (user?.role === "trainer") return <TrainerPlans />;
  if (user?.role === "member") return <MemberPlans />;
  return null;
}
