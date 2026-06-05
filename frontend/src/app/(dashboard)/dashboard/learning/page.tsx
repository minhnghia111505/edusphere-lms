"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Enrollment } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import apiClient from "@/lib/apiClient";
import {
  BookOpen, CheckCircle2, Clock, PlayCircle,
  Award, Loader2, Trophy
} from "lucide-react";

export default function MyLearningPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  useEffect(() => {
    apiClient.get<{ data: { content: Enrollment[] } }>("/api/enrollments/my?size=50")
      .then((r) => setEnrollments(r.data.data.content || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = enrollments.filter((e) => {
    if (filter === "active")    return !e.completedAt;
    if (filter === "completed") return !!e.completedAt;
    return true;
  });

  const completed = enrollments.filter((e) => e.completedAt).length;
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
    : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">My Learning</h1>
        <p className="text-slate-400 mt-1">Track your enrolled courses and progress</p>
      </div>

      {/* Stats bar */}
      {!loading && enrollments.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Enrolled",    value: enrollments.length, icon: BookOpen,    color: "text-brand-400",  bg: "bg-brand-500/10" },
            { label: "Completed",   value: completed,           icon: Trophy,      color: "text-green-400",  bg: "bg-green-500/10" },
            { label: "Avg Progress",value: `${avgProgress}%`,   icon: CheckCircle2,color: "text-purple-400", bg: "bg-purple-500/10" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0`}>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <div>
                  <div className="text-lg font-bold text-white">{s.value}</div>
                  <div className="text-xs text-slate-500">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-surface-800 border border-slate-700/50 w-fit">
        {(["all", "active", "completed"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
              filter === f
                ? "bg-brand-500 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-20 text-center">
            <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-300 text-lg font-medium mb-2">
              {filter === "completed" ? "No completed courses" : "No courses enrolled"}
            </p>
            <p className="text-slate-500 text-sm mb-6">
              {filter === "completed" ? "Complete a course to see it here" : "Browse courses to start learning"}
            </p>
            <Link href="/dashboard/courses">
              <Button>Browse Courses</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((enrollment) => (
            <Card key={enrollment.id} className="hover:border-brand-500/20 transition-all group">
              <CardContent className="p-5">
                {/* Course icon + status */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-600/20 to-purple-600/20 border border-brand-500/20 flex items-center justify-center">
                    {enrollment.completedAt
                      ? <Award className="h-5 w-5 text-yellow-400" />
                      : <BookOpen className="h-5 w-5 text-brand-400" />
                    }
                  </div>
                  <Badge variant={enrollment.completedAt ? "success" : "default"}>
                    {enrollment.completedAt ? "Completed" : `${enrollment.progress}%`}
                  </Badge>
                </div>

                <h3 className="text-sm font-semibold text-white mb-1 line-clamp-2 group-hover:text-brand-300 transition-colors">
                  {enrollment.course.title}
                </h3>

                <p className="text-xs text-slate-500 mb-3 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Enrolled {formatDate(enrollment.enrolledAt)}
                </p>

                <Progress value={enrollment.progress} className="h-1.5 mb-4" />

                <Link href={`/dashboard/courses/${enrollment.course.id}`}>
                  <Button
                    size="sm"
                    variant={enrollment.completedAt ? "outline" : "default"}
                    className="w-full gap-2"
                  >
                    {enrollment.completedAt ? (
                      <><CheckCircle2 className="h-3.5 w-3.5" /> View Course</>
                    ) : (
                      <><PlayCircle className="h-3.5 w-3.5" /> Continue</>
                    )}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
