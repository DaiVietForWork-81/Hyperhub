import React, { useEffect, useRef } from 'react';
import {
  ArrowRight,
  Microscope,
  Compass,
  Calculator,
  BookOpen,
  Globe,
  Atom,
  FlaskConical,
  Dna,
  Hourglass,
  Cpu,
  Laptop,
  Scale,
  Terminal,
  Code2,
  Trophy,
  Brain,
  Award,
  GraduationCap,
  ChevronDown,
} from 'lucide-react';
import { PixelWordmark } from './hh/PixelWordmark';
import { PixelButton } from './hh/Controls';
import { DiscordGlyph } from './hh/BrandGlyphs';
import { allowRichMotion } from '../motion/capabilities';

const SCHOOL_SUBJECTS = [
  { name: 'Toán Học', icon: Calculator, tone: '#8FA8FF' },
  { name: 'Ngữ Văn', icon: BookOpen, tone: '#FF8FB8' },
  { name: 'Tiếng Anh', icon: Globe, tone: '#7FD4FF' },
  { name: 'Vật Lý', icon: Atom, tone: '#FFC46B' },
  { name: 'Hóa Học', icon: FlaskConical, tone: '#6FE3B0' },
  { name: 'Sinh Học', icon: Dna, tone: '#8CE07A' },
  { name: 'Lịch Sử', icon: Hourglass, tone: '#FFA36B' },
  { name: 'Địa Lý', icon: Compass, tone: '#5FD6C8' },
  { name: 'Giáo Dục Công Dân', icon: Scale, tone: '#C49BFF' },
  { name: 'Công Nghệ', icon: Laptop, tone: '#6FD8F0' },
  { name: 'Tin Học', icon: Cpu, tone: '#9C9BFF' },
  { name: 'Khoa Học Tự Nhiên', icon: Microscope, tone: '#6FE3B0' },
  { name: 'Khoa Học Xã Hội', icon: BookOpen, tone: '#FF8FD0' },
];

const TECH_TOPICS = [
  { name: 'Python', icon: Terminal, tone: '#FFD86B' },
  { name: 'C / C++', icon: Code2, tone: '#8FA8FF' },
  { name: 'Lập Trình Thuật Toán', icon: Trophy, tone: '#FF8FD0' },
  { name: 'Lập Trình Cơ Bản & Nâng Cao', icon: Code2, tone: '#6FD8F0' },
  { name: 'Cấu Trúc Dữ Liệu & Thuật Toán', icon: Brain, tone: '#B89BFF' },
  { name: 'Phát Triển Web & Phần Mềm', icon: Laptop, tone: '#7FD4FF' },
  { name: 'Ôn Thi Chuyên & HSG', icon: Award, tone: '#F08BFF' },
  { name: 'Luyện Thi THPT Quốc Gia', icon: GraduationCap, tone: '#FF8F8F' },
  { name: 'Olympic Tin Học & Toán', icon: Trophy, tone: '#FFC46B' },
];

const PILLARS = [
  { word: 'LEARN', hint: 'Ôn đề thực chiến', d: 420 },
  { word: 'CHILL', hint: 'Giữ nhịp thư giãn', d: 520 },
  { word: 'CONNECT', hint: 'Cùng một quỹ đạo', d: 620 },
] as const;

const STARDUST = [
  { x: '8%', s: 6, dur: 22, delay: -4 },
  { x: '23%', s: 4, dur: 27, delay: -15 },
  { x: '41%', s: 5, dur: 24, delay: -9 },
  { x: '62%', s: 7, dur: 29, delay: -20 },
  { x: '78%', s: 4, dur: 21, delay: -2 },
  { x: '92%', s: 5, dur: 26, delay: -12 },
];

interface TopicItem {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
}

