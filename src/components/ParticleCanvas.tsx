import { useEffect, useRef } from 'react';
import { GRID_SIZE, TILE_META } from '../game/engine';
import type { SparkleBurst } from '../game/types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  highlightColor?: string;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  gravity: number;
  drag: number;
  shape: 'diamond' | 'droplet' | 'confetti' | 'spark';
}

interface SplashRing {
  x: number;
  y: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
}

interface FloatingLabel {
  x: number;
  y: number;
  vy: number;
  text: string;
  subText: string;
  life: number;
  maxLife: number;
  isBig: boolean;
}

interface BeamSweep {
  orientation: 'row' | 'col';
  index: number;
  life: number;
  maxLife: number;
}

interface ParticleCanvasProps {
  burst: SparkleBurst | null;
}

function drawDiamond(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
  ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
  ctx.closePath();
  ctx.fill();
}

function drawMeltedDroplet(ctx: CanvasRenderingContext2D, pt: Particle, scale: number) {
  const speed = Math.hypot(pt.vx, pt.vy);
  const angle = Math.atan2(pt.vy, pt.vx);
  const radius = Math.max(1.8, pt.size * scale);
  const stretch = Math.min(2.4, 1 + speed / 220);

  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.rotate(angle);

  // Glossy melted chocolate droplet teardrop body
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * stretch, radius, 0, 0, Math.PI * 2);
  ctx.fillStyle = pt.color;
  ctx.fill();

  // Warm rim highlight making droplet look liquid & glossy
  ctx.beginPath();
  ctx.ellipse(
    radius * 0.25,
    -radius * 0.32,
    radius * 0.58 * stretch,
    radius * 0.3,
    0,
    0,
    Math.PI * 2
  );
  ctx.fillStyle = pt.highlightColor ?? 'rgba(255, 226, 184, 0.55)';
  ctx.fill();

  ctx.restore();
}

