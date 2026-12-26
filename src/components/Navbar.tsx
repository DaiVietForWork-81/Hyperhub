import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, X, Home, Calendar, Sparkles, MessageSquare, GraduationCap, Volume2, VolumeX, ExternalLink } from 'lucide-react';
import { PixelMark } from './hh/PixelMark';
import { DiscordGlyph } from './hh/BrandGlyphs';
import { sound } from '../utils/audio';
import { onScrollFrame, scrollToElement } from '../motion/scroll';

const KHOAHOC_URL = 'https://github.com/DaiVietForWork-81/khoahoc';
const DISCORD_URL = 'https://discord.gg/D34HX87bGe';

interface NavItem {
  key: string;
  href: string;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  external?: boolean;
  archived?: boolean;
}

const ALL_NAV_ITEMS: NavItem[] = [
  { key: 'home', href: '#hero', label: 'Trang chủ', mobileLabel: 'Trang chủ', icon: Home, archived: true },
  { key: 'learn', href: '#chapter-learn', label: 'Lịch thi', mobileLabel: 'Lịch thi & đếm ngược', icon: Calendar, archived: true },
  { key: 'intro', href: '#community-intro', label: 'Giới thiệu', mobileLabel: 'Giới thiệu Orbit', icon: Sparkles, archived: true },
  { key: 'community', href: '#community-channels', label: 'Cộng đồng', mobileLabel: 'Cộng đồng ôn thi', icon: MessageSquare, archived: true },
  { key: 'courses', href: KHOAHOC_URL, label: 'Khóa học', mobileLabel: 'Khóa học (Repo riêng)', icon: GraduationCap, external: true, archived: true },
];

