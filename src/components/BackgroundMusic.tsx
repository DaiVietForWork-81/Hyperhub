import { useEffect, useRef, useState } from 'react';
import { Music2, VolumeX } from 'lucide-react';

export function BackgroundMusic() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem('orbit_music_off') !== 'true'; }
    catch { return true; }
  });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.28;
    if (!enabled) return;

    let active = true;
    const detach = () => {
      window.removeEventListener('pointerdown', start, true);
      window.removeEventListener('keydown', start, true);
    };
    const start = (event: Event) => {
      if ((event.target as Element)?.closest?.('.hh-bg-music-toggle')) return;
      audio
        .play()
        .then(() => {
          if (active) detach();
        })
        .catch(() => {});
    };
    // Thử phát ngay nếu browser cho phép; nếu bị chặn thì chờ tương tác thật đầu tiên
    audio
      .play()
      .then(() => {
        if (active) detach();
      })
      .catch(() => {
        if (!active) return;
        window.addEventListener('pointerdown', start, { capture: true });
        window.addEventListener('keydown', start, { capture: true });
      });

    return () => {
      active = false;
      detach();
    };
  }, [enabled]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextEnabled = audio.paused;
    setEnabled(nextEnabled);
    try { localStorage.setItem('orbit_music_off', String(!nextEnabled)); } catch {}
    if (nextEnabled) audio.play().catch(() => {});
    else audio.pause();
  };

  return (
    <>
      <audio
        ref={audioRef}
        src="/dream-flight.mp3"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        data-playing={playing}
        aria-pressed={playing}
        aria-label={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
        className="hh-bg-music-toggle"
      >
        {playing ? <Music2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
        <span>{playing ? 'Nhạc nền' : 'Bật nhạc nền'}</span>
      </button>
    </>
  );
}
