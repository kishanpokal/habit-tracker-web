"use client";

import { useAuth } from "@/context/AuthContext";
import LandingPage from "@/app/landing/page";

export default function RootEntryPage() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F4F0] dark:bg-[#09090B] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#E54837]/25 border-t-[#E54837] dark:border-[#FF5C4A]/25 dark:border-t-[#FF5C4A] rounded-full animate-spin" />
      </div>
    );
  }

  return <LandingPage />;
}
