import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface QuizCardProps {
  question: {
    question: string;
    options: Record<string, string>;
    correct?: string;
    topic?: string;
    difficulty: string;
    companyRelevance?: string;
  };
  selected: string | null;
  feedback: { correct: boolean; explanation: string } | null;
  onSelect: (answer: string) => void;
}

export function QuizCard({ question, selected, feedback, onSelect }: QuizCardProps) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Badge>{question.difficulty}</Badge>
        {question.topic && <Badge variant="success">{question.topic}</Badge>}
      </div>
      {question.companyRelevance && (
        <p className="mb-4 text-sm text-slate-500">{question.companyRelevance}</p>
      )}
      <h2 className="text-xl font-semibold leading-relaxed text-white sm:text-2xl">
        {question.question}
      </h2>
      <div className="mt-8 space-y-3">
        {Object.entries(question.options).map(([key, value]) => {
          const isSelected = selected === key;
          const isCorrectOption = question.correct === key;
          let variant = "border-white/10 bg-surface hover:border-primary/50";
          if (feedback) {
            if (isCorrectOption) variant = "border-emerald-500 bg-emerald-500/10";
            else if (isSelected && !feedback.correct) variant = "border-red-500 bg-red-500/10";
          } else if (isSelected) variant = "border-primary bg-primary/10";

          return (
            <button
              key={key}
              type="button"
              disabled={Boolean(feedback)}
              onClick={() => onSelect(key)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-4 text-left transition",
                variant
              )}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 font-medium">
                {key}
              </span>
              <span className="text-slate-200">{value}</span>
            </button>
          );
        })}
      </div>
      {feedback && (
        <div
          className={cn(
            "mt-6 rounded-xl border p-4",
            feedback.correct ? "border-emerald-500/30 bg-emerald-500/10" : "border-red-500/30 bg-red-500/10"
          )}
        >
          <p className="font-medium">{feedback.correct ? "✓ Correct!" : "✗ Incorrect"}</p>
          <p className="mt-2 text-sm text-slate-300">{feedback.explanation}</p>
        </div>
      )}
    </div>
  );
}
