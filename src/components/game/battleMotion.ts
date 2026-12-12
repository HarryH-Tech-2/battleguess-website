import { skirmishes, smokeSources, winterScenes, type Scene, type Point } from '../../data/battleScenes';
import { drawSkirmish } from './towtonBattle';

type Context = CanvasRenderingContext2D;
const tau = 2 * Math.PI;

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

function stroke(ctx: Context, x: number, y: number, dx: number, dy: number, width: number, colour: string) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx, y + dy);
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.stroke();
}

// Extract small, soft-edged pieces of the actual board once per round.
// Keep positions in board units so the same artwork works at both sizes.
function cutout(image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = image.naturalWidth / 200;
  const piece = document.createElement('canvas');
  piece.width = Math.ceil(w * scale);
  piece.height = Math.ceil(h * scale);
  const g = piece.getContext('2d')!;
  g.drawImage(image, (x - w / 2) * scale, y * scale, w * scale, h * scale, 0, 0, piece.width, piece.height);
  g.globalCompositeOperation = 'destination-in';
  g.scale(piece.width / 2, piece.height / 2);
  const mask = g.createRadialGradient(1, 1, 0.55, 1, 1, 1);
  mask.addColorStop(0, '#fff');
  mask.addColorStop(1, 'transparent');
  g.fillStyle = mask;
  g.fillRect(0, 0, 2, 2);
  return (ctx: Context, angle: number, dx: number, dy: number) => {
    ctx.save();
    ctx.translate(x + dx, y + h * 0.85 + dy);
    ctx.rotate(angle);
    ctx.drawImage(piece, -w / 2, -h * 0.85, w, h);
    ctx.restore();
  };
}

// Reuse the same radial sprites for all plumes and flashes, including on mobile.
function softSpot(colour: string) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 96;
  const g = sprite.getContext('2d')!;
  const gradient = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(0.4, colour + 'bb');
  gradient.addColorStop(1, colour + '00');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 96, 96);
  return (ctx: Context, x: number, y: number, radius: number, opacity: number) => {
    ctx.globalAlpha = opacity;
    ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
  };
}

function arrow(ctx: Context, x: number, y: number, dx: number, dy: number, t: number, arc: number) {
  ctx.save();
  ctx.translate(x + dx * t, y + dy * t - 4 * arc * t * (1 - t));
  ctx.rotate(Math.atan2(dy - 4 * arc * (1 - 2 * t), dx));
  stroke(ctx, -8, 0, 5, 0, 0.45, '#fff8');
  stroke(ctx, -4.8, 0, 4.8, 0, 0.43, '#40291c');
  stroke(ctx, -4.8, -0.2, 1, 0.2, 0.7, '#a58868');
  stroke(ctx, -0.6, 0, 0.6, 0, 0.76, '#252324');
  ctx.restore();
}

