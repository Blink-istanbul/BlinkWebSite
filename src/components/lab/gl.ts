import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, Texture, Vector2, WebGLRenderer } from "three";

/**
 * One full-screen plane, two pictures and an eyelid between them. As `t` goes 0 → 1 the lids shut on A,
 * the picture bends towards the slit, and they open again on B. The pointer moves the gaze slightly.
 */
const frag = /* glsl */ `
precision highp float;
uniform sampler2D a, b; uniform vec2 ra, rb, res, look; uniform float t, time;
varying vec2 v;
vec2 cover(vec2 uv, vec2 img) { float s = (res.x / res.y) / (img.x / img.y); return s > 1. ? vec2(uv.x, (uv.y - .5) / s + .5) : vec2((uv.x - .5) * s + .5, uv.y); }
float edge(float x, float p) { float side = mix(-.06, .504, clamp(p * 1.35, 0., 1.)); float mid = mix(-.72, .504, p); float k = 2. * x - 1.; return mix(side, mid, 1. - k * k); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  bool first = t < .5; float shut = first ? smoothstep(0., .5, t) : 1. - smoothstep(.5, 1., t);
  vec2 c = v - .5; float r = dot(c, c);
  // The lens: looking around, and a pull towards the slit while it closes.
  vec2 uv = v; uv += look * (.012 + .03 * r); uv = (uv - .5) * (.965 - shut * .16) + .5; uv.y += c.y * shut * (.5 + 1.6 * r);
  vec2 img = first ? ra : rb; float split = shut * .012 + r * .0016;
  vec3 col; for (int i = 0; i < 3; i++) { vec2 q = cover(uv + c * split * float(i - 1), img); float s = first ? texture2D(a, q)[i] : texture2D(b, q)[i]; if (i == 0) col.r = s; else if (i == 1) col.g = s; else col.b = s; }
  float y = min(v.y, 1. - v.y), e = edge(v.x, shut), px = 1.5 / res.y;
  col *= smoothstep(e - px, e + px + shut * .02, y);
  col += (hash(v * res + time) - .5) * .028;
  gl_FragColor = vec4(mix(vec3(.0353), col, step(e, y)), 1.);
}`;

export type Stage = { set: (i: number, t: number) => void; look: (x: number, y: number) => void; run: (on: boolean) => void; dispose: () => void };

export function createStage(canvas: HTMLCanvasElement, sources: { src: string; w: number; h: number }[], ready: () => void, lost: () => void): Stage | null {
  let gl: WebGLRenderer;
  try { gl = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); } catch { return null; }
  const blank = new Texture(), u = { a: { value: blank }, b: { value: blank }, ra: { value: new Vector2(16, 9) }, rb: { value: new Vector2(16, 9) }, res: { value: new Vector2(1, 1) }, look: { value: new Vector2() }, t: { value: 0 }, time: { value: 0 } };
  const scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new PlaneGeometry(2, 2);
  const mat = new ShaderMaterial({ uniforms: u, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: frag, depthTest: false });
  scene.add(new Mesh(geo, mat));

  const tex: (Texture | null)[] = sources.map(() => null), asked = new Set<number>();
  let idx = 0, dead = false, raf = 0, dirty = true; const aim = new Vector2();
  const load = (i: number) => {
    if (i < 0 || i >= sources.length || asked.has(i)) return; asked.add(i);
    const img = new Image(); img.decoding = "async"; img.src = sources[i].src;
    img.decode().then(() => { if (dead) return; const x = new Texture(img); x.colorSpace = SRGBColorSpace; x.needsUpdate = true; x.generateMipmaps = false; x.minFilter = 1006; tex[i] = x; gl.initTexture(x); bind(); if (i === idx) ready(); }, () => { asked.delete(i); });
  };
  const bind = () => { const n = Math.min(sources.length - 1, idx + 1); if (tex[idx]) { u.a.value = tex[idx]!; u.ra.value.set(sources[idx].w, sources[idx].h); } const b = tex[n] ?? tex[idx]; if (b) { u.b.value = b; const s = sources[tex[n] ? n : idx]; u.rb.value.set(s.w, s.h); } dirty = true; };
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(1.75, devicePixelRatio); gl.setPixelRatio(d); gl.setSize(r.width, r.height, false); u.res.value.set(r.width * d, r.height * d); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dx = aim.x - u.look.value.x, dy = aim.y - u.look.value.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.0008) { u.look.value.x += dx * 0.06; u.look.value.y += dy * 0.06; dirty = true; }
    if (!dirty) return; // Nothing changed: leave the GPU alone.
    dirty = false; u.time.value = (now / 1000) % 10; gl.render(scene, cam);
  };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost(); });
  load(0); load(1);
  return {
    set(i, t) { if (i !== idx) { idx = i; bind(); } load(i); load(i + 1); load(i - 1); if (u.t.value !== t) { u.t.value = t; dirty = true; } },
    look(x, y) { aim.set(x, y); },
    run(on) { cancelAnimationFrame(raf); if (on) { dirty = true; raf = requestAnimationFrame(frame); } },
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); tex.forEach((x) => x?.dispose()); geo.dispose(); mat.dispose(); gl.dispose(); },
  };
}