export function ParticleCanvas({ burst }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const ringsRef = useRef<SplashRing[]>([]);
  const labelsRef = useRef<FloatingLabel[]>([]);
  const beamsRef = useRef<BeamSweep[]>([]);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const lastProcessedRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { w: rect.width, h: rect.height };
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) observer.observe(canvas.parentElement);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!burst || burst.id === lastProcessedRef.current) return;
    lastProcessedRef.current = burst.id;

    const { w, h } = sizeRef.current;
    if (w <= 0 || h <= 0) return;

    const cellW = w / GRID_SIZE;
    const cellH = h / GRID_SIZE;

    // 1. Spawn melted chocolate splashes + golden sparkles per cleared tile
    burst.coords.forEach((coord, i) => {
      const cx = (coord.col + 0.5) * cellW;
      const cy = (coord.row + 0.5) * cellH;
      const kind = burst.kinds[i] ?? 'truffle';
      const meta = TILE_META[kind];
      const baseColor = burst.colors[i % burst.colors.length] ?? meta.particleColor;

      // Subtle expanding cocoa/gold splash ring
      ringsRef.current.push({
        x: cx,
        y: cy,
        maxRadius: cellW * (burst.isGoldenBurst ? 0.85 : 0.62),
        color: burst.isGoldenBurst ? 'rgba(255,228,132,0.85)' : baseColor,
        lineWidth: burst.isGoldenBurst ? 3.5 : 2.2,
        life: 0,
        maxLife: 0.36,
      });

      // Viscous melted chocolate splash droplets
      const dropletCount = burst.isGoldenBurst ? 6 : 5;
      for (let d = 0; d < dropletCount; d++) {
        const angle = (Math.PI * 2 * d) / dropletCount + (Math.random() - 0.5) * 0.6;
        const speed = 55 + Math.random() * 115;
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * cellW * 0.22,
          y: cy + (Math.random() - 0.5) * cellH * 0.22,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 48,
          size: 3.6 + Math.random() * 3.8,
          color: d % 3 === 0 ? '#5D311B' : meta.splashColor,
          highlightColor: d % 3 === 0 ? 'rgba(255,225,180,0.68)' : 'rgba(232,175,130,0.48)',
          life: 0,
          maxLife: 0.48 + Math.random() * 0.28,
          rotation: 0,
          vRot: 0,
          gravity: 340,
          drag: 0.965,
          shape: 'droplet',
        });
      }

      // Crisp golden sparkle stars & foil confetti
      const sparkCount = burst.isGoldenBurst ? 9 : 7;
      for (let p = 0; p < sparkCount; p++) {
        const angle = (Math.PI * 2 * p) / sparkCount + (Math.random() - 0.5) * 0.5;
        const speed = (burst.isGoldenBurst ? 78 : 48) + Math.random() * 135;
        const roll = Math.random();
        const shape: Particle['shape'] =
          roll < 0.52 ? 'diamond' : roll < 0.8 ? 'confetti' : 'spark';

        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * cellW * 0.24,
          y: cy + (Math.random() - 0.5) * cellH * 0.24,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 30,
          size:
            shape === 'diamond'
              ? 5 + Math.random() * 6
              : shape === 'confetti'
              ? 4 + Math.random() * 4
              : 4 + Math.random() * 3,
          color:
            p % 3 === 0 ? '#FFF3C4' : p % 3 === 1 ? '#F2C55A' : baseColor,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8,
          gravity: shape === 'confetti' ? 210 : 120,
          drag: 0.955,
          shape,
        });
      }
    });

    // 2. Dramatic Golden Gift Box shockwave rings & cross beams
    burst.blastOrigins.forEach((origin) => {
      const ox = (origin.col + 0.5) * cellW;
      const oy = (origin.row + 0.5) * cellH;
      ringsRef.current.push({
        x: ox,
        y: oy,
        maxRadius: Math.max(w, h) * 0.72,
        color: '#FFE9A3',
        lineWidth: 6,
        life: 0,
        maxLife: 0.46,
      });
      ringsRef.current.push({
        x: ox,
        y: oy,
        maxRadius: Math.max(w, h) * 0.46,
        color: '#FFFFFF',
        lineWidth: 3.5,
        life: 0,
        maxLife: 0.34,
      });
    });

    burst.blastRows.forEach((row) => {
      beamsRef.current.push({ orientation: 'row', index: row, life: 0, maxLife: 0.42 });
    });
    burst.blastCols.forEach((col) => {
      beamsRef.current.push({ orientation: 'col', index: col, life: 0, maxLife: 0.42 });
    });

    // 3. Floating +100 / +250 score popup
    const lx = (burst.center.col + 0.5) * cellW;
    const ly = (burst.center.row + 0.38) * cellH;
    labelsRef.current.push({
      x: Math.max(52, Math.min(w - 52, lx)),
      y: Math.max(36, Math.min(h - 26, ly)),
      vy: -64,
      text: `+${burst.points}`,
      subText: burst.isGoldenBurst
        ? 'GOLDEN BURST'
        : burst.combo > 1
        ? `×${burst.combo}`
        : '',
      life: 0,
      maxLife: burst.isGoldenBurst || burst.combo >= 2 ? 1.0 : 0.84,
      isBig: burst.isGoldenBurst || burst.points >= 250 || burst.combo >= 2,
    });

    const startLoop = () => {
      if (rafRef.current !== null) return;
      let prev = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const { w: cw, h: ch } = sizeRef.current;
        if (!canvas || !ctx) {
          rafRef.current = null;
          return;
        }

        ctx.clearRect(0, 0, cw, ch);

        const cW = cw / GRID_SIZE;
        const cH = ch / GRID_SIZE;

        // Render radiant golden row/col cross-clear beams
        beamsRef.current = beamsRef.current.filter((beam) => {
          beam.life += dt;
          if (beam.life >= beam.maxLife) return false;
          const p = beam.life / beam.maxLife;
          const alpha = Math.sin(p * Math.PI) * 0.95;
          ctx.save();
          ctx.globalAlpha = alpha;
          if (beam.orientation === 'row') {
            const cy = (beam.index + 0.5) * cH;
            const halfH = cH * 0.54 * (1 - p * 0.42);
            const grad = ctx.createLinearGradient(0, cy - halfH, 0, cy + halfH);
            grad.addColorStop(0, 'rgba(255,215,90,0)');
            grad.addColorStop(0.32, 'rgba(255,215,90,0.65)');
            grad.addColorStop(0.5, 'rgba(255,252,235,0.98)');
            grad.addColorStop(0.68, 'rgba(255,215,90,0.65)');
            grad.addColorStop(1, 'rgba(255,215,90,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, cy - halfH, cw, halfH * 2);
          } else {
            const cx = (beam.index + 0.5) * cW;
            const halfW = cW * 0.54 * (1 - p * 0.42);
            const grad = ctx.createLinearGradient(cx - halfW, 0, cx + halfW, 0);
            grad.addColorStop(0, 'rgba(255,215,90,0)');
            grad.addColorStop(0.32, 'rgba(255,215,90,0.65)');
            grad.addColorStop(0.5, 'rgba(255,252,235,0.98)');
            grad.addColorStop(0.68, 'rgba(255,215,90,0.65)');
            grad.addColorStop(1, 'rgba(255,215,90,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(cx - halfW, 0, halfW * 2, ch);
          }
          ctx.restore();
          return true;
        });

        // Render expanding splash & shockwave rings
        ringsRef.current = ringsRef.current.filter((ring) => {
          ring.life += dt;
          if (ring.life >= ring.maxLife) return false;
          const t = ring.life / ring.maxLife;
          const radius = ring.maxRadius * (1 - Math.pow(1 - t, 3));
          const alpha = (1 - t) * 0.88;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = Math.max(0.8, ring.lineWidth * (1 - t * 0.6));
          ctx.stroke();
          ctx.restore();
          return true;
        });

        // Render melted chocolate droplets, sparkles, and foil confetti
        particlesRef.current = particlesRef.current.filter((pt) => {
          pt.life += dt;
          if (pt.life >= pt.maxLife) return false;
          const t = pt.life / pt.maxLife;
          pt.vy += pt.gravity * dt;
          pt.vx *= pt.drag;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rotation += pt.vRot * dt;
          const alpha = 1 - Math.pow(t, 1.9);
          const scale = t < 0.16 ? t / 0.16 : 1 - (t - 0.16) * 0.72;

          if (pt.shape === 'droplet') {
            ctx.save();
            ctx.globalAlpha = Math.max(0, alpha * 0.96);
            drawMeltedDroplet(ctx, pt, Math.max(0.3, scale));
            ctx.restore();
          } else {
            ctx.save();
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.rotation);
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.fillStyle = pt.color;

            if (pt.shape === 'diamond') {
              drawDiamond(ctx, pt.size * Math.max(0.25, scale));
            } else if (pt.shape === 'confetti') {
              const s = pt.size * Math.max(0.3, scale);
              ctx.fillRect(-s * 0.7, -s * 0.35, s * 1.4, s * 0.7);
            } else {
              const s = pt.size * Math.max(0.25, scale);
              ctx.fillRect(-s, -1.1, s * 2, 2.2);
            }
            ctx.restore();
          }
          return true;
        });

        // Render floating +100 / +250 score popups
        labelsRef.current = labelsRef.current.filter((lbl) => {
          lbl.life += dt;
          if (lbl.life >= lbl.maxLife) return false;
          const t = lbl.life / lbl.maxLife;
          lbl.y += lbl.vy * dt;
          lbl.vy *= 0.93;
          const alpha = t < 0.12 ? t / 0.12 : t > 0.72 ? (1 - t) / 0.28 : 1;
          const scale =
            t < 0.18
              ? 0.65 + (t / 0.18) * 0.56
              : t < 0.3
              ? 1.21 - ((t - 0.18) / 0.12) * 0.17
              : 1.04;

          ctx.save();
          ctx.translate(lbl.x, lbl.y);
          ctx.scale(scale, scale);
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          ctx.font = lbl.isBig
            ? '800 26px "Plus Jakarta Sans", sans-serif'
            : '800 21px "Plus Jakarta Sans", sans-serif';
          ctx.lineWidth = 5;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = 'rgba(20, 10, 6, 0.92)';
          ctx.strokeText(lbl.text, 0, 0);

          const textGrad = ctx.createLinearGradient(0, -14, 0, 14);
          textGrad.addColorStop(0, '#FFF8E0');
          textGrad.addColorStop(0.55, '#F8D476');
          textGrad.addColorStop(1, '#D99E38');
          ctx.fillStyle = textGrad;
          ctx.fillText(lbl.text, 0, 0);

          if (lbl.subText) {
            ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
            ctx.lineWidth = 3.5;
            ctx.strokeText(lbl.subText, 0, 20);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(lbl.subText, 0, 20);
          }
          ctx.restore();
          return true;
        });

        if (
          particlesRef.current.length > 0 ||
          ringsRef.current.length > 0 ||
          labelsRef.current.length > 0 ||
          beamsRef.current.length > 0
        ) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    startLoop();
  }, [burst]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      aria-hidden="true"
    />
  );
}
