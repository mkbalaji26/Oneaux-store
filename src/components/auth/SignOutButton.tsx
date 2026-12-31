"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { Button } from "@/components/ui/Button";

export function SignOutButton() {
  const router = useRouter();
  const { logout } = useAuth();

  async function handleSignOut() {
    await logout();
    router.push("/");
    router.refresh();
  }

  return (
    <Button variant="outline" size="md" onClick={handleSignOut}>
      <LogOut className="h-4 w-4" />
      Sign Out
    </Button>
  );
}
