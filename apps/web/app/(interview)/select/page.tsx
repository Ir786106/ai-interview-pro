"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Navbar } from "@/components/common/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Company {
  _id: string;
  name: string;
  slug: string;
  city: string[];
  type: string;
  tier: number;
  techStack: string[];
  difficulty: string;
  positions: string[];
  salaryRange?: { junior?: string; mid?: string };
}

export default function SelectCompanyPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Company | null>(null);
  const [position, setPosition] = useState("");
  const [level, setLevel] = useState<"junior" | "mid" | "senior">("junior");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/companies").then((res) => setCompanies(res.data.companies)).catch(console.error);
  }, []);

  const filtered = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.techStack.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const startInterview = async () => {
    if (!selected || !position) return;
    setLoading(true);
    try {
      const res = await api.post("/sessions/start", {
        companyId: selected._id,
        position,
        level,
      });
      const session = res.data.session;
      const stage = session.currentStage;
      if (stage === "aptitude") router.push(`/aptitude/${session._id}`);
      else router.push(`/quiz/${session._id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to start session. Please login and try again.");
      if (!isAuthenticated) router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold">Choose Your Target Company</h1>
        <p className="mt-2 text-slate-400">Showing {filtered.length} Pakistani tech companies</p>

        <input
          type="search"
          placeholder="Search companies or tech stack..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mt-6 w-full max-w-md rounded-lg border border-white/10 bg-bg-secondary px-4 py-2 text-white"
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((company) => (
            <Card
              key={company._id}
              className={`cursor-pointer transition hover:border-primary/50 ${selected?._id === company._id ? "border-primary" : ""}`}
              onClick={() => {
                setSelected(company);
                setPosition(company.positions?.[0] || "Software Engineer");
              }}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle>{company.name}</CardTitle>
                  <Badge variant={company.difficulty.includes("hard") ? "warning" : "default"}>
                    {company.difficulty}
                  </Badge>
                </div>
                <p className="text-sm text-slate-400">{company.type}</p>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {company.city.slice(0, 2).map((c) => (
                    <Badge key={c} className="text-xs">{c}</Badge>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {company.techStack.slice(0, 4).map((t) => (
                    <span key={t} className="text-xs text-slate-500">{t}</span>
                  ))}
                </div>
                {company.salaryRange?.junior && (
                  <p className="mt-2 text-xs text-slate-500">Junior: PKR {company.salaryRange.junior}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {selected && (
          <Card className="mt-8 border-primary/50">
            <CardHeader>
              <CardTitle>Start Interview at {selected.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-slate-300">Position</label>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-bg-secondary px-3 py-2 text-white"
                >
                  {selected.positions?.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  )) || <option value="Software Engineer">Software Engineer</option>}
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-300">Experience Level</label>
                <div className="mt-2 flex gap-2">
                  {(["junior", "mid", "senior"] as const).map((l) => (
                    <Button
                      key={l}
                      variant={level === l ? "default" : "outline"}
                      size="sm"
                      onClick={() => setLevel(l)}
                    >
                      {l}
                    </Button>
                  ))}
                </div>
              </div>
              <p className="text-sm text-slate-400">Estimated time: ~90 minutes for all 5 stages</p>
              <div className="flex gap-3">
                <Button onClick={startInterview} disabled={loading}>
                  {loading ? "Starting..." : "Start Interview"}
                </Button>
                {!isAuthenticated && (
                  <Link href="/login"><Button variant="outline">Login Required</Button></Link>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
