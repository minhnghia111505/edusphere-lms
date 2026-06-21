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
  ChevronRight, AlertCircle, Loader2, BarChart3, RefreshCcw, BookOpen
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
  const [result, setResult] = useState<any | null>(null); // using any for result to avoid strict type issues on text fields
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadQuizDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, router]);

  const loadQuizDetail = async () => {
    try {
      setLoading(true);
      const r = await apiClient.get(`/api/quizzes/${id}/detail`);
      const q = r.data.data;
      setQuiz(q);
      setQuestions(q.questions || []);
      setTimeLimit(q.timeLimit || 30);
    } catch {
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const setTimeLimit = (minutes: number) => {
    setTimeLeft(minutes * 60);
  };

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
      setTimeLimit(quiz?.timeLimit || 30);
      setCurrent(0);
      setSelected({});
      setState("playing");
    } catch { toast.error("Không thể bắt đầu bài kiểm tra"); }
  };

  const resetQuiz = () => {
    setState("intro");
    setResult(null);
    setAttemptId(null);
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
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch { toast.error("Lỗi khi nộp bài"); }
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
        <ChevronLeft className="h-4 w-4" /> Quay lại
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
              { label: "Số câu hỏi", value: questions.length || 0 },
              { label: "Thời gian", value: `${quiz.timeLimit || 30}p` },
              { label: "Điểm đỗ", value: `${quiz.passScore}%` },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-surface-900 border border-slate-700/50 p-3">
                <div className="text-xl font-bold text-white">{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
          <Button onClick={startQuiz} size="lg" className="w-full text-base">
            Bắt đầu làm bài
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
            {result.passed ? "Đã vượt qua! 🎉" : "Chưa đạt"}
          </h2>
          <p className="text-slate-400 mb-6">
            {result.passed ? "Chúc mừng bạn đã hoàn thành xuất sắc!" : `Bạn cần đạt ít nhất ${result.passScore}% để qua bài.`}
          </p>
          <div className="text-5xl font-black mb-2">
            <span className={result.passed ? "text-green-400" : "text-red-400"}>
              {result.score}%
            </span>
          </div>
          <p className="text-slate-500 text-sm mb-6">
            Đúng {result.correctAnswers} / {result.totalQuestions} câu hỏi
          </p>
          <Progress value={Number(result.score)} className={`h-3 mb-8 ${result.passed ? "" : "[&>div]:bg-red-500"}`} />
          
          <div className="flex gap-3 justify-center">
            <Button variant="outline" className="gap-2" onClick={resetQuiz}>
              <RefreshCcw className="h-4 w-4" /> Làm lại
            </Button>
            <Button className="gap-2" onClick={() => router.push(`/dashboard/courses/${quiz.courseId}`)}>
              <BookOpen className="h-4 w-4" /> Về khóa học
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Answer review */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-brand-400" />
          Xem lại đáp án
        </h3>
        {result.questionResults.map((qr: any, i: number) => (
          <Card key={qr.questionId} className={`border ${qr.isCorrect ? "border-green-500/20" : "border-red-500/20"}`}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                {qr.isCorrect
                  ? <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                  : <XCircle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />}
                <div className="flex-1">
                  <p className="text-sm font-medium text-white mb-2">Câu {i + 1}. {qr.questionContent}</p>
                  
                  {/* Selected answer */}
                  <div className="mb-2 p-2 rounded-lg bg-surface-900 border border-slate-800 text-sm">
                    <span className="text-slate-500 text-xs block mb-1">Bạn chọn:</span>
                    {qr.selectedAnswerTexts && qr.selectedAnswerTexts.length > 0 ? (
                      <span className={qr.isCorrect ? "text-green-400" : "text-red-400"}>
                        {qr.selectedAnswerTexts.join(" | ")}
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">Không chọn đáp án nào</span>
                    )}
                  </div>
                  
                  {/* Correct answer if wrong */}
                  {!qr.isCorrect && (
                    <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/20 text-sm">
                      <span className="text-green-500/70 text-xs block mb-1">Đáp án đúng:</span>
                      <span className="text-green-400">
                        {qr.correctAnswerTexts && qr.correctAnswerTexts.length > 0 
                          ? qr.correctAnswerTexts.join(" | ") 
                          : qr.correctAnswerIds.join(", ")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // ===== PLAYING =====
  const q = questions[current];
  const isMultiple = q?.type === "MULTIPLE_CHOICE";
  const selectedForQ = selected[q?.id] || [];
  const answered = Object.keys(selected).length;
  const progress = questions.length ? (answered / questions.length) * 100 : 0;

  return (
    <div className="max-w-3xl mx-auto animate-fade-in space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400 font-medium">
          Câu hỏi <span className="text-white">{current + 1}</span> / {questions.length}
        </span>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm font-mono font-semibold ${
          timeLeft < 60 ? "text-red-400 border-red-500/30 bg-red-500/10 animate-pulse" : "text-brand-400 border-brand-500/30 bg-brand-500/10"
        }`}>
          <Clock className="h-4 w-4" />
          {formatDuration(timeLeft)}
        </div>
      </div>

      <Progress value={progress} className="h-1.5 bg-slate-800" />

      {/* Question card */}
      {q && (
        <Card className="border-slate-800 shadow-xl shadow-brand-500/5">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="secondary" className="bg-slate-800 hover:bg-slate-700 text-slate-300">
                {isMultiple ? "Nhiều đáp án đúng" : "Một đáp án đúng"}
              </Badge>
              <Badge variant="outline" className="border-slate-700 text-slate-400">
                {q.points} điểm
              </Badge>
            </div>
            <CardTitle className="text-xl leading-relaxed font-semibold">{q.content}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {q.answers && q.answers.map((ans: any) => {
              const isSelected = selectedForQ.includes(ans.id);
              return (
                <button
                  key={ans.id}
                  onClick={() => toggleAnswer(q.id, ans.id, isMultiple)}
                  className={`w-full text-left px-5 py-4 rounded-xl border transition-all duration-200 text-sm ${
                    isSelected
                      ? "bg-brand-500/15 border-brand-500/50 text-brand-300 shadow-sm shadow-brand-500/10"
                      : "bg-surface-900/50 border-slate-700/50 text-slate-300 hover:border-brand-500/30 hover:bg-brand-500/5"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-colors ${
                      isMultiple ? "rounded-md" : "rounded-full"
                    } ${
                      isSelected ? "border-brand-500 bg-brand-500" : "border-2 border-slate-600"
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-sm bg-white" />}
                    </div>
                    <span className="leading-relaxed">{ans.content}</span>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between gap-3 pt-4">
        <Button
          variant="outline"
          onClick={() => setCurrent((c) => c - 1)}
          disabled={current === 0}
          className="gap-2 px-6"
        >
          <ChevronLeft className="h-4 w-4" /> Quay lại
        </Button>

        {current < questions.length - 1 ? (
          <Button onClick={() => setCurrent((c) => c + 1)} className="gap-2 px-6">
            Tiếp theo <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            loading={submitting}
            variant="success"
            className="gap-2 px-6"
          >
            <CheckCircle2 className="h-4 w-4" />
            Nộp bài
          </Button>
        )}
      </div>

      {/* Answered indicator */}
      <div className="pt-6">
        <p className="text-center text-sm text-slate-400">
          Đã trả lời <span className="font-semibold text-white">{answered}</span> / {questions.length} câu
          {answered < questions.length && (
            <span className="text-yellow-500 ml-3 bg-yellow-500/10 px-2 py-1 rounded-md">
              <AlertCircle className="inline h-3.5 w-3.5 mr-1.5 -mt-0.5" />
              Còn {questions.length - answered} câu trống
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
