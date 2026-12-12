import * as THREE from "three";

/**
 * The Fitting Room stage: a WebGL scene with
 *  - a studio backdrop (spotlight, haze, floor glow) tinted per look,
 *  - the model, a cut-out photo on a plane that leans toward the pointer,
 *  - a soft shadow behind the model,
 *  - a "dressing" transition: the next garment draws down over the model from the collar,
 *    along a gold thread line.
 */

const NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
`;

const backdropFrag = /* glsl */ `
precision highp float;
uniform float uTime; uniform vec2 uRes; uniform vec2 uPointer; uniform vec3 uTint; uniform float uIntro;
varying vec2 vUv;
${NOISE}
void main(){
  vec2 uv = vUv;
  float ar = uRes.x / uRes.y;
  vec2 p = vec2((uv.x - 0.5) * ar, uv.y);
  vec3 base = vec3(0.030, 0.028, 0.032);
  // spotlight cone from above, drifting a little with the pointer
  float sx = (uPointer.x - 0.5) * 0.18;
  float cone = smoothstep(0.62, 0.0, abs(p.x - sx * (1.0 - uv.y)) - uv.y * 0.18 + 0.06);
  cone *= smoothstep(-0.1, 1.0, uv.y) * 0.55 + 0.25;
  float haze = fbm(p * 2.2 + vec2(uTime * 0.02, -uTime * 0.035));
  vec3 col = base + uTint * cone * (0.55 + 0.45 * haze) * 0.9;
  // warm halo behind the model
  float halo = exp(-dot(p - vec2(sx * 0.5, 0.48), p - vec2(sx * 0.5, 0.48)) * 3.2);
  col += mix(uTint, vec3(0.95, 0.82, 0.62), 0.35) * halo * 0.32;
  // floor
  float floorLine = smoothstep(0.17, 0.0, uv.y);
  col = mix(col, col * 0.35, floorLine);
  // vignette
  col *= 1.0 - 0.55 * pow(length((uv - 0.5) * vec2(1.1, 1.3)), 2.2);
  // dust in the beam
  vec2 g = p * vec2(90.0, 60.0) + vec2(0.0, -uTime * 2.0);
  float d = step(0.9975, hash(floor(g))) * cone * smoothstep(0.2, 0.8, noise(g * 0.05 + uTime * 0.2));
  col += d * 0.5;
  col *= uIntro;
  gl_FragColor = vec4(col, 1.0);
}
`;

const modelVert = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
void main(){
  vUv = uv;
  vec3 p = position;
  // breathing: the chest rises a touch
  p.x *= 1.0 + 0.004 * sin(uTime * 1.3) * smoothstep(0.3, 0.75, uv.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const modelFrag = /* glsl */ `
