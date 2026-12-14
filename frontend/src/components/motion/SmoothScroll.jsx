import { useEffect } from 'react';
import Lenis from 'lenis';
import { prefersReducedMotion } from '../../lib/utils.js';

export default function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    const lenis = new Lenis({
      duration: 1.55,
      smoothWheel: true,
      wheelMultiplier: 0.82,
      touchMultiplier: 1.75,
      gestureOrientation: 'vertical',
      overscroll: false,
      easing: (t) => 1 - Math.pow(1 - t, 4.2),
    });

    window.__lenis = lenis;
    let frame;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  return null;
}
