/**
 * motion/index.ts — Barrel + React hooks mỏng cho runtime motion.
 * Runtime thuần nằm ở ./capabilities, ./pointer, ./reveal, ./scroll.
 * Chính sách (reduced-motion / hh-motion / fine-pointer) đã được runtime
 * tự enforce — hooks không gate thêm.
 */
export {
  prefersReducedMotion,
  hasFinePointer,
  isLowPowerDevice,
  allowRichMotion,
  pointerTier,
  type PointerTier,
} from './capabilities';
export {
  pointerEffectsEnabled,
  addPointerFollower,
  bindSurfacePointer,
  bindMagnetic,
} from './pointer';
export { observeReveal, revealAllAfter } from './reveal';
export { onScrollFrame, scrollToElement, ANCHOR_OFFSET } from './scroll';

import { useEffect, useRef } from 'react';
import { bindSurfacePointer } from './pointer';
import { observeReveal } from './reveal';
import { onScrollFrame } from './scroll';

/** Reveal khi cuộn tới: ghi data-revealed trực tiếp lên DOM, không re-render. */
export const useReveal = <T extends HTMLElement = HTMLDivElement>() => {
  const ref = useRef<T | null>(null);
  useEffect(() => observeReveal(ref.current), []);
  return ref;
};

/** Spotlight/tilt cho bề mặt: ghi --px/--py (và --rx/--ry khi tilt > 0). */
export const useSurfacePointer = <T extends HTMLElement = HTMLDivElement>(tilt = 0) => {
  const ref = useRef<T | null>(null);
  useEffect(() => bindSurfacePointer(ref.current, { tilt }), [tilt]);
  return ref;
};

/** Mỗi frame scroll: callback ghi style trực tiếp, không setState. */
export const useScrollFrame = (fn: (scrollY: number, viewportH: number) => void) => {
  const saved = useRef(fn);
  saved.current = fn;
  useEffect(() => onScrollFrame((y, h) => saved.current(y, h)), []);
};
