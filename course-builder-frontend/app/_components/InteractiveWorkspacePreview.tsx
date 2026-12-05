"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Check,
  CheckCircle2,
  Circle,
  Pause,
  Play,
  RotateCw,
  Sparkles,
  X,
} from "lucide-react";

type StudyTab = "notes" | "flashcards" | "quiz" | "project";

interface DemoModule {
  num: string;
  slug: string;
  title: string;
  duration: string;
  videoTitle: string;
  videoMeta: string;
  notesBullets: string[];
  flashcard: { q: string; a: string };
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
  };
  project: {
    title: string;
    deliverables: string[];
  };
  tutor: {
    question: string;
    answer: string;
    followUps: { q: string; a: string }[];
    source: string;
  };
}

const DEMO_MODULES: DemoModule[] = [
  {
    num: "01",
    slug: "foundations-tooling",
    title: "Foundations & Tooling",
    duration: "4 DAYS",
    videoTitle: "Modern Python Typing, Asyncio & FastAPI Setup",
    videoMeta: "96% match · 28m · Fireship / TechWorld",
    notesBullets: [
      "Use Pydantic v2 models for strict request/response validation.",
      "Isolate dependencies with venv and pinned requirements.",
      "Configure async I/O event loops before adding DB drivers.",
    ],
    flashcard: {
      q: "Why does FastAPI rely on Python type hints at runtime?",
      a: "Pydantic inspects type annotations to validate payloads, coerce types, and auto-generate OpenAPI schemas.",
    },
    quiz: {
      question: "Which ASGI server runs FastAPI in production?",
      options: ["Gunicorn sync", "Uvicorn", "Flask Werkzeug", "LiveServer"],
      correctIndex: 1,
    },
    project: {
      title: "Typed Health & Config Microservice",
      deliverables: [
        "Set up Pydantic BaseSettings for .env parsing",
        "Expose /health endpoint with strict response schema",
      ],
    },
    tutor: {
      question: "When should I use async def vs def in FastAPI?",
      answer:
        "Use async def for non-blocking I/O like Motor, HTTPX, or Qdrant calls; FastAPI runs sync def routes in a threadpool automatically.",
      followUps: [
        {
          q: "Does Pydantic v2 slow down requests?",
          a: "No—Pydantic v2's core is written in Rust, making validation up to 20x faster than v1.",
        },
        {
          q: "How do I structure routers?",
          a: "Split endpoints into APIRouter modules under app/api/ and mount them cleanly in app/main.py.",
        },
      ],
      source: "Module 01 Transcript",
    },
  },
  {
    num: "02",
    slug: "core-architecture",
    title: "Core Architecture",
    duration: "1 WEEK",
    videoTitle: "Clean Service-Repository Pattern in FastAPI",
    videoMeta: "97% match · 41m · ArjanCodes",
    notesBullets: [
      "Keep routers thin—delegate business logic to services/.",
      "Encapsulate MongoDB Motor queries inside repositories/.",
      "Map ObjectId safely to string id at the serialization boundary.",
    ],
    flashcard: {
      q: "What problem does the Repository pattern solve?",
      a: "It decouples database driver details from business services, making storage swaps and unit tests effortless.",
    },
    quiz: {
      question: "Where should MongoDB ObjectId parsing live?",
      options: [
        "Inside React components",
        "Inside the repository layer",
        "Inside CSS modules",
        "In the browser URL",
      ],
      correctIndex: 1,
    },
    project: {
      title: "Decoupled Course Repository Layer",
      deliverables: [
        "Implement async CRUD with Motor client",
        "Handle InvalidId gracefully with 404 responses",
      ],
    },
    tutor: {
      question: "Why separate schemas from database models?",
      answer:
        "Schemas define the strict API contract and hide internal fields like hashed passwords or MongoDB _id objects.",
      followUps: [
        {
          q: "How does Motor differ from PyMongo?",
          a: "Motor provides non-blocking async I/O built for FastAPI's asyncio event loop.",
        },
        {
          q: "Can services call other services?",
          a: "Yes, keep orchestration in services while repositories stay focused on single-collection persistence.",
        },
      ],
      source: "Module 02 Transcript",
    },
  },
  {
    num: "03",
    slug: "api-design-auth",
    title: "API Design & Auth",
    duration: "1 WEEK",
    videoTitle: "FastAPI Dependency Injection & JWT Security",
    videoMeta: "Ranked #1 for module outcomes & duration fit",
    notesBullets: [
      "Hash passwords with bcrypt + per-user random salt.",
      "Sign stateless JWT access tokens with HS256 & expiration.",
      "Inject get_current_user via Depends() on protected routes.",
    ],
    flashcard: {
      q: "What does OAuth2PasswordBearer do in FastAPI?",
      a: "It extracts the Bearer token from the Authorization header and integrates directly with Swagger UI auth.",
    },
    quiz: {
      question: "Which HTTP status code fits an expired JWT?",
      options: ["200 OK", "401 Unauthorized", "404 Not Found", "500 Error"],
      correctIndex: 1,
    },
    project: {
      title: "JWT Auth & Protected Course Routes",
      deliverables: [
        "Implement /auth/signup and /auth/login endpoints",
        "Guard course CRUD routes with get_current_user",
      ],
    },
    tutor: {
      question: "Why use OAuth2PasswordBearer with JWT?",
      answer:
        "It extracts the Bearer token from the Authorization header and feeds it into FastAPI's dependency graph cleanly.",
      followUps: [
        {
          q: "Where should JWT_SECRET live?",
          a: "Load it from environment variables via Settings, never commit secrets into source control.",
        },
        {
          q: "Why bcrypt over SHA-256?",
          a: "Bcrypt includes built-in salting and adaptive work factor to resist GPU brute-force attacks.",
        },
      ],
      source: "Module 03 Transcript",
    },
  },
  {
    num: "04",
    slug: "vector-search-rag",
    title: "Vector Search & RAG",
    duration: "1 WEEK",
    videoTitle: "Qdrant Cloud Chunking, Embeddings & Citations",
    videoMeta: "99% match · 36m · LangChain & Qdrant",
    notesBullets: [
      "Chunk transcripts at ~900 chars with 150-char overlap.",
      "Create Qdrant payload indexes on course_id and module_index.",
      "Ground tutor prompts strictly in retrieved top-k chunks.",
    ],
    flashcard: {
      q: "Why use deterministic UUIDv5 point IDs in Qdrant?",
      a: "Re-indexing a course updates existing vectors idempotently without creating duplicate chunks.",
    },
    quiz: {
      question: "Why add overlap between consecutive text chunks?",
      options: [
        "To increase DB billing",
        "To preserve context across split boundaries",
        "To compress images",
        "To bypass CORS",
      ],
      correctIndex: 1,
    },
    project: {
      title: "Scoped Module RAG Pipeline",
      deliverables: [
        "Index YouTube transcripts into Qdrant Cloud",
        "Return clickable video source chips with answers",
      ],
    },
    tutor: {
      question: "What happens if module chunks are sparse?",
      answer:
        "The retriever falls back to course-wide similarity search in Qdrant and deduplicates overlapping sources automatically.",
      followUps: [
        {
          q: "Why index module_index as INTEGER?",
          a: "Qdrant Cloud requires explicit payload indexes for fast filtered vector search.",
        },
        {
          q: "How are hallucinations prevented?",
          a: "The system prompt instructs Gemini to answer strictly from retrieved context and cite the exact video.",
        },
      ],
      source: "Module 04 Transcript",
    },
  },
];

