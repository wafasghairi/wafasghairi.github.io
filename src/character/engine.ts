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
const input = { x: 0, y: 0, movedAt: -1e9, seen: false, scrollY: 0, downSince: 0, downAt: -1e9, upAt: 0 };
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  input.scrollY = window.scrollY;
  const move = (e: PointerEvent) => {
    input.x = e.clientX;
    input.y = e.clientY;
    input.movedAt = performance.now();
    input.seen = true;
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', move, { passive: true });
  window.addEventListener('scroll', () => {
    const now = performance.now();
    const d = window.scrollY - input.scrollY;
    input.scrollY = window.scrollY;
    if (d > 1.5) {
      if (now - input.downAt > 450) input.downSince = now;
      input.downAt = now;
    }
  }, { passive: true });
}

function inside(px: number, py: number) {
  let hit = false;
  for (let i = 0, j = LAPTOP.length - 1; i < LAPTOP.length; j = i++) {
    const [xi, yi] = LAPTOP[i], [xj, yj] = LAPTOP[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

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
  state = { gx: 0, gy: 0, annoyed: 0, laptop: 0, blink: 0, close: 0, yaw: 0, pitch: 0, roll: 0, blinks: 0 };

  private blinkAt = 0;
  private blinkQueue = 0;
  private blinkStart = -1;
  private tilt = { target: 0, value: 0, next: 0 };
  private wander = { x: 0, y: 0, next: 0 };

  constructor(private canvas: HTMLCanvasElement, private crop: Crop, src: string, private onReady: () => void) {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error('WebGL2 unavailable');
    this.gl = gl;
    this.program();
    listen();
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    img.decode().then(() => {
      if (this.disposed) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.ready = true;
      this.frame(performance.now());
      this.onReady();
    }).catch(() => undefined);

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
    for (const n of ['uCrop', 'uGaze', 'uClose', 'uRaise', 'uAnnoyed', 'uSmile', 'uHead', 'uBreath', 'uGlow', 'uGrade', 'uEyeO', 'uEyeD', 'uEyeLen', 'uUp', 'uLo'])
      this.loc[n] = gl.getUniformLocation(p, n);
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
    s.laptop = ease(s.laptop, onLaptop ? 1 : 0, 7);
    if (onLaptop) {
      tx = 0.42 + tx * 0.18;
      ty = 1;
    }
    s.gx = ease(s.gx, Math.max(-1, Math.min(1, tx)), 13);
    s.gy = ease(s.gy, Math.max(-1, Math.min(1, ty)), 13);

    /* Annoyed: starts with a downward scroll, gives up after 1.8s even if it continues. */
    const cross = now - input.downAt < 750 && now - input.downSince < 1800;
    s.annoyed = ease(s.annoyed, cross ? 1 : 0, cross ? 13 : 4);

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
    s.yaw = ease(s.yaw, (s.gx * 8 + Math.sin(t * 0.7) * 1.6) * still, 4);
    s.pitch = ease(s.pitch, (s.gy * 5 + s.laptop * 7 + s.annoyed * 3 + Math.sin(t * 0.9 + 1) * 1.2) * still, 4);
    s.roll = (this.tilt.value + Math.sin(t * 0.55) * 0.004 + s.gx * 0.006 + s.laptop * 0.008 - s.annoyed * 0.012) * still;

    const lids = Math.max(0, s.gy) * 0.1 + s.laptop * 0.2 + s.annoyed * 0.34;
    s.close = lids + (1 - lids) * s.blink;
  }

  private draw(now: number) {
    const { gl, loc, state: s } = this;
    const breath = this.calm.matches ? 0 : (Math.sin((now / 1000) * 1.55) * 0.5 + 0.5) * 4.2;
    gl.uniform2f(loc.uGaze, s.gx, s.gy);
    gl.uniform2f(loc.uClose, s.close, s.close);
    gl.uniform1f(loc.uRaise, s.annoyed * 0.17);
    gl.uniform1f(loc.uAnnoyed, s.annoyed);
    gl.uniform1f(loc.uSmile, (1 - s.annoyed) * s.laptop);
    gl.uniform3f(loc.uHead, s.yaw, s.pitch, s.roll);
    gl.uniform1f(loc.uBreath, breath);
    gl.uniform1f(loc.uGlow, s.laptop);
    gl.uniform3f(loc.uGrade, ...this.grade);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
