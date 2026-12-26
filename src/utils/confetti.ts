export function launchConfetti(): void {
  const colors = ['#059669', '#10b981', '#f59e0b', '#fbbf24', '#3b82f6', '#ffffff'];
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);

  const W = window.innerWidth;
  const H = window.innerHeight;

  interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    rot: number;
    vrot: number;
    alpha: number;
  }

  const particles: Particle[] = Array.from({ length: 110 }, (_, i) => {
    const spread = (Math.random() - 0.5) * 14;
    const fromLeft = i % 2 === 0;
    return {
      x: fromLeft ? W * 0.25 + Math.random() * 80 : W * 0.75 - Math.random() * 80,
      y: H * 0.55,
      vx: spread + (fromLeft ? 3 : -3),
      vy: -(Math.random() * 11 + 6),
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.28,
      alpha: 1,
    };
  });

  let frame = 0;
  const maxFrames = 135;

  const tick = () => {
    frame += 1;
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28; // gravity
      p.vx *= 0.99;
      p.rot += p.vrot;
      if (frame > maxFrames - 35) {
        p.alpha = Math.max(0, (maxFrames - frame) / 35);
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (frame < maxFrames) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(tick);
}
