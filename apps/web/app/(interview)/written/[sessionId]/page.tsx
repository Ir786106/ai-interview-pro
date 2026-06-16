"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Navbar } from "@/components/common/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Editor from "@monaco-editor/react";
import { Code, BookOpen, User, CircleCheck as CheckCircle2, Circle as XCircle, CircleAlert as AlertCircle, Play, Send } from "lucide-react";

interface CodingProblem {
  problemId: string;
  title: string;
  description: string;
  constraints: string[];
  starterCode: Record<string, string>;
  testCases: Array<{ input: string; output: string; isHidden: boolean }>;
}

interface ConceptQuestion {
  questionId: string;
  question: string;
  topic: string;
}

interface BehavioralQuestion {
  questionId: string;
  question: string;
  topic: string;
}

export default function WrittenStagePage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const sessionId = params.sessionId;

  const [loading, setLoading] = useState(true);
  const [substage, setSubstage] = useState<"coding" | "concepts" | "behavioral">("coding");

  // Questions from API
  const [codingProblems, setCodingProblems] = useState<CodingProblem[]>([]);
  const [conceptQuestions, setConceptQuestions] = useState<ConceptQuestion[]>([]);
  const [behavioralQuestions, setBehavioralQuestions] = useState<BehavioralQuestion[]>([]);

  // Selection states
  const [selectedCodeIdx, setSelectedCodeIdx] = useState(0);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");

  // Answers state
  const [conceptAnswers, setConceptAnswers] = useState<Record<string, string>>({});
  const [behavioralAnswers, setBehavioralAnswers] = useState<Record<string, string>>({});

  // Submissions and evaluation results state
  const [runningTest, setRunningTest] = useState(false);
  const [submittingAnswer, setSubmittingAnswer] = useState<Record<string, boolean>>({});
  const [codeEvaluations, setCodeEvaluations] = useState<Record<string, { testResults: any[]; aiEvaluation: any }>>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<Record<string, boolean>>({});
  const [finishing, setFinishing] = useState(false);

  useEffect(() => {
    api.post("/written/generate", { sessionId })
      .then((res) => {
        setCodingProblems(res.data.codingProblems);
        setConceptQuestions(res.data.conceptAnswers);
        setBehavioralQuestions(res.data.behavioralAnswers);
        
        // Initialize starter code
        if (res.data.codingProblems.length > 0) {
          const starter = res.data.codingProblems[0].starterCode?.javascript || "";
          setCode(starter);
        }
      })
      .catch((err) => {
        console.error(err);
        router.push("/select");
      })
      .finally(() => setLoading(false));
  }, [sessionId, router]);

  // Load starter code when language or selected problem changes
  useEffect(() => {
    if (codingProblems[selectedCodeIdx]) {
      const p = codingProblems[selectedCodeIdx];
      const starter = p.starterCode?.[language] || p.starterCode?.javascript || "";
      setCode(starter);
    }
  }, [selectedCodeIdx, language, codingProblems]);

  const activeProblem = codingProblems[selectedCodeIdx];

  const handleRunTests = async () => {
    if (!activeProblem || runningTest) return;
    setRunningTest(true);
    try {
      const res = await api.post("/written/submit-code", {
        sessionId,
        problemId: activeProblem.problemId,
        language,
        code,
        timeTakenSecs: 180, // rough estimate/mock value
      });
      setCodeEvaluations({
        ...codeEvaluations,
        [activeProblem.problemId]: res.data
      });
    } catch (err) {
      console.error(err);
      alert("Failed to submit and test code.");
    } finally {
      setRunningTest(false);
    }
  };

  const handleSubmitShortAnswer = async (questionId: string, type: "concept" | "behavioral") => {
    const answerText = type === "concept" ? conceptAnswers[questionId] : behavioralAnswers[questionId];
    if (!answerText || answerText.trim().length < 10) {
      alert("Please provide a more detailed answer (at least 10 characters).");
      return;
    }

    setSubmittingAnswer(prev => ({ ...prev, [questionId]: true }));
    try {
      await api.post("/written/submit-answer", {
        sessionId,
        questionId,
        type,
        answer: answerText
      });
      setSubmittedAnswers(prev => ({ ...prev, [questionId]: true }));
    } catch (err) {
      console.error(err);
      alert("Failed to submit answer.");
    } finally {
      setSubmittingAnswer(prev => ({ ...prev, [questionId]: false }));
    }
  };

  const handleFinishWritten = async () => {
    // Check if we have completed items
    const totalConcepts = conceptQuestions.length;
    const submittedConceptsCount = conceptQuestions.filter(q => submittedAnswers[q.questionId]).length;
    const totalBehavioral = behavioralQuestions.length;
    const submittedBehavioralCount = behavioralQuestions.filter(q => submittedAnswers[q.questionId]).length;
    const evaluatedCodeCount = Object.keys(codeEvaluations).length;

    if (evaluatedCodeCount < codingProblems.length || submittedConceptsCount < totalConcepts || submittedBehavioralCount < totalBehavioral) {
      const confirm = window.confirm("You have not completed all code problems or questions. Are you sure you want to finish the written stage?");
      if (!confirm) return;
    }

    setFinishing(true);
    try {
      await api.post("/written/finish", { sessionId });
      router.push(`/video/${sessionId}`);
    } catch (err) {
      console.error(err);
      alert("Failed to complete written stage.");
    } finally {
      setFinishing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-bg-primary">
        <Navbar />
        <div className="flex flex-1 items-center justify-center text-slate-400">
          <div className="text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto"></div>
            Loading Written Technical Assessment...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary text-slate-100 flex flex-col">
      <Navbar />
      
      {/* Substage Navigation Header */}
      <div className="border-b border-white/10 bg-bg-secondary/50 backdrop-blur px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Badge variant="outline" className="border-primary text-primary">Stage 2: Written Technical</Badge>
            <h1 className="text-xl font-bold mt-1">HireReady Written Evaluation</h1>
          </div>
          <div className="flex bg-surface rounded-lg p-1 border border-white/5 self-start sm:self-auto">
            <button
              onClick={() => setSubstage("coding")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition ${substage === "coding" ? "bg-primary text-white" : "text-slate-400 hover:text-white"}`}
            >
              <Code className="h-4 w-4" />
              Coding (2A)
            </button>
            <button
              onClick={() => setSubstage("concepts")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition ${substage === "concepts" ? "bg-primary text-white" : "text-slate-400 hover:text-white"}`}
            >
              <BookOpen className="h-4 w-4" />
              Concepts (2B)
            </button>
            <button
              onClick={() => setSubstage("behavioral")}
              className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm transition ${substage === "behavioral" ? "bg-primary text-white" : "text-slate-400 hover:text-white"}`}
            >
              <User className="h-4 w-4" />
              HR Written (2C)
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6">
        
        {/* SUBSTAGE 2A: CODING PROBLEMS */}
        {substage === "coding" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Sidebar Problems List */}
            <div className="lg:col-span-3 space-y-3">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Coding Problems</h2>
              {codingProblems.map((prob, idx) => {
                const evaluated = Boolean(codeEvaluations[prob.problemId]);
                const score = codeEvaluations[prob.problemId]?.aiEvaluation?.overallScore;
                return (
                  <Card
                    key={prob.problemId}
                    onClick={() => setSelectedCodeIdx(idx)}
                    className={`cursor-pointer border-white/5 transition hover:border-primary/40 ${selectedCodeIdx === idx ? "border-primary/80 bg-surface-hover" : "bg-surface"}`}
                  >
                    <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
                      <div>
                        <CardTitle className="text-sm font-semibold">{prob.title}</CardTitle>
                        <CardDescription className="text-xs mt-0.5">Problem {idx + 1}</CardDescription>
                      </div>
                      {evaluated ? (
                        <Badge variant="default" className="bg-green-500/20 text-green-400 font-mono text-xs">
                          {score}%
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-slate-400 border-white/10 text-xs">
                          Pending
                        </Badge>
                      )}
                    </CardHeader>
                  </Card>
                );
              })}

              <Card className="bg-surface/30 border-dashed border-white/10">
                <CardContent className="p-4 text-xs text-slate-400 space-y-2">
                  <p className="font-semibold flex items-center gap-1.5 text-slate-300">
                    <AlertCircle className="h-4 w-4 text-accent" /> Instructions
                  </p>
                  <p>Choose a problem, select your preferred programming language, write the algorithm and click <strong>Run Tests</strong>.</p>
                  <p>JavaScript submissions will run against tests locally. All languages are reviewed in-depth by our AI engineer.</p>
                </CardContent>
              </Card>
            </div>

            {/* Problem Workspace */}
            {activeProblem && (
              <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Left Panel: Description & Test Cases */}
                <div className="space-y-6">
                  <Card className="bg-surface border-white/5">
                    <CardHeader className="border-b border-white/5 pb-4">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">{activeProblem.title}</CardTitle>
                        <Badge variant="outline">Dynamic Problem</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                      {/* Description */}
                      <div className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                        {activeProblem.description}
                      </div>

                      {/* Constraints */}
                      {activeProblem.constraints && activeProblem.constraints.length > 0 && (
                        <div className="space-y-1">
                          <h4 className="text-xs font-semibold text-slate-400 uppercase">Constraints:</h4>
                          <ul className="list-disc list-inside text-xs text-slate-400 font-mono space-y-0.5">
                            {activeProblem.constraints.map((c, i) => (
                              <li key={i}>{c}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Public Test Cases */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-400 uppercase">Example Test Cases:</h4>
                        <div className="space-y-2">
                          {activeProblem.testCases.map((tc, i) => (
                            <div key={i} className="bg-bg-primary rounded p-3 text-xs font-mono border border-white/5">
                              <div><span className="text-slate-500">Input:</span> {tc.input}</div>
                              <div className="mt-1"><span className="text-slate-500">Expected:</span> {tc.output}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Test Runner Results Panel */}
                  {codeEvaluations[activeProblem.problemId] && (
                    <Card className="bg-surface border-white/5">
                      <CardHeader className="pb-3 border-b border-white/5">
                        <CardTitle className="text-sm font-semibold">Execution Results</CardTitle>
                      </CardHeader>
                      <CardContent className="pt-4 space-y-4">
                        {/* Sandbox Test Cases results */}
                        <div className="space-y-2">
                          {codeEvaluations[activeProblem.problemId].testResults.map((tr, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2.5 rounded bg-bg-primary/50 text-xs border border-white/5">
                              <div className="font-mono truncate max-w-md">
                                <span className="text-slate-500">Test {idx+1}:</span> {tr.input}
                              </div>
                              <div className="flex items-center gap-1.5 font-mono">
                                {tr.passed ? (
                                  <>
                                    <CheckCircle2 className="h-4 w-4 text-green-400" />
                                    <span className="text-green-400">Passed</span>
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="h-4 w-4 text-red-400" />
                                    <span className="text-red-400">Failed</span>
                                  </>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Multi-dimensional AI Review */}
                        {codeEvaluations[activeProblem.problemId].aiEvaluation && (
                          <div className="border-t border-white/5 pt-4 space-y-4">
                            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">AI Engineering Review</h4>
                            
                            {/* Score grid */}
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-center">
                              {Object.entries(codeEvaluations[activeProblem.problemId].aiEvaluation.scores || {}).map(([dim, val]: [string, any]) => (
                                <div key={dim} className="bg-bg-primary p-2 rounded border border-white/5">
                                  <div className="text-[10px] text-slate-400 capitalize">{dim.replace(/([A-Z])/g, " $1")}</div>
                                  <div className="text-sm font-bold text-accent">{val}/10</div>
                                </div>
                              ))}
                            </div>

                            {/* Complexity info */}
                            <div className="flex gap-4 text-xs font-mono bg-bg-primary/30 p-2.5 rounded">
                              <div>
                                <span className="text-slate-500">Time Complexity:</span> {codeEvaluations[activeProblem.problemId].aiEvaluation.timeComplexity}
                              </div>
                              <div>
                                <span className="text-slate-500">Space Complexity:</span> {codeEvaluations[activeProblem.problemId].aiEvaluation.spaceComplexity}
                              </div>
                            </div>

                            {/* Bugs and Improvements */}
                            {codeEvaluations[activeProblem.problemId].aiEvaluation.bugs?.length > 0 && (
                              <div className="space-y-1">
                                <div className="text-xs text-red-400 font-semibold">Potential Bugs:</div>
                                <ul className="list-disc list-inside text-xs text-slate-300 pl-1 space-y-0.5">
                                  {codeEvaluations[activeProblem.problemId].aiEvaluation.bugs.map((b: string, i: number) => (
                                    <li key={i}>{b}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {codeEvaluations[activeProblem.problemId].aiEvaluation.improvements?.length > 0 && (
                              <div className="space-y-1">
                                <div className="text-xs text-yellow-400 font-semibold">Suggested Refactoring:</div>
                                <ul className="list-disc list-inside text-xs text-slate-300 pl-1 space-y-0.5">
                                  {codeEvaluations[activeProblem.problemId].aiEvaluation.improvements.map((imp: string, i: number) => (
                                    <li key={i}>{imp}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {codeEvaluations[activeProblem.problemId].aiEvaluation.optimizedApproach && (
                              <div className="bg-bg-primary/50 p-3 rounded border border-white/5">
                                <div className="text-xs text-slate-400 font-semibold mb-1">Optimized Solution Overview:</div>
                                <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                                  {codeEvaluations[activeProblem.problemId].aiEvaluation.optimizedApproach}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Right Panel: Editor workspace */}
                <div className="space-y-4">
                  <Card className="bg-surface border-white/5 overflow-hidden">
                    <CardHeader className="bg-bg-secondary/40 px-4 py-3 border-b border-white/5 flex flex-row items-center justify-between space-y-0">
                      <CardTitle className="text-sm font-semibold">Coding Playground</CardTitle>
                      
                      {/* Language Selection */}
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="rounded border border-white/10 bg-bg-secondary px-2.5 py-1 text-xs text-white"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="cpp">C++</option>
                        <option value="csharp">C#</option>
                      </select>
                    </CardHeader>
                    
                    {/* Embedded Editor */}
                    <div className="border-b border-white/5">
                      <Editor
                        height="450px"
                        language={language === "cpp" ? "cpp" : language === "csharp" ? "csharp" : language}
                        theme="vs-dark"
                        value={code}
                        onChange={(val) => setCode(val || "")}
                        options={{
                          minimap: { enabled: false },
                          fontSize: 14,
                          fontFamily: "JetBrains Mono, Menlo, monospace",
                          lineHeight: 22,
                          padding: { top: 10, bottom: 10 }
                        }}
                      />
                    </div>

                    <CardContent className="p-4 flex justify-between items-center bg-bg-secondary/30">
                      <div className="text-xs text-slate-400 font-mono">
                        Timed Section (Recommended: 20 mins per problem)
                      </div>
                      <Button
                        onClick={handleRunTests}
                        disabled={runningTest}
                        className="flex items-center gap-1.5"
                      >
                        {runningTest ? (
                          <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-current" />
                            Run Tests
                          </>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SUBSTAGE 2B: THEORY CONCEPTS */}
        {substage === "concepts" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-lg font-bold">Conceptual Questions (Short Answers)</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Explain the following software development principles. Write brief (5-10 lines) conceptual definitions.
            </p>

            {conceptQuestions.map((q, idx) => {
              const isSubmitted = submittedAnswers[q.questionId];
              const isSubmitting = submittingAnswer[q.questionId];
              return (
                <Card key={q.questionId} className={`border-white/5 bg-surface ${isSubmitted ? "border-green-500/20" : ""}`}>
                  <CardHeader className="pb-2 flex flex-row items-start justify-between">
                    <div>
                      <Badge variant="outline" className="mb-2">{q.topic}</Badge>
                      <CardTitle className="text-md font-semibold">{idx + 1}. {q.question}</CardTitle>
                    </div>
                    {isSubmitted && (
                      <Badge className="bg-green-500/20 text-green-400 shrink-0">Submitted</Badge>
                    )}
                  </CardHeader>
                  <CardContent className="pt-2 space-y-4">
                    <textarea
                      rows={5}
                      placeholder="Write your explanation here..."
                      disabled={isSubmitted}
                      value={conceptAnswers[q.questionId] || ""}
                      onChange={(e) => setConceptAnswers({ ...conceptAnswers, [q.questionId]: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-bg-secondary px-3 py-2 text-slate-300 text-sm placeholder-slate-600 focus:outline-none focus:border-primary"
                    />
                    {!isSubmitted && (
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() => handleSubmitShortAnswer(q.questionId, "concept")}
                          className="flex items-center gap-1.5"
                        >
                          <Send className="h-3 w-3" />
                          {isSubmitting ? "Submitting..." : "Submit Answer"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* SUBSTAGE 2C: HR SITUATIONAL */}
        {substage === "behavioral" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-lg font-bold">HR Written / Behavioral Interview</h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Answer the following situational questions based on your professional experience. Explain how you handles these events.
            </p>

            {behavioralQuestions.map((q, idx) => {
              const isSubmitted = submittedAnswers[q.questionId];
              const isSubmitting = submittingAnswer[q.questionId];
              return (
                <Card key={q.questionId} className={`border-white/5 bg-surface ${isSubmitted ? "border-green-500/20" : ""}`}>
                  <CardHeader className="pb-2 flex flex-row items-start justify-between">
                    <div>
                      <Badge variant="outline" className="mb-2">{q.topic}</Badge>
                      <CardTitle className="text-md font-semibold">{idx + 1}. {q.question}</CardTitle>
                    </div>
                    {isSubmitted && (
                      <Badge className="bg-green-500/20 text-green-400 shrink-0">Submitted</Badge>
                    )}
                  </CardHeader>
                  <CardContent className="pt-2 space-y-4">
                    <textarea
                      rows={5}
                      placeholder="Answer in STAR format (Situation, Task, Action, Result)..."
                      disabled={isSubmitted}
                      value={behavioralAnswers[q.questionId] || ""}
                      onChange={(e) => setBehavioralAnswers({ ...behavioralAnswers, [q.questionId]: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-bg-secondary px-3 py-2 text-slate-300 text-sm placeholder-slate-600 focus:outline-none focus:border-primary"
                    />
                    {!isSubmitted && (
                      <div className="flex justify-end">
                        <Button
                          size="sm"
                          disabled={isSubmitting}
                          onClick={() => handleSubmitShortAnswer(q.questionId, "behavioral")}
                          className="flex items-center gap-1.5"
                        >
                          <Send className="h-3 w-3" />
                          {isSubmitting ? "Submitting..." : "Submit Answer"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Global Progress Action Bar */}
        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 max-w-7xl mx-auto w-full">
          <div className="text-sm text-slate-400">
            Progress: {Object.keys(codeEvaluations).length}/3 Coding Problems · 
            {" "}{conceptQuestions.filter(q => submittedAnswers[q.questionId]).length}/5 Concepts · 
            {" "}{behavioralQuestions.filter(q => submittedAnswers[q.questionId]).length}/3 HR Answers
          </div>
          <Button
            size="lg"
            variant="default"
            onClick={handleFinishWritten}
            disabled={finishing}
          >
            {finishing ? "Finishing..." : "Complete Written Stage & Continue →"}
          </Button>
        </div>

      </main>
    </div>
  );
}
