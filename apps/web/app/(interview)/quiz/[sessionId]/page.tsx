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
  topic?: string;
  difficulty: string;
  companyRelevance?: string;
}

export default function QuizPage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const sessionId = params.sessionId;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation: string } | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(45);

  useEffect(() => {
    api.post("/quiz/generate", { sessionId, count: 10 })
      .then((res) => setQuestions(res.data.questions))
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [sessionId, router]);

  useEffect(() => {
    if (feedback || score !== null) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [current, feedback, score]);

  useEffect(() => {
    if (timeLeft === 0 && !feedback && questions[current]) {
      setFeedback({ correct: false, explanation: "Time expired — no answer submitted." });
    }
  }, [timeLeft, feedback, current, questions]);

  const submitAnswer = async (answer: string) => {
    if (feedback) return;
    setSelected(answer);
    const start = Date.now();
    try {
      const res = await api.post("/quiz/answer", {
        sessionId,
        questionId: questions[current].id,
        answer,
        timeTakenMs: Date.now() - start + (45 - timeLeft) * 1000,
      });
      setFeedback({ correct: res.data.correct, explanation: res.data.explanation });
    } catch {
      setFeedback({ correct: false, explanation: "Failed to submit answer" });
    }
  };

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
      setSelected(null);
      setFeedback(null);
      setTimeLeft(45);
    } else {
      api.get(`/quiz/${sessionId}/results`).then((res) => setScore(res.data.score));
    }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-bg-primary text-slate-400">Loading quiz...</div>;

  if (score !== null) {
    const handleContinue = async () => {
      try {
        await api.patch(`/sessions/${sessionId}/advance`);
        router.push(`/written/${sessionId}`);
      } catch (err) {
        console.error(err);
        router.push(`/written/${sessionId}`);
      }
    };

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bg-primary px-4 text-center">
        <h1 className="text-4xl font-bold">Quiz Complete!</h1>
        <p className="mt-4 text-6xl font-bold text-primary">{score}%</p>
        <p className="mt-2 text-slate-400">Excellent progress. Now prepare for your written technical assessment.</p>
        <Button className="mt-8" onClick={handleContinue}>Continue to Written Stage →</Button>
      </div>
    );
  }

  const q = questions[current];
  if (!q) return null;

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="border-b border-white/10 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Badge>Technical Quiz</Badge>
          <span className="text-sm text-slate-400">{current + 1} / {questions.length}</span>
          <TimerRing seconds={timeLeft} total={45} />
        </div>
      </div>
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <QuizCard
          question={q}
          selected={selected}
          feedback={feedback}
          onSelect={submitAnswer}
        />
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
