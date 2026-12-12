type Context = CanvasRenderingContext2D;

// Paths and joint centres use the original 1024px artwork's coordinates.
// The overlaps at the elbow and wrist keep the armour joined as it turns.
const edward = {
  head: 'M313 459 L309 449 312 452 313 444 317 447 323 445 324 441 329 445 333 445 334 441 336 444 338 442 338 456 Q343 467 338 470 L338 477 Q335 483 328 481 Q306 478 311 468 Z',
  upper: 'M336 471 Q342 469 349 473 L355 472 Q361 476 355 482 L346 484 Q341 489 336 481 Z',
  forearm: 'M349 473 L361 470 371 465.8 Q373 466 370 469 Q374 476 367 474 L357 482 Q346 486 349 473 Z',
};
const henry = {
  head: 'M779 412 Q785 402 796 406 Q803 408 803 418 Q809 430 798 432 L786 436 Q781 435 779 428 Z',
  upper: 'M779 422 L768 424 762 423 761 433 775 438 780 434 Z',
  forearm: 'M766 424 Q749 413 749 423 L763 434 Q770 436 766 424 Z',
  hand: 'M747 418 L751 417 765 388 766 388 755 417 Q762 422 751 426 L749 429 746 428 747 425 Q744 422 747 418 Z',
};

function pivot(ctx: Context, x: number, y: number, angle: number) {
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.translate(-x, -y);
}

// A deliberate lift, a short decisive cue, then a slower recovery.
// Time is relative to the first arrow leaving that side of the board.
function signal(t: number, delay = 0) {
  const ease = (start: number, duration: number) => {
    const u = Math.max(0, Math.min(1, (t - delay - start) / duration));
    return u * u * (3 - 2 * u);
  };
  return -ease(-1.32, 0.68) + 2 * ease(-0.46, 0.32) - ease(0.28, 0.84);
}

export function drawCommanders(ctx: Context, image: HTMLImageElement, left: number, right: number, front: number) {
  function layer(path: string, dx = 0, dy = 0) {
    ctx.save();
    ctx.clip(new Path2D(path));
    ctx.drawImage(image, dx, dy);
    ctx.restore();
  }

  // Reveal snow and sky where the original silhouettes stood.
  ctx.save();
  ctx.fillStyle = '#ebedf4';
  ctx.fill(new Path2D('M307 439 H340 L343 468 375 463 374 477 347 486 338 483 314 477 307 474 Z'));
  ctx.fillStyle = '#374761';
  ctx.fill(new Path2D('M312 478 L319 470 340 473 338 481 Q327 485 312 478 Z'));

  // Edward points down the line, then towards the nearer formation.
  const point = (lag: number) => signal(left, lag) + 0.76 * signal(front, lag);
  ctx.save();
  pivot(ctx, 342, 478, 0.46 * point(0));
  layer(edward.upper);
  pivot(ctx, 353, 477, 0.25 * point(0.065));
  layer(edward.forearm);
  ctx.restore();
  pivot(ctx, 326, 478, 0.092 * point(0.1));
  layer(edward.head);
  ctx.restore();

  ctx.save();
  layer('M745 417 L763 386 769 387 757 416 766 423 777 421 778 409 787 403 802 404 807 428 802 431 780 434 765 430 745 423 Z', -66, 0);
  ctx.fillStyle = '#e9edf2';
  ctx.fill(new Path2D('M746 422 L775 432 775 438 761 435 751 428 745 430 Z'));
  layer('M744 422 L751 422 750 426 744 429 Z', 7, -2);
  ctx.fillStyle = '#1e283d';
  ctx.fill(new Path2D('M773 425 L793 420 803 431 791 439 773 438 Z'));

  // Henry raises his arm, then sweeps it forward. His wrist follows the
  // elbow, keeping the tip below the printed name throughout the lift.
  ctx.save();
  pivot(ctx, 775, 429, -0.22 * signal(right));
  layer(henry.upper);
  pivot(ctx, 765, 429, -0.24 * signal(right, 0.05));
  layer(henry.forearm);
  const wrist = signal(right, 0.09);
  pivot(ctx, 751, 422, -0.32 * wrist - 0.49 * wrist ** 2);
  layer(henry.hand);
  ctx.restore();
  pivot(ctx, 790, 433, -0.09 * signal(right, 0.09));
  layer(henry.head);
  ctx.restore();
}
