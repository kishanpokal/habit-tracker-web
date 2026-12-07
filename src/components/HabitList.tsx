"use client";

import { useState } from "react";
import { useHabits } from "@/hooks/useHabits";
import { useAuth } from "@/context/AuthContext";
import { deleteHabitWithLogs } from "@/lib/deleteHabitWithLogs";
import EditHabitModal from "@/components/EditHabitModal";
import TopNav from "@/components/TopNav";
import { ArrowLeft, Trash2, Target, Calendar, Edit3, Tag } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HabitList() {
  const { habits, loading } = useHabits();
  const { user } = useAuth();
  const router = useRouter();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingHabit, setEditingHabit] = useState<any | null>(null);
  const [error, setError] = useState("");

  const handleDelete = async (habitId: string) => {
    if (!user) return;
    try {
      setDeletingId(habitId);
      setError("");
      await deleteHabitWithLogs(user.uid, habitId);
    } catch (err) {
      console.error(err);
      setError("Failed to delete habit. Check permissions.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64">
      <TopNav />

      <main className="pt-18 lg:pt-8 pb-32 lg:pb-12 px-3.5 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-xl bg-white dark:bg-[#111114] hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] border border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold font-display tracking-tight text-[#141416] dark:text-[#FAFAFA]">
                Manage Habits
              </h1>
              <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] font-normal">
                Configure targets, routines, or remove habits
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-[#E54837] dark:text-[#FF5C4A] bg-[#E54837]/10 dark:bg-[#FF5C4A]/15 px-3 py-1 rounded-full">
            {habits.length} {habits.length === 1 ? "habit" : "habits"}
          </span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-semibold">
            ⚠️ {error}
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-8 h-8 border-3 border-[#E54837]/20 border-t-[#E54837] dark:border-[#FF5C4A]/20 dark:border-t-[#FF5C4A] rounded-full animate-spin mb-3" />
            <p className="text-xs font-bold text-[#71717A]">Loading habits...</p>
          </div>
        )}

        {!loading && habits.length === 0 && (
          <div className="bg-white dark:bg-[#111114] rounded-3xl border border-[#E2DFD7] dark:border-[#24242A] p-10 text-center shadow-xs">
            <Target className="w-10 h-10 mx-auto text-[#71717A] mb-3" />
            <h3 className="text-base font-bold text-[#141416] dark:text-[#FAFAFA] mb-1">No habits yet</h3>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-xs mx-auto mb-4">
              Return to Today&apos;s Check-In to add habits or pick from templates.
            </p>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white rounded-xl text-xs font-bold shadow-md hover:brightness-105 transition-all"
            >
              Go to Today&apos;s Habits
            </button>
          </div>
        )}

        {!loading && habits.length > 0 && (
          <div className="space-y-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="group relative overflow-hidden rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] bg-white dark:bg-[#111114] shadow-xs hover:shadow-sm transition-all"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ backgroundColor: habit.color || "#E54837" }} />

                <div className="flex items-center justify-between p-4 sm:p-5 pl-5 sm:pl-6 gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: `${habit.color || "#E54837"}18`,
                        border: `1.5px solid ${habit.color || "#E54837"}40`,
                      }}
                    >
                      <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: habit.color || "#E54837" }} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-xs sm:text-sm text-[#141416] dark:text-[#FAFAFA] truncate">
                          {habit.name}
                        </h3>
                        {habit.habitType === "numeric" && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E54837]/10 text-[#E54837] dark:text-[#FF5C4A] border border-[#E54837]/20">
                            Target: {habit.targetValue} {habit.unit}
                          </span>
                        )}
                        {habit.habitType === "negative" && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D97706]/10 text-[#D97706] dark:text-[#FBBF24] border border-[#D97706]/20">
                            Quit Bad Habit
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mt-1 flex-wrap text-[11px] text-[#71717A] dark:text-[#A1A1AA] font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <strong className="text-[#141416] dark:text-[#FAFAFA]">{habit.targetDays}</strong> days/wk
                        </span>
                        {habit.timeOfDay && habit.timeOfDay !== "anytime" && (
                          <span className="capitalize font-bold text-[#52525B] dark:text-[#A1A1AA]">
                            • {habit.timeOfDay}
                          </span>
                        )}
                        {habit.category && (
                          <span className="flex items-center gap-1 text-[#D99B26] dark:text-[#F5B942] font-bold">
                            <Tag className="w-3 h-3" />
                            {habit.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                    <button
                      onClick={() => setEditingHabit(habit)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#141416] dark:text-[#FAFAFA] hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] border border-[#E2DFD7] dark:border-[#24242A] transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Edit</span>
                    </button>

                    {confirmDeleteId === habit.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDelete(habit.id)}
                          disabled={deletingId === habit.id}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-[#EA580C] hover:brightness-110 transition-colors disabled:opacity-50"
                        >
                          {deletingId === habit.id ? "..." : "Confirm"}
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 rounded-xl text-xs font-bold text-[#71717A] hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20]"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(habit.id)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#71717A] hover:text-[#EA580C] hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {editingHabit && (
        <EditHabitModal
          habit={{
            id: editingHabit.id,
            name: editingHabit.name,
            color: editingHabit.color || "#E54837",
            habitType: editingHabit.habitType,
            targetValue: editingHabit.targetValue,
            unit: editingHabit.unit,
            costPerDay: editingHabit.costPerDay,
            timeOfDay: editingHabit.timeOfDay,
            targetDays: editingHabit.targetDays || 7,
            reminderTime: editingHabit.reminderTime || null,
            notes: editingHabit.notes || "",
            category: editingHabit.category,
          }}
          onClose={() => setEditingHabit(null)}
        />
      )}
    </div>
  );
}
