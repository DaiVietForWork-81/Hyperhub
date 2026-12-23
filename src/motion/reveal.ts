/**
 * Reveal runtime: MỘT IntersectionObserver dùng chung cho toàn trang.
 * Khi phần tử vào viewport → ghi data-revealed="true" trực tiếp lên DOM
 * (không setState, không re-render React), rồi ngừng quan sát phần tử đó.
 */

let observer: IntersectionObserver | null = null;
let scrollGuardAttached = false;
let scrollRaf = 0;
let lastSweep = 0;

const SWEEP_MIN_INTERVAL = 250;

const reveal = (el: Element) => {
  el.setAttribute('data-revealed', 'true');
  // Clear reveal stagger delay once settled so later hover/press transitions respond instantly.
  window.setTimeout(() => {
    (el as HTMLElement).style.transitionDelay = '0ms';
  }, 1200);
};

const sweepVisibleUnrevealed = () => {
  if (typeof window === 'undefined') return;
  const pending = document.querySelectorAll('[data-reveal]:not([data-revealed])');
  if (pending.length === 0) return;
  const triggerBottom = window.innerHeight - 16;
  // Read all geometry before mutating attributes to avoid interleaved forced reflows.
  const hits: Element[] = [];
  pending.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top <= triggerBottom && rect.bottom >= -160) {
      hits.push(el);
    }
  });
  hits.forEach((el) => {
    reveal(el);
    observer?.unobserve(el);
  });
};

const ensureScrollGuard = () => {
  if (scrollGuardAttached || typeof window === 'undefined') return;
  scrollGuardAttached = true;
  const onScroll = () => {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(() => {
      scrollRaf = 0;
      const now = performance.now();
      if (now - lastSweep < SWEEP_MIN_INTERVAL) return;
      lastSweep = now;
      sweepVisibleUnrevealed();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
};

const getObserver = (): IntersectionObserver | null => {
  if (observer) return observer;
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return null;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer?.unobserve(entry.target);
        }
      }
    },
    // Kích hoạt ngay khi phần tử chuẩn bị lọt vào viewport để thấy animation mượt mà
    { rootMargin: '80px 0px -36px 0px', threshold: 0 }
  );
  return observer;
};

/** Đăng ký phần tử. Trả về hàm hủy. */
export const observeReveal = (el: Element | null): (() => void) => {
  if (!el) return () => {};
  // Không có chế độ motion (reduced-motion / no JS class) → hiện ngay
  if (!document.documentElement.classList.contains('hh-motion')) {
    reveal(el);
    return () => {};
  }
  const rect = el.getBoundingClientRect();
  if (rect.top <= window.innerHeight * 0.96 && rect.bottom >= 0) {
    reveal(el);
    return () => {};
  }
  ensureScrollGuard();
  const io = getObserver();
  if (!io) {
    reveal(el);
    return () => {};
  }
  io.observe(el);
  return () => io.unobserve(el);
};

/**
 * Lưới an toàn: nếu vì lý do nào đó phần tử vẫn chưa reveal sau `ms`
 * (ví dụ tab ẩn, IO bị chặn, hoặc trình chụp toàn trang), hiện các phần tử đang trong tầm nhìn.
 */
export const revealAllAfter = (ms: number): (() => void) => {
  const id = window.setTimeout(() => {
    document.querySelectorAll('[data-reveal]:not([data-revealed])').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.5) reveal(el);
    });
  }, ms);
  return () => window.clearTimeout(id);
};
