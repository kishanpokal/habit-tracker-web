"use client";

import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import TopNav from "@/components/TopNav";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useToast } from "@/components/Toast";
import {
  Target,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  TrendingUp,
  Award,
  Calendar,
} from "lucide-react";

type Goal = {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  category: string;
  milestones: { text: string; done: boolean }[];
  completed: boolean;
  createdAt: any;
};

const GOAL_CATEGORIES = [
  { key: "health", label: "🏋️ Health", color: "from-[#E54837] to-[#D99B26]" },
  { key: "career", label: "💼 Career", color: "from-[#D97706] to-[#F59E0B]" },
  { key: "learning", label: "📚 Learning", color: "from-[#D99B26] to-[#C93A2B]" },
  { key: "fitness", label: "🏃 Fitness", color: "from-[#E54837] to-[#E54837]" },
  { key: "finance", label: "💰 Finance", color: "from-[#CA8A04] to-[#D97706]" },
  { key: "personal", label: "🌟 Personal", color: "from-[#C93A2B] to-[#D99B26]" },
];

export default function GoalsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newCategory, setNewCategory] = useState("personal");
  const [newMilestones, setNewMilestones] = useState<string[]>([""]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users", user.uid, "goals"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setGoals(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Goal)));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  const handleAdd = async () => {
    if (!user || !newTitle.trim()) return;
    try {
      await addDoc(collection(db, "users", user.uid, "goals"), {
        title: newTitle.trim(),
        description: newDesc.trim(),
        targetDate: newDate,
        category: newCategory,
        milestones: newMilestones.filter((m) => m.trim()).map((m) => ({ text: m.trim(), done: false })),
        completed: false,
        createdAt: serverTimestamp(),
      });
      setNewTitle("");
      setNewDesc("");
      setNewDate("");
      setNewMilestones([""]);
      setShowAdd(false);
      addToast("success", "Goal created successfully!");
    } catch {
      addToast("error", "Failed to create goal");
    }
  };

  const toggleMilestone = async (goalId: string, idx: number) => {
    if (!user) return;
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;
    const updated = [...goal.milestones];
    updated[idx] = { ...updated[idx], done: !updated[idx].done };
    const allDone = updated.length > 0 && updated.every((m) => m.done);
    await updateDoc(doc(db, "users", user.uid, "goals", goalId), { milestones: updated, completed: allDone });
    if (allDone) addToast("success", `🎉 Goal "${goal.title}" completed!`);
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, "users", user.uid, "goals", id));
    addToast("info", "Goal removed");
  };

  const filtered =
    filter === "all"
      ? goals
      : filter === "active"
      ? goals.filter((g) => !g.completed)
      : filter === "done"
      ? goals.filter((g) => g.completed)
      : goals.filter((g) => g.category === filter);

  const activeCount = goals.filter((g) => !g.completed).length;
  const doneCount = goals.filter((g) => g.completed).length;

  if (!user || loading) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] flex items-center justify-center">
        <div className="w-9 h-9 border-3 border-[#E54837]/20 border-t-[#E54837] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] text-[#141416] dark:text-[#FAFAFA] lg:pl-64">
      <TopNav />
      <main className="pt-18 lg:pt-8 pb-32 lg:pb-12 px-3.5 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-6">
        <div className="bg-gradient-to-r from-[#E54837] via-[#C93A2B] to-[#D99B26] rounded-2xl sm:rounded-3xl p-6 sm:p-7 text-white relative overflow-hidden shadow-lg shadow-black/15">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white">
                  Milestone Goals
                </h1>
              </div>
              <p className="text-white/90 text-xs sm:text-sm font-medium font-numeric">
                {activeCount} active targets · {doneCount} completed
              </p>
            </div>
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>New Goal</span>
            </button>
          </div>
        </div>

        {showAdd && (
          <div className="bg-white dark:bg-[#111114] rounded-2xl border border-[#E2DFD7] dark:border-[#24242A] p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold font-display text-[#141416] dark:text-[#FAFAFA]">Define Goal</h3>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="What do you want to accomplish?"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-4 py-2.5 text-xs sm:text-sm font-bold outline-none focus:border-[#E54837] text-[#141416] dark:text-[#FAFAFA]"
            />
            <textarea
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Why is this meaningful to you?"
              className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-4 py-2.5 text-xs sm:text-sm outline-none focus:border-[#E54837] resize-none min-h-[60px] text-[#141416] dark:text-[#FAFAFA]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-1 block">
                  Target Date
                </label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3 py-2 text-xs outline-none text-[#141416] dark:text-[#FAFAFA]"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-1 block">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3 py-2 text-xs outline-none font-bold text-[#141416] dark:text-[#FAFAFA]"
                >
                  {GOAL_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-[#71717A] uppercase tracking-wider mb-1.5 block">
                Milestones
              </label>
              {newMilestones.map((m, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    value={m}
                    onChange={(e) => {
                      const u = [...newMilestones];
                      u[i] = e.target.value;
                      setNewMilestones(u);
                    }}
                    placeholder={`Milestone ${i + 1}`}
                    className="flex-1 rounded-xl border border-[#E2DFD7] dark:border-[#24242A] bg-[#F5F4F0] dark:bg-[#09090B] px-3 py-2 text-xs outline-none text-[#141416] dark:text-[#FAFAFA]"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => setNewMilestones([...newMilestones, ""])}
                className="text-xs text-[#E54837] dark:text-[#FF5C4A] font-bold hover:underline"
              >
                + Add another milestone
              </button>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleAdd}
                className="flex-1 py-2.5 bg-gradient-to-r from-[#E54837] to-[#D99B26] hover:brightness-105 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-[0.99]"
              >
                Create Goal
              </button>
              <button
                onClick={() => setShowAdd(false)}
                className="px-4 py-2.5 border border-[#E2DFD7] dark:border-[#24242A] rounded-xl text-xs font-bold hover:bg-[#ECEAE4] dark:hover:bg-[#1A1A20]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { key: "all", label: `All (${goals.length})` },
            { key: "active", label: `Active (${activeCount})` },
            { key: "done", label: `Completed (${doneCount})` },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filter === f.key
                  ? "bg-gradient-to-r from-[#E54837] to-[#D99B26] text-white shadow-xs"
                  : "bg-white dark:bg-[#111114] border border-[#E2DFD7] dark:border-[#24242A] text-[#52525B] dark:text-[#A1A1AA]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-14 bg-white dark:bg-[#111114] rounded-3xl border border-[#E2DFD7] dark:border-[#24242A] p-8 shadow-xs">
            <Target className="w-10 h-10 mx-auto text-[#71717A] mb-3" />
            <h3 className="text-base font-bold text-[#141416] dark:text-[#FAFAFA] mb-1">No goals found</h3>
            <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] max-w-xs mx-auto">
              Break your bigger aspirations into simple milestones.
            </p>
          </div>
        )}

        <div className="space-y-3.5">
          {filtered.map((goal) => {
            const cat = GOAL_CATEGORIES.find((c) => c.key === goal.category);
            const totalM = goal.milestones?.length || 0;
            const doneM = goal.milestones?.filter((m) => m.done).length || 0;
            const progress = totalM > 0 ? Math.round((doneM / totalM) * 100) : 0;
            const daysLeft = goal.targetDate
              ? Math.ceil((new Date(goal.targetDate + "T00:00:00").getTime() - Date.now()) / 86400000)
              : null;

            return (
              <div
                key={goal.id}
                className={`bg-white dark:bg-[#111114] rounded-2xl border shadow-xs transition-all p-5 ${
                  goal.completed
                    ? "border-[#E54837]/40 bg-[#E54837]/[0.04]"
                    : "border-[#E2DFD7] dark:border-[#24242A]"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {goal.completed ? (
                        <Award className="w-4 h-4 text-[#D97706] dark:text-[#FBBF24] flex-shrink-0" />
                      ) : (
                        <TrendingUp className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A] flex-shrink-0" />
                      )}
                      <h3
                        className={`text-sm sm:text-base font-bold ${
                          goal.completed ? "line-through text-[#71717A]" : "text-[#141416] dark:text-[#FAFAFA]"
                        }`}
                      >
                        {goal.title}
                      </h3>
                    </div>
                    {goal.description && <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] mt-0.5">{goal.description}</p>}
                    <div className="flex items-center gap-2 mt-2.5">
                      {cat && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA]">
                          {cat.label}
                        </span>
                      )}
                      {daysLeft !== null && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                            daysLeft < 0
                              ? "bg-[#EA580C]/15 text-[#EA580C]"
                              : daysLeft <= 7
                              ? "bg-[#D97706]/15 text-[#D97706] dark:text-[#FBBF24]"
                              : "bg-[#ECEAE4] dark:bg-[#1A1A20] text-[#52525B] dark:text-[#A1A1AA]"
                          }`}
                        >
                          <Calendar className="w-3 h-3" />
                          {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteGoal(goal.id)}
                    className="text-[#71717A] hover:text-[#EA580C] transition-colors p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {totalM > 0 && (
                  <div className="mb-3">
                    <div className="flex justify-between text-[10px] font-bold text-[#71717A] mb-1">
                      <span>{doneM}/{totalM} milestones reached</span>
                      <span className="text-[#E54837] dark:text-[#FF5C4A] font-black">{progress}%</span>
                    </div>
                    <div className="h-2 bg-[#ECEAE4] dark:bg-[#09090B] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-[#E54837] to-[#D99B26]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {goal.milestones?.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {goal.milestones.map((m, i) => (
                      <button
                        key={i}
                        onClick={() => toggleMilestone(goal.id, i)}
                        className="w-full flex items-center gap-2.5 text-left p-2 rounded-xl hover:bg-[#F5F4F0] dark:hover:bg-[#1A1A20] transition-colors group"
                      >
                        {m.done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#E54837] dark:text-[#FF5C4A] flex-shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#D4D4D8] dark:text-[#383842] group-hover:text-[#E54837] flex-shrink-0 transition-colors" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            m.done ? "line-through text-[#71717A]" : "text-[#141416] dark:text-[#FAFAFA]"
                          }`}
                        >
                          {m.text}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
