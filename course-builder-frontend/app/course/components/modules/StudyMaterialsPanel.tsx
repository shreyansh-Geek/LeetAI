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
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>(
    {}
  );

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
        err instanceof Error
          ? err.message
          : "Failed to generate study materials."
      );
    } finally {
      setLoading(false);
    }
  }

  if (!materials) {
    return (
      <div className="mt-6 rounded-2xl bg-gold-stripes border-2 border-black p-5 text-[#111110] shadow-[4px_4px_0px_#2A2925] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#111110] text-[#F3EFE6] px-2 py-0.5 font-mono text-[10px] font-semibold">
            <Sparkles className="w-3 h-3 text-[#E8C547]" />
            ON-DEMAND STUDY PACK
          </span>
          <h4 className="font-display text-base font-bold">
            Notes, Flashcards, Quiz &amp; Project Assignment
          </h4>
          <p className="text-xs font-medium text-[#111110]/80">
            Generated from this module&apos;s outcomes and fetched YouTube
            transcripts, then cached for instant review.
          </p>
          {error && (
            <p className="text-xs font-semibold text-red-900 bg-red-200/80 px-2.5 py-1 rounded-md mt-2">
              {error}
            </p>
          )}
        </div>

        <button
          onClick={() => handleGenerate(false)}
          disabled={loading || !courseId}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#111110] text-[#F3EFE6] text-xs font-bold hover:bg-[#242420] transition disabled:opacity-50 shrink-0 shadow-[2px_2px_0px_rgba(0,0,0,0.4)]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#E8C547]" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-[#E8C547]" />
              Generate Study Pack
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
    {
      key: "notes",
      label: "Notes & Summary",
      icon: <BookText className="w-3.5 h-3.5" />,
    },
    {
      key: "flashcards",
      label: `Flashcards (${materials.flashcards?.length || 0})`,
      icon: <Layers className="w-3.5 h-3.5" />,
    },
    {
      key: "quiz",
      label: `Quiz (${totalQuestions})`,
      icon: <HelpCircle className="w-3.5 h-3.5" />,
    },
    {
      key: "assignment",
      label: "Project",
      icon: <Hammer className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="mt-6 rounded-2xl border border-[#2A2925] bg-[#111110] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2925] pb-3.5">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                tab === t.key
                  ? "bg-[#E8C547] border-black text-[#111110] shadow-[2px_2px_0px_#2A2925]"
                  : "bg-[#161614] border-[#2A2925] text-[#A19D94] hover:text-[#F3EFE6] hover:border-[#3D3B34]"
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
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A2925] bg-[#161614] px-2.5 py-1.5 font-mono text-[11px] text-[#9E9A90] hover:text-[#E8C547] hover:border-[#E8C547]/50 transition disabled:opacity-50"
          title="Regenerate materials"
        >
          <RotateCw
            className={`w-3 h-3 ${loading ? "animate-spin text-[#E8C547]" : ""}`}
          />
          Regenerate
        </button>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      {/* NOTES & SUMMARY */}
      {tab === "notes" && (
        <div className="space-y-4 text-sm">
          {materials.summary && (
            <div className="rounded-xl bg-[#161614] border border-[#E8C547]/30 p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547] font-semibold mb-1.5">
                Executive Summary
              </p>
              <p className="text-[#D6D1C7] text-xs sm:text-sm leading-relaxed">
                {materials.summary}
              </p>
            </div>
          )}

          <div className="rounded-xl bg-[#161614] border border-[#2A2925] p-5">
            <MarkdownBlock content={materials.notes} />
          </div>
        </div>
      )}

      {/* FLASHCARDS */}
      {tab === "flashcards" && (
        <div className="grid sm:grid-cols-2 gap-3.5">
          {materials.flashcards?.map((card, idx) => {
            const flipped = !!flippedIdx[idx];
            return (
              <button
                key={idx}
                onClick={() =>
                  setFlippedIdx((prev) => ({ ...prev, [idx]: !prev[idx] }))
                }
                className={`text-left rounded-xl p-4 border transition-all min-h-[130px] flex flex-col justify-between ${
                  flipped
                    ? "bg-[#14221E] border-[#24CFA6]/60 shadow-[3px_3px_0px_#2A2925]"
                    : "bg-[#161614] border-[#2A2925] hover:border-[#E8C547]/60"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider font-semibold ${
                      flipped ? "text-[#24CFA6]" : "text-[#E8C547]"
                    }`}
                  >
                    {flipped ? "ANSWER" : `CARD ${String(idx + 1).padStart(2, "0")} • QUESTION`}
                  </span>
                  <span className="font-mono text-[10px] text-[#7C786F]">
                    CLICK TO FLIP
                  </span>
                </div>

                <p className="text-sm text-[#F3EFE6] mt-3 leading-relaxed">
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
            <div className="flex items-center justify-between rounded-xl bg-[#161614] border border-[#2A2925] px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-[#D6D1C7]">
                <Trophy className="w-4 h-4 text-[#E8C547]" />
                {answeredCount === totalQuestions ? (
                  <span>
                    Final Score:{" "}
                    <strong className="text-[#24CFA6] font-mono">
                      {correctCount} / {totalQuestions} (
                      {Math.round((correctCount / totalQuestions) * 100)}%)
                    </strong>
                  </span>
                ) : (
                  <span>
                    Progress:{" "}
                    <strong className="text-[#F3EFE6] font-mono">
                      {answeredCount} / {totalQuestions}
                    </strong>{" "}
                    answered
                  </span>
                )}
              </div>

              {answeredCount > 0 && (
                <button
                  onClick={() => setSelectedAnswers({})}
                  className="font-mono text-[11px] text-[#E8C547] hover:underline font-semibold"
                >
                  RETAKE QUIZ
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
                className="rounded-xl border border-[#2A2925] bg-[#161614] p-4 space-y-3"
              >
                <p className="text-sm font-semibold text-[#F3EFE6]">
                  <span className="font-mono text-xs text-[#E8C547] mr-2">
                    Q{qIdx + 1}.
                  </span>
                  {q.question}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isPicked = picked === oIdx;
                    const isCorrect = oIdx === q.correctIndex;
                    const optionLetter = String.fromCharCode(65 + oIdx);

                    let cls =
                      "bg-[#111110] border-[#2A2925] text-[#D6D1C7] hover:border-[#E8C547]/60";
                    if (answered) {
                      if (isCorrect) {
                        cls =
                          "bg-[#14221E] border-[#24CFA6] text-[#24CFA6]";
                      } else if (isPicked) {
                        cls =
                          "bg-red-500/10 border-red-500/70 text-red-300";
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
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 transition ${cls}`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono text-[11px] opacity-70">
                            {optionLetter}.
                          </span>
                          <span>{opt}</span>
                        </span>
                        {answered && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#24CFA6] shrink-0" />
                        )}
                        {answered && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && q.explanation && (
                  <p className="text-xs text-[#B8B4AB] bg-[#111110] rounded-xl p-3 border border-[#2A2925]">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#24CFA6] font-semibold mr-1.5">
                      Explanation:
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
        <div className="rounded-xl border border-[#2A2925] bg-[#161614] p-5 space-y-4">
          {materials.assignment ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#E8C547]">
                    MINI-PROJECT ASSIGNMENT
                  </span>
                  <h5 className="font-display text-base font-bold text-[#F3EFE6] mt-0.5">
                    {materials.assignment.title}
                  </h5>
                </div>
                {materials.assignment.estimatedTime && (
                  <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-[#111110] border border-[#2A2925] text-[#D6D1C7]">
                    {materials.assignment.estimatedTime}
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#B8B4AB] leading-relaxed">
                {materials.assignment.description}
              </p>

              {materials.assignment.deliverables?.length > 0 && (
                <div className="rounded-xl bg-[#111110] border border-[#2A2925] p-4">
                  <p className="font-mono text-[10px] font-semibold text-[#24CFA6] uppercase tracking-wider mb-2">
                    Deliverables
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#D6D1C7]">
                    {materials.assignment.deliverables.map((d, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-[#E8C547]">✓</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[#9E9A90]">No assignment generated.</p>
          )}
        </div>
      )}
    </div>
  );
}
