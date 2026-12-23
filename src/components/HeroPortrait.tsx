import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef
} from "react";

export type HeroPortraitHandle = {
  setDecompile: (p: number) => void;
  pulse: () => void;
};

type Props = {
  start: boolean;
  reduced: boolean;
  onClick?: () => void;
};

const src =
  "/hero/Cinematic%20Harish%20in%20a%20black%20blazer.png";

const W = 1536;
const H = 1024;

const outline = `
M278 1040Q304 968 352 906C357 868 379 819 405 805Q425 791 480 781
L727 724Q750 685 770 666Q767 623 755 596Q738 567 730 541
C718 557 697 555 686 540C665 518 647 471 648 445Q648 418 673 417
Q664 389 642 364C618 339 624 307 617 282Q604 246 621 206
Q627 182 647 155C651 123 688 117 716 90Q734 68 777 69C817 42 867 22 904 28
Q955 13 1001 52C1040 59 1096 91 1112 130Q1116 170 1135 213
C1157 262 1141 307 1129 342Q1119 378 1111 401C1128 393 1146 416 1144 446
Q1144 466 1122 516Q1118 538 1092 534Q1085 577 1063 615L1062 629
Q1081 633 1096 656Q1116 684 1155 723C1272 772 1385 809 1463 826
C1519 839 1525 864 1544 938L1544 1040 Z
`;

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n));

function smooth(n: number) {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
}

function prepare(img: HTMLImageElement) {
  const plate = document.createElement("canvas");
  plate.width = W;
  plate.height = H;

  const c = plate.getContext("2d", { willReadFrequently: true });
  if (!c) return;

  c.filter = "blur(17px)";
  c.fill(new Path2D(outline));
  const mask = c.getImageData(0, 0, W, H).data;

  c.filter = "none";
  c.clearRect(0, 0, W, H);
  c.drawImage(img, 0, 0, W, H);

  const frame = c.getImageData(0, 0, W, H);
  const d = frame.data;

  for (let y = 0; y < H; y++) {
    const hair = 1 - smooth((y / H - .32) / .09);
    const coat = smooth((y / H - .6) / .14);

    for (let x = 0; x < W; x++) {
      const i = 4 * (y * W + x);
      const m = mask[i + 3] / 255;

      if (!m) {
        d[i + 3] = 0;
        continue;
      }

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];

      const side = smooth((x - 856) / 230);
      const edge = smooth((m - .44) / .12);
      const strands = smooth((Math.max(r, b) - 32 - 40 * side) / 71);
      const curls = Math.max(
        smooth((m - .54) / .42),
        strands * smooth((m - .04) / .25)
      );

      const rim = clamp(
        (1 - smooth((m - .49) / .51)) *
        (.08 + .92 * smooth((r + g + b - 38) / 238)) *
        (.22 + .49 * side + (1.32 - side) * hair + .63 * coat)
      );

      d[i] = r * (.93 - .18 * side) * (1 - .78 * rim);
      d[i + 1] = g * (.95 - .11 * side) + 86 * rim;
      d[i + 2] = .95 * b + 167 * rim;
      d[i + 3] *= edge + (curls - edge) * hair;

      if (
        (x >= 640 && x <= 684 && y >= 382 && y <= 430) ||
        (x >= 690 && x <= 766 && y >= 532 && y <= 602)
      ) {
        d[i + 3] *= smooth((r - b + 16) / 16);
      }
    }
  }

  c.putImageData(frame, 0, 0);

  const wire = document.createElement("canvas");
  wire.width = W;
  wire.height = H;

  const pen = wire.getContext("2d");
  if (!pen) return;

  pen.fillStyle = "#060d19";
  pen.fillRect(0, 0, W, H);
  pen.strokeStyle = "#81baff70";
  pen.beginPath();

  for (let y = 0; y < H; y += 7) {
    pen.moveTo(0, y);

    for (let x = 0; x < W; x += 5) {
      const i = 4 * (y * W + x);
      pen.lineTo(x, y - (d[i] + d[i + 1] + d[i + 2]) / 38);
    }
  }

  pen.stroke();
  pen.globalCompositeOperation = "destination-in";
  pen.drawImage(plate, 0, 0);

  return { plate, wire, alpha: d };
}

