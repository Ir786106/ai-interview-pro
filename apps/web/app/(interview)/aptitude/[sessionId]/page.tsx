"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { QuizCard } from "@/components/interview/QuizCard";
import { TimerRing } from "@/components/interview/TimerRing";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Question {
  id: string;
  question: string;
  options: Record<string, string>;
  correct: string;
  explanation: string;
  questionType?: string;
  difficulty: string;
}

export default function AptitudePage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const sessionId = params.sessionId;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(120);

  useEffect(() => {
    api.post("/aptitude/generate", { sessionId })
      .then((res) => setQuestions(res.data.questions))
      .catch((err) => {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 403) alert("Aptitude test requires Pro subscription");
        router.push("/select");
      })
      .finally(() => setLoading(false));
  }, [sessionId, router]);

  useEffect(() => {
    if (feedback || score !== null) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 120 : t - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [current, feedback, score]);

  const submitAnswer = async (answer: string) => {
    if (feedback) return;
    setSelected(answer);
    try {
      const res = await api.post("/aptitude/answer", {
        sessionId,
        questionId: questions[current].id,
        answer,
        timeTakenMs: (120 - timeLeft) * 1000,
      });
      setFeedback({ correct: res.data.correct, explanation: res.data.explanation });
    } catch {
      setFeedback({ correct: false, explanation: "Failed to submit" });
    }
  };

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
      setSelected(null);
      setFeedback(null);
      setTimeLeft(120);
    } else {
      api.get(`/aptitude/${sessionId}/results`).then((res) => setScore(res.data.score));
    }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-bg-primary text-slate-400">Loading aptitude test...</div>;

  if (score !== null) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-4">
        <h1 className="text-4xl font-bold">Aptitude Complete!</h1>
        <p className="mt-4 text-6xl font-bold text-accent">{score}%</p>
        <Button className="mt-8" onClick={() => router.push(`/quiz/${sessionId}`)}>Continue to Technical Quiz →</Button>
      </div>
    );
  }

  const q = questions[current];
  if (!q) return null;

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="border-b border-white/10 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Badge variant="success">Aptitude Test</Badge>
          <span className="text-sm text-slate-400">{current + 1} / {questions.length}</span>
          <TimerRing seconds={timeLeft} total={120} />
        </div>
      </div>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {q.questionType && <Badge className="mb-4">{q.questionType}</Badge>}
        <QuizCard question={q} selected={selected} feedback={feedback} onSelect={submitAnswer} />
        {feedback && (
          <div className="mt-6 flex justify-end">
            <Button onClick={handleNext}>
              {current < questions.length - 1 ? "Next Question →" : "See Results"}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
