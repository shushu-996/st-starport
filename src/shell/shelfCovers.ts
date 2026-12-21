import { paperCardWidth, sharpImage } from './sharpImg';

type Cover = {
  avatar: string;
  thumb: string;
  paperGrid: boolean;
  show: (url: string) => void;
  request?: AbortController;
  decoded?: string;
};

// A shelf has one visibility observer and one scroll deadline, regardless of
// how many pages have been appended. Only visible covers enter the HD queue.
export class ShelfCovers {
  private readonly mobile = window.matchMedia?.('(pointer: coarse), (max-width: 1000px)').matches;
  private readonly delay = this.mobile ? 150 : 70;
  private observer?: IntersectionObserver;
  private readonly covers = new Map<HTMLImageElement, Cover>();
  private readonly visible = new Set<HTMLImageElement>();
  private timer?: ReturnType<typeof setTimeout>;
  private frame?: number;
  private idleAt = 0;

  watch(el: HTMLImageElement, cover: Cover) {
    if (typeof IntersectionObserver === 'undefined') return;
    this.observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) {
        const img = entry.target as HTMLImageElement;
        const item = this.covers.get(img);
        if (!item) continue;
        if (entry.isIntersecting) {
          this.visible.add(img);
          this.schedule(this.delay);
        } else {
          this.visible.delete(img);
          item.request?.abort();
          item.request = undefined;
          item.decoded = undefined;
        }
      }
    }, { rootMargin: this.mobile ? '80px' : '200px' });
    this.covers.set(el, cover);
    this.observer.observe(el);
    return () => this.remove(el, cover);
  }

  private remove(el: HTMLImageElement, item: Cover) {
    if (this.covers.get(el) !== item) return;
    this.observer?.unobserve(el);
    item.request?.abort();
    this.covers.delete(el);
    this.visible.delete(el);
    if (!this.covers.size) {
      this.observer?.disconnect();
      clearTimeout(this.timer);
      if (this.frame !== undefined) cancelAnimationFrame(this.frame);
      this.frame = undefined;
      this.timer = undefined;
    }
  }

  scrolling() {
    // No per-card work on scroll. Requests already in flight may finish,
    // but even a fully decoded picture waits until the gesture has ended.
    this.idleAt = performance.now() + this.delay;
  }

  private schedule(delay: number) {
    if (this.timer !== undefined || this.frame !== undefined) return;
    const queueFrame = () => {
      this.timer = undefined;
      this.frame = requestAnimationFrame(this.flush);
    };
    if (delay > 0) this.timer = setTimeout(queueFrame, delay);
    else queueFrame();
  }

  // The browser dispatches pending scroll events before the frame callback.
  // A timer alone could replace a cover in the first frame of a new swipe.
  private flush = () => {
    this.frame = undefined;
    const remaining = this.idleAt - performance.now();
    if (remaining > 0) { this.schedule(Math.ceil(remaining)); return; }
    for (const img of this.visible) {
      const item = this.covers.get(img);
      if (!item || !img.isConnected) continue;
      if (item.decoded) {
        item.show(item.decoded);
        this.remove(img, item);
      } else if (!item.request) {
        item.request = new AbortController();
        void this.load(img, item, item.request.signal);
      }
    }
  };

  private async load(el: HTMLImageElement, item: Cover, signal: AbortSignal) {
    const width = item.paperGrid ? paperCardWidth(el.clientWidth, window.devicePixelRatio) : undefined;
    const url = await sharpImage(item.avatar, item.thumb, width, signal);
    if (signal.aborted) return;
    if (!url || url === el.currentSrc) { this.remove(el, item); return; }
    const image = new Image();
    try {
      if (typeof image.decode === 'function') {
        image.src = url;
        await image.decode();
      } else {
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = reject;
          image.src = url;
        });
      }
    } catch {
      if (!signal.aborted) this.remove(el, item);
      return;
    }
    if (signal.aborted || !el.isConnected) return;
    item.decoded = url;
    this.schedule(0);
  }
}
