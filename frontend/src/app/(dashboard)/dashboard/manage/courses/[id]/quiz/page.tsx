"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { courseService } from "@/services/courseService";
import { useAuthStore } from "@/store/authStore";
import { Course, Quiz } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import apiClient from "@/lib/apiClient";
import toast from "react-hot-toast";
import {
  ChevronLeft, Plus, Trash2, CheckCircle2, Circle,
  Clock, Trophy, BarChart3, PlusCircle, Loader2, AlertCircle, X
} from "lucide-react";

type AnswerDraft = { content: string; isCorrect: boolean };
type QuestionDraft = {
  content: string;
  type: "SINGLE_CHOICE" | "MULTIPLE_CHOICE";
  points: number;
  answers: AnswerDraft[];
};

const emptyQuestion = (): QuestionDraft => ({
  content: "",
  type: "SINGLE_CHOICE",
  points: 1,
  answers: [
    { content: "", isCorrect: false },
    { content: "", isCorrect: false },
    { content: "", isCorrect: false },
    { content: "", isCorrect: false },
  ],
});

export default function ManageQuizPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();

  const [course, setCourse] = useState<Course | null>(null);
  const [existingQuizzes, setExistingQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Quiz form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeLimit, setTimeLimit] = useState(30);
  const [passScore, setPassScore] = useState(70);
  const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);

  useEffect(() => {
    async function load() {
      try {
        const [courseRes, quizzesRes] = await Promise.all([
          courseService.getCourseById(Number(id)),
          apiClient.get(`/api/courses/${id}/quizzes`),
        ]);
        const c = courseRes.data.data;
        if (user && user.role !== "ADMIN" && user.id !== c.teacherId) {
          toast.error("Bạn không có quyền quản lý quiz của khóa học này");
          router.push("/dashboard/manage");
          return;
        }
        setCourse(c);
        setExistingQuizzes(quizzesRes.data.data || []);
      } catch {
        router.push("/dashboard/manage");
      } finally {
        setLoading(false);
      }
    }
    if (user) load();
  }, [id, user, router]);

  const addQuestion = () => setQuestions(q => [...q, emptyQuestion()]);

  const removeQuestion = (qi: number) =>
    setQuestions(q => q.filter((_, i) => i !== qi));

  const updateQuestion = (qi: number, field: keyof QuestionDraft, value: string | number) =>
    setQuestions(q => q.map((question, i) =>
      i === qi ? { ...question, [field]: value } : question
    ));

  const updateAnswer = (qi: number, ai: number, field: keyof AnswerDraft, value: string | boolean) =>
    setQuestions(q => q.map((question, i) => {
      if (i !== qi) return question;
      const answers = question.answers.map((ans, j) => {
        if (j !== ai) {
          // If SINGLE_CHOICE and marking isCorrect, unmark others
          if (field === "isCorrect" && value === true && question.type === "SINGLE_CHOICE") {
            return { ...ans, isCorrect: false };
          }
          return ans;
        }
        return { ...ans, [field]: value };
      });
      return { ...question, answers };
    }));

  const addAnswer = (qi: number) =>
    setQuestions(q => q.map((question, i) =>
      i === qi ? { ...question, answers: [...question.answers, { content: "", isCorrect: false }] } : question
    ));

  const removeAnswer = (qi: number, ai: number) =>
    setQuestions(q => q.map((question, i) =>
      i === qi ? { ...question, answers: question.answers.filter((_, j) => j !== ai) } : question
    ));

  const handleSubmit = async () => {
    if (!title.trim()) { toast.error("Vui lòng nhập tiêu đề Quiz"); return; }
    for (const [qi, q] of questions.entries()) {
      if (!q.content.trim()) { toast.error(`Câu hỏi ${qi + 1} chưa có nội dung`); return; }
      if (q.answers.some(a => !a.content.trim())) { toast.error(`Câu hỏi ${qi + 1} có đáp án chưa được điền`); return; }
      if (!q.answers.some(a => a.isCorrect)) { toast.error(`Câu hỏi ${qi + 1} chưa có đáp án đúng`); return; }
    }

    setSaving(true);
    try {
      await apiClient.post(`/api/courses/${id}/quizzes`, {
        title,
        description,
        timeLimit,
        passScore,
        questions: questions.map((q, i) => ({
          content: q.content,
          type: q.type,
          points: q.points,
          orderNumber: i + 1,
          answers: q.answers.map(a => ({
            content: a.content,
            isCorrect: a.isCorrect,
          })),
        })),
      });
      toast.success("Quiz đã được tạo thành công!");
      router.push(`/dashboard/manage/courses/${id}/lessons`);
    } catch {
      // handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all";

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/manage/courses/${id}/lessons`} className="p-2 rounded-xl hover:bg-slate-800 transition-colors">
          <ChevronLeft className="h-5 w-5 text-slate-400" />
        </Link>
        <div>
          <p className="text-xs text-slate-500">{course?.title}</p>
          <h1 className="text-xl font-bold text-white">Quản lý Quiz</h1>
        </div>
      </div>

      {/* Existing quizzes */}
      {existingQuizzes.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Quiz hiện có</h2>
          {existingQuizzes.map(quiz => (
            <Card key={quiz.id} className="border-green-500/20">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="h-5 w-5 text-brand-400" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-white text-sm">{quiz.title}</p>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {quiz.timeLimit || 30} phút</span>
                    <span className="flex items-center gap-1"><Trophy className="h-3 w-3" /> Điểm đỗ: {quiz.passScore}%</span>
                  </div>
                </div>
                <Badge variant="success">Đã tạo</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create new quiz form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-brand-400" />
            Tạo Quiz mới
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quiz metadata */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Tiêu đề Quiz *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} className={inputClass} placeholder="Ví dụ: Kiểm tra cuối chương 1" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Mô tả</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className={`${inputClass} resize-none`} placeholder="Mô tả nội dung quiz..." />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Thời gian (phút)</label>
              <input type="number" value={timeLimit} onChange={e => setTimeLimit(Number(e.target.value))} min={5} max={180} className={inputClass} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Điểm đỗ (%)</label>
              <input type="number" value={passScore} onChange={e => setPassScore(Number(e.target.value))} min={1} max={100} className={inputClass} />
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">Câu hỏi ({questions.length})</h3>
              <Button type="button" variant="outline" size="sm" onClick={addQuestion} className="gap-1.5">
                <Plus className="h-3.5 w-3.5" /> Thêm câu hỏi
              </Button>
            </div>

            {questions.map((q, qi) => (
              <div key={qi} className="border border-slate-700/50 rounded-2xl p-4 space-y-4 bg-surface-900/50">
                {/* Question header */}
                <div className="flex items-start justify-between gap-3">
                  <span className="w-7 h-7 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-xs font-bold text-brand-400 flex-shrink-0 mt-0.5">
                    {qi + 1}
                  </span>
                  <div className="flex-1 space-y-2">
                    <textarea
                      value={q.content}
                      onChange={e => updateQuestion(qi, "content", e.target.value)}
                      rows={2}
                      className={`${inputClass} resize-none`}
                      placeholder="Nội dung câu hỏi..."
                    />
                    <div className="flex gap-3">
                      <select
                        value={q.type}
                        onChange={e => updateQuestion(qi, "type", e.target.value)}
                        className={`${inputClass} flex-1`}
                      >
                        <option value="SINGLE_CHOICE">Một đáp án đúng</option>
                        <option value="MULTIPLE_CHOICE">Nhiều đáp án đúng</option>
                      </select>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 whitespace-nowrap">Điểm:</span>
                        <input
                          type="number"
                          value={q.points}
                          onChange={e => updateQuestion(qi, "points", Number(e.target.value))}
                          min={1}
                          className={`${inputClass} w-20`}
                        />
                      </div>
                    </div>
                  </div>
                  {questions.length > 1 && (
                    <button onClick={() => removeQuestion(qi)} className="p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-slate-600 transition-all flex-shrink-0 mt-0.5">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Answers */}
                <div className="space-y-2 pl-10">
                  <p className="text-xs text-slate-500 mb-2">
                    {q.type === "SINGLE_CHOICE" ? "☝️ Chọn 1 đáp án đúng" : "✅ Chọn nhiều đáp án đúng"}
                  </p>
                  {q.answers.map((ans, ai) => (
                    <div key={ai} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateAnswer(qi, ai, "isCorrect", !ans.isCorrect)}
                        className={`flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                          ans.isCorrect ? "border-green-500 bg-green-500" : "border-slate-600 hover:border-green-500"
                        }`}
                        title={ans.isCorrect ? "Đáp án đúng" : "Đánh dấu là đáp án đúng"}
                      >
                        {ans.isCorrect && <div className="w-2 h-2 rounded-full bg-white" />}
                      </button>
                      <input
                        value={ans.content}
                        onChange={e => updateAnswer(qi, ai, "content", e.target.value)}
                        className={`${inputClass} flex-1 ${ans.isCorrect ? "border-green-500/40 bg-green-500/5" : ""}`}
                        placeholder={`Đáp án ${ai + 1}`}
                      />
                      {q.answers.length > 2 && (
                        <button onClick={() => removeAnswer(qi, ai)} className="flex-shrink-0 p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-slate-600 transition-all">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addAnswer(qi)}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-brand-400 transition-colors ml-7 mt-1"
                  >
                    <Plus className="h-3 w-3" /> Thêm đáp án
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2 border-t border-slate-700/50">
            <Button onClick={handleSubmit} loading={saving} size="lg" className="flex-1">
              Tạo Quiz
            </Button>
            <Link href={`/dashboard/manage/courses/${id}/lessons`}>
              <Button variant="outline" size="lg">Hủy</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