export function InteractiveWorkspacePreview() {
  const [activeIdx, setActiveIdx] = useState(2);
  const [activeTab, setActiveTab] = useState<StudyTab>("notes");
  const [autoPlay, setAutoPlay] = useState(true);
  const [completedMap, setCompletedMap] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: false,
    3: false,
  });
  const [flipped, setFlipped] = useState(false);
  const [pickedQuizOption, setPickedQuizOption] = useState<number | null>(null);
  const [customTutor, setCustomTutor] = useState<{
    q: string;
    a: string;
  } | null>(null);

  // Auto-tour smoothly cycles modules until user interacts
  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % DEMO_MODULES.length);
      setActiveTab("notes");
      setFlipped(false);
      setPickedQuizOption(null);
      setCustomTutor(null);
    }, 4800);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const activeModule = DEMO_MODULES[activeIdx];
  const doneCount = Object.values(completedMap).filter(Boolean).length;
  const pct = Math.round((doneCount / DEMO_MODULES.length) * 100);

  function selectModule(idx: number) {
    setAutoPlay(false);
    setActiveIdx(idx);
    setFlipped(false);
    setPickedQuizOption(null);
    setCustomTutor(null);
  }

  function toggleComplete(e: React.MouseEvent, idx: number) {
    e.stopPropagation();
    setAutoPlay(false);
    setCompletedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function selectTab(tab: StudyTab) {
    setAutoPlay(false);
    setActiveTab(tab);
    setFlipped(false);
    setPickedQuizOption(null);
  }

  const displayedQuestion =
    customTutor?.q ?? activeModule.tutor.question;
  const displayedAnswer =
    customTutor?.a ?? activeModule.tutor.answer;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-[11px] uppercase tracking-widest text-[#9C988E] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#24CFA6]" />
          Interactive Studio Preview 
        </span>
        <button
          type="button"
          onClick={() => setAutoPlay((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#161614] px-2.5 py-1 font-mono text-[10px] text-[#D6D1C7] hover:border-[#E8C547]/60 hover:text-[#E8C547] transition"
        >
          {autoPlay ? (
            <>
              <Pause className="w-3 h-3 text-[#24CFA6]" />
              LIVE TOUR
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-[#E8C547]" />
              RESUME TOUR
            </>
          )}
        </button>
      </div>

      {/* Main Preview Window */}
      <div className="rounded-2xl overflow-hidden bg-[#141412] border border-white/[0.1] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04),0_24px_60px_rgba(0,0,0,0.75)]">
        {/* Window Chrome */}
        <div className="h-10 px-4 border-b border-white/[0.07] bg-[#10100F] flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
          </div>

          <span className="font-mono text-[11px] text-[#7C786F] truncate">
            leetai.studio / course / {activeModule.slug}
          </span>

          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#24CFA6] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#24CFA6] animate-pulse" />
            RAG INDEXED
          </span>
        </div>

        {/* 3-Column Interactive Workspace */}
        <div className="grid lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]">
          {/* Left Column: Curriculum */}
          <div className="lg:col-span-3 p-4 bg-[#10100F]/65 space-y-3">
            <div className="pb-2.5 border-b border-white/[0.06] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#9C988E]">
                <span>CURRICULUM</span>
                <span className="text-[#24CFA6]">
                  {doneCount}/{DEMO_MODULES.length} · {pct}%
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
                <motion.div
                  className="h-full bg-[#24CFA6]"
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>

            <div className="space-y-1">
              {DEMO_MODULES.map((m, idx) => {
                const isActive = idx === activeIdx;
                const isDone = !!completedMap[idx];

                return (
                  <div
                    key={m.num}
                    onClick={() => selectModule(idx)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectModule(idx);
                      }
                    }}
                    className={`relative flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs cursor-pointer transition-all ${
                      isActive
                        ? "text-[#F4F1EA]"
                        : "text-[#9C988E] hover:bg-white/[0.03] hover:text-[#D6D1C7]"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="preview-active-module"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#1C1C18] border border-[#E5C05C]/40"
                      />
                    )}

                    <span className="relative z-10 truncate">
                      <span
                        className={`font-mono text-[10px] mr-2 ${
                          isActive ? "text-[#E5C05C]" : "text-[#636058]"
                        }`}
                      >
                        {m.num}
                      </span>
                      {m.title}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => toggleComplete(e, idx)}
                      aria-label={`Toggle ${m.title} complete`}
                      className="relative z-10 shrink-0 hover:scale-110 transition-transform"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#24CFA6]" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-[#4A473F] hover:text-[#9C988E]" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Center Column: Active Module + Live Study Pack */}
          <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModule.num}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#E5C05C]">
                    Module {activeModule.num} · {activeModule.duration}
                  </span>
                  <span className="rounded-md bg-[#14221E] border border-[#24CFA6]/30 px-2 py-0.5 font-mono text-[10px] text-[#24CFA6]">
                    Study Pack Ready
                  </span>
                </div>

                <h3 className="font-display text-lg font-semibold text-[#F4F1EA]">
                  {activeModule.title}
                </h3>

                {/* Video Row */}
                <div className="bg-[#0D0D0C] border border-white/[0.08] rounded-xl p-3 flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-[#1A1A17] flex items-center justify-center shrink-0">
                    <Play className="w-3 h-3 text-[#E5C05C] fill-current" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#F4F1EA] truncate">
                      {activeModule.videoTitle}
                    </p>
                    <p className="text-[11px] text-[#636058] truncate">
                      {activeModule.videoMeta}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Interactive Tab Switcher + Live Panel */}
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "notes", label: "Notes" },
                    { key: "flashcards", label: "Flashcards" },
                    { key: "quiz", label: "Quiz (5)" },
                    { key: "project", label: "Project" },
                  ] as { key: StudyTab; label: string }[]
                ).map((t) => {
                  const active = activeTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => selectTab(t.key)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                        active
                          ? "bg-[#E5C05C] text-[#0A0A09] font-semibold"
                          : "bg-[#191916] text-[#9C988E] hover:text-[#F4F1EA]"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Fixed-height interactive content well */}
              <div className="min-h-[122px] rounded-xl bg-[#0D0D0C] border border-white/[0.075] p-3.5 flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  {activeTab === "notes" && (
                    <motion.ul
                      key={`notes-${activeModule.num}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-1.5 text-[11px] text-[#C8C4BA]"
                    >
                      {activeModule.notesBullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono text-[#E5C05C]">·</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </motion.ul>
                  )}

                  {activeTab === "flashcards" && (
                    <motion.button
                      key={`fc-${activeModule.num}`}
                      type="button"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      onClick={() => {
                        setAutoPlay(false);
                        setFlipped((f) => !f);
                      }}
                      className={`w-full text-left rounded-lg p-2.5 border transition cursor-pointer ${
                        flipped
                          ? "bg-[#14221E] border-[#24CFA6]/45"
                          : "bg-[#151513] border-white/[0.08] hover:border-[#E5C05C]/45"
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] mb-1">
                        <span
                          className={
                            flipped ? "text-[#24CFA6]" : "text-[#E5C05C]"
                          }
                        >
                          {flipped ? "ANSWER" : "QUESTION"}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#636058]">
                          <RotateCw className="w-2.5 h-2.5" />
                          Click to flip
                        </span>
                      </div>
                      <p className="text-xs text-[#F4F1EA] leading-relaxed">
                        {flipped
                          ? activeModule.flashcard.a
                          : activeModule.flashcard.q}
                      </p>
                    </motion.button>
                  )}

                  {activeTab === "quiz" && (
                    <motion.div
                      key={`quiz-${activeModule.num}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-2"
                    >
                      <p className="text-[11px] font-medium text-[#F4F1EA]">
                        {activeModule.quiz.question}
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {activeModule.quiz.options.map((opt, oIdx) => {
                          const answered = pickedQuizOption !== null;
                          const isCorrect =
                            oIdx === activeModule.quiz.correctIndex;
                          const isPicked = pickedQuizOption === oIdx;

                          let cls =
                            "bg-[#161614] border-white/[0.08] text-[#C8C4BA] hover:border-[#E5C05C]/50";
                          if (answered) {
                            if (isCorrect) {
                              cls =
                                "bg-[#14221E] border-[#24CFA6]/60 text-[#24CFA6]";
                            } else if (isPicked) {
                              cls =
                                "bg-red-500/10 border-red-500/50 text-red-300";
                            }
                          }

                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setAutoPlay(false);
                                setPickedQuizOption(oIdx);
                              }}
                              className={`px-2 py-1.5 rounded-lg border text-[10px] text-left flex items-center justify-between gap-1 cursor-pointer transition ${cls}`}
                            >
                              <span className="truncate">{opt}</span>
                              {answered && isCorrect && (
                                <Check className="w-3 h-3 shrink-0" />
                              )}
                              {answered && isPicked && !isCorrect && (
                                <X className="w-3 h-3 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === "project" && (
                    <motion.div
                      key={`proj-${activeModule.num}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="space-y-1.5"
                    >
                      <p className="text-xs font-semibold text-[#E5C05C]">
                        {activeModule.project.title}
                      </p>
                      {activeModule.project.deliverables.map((d, i) => (
                        <p
                          key={i}
                          className="text-[11px] text-[#C8C4BA] flex items-start gap-2"
                        >
                          <span className="text-[#24CFA6] font-mono">✓</span>
                          <span>{d}</span>
                        </p>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive AI Tutor */}
          <div className="lg:col-span-4 p-5 bg-[#10100F]/45 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-[#24CFA6]/15 border border-[#24CFA6]/30 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-[#24CFA6]" />
                </div>
                <span className="text-xs font-semibold text-[#F4F1EA]">
                  AI Course Tutor
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#636058]">
                M{activeModule.num} SCOPE
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeModule.num}-${displayedQuestion}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
                className="space-y-2.5 min-h-[135px]"
              >
                <div className="ml-auto max-w-[88%] rounded-xl bg-[#1C1C18] border border-white/[0.08] px-3 py-2 text-[11px] text-[#F4F1EA]">
                  {displayedQuestion}
                </div>
                <div className="max-w-[94%] rounded-xl bg-[#151513] border border-white/[0.07] px-3 py-2.5 text-[11px] text-[#B8B4AB] leading-relaxed">
                  {displayedAnswer}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {activeModule.tutor.followUps.map((f) => {
                  const selected = customTutor?.q === f.q;
                  return (
                    <button
                      key={f.q}
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setCustomTutor(f);
                      }}
                      className={`text-[10px] px-2 py-1 rounded-lg border transition cursor-pointer ${
                        selected
                          ? "bg-[#E5C05C]/15 border-[#E5C05C]/60 text-[#E5C05C]"
                          : "bg-[#151513] border-white/[0.08] text-[#9C988E] hover:text-[#F4F1EA]"
                      }`}
                    >
                      Ask: {f.q}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#14221E] border border-[#24CFA6]/25 px-2.5 py-0.5 font-mono text-[10px] text-[#24CFA6]">
                  <Sparkles className="w-2.5 h-2.5" />
                  {activeModule.tutor.source}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}