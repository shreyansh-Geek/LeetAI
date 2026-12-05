"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CourseBuildResponse } from "../types/course";
import { ModuleMaterials } from "../types/module";
import { Profile } from "@/app/chat/types/profile";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { useAuthStore } from "@/store/useAuthStore";
import { fetchCourseById } from "../utils/api";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export type BuildStatus =
  | "idle"
  | "fetching"
  | "loading"
  | "planning"
  | "planning_complete"
  | "youtube"
  | "youtube_complete"
  | "ranking"
  | "finalizing"
  | "indexing"
  | "success"
  | "error";

interface CourseBuildState {
  status: BuildStatus;
  error: string | null;
  course: CourseBuildResponse | null;
  hydrated: boolean;

  setHydrated: (v: boolean) => void;
  loadCourseById: (courseId: string) => Promise<void>;
  startBuild: (
    router: AppRouterInstance,
    profile: Profile,
    userSummary?: string
  ) => Promise<void>;

  setModuleMaterials: (moduleIndex: number, materials: ModuleMaterials) => void;
  setModuleCompleted: (moduleIndex: number, completed: boolean) => void;
  reset: () => void;
}

export const useCourseBuildStore = create<CourseBuildState>()(
  persist(
    (set) => ({
      status: "idle",
      error: null,
      course: null,
      hydrated: false,

      setHydrated: (hydrated) => set({ hydrated }),

      loadCourseById: async (courseId: string) => {
        set({ status: "fetching", error: null });
        try {
          const course = await fetchCourseById(courseId);
          set({ status: "success", course, error: null });
        } catch (err) {
          set({
            status: "error",
            error:
              err instanceof Error ? err.message : "Failed to load course.",
          });
        }
      },

      setModuleMaterials: (moduleIndex, materials) =>
        set((state) => {
          if (!state.course) return state;
          const updatedModules = state.course.modules.map((m, idx) =>
            idx === moduleIndex ? { ...m, materials } : m
          );
          return {
            course: {
              ...state.course,
              modules: updatedModules,
            },
          };
        }),

      setModuleCompleted: (moduleIndex, completed) =>
        set((state) => {
          if (!state.course) return state;
          const updatedModules = state.course.modules.map((m, idx) =>
            idx === moduleIndex ? { ...m, completed } : m
          );
          return {
            course: {
              ...state.course,
              modules: updatedModules,
            },
          };
        }),

      startBuild: async (router, profile, userSummary = "") => {
        set({
          status: "loading",
          error: null,
          course: null,
        });

        router.push("/course");

        try {
          const token = useAuthStore.getState().token;
          if (!token) throw new Error("Missing auth token.");

          const res = await fetch(`${BASE_URL}/course-build/start`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ profile, userSummary }),
          });

          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${await res.text()}`);
          }

          const reader = res.body?.getReader();
          if (!reader) throw new Error("No readable stream available.");

          const decoder = new TextDecoder("utf-8");
          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            let boundary = buffer.indexOf("\n\n");

            while (boundary !== -1) {
              const completeEvent = buffer.slice(0, boundary);
              buffer = buffer.slice(boundary + 2);

              if (completeEvent.startsWith("data: ")) {
                const jsonStr = completeEvent.substring(6).trim();
                if (!jsonStr) {
                  boundary = buffer.indexOf("\n\n");
                  continue;
                }

                try {
                  const data = JSON.parse(jsonStr);
                  if (data.status === "success") {
                    set({
                      status: "success",
                      course: data.course,
                      error: null,
                    });
                    if (typeof window !== "undefined" && data.course?.id) {
                      window.history.replaceState(
                        null,
                        "",
                        `/course?id=${data.course.id}`
                      );
                    }
                  } else if (data.status === "error") {
                    set({
                      status: "error",
                      error: data.message || "Course generation failed.",
                    });
                  } else {
                    set({ status: data.status as BuildStatus });
                  }
                } catch (err) {
                  console.error("JSON parse error on SSE chunk:", err);
                }
              }
              boundary = buffer.indexOf("\n\n");
            }
          }
        } catch (err) {
          set({
            status: "error",
            error:
              err instanceof Error
                ? err.message
                : "Failed to build course. Please try again.",
          });
        }
      },

      reset: () =>
        set({
          status: "idle",
          error: null,
          course: null,
        }),
    }),
    {
      name: "leetai-active-course",
      partialize: (state) =>
        state.status === "success" && state.course
          ? { status: state.status, course: state.course }
          : { status: "idle" as BuildStatus, course: null },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
