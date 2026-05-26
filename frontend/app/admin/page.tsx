"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Moon, BarChart3, Shield } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const [stats, setStats] = useState({ users: 0, dreams: 0, analyses: 0 });

  useEffect(() => {
    api.get("/admin/stats").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="w-6 h-6 text-red-600" />
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <Users className="w-10 h-10 text-violet-600" />
            <div>
              <p className="text-2xl font-bold">{stats.users}</p>
              <p className="text-sm text-muted-foreground">Total Users</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <Moon className="w-10 h-10 text-indigo-600" />
            <div>
              <p className="text-2xl font-bold">{stats.dreams}</p>
              <p className="text-sm text-muted-foreground">Total Dreams</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <BarChart3 className="w-10 h-10 text-amber-600" />
            <div>
              <p className="text-2xl font-bold">{stats.analyses}</p>
              <p className="text-sm text-muted-foreground">AI Analyses</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Link href="/admin/users" className="block">
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-6 flex items-center gap-4">
            <Users className="w-6 h-6 text-violet-600" />
            <div>
              <p className="font-semibold">Manage Users</p>
              <p className="text-sm text-muted-foreground">View, edit, and manage user accounts</p>
            </div>
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
