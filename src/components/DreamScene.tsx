import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

type Dream = { school: string; score: string };

function PaperCrane({ className = '' }: { className?: string }) {
  return <img className={className} src="/paper-crane.webp" alt="" aria-hidden="true" />;
}

export function DreamScene({ dream, onClose }: { dream: Dream; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const musicBtn = document.querySelector<HTMLButtonElement>('.hh-bg-music-toggle');
        if (musicBtn && closeRef.current) {
          event.preventDefault();
          if (document.activeElement === closeRef.current) musicBtn.focus();
          else closeRef.current.focus();
        } else {
          event.preventDefault();
          closeRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
      else document.querySelector<HTMLElement>('.hh-dream-saved button:last-of-type')?.focus();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return createPortal(
    <div className="hh-dream-scene" role="dialog" aria-modal="true" aria-labelledby="dream-scene-title">
      <div className="hh-dream-scene-landscape" aria-hidden="true" />
      <div className="hh-dream-scene-shade" aria-hidden="true" />
      <div className="hh-dream-scene-flock" aria-hidden="true">
        <PaperCrane className="hh-scene-crane hh-scene-crane--1" />
        <PaperCrane className="hh-scene-crane hh-scene-crane--2" />
        <PaperCrane className="hh-scene-crane hh-scene-crane--3" />
        <PaperCrane className="hh-scene-crane hh-scene-crane--4" />
        <PaperCrane className="hh-scene-crane hh-scene-crane--5" />
      </div>
      <div className="hh-dream-scene-own" aria-hidden="true">
        <PaperCrane className="hh-scene-crane hh-scene-crane--own" />
      </div>
      <div className="hh-dream-scene-content">
        <p className="hh-dream-scene-eyebrow">Một nguyện vọng đã cất cánh</p>
        <h2 id="dream-scene-title">Hạc giấy của bạn đang bay cùng những ước mơ khác</h2>
        <div className="hh-dream-scene-note">
          <span>NGUYỆN VỌNG 1</span>
          <strong>{dream.school}</strong>
          <p>Mục tiêu: {dream.score}</p>
        </div>
        <div className="hh-dream-scene-actions">
          <button ref={closeRef} type="button" onClick={onClose}>Tiếp tục hành trình</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
