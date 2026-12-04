import { CourseBuildResponse } from "../types/course";
import { ModuleMaterials } from "../types/module";
import { useAuthStore } from "@/store/useAuthStore";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

function authHeaders(): HeadersInit {
  const token = useAuthStore.getState().token;
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function fetchCourseById(
  courseId: string
): Promise<CourseBuildResponse> {
  const res = await fetch(`${BASE_URL}/courses/${courseId}`, {
    headers: authHeaders(),
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function updateModuleProgress(
  courseId: string,
  moduleIndex: number,
  completed: boolean
): Promise<{ module_index: number; completed: boolean }> {
  const res = await fetch(
    `${BASE_URL}/courses/${courseId}/modules/${moduleIndex}/progress`,
    {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ completed }),
    }
  );
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function fetchOrGenerateModuleMaterials(
  courseId: string,
  moduleIndex: number,
  regenerate = false
): Promise<{ materials: ModuleMaterials; cached: boolean }> {
  const res = await fetch(
    `${BASE_URL}/courses/${courseId}/modules/${moduleIndex}/materials?regenerate=${regenerate}`,
    {
      method: "POST",
      headers: authHeaders(),
    }
  );
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export interface TutorSource {
  title: string;
  url: string;
  type: string;
  moduleTitle: string;
}

export interface TutorAskResponse {
  answer: string;
  sources: TutorSource[];
}

export async function askCourseTutor(payload: {
  course_id: string;
  question: string;
  module_index: number | null;
  history: { role: string; text: string }[];
}): Promise<TutorAskResponse> {
  const res = await fetch(`${BASE_URL}/tutor/ask`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}