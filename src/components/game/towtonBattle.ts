import { drawCommanders } from './towtonCommanders';

type Context = CanvasRenderingContext2D;

function stroke(ctx: Context, x: number, y: number, endX: number, endY: number, width: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function oval(ctx: Context, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function smooth(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}

type Finish = HTMLImageElement | 'bronze' | 'steel';

function armour(ctx: Context, finish: Finish, x: number, y: number, radius: number) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 1.1, 0, 0, 2 * Math.PI);
  ctx.clip();
  if (typeof finish === 'string') {
    const shade = ctx.createRadialGradient(x + radius * 0.38, y - radius * 0.5, 0, x, y, radius);
    shade.addColorStop(0, '#fff0c4');
    shade.addColorStop(0.43, finish === 'bronze' ? '#bd8c46' : '#989698');
    shade.addColorStop(1, finish === 'bronze' ? '#51331a' : '#332d2b');
    ctx.fillStyle = shade;
    ctx.fill();
  } else {
    ctx.drawImage(finish, 224, 549, 15, 17, x - radius, y - radius * 1.1, 2 * radius, 2.2 * radius);
  }
  ctx.restore();
}

// Pose each miniature around its planted foot. Towton uses samples of its
// own figures. The smaller pieces on other boards use shaded metal.
function soldier(ctx: Context, finish: Finish, side: number, attack: boolean, beat: number) {
  const advance = smooth(beat / 0.42) - smooth((beat - 0.5) / 0.46);
  const lift = Math.sin(advance * Math.PI);
  const swing = attack
    ? smooth((beat - 0.24) / 0.18) - smooth((beat - 0.45) / 0.36)
    : smooth(beat / 0.36) - smooth((beat - 0.46) / 0.23);
  const windup = attack ? smooth(beat / 0.22) * (1 - smooth((beat - 0.24) / 0.18)) : 0;
  const step = (attack ? 13 : 5) * advance;
  const lean = (attack ? 6 : 2) * swing - 3 * windup;
  const hip = -22 + 3 * advance - 2 * lift + (attack ? 0 : 4 * Math.sin(Math.PI * smooth((beat - 0.42) / 0.26)));

  ctx.save();
  ctx.scale(side, 1);
  ctx.translate(-37, 0);
  oval(ctx, step - 8, 0, 25, 5, '#27395233');
  oval(ctx, step, 0, 14, 3, '#18233555');
  for (const leg of [-1, 1]) {
    const foot = leg === 1 ? 9 + 1.6 * step : -9;
    const h = leg === 1 ? -lift * (attack ? 5 : 1) : 0;
    const knee = 0.5 * (step + foot) + 5;
    stroke(ctx, step, hip, knee, -12 + h, 8, '#242536');
    stroke(ctx, knee, -12 + h, foot, h - 2, 7, '#354050');
    stroke(ctx, knee + 1, -13 + h, foot + 1, h - 5, 3, '#6c7d8d');
    armour(ctx, finish, knee, -12 + h, 3.9);
    stroke(ctx, foot, h - 2, foot + 5, h - 1, 5, '#28232a');
  }

  ctx.translate(step, hip);
  ctx.rotate(lean * 0.035);
  const blue = side === 1;
  oval(ctx, 0, -7, 10, 14, blue ? '#152d51' : '#5c1822');
  if (typeof finish === 'string') {
    stroke(ctx, -1, -13, 1, 0, 14, blue ? '#564532' : '#932f1a');
  } else {
    ctx.drawImage(finish, blue ? 226 : 670, blue ? 570 : 554, 12, 13, -8, -17, 16, 22);
  }
  stroke(ctx, -8, -2, 8, -2, 3, '#39272a');
  stroke(ctx, -7, -3, 3, -3, 1, '#ad9066');
  armour(ctx, finish, 1, -24, 8.8);
  stroke(ctx, 4, -23, 9, -24, 1.8, '#252430');

  const hand = 11 + 5 * swing;
  const height = -10 - 22 * windup - 6 * swing;
  stroke(ctx, -4, -14, 1, height + 5, 8, '#344552');
  stroke(ctx, 1, height + 5, hand, height, 6, '#5a6770');
  stroke(ctx, 2, height + 3, hand, height - 2, 2, '#b6c4cd');
  armour(ctx, finish, -4, -14, 6);
  ctx.translate(hand, height);
  ctx.rotate(-1.05 - 0.97 * windup + (attack ? 0.31 : 0.21) * swing);
  stroke(ctx, -5, 0, 28, 0, 3.4, '#33323b');
  stroke(ctx, 4, -0.7, 28, -0.7, 1.4, '#bdceda');
  stroke(ctx, 4, -5, 4, 5, 2.5, '#755641');
  oval(ctx, 0, 0, 3.6, 3.6, '#282633');
  ctx.restore();
}

