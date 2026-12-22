import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
}

/**
 * Lightweight IntersectionObserver scroll reveal (0 KB external library overhead).
 * Uses GPU-composited opacity + transform only.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delayMs = 0,
  direction = 'up',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dirClass =
    direction === 'left'
      ? 'reveal-left'
      : direction === 'right'
        ? 'reveal-right'
        : direction === 'scale'
          ? 'reveal-scale'
          : '';

  return (
    <div
      ref={ref}
      className={cn('reveal-base', dirClass, visible && 'is-visible', className)}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
    >
      {children}
    </div>
  );
};

/**
 * Thin champagne gold scroll progress line attached to sticky header bottom.
 */
export const ScrollProgressBar: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0);
      rafId = 0;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="h-[2px] w-full bg-transparent overflow-hidden"
    >
      <div
        className="h-full bg-[#C8A96B] origin-left will-change-transform"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
};

/**
 * Seamless infinite horizontal editorial ticker (pauses on hover).
 */
export const MarqueeTicker: React.FC<{ items: string[]; className?: string }> = ({
  items,
  className,
}) => {
  const repeated = [...items, ...items];
  return (
    <div className={cn('marquee-wrapper overflow-hidden bg-[#142C24] text-[#F8F5EC] py-3 border-y border-[#C8A96B]/25', className)}>
      <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
        {repeated.map((label, idx) => (
          <div key={idx} className="inline-flex items-center gap-10">
            <span className="text-xs font-medium tracking-wide text-[#F8F5EC]/90">
              {label}
            </span>
            <span className="text-[#C8A96B] text-xs" aria-hidden="true">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Smooth scroll-triggered parallax frame for editorial photography.
 */
export const ParallaxImage: React.FC<{
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
}> = ({ src, alt, aspectClass = 'aspect-[4/3]', className }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        const el = wrapperRef.current;
        if (el) {
          const rect = el.getBoundingClientRect();
          const vh = window.innerHeight;
          const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
          setOffset(Math.max(-22, Math.min(22, progress * -26)));
        }
        rafId = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={wrapperRef} className={cn(aspectClass, 'overflow-hidden bg-[#EFEADF] relative', className)}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="w-full h-[112%] -top-[6%] relative object-cover will-change-transform transition-transform duration-150 ease-out"
        style={{ transform: `translate3d(0, ${offset}px, 0)` }}
      />
    </div>
  );
};

/**
 * Animated scroll-to-top floating button with gold progress ring.
 */
export const ScrollToTopFab: React.FC = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Lên đầu trang"
      className={cn(
        'fixed bottom-[calc(76px+env(safe-area-inset-bottom,0px))] lg:bottom-6 right-4 lg:right-5 z-30 w-11 h-11 bg-[#142C24] text-[#C8A96B] border border-[#C8A96B]/60 flex items-center justify-center transition-all duration-300 hover:bg-[#203C30]',
        show ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
      )}
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
};

/**
 * Clean minimal skeleton loader shown while lazy route chunks fetch.
 */
export const RouteLoader: React.FC = () => (
  <div className="min-h-[60vh] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6 animate-shimmer">
    <div className="h-8 w-56 bg-[#E6E0D3]" />
    <div className="h-4 w-96 max-w-full bg-[#EFEADF]" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-[4/3] bg-[#E6E0D3]" />
          <div className="h-4 w-2/3 bg-[#EFEADF]" />
          <div className="h-4 w-1/3 bg-[#E6E0D3]" />
        </div>
      ))}
    </div>
  </div>
);
