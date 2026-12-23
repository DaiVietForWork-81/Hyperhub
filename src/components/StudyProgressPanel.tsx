/**
 * src/components/StudyProgressPanel.tsx
 * Panel tiến độ học tập cá nhân: lịch sử làm bài (exam_attempts) + % khóa học (course_progress).
 * Dữ liệu thật từ Turso qua /api/study/exam_attempts + /api/courses/progress (Bearer Discord).
 */
import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { History, TrendingUp, BookOpen, RefreshCw, Loader2 } from 'lucide-react';
import {
  fetchExamAttemptsTurso,
  fetchCourseProgressTurso,
  fetchSrsCardsTurso,
  upsertSrsCardsTurso,
  ExamAttemptRow,
} from '../utils/tursoClient';
import {
  getSrsMistakeCards,
  mergeSrsCards,
  persistSrsCards,
  type SrsMistakeCard,
} from '../utils/moetScoring';
import type { CoursesCatalogPayload } from '../courses/types';
import { getInitialCoursesCatalog } from '../courses/coursesCatalog';
import { getStoredDiscordUser } from '../utils/discordAuth';

const SrsReviewModal = lazy(() =>
  import('./SrsReviewModal').then((m) => ({ default: m.SrsReviewModal })),
);

interface StudyProgressPanelProps {
  catalog?: CoursesCatalogPayload | null;
  onOpenExamVault?: () => void;
}

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
  } catch {
    return iso.slice(0, 10);
  }
};

