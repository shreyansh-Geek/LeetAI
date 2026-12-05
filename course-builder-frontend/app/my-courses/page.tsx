"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  Plus,
  Search,
  Terminal,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { CourseBuildResponse } from "../course/types/course";
import { useCourseBuildStore } from "../course/store/useCourseBuildStore";
import { useCourseStore } from "../course/store/useCourseStore";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export default function MyCoursesPage() {
  const { hydrated, isAuthenticated } = useRequireAuth();
  const router = useRouter();
  const { token, logout } = useAuthStore();

  const [courses, setCourses] = useState<CourseBuildResponse[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    fetch(`${BASE_URL}/course-build/my-courses`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch courses");
        return res.json();
      })
      .then((data) => {
        setCourses(data.courses || []);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to fetch courses")
      )
      .finally(() => setLoading(false));
  }, [token]);

  const filteredCourses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        (c.title || "").toLowerCase().includes(q) ||
        (c.summary || "").toLowerCase().includes(q)
    );
  }, [courses, query]);

  if (!hydrated || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0E0E0D] bg-grid-subtle flex flex-col items-center justify-center gap-3 text-[#F3EFE6]">
        <Loader2 className="w-7 h-7 text-[#E8C547] animate-spin" />
        <span className="font-mono text-xs text-[#9E9A90]">
          LOADING LIBRARY…
        </span>
      </div>
    );
  }

  const loadCourse = (course: CourseBuildResponse) => {
    useCourseStore.setState({
      activeModuleIndex: 0,
      tutorOpen: false,
    });
    useCourseBuildStore.setState({
      status: "success",
      course,
      error: null,
    });
    router.push(course.id ? `/course?id=${course.id}` : "/course");
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen bg-[#0E0E0D] bg-grid-subtle text-[#F3EFE6] flex flex-col">
      {/* Studio Navbar */}
      <nav className="sticky top-0 z-50 border-b border-[#2A2925] bg-[#0E0E0D]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/chat" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#E8C547] border border-black flex items-center justify-center shadow-[2px_2px_0px_#2A2925]">
                <Terminal className="w-4 h-4 text-[#111110] stroke-[2.5]" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-[#F3EFE6]">
                LEET<span className="text-[#24CFA6]">AI</span>
              </span>
            </Link>
            <span className="hidden sm:inline-block font-mono text-[11px] text-[#7C786F] border-l border-[#2A2925] pl-3">
              LIBRARY // {courses.length} SAVED
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/chat"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8C547] text-[#111110] px-3.5 py-1.5 text-xs font-bold border border-black shadow-[2px_2px_0px_#2A2925] hover:bg-[#f0cf5a] transition"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              New Course
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#161614] px-3 py-1.5 text-xs font-medium text-[#A19D94] hover:border-red-500/40 hover:text-red-300 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl w-full mx-auto px-5 sm:px-8 py-10">
        {/* Header + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#2A2925] mb-8">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-widest text-[#E8C547]">
              PERSONAL CURRICULUM ARCHIVE
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F3EFE6] mt-1">
              My Courses
            </h1>
          </div>

          {courses.length > 0 && (
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-[#7C786F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search saved roadmaps..."
                className="w-full rounded-xl border border-[#2A2925] bg-[#161614] pl-10 pr-4 py-2 text-xs text-[#F3EFE6] placeholder:text-[#6F6C64] outline-none focus:border-[#E8C547] transition"
              />
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3">
            <Loader2 className="w-7 h-7 text-[#E8C547] animate-spin" />
            <span className="font-mono text-xs text-[#9E9A90]">
              LOADING YOUR ROADMAPS...
            </span>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-sm">
            {error}
          </div>
        ) : courses.length === 0 ? (
          <div className="tactile-card rounded-2xl p-12 text-center border-dashed border-[#3D3B34] max-w-xl mx-auto mt-8">
            <div className="w-14 h-14 rounded-2xl bg-[#1D1D1A] border border-[#2A2925] flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-6 h-6 text-[#E8C547]" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#F3EFE6] mb-2">
              No courses built yet
            </h3>
            <p className="text-sm text-[#9E9A90] mb-6 leading-relaxed">
              Chat with the LeetAI Course Architect to design your first
              personalized roadmap with ranked videos, study notes, and RAG
              tutoring.
            </p>
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 bg-[#E8C547] text-[#111110] px-6 py-3 rounded-xl font-bold text-sm border border-black shadow-[3px_3px_0px_#2A2925] hover:bg-[#f0cf5a] transition"
            >
              <Plus className="w-4 h-4" />
              Create Your First Course
            </Link>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="tactile-card rounded-2xl p-10 text-center">
            <p className="text-sm text-[#9E9A90]">
              No courses match &quot;{query}&quot;.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses &&
              filteredCourses.map((course, idx) => {
                const totalModules = course.modules?.length || 0;
                const doneModules = (course.modules || []).filter(
                  (m) => m.completed
                ).length;
                const pct =
                  totalModules > 0
                    ? Math.round((doneModules / totalModules) * 100)
                    : 0;

                return (
                  <div
                    key={course.id || `course-${idx}`}
                    onClick={() => loadCourse(course)}
                    className="group tactile-card rounded-2xl p-6 cursor-pointer hover:border-[#E8C547]/70 hover:-translate-y-1 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#9E9A90]">
                          <Calendar className="w-3.5 h-3.5 text-[#7C786F]" />
                          {course.created_at
                            ? format(new Date(course.created_at), "MMM d, yyyy")
                            : "Recently"}
                        </span>

                        <span className="inline-flex items-center gap-1 rounded-md bg-[#1D1D1A] border border-[#2A2925] px-2 py-0.5 font-mono text-[10px] text-[#D6D1C7] group-hover:border-[#E8C547]/50 group-hover:text-[#E8C547] transition">
                          OPEN
                          <ArrowUpRight className="w-3 h-3" />
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-[#F3EFE6] mb-2 line-clamp-2 group-hover:text-[#E8C547] transition-colors">
                        {course.title ||
                          (course.summary
                            ? course.summary.substring(0, 70) + "..."
                            : "Untitled Roadmap")}
                      </h3>

                      {course.summary && (
                        <p className="text-xs text-[#9E9A90] line-clamp-2 leading-relaxed">
                          {course.summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#2A2925] space-y-3">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono mb-1.5">
                          <span className="text-[#9E9A90] flex items-center gap-1">
                            <CheckCircle2
                              className={`w-3.5 h-3.5 ${
                                doneModules > 0
                                  ? "text-[#24CFA6]"
                                  : "text-[#5C584F]"
                              }`}
                            />
                            {doneModules}/{totalModules} modules
                          </span>
                          <span className="text-[#24CFA6] font-semibold">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#111110] overflow-hidden border border-[#2A2925]">
                          <div
                            className="h-full bg-[#24CFA6] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#A19D94]">
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-[#E8C547]" />
                          {totalModules} Modules
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                          <Clock className="w-3.5 h-3.5 text-[#7C786F]" />
                          {course.metadata?.totalTime || "Self-paced"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </main>
    </div>
  );
}
