"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { lessonService } from "@/services/lessonService";
import { Lesson } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatDuration } from "@/lib/utils";
import {
  ChevronLeft, ChevronRight, CheckCircle2, Loader2,
  FileText, Type, Video, BookOpen
} from "lucide-react";

// Convert any YouTube URL variant to an embed URL, return null for non-YouTube links
function getYouTubeEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    let videoId: string | null = null;
    if (u.hostname.includes("youtube.com")) {
      videoId = u.searchParams.get("v");
      // Handle /embed/... and /shorts/... paths
      if (!videoId) {
        const match = u.pathname.match(/\/(embed|shorts)\/([^/?]+)/);
        if (match) videoId = match[2];
      }
    } else if (u.hostname === "youtu.be") {
      videoId = u.pathname.slice(1).split("?")[0];
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

export default function LessonPlayerPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);
  const lastSentSeconds = useRef(0);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await lessonService.getLessonById(Number(id));
        const l = res.data.data;
        setLesson(l);
        // Load sibling lessons
        const siblingsRes = await lessonService.getLessonsByCourse(l.courseId);
        setAllLessons(siblingsRes.data.data);
      } catch {
        router.push("/dashboard/courses");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  // Progress tracking for video
  const sendProgress = useCallback((seconds: number) => {
    if (seconds - lastSentSeconds.current >= 10) {
      lessonService.updateProgress(Number(id), Math.floor(seconds)).catch(() => {});
      lastSentSeconds.current = seconds;
    }
  }, [id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handler = () => sendProgress(video.currentTime);
    video.addEventListener("timeupdate", handler);
    return () => video.removeEventListener("timeupdate", handler);
  }, [lesson, sendProgress]);

  const currentIndex = allLessons.findIndex((l) => l.id === Number(id));
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  const markComplete = async () => {
    if (!lesson) return;
    await lessonService.updateProgress(lesson.id, lesson.duration);
    setLesson({ ...lesson, isCompleted: true });
    if (nextLesson) router.push(`/dashboard/lessons/${nextLesson.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
      </div>
    );
  }

  if (!lesson) return null;

  const sidebarLessons = allLessons;

  return (
    <div className="animate-fade-in">
      <div className="flex gap-6 h-full">
        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Back */}
          <Link
            href={`/dashboard/courses/${lesson.courseId}`}
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" /> Back to Course
          </Link>

          {/* Video player */}
          {lesson.contentType === "VIDEO" && lesson.videoUrl && (
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
              {getYouTubeEmbed(lesson.videoUrl) ? (
                // YouTube video — use iframe to embed properly
                <iframe
                  src={getYouTubeEmbed(lesson.videoUrl)!}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={lesson.title}
                />
              ) : (
                // Direct file (Cloudinary, etc.) — use native HTML5 video with progress tracking
                <video
                  ref={videoRef}
                  src={lesson.videoUrl}
                  controls
                  className="w-full h-full"
                  autoPlay={false}
                />
              )}
            </div>
          )}

          {/* PDF viewer */}
          {lesson.contentType === "PDF" && lesson.pdfUrl && (
            <div className="rounded-2xl overflow-hidden border border-slate-700/50 bg-surface-800">
              <div className="flex items-center gap-3 p-4 border-b border-slate-700/50">
                <FileText className="h-5 w-5 text-brand-400" />
                <span className="text-sm font-medium text-white">PDF Document</span>
                <a
                  href={lesson.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto text-xs text-brand-400 hover:underline"
                >
                  Open in new tab
                </a>
              </div>
              <iframe
                src={lesson.pdfUrl}
                className="w-full h-[600px]"
                title={lesson.title}
              />
            </div>
          )}

          {/* Text content */}
          {lesson.contentType === "TEXT" && lesson.textContent && (
            <Card>
              <CardContent className="p-8">
                <div className="flex items-center gap-2 mb-6">
                  <Type className="h-5 w-5 text-brand-400" />
                  <span className="text-sm font-medium text-slate-400">Reading Material</span>
                </div>
                <div
                  className="prose prose-invert prose-slate max-w-none text-slate-300 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: lesson.textContent }}
                />
              </CardContent>
            </Card>
          )}

          {/* Lesson info */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant={lesson.isCompleted ? "success" : "secondary"}>
                      {lesson.isCompleted ? "✓ Hoàn thành" : lesson.contentType}
                    </Badge>
                    {lesson.isFree && <Badge variant="outline">Xem trước miễn phí</Badge>}
                  </div>
                  <h1 className="text-xl font-bold text-white mb-2">{lesson.title}</h1>
                  {lesson.description && (
                    <p className="text-slate-400 text-sm leading-relaxed">{lesson.description}</p>
                  )}
                </div>
                {!lesson.isCompleted && (
                  <Button onClick={markComplete} className="flex-shrink-0 gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Đánh dấu hoàn thành
                  </Button>
                )}
              </div>

              {/* Progress bar for video */}
              {lesson.contentType === "VIDEO" && lesson.duration > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-700/50">
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                    <span>Tiến độ xem</span>
                    <span>{formatDuration(lesson.watchedSeconds)} / {formatDuration(lesson.duration)}</span>
                  </div>
                  <Progress value={(lesson.watchedSeconds / lesson.duration) * 100} className="h-1.5" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between gap-4">
            {prevLesson ? (
              <Link href={`/dashboard/lessons/${prevLesson.id}`} className="flex-1">
                <Button variant="outline" className="w-full gap-2 justify-start">
                  <ChevronLeft className="h-4 w-4" />
                  <span className="truncate">{prevLesson.title}</span>
                </Button>
              </Link>
            ) : <div />}
            {nextLesson && (
              <Link href={`/dashboard/lessons/${nextLesson.id}`} className="flex-1">
                <Button className="w-full gap-2 justify-end">
                  <span className="truncate">{nextLesson.title}</span>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Sidebar: lesson list */}
        <div className="hidden xl:block w-72 flex-shrink-0">
          <div className="sticky top-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Danh sách bài giảng</h3>
              <span className="text-xs text-slate-500">
                {allLessons.filter(l => l.isCompleted).length}/{allLessons.length}
              </span>
            </div>
            {/* Mini progress */}
            <Progress
              value={allLessons.length ? (allLessons.filter(l => l.isCompleted).length / allLessons.length) * 100 : 0}
              className="h-1"
            />
            <div className="space-y-1 max-h-[600px] overflow-y-auto scrollbar-thin pr-1">
              {sidebarLessons.map((l, i) => (
                <Link key={l.id} href={`/dashboard/lessons/${l.id}`}>
                  <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                    l.id === Number(id)
                      ? "bg-brand-500/15 border border-brand-500/20"
                      : "hover:bg-slate-800/60"
                  }`}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-bold ${
                      l.isCompleted
                        ? "bg-green-500/20 border border-green-500/30"
                        : l.id === Number(id)
                        ? "bg-brand-500/20 border border-brand-500/30"
                        : "bg-slate-800 border border-slate-700"
                    }`}>
                      {l.isCompleted
                        ? <CheckCircle2 className="h-3 w-3 text-green-400" />
                        : <span className={l.id === Number(id) ? "text-brand-400" : "text-slate-500"}>{i + 1}</span>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium truncate ${
                        l.isCompleted ? "text-green-400" : l.id === Number(id) ? "text-brand-300" : "text-slate-400"
                      }`}>
                        {l.title}
                      </p>
                      <p className="text-[10px] text-slate-600">{formatDuration(l.duration)}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
