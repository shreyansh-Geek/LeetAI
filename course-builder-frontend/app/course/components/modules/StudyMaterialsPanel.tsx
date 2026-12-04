"use client";

import { useState } from "react";
import {
  BookText,
  Layers,
  HelpCircle,
  Hammer,
  Sparkles,
  Loader2,
  RotateCw,
  CheckCircle2,
  XCircle,
  Trophy,
} from "lucide-react";
import { ModuleMaterials } from "../../types/module";
import { fetchOrGenerateModuleMaterials } from "../../utils/api";
import { useCourseBuildStore } from "../../store/useCourseBuildStore";
import { MarkdownBlock } from "../common/MarkdownBlock";

interface Props {
  courseId?: string;
  moduleIndex: number;
  materials?: ModuleMaterials | null;
}

type TabKey = "notes" | "flashcards" | "quiz" | "assignment";

export function StudyMaterialsPanel({
  courseId,
  moduleIndex,
  materials,
}: Props) {
  const setModuleMaterials = useCourseBuildStore((s) => s.setModuleMaterials);

  const [tab, setTab] = useState<TabKey>("notes");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [flippedIdx, setFlippedIdx] = useState<Record<number, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  async function handleGenerate(regenerate = false) {
    if (!courseId || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetchOrGenerateModuleMaterials(
        courseId,
        moduleIndex,
        regenerate
      );
      setModuleMaterials(moduleIndex, res.materials);
      setFlippedIdx({});
      setSelectedAnswers({});
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate study materials."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!materials) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-[#24CFA6]/30 bg-[#0b1210] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h4 className="text-sm font-semibold text-[#24CFA6] flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            AI Study Pack (Notes, Flashcards, Quiz & Project)
          </h4>
          <p className="text-xs text-gray-400 mt-1">
            Generated on-demand from this module&apos;s outcomes and YouTube video transcripts.
          </p>
          {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
        </div>

        <button
          onClick={() => handleGenerate(false)}
          disabled={loading || !courseId}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#24CFA6] text-black text-xs font-semibold hover:bg-[#1fb893] transition disabled:opacity-50 shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Study Materials
            </>
          )}
        </button>
      </div>
    );
  }

  const totalQuestions = materials.quiz?.length || 0;
  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = (materials.quiz || []).reduce((acc, q, idx) => {
    return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
  }, 0);

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "notes", label: "Notes & Summary", icon: <BookText className="w-4 h-4" /> },
    {
      key: "flashcards",
      label: `Flashcards (${materials.flashcards?.length || 0})`,
      icon: <Layers className="w-4 h-4" />,
    },
    {
      key: "quiz",
      label: `Quiz (${totalQuestions})`,
      icon: <HelpCircle className="w-4 h-4" />,
    },
    { key: "assignment", label: "Project", icon: <Hammer className="w-4 h-4" /> },
  ];

  return (
    <div className="mt-6 rounded-xl border border-[#1f1f1f] bg-[#0c0c0c] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f1f1f] pb-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                tab === t.key
                  ? "bg-[#24CFA6] text-black"
                  : "bg-[#141414] text-gray-300 hover:bg-[#1b1b1b]"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => handleGenerate(true)}
          disabled={loading}
          className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-[#24CFA6] transition disabled:opacity-50"
          title="Regenerate materials"
        >
          <RotateCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Regenerate
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {/* NOTES & SUMMARY */}
      {tab === "notes" && (
        <div className="space-y-4 text-sm">
          {materials.summary && (
            <div className="rounded-lg bg-[#111] border border-[#24CFA6]/20 p-3.5">
              <p className="text-xs uppercase tracking-wider text-[#24CFA6] font-semibold mb-1">
                Executive Summary
              </p>
              <p className="text-gray-200 leading-relaxed">{materials.summary}</p>
            </div>
          )}

          <div className="rounded-lg bg-[#111] border border-[#1f1f1f] p-4">
            <MarkdownBlock content={materials.notes} />
          </div>
        </div>
      )}

      {/* FLASHCARDS */}
      {tab === "flashcards" && (
        <div className="grid sm:grid-cols-2 gap-3">
          {materials.flashcards?.map((card, idx) => {
            const flipped = !!flippedIdx[idx];
            return (
              <button
                key={idx}
                onClick={() =>
                  setFlippedIdx((prev) => ({ ...prev, [idx]: !prev[idx] }))
                }
                className={`text-left rounded-xl p-4 border transition min-h-[120px] flex flex-col justify-between ${
                  flipped
                    ? "bg-[#091915] border-[#24CFA6]/50"
                    : "bg-[#121212] border-[#1f1f1f] hover:border-[#24CFA6]/30"
                }`}
              >
                <span className="text-[10px] uppercase tracking-wider text-[#24CFA6]">
                  {flipped ? "Answer (click to flip)" : `Card ${idx + 1} • Question`}
                </span>
                <p className="text-sm text-gray-100 mt-2 leading-relaxed">
                  {flipped ? card.back : card.front}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* QUIZ */}
      {tab === "quiz" && (
        <div className="space-y-4">
          {totalQuestions > 0 && (
            <div className="flex items-center justify-between rounded-lg bg-[#111] border border-[#1f1f1f] px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-gray-300">
                <Trophy className="w-4 h-4 text-[#24CFA6]" />
                {answeredCount === totalQuestions ? (
                  <span>
                    Final Score:{" "}
                    <strong className="text-[#24CFA6]">
                      {correctCount} / {totalQuestions} (
                      {Math.round((correctCount / totalQuestions) * 100)}%)
                    </strong>
                  </span>
                ) : (
                  <span>
                    Progress:{" "}
                    <strong className="text-white">
                      {answeredCount} / {totalQuestions}
                    </strong>{" "}
                    answered
                  </span>
                )}
              </div>

              {answeredCount > 0 && (
                <button
                  onClick={() => setSelectedAnswers({})}
                  className="text-[#24CFA6] hover:underline font-medium"
                >
                  Retake Quiz
                </button>
              )}
            </div>
          )}

          {materials.quiz?.map((q, qIdx) => {
            const picked = selectedAnswers[qIdx];
            const answered = picked !== undefined;
            return (
              <div
                key={qIdx}
                className="rounded-xl border border-[#1f1f1f] bg-[#121212] p-4 space-y-3"
              >
                <p className="text-sm font-medium text-white">
                  {qIdx + 1}. {q.question}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isPicked = picked === oIdx;
                    const isCorrect = oIdx === q.correctIndex;
                    let cls =
                      "bg-[#0c0c0c] border-[#222] text-gray-300 hover:border-[#24CFA6]/40";
                    if (answered) {
                      if (isCorrect) {
                        cls =
                          "bg-emerald-500/15 border-emerald-500 text-emerald-200";
                      } else if (isPicked) {
                        cls = "bg-red-500/15 border-red-500 text-red-200";
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        disabled={answered}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({
                            ...prev,
                            [qIdx]: oIdx,
                          }))
                        }
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between transition ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        )}
                        {answered && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && q.explanation && (
                  <p className="text-xs text-gray-400 bg-[#0b0b0b] rounded-lg p-2.5 border border-[#1f1f1f]">
                    <span className="text-[#24CFA6] font-medium">
                      Explanation:{" "}
                    </span>
                    {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ASSIGNMENT */}
      {tab === "assignment" && (
        <div className="rounded-xl border border-[#1f1f1f] bg-[#121212] p-4 space-y-3">
          {materials.assignment ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h5 className="text-base font-semibold text-[#24CFA6]">
                  {materials.assignment.title}
                </h5>
                {materials.assignment.estimatedTime && (
                  <span className="text-xs px-2 py-0.5 rounded bg-[#1a1a1a] text-gray-300">
                    {materials.assignment.estimatedTime}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                {materials.assignment.description}
              </p>
              {materials.assignment.deliverables?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase mb-1">
                    Deliverables
                  </p>
                  <ul className="list-disc list-inside text-xs text-gray-300 space-y-1">
                    {materials.assignment.deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-gray-400">No assignment generated.</p>
          )}
        </div>
      )}
    </div>
  );
}