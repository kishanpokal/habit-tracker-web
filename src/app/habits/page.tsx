import type { Metadata } from "next";
import HabitList from "@/components/HabitList";

export const metadata: Metadata = {
  title: "Manage Habits",
  description: "Configure targets, tracking engines, routine blocks, and categories across your Ritualis habit ledger.",
};

export default function HabitsPage() {
  return <HabitList />;
}
