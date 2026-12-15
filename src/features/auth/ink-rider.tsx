'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { createInkRiderRenderer, type InkRiderRenderer } from './ink-rider-gl';

/** Seconds for the still painting to come up to full movement. */
const WAKE = 1.6;

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION).matches
  );
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION);
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * The ink painting of a rider on a galloping horse, on its own sheet of paper. It shows as the
 * still painting (the <img>, and all there is without WebGL or with reduced motion). The first
 * time the painting is on screen the canvas takes over on an identical frame and the horse starts
 * to gallop. The animation runs only while the painting is on screen.
 */
export function InkRider() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paintingRef = useRef<HTMLImageElement>(null);
  const [live, setLive] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const painting = paintingRef.current;
    if (!canvas || !painting || reducedMotion) return;

    let renderer: InkRiderRenderer | null = null;
    let settingUp = false;
    let stopped = false;
    let visible = false;
    let shown = false;
    let frame = 0;
    let start = 0;

    const tick = (now: number) => {
      if (!renderer) return;
      start ||= now;
      const time = (now - start) / 1000;
      const wake = Math.min(time / WAKE, 1);
      // The canvas shows once it holds a frame, so the painting never gives way to an empty sheet.
      if (renderer.draw(time, wake * wake * (3 - 2 * wake)) && !shown) {
        shown = true;
        setLive(true);
      }
      frame = requestAnimationFrame(tick);
    };
    const play = () => {
      if (renderer && visible && !frame) frame = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    // Back to the still painting; the next set-up starts the gallop from the still frame again.
    const reset = () => {
      pause();
      renderer?.dispose();
      renderer = null;
      shown = false;
      start = 0;
      setLive(false);
    };
    const setUp = async () => {
      if (renderer || settingUp) return;
      settingUp = true;
      await painting.decode().catch(() => undefined);
      // Upload a decoded copy: Safari can fail to upload a large <img> it hasn't decoded to draw.
      const bitmap =
        painting.naturalWidth && typeof createImageBitmap === 'function'
          ? await createImageBitmap(painting).catch(() => null)
          : null;
      settingUp = false;
      if (!stopped && painting.naturalWidth) {
        renderer = createInkRiderRenderer(canvas, bitmap ?? painting);
      }
      bitmap?.close();
      play();
    };

    const onScreen = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (!visible) pause();
      else if (renderer) play();
      else void setUp();
    });
    const lost = (e: Event) => {
      e.preventDefault(); // so the browser restores the context
      reset();
    };
    const restored = () => {
      if (visible) void setUp();
    };
    onScreen.observe(canvas);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);

    return () => {
      stopped = true;
      onScreen.disconnect();
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      reset();
    };
  }, [reducedMotion]);

  return (
    <section
      aria-label="Ink painting of a rider on a galloping horse"
      className="relative flex min-w-0 flex-[1_1_520px] items-center justify-center py-6 lte-900:hidden!"
    >
      <figure className="m-0 flex w-[min(480px,90%,calc((100dvh-170px)*2/3))] flex-col gap-3.5">
        <div className="relative isolate aspect-[2/3] w-full overflow-hidden rounded-[28px] bg-[#ece8df] shadow-[0_40px_90px_-24px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.07)]">
          <img
            ref={paintingRef}
            src="/signin-rider.jpg"
            alt=""
            width={896}
            height={1344}
            className="absolute inset-0 block size-full"
          />
          {/* The sun, as the canvas draws it: multiplied over the paper at 90%. */}
          <span
            aria-hidden="true"
            className="absolute top-[11.98%] left-[63.95%] aspect-square w-[27%] rounded-full bg-[#e2600f] opacity-90 mix-blend-multiply"
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={cn(
              'absolute inset-0 block size-full opacity-0 transition-opacity duration-300',
              live && 'opacity-100'
            )}
          />
        </div>
        <figcaption className="flex flex-col items-end gap-1.5 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
          <span>No. 02 — The ride home</span>
          <span className="text-foreground">Your servers. Your stack. Your Mac.</span>
        </figcaption>
      </figure>
    </section>
  );
}
