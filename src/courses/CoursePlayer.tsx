/**
 * src/courses/CoursePlayer.tsx
 * Trang học bài (Lesson Player) cho Phân hệ Khóa Học Orbit.
 * - Render lesson video / document / quiz (quiz chấm tự động client-side).
 * - Đánh dấu hoàn thành bài học → POST /api/courses/progress (Turso, cần Bearer Discord).
 * - Tự động enroll khóa học khi vào học (POST /api/courses/enroll).
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  PlayCircle,
  FileText,
  ListChecks,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Trophy,
} from 'lucide-react';
import type { CourseItem, CourseLesson, QuizQuestion } from './types';
import {
  markLessonCompleteTurso,
  enrollCourseTurso,
  fetchCourseProgressTurso,
} from '../utils/tursoClient';

interface CoursePlayerProps {
  course: CourseItem;
  onClose: () => void;
}

const flatLessons = (course: CourseItem): CourseLesson[] =>
  course.chapters.flatMap((ch) => ch.lessons);

const findChapterOf = (course: CourseItem, lessonId: string) =>
  course.chapters.find((ch) => ch.lessons.some((l) => l.id === lessonId));

const lessonTypeIcon = (type: CourseLesson['type']) =>
  type === 'video' ? <PlayCircle size={14} /> : type === 'document' ? <FileText size={14} /> : <ListChecks size={14} />;

export const CoursePlayer: React.FC<CoursePlayerProps> = ({ course, onClose }) => {
  const lessons = useMemo(() => flatLessons(course), [course]);
  const [currentId, setCurrentId] = useState<string>(lessons[0]?.id || '');
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const current = lessons.find((l) => l.id === currentId) || lessons[0];
  const progressPercent = lessons.length > 0 ? Math.round((completed.size / lessons.length) * 100) : 0;

  // Nạp tiến độ từ server + tự động đăng ký khóa (fire-and-forget, thất bại không chặn)
  useEffect(() => {
    void enrollCourseTurso(course.id).catch(() => {});
    void fetchCourseProgressTurso(course.id)
      .then((rows) => {
        setCompleted(new Set(rows.map((r) => r.lesson_id)));
      })
      .catch(() => {});
  }, [course.id]);

  const completeLesson = (lessonId: string) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      next.add(lessonId);
      return next;
    });
    void markLessonCompleteTurso(course.id, lessonId).catch(() => {});
  };

  const goLesson = (delta: number) => {
    const idx = lessons.findIndex((l) => l.id === currentId);
    const next = lessons[idx + delta];
    if (next) setCurrentId(next.id);
  };

  const gradeQuiz = (quiz: NonNullable<CourseLesson['quiz']>) => {
    let correct = 0;
    for (const q of quiz.questions) {
      if (quizAnswers[q.id] === q.answer) correct += 1;
    }
    return {
      correct,
      total: quiz.questions.length,
      percent: quiz.questions.length > 0 ? Math.round((correct / quiz.questions.length) * 100) : 0,
    };
  };

  const submitQuiz = () => {
    if (!current?.quiz) return;
    setQuizSubmitted(true);
    const { percent } = gradeQuiz(current.quiz);
    if (percent >= (current.quiz.passScorePercent || 60)) {
      completeLesson(current.id);
    }
  };

  const renderQuiz = (quiz: NonNullable<CourseLesson['quiz']>) => {
    const result = quizSubmitted ? gradeQuiz(quiz) : null;
    const passed = result ? result.percent >= (quiz.passScorePercent || 60) : false;
    return (
      <div className="space-y-4">
        {quiz.questions.map((q: QuizQuestion, qi: number) => (
          <div key={q.id} className="rounded-xl border border-[#32244d] bg-[#14101F] p-4">
            <p className="text-sm font-semibold text-[#F8F4FF] mb-3">
              <span className="text-[#9B5CFF] font-mono mr-2">C{qi + 1}.</span>
              {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((opt) => {
                const selected = quizAnswers[q.id] === opt.key;
                const isCorrect = quizSubmitted && opt.key === q.answer;
                const isWrongPick = quizSubmitted && selected && opt.key !== q.answer;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={quizSubmitted}
                    onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.key }))}
                    className={`w-full min-h-[44px] text-left px-3 py-2.5 rounded-lg border text-sm flex items-start gap-2.5 transition-colors ${
                      isCorrect
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-200'
                        : isWrongPick
                        ? 'border-rose-500/60 bg-rose-500/10 text-rose-200'
                        : selected
                        ? 'border-[#9B5CFF] bg-[#9B5CFF]/10 text-[#F8F4FF]'
                        : 'border-[#32244d] bg-[#0B0911] text-[#B6A9D4] hover:border-[#9B5CFF]/50'
                    }`}
                  >
                    <span className="font-mono font-bold shrink-0">{opt.key}.</span>
                    <span className="flex-1">{opt.text}</span>
                    {isCorrect && <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
            {quizSubmitted && q.explanation && (
              <p className="mt-2.5 text-xs text-[#B6A9D4] border-l-2 border-[#9B5CFF]/50 pl-3">
                💡 {q.explanation}
              </p>
            )}
          </div>
        ))}

        {result && (
          <div
            className={`rounded-xl border p-4 flex items-center gap-3 ${
              passed ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-amber-500/50 bg-amber-500/10'
            }`}
          >
            {passed ? <Trophy size={22} className="text-emerald-400" /> : <GraduationCap size={22} className="text-amber-400" />}
            <div className="flex-1">
              <p className="text-sm font-bold text-white">
                {result.correct}/{result.total} đúng — {result.percent}%{' '}
                {passed ? '(ĐẠT ✓)' : `(Cần ≥ ${quiz.passScorePercent || 60}%)`}
              </p>
              {!passed && (
                <button
                  type="button"
                  onClick={() => {
                    setQuizAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="text-xs text-[#FF4FCB] hover:underline mt-1"
                >
                  Làm lại bài kiểm tra
                </button>
              )}
            </div>
          </div>
        )}

        {!quizSubmitted && (
          <button
            type="button"
            onClick={submitQuiz}
            className="w-full min-h-[44px] rounded-xl bg-[#9B5CFF] hover:bg-[#8B47FF] text-white font-bold text-sm transition-colors"
          >
            Nộp bài kiểm tra
          </button>
        )}
      </div>
    );
  };

  const renderLessonContent = () => {
    if (!current) return <p className="text-sm text-[#B6A9D4]">Khóa học chưa có bài học.</p>;
    if (current.type === 'video' && current.videoUrl) {
      const embedUrl = current.videoUrl.includes('youtu')
        ? current.videoUrl.replace(/(?:www\.)?(?:m\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+).*$/, 'https://www.youtube.com/embed/$1')
        : current.videoUrl;
      return (
        <div className="space-y-3">
          <div className="aspect-video w-full rounded-xl overflow-hidden border border-[#32244d] bg-black">
            <iframe
              src={embedUrl}
              title={current.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
          <button
            type="button"
            onClick={() => completeLesson(current.id)}
            className="w-full min-h-[44px] rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold text-sm transition-colors"
          >
            ✓ Đã xem xong — Hoàn thành bài học
          </button>
        </div>
      );
    }
    if (current.type === 'document' && current.documentUrl) {
      return (
        <div className="space-y-3">
          <div className="rounded-xl border border-[#32244d] bg-[#14101F] p-5 text-sm text-[#B6A9D4] leading-relaxed">
            Tài liệu bài học: <span className="text-white font-semibold">{current.title}</span>. Mở tài liệu để học,
            sau đó đánh dấu hoàn thành bên dưới.
          </div>
          <a
            href={current.documentUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 w-full min-h-[44px] rounded-xl bg-[#9B5CFF] hover:bg-[#8B47FF] text-white font-bold text-sm transition-colors"
          >
            <FileText size={16} /> Mở tài liệu
          </a>
          <button
            type="button"
            onClick={() => completeLesson(current.id)}
            className="w-full min-h-[44px] rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold text-sm transition-colors"
          >
            ✓ Đã học xong — Hoàn thành bài học
          </button>
        </div>
      );
    }
    if (current.type === 'quiz' && current.quiz) {
      return renderQuiz(current.quiz);
    }
    return (
      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        Bài học dạng <b>{current.type}</b> chưa có nội dung (đang được cập nhật trên kho khóa học).
      </div>
    );
  };

  const chapter = findChapterOf(course, currentId);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-5xl sm:rounded-2xl bg-[#0B0911] border border-[#32244d] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="shrink-0 px-4 py-3 border-b border-[#32244d] flex items-center gap-3 bg-[#100B1A]">
          <GraduationCap size={20} className="text-[#9B5CFF] shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">{course.title}</p>
            <div className="flex items-center gap-2 mt-1">
              <div className="h-1.5 flex-1 rounded-full bg-[#1d1a29] overflow-hidden max-w-[220px]">
                <div className="h-full rounded-full bg-[#9B5CFF] transition-all" style={{ width: `${progressPercent}%` }} />
              </div>
              <span className="text-[11px] text-[#B6A9D4] font-mono">
                {completed.size}/{lessons.length} bài ({progressPercent}%)
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 text-[#B6A9D4] min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          {/* Sidebar danh sách bài — mobile: chip ngang, desktop: cột */}
          <div className="lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-[#32244d] bg-[#0E0B16]">
            <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto p-2 lg:max-h-[calc(92vh-140px)]">
              {lessons.map((l) => {
                const isActive = l.id === currentId;
                const isDone = completed.has(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      setCurrentId(l.id);
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className={`shrink-0 lg:w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-left text-xs transition-colors border ${
                      isActive
                        ? 'border-[#9B5CFF] bg-[#9B5CFF]/15 text-white'
                        : 'border-transparent text-[#B6A9D4] hover:bg-white/5'
                    }`}
                  >
                    <span className={isDone ? 'text-emerald-400' : 'text-[#6b5f85]'}>
                      {isDone ? <CheckCircle2 size={15} /> : lessonTypeIcon(l.type)}
                    </span>
                    <span className="truncate flex-1 min-w-0">
                      {l.index}. {l.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nội dung bài học */}
          <div className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6">
            <p className="text-[11px] font-mono text-[#9B5CFF] uppercase tracking-wider mb-1">
              {chapter?.title || 'Bài học'} · {current?.durationMinutes || 0} phút
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-white mb-4">{current?.title}</h2>
            {renderLessonContent()}

            {/* Điều hướng */}
            <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-[#32244d]">
              <button
                type="button"
                onClick={() => goLesson(-1)}
                disabled={lessons.findIndex((l) => l.id === currentId) <= 0}
                className="flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg border border-[#32244d] text-sm text-[#B6A9D4] hover:border-[#9B5CFF]/50 disabled:opacity-40"
              >
                <ChevronLeft size={15} /> Bài trước
              </button>
              {completed.has(currentId) && currentId !== lessons[lessons.length - 1]?.id && (
                <button
                  type="button"
                  onClick={() => goLesson(1)}
                  className="flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg bg-[#9B5CFF] text-white text-sm font-semibold hover:bg-[#8B47FF]"
                >
                  Bài tiếp theo <ChevronRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePlayer;
