import { useEffect, useRef, type RefObject } from 'react';
import { useInView } from 'framer-motion';
import { drawSkirmish, drawOrdersAndVolleys } from './towtonBattle';
import { battleScenes, winterScenes } from '../../data/battleScenes';
import { prepareScene } from './battleMotion';

// All original battle dioramas are 1024px squares.
const size = 1024;

function rippleBanners(ctx: CanvasRenderingContext2D, image: HTMLImageElement, time: number) {
  // Sample thin strips from the original. Keep each pole fixed, increasing
  // the travelling wave towards the free end of the fabric.
  for (let i = 0; i < 60; i++) {
    const u = i / 60;
    const wave = u * (4.5 * Math.sin(4.6 * time - 6 * u) + 1.5 * Math.sin(7 * time - 9 * u));
    const x = 839 + i;
    const y = 435 - Math.round(17 * u);
    ctx.drawImage(image, x, y - wave, 1, 45, x, y, 1, 45);
  }
  for (let i = 0; i < 52; i++) {
    const x = 165 - i;
    const wave = 3 * (i / 52) * Math.sin(4 * time - i * 0.12);
    ctx.drawImage(image, x, 405 - wave, 1, 44, x, 405, 1, 44);
  }
}

interface BattleSceneProps {
  battleId: number;
  imageRef: RefObject<HTMLImageElement | null>;
  previewRef: RefObject<HTMLCanvasElement | null>;
  previewOpen: boolean;
}

export function BattleScene({ battleId, imageRef, previewRef, previewOpen }: BattleSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useInView(canvasRef) || previewOpen;

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx || !visible) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scene = battleScenes[battleId];
    if (!scene && battleId !== 81) return;
    let renderScene: ReturnType<typeof prepareScene> | undefined;
    const flakes = Array.from({ length: winterScenes.has(battleId) ? 240 : 0 }, () => ({
      x: Math.random() * size,
      y: Math.random() * size,
      depth: Math.random() ** 2,
      phase: Math.random() * Math.PI * 2,
    }));
    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const image = imageRef.current;
      if (!image?.complete || image.naturalWidth !== size || now - last < 32) return;
      last = now;
      const time = now / 1000;
      const wind = 67 * time + 17 * Math.sin(time * 1.2) + 4 * Math.sin(time * 2.3);
      ctx.clearRect(0, 0, size, size);
      ctx.globalAlpha = 1;
      if (battleId === 81) {
        rippleBanners(ctx, image, time);
        drawSkirmish(ctx, image, 493, 481, 0.84, time * 0.82);
        drawSkirmish(ctx, image, 565, 553, 0.9, time * 1.07 + 2.3);
        drawSkirmish(ctx, image, 645, 710, 1.06, time + 1.1);
        drawOrdersAndVolleys(ctx, image, time);
      } else {
        renderScene ??= prepareScene(image, battleId, scene);
        renderScene(ctx, time);
      }

      // Follow the diagonal snow already painted into the scene. Nearer
      // flakes pass faster and catch more light than distant ones.
      ctx.fillStyle = '#fff';
      for (const flake of flakes) {
        const { depth, phase } = flake;
        const x = (flake.x + wind * (0.65 + depth) + 10 * Math.sin(time + phase)) % size;
        const y = (flake.y + time * (25 + 37 * depth) + 7 * Math.sin(time * 1.5 + phase)) % size;
        const fade = Math.max(0, Math.min(1, y / 100, (size - y) / 120));
        ctx.globalAlpha = fade * (0.42 + depth * 0.44);
        ctx.beginPath();
        ctx.ellipse(x, y, 1.6 + 3.8 * depth, 0.9 + 1.1 * depth, 0.48, 0, 2 * Math.PI);
        ctx.fill();
      }
      // Keep the printed name labels above the action.
      if (battleId === 81) {
        ctx.clearRect(270, 394, 110, 20);
        ctx.clearRect(695, 332, 195, 46);
      } else {
        ctx.save();
        ctx.scale(size / 200, size / 200);
        for (const [x, y, height] of scene[3]) {
          const halfWidth = Math.min(22, Math.max(14, height * 0.8));
          const labelHeight = height > 20 ? 13 : 7;
          ctx.clearRect(x - halfWidth, y - labelHeight, halfWidth * 2, labelHeight);
        }
        ctx.restore();
      }

      // Mirror the same frame through the lightbox's enter and exit transitions.
      const preview = previewRef.current?.getContext('2d');
      if (preview) {
        preview.globalCompositeOperation = 'copy';
        preview.drawImage(ctx.canvas, 0, 0);
      }
    };
    const syncMotion = () => {
      cancelAnimationFrame(frame);
      ctx.clearRect(0, 0, size, size);
      previewRef.current?.getContext('2d')?.clearRect(0, 0, size, size);
      if (!motion.matches) frame = requestAnimationFrame(draw);
    };
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', syncMotion);
    };
  }, [battleId, imageRef, previewRef, visible]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
