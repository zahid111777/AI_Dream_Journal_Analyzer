"use client";
import { useState } from "react";
import { useAuthStore } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ProviderStatus, ProviderSettings } from "@/components/ProviderSettings";
import { Loader2, Save } from "lucide-react";
import api from "@/lib/api";

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = { email };
      if (newPassword) payload.password = newPassword;
      await api.put("/auth/profile", payload);
      updateUser({ email });
      setMessage("Profile updated!");
      setCurrentPassword("");
      setNewPassword("");
      setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage("Failed to update profile");
    }
    setSaving(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <Input value={user?.full_name || ""} disabled className="bg-gray-50" />
              <p className="text-xs text-muted-foreground mt-1">Name cannot be changed here</p>
            </div>
            <div>
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
            </div>
            <Separator />
            <div>
              <Label>New Password (leave blank to keep current)</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
            {message && (
              <p className={`text-sm ${message.includes("Failed") ? "text-red-600" : "text-green-600"}`}>
                {message}
              </p>
            )}
            <Button type="submit" disabled={saving} className="bg-violet-600 hover:bg-violet-700">
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">AI Provider Status</CardTitle>
        </CardHeader>
        <CardContent>
          <ProviderStatus />
        </CardContent>
      </Card>

      <ProviderSettings />
    </div>
  );
}