// Tạm thời ẩn 5 mục điều hướng (26/12/2026) — bỏ `archived: true` để hiện lại.
const NAV_ITEMS = ALL_NAV_ITEMS.filter((item) => !item.archived);

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeKey, setActiveKey] = useState('home');
  const [soundEnabled, setSoundEnabled] = useState(() => sound.isEnabled());

  const listRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => sound.subscribe(setSoundEnabled), []);

  useEffect(() => {
    return onScrollFrame((scrollY, viewportH) => {
      const el = progressRef.current;
      if (!el) return;
      const max = Math.max(1, document.documentElement.scrollHeight - viewportH);
      const ratio = Math.min(1, Math.max(0, scrollY / max));
      el.style.transform = `scaleX(${ratio.toFixed(4)})`;
    });
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const next = window.scrollY > 24;
        setIsScrolled((prev) => (prev === next ? prev : next));
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const moveIndicator = useCallback((key: string, instant = false) => {
    const list = listRef.current;
    const ind = indicatorRef.current;
    const el = itemRefs.current[key];
    if (!list || !ind || !el) return;
    const host = ind.parentElement ?? list;
    const lr = host.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const scale = host.offsetWidth > 0 ? lr.width / host.offsetWidth : 1;
    if (instant) ind.style.transition = 'none';
    ind.style.width = `${r.width / scale}px`;
    ind.style.transform = `translate3d(${(r.left - lr.left) / scale - host.clientLeft}px, 0, 0)`;
    ind.style.opacity = '1';
    if (instant) {
      void ind.offsetWidth;
      ind.style.transition = '';
    }
  }, []);

  useLayoutEffect(() => {
    moveIndicator(activeKey, true);
    const onResize = () => moveIndicator(activeKey, true);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(() => moveIndicator(activeKey, true)).catch(() => {});
    return () => window.removeEventListener('resize', onResize);
  }, [activeKey, moveIndicator]);

  useEffect(() => {
    if (!menuOpen) return;
    const lenis = (window as Window & { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const id = window.setTimeout(() => drawerRef.current?.querySelector<HTMLElement>('a, button')?.focus(), 60);
    return () => {
      lenis?.start();
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(id);
    };
  }, [menuOpen]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    sound.playNavSwitch();
    setMenuOpen(false);
    if (item.external) return;
    const id = item.href.replace(/^#/, '');
    const target = document.getElementById(id);
    if (target) {
      event.preventDefault();
      setActiveKey(item.key);
      scrollToElement(target);
    }
  };

  return (
    <header className="hh-header" data-scrolled={isScrolled} data-menu={menuOpen}>
      <div className="hh-header-inner">
        <button
          type="button"
          onClick={() => {
            sound.playNavSwitch();
            setMenuOpen(false);
            setActiveKey('home');
            scrollToElement(document.getElementById('hero'));
          }}
          onPointerEnter={() => sound.playHover()}
          className="hh-brand"
          aria-label="Orbit · Về trang chủ"
        >
          <PixelMark className="hh-brand-mark" />
          <span className="hh-brand-name" aria-hidden="true">
            Orbit<span>.</span>
          </span>
        </button>

        {NAV_ITEMS.length > 0 && (
          <nav className="hh-nav" aria-label="Điều hướng chính" onPointerLeave={() => moveIndicator(activeKey)}>
            <span ref={indicatorRef} className="hh-nav-indicator" aria-hidden="true" />
            <ul ref={listRef} className="hh-nav-list">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.key === activeKey && !item.external;
                return (
                  <li key={item.key}>
                    <a
                      ref={(el) => {
                        itemRefs.current[item.key] = el;
                      }}
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      className="hh-nav-item"
                      aria-current={active ? 'page' : undefined}
                      onPointerEnter={() => {
                        sound.playHover();
                        moveIndicator(item.key);
                      }}
                      onFocus={() => moveIndicator(item.key)}
                      onBlur={() => moveIndicator(activeKey)}
                      onClick={(e) => handleNavClick(e, item)}
                    >
                      <Icon className="hh-nav-icon" aria-hidden="true" />
                      <span>{item.label}</span>
                      {item.external && <ExternalLink className="w-3 h-3 opacity-60" aria-hidden="true" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="hh-header-actions" style={NAV_ITEMS.length === 0 ? { marginLeft: 'auto' } : undefined}>
          <button
            type="button"
            onClick={() => sound.toggle()}
            onPointerEnter={() => sound.playHover()}
            className="hh-sound-btn"
            data-active={soundEnabled}
            aria-label={soundEnabled ? 'Tắt âm thanh tương tác' : 'Bật âm thanh tương tác'}
            title={soundEnabled ? 'Âm thanh Orbit: Đang bật (Bấm để tắt)' : 'Âm thanh Orbit: Đang tắt (Bấm để bật)'}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <a
            href={DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            onPointerEnter={() => sound.playHover()}
            className="hh-link-btn"
          >
            <DiscordGlyph className="w-4 h-4" />
            <span>Discord (đang hoàn thiện)</span>
            <span className="sr-only"> (mở tab mới)</span>
          </a>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="hh-menu-toggle"
          aria-label={menuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          aria-expanded={menuOpen}
          aria-controls="hh-mobile-drawer"
          onClick={() => {
            sound.playClick();
            setMenuOpen((v) => !v);
          }}
        >
          <span className="hh-menu-icon" data-open={menuOpen}>
            {menuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
          </span>
        </button>
      </div>
      <div ref={progressRef} className="hh-scroll-progress" aria-hidden="true" />

      <div
        id="hh-mobile-drawer"
        ref={drawerRef}
        className="hh-drawer"
        data-open={menuOpen}
        inert={!menuOpen}
        aria-hidden={!menuOpen}
      >
        <button
          type="button"
          className="hh-drawer-scrim"
          aria-label="Đóng menu điều hướng"
          onClick={() => setMenuOpen(false)}
        />
        <div className="hh-drawer-panel">
          {NAV_ITEMS.length > 0 && (
            <nav aria-label="Điều hướng di động">
              <ul className="hh-drawer-list">
                {NAV_ITEMS.map((item, i) => {
                  const Icon = item.icon;
                  const active = item.key === activeKey && !item.external;
                  return (
                    <li key={item.key} style={{ ['--i' as string]: i }}>
                      <a
                        href={item.href}
                        target={item.external ? '_blank' : undefined}
                        rel={item.external ? 'noopener noreferrer' : undefined}
                        className="hh-drawer-item"
                        aria-current={active ? 'page' : undefined}
                        onClick={(e) => handleNavClick(e, item)}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                        <span>{item.mobileLabel}</span>
                        {item.external && <ExternalLink className="w-3.5 h-3.5 opacity-60 ml-auto" aria-hidden="true" />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
          <div className="hh-drawer-foot" style={NAV_ITEMS.length === 0 ? { marginTop: 0, paddingTop: 0 } : undefined}>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="hh-drawer-discord"
            >
              <DiscordGlyph className="w-4 h-4" />
              <span>Tham gia Discord (đang hoàn thiện)</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
