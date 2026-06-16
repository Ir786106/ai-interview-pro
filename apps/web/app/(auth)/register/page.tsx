"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema } from "@hireready/shared-utils";
import { z } from "zod";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/common/Navbar";

type FormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      const res = await api.post("/auth/register", data);
      setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      <Navbar />
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>Create your account</CardTitle>
            <p className="text-sm text-slate-400">Start practicing for Pakistani tech interviews</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="text-sm text-slate-300">Name</label>
                <input
                  {...register("name")}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-bg-secondary px-3 py-2 text-white"
                />
                {errors.name && <p className="text-xs text-red-400">{errors.name.message}</p>}
              </div>
              <div>
                <label className="text-sm text-slate-300">Email</label>
                <input
                  type="email"
                  {...register("email")}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-bg-secondary px-3 py-2 text-white"
                />
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>
              <div>
                <label className="text-sm text-slate-300">Password</label>
                <input
                  type="password"
                  {...register("password")}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-bg-secondary px-3 py-2 text-white"
                />
                {errors.password && <p className="text-xs text-red-400">{errors.password.message}</p>}
              </div>
              <div>
                <label className="text-sm text-slate-300">University (optional)</label>
                <input
                  {...register("university")}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-bg-secondary px-3 py-2 text-white"
                />
              </div>
              {error && <p className="text-sm text-red-400">{error}</p>}
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Account"}
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-slate-400">
              Already have an account? <Link href="/login" className="text-primary-light">Login</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
