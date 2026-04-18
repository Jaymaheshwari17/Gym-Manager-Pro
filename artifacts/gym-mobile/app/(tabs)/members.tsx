import { useAuth } from "@/context/AuthContext";
import OwnerMembers from "@/screens/owner/OwnerMembers";
import TrainerMembers from "@/screens/trainer/TrainerMembers";
import React from "react";

export default function MembersScreen() {
  const { user } = useAuth();
  if (user?.role === "owner") return <OwnerMembers />;
  if (user?.role === "trainer") return <TrainerMembers />;
  return null;
}
