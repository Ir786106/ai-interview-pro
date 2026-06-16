"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Navbar } from "@/components/common/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SessionItem {
  _id: string;
  position: string;
  level: string;
  status: string;
  currentStage: string;
  createdAt: string;
  companyId?: { name: string; slug: string };
  stages?: {
    quiz?: { score?: number };
    aptitude?: { score?: number };
  };
}

export default function HistoryPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const [sessions, setSessions] = useState<SessionItem[]>([]);

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
    else api.get("/sessions/history").then((res) => setSessions(res.data.sessions)).catch(console.error);
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold">Interview History</h1>
        <div className="mt-8 space-y-4">
          {sessions.map((s) => (
            <Card key={s._id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>{s.companyId?.name || "Company"} — {s.position}</CardTitle>
                  <Badge>{s.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-400">
                  Level: {s.level} · Stage: {s.currentStage} ·{" "}
                  {new Date(s.createdAt).toLocaleDateString("en-PK")}
                </p>
                {s.stages?.quiz?.score !== undefined && (
                  <p className="mt-2 text-sm">Quiz score: {s.stages.quiz.score}%</p>
                )}
                {s.stages?.aptitude?.score !== undefined && (
                  <p className="text-sm">Aptitude: {s.stages.aptitude.score}%</p>
                )}
                {s.currentStage === "quiz" && (
                  <Link href={`/quiz/${s._id}`} className="mt-2 text-sm text-primary-light hover:underline">
                    Continue quiz →
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
          {sessions.length === 0 && (
            <p className="text-slate-400">No sessions yet. <Link href="/select" className="text-primary-light">Start one</Link></p>
          )}
        </div>
      </main>
    </div>
  );
}