export const StudyProgressPanel: React.FC<StudyProgressPanelProps> = ({ catalog, onOpenExamVault }) => {
  const effectiveCatalog = useMemo(() => catalog || getInitialCoursesCatalog(), [catalog]);
  const [attempts, setAttempts] = useState<ExamAttemptRow[]>([]);
  const [courseStats, setCourseStats] = useState<{ courseId: string; done: number; total: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [srsOpen, setSrsOpen] = useState(false);
  const [srsLoading, setSrsLoading] = useState(false);
  const [dueCards, setDueCards] = useState<SrsMistakeCard[]>(() =>
    getSrsMistakeCards().filter((c) => Date.parse(c.nextReviewAt) <= Date.now()),
  );
  const reqIdRef = useRef(0);

  const load = useCallback(() => {
    const id = ++reqIdRef.current;
    const userId = getStoredDiscordUser()?.id;
    setLoading(true);
    Promise.all([fetchExamAttemptsTurso(10), fetchCourseProgressTurso(), fetchSrsCardsTurso()])
      .then(([attemptsRes, progressRes, remoteCards]) => {
        if (id !== reqIdRef.current || userId !== getStoredDiscordUser()?.id) return;
        let cards = getSrsMistakeCards();
        if (remoteCards) {
          const { merged, toPush } = mergeSrsCards(cards, remoteCards);
          cards = merged;
          persistSrsCards(merged);
          if (toPush.length) void upsertSrsCardsTurso(toPush);
        }
        setDueCards(cards.filter((card) => Date.parse(card.nextReviewAt) <= Date.now()));
        setAttempts(attemptsRes);
        const byCourse = new Map<string, Set<string>>();
        for (const p of progressRes) {
          if (!byCourse.has(p.course_id)) byCourse.set(p.course_id, new Set());
          byCourse.get(p.course_id)!.add(p.lesson_id);
        }
        const stats = [...byCourse.entries()].map(([courseId, doneSet]) => {
          const course = effectiveCatalog.courses.find((c) => c.id === courseId);
          const validIds = course
            ? new Set(course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id)))
            : null;
          const done = validIds
            ? [...doneSet].filter((lid) => validIds.has(lid)).length
            : doneSet.size;
          const total = validIds ? validIds.size : course?.lessonsCount || 0;
          return { courseId, done, total };
        });
        setCourseStats(stats);
      })
      .catch(() => {})
      .finally(() => {
        if (id === reqIdRef.current) setLoading(false);
      });
  }, [effectiveCatalog]);

  useEffect(() => {
    load();
    return () => {
      reqIdRef.current += 1;
    };
  }, [load]);

  const openSrsReview = useCallback(async () => {
    setSrsLoading(true);
    const userId = getStoredDiscordUser()?.id;
    try {
      const local = getSrsMistakeCards();
      const remote = await fetchSrsCardsTurso();
      if (userId !== getStoredDiscordUser()?.id) return;
      let source = local;
      if (remote) {
        const { merged, toPush } = mergeSrsCards(local, remote);
        source = merged;
        persistSrsCards(merged);
        if (toPush.length > 0) void upsertSrsCardsTurso(toPush);
      }
      const now = Date.now();
      const due = source.filter((c) => Date.parse(c.nextReviewAt) <= now);
      setDueCards(due);
      if (due.length > 0) setSrsOpen(true);
    } finally {
      setSrsLoading(false);
    }
  }, []);

  const handleSrsReviewed = useCallback((updated: SrsMistakeCard) => {
    setDueCards((prev) => {
      const next = prev.filter((c) => c.id !== updated.id);
      if (next.length === 0) setSrsOpen(false);
      return next;
    });
  }, []);

  const graded = attempts.filter((a) => a.raw_max > 0 && a.is_partial_key !== true);
  const avgScore =
    graded.length > 0
      ? (graded.reduce((s, a) => s + (a.score_10 || 0), 0) / graded.length).toFixed(1)
      : '—';
  const totalMinutes = attempts.reduce((s, a) => s + (a.duration_minutes || 0), 0);
  const showSkeleton = loading && attempts.length === 0 && courseStats.length === 0;

  return (
    <div className="rounded-2xl border border-[#32244d] bg-[#0D0A14] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <TrendingUp size={16} className="text-[#9B5CFF]" /> Tiến độ học tập
          <span className="text-[10px] font-mono text-[#B6A9D4] font-normal">(10 lượt gần nhất)</span>
        </h3>
        <div className="flex items-center gap-1.5">
          {dueCards.length > 0 && (
            <button
              type="button"
              onClick={() => void openSrsReview()}
              disabled={srsLoading}
              className="min-h-[36px] px-2.5 rounded-lg border border-[#32244d] bg-[#14101F] text-[11px] font-semibold tabular-nums text-[#FFB8E6] hover:bg-[#7C3AED]/15 flex items-center gap-1.5 transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] disabled:opacity-50"
              aria-label={`Ôn ${dueCards.length} thẻ SRS đến hạn`}
            >
              {srsLoading && <Loader2 size={12} className="animate-spin" />}
              <span>Ôn {dueCards.length} thẻ</span>
            </button>
          )}
          <button
            type="button"
            onClick={load}
            className="p-2 min-h-[36px] min-w-[36px] rounded-lg hover:bg-white/10 text-[#B6A9D4]"
            aria-label="Làm mới"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {showSkeleton ? (
        <div className="space-y-3" aria-busy="true" aria-label="Đang tải tiến độ học tập">
          <div className="grid grid-cols-3 gap-2">
            <div className="h-[68px] rounded-xl skeleton-shimmer" />
            <div className="h-[68px] rounded-xl skeleton-shimmer" />
            <div className="h-[68px] rounded-xl skeleton-shimmer" />
          </div>
          <div className="h-10 rounded-xl skeleton-shimmer" />
          <div className="h-10 rounded-xl skeleton-shimmer" />
        </div>
      ) : (
        <>
          {/* Số liệu tổng hợp */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-[#14101F] border border-[#221a35] p-3 text-center">
              <p className="text-lg font-black text-[#FF4FCB] tabular-nums">{attempts.length}</p>
              <p className="text-[10px] text-[#B6A9D4] font-semibold">Lần thi</p>
            </div>
            <div className="rounded-xl bg-[#14101F] border border-[#221a35] p-3 text-center">
              <p className="text-lg font-black text-emerald-400 tabular-nums">{avgScore}</p>
              <p className="text-[10px] text-[#B6A9D4] font-semibold">Điểm TB</p>
            </div>
            <div className="rounded-xl bg-[#14101F] border border-[#221a35] p-3 text-center">
              <p className="text-lg font-black text-[#38BDF8] tabular-nums">{totalMinutes}</p>
              <p className="text-[10px] text-[#B6A9D4] font-semibold">Phút học</p>
            </div>
          </div>

          {/* Tiến độ khóa học */}
          {courseStats.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-bold text-[#FFB8E6] uppercase tracking-wider">Khóa học đang học</p>
              {courseStats.map((cs) => {
                const course = effectiveCatalog.courses.find((c) => c.id === cs.courseId);
                const pct = cs.total > 0 ? Math.min(100, Math.round((cs.done / cs.total) * 100)) : 0;
                return (
                  <div key={cs.courseId} className="flex items-center gap-2.5">
                    <BookOpen size={13} className="text-[#9B5CFF] shrink-0" />
                    <span className="text-xs text-white/85 truncate flex-1 min-w-0">
                      {course?.title || cs.courseId}
                    </span>
                    <div className="h-1.5 w-16 rounded-full bg-[#1d1a29] overflow-hidden shrink-0">
                      <div className="h-full bg-[#9B5CFF] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[10px] font-mono text-[#B6A9D4] tabular-nums w-10 text-right">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Lịch sử làm bài gần đây */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-[#FFB8E6] uppercase tracking-wider flex items-center gap-1.5">
              <History size={12} /> Lịch sử làm bài
            </p>
            {attempts.length === 0 ? (
              <div className="text-xs text-[#B6A9D4] bg-[#14101F] border border-[#221a35] rounded-xl p-3.5">
                Chưa có lịch sử làm bài.{' '}
                {onOpenExamVault && (
                  <button type="button" onClick={onOpenExamVault} className="text-[#FF4FCB] font-bold hover:underline">
                    Vào Kho đề thi ngay →
                  </button>
                )}
              </div>
            ) : (
              attempts.slice(0, 5).map((a) => (
                <div key={a.id} className="flex items-center gap-2.5 text-xs px-3 py-2 rounded-lg bg-[#14101F] border border-[#221a35]">
                  <span
                    className={`font-mono font-black tabular-nums ${
                      a.raw_max <= 0
                        ? 'text-[#B6A9D4]'
                        : a.score_10 >= 8
                        ? 'text-emerald-400'
                        : a.score_10 >= 5
                        ? 'text-amber-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {a.raw_max > 0 ? a.score_10.toFixed(2) : '—'}
                  </span>
                  {a.is_partial_key === true && (
                    <span className="shrink-0 text-[10px] text-[#B6A9D4]">tạm</span>
                  )}
                  <span className="text-white/80 truncate flex-1 min-w-0">
                    {a.subject || (a.doc_id ? `Đề #${a.doc_id}` : 'Bài kiểm tra')}
                  </span>
                  <span className="font-mono text-[10px] text-[#B6A9D4] shrink-0">{fmtDate(a.created_at)}</span>
                </div>
              ))
            )}
          </div>
        </>
      )}
      {srsOpen && dueCards.length > 0 && (
        <Suspense fallback={null}>
          <SrsReviewModal
            card={dueCards[0]}
            remainingCount={dueCards.length}
            open={srsOpen}
            onClose={() => setSrsOpen(false)}
            onReviewed={handleSrsReviewed}
          />
        </Suspense>
      )}
    </div>
  );
};

export default StudyProgressPanel;
