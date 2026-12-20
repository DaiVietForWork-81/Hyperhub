import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type Dream = { school: string; score: string };

function PaperCrane({ className = '' }: { className?: string }) {
  return <img className={className} src="/paper-crane.webp" alt="" aria-hidden="true" />;
}

export function DreamScene({ dream, onClose }: { dream: Dream; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const musicRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    let active = true;
    const audio = audioRef.current;
    if (audio) audio.volume = 0.55;
    audio?.play().then(() => {
      if (active) setMusicPlaying(true);
    }).catch(() => {});
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        if (document.activeElement === closeRef.current && !event.shiftKey) {
          event.preventDefault();
          musicRef.current?.focus();
        } else if (document.activeElement === musicRef.current && event.shiftKey) {
          event.preventDefault();
          closeRef.current?.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      audio?.pause();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
      else document.querySelector<HTMLElement>('.hh-dream-saved button:last-of-type')?.focus();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().then(() => setMusicPlaying(true)).catch(() => {});
    else {
      audio.pause();
      setMusicPlaying(false);
    }
  };

  return createPortal(
    <div className="hh-dream-scene" role="dialog" aria-modal="true" aria-labelledby="dream-scene-title">
      <audio ref={audioRef} src="/dream-flight.mp3" loop preload="none" />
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
          <button ref={musicRef} type="button" onClick={toggleMusic}>{musicPlaying ? 'Tắt nhạc' : 'Bật nhạc'}</button>
          <button ref={closeRef} type="button" onClick={onClose}>Tiếp tục hành trình</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
