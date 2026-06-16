"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { Navbar } from "@/components/common/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated, router]);

  if (!user) return null;

  const stats = user.stats as Record<string, number | string> | undefined;
  const subscription = user.subscription as { plan?: string; sessionsUsedThisMonth?: number } | undefined;

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">👋 Good morning, {user.name}!</h1>
          <p className="text-slate-400">
            Plan: <Badge>{subscription?.plan || "free"}</Badge>
            · Sessions this month: {subscription?.sessionsUsedThisMonth ?? 0}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-400">Total Sessions</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats?.totalSessions ?? 0}</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-400">Avg Score</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats?.avgOverallScore ?? 0}%</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-400">Best Score</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats?.bestScore ?? 0}%</p></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm text-slate-400">Skill Level</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-bold">{stats?.skillLevel ?? "Beginner"}</p></CardContent>
          </Card>
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/select">
            <Button size="lg">Start New Interview</Button>
          </Link>
          <Link href="/history">
            <Button variant="outline" size="lg">View History</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
