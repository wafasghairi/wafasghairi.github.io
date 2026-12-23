import { PoseDirector, type Pose, type Spot } from './poses';
import rig from './rig.json';
import { FRAG, VERT } from './shader';

const SIZE = 1560;
const EYES = { x: 727, y: 408 };
const LAPTOP: [number, number][] = [
  [735, 958], [1545, 980], [1392, 1482], [590, 1512], [385, 1445], [600, 1425],
];

export type Crop = [number, number, number, number];
export const FULL_CROP: Crop = [0, 0, SIZE, SIZE];
export const FACE_CROP: Crop = [430, 130, 1010, 710];

/* Shared input: one set of listeners feeds every canvas. */
const input = { x: 0, y: 0, movedAt: -1e9, seen: false, last: 0, tapAt: 0, tapOn: null as EventTarget | null };
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const move = (e: PointerEvent) => {
    input.x = e.clientX;
    input.y = e.clientY;
    input.movedAt = performance.now();
    input.seen = true;
    input.last = input.movedAt;
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', move, { passive: true });
  // `click`, not `pointerdown`: a finger that starts a scroll on her is not a tap.
  window.addEventListener('click', (e) => {
    input.tapAt = input.last = performance.now();
    input.tapOn = e.target;
  }, { passive: true });
  window.addEventListener('scroll', () => { input.last = performance.now(); }, { passive: true });
}