const CELL = 9;
const GW = Math.ceil(W / CELL);
const GH = Math.ceil(H / CELL);

const COMMON = `#version 300 es
precision highp float;
uniform sampler2D uImg, uWire, uDepth, uTrail;
uniform vec2 uTilt, uLight, uPulse;
uniform float uTime, uIntro, uScroll, uAge, uMotion;
const vec2 RES = vec2(${W}., ${H}.);
const vec2 SPAN = vec2(${GW * CELL}., ${GH * CELL}.);
const vec3 BLUE = vec3(.42, .62, 1.);
const vec2 FOCUS = vec2(.576, .36);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float depth(vec2 uv) { return texture(uDepth, uv).r; }
vec2 shift(float d) { return uTilt * (d - .3) * vec2(.026, .02); }

// 0 = cell in place, 1 = fully broken away
float detach(vec2 cell, out vec2 flow) {
  vec2 cc = (cell + .5) * float(${CELL}) / RES;
  vec4 t = texture(uTrail, cc * RES / SPAN);
  flow = t.gb * 2. - 1.;
  float h = hash(cell);
  float d = t.r * 1.2;

  float land = h * .45 + cc.y * .35;
  d = max(d, 1. - smoothstep(land, land + .2, uIntro));

  float a = texture(uImg, cc).a;

  // scroll: blocks leave from the jacket upward
  float start = h * .25 + clamp((.96 - cc.y) / .92, 0., 1.) * .55;
  d = max(d, smoothstep(start, start + .25, uScroll));

  return smoothstep(h * .55, h * .55 + .35, d) * step(.5, a);
}`;

