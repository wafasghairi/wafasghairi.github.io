/* Decides what she does. `null` is her resting pose: chin on her hand. */
export type Pose = 'wave' | 'type' | 'sip';
export type Spot = 'laptop' | 'cup' | 'her' | null;

const HOLD: Record<Pose, number> = { wave: 3000, type: 6500, sip: 4800 };
const IDLE_ORDER: Pose[] = ['sip', 'type'];
const IDLE_AFTER = 9000;
const IDLE_GAP = 7000;

export type Signals = {
  now: number;
  spot: Spot;
  /** Time of the last tap or click on her, the cup or the laptop. */
  tappedAt: number;
  lastInput: number;
  calm: boolean;
};

export class PoseDirector {
  private pose: Pose | null = null;
  private until = 0;
  private spot: Spot = null;
  private spotSince = 0;
  private tap = 0;
  private greeted = false;
  private idleIndex = 0;
  private idleAt = 0;

  constructor(private ready: () => boolean) {}

  private take(p: Pose, now: number) {
    this.pose = p;
    this.until = now + HOLD[p];
  }

  next(s: Signals): Pose | null {
    const { now } = s;
    if (!this.ready()) return null;
    if (this.pose && now > this.until) {
      this.pose = null;
      this.idleAt = now + IDLE_GAP;
    }
    if (s.spot !== this.spot) {
      this.spot = s.spot;
      this.spotSince = now;
    }

    if (s.tappedAt > this.tap) {
      this.tap = s.tappedAt;
      if (s.spot) this.take(s.spot === 'cup' ? 'sip' : s.spot === 'laptop' ? 'type' : 'wave', now);
    } else if (!this.greeted && !s.calm) {
      this.greeted = true;
      this.take('wave', now);
    } else if ((this.spot === 'laptop' || this.spot === 'cup') && this.pose !== 'wave' && this.spotSince > 0 && now - this.spotSince > 220) {
      // The laptop keeps her typing while the pointer stays; the cup is one sip per visit.
      if (this.spot === 'laptop') this.take('type', now - HOLD.type + 500);
      else {
        this.take('sip', now);
        this.spotSince = 0;
      }
    } else if (!this.pose && !s.calm && now - s.lastInput > IDLE_AFTER && now > this.idleAt) {
      this.take(IDLE_ORDER[this.idleIndex++ % IDLE_ORDER.length], now);
    }
    return this.pose;
  }
}
