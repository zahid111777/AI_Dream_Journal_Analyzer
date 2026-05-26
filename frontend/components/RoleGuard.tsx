"use client";
import { useAuthStore } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function RoleGuard({ children, role }: { children: React.ReactNode; role?: string }) {
  const { user, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
    if (!isLoading && user && role && user.role !== role) {
      router.push("/dashboard");
    }
  }, [user, isLoading, role, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;
  if (role && user.role !== role) return null;

  return <>{children}</>;
}
