import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, X, XCircle } from 'lucide-react';
import { reviewSrsCard, type SrsMistakeCard } from '../utils/moetScoring';
import { upsertSrsCardsTurso } from '../utils/tursoClient';

interface SrsReviewModalProps {
  card: SrsMistakeCard;
  remainingCount: number;
  open: boolean;
  onClose: () => void;
  onReviewed?: (card: SrsMistakeCard) => void;
}

export const SrsReviewModal: React.FC<SrsReviewModalProps> = ({
  card,
  remainingCount,
  open,
  onClose,
  onReviewed,
}) => {
  const [showAnswer, setShowAnswer] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setShowAnswer(false);
  }, [card.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleReview = useCallback(
    async (remembered: boolean) => {
      if (saving) return;
      const updated = reviewSrsCard(card.id, remembered);
      if (!updated) return;
      setSaving(true);
      try {
        await upsertSrsCardsTurso([updated]);
        onReviewed?.(updated);
      } finally {
        setSaving(false);
      }
    },
    [card.id, saving, onReviewed],
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ôn thẻ SRS đến hạn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[9992] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm hh-modal-backdrop-in"
    >
      <div
        className="w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-[#32244d] bg-[#0D0A14] p-5 sm:p-6 shadow-2xl hh-modal-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white truncate">
              {card.subject || 'Tổng hợp'} — Câu {card.questionNum}
            </h3>
            <p className="text-[11px] font-mono text-[#B6A9D4]">
              Còn {remainingCount} thẻ đến hạn · sai {card.mistakeCount} lần
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#B6A9D4] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
            aria-label="Đóng"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-[#14101F] border border-[#242033] p-4">
          <p className="text-[11px] text-[#B6A9D4] mb-2 uppercase tracking-wider font-bold">
            Câu hỏi
          </p>
          <p className="text-white text-sm leading-relaxed whitespace-pre-wrap">
            {card.questionText}
          </p>
          {Object.keys(card.options || {}).length > 0 && (
            <div className="mt-3 space-y-1.5">
              {Object.entries(card.options).map(([key, text]) => (
                <div
                  key={key}
                  className="text-xs text-white/85 rounded-lg px-2.5 py-1.5 bg-[#1d1a29] border border-[#242033]/60"
                >
                  <span className="font-mono font-bold text-[#C4A6FF] mr-1.5">{key}.</span>
                  {text}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-4">
          <button
            type="button"
            onClick={() => setShowAnswer((s) => !s)}
            className="w-full min-h-[44px] flex items-center justify-between rounded-xl border border-[#242033] bg-[#14101F] px-3.5 py-2 text-xs font-semibold text-[#B6A9D4] hover:bg-[#7C3AED]/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]"
            aria-label={showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}
          >
            <span>{showAnswer ? 'Ẩn đáp án' : 'Xem đáp án'}</span>
            {showAnswer ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
          {showAnswer && (
            <div className="mt-2.5 rounded-xl bg-[#7C3AED]/15 border border-[#7C3AED]/40 p-3 space-y-1 hh-reveal-in">
              <p className="text-[11px] text-[#FFB8E6] font-bold uppercase tracking-wider">
                Đáp án đúng
              </p>
              <p className="text-sm font-mono font-bold text-white whitespace-pre-wrap">
                {card.correctAnswer || '(Chưa có đáp án)'}
              </p>
              {card.userAnswer && (
                <p className="text-[11px] text-[#B6A9D4]">
                  Bạn đã chọn: <span className="font-mono text-rose-300">{card.userAnswer}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => void handleReview(false)}
            disabled={saving}
            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs sm:text-sm font-semibold text-rose-200 hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:opacity-50"
            aria-label="Quên — đặt lại về 1 ngày và tăng số lần sai"
          >
            <XCircle size={16} />
            <span>Quên (1 ngày)</span>
          </button>
          <button
            type="button"
            onClick={() => void handleReview(true)}
            disabled={saving}
            className="min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] px-3 py-2 text-xs sm:text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4FCB] disabled:opacity-50"
            aria-label="Nhớ — tăng chu kỳ ôn tập"
          >
            <CheckCircle2 size={16} />
            <span>Nhớ (tăng chu kỳ)</span>
          </button>
        </div>

        {saving && (
          <p className="mt-2.5 text-[11px] text-[#B6A9D4] text-center">
            Đang đồng bộ đám mây…
          </p>
        )}
      </div>
    </div>
  );
};

export default SrsReviewModal;
