import Link from "next/link";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SUBSCRIPTION_PLANS, formatPKR } from "@hireready/shared-utils";
import { Zap, Target, Eye, Code, Bot, BarChart3 } from "lucide-react";

const features = [
  { icon: Zap, title: "Adaptive AI Questions", desc: "Questions adapt to your skill level in real-time" },
  { icon: Target, title: "Company-Specific", desc: "Tailored for Systems Limited, i2c, Arbisoft & 50+ more" },
  { icon: Eye, title: "Real Monitoring", desc: "Eye contact, confidence & anti-cheat detection" },
  { icon: Code, title: "VS Code Editor", desc: "Monaco editor with test case runner" },
  { icon: Bot, title: "AI Interviewer", desc: "Alex — your AI interviewer with voice support" },
  { icon: BarChart3, title: "Deep Analytics", desc: "Radar charts, skill heatmaps & improvement plans" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
          <div className="absolute inset-0 bg-gradient-hero opacity-10" />
          <div className="relative mx-auto max-w-4xl text-center">
            <Badge className="mb-6">Pakistan&apos;s #1 AI Interview Platform</Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              <span className="bg-gradient-hero bg-clip-text text-transparent">
                Train Like You&apos;re Already Hired
              </span>
            </h1>
            <p className="mt-6 text-lg text-slate-400 sm:text-xl">
              Practice real interviews for Systems Limited, i2c, Arbisoft, Motive and 50+ more Pakistani companies.
              AI-powered, free to start.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">Start Free Practice</Button>
              </Link>
              <Link href="/select">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">Browse Companies</Button>
              </Link>
            </div>
            <p className="mt-8 text-sm text-slate-500">
              10,000+ mock interviews · 95% say it helped · 50+ companies
            </p>
          </div>
        </section>

        <section id="features" className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-center text-3xl font-bold">Built for Pakistani Developers</h2>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <Card key={f.title}>
                  <CardHeader>
                    <f.icon className="h-8 w-8 text-accent" />
                    <CardTitle className="mt-2">{f.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-400">{f.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-3xl font-bold">Simple Pricing (PKR)</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {(["free", "pro", "enterprise"] as const).map((plan) => (
                <Card key={plan} className={plan === "pro" ? "border-primary" : ""}>
                  <CardHeader>
                    <CardTitle className="capitalize">{plan}</CardTitle>
                    <p className="text-2xl font-bold text-white">
                      {SUBSCRIPTION_PLANS[plan].price === 0
                        ? "Free"
                        : formatPKR(SUBSCRIPTION_PLANS[plan].price)}
                      {SUBSCRIPTION_PLANS[plan].price > 0 && <span className="text-sm text-slate-400">/mo</span>}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-slate-400">
                      <li>
                        {SUBSCRIPTION_PLANS[plan].limits.sessionsPerMonth === -1
                          ? "Unlimited sessions"
                          : `${SUBSCRIPTION_PLANS[plan].limits.sessionsPerMonth} sessions/month`}
                      </li>
                      <li>
                        Stages:{" "}
                        {Array.isArray(SUBSCRIPTION_PLANS[plan].limits.stages)
                          ? SUBSCRIPTION_PLANS[plan].limits.stages.join(", ")
                          : "All stages"}
                      </li>
                    </ul>
                    <Link href="/register" className="mt-6 block">
                      <Button variant={plan === "pro" ? "default" : "outline"} className="w-full">
                        Get Started
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