const StreamColumn: React.FC<{
  items: TopicItem[];
  direction: 'up' | 'down';
  label: string;
}> = ({ items, direction, label }) => (
  <div className={`hh-stream hh-stream--${direction}`}>
    <p className="sr-only">{label}</p>
    <div className="hh-marquee-track">
      {[0, 1].map((copy) => (
        <ul key={copy} className="hh-stream-list" aria-hidden={copy === 1 || undefined}>
          {items.map((t) => {
            const Icon = t.icon;
            return (
              <li
                key={t.name}
                className="hh-chip"
                style={{ ['--tone' as string]: t.tone }}
              >
                <Icon className="hh-chip-icon" aria-hidden="true" />
                <span>{t.name}</span>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  </div>
);

export const Hero: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      el.dataset.inview = String(entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const showStardust = allowRichMotion();

  return (
    <section ref={sectionRef} id="hero" className="hh-hero" data-inview="true" aria-labelledby="hero-title">
      {showStardust && (
        <div className="hh-petals" aria-hidden="true">
          {STARDUST.map((p, i) => (
            <span
              key={i}
              className="hh-petal"
              style={{
                ['--x' as string]: p.x,
                ['--s' as string]: `${p.s}px`,
                ['--dur' as string]: `${p.dur}s`,
                ['--delay' as string]: `${p.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="hh-hero-inner">
        <div className="hh-hero-main">
          <div className="hh-hero-mark" role="img" aria-label="Orbit | Vietnam">
            <PixelWordmark className="hh-wordmark" />
          </div>

          <h1 id="hero-title" className="hh-hero-lede">
            <span className="hh-accent-text">Kho đề chuẩn hóa</span>
            <br />
            &amp; cộng đồng ôn thi.
          </h1>

          <p className="hh-hero-sub hh-intro-rise" style={{ ['--d' as string]: '360ms' }}>
            Mỗi người có một quỹ đạo riêng, nhưng chúng ta gặp nhau tại Orbit để ôn đề thực chiến, bứt phá năng lực và cùng nhau tiến xa hơn. Cộng đồng ôn thi trên Discord (đang hoàn thiện), nhóm Messenger và lịch thi cập nhật theo ngày.
          </p>

          <ul className="hh-pillars" aria-label="Giá trị cốt lõi của Orbit">
            {PILLARS.map((p) => (
              <li key={p.word} className={`hh-pillar hh-tone-${p.word.toLowerCase()}`}>
                <span className="hh-pillar-word hh-intro-pixel" style={{ ['--d' as string]: `${p.d}ms` }}>
                  {p.word}
                </span>
                <span className="hh-pillar-hint hh-intro-fade" style={{ ['--d' as string]: `${p.d + 220}ms` }}>
                  {p.hint}
                </span>
              </li>
            ))}
          </ul>

          <div className="hh-hero-ctas">
            <span className="hh-intro-rise" style={{ ['--d' as string]: '660ms' }}>
              <PixelButton
                variant="primary"
                magnetic
                href="#chapter-learn"
                trailing={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                Lịch thi &amp; đếm ngược
              </PixelButton>
            </span>
            <span className="hh-intro-rise" style={{ ['--d' as string]: '740ms' }}>
              <PixelButton
                variant="ghost"
                href="https://discord.gg/D34HX87bGe"
                target="_blank"
                rel="noopener noreferrer"
                icon={<DiscordGlyph className="w-4 h-4" />}
              >
                Tham gia Discord
                <span className="sr-only"> (mở tab mới)</span>
              </PixelButton>
            </span>
          </div>

          <p className="hh-hero-live hh-intro-fade" style={{ ['--d' as string]: '840ms' }} aria-live="polite">
            <span className="hh-status" data-state="checking">
              <span className="hh-status-dot" aria-hidden="true" />
              Cộng đồng ôn thi trên Discord đang hoàn thiện
            </span>
          </p>
        </div>

        <aside className="hh-hero-streams hh-intro-fade" data-ui="hero-streams" style={{ ['--d' as string]: '700ms' }} aria-label="Môn học và chuyên đề">
          <StreamColumn items={SCHOOL_SUBJECTS} direction="up" label="Các môn học phổ thông" />
          <StreamColumn items={TECH_TOPICS} direction="down" label="Chuyên đề công nghệ và thi học sinh giỏi" />
        </aside>
      </div>

      <a href="#chapter-learn" className="hh-scroll-cue hh-intro-fade" style={{ ['--d' as string]: '1300ms' }}>
        <span>Cuộn xuống</span>
        <ChevronDown className="hh-scroll-cue-icon" aria-hidden="true" />
      </a>
    </section>
  );
};

export default Hero;
