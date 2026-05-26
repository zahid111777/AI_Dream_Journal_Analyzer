"use client";
import { useEffect } from "react";
import { useAuthStore } from "@/hooks/useAuth";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { RoleGuard } from "@/components/RoleGuard";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { fetchUser } = useAuthStore();

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return (
    <RoleGuard role="admin">
      <div className="flex min-h-screen bg-[#F8FAFC]">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Navbar />
          <main className="flex-1 p-4 md:p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
