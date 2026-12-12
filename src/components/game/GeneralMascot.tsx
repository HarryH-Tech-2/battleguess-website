import { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useMotionValue } from 'framer-motion';

interface GeneralMascotProps {
  hints: string[];
  revealedHints: number[];
  onRevealHint: (index: number) => void;
  disabled?: boolean;
  side?: 'left' | 'right';
  mascotImage?: string;
  mascotAlt?: string;
}

// Enable drag on screens >= 1024px (lg breakpoint)
const DRAG_BREAKPOINT = 0;

// Module-level storage — survives component unmount/remount between questions
const savedPosition = { x: 0, y: 0 };

export function GeneralMascot({
  hints,
  revealedHints,
  onRevealHint,
  disabled,
  side = 'right',
  mascotImage = '/mascot-roman.webp',
  mascotAlt = 'Battle Guide mascot',
}: GeneralMascotProps) {
  const [showBubble, setShowBubble] = useState(false);
  // Initialise synchronously so the first frame already has the correct style
  const [canDrag, setCanDrag] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= DRAG_BREAKPOINT
  );
  const isDraggingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const hintsRef = useRef<HTMLDivElement>(null);
  // One-time drag hint pulse — fades after the user has interacted with the
  // mascot (or dismisses itself after a few seconds).
  const [showDragHint, setShowDragHint] = useState(true);
  const nextHintIndex = revealedHints.length;
  const canRevealMore = nextHintIndex < hints.length;
  const hintsRemaining = hints.length - revealedHints.length;

  // Motion values initialised from saved position so drag persists across remounts
  const dragX = useMotionValue(savedPosition.x);
  const dragY = useMotionValue(savedPosition.y);

  useEffect(() => {
    const check = () => setCanDrag(window.innerWidth >= DRAG_BREAKPOINT);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Auto-dismiss the drag hint after a few seconds even without interaction.
  useEffect(() => {
    const id = setTimeout(() => setShowDragHint(false), 6000);
    return () => clearTimeout(id);
  }, []);

  // Position in viewport coordinates, independent of the mascot's drag transform.
  useLayoutEffect(() => {
    const anchor = containerRef.current;
    const bubble = bubbleRef.current;
    if (!showBubble || !anchor || !bubble) return;
    const viewport = window.visualViewport;
    const gap = 12;
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      const left = (viewport?.offsetLeft ?? 0) + gap;
      const top = (viewport?.offsetTop ?? 0) + gap;
      const width = (viewport?.width ?? window.innerWidth) - gap * 2;
      const height = (viewport?.height ?? window.innerHeight) - gap * 2;
      bubble.style.maxWidth = width + 'px';
      // Keep the action button in one place when there is room for the
      // heading, two hints and the button above or below the mascot.
      const above = rect.top - gap - top;
      const below = top + height - rect.bottom - gap;
      const room = above >= 240 ? above : below >= 240 ? below : height;
      bubble.style.maxHeight = Math.min(380, height, room) + 'px';
      const w = bubble.offsetWidth;
      const h = bubble.offsetHeight;
      const right = left + width - w;
      const bottom = top + height - h;
      let x = rect.left + (rect.width - w) / 2;
      let y = rect.top - h - gap;
      if (y < top) {
        if (rect.bottom + gap <= bottom) {
          y = rect.bottom + gap;
        } else {
          const onLeft = rect.left + rect.width / 2 < left + width / 2;
          x = onLeft ? rect.right + gap : rect.left - gap - w;
          y = rect.top + (rect.height - h) / 2;
        }
      }
      bubble.style.left = Math.max(left, Math.min(right, x)) + 'px';
      bubble.style.top = Math.max(top, Math.min(bottom, y)) + 'px';
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(anchor);
    observer.observe(bubble);
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    const stopX = dragX.on('change', schedule);
    const stopY = dragY.on('change', schedule);
    window.addEventListener('resize', schedule);
    viewport?.addEventListener('resize', schedule);
    viewport?.addEventListener('scroll', schedule);
    return () => {
      observer.disconnect();
      stopX();
      stopY();
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      viewport?.removeEventListener('resize', schedule);
      viewport?.removeEventListener('scroll', schedule);
    };
  }, [showBubble, dragX, dragY]);

  useLayoutEffect(() => {
    const list = hintsRef.current;
    if (!showBubble || !list) return;
    // Keep the newest hint visible when the keyboard or a rotation shrinks
    // the report, unless the player scrolled back to read an earlier hint.
    let followingLatest = true;
    const rememberPosition = () => {
      followingLatest = list.scrollHeight - list.clientHeight - list.scrollTop <= 1;
    };
    const revealLatest = () => {
      if (followingLatest) list.scrollTop = list.scrollHeight;
    };
    revealLatest();
    const observer = new ResizeObserver(revealLatest);
    observer.observe(list);
    list.addEventListener('scroll', rememberPosition);
    return () => {
      observer.disconnect();
      list.removeEventListener('scroll', rememberPosition);
    };
  }, [showBubble, revealedHints.length]);

  // Close bubble when the question changes (new hints = new question)
  const hintsKey = hints.join('|');
  useEffect(() => {
    setShowBubble(false); // eslint-disable-line react-hooks/set-state-in-effect -- intentional reset on question change
  }, [hintsKey]);

  const handleRevealHint = () => {
    if (canRevealMore && !disabled) {
      onRevealHint(nextHintIndex);
    }
  };

  const handleMascotClick = useCallback(() => {
    setShowDragHint(false);
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      return;
    }
    if (!showBubble) {
      if (revealedHints.length === 0 && canRevealMore && !disabled) {
        onRevealHint(0);
      }
      setShowBubble(true);
    } else {
      setShowBubble(false);
    }
  }, [showBubble, revealedHints.length, canRevealMore, disabled, onRevealHint]);

  const isLeft = side === 'left';

  // Viewport drag constraints — computed after mount when the ref is available,
  // and kept up-to-date on window resize. Uses generous initial values so drag
  // works even on the very first frame before the effect runs.
  const [dragBounds, setDragBounds] = useState({
    top: -window.innerHeight,
    left: -window.innerWidth,
    right: window.innerWidth,
    bottom: window.innerHeight,
  });

  useEffect(() => {
    if (!canDrag) return;
    const recalc = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = dragX.get();
      const cy = dragY.get();
      // Subtract current drag offset to get the CSS layout position
      const bounds = {
        top: -(rect.top - cy),
        left: -(rect.left - cx),
        right: window.innerWidth - (rect.right - cx),
        bottom: window.innerHeight - (rect.bottom - cy),
      };
      setDragBounds(bounds);
      // Keep a saved drag position reachable after rotation or a smaller window.
      dragX.set(Math.max(bounds.left, Math.min(bounds.right, cx)));
      dragY.set(Math.max(bounds.top, Math.min(bounds.bottom, cy)));
    };
    // Run after paint so the ref is guaranteed to be set
    const frame = requestAnimationFrame(recalc);
    window.addEventListener('resize', recalc);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', recalc);
    };
  }, [canDrag, dragX, dragY]);

  return (
    <motion.div
      ref={containerRef}
      drag={canDrag}
      dragConstraints={canDrag ? dragBounds : undefined}
      dragElastic={0.1}
      dragMomentum={false}
      onDragStart={() => {
        isDraggingRef.current = false;
      }}
      onDrag={(_, info) => {
        if (Math.abs(info.offset.x) > 5 || Math.abs(info.offset.y) > 5) {
          isDraggingRef.current = true;
        }
      }}
      onDragEnd={() => {
        // Persist position so it survives unmount/remount between questions
        savedPosition.x = dragX.get();
        savedPosition.y = dragY.get();
        setShowDragHint(false);
        // Small delay so the click handler can check isDraggingRef
        setTimeout(() => {
          isDraggingRef.current = false;
        }, 100);
      }}
      style={canDrag ? { x: dragX, y: dragY, cursor: 'grab', touchAction: 'none' } : undefined}
      whileDrag={canDrag ? { cursor: 'grabbing', scale: 1.05 } : undefined}
      className={`fixed z-40 bottom-16 lg:bottom-4
        ${canDrag
          ? 'left-1 sm:left-2 lg:left-auto lg:right-[8%] 2xl:right-[10%]'
          : isLeft
            ? 'left-1 sm:left-2 lg:left-[8%] 2xl:left-[10%]'
            : 'right-1 sm:right-2 lg:right-[8%] 2xl:right-[10%]'
        }
      `}
    >
      {createPortal(<AnimatePresence>
        {showBubble && (
          <motion.div
            ref={bubbleRef}
            role="region"
            aria-label="Intel Report"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.16 }}
            className="fixed z-50 flex flex-col gap-2 w-[280px] sm:w-[320px] overflow-hidden bg-white/95 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-xl border-2 border-amber-200 p-3 sm:p-4"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              aria-label="Close intel report"
              onClick={() => setShowBubble(false)}
              className="absolute top-2 right-2 w-6 h-6 lg:w-7 lg:h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 text-xs font-bold transition-colors"
            >
              <svg className="w-3 h-3 lg:w-3.5 lg:h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 pr-7">
              <div className="w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 rounded-full bg-amber-100 flex items-center justify-center">
                <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <p className="text-xs sm:text-sm lg:text-base font-bold text-amber-800">
                Intel Report ({revealedHints.length}/{hints.length})
              </p>
            </div>

            {revealedHints.length > 0 && (
              <div ref={hintsRef} className="min-h-0 overflow-y-auto overscroll-contain space-y-1.5">
                {[...revealedHints].sort((a, b) => a - b).map((hintIndex) => (
                  <motion.div
                    key={hintIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-start gap-2 bg-amber-50 rounded-lg p-2 border border-amber-100"
                  >
                    <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-[8px] sm:text-[10px] lg:text-xs font-bold mt-0.5">
                      {hintIndex + 1}
                    </span>
                    <p className="text-xs lg:text-sm text-amber-900 leading-snug break-words">{hints[hintIndex]}</p>
                  </motion.div>
                ))}
              </div>
            )}

            {canRevealMore && !disabled && (
              <button
                onClick={handleRevealHint}
                className="w-full shrink-0 py-2.5 px-3 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs lg:text-sm font-semibold transition-all shadow-md hover:shadow-lg"
              >
                Gather Intel (-25 pts)
              </button>
            )}

            {!canRevealMore && (
              <div className="shrink-0 text-center py-1">
                <p className="text-xs lg:text-sm text-amber-500 font-medium">
                  All intel gathered, sir!
                </p>
              </div>
            )}

          </motion.div>
        )}
      </AnimatePresence>, document.body)}

      {/* Mascot Character */}
      <motion.div
        onClick={handleMascotClick}
        className="relative"
        animate={{ y: [0, -6, 0] }}
        transition={{ y: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' } }}
        title={canDrag
          ? `${hintsRemaining} hints remaining – click for intel, drag to move!`
          : `${hintsRemaining} hints remaining – click for intel!`
        }
      >
        {/* Draggable indicator — grip icon badge in the top-left corner.
            Pulses for a few seconds on first mount, then settles into a
            quieter persistent state so users still know the mascot is
            movable. */}
        {canDrag && (
          <motion.div
            className="absolute top-[15%] left-[12%] z-20 pointer-events-none flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 lg:w-9 lg:h-9 rounded-full bg-amber-500 text-white shadow-lg border-2 border-white"
            animate={showDragHint ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={showDragHint ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.3 }}
            aria-hidden="true"
          >
            {/* Grip dots icon */}
            <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 lg:w-5 lg:h-5" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="9" cy="6" r="1.6" />
              <circle cx="15" cy="6" r="1.6" />
              <circle cx="9" cy="12" r="1.6" />
              <circle cx="15" cy="12" r="1.6" />
              <circle cx="9" cy="18" r="1.6" />
              <circle cx="15" cy="18" r="1.6" />
            </svg>
          </motion.div>
        )}

        {/* "Drag me" tooltip — fades out after the user interacts or after
            the auto-dismiss timer. */}
        <AnimatePresence>
          {canDrag && showDragHint && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-[6%] left-1/2 -translate-x-1/2 z-20 pointer-events-none whitespace-nowrap px-2 py-0.5 sm:py-1 rounded-full bg-amber-600/95 text-white text-[9px] sm:text-[10px] lg:text-xs font-semibold shadow-md"
              aria-hidden="true"
            >
              Drag me
            </motion.div>
          )}
        </AnimatePresence>

        {hintsRemaining > 0 && (
          <span
            className="absolute top-[15%] right-[12%] bg-red-500 text-white text-[10px] sm:text-xs lg:text-lg font-bold rounded-full w-5 h-5 sm:w-6 sm:h-6 lg:w-10 lg:h-10 flex items-center justify-center z-10 shadow-lg border-2 lg:border-[3px] border-white"
          >
            {hintsRemaining}
          </span>
        )}

        <img
          src={mascotImage}
          alt={mascotAlt}
          className="w-[80px] h-[96px] sm:w-[95px] sm:h-[114px] lg:w-[260px] lg:h-[312px] 2xl:w-[305px] 2xl:h-[366px] max-h-[50dvh] object-contain select-none pointer-events-none"
          draggable={false}
        />
      </motion.div>
    </motion.div>
  );
}
