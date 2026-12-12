import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface ImageLightboxProps {
  isOpen: boolean;
  src: string;
  alt: string;
  onClose: () => void;
  children?: ReactNode;
}

interface Point { x: number; y: number }
const fit = { scale: 1, x: 0, y: 0 };
const maxZoom = 4;

function pointerCentre(points: Map<number, Point>) {
  const [a, b] = points.values();
  if (!b) return { ...a, distance: 0 };
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    distance: Math.hypot(b.x - a.x, b.y - a.y),
  };
}

function ZoomableScene({ src, alt, children }: Pick<ImageLightboxProps, 'src' | 'alt' | 'children'>) {
  const frame = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const tap = useRef<Point | null>(null);
  const [view, setView] = useState(fit);

  // Store offsets as fractions of the frame so rotating the device keeps
  // the same part of the artwork centred, even while panned to an edge.
  const adjust = useCallback((factor: number, focus?: Point, dx = 0, dy = 0) => {
    const rect = frame.current?.getBoundingClientRect();
    if (!rect?.width || !rect.height) return;
    const x = focus ? (focus.x - rect.left) / rect.width - 0.5 : 0;
    const y = focus ? (focus.y - rect.top) / rect.height - 0.5 : 0;
    setView(previous => {
      const scale = Math.max(1, Math.min(maxZoom, previous.scale * factor));
      if (scale === 1) return fit;
      const ratio = scale / previous.scale;
      const limit = (scale - 1) / 2;
      const bound = (offset: number) => Math.max(-limit, Math.min(limit, offset));
      return {
        scale,
        x: bound(x + (previous.x - x) * ratio + dx / rect.width),
        y: bound(y + (previous.y - y) * ratio + dy / rect.height),
      };
    });
  }, []);

  useEffect(() => {
    const element = frame.current!;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = event.deltaY * (event.deltaMode === 0 ? 1 : 16);
      adjust(Math.exp(-delta * 0.002), { x: event.clientX, y: event.clientY });
    };
    const key = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      switch (event.key) {
        case '+': case '=': adjust(1.5); break;
        case '-': adjust(1 / 1.5); break;
        case '0': setView(fit); break;
        case 'ArrowLeft': adjust(1, undefined, 50); break;
        case 'ArrowRight': adjust(1, undefined, -50); break;
        case 'ArrowUp': adjust(1, undefined, 0, 50); break;
        case 'ArrowDown': adjust(1, undefined, 0, -50); break;
        default: return;
      }
      event.preventDefault();
    };
    element.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    return () => {
      element.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
    };
  }, [adjust]);

  return (
    <>
      <motion.div
        ref={frame}
        className={`relative max-w-full overflow-hidden rounded-xl shadow-2xl select-none touch-none ${view.scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={e => e.stopPropagation()}
        onPointerDown={e => {
          if (e.button !== 0 || pointers.current.size >= 2) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const point = { x: e.clientX, y: e.clientY };
          pointers.current.set(e.pointerId, point);
          tap.current = pointers.current.size === 1 ? point : null;
        }}
        onPointerMove={e => {
          const active = pointers.current;
          if (!active.has(e.pointerId)) return;
          const before = pointerCentre(active);
          active.set(e.pointerId, { x: e.clientX, y: e.clientY });
          const after = pointerCentre(active);
          if (tap.current && Math.hypot(after.x - tap.current.x, after.y - tap.current.y) > 5) tap.current = null;
          adjust(before.distance ? after.distance / before.distance : 1, before, after.x - before.x, after.y - before.y);
        }}
        onPointerUp={e => {
          if (!pointers.current.delete(e.pointerId)) return;
          if (tap.current) adjust(view.scale > 1 ? 0 : 2, tap.current);
          tap.current = null;
        }}
        onLostPointerCapture={e => {
          pointers.current.delete(e.pointerId);
          tap.current = null;
        }}
      >
        <div className="relative" style={{ transform: `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.scale})` }}>
          <img src={src} alt={alt} draggable={false} className="block max-w-full w-auto h-auto object-contain" style={{ maxHeight: 'calc(100dvh - 2rem)' }} />
          {children}
        </div>
      </motion.div>
      <div
        role="group"
        aria-label="Image zoom"
        className="absolute bottom-3 flex items-center rounded-full border border-white/25 bg-black/75 p-1 text-white shadow-lg backdrop-blur cursor-default"
        onClick={e => e.stopPropagation()}
      >
        <button type="button" aria-label="Zoom out" disabled={view.scale <= 1} onClick={() => adjust(1 / 1.5)}
          className="h-10 w-10 rounded-full text-2xl hover:bg-white/15 disabled:opacity-40">−</button>
        <button type="button" aria-label="Reset zoom" title="Reset zoom" onClick={() => setView(fit)}
          className="h-10 w-16 rounded-full text-sm font-semibold tabular-nums hover:bg-white/15">{Math.round(view.scale * 100)}%</button>
        <button type="button" aria-label="Zoom in" disabled={view.scale >= maxZoom} onClick={() => adjust(1.5)}
          className="h-10 w-10 rounded-full text-2xl hover:bg-white/15 disabled:opacity-40">+</button>
      </div>
    </>
  );
}

/** Full-screen preview of a battle image. Closes on backdrop click, the close
    button or Escape, and locks page scroll while open. */
export function ImageLightbox({ isOpen, src, alt, onClose, children }: ImageLightboxProps) {
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement;
    closeButton.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="lightbox"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6 cursor-zoom-out"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={e => {
            if (e.target === e.currentTarget) onClose();
          }}
          onTouchEnd={e => {
            // Some browsers suppress the first synthetic click after a pinch.
            // Handle a tap on a control once, without treating a pan as a tap.
            if (e.touches.length || !(e.target instanceof Element)) return;
            const button = e.target.closest('button');
            const touch = e.changedTouches[0];
            if (!button || !button.contains(document.elementFromPoint(touch.clientX, touch.clientY))) return;
            e.preventDefault();
            button.click();
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged battle image"
        >
          <ZoomableScene key={src} src={src} alt={alt}>{children}</ZoomableScene>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute top-3 right-3 sm:top-5 sm:right-5 flex items-center justify-center w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
