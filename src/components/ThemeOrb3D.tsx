import React, { useEffect, useRef } from 'react';

interface ThemeOrb3DProps {
  onClick?: () => void;
  size?: number;
}

export const ThemeOrb3D: React.FC<ThemeOrb3DProps> = ({ onClick, size = 28 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    let isVisible = true;
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    observer.observe(canvas);

    const render = () => {
      if (isVisible) {
        angle += 0.03;
        ctx.clearRect(0, 0, size, size);

        const cx = size / 2;
        const cy = size / 2;
        const r = size / 2 - 2;

        const grad = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, r);
        const hue1 = (angle * 40) % 360;
        const hue2 = (hue1 + 120) % 360;
        const hue3 = (hue2 + 120) % 360;

        grad.addColorStop(0, `hsl(${hue1}, 90%, 65%)`);
        grad.addColorStop(0.5, `hsl(${hue2}, 85%, 50%)`);
        grad.addColorStop(1, `hsl(${hue3}, 90%, 25%)`);

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx - 4, cy - 4, r * 0.35, 0, Math.PI * 2);
        const spec = ctx.createRadialGradient(cx - 4, cy - 4, 0, cx - 4, cy - 4, r * 0.35);
        spec.addColorStop(0, 'rgba(255,255,255,0.85)');
        spec.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = spec;
        ctx.fill();
      }
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, [size]);

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative rounded-full overflow-hidden shrink-0 shadow-md active:scale-95 transition-transform cursor-pointer border border-white/20"
      style={{ width: size, height: size }}
      aria-label="3D Theme Orb"
    >
      <canvas ref={canvasRef} style={{ width: size, height: size }} className="block" />
    </button>
  );
};
