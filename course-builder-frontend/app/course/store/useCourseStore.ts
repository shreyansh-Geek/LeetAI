"use client";

import { create } from "zustand";

interface CourseUIState {
  activeModuleIndex: number;
  sidebarOpen: boolean;
  tutorOpen: boolean;

  setActiveModule: (index: number) => void;
  toggleSidebar: () => void;
  toggleTutor: () => void;
  setTutorOpen: (open: boolean) => void;
}

export const useCourseStore = create<CourseUIState>((set) => ({
  activeModuleIndex: 0,
  sidebarOpen: true,
  tutorOpen: false,

  setActiveModule: (index) => set({ activeModuleIndex: index }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleTutor: () => set((state) => ({ tutorOpen: !state.tutorOpen })),
  setTutorOpen: (open) => set({ tutorOpen: open }),
}));