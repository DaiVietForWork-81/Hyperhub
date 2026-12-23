import React, { useEffect } from 'react';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ExamCountdown } from './components/ExamCountdown';
import { CommunityIntro } from './components/CommunityIntro';
import { CommunityChannels } from './components/CommunityChannels';
import { CoFounders } from './components/CoFounders';
import { Footer } from './components/Footer';
import { AmbientField } from './components/hh/Ambient';
import { ChapterRail, ChapterOpener } from './components/hh/Chapters';
import { Reveal } from './components/hh/Reveal';
import { sound } from './utils/audio';

export const App: React.FC = () => {
  useSmoothScroll(true);

  useEffect(() => {
    const onGlobalClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('button, a, [role="tab"], [role="checkbox"]');
      if (!target) return;
      if (target.classList.contains('hh-btn') || target.classList.contains('hh-sound-btn') || target.classList.contains('hh-nav-item') || target.classList.contains('hh-drawer-item')) {
        return;
      }
      if (target.getAttribute('role') === 'tab') {
        sound.playTick(true);
      } else {
        sound.playClick();
      }
    };
    document.addEventListener('click', onGlobalClick, { capture: true });
    return () => document.removeEventListener('click', onGlobalClick, { capture: true });
  }, []);

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-[#08060E] text-[#F8F5FF] selection:bg-pink-500/35 selection:text-pink-100">
      <a href="#main-content" className="hh-skip">Bỏ qua tới nội dung chính</a>
      <AmbientField mode="home" />

      <div className="hh-view-stage relative z-10 w-full min-h-dvh">
        <Navbar />
        <ChapterRail />

        <main id="main-content" className="hh-main">
          <Hero />

          {/* ───────── CHƯƠNG 1 · LEARN ───────── */}
          <div id="chapter-learn" className="hh-chapter hh-tone-learn">
            <ChapterOpener
              word="LEARN"
              title="Lịch thi & hành trang mùa thi."
              lede="Đếm ngược tới ngày thi, khung giờ từng môn, checklist phòng thi và các định hướng học tập của Orbit."
            />
            <section id="countdown-section" className="hh-section" aria-label="Đếm ngược mùa thi">
              <Reveal preset="fade">
                <ExamCountdown />
              </Reveal>
            </section>
            <CommunityIntro />
          </div>

          {/* ───────── CHƯƠNG 2 · CONNECT ───────── */}
          <div id="chapter-connect" className="hh-chapter hh-tone-connect">
            <ChapterOpener
              word="CONNECT"
              title="Cùng gặp nhau trên một quỹ đạo."
              lede="Những con đường khác nhau, dù bạn ôn thi vào 10 hay tốt nghiệp THPT, theo đuổi thuật toán hay Toán, Văn, Ngoại ngữ, luôn có người cùng tiến xa hơn tại Orbit."
            />
            <CommunityChannels />
            <CoFounders />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default App;
