import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { formatKm } from '../../utils/geo';

/**
 * Map mode board: an equirectangular world map (1 unit = 1 degree, so
 * x = lng + 180 and y = 90 - lat) that the player pans, zooms and taps to drop
 * a pin. After the guess it reveals the battle's real location.
 */

interface LatLng { lat: number; lng: number }

interface MapGuessBoardProps {
  /** Called with the confirmed pin. Omit once the round is over. */
  onGuess?: (lat: number, lng: number) => void;
  /** Set after the guess to reveal the answer. */
  reveal?: { guess: LatLng; target: LatLng; km: number; points: number; label: string };
  disabled?: boolean;
}

const MAP_W = 360;
const MAP_H = 180;
const MIN_W = 12; // most zoomed in: 12 degrees across
const toXY = (p: LatLng) => ({ x: p.lng + 180, y: 90 - p.lat });
const toLatLng = (x: number, y: number): LatLng => ({ lat: 90 - y, lng: x - 180 });

interface View { x: number; y: number; w: number }

export function MapGuessBoard({ onGuess, reveal, disabled }: MapGuessBoardProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 375 });
  const [view, setView] = useState<View>({ x: 0, y: 10, w: MAP_W });
  const [pin, setPin] = useState<LatLng | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: number; pinchDist?: number } | null>(null);

  const aspect = size.w / size.h;
  const viewH = view.w / aspect;
  const pxPerUnit = size.w / view.w;

  // Keep the view inside the map (with a little slack) and the zoom in range.
  const clampView = useCallback((v: View): View => {
    const w = Math.min(MAP_W, Math.max(MIN_W, v.w));
    const h = w / aspect;
    const x = Math.min(MAP_W - w, Math.max(0, v.x));
    const y = h >= MAP_H ? (MAP_H - h) / 2 : Math.min(MAP_H - h, Math.max(0, v.y));
    return { x, y, w };
  }, [aspect]);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0 && height > 0) setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fresh round: clear the pin and show the whole world.
  useEffect(() => {
    if (!reveal) {
      setPin(null); // eslint-disable-line react-hooks/set-state-in-effect -- reset on new round
      setView(v => clampView({ ...v, x: 0, y: 10, w: MAP_W }));
    }
  }, [reveal, clampView]);

  // Reveal: frame both the pin and the battle.
  useEffect(() => {
    if (!reveal) return;
    const a = toXY(reveal.guess);
    const b = toXY(reveal.target);
    const span = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y) * aspect, 20) * 1.6;
    const w = Math.min(MAP_W, span);
    const h = w / aspect;
    setView(clampView({ x: (a.x + b.x) / 2 - w / 2, y: (a.y + b.y) / 2 - h / 2, w })); // eslint-disable-line react-hooks/set-state-in-effect -- frame the reveal
  }, [reveal, aspect, clampView]);

  const zoomAt = useCallback((factor: number, px?: number, py?: number) => {
    setView(v => {
      const fx = px ?? size.w / 2;
      const fy = py ?? size.h / 2;
      const ux = v.x + fx / (size.w / v.w);
      const uy = v.y + fy / (size.w / v.w);
      const w = Math.min(MAP_W, Math.max(MIN_W, v.w / factor));
      const scale = size.w / w;
      return clampView({ x: ux - fx / scale, y: uy - fy / scale, w });
    });
  }, [size, clampView]);

  // Wheel zoom needs a non-passive listener to stop the page scrolling.
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(e.deltaY < 0 ? 1.25 : 0.8, e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const local = (e: React.PointerEvent) => {
    const r = boxRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 1) gesture.current = { moved: 0 };
    if (pointers.current.size === 2) {
      const [p1, p2] = [...pointers.current.values()];
      gesture.current = { moved: 99, pinchDist: Math.hypot(p1.x - p2.x, p1.y - p2.y) };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !gesture.current) return;
    const cur = local(e);
    pointers.current.set(e.pointerId, cur);
    if (pointers.current.size === 2 && gesture.current.pinchDist) {
      const [p1, p2] = [...pointers.current.values()];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      zoomAt(dist / gesture.current.pinchDist, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
      gesture.current.pinchDist = dist;
      return;
    }
    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    gesture.current.moved += Math.abs(dx) + Math.abs(dy);
    setView(v => clampView({ ...v, x: v.x - dx / (size.w / v.w), y: v.y - dy / (size.w / v.w) }));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size > 0) return;
    gesture.current = null;
    // A tap (not a drag) drops the pin.
    if (g && g.moved < 8 && !reveal && !disabled) {
      const p = local(e);
      const ux = view.x + p.x / pxPerUnit;
      const uy = view.y + p.y / pxPerUnit;
      if (ux >= 0 && ux <= MAP_W && uy >= 0 && uy <= MAP_H) setPin(toLatLng(ux, uy));
    }
  };

  const r = (px: number) => px / pxPerUnit; // screen pixels to map units
  const guessXY = reveal ? toXY(reveal.guess) : pin ? toXY(pin) : null;
  const targetXY = reveal ? toXY(reveal.target) : null;

  return (
    <div className="space-y-3">
      <div
        ref={boxRef}
        className="relative w-full aspect-[16/10] sm:aspect-[2/1] rounded-xl overflow-hidden border border-primary-200 bg-[#bcd7e6] select-none touch-none cursor-crosshair"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        role="application"
        aria-label="World map. Tap to place your guess, drag to move, pinch or use the buttons to zoom."
      >
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox={`${view.x} ${view.y} ${view.w} ${viewH}`}
          preserveAspectRatio="xMidYMid slice"
        >
          <rect x={-360} y={-180} width={1080} height={540} fill="#bcd7e6" />
          {/* graticule every 30 degrees */}
          {Array.from({ length: 13 }, (_, i) => (
            <line key={`v${i}`} x1={i * 30} y1={0} x2={i * 30} y2={MAP_H} stroke="#a9c8d9" strokeWidth={r(1)} />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 30} x2={MAP_W} y2={i * 30} stroke="#a9c8d9" strokeWidth={r(1)} />
          ))}
          <image href="/world-map.svg" x={0} y={0} width={MAP_W} height={MAP_H} />

          {reveal && guessXY && targetXY && (
            <motion.line
              x1={guessXY.x} y1={guessXY.y} x2={targetXY.x} y2={targetXY.y}
              stroke="#7c2d12" strokeWidth={r(2.5)} strokeDasharray={`${r(6)} ${r(4)}`}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }}
            />
          )}
          {guessXY && (
            <g transform={`translate(${guessXY.x} ${guessXY.y})`}>
              <circle r={r(9)} fill="#1d4ed8" fillOpacity={0.18} />
              <circle r={r(5.5)} fill="#1d4ed8" stroke="white" strokeWidth={r(2)} />
            </g>
          )}
          {targetXY && (
            <motion.g
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7, type: 'spring' }}
              style={{ transformOrigin: `${targetXY.x}px ${targetXY.y}px`, transformBox: 'view-box' }}
            >
              <circle cx={targetXY.x} cy={targetXY.y} r={r(14)} fill="#dc2626" fillOpacity={0.2} />
              <circle cx={targetXY.x} cy={targetXY.y} r={r(7)} fill="#dc2626" stroke="white" strokeWidth={r(2.5)} />
            </motion.g>
          )}
        </svg>

        {/* zoom controls */}
        <div className="absolute right-2 top-2 flex flex-col gap-1" onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()}>
          {[
            { label: '+', aria: 'Zoom in', fn: () => zoomAt(1.6) },
            { label: '−', aria: 'Zoom out', fn: () => zoomAt(1 / 1.6) },
            { label: '⟲', aria: 'Show whole world', fn: () => setView(clampView({ x: 0, y: 10, w: MAP_W })) },
          ].map(b => (
            <button
              key={b.aria}
              type="button"
              aria-label={b.aria}
              onClick={b.fn}
              className="w-9 h-9 rounded-lg bg-white/95 shadow border border-gray-200 text-lg font-bold text-gray-700 hover:bg-white"
            >
              {b.label}
            </button>
          ))}
        </div>

        {!pin && !reveal && (
          <div className="pointer-events-none absolute left-2 bottom-2 rounded-lg bg-white/90 px-2 py-1 text-xs font-medium text-gray-700 shadow">
            Tap the map where it happened · drag to move · zoom in for accuracy
          </div>
        )}
        {reveal && (
          <div className="pointer-events-none absolute left-2 bottom-2 rounded-lg bg-white/95 px-2.5 py-1.5 text-xs text-gray-700 shadow">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-700 mr-1 align-middle" />Your pin
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 ml-3 mr-1 align-middle" />{reveal.label}
          </div>
        )}
      </div>

      {onGuess && !reveal && (
        <button
          type="button"
          disabled={!pin || disabled}
          onClick={() => pin && onGuess(pin.lat, pin.lng)}
          className="w-full py-3 rounded-xl font-bold text-white bg-primary-600 hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-md transition-colors"
        >
          {pin ? 'Lock in my guess' : 'Place a pin on the map'}
        </button>
      )}

      {reveal && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          className="flex items-center justify-center gap-3 text-center"
        >
          <div className="rounded-xl bg-white border border-primary-100 px-4 py-2 shadow-sm">
            <p className="text-xl font-bold text-primary-700">{formatKm(reveal.km)}</p>
            <p className="text-[11px] uppercase tracking-wide text-gray-500">away</p>
          </div>
          <div className="rounded-xl bg-white border border-primary-100 px-4 py-2 shadow-sm">
            <p className="text-xl font-bold text-amber-600">+{reveal.points}</p>
            <p className="text-[11px] uppercase tracking-wide text-gray-500">points</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
