import { createPortraitRenderer } from "./footer-portrait-renderer";

// Ease into the limits instead of stopping abruptly at the edge of the portrait.
function follow(value: number) {
  const t = Math.max(-1, Math.min(1, value));
  return t * (1.5 - 0.5 * t * t);
}

export function mountFooterPortrait(element: HTMLElement): () => void {
  const portrait = element.querySelector("img");
  const canvas = element.querySelector("canvas");
  if (!portrait || !canvas) return () => {};

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  const events = new AbortController();
  const { signal } = events;
  const position = { x: 0, y: 0 },
    velocity = { x: 0, y: 0 },
    target = { x: 0, y: 0 };
  let renderer: ReturnType<typeof createPortraitRenderer> | undefined;
  let box = portrait.getBoundingClientRect();
  // Scrolling moves the portrait but never resizes it, so it only invalidates the cached box
  let boxStale = false;
  let frame = 0,
    lastTime = 0;
  let inView = false,
    loading = false,
    disposed = false;
  const enabled = () =>
    inView && !disposed && !document.hidden && !motion.matches && pointer.matches;

  function center() {
    cancelAnimationFrame(frame);
    frame = 0;
    position.x = position.y = target.x = target.y = 0;
    velocity.x = velocity.y = 0;
    renderer?.draw(0, 0);
  }

  function readBox() {
    box = (portrait!.hidden ? canvas! : portrait!).getBoundingClientRect();
    boxStale = false;
  }

  function measure() {
    if (!inView) return;
    readBox();
    renderer?.resize(box.width, window.devicePixelRatio);
    renderer?.draw(position.x, position.y);
  }

  function tick(time: number) {
    frame = 0;
    if (!enabled()) return;
    const elapsed = Math.min(64, Math.max(0, time - lastTime));
    lastTime = time;
    // Exact critically damped response. Velocity stays continuous on reversals
    // and the same gesture takes the same time at 60 and 120 Hz.
    const dt = elapsed / 58;
    const decay = Math.exp(-dt);
    let remaining = 0;
    for (const axis of ["x", "y"] as const) {
      const offset = position[axis] - target[axis];
      const step = (velocity[axis] + offset) * dt;
      position[axis] = target[axis] + (offset + step) * decay;
      velocity[axis] = (velocity[axis] - step) * decay;
      remaining += Math.abs(target[axis] - position[axis]) + Math.abs(velocity[axis]);
    }
    const settled = remaining < 0.003;
    if (settled) {
      Object.assign(position, target);
      velocity.x = velocity.y = 0;
    }
    renderer?.draw(position.x, position.y);
    if (!settled) frame = requestAnimationFrame(tick);
  }

  function animate() {
    if (!frame && (position.x !== target.x || position.y !== target.y)) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  async function load() {
    if (loading || renderer || !enabled()) return;
    loading = true;
    try {
      await portrait!.decode();
      if (disposed) return;
      renderer = createPortraitRenderer(canvas!, portrait!);
      canvas!.hidden = false;
      portrait!.hidden = true;
      measure();
      preferencesChanged();
    } catch {
      // The server-rendered image remains usable when canvas or loading fails.
      canvas!.hidden = true;
      portrait!.hidden = false;
    } finally {
      loading = false;
    }
  }

  function preferencesChanged() {
    if (!enabled()) center();
    const useCanvas = Boolean(renderer) && !motion.matches && pointer.matches;
    canvas!.hidden = !useCanvas;
    portrait!.hidden = useCanvas;
    if (useCanvas) measure();
    if (enabled()) void load();
  }

  const observer =
    typeof IntersectionObserver === "undefined"
      ? undefined
      : new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) {
            measure();
            void load();
          } else center();
        });
  if (observer) observer.observe(element);
  else {
    inView = true;
    void load();
  }

  document.addEventListener(
    "pointermove",
    (event) => {
      if (!renderer || !enabled() || event.pointerType === "touch") return;
      if (boxStale) readBox();
      target.x = follow((event.clientX - box.left - box.width * 0.5) / (box.width * 1.05));
      target.y = follow((event.clientY - box.top - box.height * 0.39) / box.height);
      animate();
    },
    { passive: true, signal },
  );
  document.addEventListener(
    "pointerleave",
    () => {
      if (!renderer || !enabled()) return;
      target.x = target.y = 0;
      animate();
    },
    { signal },
  );
  document.addEventListener("visibilitychange", preferencesChanged, { signal });
  window.addEventListener("blur", center, { signal });
  window.addEventListener("resize", measure, { passive: true, signal });
  window.addEventListener(
    "scroll",
    () => {
      boxStale = true;
    },
    { passive: true, signal },
  );
  motion.addEventListener("change", preferencesChanged);
  pointer.addEventListener("change", preferencesChanged);

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    events.abort();
    observer?.disconnect();
    motion.removeEventListener("change", preferencesChanged);
    pointer.removeEventListener("change", preferencesChanged);
  };
}
