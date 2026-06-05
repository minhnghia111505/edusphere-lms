"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Quiz, Question, QuizResultResponse } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatDuration } from "@/lib/utils";
import apiClient from "@/lib/apiClient";
import toast from "react-hot-toast";
import {
  Clock, CheckCircle2, XCircle, Trophy, ChevronLeft,
  ChevronRight, AlertCircle, Loader2, BarChart3
} from "lucide-react";

type QuizState = "intro" | "playing" | "result";

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [state, setState] = useState<QuizState>("intro");
  const [attemptId, setAttemptId] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<Record<number, number[]>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState<QuizResultResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiClient.get(`/api/quizzes/${id}`)
      .then((r) => {
        const q = r.data.data as Quiz;
        setQuiz(q);
        setTimeLeft((q.timeLimit || 30) * 60);
      })
      .catch(() => router.back())
      .finally(() => setLoading(false));
  }, [id, router]);

  // Timer countdown
  useEffect(() => {
    if (state !== "playing" || timeLeft <= 0) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) { handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [state, timeLeft]);

  const startQuiz = async () => {
    try {
      const res = await apiClient.post(`/api/quizzes/${id}/attempt`);
      setAttemptId(res.data.data.id);
      // Fetch questions
      const qRes = await apiClient.get(`/api/quizzes/${id}`);
      setQuestions((qRes.data.data as any).questions || []);
      setState("playing");
    } catch { toast.error("Failed to start quiz"); }
  };

  const toggleAnswer = (questionId: number, answerId: number, isMultiple: boolean) => {
    setSelected((prev) => {
      const curr = prev[questionId] || [];
      if (isMultiple) {
        return {
          ...prev,
          [questionId]: curr.includes(answerId)
            ? curr.filter((a) => a !== answerId)
            : [...curr, answerId],
        };
      }
      return { ...prev, [questionId]: [answerId] };
    });
  };

  const handleSubmit = async () => {
    if (!attemptId) return;
    setSubmitting(true);
    try {
      const answers = questions.map((q) => ({
        questionId: q.id,
        selectedAnswerIds: selected[q.id] || [],
      }));
      const res = await apiClient.post("/api/quizzes/submit", {
        attemptId,
        answers,
      });
      setResult(res.data.data);
      setState("result");
    } catch { toast.error("Failed to submit quiz"); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
    </div>
  );
  if (!quiz) return null;

  // ===== INTRO =====
  if (state === "intro") return (
    <div className="max-w-xl mx-auto animate-fade-in space-y-6">
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-2">
        <ChevronLeft className="h-4 w-4" /> Back
      </Button>
      <Card>
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mx-auto mb-5">
            <BarChart3 className="h-8 w-8 text-brand-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">{quiz.title}</h1>
          {quiz.description && <p className="text-slate-400 mb-6 text-sm">{quiz.description}</p>}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: "Questions", value: questions.length || "?" },
              { label: "Time Limit", value: `${quiz.timeLimit || 30}m` },
              { label: "Pass Score", value: `${quiz.passScore}%` },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-surface-900 border border-slate-700/50 p-3">
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
          <Button onClick={startQuiz} size="lg" className="w-full">
            Start Quiz
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // ===== RESULT =====
  if (state === "result" && result) return (
    <div className="max-w-2xl mx-auto animate-fade-in space-y-6">
      <Card>
        <CardContent className="p-8 text-center">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5 ${
            result.passed
              ? "bg-green-500/10 border-2 border-green-500/30"
              : "bg-red-500/10 border-2 border-red-500/30"
          }`}>
            {result.passed
              ? <Trophy className="h-10 w-10 text-green-400" />
              : <XCircle className="h-10 w-10 text-red-400" />}
          </div>
          <h2 className="text-3xl font-bold text-white mb-1">
            {result.passed ? "Passed! 🎉" : "Not Passed"}
          </h2>
          <p className="text-slate-400 mb-6">
            {result.passed ? "Congratulations! You passed the quiz." : `You need ${result.passScore}% to pass.`}
          </p>
          <div className="text-5xl font-black mb-2">
            <span className={result.passed ? "text-green-400" : "text-red-400"}>
              {result.score}%
            </span>
          </div>
          <p className="text-slate-500 text-sm mb-6">
            {result.correctAnswers} / {result.totalQuestions} correct answers
          </p>
          <Progress value={Number(result.score)} className={`h-3 mb-8 ${result.passed ? "" : "[&>div]:bg-red-500"}`} />
        </CardContent>
      </Card>

      {/* Answer review */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Answer Review</h3>
        {result.questionResults.map((qr, i) => (
          <Card key={qr.questionId} className={`border ${qr.isCorrect ? "border-green-500/20" : "border-red-500/20"}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                {qr.isCorrect
                  ? <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                  : <XCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />}
                <div>
                  <p className="text-sm font-medium text-white">{i + 1}. {qr.questionContent}</p>
                  {!qr.isCorrect && (
                    <p className="text-xs text-green-400 mt-1">
                      Correct answer IDs: {qr.correctAnswerIds.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button variant="outline" className="w-full" onClick={() => router.back()}>
        Back to Course
      </Button>
    </div>
  );

  // ===== PLAYING =====
  const q = questions[current];
  const isMultiple = q?.type === "MULTIPLE_CHOICE";
  const selectedForQ = selected[q?.id] || [];
  const answered = Object.keys(selected).length;
  const progress = questions.length ? (answered / questions.length) * 100 : 0;

  return (
    <div className="max-w-2xl mx-auto animate-fade-in space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">
          Question {current + 1} of {questions.length}
        </span>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm font-mono font-semibold ${
          timeLeft < 60 ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-brand-400 border-brand-500/30 bg-brand-500/10"
        }`}>
          <Clock className="h-4 w-4" />
          {formatDuration(timeLeft)}
        </div>
      </div>

      <Progress value={progress} className="h-1.5" />

      {/* Question card */}
      {q && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{isMultiple ? "Multiple Choice" : "Single Choice"}</Badge>
              <Badge variant="outline">{q.points} pt{q.points !== 1 ? "s" : ""}</Badge>
            </div>
            <CardTitle className="text-lg leading-relaxed">{q.content}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {q.answers.map((ans) => {
              const isSelected = selectedForQ.includes(ans.id);
              return (
                <button
                  key={ans.id}
                  onClick={() => toggleAnswer(q.id, ans.id, isMultiple)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 text-sm ${
                    isSelected
                      ? "bg-brand-500/15 border-brand-500/40 text-brand-300"
                      : "bg-surface-900/50 border-slate-700/50 text-slate-300 hover:border-brand-500/30 hover:bg-brand-500/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected ? "border-brand-500 bg-brand-500" : "border-slate-600"
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                    {ans.content}
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between gap-3">
        <Button
          variant="outline"
          onClick={() => setCurrent((c) => c - 1)}
          disabled={current === 0}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </Button>

        {current < questions.length - 1 ? (
          <Button onClick={() => setCurrent((c) => c + 1)} className="gap-2">
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            loading={submitting}
            variant="success"
            className="gap-2"
          >
            <CheckCircle2 className="h-4 w-4" />
            Submit Quiz
          </Button>
        )}
      </div>

      {/* Answered indicator */}
      <p className="text-center text-xs text-slate-500">
        {answered} of {questions.length} answered
        {answered < questions.length && (
          <span className="text-yellow-500 ml-2">
            <AlertCircle className="inline h-3 w-3 mr-1" />
            {questions.length - answered} unanswered
          </span>
        )}
      </p>
    </div>
  );
}
