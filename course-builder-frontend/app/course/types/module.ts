export interface ModuleVideo {
  title: string;
  url: string;
  duration?: string | number;
  whyChosen?: string;
  reason?: string;
  scoreExplanation?: string;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ModuleAssignment {
  title: string;
  description: string;
  deliverables: string[];
  estimatedTime?: string;
}

export interface ModuleMaterials {
  summary: string;
  notes: string;
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
  assignment?: ModuleAssignment | null;
  generated_at?: string;
}

export interface CourseModule {
  title: string;
  description: string;
  duration: string;
  outcomes: string[];
  videos: ModuleVideo[];
  materials?: ModuleMaterials | null;
  completed?: boolean;
}