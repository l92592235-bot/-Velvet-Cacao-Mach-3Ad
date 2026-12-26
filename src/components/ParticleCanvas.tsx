import { useEffect, useRef } from 'react';
import { GRID_SIZE } from '../game/engine';
import type { SparkleBurst } from '../game/types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vRot: number;
  shape: 'diamond' | 'circle' | 'spark';
}

interface FloatingLabel {
  x: number;
  y: number;
  vy: number;
  text: string;
  subText: string;
  life: number;
  maxLife: number;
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
  ctx.quadraticCurveTo(r * 0.22, -r * 0.22, r, 0);
  ctx.quadraticCurveTo(r * 0.22, r * 0.22, 0, r);
  ctx.quadraticCurveTo(-r * 0.22, r * 0.22, -r, 0);
  ctx.quadraticCurveTo(-r * 0.22, -r * 0.22, 0, -r);
  ctx.closePath();
  ctx.fill();
}

export function ParticleCanvas({ burst }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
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

    // Spawn tile sparkles & foil dust
    burst.coords.forEach((coord, i) => {
      const cx = (coord.col + 0.5) * cellW;
      const cy = (coord.row + 0.5) * cellH;
      const baseColor = burst.colors[i % burst.colors.length] ?? '#F3DBA1';
      const count = burst.isSealBlast ? 10 : 8;

      for (let p = 0; p < count; p++) {
        const angle = (Math.PI * 2 * p) / count + (Math.random() - 0.5) * 0.45;
        const speed = (burst.isSealBlast ? 65 : 42) + Math.random() * 110;
        const shapeRoll = Math.random();
        const shape: Particle['shape'] =
          shapeRoll < 0.55 ? 'diamond' : shapeRoll < 0.85 ? 'circle' : 'spark';

        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * cellW * 0.25,
          y: cy + (Math.random() - 0.5) * cellH * 0.25,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22,
          size: shape === 'diamond' ? 4.5 + Math.random() * 5.5 : 2 + Math.random() * 3.5,
          color: p % 2 === 0 ? '#F9E5AE' : baseColor,
          alpha: 1,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.36,
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 6,
          shape,
        });
      }
    });

    // Gold Seal beam sweeps
    burst.sealRows.forEach((row) => {
      beamsRef.current.push({ orientation: 'row', index: row, life: 0, maxLife: 0.34 });
    });
    burst.sealCols.forEach((col) => {
      beamsRef.current.push({ orientation: 'col', index: col, life: 0, maxLife: 0.34 });
    });

    // Floating score label
    const lx = (burst.center.col + 0.5) * cellW;
    const ly = (burst.center.row + 0.4) * cellH;
    labelsRef.current.push({
      x: Math.max(46, Math.min(w - 46, lx)),
      y: Math.max(32, Math.min(h - 24, ly)),
      vy: -56,
      text: `+${burst.points}`,
      subText: burst.combo > 1 ? `×${(1 + (burst.combo - 1) * 0.5).toFixed(burst.combo % 2 === 0 ? 1 : 0)}` : '',
      life: 0,
      maxLife: 0.85,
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

        // Render golden beams for Seal blasts
        beamsRef.current = beamsRef.current.filter((beam) => {
          beam.life += dt;
          if (beam.life >= beam.maxLife) return false;
          const p = beam.life / beam.maxLife;
          const alpha = Math.sin(p * Math.PI) * 0.85;
          ctx.save();
          ctx.globalAlpha = alpha;
          if (beam.orientation === 'row') {
            const cy = (beam.index + 0.5) * cH;
            const halfH = cH * 0.42 * (1 - p * 0.55);
            const grad = ctx.createLinearGradient(0, cy - halfH, 0, cy + halfH);
            grad.addColorStop(0, 'rgba(255,244,210,0)');
            grad.addColorStop(0.5, 'rgba(255,235,173,0.95)');
            grad.addColorStop(1, 'rgba(255,244,210,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(0, cy - halfH, cw, halfH * 2);
          } else {
            const cx = (beam.index + 0.5) * cW;
            const halfW = cW * 0.42 * (1 - p * 0.55);
            const grad = ctx.createLinearGradient(cx - halfW, 0, cx + halfW, 0);
            grad.addColorStop(0, 'rgba(255,244,210,0)');
            grad.addColorStop(0.5, 'rgba(255,235,173,0.95)');
            grad.addColorStop(1, 'rgba(255,244,210,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(cx - halfW, 0, halfW * 2, ch);
          }
          ctx.restore();
          return true;
        });

        // Render sparkles
        particlesRef.current = particlesRef.current.filter((pt) => {
          pt.life += dt;
          if (pt.life >= pt.maxLife) return false;
          const t = pt.life / pt.maxLife;
          pt.vy += 170 * dt;
          pt.vx *= 0.96;
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rotation += pt.vRot * dt;
          const alpha = 1 - Math.pow(t, 1.8);
          const scale = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) * 0.7;

          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rotation);
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.fillStyle = pt.color;

          if (pt.shape === 'diamond') {
            drawDiamond(ctx, pt.size * Math.max(0.25, scale));
          } else if (pt.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(0, 0, pt.size * 0.55 * Math.max(0.25, scale), 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-pt.size * 0.9, -1, pt.size * 1.8, 2);
          }
          ctx.restore();
          return true;
        });

        // Render floating points
        labelsRef.current = labelsRef.current.filter((lbl) => {
          lbl.life += dt;
          if (lbl.life >= lbl.maxLife) return false;
          const t = lbl.life / lbl.maxLife;
          lbl.y += lbl.vy * dt;
          lbl.vy *= 0.94;
          const alpha = t < 0.15 ? t / 0.15 : t > 0.72 ? (1 - t) / 0.28 : 1;
          const scale = t < 0.18 ? 0.75 + (t / 0.18) * 0.35 : 1.04;

          ctx.save();
          ctx.translate(lbl.x, lbl.y);
          ctx.scale(scale, scale);
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(20, 12, 8, 0.85)';
          ctx.strokeText(lbl.text, 0, 0);
          ctx.fillStyle = '#FCE6AE';
          ctx.fillText(lbl.text, 0, 0);

          if (lbl.subText) {
            ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
            ctx.strokeText(lbl.subText, 0, 18);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(lbl.subText, 0, 18);
          }
          ctx.restore();
          return true;
        });

        if (
          particlesRef.current.length > 0 ||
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
