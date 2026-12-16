let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

export function playCompletionSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;

    // Subtle tactile two-tone chime (E5 -> A5)
    const notes = [
      { freq: 659.25, start: now, duration: 0.14, gain: 0.075, type: 'sine' as OscillatorType },
      { freq: 880.0, start: now + 0.045, duration: 0.22, gain: 0.085, type: 'sine' as OscillatorType },
    ];

    notes.forEach(({ freq, start, duration, gain, type }) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      gainNode.gain.setValueAtTime(0.0001, start);
      gainNode.gain.linearRampToValueAtTime(gain, start + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  } catch {
    // Ignore audio errors if blocked by browser autoplay policies
  }
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  alpha: number;
  shape: 'rect' | 'circle';
  aspect: number;
}

const CONFETTI_COLORS = [
  '#6366f1', // indigo-500
  '#818cf8', // indigo-400
  '#38bdf8', // sky-400
  '#34d399', // emerald-400
  '#fbbf24', // amber-400
  '#f472b6', // pink-400
];

export function triggerConfetti(originX: number, originY: number): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;

  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';

  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  ctx.scale(dpr, dpr);

  const particles: ConfettiParticle[] = Array.from({ length: 24 }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
    const speed = 2.6 + Math.random() * 4.4;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.6,
      size: 4 + Math.random() * 3.5,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.28,
      alpha: 1,
      shape: i % 3 === 0 ? 'circle' : 'rect',
      aspect: 0.55 + Math.random() * 0.35,
    };
  });

  const startTime = performance.now();
  const duration = 750;

  const frame = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);

    ctx.clearRect(0, 0, width, height);

    let anyVisible = false;
    for (const p of particles) {
      p.vx *= 0.96;
      p.vy = p.vy * 0.96 + 0.16;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      p.alpha = progress > 0.45 ? Math.max(0, 1 - (progress - 0.45) / 0.55) : 1;

      if (p.alpha <= 0.01) continue;
      anyVisible = true;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const w = p.size;
        const h = p.size * p.aspect;
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }
      ctx.restore();
    }

    if (progress < 1 && anyVisible) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(frame);
}

export function celebrateTaskCompletion(
  element?: HTMLElement | null,
  options: { sound?: boolean; confetti?: boolean } = {}
): void {
  const { sound = true, confetti = true } = options;
  if (sound) {
    playCompletionSound();
  }
  if (confetti) {
    if (element) {
      const rect = element.getBoundingClientRect();
      triggerConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
    } else if (typeof window !== 'undefined') {
      triggerConfetti(window.innerWidth / 2, window.innerHeight / 2);
    }
  }
}
