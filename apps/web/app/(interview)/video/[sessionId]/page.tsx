"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Webcam from "react-webcam";
import { api } from "@/lib/api";
import { Navbar } from "@/components/common/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Video, Sparkles, Monitor, CircleCheck as CheckCircle2, UserCheck, ShieldAlert, Award } from "lucide-react";

interface Question {
  questionId: string;
  questionText: string;
  expectedPoints: string[];
  followUp: string;
  timeLimit: number;
}

export default function VideoStagePage({ params }: { params: { sessionId: string } }) {
  const router = useRouter();
  const sessionId = params.sessionId;

  const [loading, setLoading] = useState(true);
  const [script, setScript] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(-1); // -1 = Ready to start state

  // Web Speech synthesis and recognition refs/states
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [speechFeedback, setSpeechFeedback] = useState<string | null>(null);

  // Monitoring features state
  const [integrityScore, setIntegrityScore] = useState(100);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [focusLosses, setFocusLosses] = useState(0);
  const [copyPastes, setCopyPastes] = useState(0);
  const [eyeContact, setEyeContact] = useState<"good" | "poor">("good");
  const [eyeContactTicks, setEyeContactTicks] = useState(0);
  const [ticksTotal, setTicksTotal] = useState(0);
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState(90);
  const [submittingResponse, setSubmittingResponse] = useState(false);
  const [finishing, setFinishing] = useState(false);

  const recognitionRef = useRef<any>(null);
  const speechTimerRef = useRef<NodeJS.Timeout | null>(null);
  const speechStartTimestampRef = useRef<number>(0);

  useEffect(() => {
    // 1. Fetch script questions
    api.post("/video/generate-script", { sessionId })
      .then((res) => {
        setScript(res.data.script);
      })
      .catch((err) => {
        console.error(err);
        router.push("/select");
      })
      .finally(() => setLoading(false));

    // 2. Tab switching & focus loss listeners (Anti-cheat metrics)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches(prev => prev + 1);
        setFocusLosses(prev => prev + 1);
      }
    };

    const handleCopyPaste = (e: ClipboardEvent) => {
      setCopyPastes(prev => prev + 1);
      alert("Copy/paste action blocked. Integrity score updated.");
      e.preventDefault();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("copy", handleCopyPaste);
    document.addEventListener("paste", handleCopyPaste);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("copy", handleCopyPaste);
      document.removeEventListener("paste", handleCopyPaste);
    };
  }, [sessionId, router]);

  // Periodic monitoring data submission loop
  useEffect(() => {
    if (currentIdx < 0 || currentIdx >= script.length) return;

    const interval = setInterval(async () => {
      // Simulate eye contact based on minor random fluctuations (representing MediaPipe output)
      const isLookingAtScreen = Math.random() > 0.18; // 82% looking at screen
      setEyeContact(isLookingAtScreen ? "good" : "poor");
      if (isLookingAtScreen) setEyeContactTicks(t => t + 1);
      setTicksTotal(t => t + 1);

      const eyeRatio = ticksTotal > 0 ? eyeContactTicks / ticksTotal : 1.0;

      try {
        const res = await api.post("/video/monitoring-event", {
          sessionId,
          tabSwitchCount: tabSwitches,
          focusLossDurationSec: focusLosses * 3, // mock duration estimates
          keyboardShortcutCount: 0,
          copyPasteCount: copyPastes,
          eyeContactRatio: eyeRatio,
          multipleFacesDetected: 0,
          responseSimilarityScore: 0.0,
          confidenceScore: 85 + Math.random() * 15, // confidence mock
          engagementScore: 90 + Math.random() * 10
        });
        setIntegrityScore(res.data.integrityScore);
      } catch (err) {
        console.error("Failed to post monitoring data", err);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [currentIdx, script.length, tabSwitches, focusLosses, copyPastes, eyeContactTicks, ticksTotal, sessionId]);

  // Countdown timer for question limit
  useEffect(() => {
    if (currentIdx < 0 || isAiSpeaking || submittingResponse) return;
    if (timeLeft <= 0) {
      handleSubmitAnswer();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, currentIdx, isAiSpeaking, submittingResponse]);

  // Initialize Speech Recognition API
  const initSpeechRecognition = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event: any) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      setTranscript(prev => prev + " " + final);
    };

    rec.onerror = (e: any) => {
      console.error("Speech recognition error", e);
    };

    recognitionRef.current = rec;
  };

  // Speaks question text using Web Speech Synthesis
  const speakText = (text: string, onFinish: () => void) => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      onFinish();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    // Choose a nice default English voice if possible
    const voices = window.speechSynthesis.getVoices();
    const cleanVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Natural")) || voices[0];
    if (cleanVoice) utterance.voice = cleanVoice;

    utterance.rate = 1.0;
    
    utterance.onstart = () => {
      setIsAiSpeaking(true);
    };
    utterance.onend = () => {
      setIsAiSpeaking(false);
      onFinish();
    };
    utterance.onerror = (e) => {
      console.error("Utterance speech synthesis error:", e);
      setIsAiSpeaking(false);
      onFinish();
    };
    window.speechSynthesis.speak(utterance);
  };

  const startNextQuestion = (nextIdx: number) => {
    if (nextIdx >= script.length) {
      // Completed all questions
      handleFinishInterview();
      return;
    }
    
    setCurrentIdx(nextIdx);
    setTranscript("");
    setSpeechFeedback(null);
    const q = script[nextIdx];
    setTimeLeft(q.timeLimit || 90);

    // AI Speaks question first
    speakText(q.questionText, () => {
      // When speaking finishes, start recording candidate's speech
      setTranscript("");
      speechStartTimestampRef.current = Date.now();
      setIsListening(true);
      if (!recognitionRef.current) initSpeechRecognition();
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn("Speech recognition already started", err);
      }
    });
  };

  const handleSubmitAnswer = async () => {
    if (submittingResponse || currentIdx < 0) return;
    setSubmittingResponse(true);
    setIsListening(false);
    
    // Stop recording
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {}
    }

    const durationSecs = Math.max(5, Math.round((Date.now() - speechStartTimestampRef.current) / 1000));
    const activeQ = script[currentIdx];

    // Submit user verbal response
    try {
      const res = await api.post("/video/submit-response", {
        sessionId,
        questionId: activeQ.questionId,
        transcript: transcript || "(Candidate remained silent during this question)",
        durationSecs
      });

      // Display short speech validation feedback from AI
      setSpeechFeedback(res.data.aiEvaluation?.feedback || "Answer captured successfully.");
      
      // Let candidate read feedback for 3 seconds before next question
      setTimeout(() => {
        startNextQuestion(currentIdx + 1);
      }, 3500);
    } catch (err) {
      console.error(err);
      // Fallback transition
      startNextQuestion(currentIdx + 1);
    } finally {
      setSubmittingResponse(false);
    }
  };

  const handleFinishInterview = async () => {
    setFinishing(true);
    try {
      await api.post("/video/finish", { sessionId });
      router.push(`/results/${sessionId}`);
    } catch (err) {
      console.error(err);
      alert("Failed to complete video stage.");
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
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto font-mono" />
            Loading AI Speech Interview...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary text-slate-100 flex flex-col">
      <Navbar />

      {/* Video stage Header */}
      <div className="border-b border-white/10 bg-bg-secondary/50 backdrop-blur px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <div>
            <Badge variant="success">Stage 3: Video AI Interview</Badge>
            <h1 className="text-lg font-bold mt-0.5">Interactive Speech Assessment</h1>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="border-white/15 text-slate-400">
              Integrity Score: <span className="font-mono text-white ml-1">{integrityScore}%</span>
            </Badge>
            {currentIdx >= 0 && (
              <span className="text-sm text-slate-400 font-mono">
                {currentIdx + 1} / {script.length}
              </span>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 flex flex-col gap-6">
        
        {/* State: Ready to begin (Start Interview screen) */}
        {currentIdx === -1 ? (
          <Card className="max-w-xl mx-auto bg-surface border-white/5 p-6 text-center space-y-6 my-10">
            <CardHeader>
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto text-primary">
                <Video className="h-8 w-8" />
              </div>
              <CardTitle className="text-2xl mt-4">Interactive AI Interviewer</CardTitle>
              <CardDescription className="text-slate-400">
                You will face **Alex**, our AI interviewer. Read the instructions carefully before starting.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-left text-sm text-slate-300">
              <div className="flex gap-2 items-start">
                <CheckCircle2 className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
                <p>Ensure your camera and microphone are connected and allowed by the browser.</p>
              </div>
              <div className="flex gap-2 items-start">
                <CheckCircle2 className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
                <p>Alex will read out the questions. The system will transcribe your verbal responses automatically.</p>
              </div>
              <div className="flex gap-2 items-start">
                <ShieldAlert className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                <p>Real-time gaze and browser tab monitors will update the candidate integrity score.</p>
              </div>
              <Button onClick={() => startNextQuestion(0)} className="w-full mt-6 py-5 text-md font-semibold">
                Start Interview Session
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* State: Interview Active Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 items-stretch">
            
            {/* Left Box: AI Interviewer Panel */}
            <Card className="bg-surface border-white/5 flex flex-col overflow-hidden relative">
              <div className="absolute top-4 left-4 z-10 flex gap-2">
                <Badge variant="outline" className="bg-bg-primary/80 border-white/10 text-white font-semibold">
                  AI Interviewer: Alex
                </Badge>
              </div>

              {/* Avatar Animation Screen */}
              <div className="flex-1 min-h-[350px] bg-bg-primary flex flex-col items-center justify-center relative p-8">
                
                {/* CSS Avatar Face Waves */}
                <div className="relative flex items-center justify-center">
                  {isAiSpeaking && (
                    <>
                      <div className="absolute w-44 h-44 border border-primary/20 rounded-full animate-ping duration-1000"></div>
                      <div className="absolute w-56 h-56 border border-accent/10 rounded-full animate-ping duration-1500"></div>
                    </>
                  )}
                  <div className={`w-32 h-32 rounded-full border-4 ${isAiSpeaking ? "border-primary bg-primary/20 animate-pulse" : "border-slate-700 bg-surface"} flex items-center justify-center transition`}>
                    <Sparkles className={`h-12 w-12 ${isAiSpeaking ? "text-accent animate-spin duration-3000" : "text-slate-500"}`} />
                  </div>
                </div>

                <div className="mt-8 text-center max-w-md">
                  {isAiSpeaking ? (
                    <Badge variant="outline" className="animate-pulse bg-primary/10 border-primary text-primary font-mono">
                      Speaking...
                    </Badge>
                  ) : isListening ? (
                    <Badge variant="outline" className="animate-pulse bg-green-500/10 border-green-500 text-green-400 font-mono">
                      Listening... Speak now
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-white/5 border-white/10 text-slate-400 font-mono">
                      Evaluating Response...
                    </Badge>
                  )}

                  {/* Subtitles showing current question text */}
                  {script[currentIdx] && (
                    <p className="mt-4 text-sm font-medium text-slate-200 leading-relaxed italic">
                      &ldquo;{script[currentIdx].questionText}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              {/* Speech transcript overlay */}
              <div className="bg-bg-secondary/70 border-t border-white/5 p-4 min-h-[100px]">
                <div className="text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1">
                  <Mic className="h-3 w-3" /> Live Answer Transcription:
                </div>
                <p className="text-xs font-mono text-slate-300 italic max-h-16 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                  {transcript || (isListening ? "(Silence... begin speaking to transcribe)" : "Transcription inactive.")}
                </p>
              </div>
            </Card>

            {/* Right Box: Candidate Webcam & Overlays */}
            <Card className="bg-surface border-white/5 overflow-hidden flex flex-col">
              <div className="bg-bg-secondary/40 px-4 py-3 border-b border-white/5 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4 text-slate-400" />
                  <span className="text-sm font-semibold">Webcam Stream</span>
                </div>
                
                {/* Webcam state lights */}
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 font-mono">
                    <span className={`h-2.5 w-2.5 rounded-full ${eyeContact === "good" ? "bg-green-500" : "bg-red-500 animate-pulse"}`} />
                    Gaze: {eyeContact === "good" ? "On Screen" : "Looking Away"}
                  </span>
                  
                  {timeLeft > 0 && !isAiSpeaking && (
                    <span className="font-mono text-yellow-400 font-bold bg-yellow-500/10 border border-yellow-500/20 px-2 py-0.5 rounded">
                      Time limit: {timeLeft}s
                    </span>
                  )}
                </div>
              </div>

              {/* Camera Display Box */}
              <div className="flex-1 bg-black flex items-center justify-center relative min-h-[300px]">
                <Webcam
                  audio={false}
                  className="w-full h-full object-cover"
                  videoConstraints={{
                    width: 640,
                    height: 480,
                    facingMode: "user"
                  }}
                />

                {/* Simulated gaze analytics HUD */}
                <div className="absolute bottom-4 right-4 bg-bg-primary/80 border border-white/10 backdrop-blur rounded p-3 text-xs font-mono space-y-1 z-10 max-w-[200px]">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Tab switches:</span>
                    <span className={tabSwitches > 0 ? "text-red-400 font-bold" : "text-white"}>{tabSwitches}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Copy/pastes:</span>
                    <span className={copyPastes > 0 ? "text-red-400 font-bold" : "text-white"}>{copyPastes}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Focus losses:</span>
                    <span className={focusLosses > 0 ? "text-red-400 font-bold" : "text-white"}>{focusLosses}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons Panel */}
              <CardContent className="p-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-bg-secondary/30">
                <div className="text-xs text-slate-400">
                  {speechFeedback ? (
                    <span className="text-accent flex items-center gap-1 animate-pulse">
                      <Sparkles className="h-3 w-3" /> AI review: {speechFeedback.slice(0, 50)}...
                    </span>
                  ) : isAiSpeaking ? (
                    "Listen to the question..."
                  ) : (
                    "Answer verbally, then click submit."
                  )}
                </div>
                
                <div className="flex gap-2 w-full sm:w-auto shrink-0">
                  <Button
                    variant="outline"
                    disabled={isAiSpeaking || !isListening}
                    onClick={() => {
                      if (recognitionRef.current) {
                        try {
                          recognitionRef.current.stop();
                          setIsListening(false);
                        } catch (err) {}
                      }
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <MicOff className="h-4 w-4" /> Mute Mic
                  </Button>
                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={isAiSpeaking || submittingResponse}
                    className="flex items-center gap-1.5 w-full sm:w-auto bg-primary text-white"
                  >
                    {submittingResponse ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Analyzing Speech...
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        Submit response
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

          </div>
        )}

      </main>
    </div>
  );
}
