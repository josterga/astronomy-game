/**
 * Tonight's answering time. It runs only while a question is open: paused while the player reads
 * a flipped card or a placement's result, and while the app is in the background.
 */
export class Clock {
  private base: number;
  private since: number | null = null;

  constructor(ms = 0, private readonly now: () => number = () => performance.now()) {
    this.base = ms;
  }

  get running(): boolean {
    return this.since !== null;
  }

  run(): void {
    if (this.since === null) this.since = this.now();
  }

  pause(): void {
    if (this.since === null) return;
    this.base += this.now() - this.since;
    this.since = null;
  }

  /** Milliseconds of answering so far. */
  elapsed(): number {
    return this.base + (this.since === null ? 0 : this.now() - this.since);
  }
}

/** A duration as m:ss, or h:mm:ss from an hour: 1:42, 12:05, 1:02:09. */
export function formatTime(ms: number): string {
  const total = Math.floor(Math.max(0, ms) / 1000);
  const [h, m, s] = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60];
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