function inside(px: number, py: number) {
  let hit = false;
  for (let i = 0, j = LAPTOP.length - 1; i < LAPTOP.length; j = i++) {
    const [xi, yi] = LAPTOP[i], [xj, yj] = LAPTOP[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function spotAt(x: number, y: number): Spot {
  if (x > 150 && x < 440 && y > 1030 && y < 1545) return 'cup';
  if (inside(x, y)) return 'laptop';
  return ((x - 620) / 400) ** 2 + ((y - 500) / 480) ** 2 < 1 ? 'her' : null;
}

/* Her left arm comes in three versions, one at a time. `away` is where it goes to change: turned, and
   moved behind the laptop. No arm at all means both hands are down on the keyboard. */
type Arm = 'chin' | 'wave' | 'cup';
const ARMS: Record<Exclude<Arm, 'cup'>, { pivot: [number, number]; away: [number, number, number] }> = {
  chin: { pivot: [790, 1250], away: [0.75, 40, 330] },
  wave: { pivot: [1070, 1010], away: [0.3, 0, 590] },
};
const ARM_FOR: Record<Pose, Arm | null> = { wave: 'wave', sip: 'cup', type: null };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const spin = (x: number, y: number, a: number): [number, number] => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/* One sip, 0..1: her hand reaches from behind the laptop, takes the cup, and lifts it to her lips. */
function sip(v: number) {
  const reach = smooth(v / 0.34);
  const lift = smooth((v - 0.36) / 0.64);
  const cup = { x: mix(294, 668, lift), y: mix(1165, 696, 1 - (1 - lift) ** 1.35), a: 0.157 * lift };
  const [gx, gy] = spin(84, mix(95, 183, lift), cup.a);
  const s = mix(1, 0.95, lift);
  const grip = { x: cup.x + gx * s + 400 * (1 - reach), y: cup.y + gy * s + 50 * (1 - reach), a: mix(-0.7, 0, lift) };
  const [wx, wy] = spin(65, 205, grip.a);
  return { lift, cup, grip, sleeve: { x: grip.x + wx, y: grip.y + wy, a: mix(-1.22, 0, lift) } };
}
const backOut = (v: number) => 1 + 1.9 * (clamp(v) - 1) ** 3 + 0.9 * (clamp(v) - 1) ** 2;

const LEAN = -0.03;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class CharacterEngine {
  private gl: WebGL2RenderingContext;
  private loc: Record<string, WebGLUniformLocation | null> = {};
  private raf = 0;
  private last = 0;
  private visible = false;
  private ready = false;
  private disposed = false;
  private observer: IntersectionObserver;
  private resizer: ResizeObserver;
  private calm = matchMedia('(prefers-reduced-motion: reduce)');
  private grade: [number, number, number] = [1, 1, 1];

  /** Exposed for tests and for the stage (cursor hint). */
  state = { gx: 0, gy: 0, laptop: 0, blink: 0, close: 0, yaw: 0, pitch: 0, roll: 0, blinks: 0, pose: null as Pose | null, arm: 1, armName: 'chin' as Arm | null, drink: 0 };

  private arms = new Map<Arm, WebGLTexture>();
  private lean = { v: 0, to: 0 };
  private rigged = false;
  private director = new PoseDirector(() => this.rigged);
  private armSince = 0;
  private told: Pose | null = null;
  private tapSeen = 0;

  private blinkAt = 0;
  private blinkQueue = 0;
  private blinkStart = -1;
  private tilt = { target: 0, value: 0, next: 0 };
  private wander = { x: 0, y: 0, next: 0 };

  constructor(private canvas: HTMLCanvasElement, private crop: Crop, private url: (name: string) => string, private onReady: () => void, private whole: boolean, private onPose?: (p: Pose | null) => void) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.program();
    listen();
    void this.load();

    this.blinkAt = performance.now() + rand(1500, 3000);
    this.tilt.next = performance.now() + rand(4000, 8000);
    this.observer = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      this.wake();
    });
    this.observer.observe(canvas);
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(canvas);
    document.addEventListener('visibilitychange', this.wake);
  }

  private texture(img: HTMLImageElement, unit: number) {
    const { gl } = this;
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }

  /** She is made of layers. The resting pose needs four of them; the rest follow once she is on screen. */
  private async load() {
    const get = (names: string[]) => Promise.all(names.map(async (name) => {
      const img = new Image();
      img.src = this.url(name);
      await img.decode();
      return img;
    }));
    try {
      const [body, laptop, cup, chin] = await get(['body', 'laptop', 'desk-cup', 'chin']);
      if (this.disposed) return;
      this.texture(body, 0);
      this.texture(laptop, 2);
      this.texture(cup, 4);
      this.arms.set('chin', this.texture(chin, 3));
      this.ready = true;
      this.frame(performance.now());
      this.onReady();
      if (!this.whole) return;
      const [wave, grip, sleeve] = await get(['wave', 'grip', 'sleeve']);
      if (this.disposed) return;
      this.texture(grip, 5);
      this.texture(sleeve, 6);
      this.arms.set('wave', this.texture(wave, 7));
      this.rigged = true;
    } catch { /* without the first four the still image stays; without the others she keeps to her resting pose */ }
  }

  setGrade(g: [number, number, number]) {
    this.grade = g;
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    this.resizer.disconnect();
    document.removeEventListener('visibilitychange', this.wake);
  }

  private program() {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['uCrop', 'uGaze', 'uClose', 'uSmile', 'uHead', 'uBreath', 'uGlow', 'uGrade', 'uEyeO', 'uEyeD', 'uEyeLen', 'uUp', 'uLo', 'uPout', 'uArm', 'uArmAt', 'uArmMove', 'uLaptop', 'uCup', 'uGrip', 'uSleeve', 'uCupAt', 'uGripAt', 'uSleeveAt'])
      this.loc[n] = gl.getUniformLocation(p, n);
    gl.uniform1i(this.loc.uLaptop, 2);
    gl.uniform1i(this.loc.uCup, 4);
    gl.uniform1i(this.loc.uArm, 3);
    gl.uniform1i(this.loc.uGrip, 5);
    gl.uniform1i(this.loc.uSleeve, 6);
    const { L, R } = rig;
    gl.uniform4f(this.loc.uCrop, ...this.crop);
    gl.uniform2fv(this.loc.uEyeO, [...L.o, ...R.o]);
    gl.uniform2fv(this.loc.uEyeD, [...L.d, ...R.d]);
    gl.uniform1fv(this.loc.uEyeLen, [L.len, R.len]);
    gl.uniform1fv(this.loc.uUp, [...L.U, ...R.U]);
    gl.uniform1fv(this.loc.uLo, [...L.L, ...R.L]);
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const max = this.crop[2] - this.crop[0];
    const s = Math.max(1, Math.min(max, Math.round(this.canvas.clientWidth * dpr)));
    if (this.canvas.width !== s) {
      this.canvas.width = this.canvas.height = s;
      this.gl.viewport(0, 0, s, s);
      if (this.ready) this.draw(performance.now());
    }
  }

  private wake = () => {
    cancelAnimationFrame(this.raf);
    if (this.visible && !document.hidden && !this.disposed) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  };

  private frame = (now: number) => {
    if (this.ready) {
      this.step(now, Math.min(0.05, Math.max(0, (now - this.last) / 1000)));
      this.draw(now);
    }
    this.last = now;
    cancelAnimationFrame(this.raf);
    if (this.visible && !document.hidden && !this.disposed) this.raf = requestAnimationFrame(this.frame);
  };

  private step(now: number, dt: number) {
    const s = this.state;
    const ease = (v: number, to: number, rate: number) => v + (to - v) * (1 - Math.exp(-rate * dt));
    const box = this.canvas.getBoundingClientRect();
    const [x0, y0, x1] = this.crop;
    const unit = box.width / (x1 - x0);
    const toX = (input.x - box.left) / unit + x0;
    const toY = (input.y - box.top) / unit + y0;

    /* Gaze: follow the pointer with a soft limit, or glance around when it rests. */
    const active = input.seen && now - input.movedAt < 6000;
    const onLaptop = active && x1 === SIZE && inside(toX, toY);
    let tx: number, ty: number;
    if (active) {
      const dx = input.x - (box.left + (EYES.x - x0) * unit);
      const dy = input.y - (box.top + (EYES.y - y0) * unit);
      const d = Math.hypot(dx, dy) || 1;
      const reach = d / (d + 150);
      tx = (dx / d) * reach * 1.12;
      ty = (dy / d) * reach * 1.12;
    } else {
      if (now > this.wander.next) {
        const home = Math.random() < 0.45;
        this.wander = { x: home ? 0 : rand(-0.6, 0.8), y: home ? 0 : rand(-0.35, 0.4), next: now + rand(1400, 3600) };
      }
      tx = this.wander.x;
      ty = this.wander.y;
    }
    // Working on her own, she still looks up when the pointer moves.
    const called = active && !onLaptop && now - input.movedAt < 1600;
    const working = (s.pose === 'type' && !called) || (onLaptop && !s.pose);
    s.laptop = ease(s.laptop, working ? 1 : 0, 7);
    if (working) {
      if (s.pose === 'type') tx = Math.sin(now / 420) * 0.9;
      tx = 0.42 + tx * 0.18;
      ty = 1;
    }
    s.gx = ease(s.gx, Math.max(-1, Math.min(1, tx)), 13);
    s.gy = ease(s.gy, Math.max(-1, Math.min(1, ty)), 13);

    /* Pose: the arm goes down behind the laptop and comes back as the next one. The rest of her is always the same. */
    if (this.whole) {
      const spot = active ? spotAt(toX, toY) : null;
      this.canvas.style.cursor = spot ? 'pointer' : '';
      if (input.tapOn === this.canvas) this.tapSeen = input.tapAt;
      s.pose = this.director.next({
        now, spot, tappedAt: this.tapSeen, lastInput: input.last, calm: this.calm.matches,
      });
      const quick = this.calm.matches;
      const arm = s.pose ? ARM_FOR[s.pose] : 'chin';
      if (arm !== s.armName) {
        s.arm = quick ? 0 : Math.max(0, s.arm - dt / (s.armName === 'cup' ? 1.35 : 0.46));
        if (s.arm === 0) {
          s.armName = arm;
          this.armSince = now;
          if (arm && arm !== 'cup') {
            this.gl.activeTexture(this.gl.TEXTURE3);
            this.gl.bindTexture(this.gl.TEXTURE_2D, this.arms.get(arm)!);
          }
        }
      } else s.arm = quick ? 1 : Math.min(1, s.arm + dt / (arm === 'cup' ? 1.6 : 0.62));
      const lifted = s.armName === 'cup' && s.arm > 0.4;
      const shown = lifted ? 'sip' : s.armName === 'wave' && s.arm > 0.5 && s.pose === 'wave' ? 'wave' : null;
      if (shown !== this.told) this.onPose?.(this.told = shown);
    }

    /* Blink: 90ms down, 45ms shut, 150ms up. About one in five is doubled. */
    if (this.blinkStart < 0 && now > this.blinkAt) {
      this.blinkStart = now;
      if (this.blinkQueue === 0 && Math.random() < 0.2) this.blinkQueue = 1;
      else this.blinkQueue = 0;
      s.blinks++;
    }
    s.blink = 0;
    if (this.blinkStart >= 0) {
      const t = now - this.blinkStart;
      if (t < 90) s.blink = (t / 90) ** 2;
      else if (t < 135) s.blink = 1;
      else if (t < 285) s.blink = 1 - ((t - 135) / 150) ** 0.8;
      else {
        this.blinkStart = -1;
        this.blinkAt = now + (this.blinkQueue ? 90 : rand(2200, 6200));
      }
    }

    /* Head: a little of the gaze, a slow drift, and an occasional tilt. */
    const still = this.calm.matches ? 0 : 1;
    const t = now / 1000;
    if (now > this.tilt.next) {
      this.tilt.target = this.tilt.target ? 0 : rand(0.012, 0.024) * (Math.random() < 0.5 ? -1 : 1);
      this.tilt.next = now + (this.tilt.target ? rand(1800, 3200) : rand(5000, 11000));
    }
    this.tilt.value = ease(this.tilt.value, this.tilt.target, 2.2);
    s.yaw = ease(s.yaw, (s.gx * 13 + Math.sin(t * 0.7) * 1.6) * still, 4);
    s.pitch = ease(s.pitch, (s.gy * 8 + s.laptop * 7 - this.lean.v * 5 + Math.sin(t * 0.9 + 1) * 1.2) * still, 4);
    s.roll = (this.tilt.value + Math.sin(t * 0.55) * 0.004 + s.gx * 0.006 + s.laptop * 0.008) * still;

    const drink = s.armName === 'cup' ? smooth((s.arm - 0.8) / 0.2) : 0;
    /* Her head follows her hand: it straightens when the hand leaves her chin, a beat later than the hand. */
    this.lean.to = ease(this.lean.to, s.armName === 'chin' ? 1 - smooth(s.arm) : 1, 9);
    this.lean.v = ease(this.lean.v, this.lean.to * (s.armName === 'wave' ? 0.6 : 1), 6);
    s.roll += LEAN * this.lean.v * still - drink * 0.02 * still;

    const lids = Math.max(0, s.gy) * 0.06 + s.laptop * 0.13;
    s.close = lids + (1 - lids) * Math.max(s.blink, drink);
    s.drink = drink;
  }

  private draw(now: number) {
    const { gl, loc, state: s } = this;
    const breath = this.calm.matches ? 0 : (Math.sin((now / 1000) * 1.55) * 0.5 + 0.5) * 4.2;
    gl.uniform2f(loc.uGaze, s.gx, s.gy);
    gl.uniform1f(loc.uClose, s.close);
    gl.uniform1f(loc.uSmile, Math.max(s.laptop, s.armName === 'wave' ? 1.7 * smooth(s.arm) : 0));
    gl.uniform3f(loc.uHead, s.yaw, s.pitch, s.roll);
    gl.uniform1f(loc.uBreath, breath);
    gl.uniform1f(loc.uGlow, s.laptop);
    const since = (now - this.armSince) / 1000;
    if (s.armName && s.armName !== 'cup') {
      const { pivot, away } = ARMS[s.armName];
      const down = 1 - (s.armName === 'wave' ? backOut(s.arm) : smooth(s.arm));
      const swing = s.armName === 'wave' && !this.calm.matches ? Math.sin((since - 0.5) * 10) * 0.13 * smooth((since - 0.45) / 0.3) * smooth(s.arm) : 0;
      gl.uniform4f(loc.uArmAt, ...pivot, away[0] * down + swing, 0);
      gl.uniform2f(loc.uArmMove, away[1] * down, away[2] * down);
    } else gl.uniform2f(loc.uArmMove, 0, 4000);
    const { cup, grip, sleeve, lift } = sip(s.armName === 'cup' ? s.arm : 0);
    gl.uniform4f(loc.uCupAt, cup.x, cup.y, cup.a, lift);
    gl.uniform4f(loc.uGripAt, grip.x, grip.y, grip.a, s.armName === 'cup' ? 1 : 0);
    gl.uniform4f(loc.uSleeveAt, sleeve.x, sleeve.y, sleeve.a, 0);
    gl.uniform1f(loc.uPout, s.drink * 0.75);
    gl.uniform3f(loc.uGrade, ...this.grade);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