function spray(ctx: Context, x: number, y: number, age: number, water: boolean, snow: boolean) {
  ctx.globalAlpha = 1 - age;
  for (let i = 0; i < 11; i++) {
    const dx = Math.sin(i * 17) * (water ? 3 : 5);
    const height = (water ? 7 : 3) * (1 + 0.54 * Math.cos(i * 7));
    const dy = 4 * height * age * (age - 1);
    stroke(ctx, x + dx * age, y + dy, dx * 0.1, (age - 0.5) * height * 0.48,
      water ? 0.6 : 0.38, water || snow ? '#fff' : '#6a4b29');
  }
  if (water) {
    ctx.beginPath();
    ctx.ellipse(x, y, 1 + age * 6, 0.35 + age * 2, 0, 0, tau);
    ctx.strokeStyle = '#e9faff';
    ctx.lineWidth = 0.45;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// A banking pair crosses the sea or airfield. Foreshortening changes with
// the bank and the shadows travel over the surface below the flight path.
function flyover(ctx: Context, t: number, reverse: boolean) {
  for (let i = 0; i < 2; i++) {
    const u = t / 4.1 - i * 0.09;
    if (u <= 0 || u >= 1) continue;
    const x = 16 + 168 * u;
    const y = 120 - 56 * u - Math.sin(u * Math.PI) * 15 + 12 * i;
    const bank = Math.sin(u * tau - i * 0.28) * 1.02;
    ctx.save();
    ctx.translate(reverse ? 200 - x : x, y);
    ctx.scale(reverse ? -1 : 1, 1);
    const opacity = Math.min(1, u * 6, (1 - u) * 6);
    for (const shadow of [true, false]) {
      ctx.save();
      ctx.translate(shadow ? -4 : 0, shadow ? 25 : 0);
      ctx.rotate(Math.atan2(-56 - 15 * Math.PI * Math.cos(Math.PI * u), 168));
      ctx.scale(1, Math.cos(bank) * (shadow ? 0.56 : 1));
      ctx.globalAlpha = opacity * (shadow ? 0.21 : 1);
      ctx.fillStyle = shadow ? '#152321' : '#384446';
      ctx.beginPath();
      ctx.moveTo(6, 0);
      for (const [px, py] of [[4, -1], [2, -1], [0, -7], [-1.5, -7], [-1, -1], [-5, -0.5],
        [-6, -2.2], [-7, -2], [-6, 0], [-7, 2], [-6, 2.2], [-5, 0.5], [-1, 1],
        [-1.5, 7], [0, 7], [2, 1], [4, 1]]) ctx.lineTo(px, py);
      ctx.fill();
      if (!shadow) {
        stroke(ctx, 4, -0.5, -8, 0.35, 0.45, '#b9c5c1');
        stroke(ctx, 1, -1, -1.5, -5.5, 0.5, '#a3afae');
        stroke(ctx, 2, 0, -2, 0, 0.9, '#152331');
      }
      ctx.restore();
    }
    ctx.restore();
  }
}

export function prepareScene(image: HTMLImageElement, id: number, scene: Scene) {
  const [action, a, b, commands] = scene;
  const naval = action === 'fleet' || action === 'oars';
  const sea = naval || action === 'coast' || (action === 'air' && [11, 193, 196].includes(id));
  const ancient = action === 'clash' || action === 'siege' || action === 'oars' || id === 127 || id === 220;
  const melee = action === 'charge' || action === 'clash';
  const heavy = action === 'front' || action === 'trench' || action === 'air';
  const snow = winterScenes.has(id);
  // Shorten the lull between exchanges while keeping the travel and
  // settling times of individual movements independent of the pace.
  const period = 6.2 + (id % 9) * 0.19;
  const haze = softSpot(snow || sea ? '#f5fcff' : '#d9b98c');
  const smoke = softSpot('#e4e2d9');
  const soot = softSpot('#504a46');
  const amber = softSpot('#ff9a33');
  const light = softSpot('#fffad6');

  // Pair every commander with the nearer formation, even on boards with
  // several allies. Anchor their feet and let the head follow the body.
  const leaders = commands.map(([x, y, h], index) => {
    const first = Math.hypot(x - a[0], y - a[1]) <= Math.hypot(x - b[0], y - b[1]);
    const target = first ? b : a;
    const direction = target[0] > x ? 1 : -1;
    // Include a margin above the head so the original silhouette stays covered.
    const body = cutout(image, x, y - h * 0.32, h, h * 1.32);
    const armX = x + direction * h * 0.23;
    const arm = h >= 16 ? cutout(image, armX, y + h * 0.28, h * 0.54, h * 0.55) : null;
    return (ctx: Context, time: number) => {
      const t = (time + period * (first ? 0 : 0.5) + 1.3 - index * 0.08) % period;
      const cue = -0.48 * ease(t / 0.6) + 1.48 * ease((t - 0.65) / 0.4) - ease((t - 1.6) / 1.3);
      const lean = direction * (0.077 * cue + Math.sin(time * 1.8 + x) * 0.013);
      const nod = h * 0.018 * cue + 0.11 * Math.sin(time * 1.8 + y);
      body(ctx, lean, 0, nod);
      arm?.(ctx, lean * 1.75, lean * h * 0.21, nod - h * 0.047 * cue);
    };
  });

  // Follow the line between the two forces. Offsets run perpendicular to it.
  const distance = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = (b[0] - a[0]) / distance;
  const ny = (b[1] - a[1]) / distance;
  const across = (p: Point, offset: number): Point => [p[0] - ny * offset, p[1] + nx * offset];
  const ranks = [a, b].map(point => [-10, 0, 10].map(offset => {
    const [x, y] = across(point, offset);
    return cutout(image, x, y - 9, naval ? 21 : 14, 17);
  }));

  const quiet = action === 'raid' || action === 'charge';
  const travel = quiet ? 0 : ancient ? 0.94 : 0.48;

  function exchange(ctx: Context, time: number, side: number) {
    const source = side ? b : a;
    const target = side ? a : b;
    const direction = side ? -1 : 1;
    const broadside = naval || (action === 'coast' && !side);
    const splash = naval || (sea && (side === 1 || action === 'air'));
    const count = ancient ? 8 : heavy ? 3 : 5;
    const interval = heavy ? 0.54 : ancient ? 0.09 : 0.16;
    const t = (time + side * period / 2) % period;
    for (let i = 0; i < count; i++) {
      const age = t - i * interval - Math.abs(Math.sin(i * 12 + side)) * 0.105;
      if (age < 0 || age > 2.8) continue;
      const offset = (i / (count - 1) - 0.5) * 27;
      const [sx, sy] = across(source, offset);
      const depth = Math.cos(i * 13.9 + id) * (broadside ? 5 : 2.5);
      const x = sx + nx * depth;
      const y = sy + ny * depth;
      const scatter = Math.sin(i * 7.9 + id) * 4;
      const [tx, ty] = across(target, offset * 0.77 + scatter);
      const endX = tx + nx * scatter;
      const endY = ty + ny * scatter;

      if (quiet) {
        haze(ctx, x + nx * direction * age * 4, y - age * 2, 2 + age * 4, Math.sin(age / 2.8 * Math.PI) * 0.38);
        continue;
      }
      if (ancient && age < travel) {
        arrow(ctx, x, y, endX - x, endY - y, age / travel, 9 + (i % 3) * 3);
      } else if (!ancient) {
        if (age < 0.18) {
          amber(ctx, x, y, 6, 0.94 * (1 - age / 0.18));
          light(ctx, x, y, 2.5, 1 - age / 0.18);
        }
        const fade = (1 - age / 2.8) ** 2;
        for (let j = 0; j < 3; j++) {
          const gust = 1.1 * Math.sin(time * 1.6 + y * 0.04);
          const drift = (3 + gust + Math.sin(i)) * age + (j - 1) * (age + 1);
          const plume = id === 197 ? soot : smoke;
          plume(ctx, x + drift + nx * direction * age * 2, y - age * (3 + j),
            (1.7 + 5 * Math.sqrt(age)) * (broadside ? 1.15 : 1), 0.53 * fade);
        }
      }

      const hit = age - travel;
      if (hit < 0) continue;
      if (hit < 0.6) spray(ctx, endX, endY, hit / 0.6, splash, snow);
      if (splash && hit > 0.22 && hit < 1.32) {
        // A low second ring spreads after the column of spray falls.
        const u = (hit - 0.22) / 1.1;
        ctx.beginPath();
        ctx.ellipse(endX, endY, 1 + 8 * u, 0.4 + 2.8 * u, 0, 0, tau);
        ctx.strokeStyle = '#e1faff';
        ctx.lineWidth = 0.34;
        ctx.globalAlpha = 0.64 * Math.sin(Math.PI * Math.sqrt(u));
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (heavy && !splash) {
        if (hit < 0.3) {
          amber(ctx, endX, endY, 9, 1 - hit / 0.3);
          light(ctx, endX, endY, 4, 1 - hit / 0.3);
        }
        soot(ctx, endX + hit * 3, endY - hit * 7, 3 + hit * 4, 0.7 * (1 - hit / 2.8));
      }
      if (hit < 1.3) haze(ctx, endX + hit, endY - hit * 2, 1 + 5 * hit, (1 - hit / 1.3) * 0.62);
    }
  }

  return (ctx: Context, time: number) => {
    ctx.save();
    ctx.scale(ctx.canvas.width / 200, ctx.canvas.height / 200);
    ctx.lineCap = 'round';
    for (const [side, rank] of ranks.entries()) {
      const direction = side ? -1 : 1;
      const atSea = sea && (action !== 'coast' || !side);
      const local = time + side * period / 2;
      for (const [i, group] of rank.entries()) {
        const phase = time * 2.1 + i * 0.7 + side * 1.6 + id;
        const wave = Math.sin(phase);
        const beat = (local - i * 0.27 + period) % period;
        const step = ease(beat / 0.63) - ease((beat - 0.88) / 1.8);
        if (atSea) {
          const swell = 0.58 * Math.cos(phase) + 0.13 * Math.sin(phase * 0.57);
          group(ctx, wave * 0.04, wave * 0.29, swell);
        } else {
          // The far side braces briefly as the opposing volley reaches it.
          const arrival = (beat + period / 2 - travel) % period;
          const brace = quiet || action === 'air' ? 0 : ease(arrival / 0.19) - ease((arrival - 0.2) / 0.72);
          const shift = direction * ((melee ? 1.42 : 0.56) * step - 0.38 * brace);
          group(ctx, direction * (0.05 * step - 0.027 * brace), shift * nx,
            shift * ny - step * Math.abs(wave) * 0.32 + 0.27 * brace);
        }
      }
    }
    for (const gesture of leaders) gesture(ctx, time);
    const finish = [2, 10, 14, 18, 226, 227].includes(id) || (id >= 31 && id <= 73) ? 'bronze' : 'steel';
    for (const [x, y, scale] of skirmishes[id] ?? []) {
      drawSkirmish(ctx, finish, x, y, scale / 5.12, time * (0.92 + (x % 7) * 0.03) + y);
    }
    if (sea) {
      for (let i = 0; i < 46; i++) {
        const p = i % 2 && action !== 'coast' ? b : a;
        const u = (time * 0.55 + i * 0.618) % 1;
        const x = p[0] + Math.sin(23 * i) * 18 + 4 * u;
        const y = p[1] + Math.cos(47 * i) * 14 + u;
        ctx.globalAlpha = 0.8 * Math.sin(Math.PI * u) ** 2;
        stroke(ctx, x, y, 1 + u * 2, -0.45, 0.4, '#c8f6ff');
      }
      ctx.globalAlpha = 1;
    }
    exchange(ctx, time, 0);
    exchange(ctx, time, 1);
    if (melee) {
      // Stagger the contacts along the front so the ranks don't move in unison.
      for (let i = 0; i < 6; i++) {
        const t = (time * 0.71 + i * 0.38) % 1;
        const [x, y] = across([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], (i - 2.5) * 6);
        haze(ctx, x + t * 3, y - t * 4, 3 + t * 5, 0.3 * Math.sin(t * Math.PI));
        if (t < 0.18) {
          const fade = 1 - t / 0.18;
          light(ctx, x, y, 2.9, fade);
          ctx.globalAlpha = fade;
          for (let j = 0; j < 4; j++) {
            const dx = Math.sin(j * 2 + i);
            const dy = Math.cos(j * 2 + i);
            stroke(ctx, x + dx * 17 * t, y + dy * 17 * t, dx * 1.5, dy * 1.5, 0.35, '#fff1c7');
          }
          ctx.globalAlpha = 1;
        }
      }
    }
    for (const [x, y] of smokeSources[id] ?? []) {
      for (let i = 0; i < 8; i++) {
        const u = (time * 0.28 + i / 8 + x * 0.37) % 1;
        soot(ctx, x + u * (9 + 2 * Math.sin(time * 1.2)) + Math.sin(u * 11 + time) * 1.6, y - u * 24,
          2 + u * 7, 0.38 * Math.sin(Math.PI * u));
      }
      amber(ctx, x, y, 4 + Math.sin(time * 8 + x), 0.47 + Math.sin(time * 11 + y) * 0.18);
    }
    if (action === 'air' || id === 6) flyover(ctx, time % period, id % 2 === 0);
    ctx.restore();
  };
}
