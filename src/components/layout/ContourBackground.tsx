import { useEffect, useRef } from "react";

/**
 * Animated contour-line backdrop. A slowly drifting value-noise field is
 * sampled on a coarse grid and traced into level-set contour lines with
 * marching squares. Segments on shared cell edges resolve to the same point,
 * so each level draws as a continuous stroke.
 *
 * Own implementation (no third-party noise lib). Pauses on reduced-motion and
 * when the tab is hidden, and adapts cell size to the viewport.
 */
export function ContourBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let t = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    // --- value noise ------------------------------------------------------
    const hash = (x: number, y: number) => {
      let h = x * 374761393 + y * 668265263;
      h = (h ^ (h >> 13)) * 1274126177;
      return ((h ^ (h >> 16)) >>> 0) / 4294967295;
    };
    const smooth = (n: number) => n * n * (3 - 2 * n);
    const noise = (x: number, y: number) => {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const xf = x - xi;
      const yf = y - yi;
      const v00 = hash(xi, yi);
      const v10 = hash(xi + 1, yi);
      const v01 = hash(xi, yi + 1);
      const v11 = hash(xi + 1, yi + 1);
      const u = smooth(xf);
      const v = smooth(yf);
      return (v00 * (1 - u) + v10 * u) * (1 - v) + (v01 * (1 - u) + v11 * u) * v;
    };
    const fbm = (x: number, y: number) => {
      let value = 0;
      let amp = 0.6;
      let freq = 1;
      for (let o = 0; o < 3; o++) {
        value += amp * noise(x * freq, y * freq);
        freq *= 2.03;
        amp *= 0.5;
      }
      return value;
    };

    const LEVELS = 6;
    const THRESHOLD_MIN = 0.28;
    const THRESHOLD_MAX = 0.78;

    const draw = () => {
      const isDark = document.documentElement.classList.contains("dark");
      const cell = width < 768 ? 13 : 16;
      const scale = 0.0135;

      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / cell) + 2;
      const rows = Math.ceil(height / cell) + 2;

      const tX = t * 0.00035;
      const tY = t * 0.00022;

      const field = new Float32Array(cols * rows);
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          field[gy * cols + gx] = fbm(gx * scale + tX, gy * scale + tY);
        }
      }

      const stroke = isDark
        ? "rgba(125, 170, 255, 0.16)"
        : "rgba(40, 70, 140, 0.13)";
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = stroke;

      const at = (gx: number, gy: number) => field[gy * cols + gx];

      for (let l = 0; l < LEVELS; l++) {
        const threshold =
          THRESHOLD_MIN + (l / (LEVELS - 1)) * (THRESHOLD_MAX - THRESHOLD_MIN);
        const alpha = 0.55 + (l % 2) * 0.45;
        ctx.globalAlpha = alpha;
        ctx.beginPath();

        for (let gy = 0; gy < rows - 1; gy++) {
          for (let gx = 0; gx < cols - 1; gx++) {
            const tl = at(gx, gy);
            const tr = at(gx + 1, gy);
            const br = at(gx + 1, gy + 1);
            const bl = at(gx, gy + 1);

            let idx = 0;
            if (tl > threshold) idx |= 8;
            if (tr > threshold) idx |= 4;
            if (br > threshold) idx |= 2;
            if (bl > threshold) idx |= 1;
            if (idx === 0 || idx === 15) continue;

            const x0 = gx * cell;
            const y0 = gy * cell;
            const lerp = (a: number, b: number) => {
              const d = b - a;
              const tt = Math.abs(d) < 1e-6 ? 0.5 : (threshold - a) / d;
              return Math.max(0, Math.min(1, tt));
            };
            const top = [x0 + cell * lerp(tl, tr), y0] as const;
            const right = [x0 + cell, y0 + cell * lerp(tr, br)] as const;
            const bottom = [x0 + cell * lerp(bl, br), y0 + cell] as const;
            const left = [x0, y0 + cell * lerp(tl, bl)] as const;

            const seg = (a: readonly number[], b: readonly number[]) => {
              ctx.moveTo(a[0], a[1]);
              ctx.lineTo(b[0], b[1]);
            };

            switch (idx) {
              case 1:
              case 14:
                seg(left, bottom);
                break;
              case 2:
              case 13:
                seg(bottom, right);
                break;
              case 3:
              case 12:
                seg(left, right);
                break;
              case 4:
              case 11:
                seg(top, right);
                break;
              case 5:
                seg(left, top);
                seg(bottom, right);
                break;
              case 6:
              case 9:
                seg(top, bottom);
                break;
              case 7:
              case 8:
                seg(left, top);
                break;
              case 10:
                seg(top, right);
                seg(left, bottom);
                break;
            }
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (!reduce) t += 1;
      if (!reduce) frame = requestAnimationFrame(draw);
    };

    resize();
    draw();

    const onResize = () => {
      resize();
      if (reduce) draw();
    };
    const onVisibility = () => {
      if (reduce) return;
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(draw);
      }
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={canvasRef} className="h-full w-full" />
      {/* Soft vignette so edges of the field fade out. */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,transparent_40%,hsl(var(--background))_100%)]" />
    </div>
  );
}