const QUAD_VS = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.;
  vUv = vec2(p.x * .5 + .5, .5 - p.y * .5);
  gl_Position = vec4(p, 0., 1.);
}`;

const SCENE_FS = `${COMMON}
in vec2 vUv;
out vec4 color;
void main() {
  vec2 base = (vUv - FOCUS) / (1. + uScroll * .12) + FOCUS;
  vec2 uv = base - shift(depth(base));
  float d = depth(uv);
  uv = base - shift(d);

  vec4 t = texture(uTrail, vUv * RES / SPAN);
  vec2 flow = t.gb * 2. - 1.;
  vec4 img = texture(uImg, clamp(uv + flow * t.r * .003, 0., 1.));
  vec3 col = img.rgb;

  // cursor relight, using normals from the depth map
  vec2 e = vec2(10. / RES.x, 0.);
  float dx = depth(uv + e.xy) - depth(uv - e.xy);
  float dy = depth(uv + e.yx) - depth(uv - e.yx);
  vec3 n = normalize(vec3(-dx * 5., dy * 5., 1.));
  vec2 l = (uLight - vUv) * vec2(1.5, -1.);
  float diff = max(dot(n, normalize(vec3(l, .4))), 0.);
  float lum = dot(col, vec3(.299, .587, .114));
  col += BLUE * pow(diff, 3.) * exp(-dot(l, l) * 2.2) * (.12 + lum * .7) * uMotion * img.a;

  // scan front climbing just ahead of the break-up
  float ahead = clamp((.96 - uv.y) / .92, 0., 1.) - (uScroll - .1) / .55;
  col += BLUE * exp(-pow(ahead / .01, 2.)) * .7 * step(.001, uScroll) * img.a;

  // machine interior, visible where blocks have left
  vec2 flowUnused;
  if (detach(floor(uv * RES / float(${CELL})), flowUnused) > .01) {
    float f = d * 60.;
    float contour = 1. - smoothstep(0., 1.5 * fwidth(f) + .001, abs(fract(f - .5) - .5));
    vec2 g = fract(uv * RES / float(${CELL}));
    float lattice = step(.88, max(g.x, g.y));
    float beat = .6 + .4 * sin(d * 40. - uTime * 3.);
    col = (vec3(.01, .016, .03) + BLUE * (contour * .55 * beat + lattice * .12)) * img.a;
    // while scrolling, the gaps show your wireframe
    vec4 wire = texture(uWire, uv);
    col = mix(col, wire.rgb, smoothstep(0., .15, uScroll));
  }

  // click ripple (pulse)
  if (uAge < 1.) {
    float r = 1150. * (1. - pow(1. - uAge, 2.));
    float ring = exp(-pow((length(vUv * RES - uPulse) - r - 70.) / 45., 2.));
    col += vec3(.64, .86, 1.) * ring * .45 * (1. - uAge) * img.a;
  }

  col *= 1. - uScroll * .35;

  // intro beam and film grain
  float beam = uIntro * 1.3 - .15;
  float show = smoothstep(beam + .02, beam - .12, vUv.y);
  col *= show;
  img.a *= show;
  col += BLUE * exp(-pow((vUv.y - beam) * 60., 2.)) * (1. - uIntro) * .7 * img.a;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .03 * img.a * uMotion;

  color = vec4(min(col, vec3(img.a)), img.a);
}`;

const VOXEL_VS = `${COMMON}
layout(location = 0) in vec2 aCell;
out vec3 vColor;
out float vP;
void main() {
  vec2 flow;
  float p = detach(aCell, flow);
  if (p < .01) { gl_Position = vec4(2.); gl_PointSize = 0.; return; }

  vec2 cc = (aCell + .5) * float(${CELL}) / RES;
  float h = hash(aCell + 3.7), h2 = hash(aCell + 11.3);
  vec2 dir = normalize(vec2(cos(h * 6.283), sin(h * 6.283)) * .7
    + flow * 1.4 + vec2(.45, -.25)
    + vec2(0., -2.) * smoothstep(0., .4, uScroll));
  float dist = p * p * (.06 + h2 * .3);
  vec2 swirl = vec2(sin(uTime * 1.3 + h * 20.), cos(uTime * 1.1 + h2 * 20.)) * .014 * p;
  vec2 pos = cc + shift(depth(cc)) + (dir * dist + swirl) * vec2(RES.y / RES.x, 1.);

  vec4 img = texture(uImg, cc);
  vColor = img.rgb / max(img.a, .01);
  vP = p;
  float zoom = 1. + uScroll * .12;
  pos = (pos - FOCUS) * zoom + FOCUS;
  gl_Position = vec4(pos.x * 2. - 1., 1. - pos.y * 2., 0., 1.);
  gl_PointSize = float(${CELL}) * zoom * mix(1., .4 + h2 * .5, p);
}`;

const VOXEL_FS = `#version 300 es
precision highp float;
in vec3 vColor;
in float vP;
out vec4 color;
void main() {
  vec2 q = gl_PointCoord * 2. - 1.;
  float edge = max(abs(q.x), abs(q.y));
  vec3 c = vColor * (1. - (q.x + q.y) * .16)
    + vec3(.42, .62, 1.) * (smoothstep(.6, .95, edge) * .9 + .18) * vP;
  float a = 1. - smoothstep(.5, 1., vP) * .9;
  color = vec4(min(c, 1.) * a, a);
}`;

// soft pseudo-depth from the cut-out: the body is mid-depth, the face is nearest
function depthMap() {
  const c = document.createElement("canvas");
  c.width = W / 4;
  c.height = H / 4;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.scale(.25, .25);
  g.filter = "blur(9px)";
  g.fillStyle = "#777";
  g.fill(new Path2D(outline));
  const face = g.createRadialGradient(885, 390, 20, 885, 390, 290);
  face.addColorStop(0, "#ffffffcc");
  face.addColorStop(1, "#ffffff00");
  g.fillStyle = face;
  g.fill(new Path2D(outline));
  return c;
}

type Frame = {
  time: number;
  intro: number;
  scroll: number;
  age: number;
  tilt: [number, number];
  light: [number, number];
  pulse: [number, number];
};

function voxelScene(
  gl: WebGL2RenderingContext,
  art: NonNullable<ReturnType<typeof prepare>>,
  motion: number
) {
  const shader = (type: number, source: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    const parts = [shader(gl.VERTEX_SHADER, vs), shader(gl.FRAGMENT_SHADER, fs)];
    parts.forEach(s => gl.attachShader(p, s));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(p), parts.map(s => gl.getShaderInfoLog(s)));
      gl.deleteProgram(p);
      return null;
    }
    parts.forEach(s => gl.deleteShader(s));
    return p;
  };

  const scene = program(QUAD_VS, SCENE_FS);
  const voxel = program(VOXEL_VS, VOXEL_FS);
  if (!scene || !voxel) return null;

  const texture = (unit: number, source: TexImageSource | null) => {
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unit < 2);
    if (source) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    }
    return t;
  };

  // cursor energy (r) and flow direction (g, b), one texel per voxel
  const energy = new Float32Array(GW * GH);
  const flow = new Float32Array(GW * GH * 2);
  const texels = new Uint8Array(GW * GH * 4);

  const textures = [
    texture(0, art.plate),
    texture(1, art.wire),
    texture(2, depthMap()),
    texture(3, null)
  ];
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, texels);

  const cells: number[] = [];
  for (let y = 0; y < GH; y++) {
    for (let x = 0; x < GW; x++) {
      const px = Math.min(W - 1, x * CELL + 4);
      const py = Math.min(H - 1, y * CELL + 4);
      if (art.alpha[4 * (py * W + px) + 3] > 127) cells.push(x, y);
    }
  }

  const vao = gl.createVertexArray()!;
  const buffer = gl.createBuffer()!;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cells), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const locate = (p: WebGLProgram) => {
    gl.useProgram(p);
    ["uImg", "uWire", "uDepth", "uTrail"].forEach((name, i) =>
      gl.uniform1i(gl.getUniformLocation(p, name), i)
    );
    gl.uniform1f(gl.getUniformLocation(p, "uMotion"), motion);
    const u = (name: string) => gl.getUniformLocation(p, name);
    return {
      p,
      time: u("uTime"), intro: u("uIntro"), scroll: u("uScroll"),
      age: u("uAge"), tilt: u("uTilt"), light: u("uLight"), pulse: u("uPulse")
    };
  };

  const passes = [locate(scene), locate(voxel)];

  // add energy along a cursor segment, or on an expanding ring
  const inject = (
    ax: number, ay: number, bx: number, by: number,
    strength: number, ring = 0
  ) => {
    const vx = bx - ax;
    const vy = by - ay;
    const len = Math.hypot(vx, vy) || 1;

    for (let j = 0; j < GH; j++) {
      for (let i = 0; i < GW; i++) {
        const x = (i + .5) * CELL;
        const y = (j + .5) * CELL;
        let dx = vx / len;
        let dy = vy / len;
        let d: number;

        if (ring < 0) {
          const t = clamp(((x - ax) * vx + (y - ay) * vy) / (len * len));
          d = Math.hypot(x - ax - vx * t, y - ay - vy * t) / 52;
        } else {
          const r = Math.hypot(x - ax, y - ay) || 1;
          dx = (x - ax) / r;
          dy = (y - ay) / r;
          d = (r - ring) / 36;
        }

        if (d > 2.5 || d < -2.5) continue;

        const s = Math.exp(-d * d) * strength;
        const k = j * GW + i;
        const mix = Math.min(1, s * 2);
        energy[k] = Math.min(1, energy[k] + s);
        flow[2 * k] += (dx - flow[2 * k]) * mix;
        flow[2 * k + 1] += (dy - flow[2 * k + 1]) * mix;
      }
    }
  };

  const render = (f: Frame, dt: number) => {
    const decay = Math.pow(.955, dt * 60);

    for (let k = 0; k < energy.length; k++) {
      energy[k] = Math.max(0, energy[k] * decay - .003);
      texels[4 * k] = energy[k] * 255;
      texels[4 * k + 1] = (flow[2 * k] * .5 + .5) * 255;
      texels[4 * k + 2] = (flow[2 * k + 1] * .5 + .5) * 255;
      texels[4 * k + 3] = 255;
    }

    gl.activeTexture(gl.TEXTURE3);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GW, GH, gl.RGBA, gl.UNSIGNED_BYTE, texels);

    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(vao);

    passes.forEach((u, i) => {
      gl.useProgram(u.p);
      gl.uniform1f(u.time, f.time);
      gl.uniform1f(u.intro, f.intro);
      gl.uniform1f(u.scroll, f.scroll);
      gl.uniform1f(u.age, f.age);
      gl.uniform2fv(u.tilt, f.tilt);
      gl.uniform2fv(u.light, f.light);
      gl.uniform2fv(u.pulse, f.pulse);
      if (i === 0) gl.drawArrays(gl.TRIANGLES, 0, 3);
      else if (motion) gl.drawArrays(gl.POINTS, 0, cells.length / 2);
    });
  };

  const destroy = () => {
    textures.forEach(t => gl.deleteTexture(t));
    gl.deleteBuffer(buffer);
    gl.deleteVertexArray(vao);
    gl.deleteProgram(scene);
    gl.deleteProgram(voxel);
  };

  return { inject, render, destroy };
}

export default forwardRef<HeroPortraitHandle, Props>(
  function HeroPortrait({ start, reduced, onClick }, ref) {
    const image = useRef<HTMLImageElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const hit = useRef<HTMLButtonElement>(null);
    const reticle = useRef<HTMLDivElement>(null);
    const fx = useRef({
      p: 0,
      time: -Infinity,
      x: 885,
      y: 425,
      wake() {}
    });

    useImperativeHandle(
      ref,
      () => ({
        setDecompile(p) {
          fx.current.p = clamp((p - .44) / .45);
          fx.current.wake();
        },
        pulse() {
          fx.current.time = performance.now();
          fx.current.wake();
        }
      }),
      []
    );

    useEffect(() => {
      const img = image.current;
      const el = canvas.current;
      if (!start || !img || !el) return;

      const gl = el.getContext("webgl2");
      if (!gl) return; // the plain photo stays visible

      const f = fx.current;
      const events = new AbortController();
      const opts = { signal: events.signal, passive: true };

      let scene: ReturnType<typeof voxelScene> = null;
      let observer: IntersectionObserver | undefined;
      let id = 0;

      const restore = () => {
        cancelAnimationFrame(id);
        f.wake = () => {};
        el.style.opacity = "0";
        img.style.visibility = "";
      };

      const load = () => {
        if (!img.naturalWidth) return;

        const art = prepare(img);
        if (!art) return;

        scene = voxelScene(gl, art, reduced ? 0 : 1);
        if (!scene) return;

        const mouse = { x: 0, y: 0, active: false };
        const last = { x: 0, y: 0, fresh: true };
        const tilt: [number, number] = [0, 0];
        const light: [number, number] = [.58, .32];
        const aim = { x: 0, y: 0, on: false };

        let began = performance.now();
        let previous = began;
        let shown = 0;
        let visible = true;

        const draw = (now: number) => {
          id = 0;
          if (!scene || !visible) return;

          const dt = Math.min(.05, Math.max(0, (now - previous) / 1000));
          previous = now;

          const time = (now - began) / 1000;
          const ease = (rate: number) => 1 - Math.exp(-dt * rate);
          const b = el.getBoundingClientRect();
          const x = (mouse.x - b.left) * W / (b.width || 1);
          const y = (mouse.y - b.top) * H / (b.height || 1);
          const live = !reduced && mouse.active;

          // blocks break only while the cursor is on the figure itself
          const touching = live && x >= 0 && x < W && y >= 0 && y < H &&
            art.alpha[4 * (Math.floor(y) * W + Math.floor(x)) + 3] > 127;

          if (touching) {
            const seg = last.fresh ? 0 : Math.hypot(x - last.x, y - last.y);
            if (seg > .5 && seg < 320) {
              scene.inject(last.x, last.y, x, y, Math.min(.9, seg / 25));
            }
            last.x = x;
            last.y = y;
          }

          last.fresh = !touching;

          // ease the scroll value so fast scrolling still looks smooth
          shown += ((reduced ? 0 : f.p) - shown) * ease(5);
          if (Math.abs(f.p - shown) < .001) shown = reduced ? 0 : f.p;

          const age = reduced ? 1 : clamp((now - f.time) / 820);

          if (age < 1) {
            const ring = 20 + 500 * (1 - (1 - age) ** 3);
            scene.inject(f.x, f.y, f.x, f.y, .25 * (1 - age), ring);
          }

          // parallax follows the mouse; without one it drifts gently
          const tx = live ? mouse.x / innerWidth * 2 - 1 : Math.sin(time * .35) * .5;
          const ty = live ? mouse.y / innerHeight * 2 - 1 : Math.cos(time * .27) * .3;
          const lx = live ? x / W : .58 + Math.cos(time * .5) * .18;
          const ly = live ? y / H : .32 + Math.sin(time * .5) * .12;

          if (!reduced) {
            tilt[0] += (tx - tilt[0]) * ease(3.5);
            tilt[1] += (ty - tilt[1]) * ease(3.5);
            light[0] += (lx - light[0]) * ease(8);
            light[1] += (ly - light[1]) * ease(8);
          }

          const t = reduced ? 1 : clamp(time / 2.8);

          scene.render({
            time: reduced ? 0 : time,
            intro: smooth(t),
            scroll: shown,
            age,
            tilt,
            light,
            pulse: [f.x, f.y]
          }, dt);

          // targeting brackets, only while over an intact part of the figure
          const mark = reticle.current;

          if (mark) {
            const inside = touching && f.p < .1;
            const box = mark.parentElement!.getBoundingClientRect();
            const mx = mouse.x - box.left;
            const my = mouse.y - box.top;

            if (inside && !aim.on) {
              aim.x = mx;
              aim.y = my;
            }

            aim.on = inside;
            aim.x += (mx - aim.x) * ease(10);
            aim.y += (my - aim.y) * ease(10);
            mark.style.transform = `translate3d(${aim.x}px, ${aim.y}px, 0)`;
            mark.style.opacity = inside ? "1" : "0";
            hit.current?.toggleAttribute("data-figure", inside);
          }

          if (!reduced) f.wake();
        };

        f.wake = () => {
          if (!id && visible) id = requestAnimationFrame(draw);
        };

        if (!reduced) {
          const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;
          };

          const leave = () => {
            mouse.active = false;
            last.fresh = true;
          };

          window.addEventListener("pointermove", move, opts);
          window.addEventListener("blur", leave, opts);
          document.documentElement.addEventListener("pointerleave", leave, opts);
        }

        observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) {
            previous = performance.now();
            last.fresh = true;
            f.wake();
          } else {
            cancelAnimationFrame(id);
            id = 0;
          }
        });
        observer.observe(el);

        draw(began);
        el.style.opacity = "1";
        img.style.visibility = "hidden";
      };

      el.addEventListener("webglcontextlost", restore, { signal: events.signal });

      if (img.complete) load();
      else img.addEventListener("load", load);

      return () => {
        events.abort();
        img.removeEventListener("load", load);
        observer?.disconnect();
        restore();
        reticle.current?.style.setProperty("opacity", "0");
        scene?.destroy();
      };
    }, [start, reduced]);

    return (
      <div className="hero__portrait">
        <style>{`
          #top .hero__portrait {
            overflow: hidden;
            pointer-events: none;
          }

          #top .hero__portrait .hk-cut {
            position: absolute;
            top: 0;
            left: 50%;
            width: auto;
            height: 100%;
            max-width: none;
            translate: -57.6171875% 0;
            opacity: 0;
          }

          #top .hero__portrait .hk-hit {
            position: absolute;
            top: 0;
            left: 50%;
            height: 100%;
            aspect-ratio: 1.5;
            translate: -57.6171875% 0;
            padding: 0;
            border: 0;
            background: transparent;
            pointer-events: auto;
            touch-action: pan-y;
            clip-path: polygon(
              18% 100%, 26% 79%, 47% 70%, 50% 65%, 47% 53%, 44% 54%,
              42% 42%, 43% 39%, 40% 28%, 41% 16%, 46% 9%, 57% 2%,
              65% 4%, 72% 13%, 75% 25%, 72% 40%, 75% 42%, 73% 52%,
              71% 52%, 69% 61%, 75% 71%, 96% 81%, 100% 100%
            );
          }

          #top .hero__portrait:has(:focus-visible) {
            outline: 1px solid #91bcff;
          }

          body:has(#top .hk-hit[data-figure]) .cursor-ring {
            opacity: 0 !important;
          }

          #top .hero__portrait .hk-aim {
            position: absolute;
            top: 0;
            left: 0;
            opacity: 0;
            transition: opacity .25s;
          }

          #top .hk-aim i {
            position: absolute;
            width: 9px;
            height: 9px;
            border: 0 solid #8fb5ff;
          }

          #top .hk-aim i:nth-of-type(1) { left: -26px; top: -26px; border-width: 1.5px 0 0 1.5px; }
          #top .hk-aim i:nth-of-type(2) { left: 17px; top: -26px; border-width: 1.5px 1.5px 0 0; }
          #top .hk-aim i:nth-of-type(3) { left: -26px; top: 17px; border-width: 0 0 1.5px 1.5px; }
          #top .hk-aim i:nth-of-type(4) { left: 17px; top: 17px; border-width: 0 1.5px 1.5px 0; }

          #top .hk-aim span {
            position: absolute;
            left: 36px;
            top: -6px;
            font: 9px/12px ui-monospace, monospace;
            letter-spacing: .18em;
            text-transform: uppercase;
            color: #8fb5ff;
            text-shadow: 0 0 12px #000;
          }
        `}</style>

        <img
          ref={image}
          className="hero__portrait-img"
          alt="Harish Kumar V"
          src={src}
          draggable={false}
          fetchPriority="high"
        />

        <canvas
          className="hk-cut"
          width={W}
          height={H}
          ref={canvas}
          aria-hidden="true"
        />

        {!reduced && (
          <div ref={reticle} className="hk-aim" aria-hidden="true">
            <i /><i /><i /><i />
            <span>Decompile</span>
          </div>
        )}

        {!reduced && (
          <button
            ref={hit}
            className="hk-hit"
            type="button"
            aria-label="Pulse the portrait of Harish Kumar V"
            onClick={e => {
              const b = e.currentTarget.getBoundingClientRect();

              fx.current.x = e.detail
                ? (e.clientX - b.left) * W / b.width
                : 885;

              fx.current.y = e.detail
                ? (e.clientY - b.top) * H / b.height
                : 425;

              onClick?.();
            }}
          />
        )}

        {reduced && (
          <span className="sr-only">Harish Kumar V</span>
        )}
      </div>
    );
  }
);