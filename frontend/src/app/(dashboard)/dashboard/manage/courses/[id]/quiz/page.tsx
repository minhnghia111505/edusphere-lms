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
  ChevronLeft, Plus, Trash2, Clock, Trophy, BarChart3, PlusCircle, Loader2, X, Edit2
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
  const [existingQuizzes, setExistingQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form mode
  const [editingQuizId, setEditingQuizId] = useState<number | null>(null);

  // Quiz form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [timeLimit, setTimeLimit] = useState(30);
  const [passScore, setPassScore] = useState(70);
  const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);

  const loadData = async () => {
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
  };

  useEffect(() => {
    if (user) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user, router]);

  const resetForm = () => {
    setEditingQuizId(null);
    setTitle("");
    setDescription("");
    setTimeLimit(30);
    setPassScore(70);
    setQuestions([emptyQuestion()]);
  };

  const loadQuizForEdit = async (quizId: number) => {
    try {
      const res = await apiClient.get(`/api/quizzes/${quizId}/detail`);
      const qz = res.data.data;
      setEditingQuizId(qz.id);
      setTitle(qz.title);
      setDescription(qz.description || "");
      setTimeLimit(qz.timeLimit || 30);
      setPassScore(qz.passScore || 70);
      
      if (qz.questions && qz.questions.length > 0) {
        setQuestions(qz.questions.map((q: any) => ({
          content: q.content,
          type: q.type || "SINGLE_CHOICE",
          points: q.points || 1,
          answers: q.answers.map((a: any) => ({
            content: a.content,
            isCorrect: a.isCorrect
          }))
        })));
      } else {
        setQuestions([emptyQuestion()]);
      }
      toast.success("Đã tải bài kiểm tra để chỉnh sửa");
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    } catch (e) {
      toast.error("Không thể tải chi tiết bài kiểm tra");
    }
  };

  const handleDelete = async (quizId: number) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bài kiểm tra này? Tất cả kết quả của học viên cũng sẽ bị xóa!")) return;
    try {
      await apiClient.delete(`/api/quizzes/${quizId}`);
      toast.success("Đã xóa bài kiểm tra");
      if (editingQuizId === quizId) resetForm();
      loadData();
    } catch (e) {
      toast.error("Không thể xóa bài kiểm tra");
    }
  };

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
      const payload = {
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
      };

      if (editingQuizId) {
        await apiClient.put(`/api/quizzes/${editingQuizId}`, payload);
        toast.success("Đã cập nhật bài kiểm tra!");
      } else {
        await apiClient.post(`/api/courses/${id}/quizzes`, payload);
        toast.success("Bài kiểm tra đã được tạo thành công!");
      }
      
      resetForm();
      loadData();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // handled by interceptor
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-surface-900 border border-slate-700 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all";

  if (loading && !course) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/manage/courses/${id}/lessons`} className="p-2 rounded-xl hover:bg-slate-800 transition-colors">
          <ChevronLeft className="h-5 w-5 text-slate-400" />
        </Link>
        <div>
          <p className="text-xs text-slate-500">{course?.title}</p>
          <h1 className="text-xl font-bold text-white">Quản lý bài kiểm tra (Quiz)</h1>
        </div>
      </div>

      {/* Existing quizzes */}
      {existingQuizzes.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Bài kiểm tra hiện có ({existingQuizzes.length})</h2>
          <div className="grid gap-3">
            {existingQuizzes.map(quiz => (
              <Card key={quiz.id} className="border-brand-500/20 hover:border-brand-500/50 transition-colors">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                    <BarChart3 className="h-6 w-6 text-brand-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-white text-base">{quiz.title}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {quiz.timeLimit || 30} phút</span>
                      <span className="flex items-center gap-1"><Trophy className="h-3.5 w-3.5" /> Điểm đỗ: {quiz.passScore}%</span>
                      <span className="flex items-center gap-1"><PlusCircle className="h-3.5 w-3.5" /> {quiz.questionCount || 0} câu hỏi</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button size="sm" variant="outline" onClick={() => loadQuizForEdit(quiz.id)} className="gap-2">
                      <Edit2 className="h-3.5 w-3.5" /> Sửa
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(quiz.id)} className="gap-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white border-0">
                      <Trash2 className="h-3.5 w-3.5" /> Xóa
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit quiz form */}
      <Card className={editingQuizId ? "border-amber-500/30" : "border-slate-800"}>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {editingQuizId ? <Edit2 className="h-5 w-5 text-amber-400" /> : <PlusCircle className="h-5 w-5 text-brand-400" />}
              {editingQuizId ? "Chỉnh sửa bài kiểm tra" : "Tạo bài kiểm tra mới"}
            </div>
            {editingQuizId && (
              <Button size="sm" variant="ghost" onClick={resetForm} className="text-slate-400 hover:text-white">
                Hủy sửa
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quiz metadata */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Tiêu đề *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} className={inputClass} placeholder="Ví dụ: Kiểm tra cuối chương 1" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Mô tả</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className={`${inputClass} resize-none`} placeholder="Mô tả nội dung bài kiểm tra..." />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-300">Thời gian làm bài (phút)</label>
              <input type="number" value={timeLimit} onChange={e => setTimeLimit(Number(e.target.value))} min={1} max={180} className={inputClass} />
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
                    <button onClick={() => removeQuestion(qi)} className="p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-slate-600 transition-all flex-shrink-0 mt-0.5" title="Xóa câu hỏi này">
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
              {editingQuizId ? "Lưu thay đổi" : "Tạo bài kiểm tra"}
            </Button>
            <Link href={`/dashboard/manage/courses/${id}/lessons`}>
              <Button variant="outline" size="lg">Quay lại bài giảng</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