export function drawSkirmish(ctx: Context, finish: Finish, x: number, y: number, scale: number, time: number) {
  const cycle = (time / 1.54) % 2;
  const beat = cycle % 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  soldier(ctx, finish, -1, cycle >= 1, beat);
  soldier(ctx, finish, 1, cycle < 1, beat);

  // Brief glint where the two blades meet.
  const age = (beat - 0.42) * 6;
  if (age >= 0 && age < 1) {
    ctx.translate(cycle < 1 ? 10 : -10, -38);
    ctx.globalAlpha = 1 - age;
    oval(ctx, 0, 0, 5, 4, '#fffce4');
    for (let i = 0; i < 7; i++) {
      ctx.rotate(2.7);
      const r = age * (14 + i * 2);
      stroke(ctx, r, 0, r + 6, 0, 2, '#ffdf90');
    }
  }
  ctx.restore();
}

// Each row begins at a group of archers in the painting and ends on snow.
const volleys = [
  { start: 0, from: [222, 423], to: [693, 520], count: 6 },
  { start: 2.16, from: [548, 453], to: [295, 537], count: 4 },
  { start: 3.96, from: [504, 672], to: [772, 572], count: 5 },
];
const volleyPeriod = 6.5;

export function drawOrdersAndVolleys(ctx: Context, image: HTMLImageElement, time: number) {
  const phase = time % volleyPeriod;
  // Start the signal before the release, including across the loop boundary.
  const cue = (start: number) => (phase - start + volleyPeriod + 1.5) % volleyPeriod - 1.5;
  drawCommanders(ctx, image, cue(volleys[0].start), cue(volleys[1].start), cue(volleys[2].start));
  ctx.save();
  ctx.lineCap = 'round';
  for (const { start, from, to, count } of volleys) {
    for (let i = 0; i < count; i++) {
      const t = (phase - start - i * 0.105) / 0.84;
      if (t < 0 || t > 1.5) continue;
      const x = from[0] + (i % 3) * 8;
      const y = from[1] + (i % 3) * 22;
      const dx = to[0] - x + 48 * Math.sin(i * 4);
      const dy = to[1] - y + 29 * Math.cos(i * 2);
      const arc = 68 + (i % 3) * 16;
      if (t < 1) {
        ctx.save();
        ctx.translate(x + dx * t, y + dy * t - 4 * arc * t * (1 - t));
        ctx.rotate(Math.atan2(dy - 4 * arc * (1 - 2 * t), dx));
        stroke(ctx, -48, 0, -20, 0, 2, '#ffffff66');
        stroke(ctx, -25, 0, 0, 0, 2.2, '#452e22');
        stroke(ctx, -25, -1, -21, 0, 3.5, '#7e6050');
        stroke(ctx, -3, 0, 0, 0, 3.4, '#1c2432');
        ctx.restore();
      } else {
        const age = (t - 1) * 2;
        ctx.globalAlpha = 1 - age;
        for (let j = -4; j <= 4; j++) {
          const height = (16 + 9 * Math.cos(j * 5)) * 4 * age * (1 - age);
          oval(ctx, x + dx + j * 5 * age, y + dy - height, 3, 2.5, '#fff');
        }
        ctx.globalAlpha = 1;
      }
    }
  }
  ctx.restore();
}
