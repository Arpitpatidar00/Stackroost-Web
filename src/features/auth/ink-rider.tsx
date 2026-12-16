'use client';

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import { cn } from '@/lib/utils';
import { createInkRiderRenderer, type InkRiderRenderer } from './ink-rider-gl';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** What the sign-in form can make the rider do. All of it is ignored while the painting is still. */
export type InkRiderHandle = Pick<InkRiderRenderer, 'setGallop' | 'burst' | 'rear'>;

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode(); // Safari can fail to upload a large image it hasn't decoded
  return image;
}

/**
 * The ink painting of a rider on a galloping horse, straight on the dark page. Its images load the
 * first time it is on screen, and it moves only while it is on screen. With reduced motion it is
 * a single still frame; without WebGL it is the original painting on its sheet of paper.
 */
export function InkRider({ ref }: { ref?: Ref<InkRiderHandle> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /** The renderer while it is moving. */
  const moving = useRef<InkRiderRenderer | null>(null);
  const [view, setView] = useState<'loading' | 'live' | 'failed'>('loading');

  useImperativeHandle(
    ref,
    () => ({
      setGallop: (on) => moving.current?.setGallop(on),
      burst: () => moving.current?.burst(),
      rear: () => moving.current?.rear(),
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia(REDUCED_MOTION);
    let renderer: InkRiderRenderer | null = null;
    let images: ReturnType<typeof loadImages> | null = null;
    let settingUp = false;
    let stopped = false;
    let visible = false;
    let frame = 0;
    let last = 0;

    const loadImages = async () => {
      const [atlas, mask] = await Promise.all([
        loadImage('/signin-rider-atlas.webp'),
        loadImage('/signin-rider-mask.webp'),
      ]);
      return { atlas, mask };
    };

    const tick = (now: number) => {
      frame = 0;
      if (!renderer) return;
      if (!reducedMotion.matches) renderer.step(last ? Math.min(0.05, (now - last) / 1000) : 0);
      last = now;
      if (renderer.draw()) setView('live');
      play();
    };
    const play = () => {
      const on = !!renderer && visible && !reducedMotion.matches;
      moving.current = on ? renderer : null;
      if (on && !frame) frame = requestAnimationFrame(tick);
    };
    const pause = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      moving.current = null;
    };
    /** One frame now, then the gallop if it may move. */
    const redraw = () => {
      if (renderer && !frame) frame = requestAnimationFrame(tick);
    };
    const reset = () => {
      pause();
      renderer?.dispose();
      renderer = null;
    };
    const setUp = async () => {
      if (renderer || settingUp) return;
      settingUp = true;
      try {
        const loaded = await (images ??= loadImages());
        if (stopped) return;
        renderer = createInkRiderRenderer(canvas, loaded);
        // A lost context isn't a failure: it comes back through `restored`.
        if (!renderer && !canvas.getContext('webgl')?.isContextLost()) setView('failed');
        redraw();
      } catch {
        if (!stopped) setView('failed');
      } finally {
        settingUp = false;
      }
    };

    // A little early, so the painting is up by the time it is scrolled to.
    const onScreen = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting;
        if (!visible) pause();
        else if (renderer) redraw();
        else void setUp();
      },
      { rootMargin: '200px' }
    );
    const resized = new ResizeObserver(redraw);
    const motionChanged = () => {
      pause();
      redraw();
    };
    const lost = (e: Event) => {
      e.preventDefault(); // so the browser restores the context
      reset();
    };
    const restored = () => {
      if (visible) void setUp();
    };
    onScreen.observe(canvas);
    resized.observe(canvas);
    reducedMotion.addEventListener('change', motionChanged);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);

    return () => {
      stopped = true;
      onScreen.disconnect();
      resized.disconnect();
      reducedMotion.removeEventListener('change', motionChanged);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
      reset();
    };
  }, []);

  const failed = view === 'failed';
  return (
    <section
      aria-label="Ink painting of a rider on a galloping horse"
      className={cn(
        'relative min-h-[860px] min-w-0 flex-[1_1_560px] overflow-hidden rounded-[28px] lte-900:min-h-[540px] lg:min-h-0',
        failed && 'bg-[#ece8df]'
      )}
    >
      {failed ? (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 aspect-[2/3] h-[95%] -translate-x-1/2"
        >
          <span className="absolute top-[13.5%] left-[64.6%] aspect-square w-[26.3%] rounded-full bg-[#d56a30]" />
          <img
            src="/signin-rider.jpg"
            alt=""
            width={896}
            height={1344}
            className="relative block size-full max-w-none mix-blend-multiply"
          />
        </div>
      ) : (
        // On phones the canvas stops above the caption, which would otherwise run over the horse.
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            'absolute inset-0 block size-full opacity-0 transition-opacity duration-300 lte-560:h-[calc(100%-64px)]',
            view === 'live' && 'opacity-100'
          )}
        />
      )}
      <div
        className={cn(
          'pointer-events-none absolute right-7 bottom-6 flex flex-col items-end gap-1 text-right font-mono text-[11px] tracking-[0.14em] uppercase',
          failed ? 'text-ink-muted' : 'text-faint'
        )}
      >
        <span>No. 02 — The ride home</span>
        <span className={failed ? 'text-ink-soft' : 'text-[#c9c3bc]'}>
          Your servers. Your stack. Your Mac.
        </span>
      </div>
    </section>
  );
}
