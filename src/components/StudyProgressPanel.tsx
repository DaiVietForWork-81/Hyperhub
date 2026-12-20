/**
 * src/components/StudyProgressPanel.tsx
 * Panel tiến độ học tập cá nhân: lịch sử làm bài (exam_attempts) + % khóa học (course_progress).
 * Dữ liệu thật từ Turso qua /api/study/exam_attempts + /api/courses/progress (Bearer Discord).
 */
import React, { useEffect, useState } from 'react';
import { History, TrendingUp, BookOpen, RefreshCw } from 'lucide-react';
import { fetchExamAttemptsTurso, fetchCourseProgressTurso, ExamAttemptRow } from '../utils/tursoClient';
import type { CoursesCatalogPayload } from '../courses/types';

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
  const [attempts, setAttempts] = useState<ExamAttemptRow[]>([]);
  const [courseStats, setCourseStats] = useState<{ courseId: string; done: number }[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([fetchExamAttemptsTurso(10), fetchCourseProgressTurso()])
      .then(([attemptsRes, progressRes]) => {
        setAttempts(attemptsRes);
        const byCourse = new Map<string, number>();
        for (const p of progressRes) {
          byCourse.set(p.course_id, (byCourse.get(p.course_id) || 0) + 1);
        }
        setCourseStats([...byCourse.entries()].map(([courseId, done]) => ({ courseId, done })));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const graded = attempts.filter((a) => a.raw_max > 0);
  const avgScore =
    graded.length > 0
      ? (graded.reduce((s, a) => s + (a.score_10 || 0), 0) / graded.length).toFixed(1)
      : '—';
  const totalMinutes = attempts.reduce((s, a) => s + (a.duration_minutes || 0), 0);

  return (
    <div className="rounded-2xl border border-[#32244d] bg-[#0D0A14] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <TrendingUp size={16} className="text-[#9B5CFF]" /> Tiến độ học tập
        </h3>
        <button
          type="button"
          onClick={load}
          className="p-2 min-h-[36px] min-w-[36px] rounded-lg hover:bg-white/10 text-[#B6A9D4]"
          aria-label="Làm mới"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Số liệu tổng hợp */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[#14101F] border border-[#242033] p-3 text-center">
          <p className="text-lg font-black text-[#FF4FCB] tabular-nums">{attempts.length}</p>
          <p className="text-[10px] text-[#B6A9D4] font-semibold">Lần thi</p>
        </div>
        <div className="rounded-xl bg-[#14101F] border border-[#242033] p-3 text-center">
          <p className="text-lg font-black text-emerald-400 tabular-nums">{avgScore}</p>
          <p className="text-[10px] text-[#B6A9D4] font-semibold">Điểm TB</p>
        </div>
        <div className="rounded-xl bg-[#14101F] border border-[#242033] p-3 text-center">
          <p className="text-lg font-black text-[#38BDF8] tabular-nums">{totalMinutes}</p>
          <p className="text-[10px] text-[#B6A9D4] font-semibold">Phút học</p>
        </div>
      </div>

      {/* Tiến độ khóa học */}
      {courseStats.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold text-[#FFB8E6] uppercase tracking-wider">Khóa học đang học</p>
          {courseStats.map((cs) => {
            const course = catalog?.courses.find((c) => c.id === cs.courseId);
            const total = course?.lessonsCount || 0;
            const pct = total > 0 ? Math.min(100, Math.round((cs.done / total) * 100)) : 0;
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
          <div className="text-xs text-[#B6A9D4] bg-[#14101F] border border-[#242033] rounded-xl p-3.5">
            Chưa có lịch sử làm bài.{' '}
            {onOpenExamVault && (
              <button type="button" onClick={onOpenExamVault} className="text-[#FF4FCB] font-bold hover:underline">
                Vào Kho đề thi ngay →
              </button>
            )}
          </div>
        ) : (
          attempts.slice(0, 5).map((a) => (
            <div key={a.id} className="flex items-center gap-2.5 text-xs px-3 py-2 rounded-lg bg-[#14101F] border border-[#242033]">
              <span
                className={`font-mono font-black tabular-nums ${
                  a.score_10 >= 8 ? 'text-emerald-400' : a.score_10 >= 5 ? 'text-amber-400' : 'text-rose-400'
                }`}
              >
                {a.score_10 > 0 ? a.score_10.toFixed(2) : '—'}
              </span>
              <span className="text-white/80 truncate flex-1 min-w-0">
                {a.subject || (a.doc_id ? `Đề #${a.doc_id}` : 'Bài kiểm tra')}
              </span>
              <span className="font-mono text-[10px] text-[#B6A9D4] shrink-0">{fmtDate(a.created_at)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudyProgressPanel;