precision highp float;
uniform sampler2D uA; uniform sampler2D uB; uniform float uP; uniform float uTime;
uniform vec2 uPointer; uniform float uIntro; uniform vec3 uTint; uniform float uShadow;
varying vec2 vUv;
${NOISE}
void main(){
  vec2 uv = vUv;
  // threshold travels from above the head to below the frame
  float edge = mix(1.08, -0.1, uP);
  float n = fbm(vec2(uv.x * 5.0, uv.y * 2.0) + uTime * 0.15) - 0.5;
  float y = uv.y + n * 0.09;
  float m = smoothstep(edge - 0.012, edge + 0.012, y);
  float onEdge = 1.0 - smoothstep(0.0, 0.010, abs(y - edge));
  float glow = 1.0 - smoothstep(0.0, 0.06, abs(y - edge));
  float live = step(0.0001, uP) * step(uP, 0.9999);
  onEdge *= live; glow *= live;
  vec2 duv = uv + vec2(n * 0.01, 0.004) * glow;
  float bias = uShadow > 0.5 ? 4.0 : 0.0;
  vec4 a = texture2D(uA, duv, bias);
  vec4 b = texture2D(uB, duv, bias);
  vec4 c = mix(a, b, m);
  float alpha = c.a;
  if (uShadow > 0.5) {
    alpha *= 0.55 * smoothstep(0.0, 0.25, uv.y);
    gl_FragColor = vec4(vec3(0.0), alpha * uIntro);
    return;
  }
  vec3 col = c.rgb;
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  // light sweeping across the fabric with the pointer
  float sweep = exp(-pow((uv.x - uPointer.x) * 2.6, 2.0)) * exp(-pow((uv.y - (0.35 + uPointer.y * 0.5)) * 1.4, 2.0));
  col += sweep * 0.2 * smoothstep(0.02, 0.4, lum) * (1.0 - 0.75 * lum) * vec3(1.0, 0.95, 0.88);
  // a soft rim from the spot, tinted by the look
  col = mix(col, col * (0.82 + 0.3 * uTint), 0.25);
  // gold thread on the dressing line
  float am = max(a.a, b.a);
  // sparks along the thread
  float spark = step(0.985, hash(floor(uv * vec2(260.0, 700.0)) + floor(uTime * 14.0))) * glow;
  col += vec3(1.0, 0.8, 0.48) * (onEdge * 1.4 + glow * 0.25 + spark * 0.8) * am;
  alpha = max(alpha, onEdge * am * 0.9);
  // fade into the floor
  alpha *= smoothstep(0.0, 0.1, uv.y);
  // intro: rise from the dark
  float intro = smoothstep(uIntro * 1.2 - 0.2, uIntro * 1.2, 1.0 - uv.y + 0.0);
  alpha *= 1.0 - intro;
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

export interface StageOptions {
  bg: HTMLCanvasElement;
  fg: HTMLCanvasElement;
  aspect: number; // width / height of the cut-out images
}

export class Stage {
  renderer: THREE.WebGLRenderer;
  bgRenderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  bgScene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  backdrop: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  model: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  rig = new THREE.Group();
  pointer = new THREE.Vector2(0.5, 0.5);
  target = new THREE.Vector2(0.5, 0.5);
  drag = 0;
  uniforms: Record<string, THREE.IUniform>;
  tint = new THREE.Color("#24345e");
  /** horizontal offset of the model in view widths, set by layout (0 = centred) */
  offsetX = 0;
  private raf = 0;
  private timer = new THREE.Timer();
  private aspect: number;
  private loader = new THREE.TextureLoader();
  private cache = new Map<string, THREE.Texture>();

  constructor({ bg, fg, aspect }: StageOptions) {
    this.aspect = aspect;
    this.renderer = new THREE.WebGLRenderer({ canvas: fg, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setClearColor(0x000000, 0);
    this.bgRenderer = new THREE.WebGLRenderer({ canvas: bg, antialias: false, alpha: false });
    this.bgRenderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    this.camera.position.set(0, 0, 5);

    const empty = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    empty.needsUpdate = true;
    this.uniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: this.pointer },
      uTint: { value: new THREE.Vector3(0.14, 0.2, 0.37) },
      uIntro: { value: 0 },
      uA: { value: empty },
      uB: { value: empty },
      uP: { value: 0 },
    };

    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }`,
        fragmentShader: backdropFrag,
        uniforms: this.uniforms,
        depthWrite: false,
      }),
    );
    this.backdrop.frustumCulled = false;
    this.bgScene.add(this.backdrop);

    const geo = new THREE.PlaneGeometry(aspect, 1, 24, 48);
    geo.translate(0, 0.5, 0); // pivot at the bottom edge
    const mat = (shadow: number) =>
      new THREE.ShaderMaterial({
        vertexShader: modelVert,
        fragmentShader: modelFrag,
        uniforms: { ...this.uniforms, uShadow: { value: shadow } },
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: false,
      });
    this.shadow = new THREE.Mesh(geo, mat(1));
    this.shadow.position.set(0.05, -0.005, -0.25);
    this.shadow.scale.set(1.04, 1.01, 1);
    this.shadow.renderOrder = -1;
    this.model = new THREE.Mesh(geo, mat(0));
    this.rig.add(this.shadow, this.model);
    this.scene.add(this.rig);
    // share the same uniform objects so updates reach both
    for (const m of [this.model.material, this.shadow.material]) {
      for (const k of Object.keys(this.uniforms)) m.uniforms[k] = this.uniforms[k];
    }
  }

  load(url: string): Promise<THREE.Texture> {
    const hit = this.cache.get(url);
    if (hit) return Promise.resolve(hit);
    return new Promise((res, rej) =>
      this.loader.load(
        url,
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
          t.generateMipmaps = true;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          this.cache.set(url, t);
          res(t);
        },
        undefined,
        rej,
      ),
    );
  }

  /** Show a texture immediately (no transition) */
  set(tex: THREE.Texture) {
    this.uniforms.uA.value = tex;
    this.uniforms.uB.value = tex;
    this.uniforms.uP.value = 0;
  }

  /** Prepare the dressing transition: A is what's on now, B is what's coming */
  prepare(next: THREE.Texture) {
    this.uniforms.uB.value = next;
    this.uniforms.uP.value = 0;
  }
  commit() {
    this.uniforms.uA.value = this.uniforms.uB.value;
    this.uniforms.uP.value = 0;
  }

  setTint(hex: string) {
    this.tint.set(hex);
  }

  resize(w: number, h: number) {
    this.renderer.setSize(w, h, false);
    this.bgRenderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    (this.uniforms.uRes.value as THREE.Vector2).set(w, h);
    // fit the model: its height fills ~90% of the view on desktop, anchored at the bottom
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * 5;
    const vw = vh * this.camera.aspect;
    const portrait = w / h < 0.8;
    let H = vh * (portrait ? 0.8 : 0.93);
    if (H * this.aspect > vw * 0.95) H = (vw * 0.95) / this.aspect;
    this.rig.scale.setScalar(H);
    this.rig.position.y = -vh / 2;
    this.baseX = this.offsetX * vw;
    this.rig.position.x = this.baseX;
  }
  private baseX = 0;

  /** Where the model sits on screen, in CSS pixels of the canvas (ignores the small lean) */
  screenRect() {
    const el = this.renderer.domElement;
    const w = el.clientWidth, h = el.clientHeight;
    const s = this.rig.scale.x;
    const toScreen = (x: number, y: number) => {
      const v = new THREE.Vector3(this.rig.position.x + x * s, this.rig.position.y + y * s, 0).project(this.camera);
      return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
    };
    const tl = toScreen(-this.aspect / 2, 1);
    const br = toScreen(this.aspect / 2, 0);
    return { x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y };
  }

  start() {
    const loop = () => {
      this.raf = requestAnimationFrame(loop);
      this.timer.update();
      const t = this.timer.getElapsed();
      this.uniforms.uTime.value = t;
      this.pointer.lerp(this.target, 0.06);
      const tv = this.uniforms.uTint.value as THREE.Vector3;
      tv.lerp(new THREE.Vector3(this.tint.r, this.tint.g, this.tint.b), 0.04);
      // lean toward the pointer, plus any drag
      const rx = (this.pointer.y - 0.5) * 0.06;
      const ry = (this.pointer.x - 0.5) * 0.32 + this.drag;
      this.rig.rotation.x += (rx - this.rig.rotation.x) * 0.08;
      this.rig.rotation.y += (ry - this.rig.rotation.y) * 0.08;
      this.rig.position.x += (this.baseX + (this.pointer.x - 0.5) * 0.12 - this.rig.position.x) * 0.06;
      this.bgRenderer.render(this.bgScene, this.camera);
      this.renderer.render(this.scene, this.camera);
    };
    loop();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.cache.forEach((t) => t.dispose());
    this.model.geometry.dispose();
    this.model.material.dispose();
    this.shadow.material.dispose();
    this.backdrop.geometry.dispose();
    this.backdrop.material.dispose();
    this.renderer.dispose();
    this.bgRenderer.dispose();
  }
}
