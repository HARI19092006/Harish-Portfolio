import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowRight,
  Box,
  Briefcase,
  Code2,
  GraduationCap,
  MapPin,
} from "lucide-react";

import {
  chapters,
  heroFacts,
  profile,
} from "../data/portfolio";

import {
  usePrefersReducedMotion,
} from "../lib/hooks";

import {
  gsap,
  ScrollTrigger,
  scrollToTarget,
} from "../lib/scroll";

import { Decode } from "./Motion";

import HeroPortrait, {
  type HeroPortraitHandle,
} from "./HeroPortrait";

const title = profile.shortName.toUpperCase();

const icons = {
  education: GraduationCap,
  internship: Briefcase,
  course: Code2,
  location: MapPin,
};

const clamp = (x: number) =>
  Math.max(0, Math.min(1, x));

function lens(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", {
    depth: false,
    antialias: false,
  });

  const program = gl?.createProgram();

  if (!gl || !program) return;

  const vert = `#version 300 es

    out vec2 uv;

    void main() {
      vec2 v = vec2(
        gl_VertexID == 1 ? 2. : 0.,
        gl_VertexID == 2 ? 2. : 0.
      );

      uv = vec2(v.x, 1. - v.y);

      gl_Position = vec4(
        v * 2. - 1.,
        0.,
        1.
      );
    }
  `;

  const frag = `#version 300 es

    precision highp float;

    in vec2 uv;

    out vec4 color;

    uniform sampler2D letters;

    uniform vec2 size;
    uniform vec2 mouse;
    uniform vec2 drag;

    uniform float amount;

    float ink(vec2 p) {
      return texture(letters, p / size).a;
    }

    void main() {
      vec2 p = uv * size;

      float h = size.y;

      vec2 d = (p - mouse) / h;

      float a =
        amount * exp(-4.2 * dot(d, d));

      float b =
        amount * exp(-2.3 * dot(d, d));

      float safe = smoothstep(
        0.,
        .20,
        min(uv.y, 1. - uv.y)
      );

      vec2 flow =
        a * drag * vec2(.19, .12)
        + b * vec2(0., -.055)
        + d * a * .24;

      vec2 q =
        p - h * vec2(
          flow.x,
          flow.y * safe
        );

      float gloss =
        exp(
          -60. *
          pow(abs(d.x + 0.22 * d.y), 2.)
        ) * b;

      vec2 edge =
        vec2(
          h * (0.004 + 0.006 * a),
          0.
        );

      vec3 rgb = vec3(
        ink(q + edge),
        ink(q),
        ink(q - edge)
      );

      float alpha =
        max(rgb.r, max(rgb.g, rgb.b));

      vec3 tint = mix(
        vec3(.65, .71, .81),
        vec3(.95, .99, 1.),
        .48 * a + .52 * gloss
      );

      color = vec4(rgb * tint, alpha);
    }
  `;

  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const s = gl.createShader(kind);

    if (!s) {
      gl.deleteProgram(program);
      return;
    }

    gl.shaderSource(s, source);

    gl.compileShader(s);

    gl.attachShader(program, s);

    gl.deleteShader(s);
  }

  gl.linkProgram(program);

  const stamp = document.createElement("canvas");

  const c = stamp.getContext("2d");

  const tex = gl.createTexture();

  if (
    !tex ||
    !c ||
    !gl.getProgramParameter(program, gl.LINK_STATUS)
  ) {
    gl.deleteTexture(tex);
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);

  gl.bindTexture(gl.TEXTURE_2D, tex);

  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR
  );

  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_WRAP_S,
    gl.CLAMP_TO_EDGE
  );

  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_WRAP_T,
    gl.CLAMP_TO_EDGE
  );

  const [size, mouse, drag, amount] = [
    "size",
    "mouse",
    "drag",
    "amount",
  ].map((k) => gl.getUniformLocation(program, k));

  return {
    resize(w: number, h: number) {
      const r = Math.min(
        devicePixelRatio || 1,
        2,
        3000 / w
      );

      const W =
        stamp.width =
        canvas.width =
          Math.round(w * r);

      const H =
        stamp.height =
        canvas.height =
          Math.round(h * r);

      c.font =
        '800 240px "Unbounded Variable",sans-serif';

      c.letterSpacing = "-14px";

      const m = c.measureText(title);

      c.translate(W * 0.09, H * 0.14);

      c.scale(
        W * 0.81 /
          (
            m.actualBoundingBoxLeft +
            m.actualBoundingBoxRight
          ),

        H * 0.72 /
          (
            m.actualBoundingBoxAscent +
            m.actualBoundingBoxDescent
          )
      );

      c.fillText(
        title,
        m.actualBoundingBoxLeft,
        m.actualBoundingBoxAscent
      );

      gl.viewport(0, 0, W, H);

      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        stamp
      );

      gl.uniform2f(size, w, h);
    },

    draw(
      x: number,
      y: number,
      dx: number,
      dy: number,
      a: number
    ) {
      gl.uniform2f(mouse, x, y);

      gl.uniform2f(drag, dx, dy);

      gl.uniform1f(amount, a);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },

    dispose() {
      gl.deleteTexture(tex);

      gl.deleteProgram(program);
    },
  };
}

function glide(root: HTMLElement) {
  const canvas =
    root.querySelector<HTMLCanvasElement>(
      ".hk-name"
    )!;

  const fallback =
    root.querySelector<HTMLElement>(
      ".hk-static"
    )!;

  const coords =
    root.querySelector<HTMLElement>(
      ".readout__coords"
    )!;

  const bars = root.querySelectorAll(
    ".readout__meter i"
  );

  const ctrl = new AbortController();

  const opts = {
    signal: ctrl.signal,
    passive: true,
  };

  let fx = lens(canvas);

  let dirty = true;
  let visible = true;

  let tx = 0;
  let ty = 0;

  let x = 0;
  let y = 0;

  let tailX = 0;
  let tailY = 0;

  let a = 0;
  let goal = 0;

  let last = 0;
  let id = 0;

  let level = -1;

  function wake() {
    if (
      !id &&
      visible &&
      !ctrl.signal.aborted
    ) {
      id = requestAnimationFrame(draw);
    }
  }

  function draw(now: number) {
    id = 0;

    const dt = Math.min(
      40,
      Math.max(1, now - last)
    );

    last = now;

    const k = 1 - Math.exp(-dt / 60);

    const slow = 1 - Math.exp(-dt / 155);

    x += (tx - x) * k;
    y += (ty - y) * k;

    tailX += (x - tailX) * slow;
    tailY += (y - tailY) * slow;

    a += (goal - a) * (goal > a ? k : slow);

    if (Math.abs(goal - a) < 0.001) {
      a = goal;
    }

    const b = canvas.getBoundingClientRect();

    if (!b.width || !b.height) return;

    if (dirty) {
      fx?.resize(
        canvas.clientWidth,
        canvas.clientHeight
      );

      dirty = false;
    }

    const lag = Math.hypot(
      x - tailX,
      y - tailY
    );

    const scale = lag + b.height * 0.26;

    const dx = (x - tailX) / scale;
    const dy = (y - tailY) / scale;

    if (fx) {
      fx.draw(
        x - b.left,
        y - b.top,
        dx,
        dy,
        a
      );

      fallback.style.visibility = "hidden";
    } else {
      Array.from(fallback.children).forEach(
        (ch, i) => {
          const dist =
            (x - b.left) / b.width -
            0.09 -
            0.81 * (i + 0.5) / title.length;

          const lift =
            a *
            Math.exp(-65 * dist * dist) *
            b.height;

          (ch as HTMLElement).style.transform =
            "translate(" +
            dx * lift * 0.13 +
            "px," +
            (dy * 0.08 - 0.08) * lift +
            "px)";
        }
      );
    }

    const n =
      1 +
      Math.round(
        clamp(lag / 140) * (bars.length - 1)
      );

    if (level !== n) {
      bars.forEach((bar, i) => {
        bar.classList.toggle("lit", i < n);
      });

      level = n;
    }

    if (
      a !== goal ||
      lag + Math.hypot(tx - x, ty - y) > 0.12
    ) {
      wake();
    }
  }

  function reset() {
    goal = 0;
    wake();
  }

  function resize() {
    dirty = true;
    wake();
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      if (
        !visible ||
        e.pointerType !== "mouse"
      ) {
        return;
      }

      const b = canvas.getBoundingClientRect();

      tx = e.clientX;
      ty = e.clientY;

      const u = (tx - b.left) / b.width;

      const v = (ty - b.top) / b.height;

      const blocked =
        (e.target as Element).closest?.(
          "a,button,.status,.hero__portrait"
        );

      const inside =
        u > 0.065 &&
        u < 0.915 &&
        v > 0.03 &&
        v < 0.97 &&
        !blocked;

      if (inside && a < 0.01 && !goal) {
        x = tailX = tx;
        y = tailY = ty;
      }

      goal = inside ? 1 : 0;

      coords.textContent =
        "X " +
        (tx / innerWidth).toFixed(3) +
        "  Y " +
        (ty / innerHeight).toFixed(3);

      wake();
    },
    opts
  );

  window.addEventListener("blur", reset, opts);

  window.addEventListener("scroll", reset, opts);

  document.documentElement.addEventListener(
    "mouseleave",
    reset,
    opts
  );

  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();

      fx = undefined;

      fallback.style.visibility = "visible";
    },
    { signal: ctrl.signal }
  );

  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      fx = lens(canvas);
      resize();
    },
    opts
  );

  const sizes = new ResizeObserver(resize);

  const view = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;

      if (!visible) {
        goal = a = 0;
      } else {
        wake();
      }
    }
  );

  sizes.observe(canvas);

  view.observe(root);

  document.fonts.ready.then(resize);

  wake();

  return () => {
    ctrl.abort();

    view.disconnect();
    sizes.disconnect();

    cancelAnimationFrame(id);

    fx?.dispose();

    fallback.removeAttribute("style");

    Array.from(fallback.children).forEach(
      (ch) => ch.removeAttribute("style")
    );

    bars.forEach((bar) => {
      bar.classList.remove("lit");
    });
  };
}

function Sky() {
  return (
    <div className="hero__bg" aria-hidden="true">
      <div className="hk-rays" />

      <svg
        className="hero__glow--blue hk-mist"
        viewBox="0 0 600 320"
        preserveAspectRatio="none"
      >
        <filter id="hk-cloud">
          <feTurbulence
            baseFrequency=".012 .018"
            numOctaves="5"
            type="fractalNoise"
            seed="17"
          />

          <feColorMatrix
            values="
              0 0 0 0 .66
              0 0 0 0 .78
              0 0 0 0 .96
              1.9 0 0 0 -.73
            "
          />
        </filter>

        <rect
          width="600"
          height="320"
          filter="url(#hk-cloud)"
        />
      </svg>

      <div className="hk-guides" />

      <svg
        className="hk-earth"
        viewBox="0 0 120 204"
        fill="none"
      >
        <defs>
          <radialGradient
            id="ocean"
            cx=".18"
            cy=".23"
            r=".83"
          >
            <stop stopColor="#809cc2" />

            <stop
              offset=".34"
              stopColor="#253955"
            />

            <stop
              offset="1"
              stopColor="#070e1c"
            />
          </radialGradient>

          <radialGradient
            id="night"
            cx=".14"
            cy=".21"
            r=".86"
          >
            <stop
              stopColor="#b7daff"
              stopOpacity=".18"
            />

            <stop
              offset=".68"
              stopColor="#070e20"
              stopOpacity=".8"
            />

            <stop
              offset="1"
              stopColor="#0c1727"
              stopOpacity=".58"
            />
          </radialGradient>

          <linearGradient
            id="rim"
            x2=".8"
            y2=".65"
          >
            <stop stopColor="#e6f5ff" />

            <stop
              offset=".48"
              stopColor="#76acff"
              stopOpacity=".4"
            />

            <stop
              offset="1"
              stopColor="#6987a8"
              stopOpacity=".08"
            />
          </linearGradient>

          <filter id="hk-land">
            <feTurbulence
              baseFrequency=".24"
              numOctaves="4"
              result="n"
            />

            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <clipPath id="hk-disk">
            <circle cx="60" cy="60" r="49" />
          </clipPath>
        </defs>

        <path
          stroke="#9bbde837"
          d="M4 20v140l20 20h82M116 0v144M53 187h14m-7-7v14"
        />

        <path
          stroke="#b0d3ff70"
          strokeWidth="6"
          d="M110 178l9-9m-9-4 9-9m-9-4 9-9m-9-4 9-9"
        />

        <g clipPath="url(#hk-disk)">
          <circle
            cx="60"
            cy="60"
            r="49"
            fill="url(#ocean)"
          />

          <g filter="url(#hk-land)">
            <path
              fill="#8395a2"
              d="M11 36L35 9 84 8 99 25 87 23 79 34 73 29 66 43 56 48 59 55 52 58 44 47 36 49 29 61 21 43 17 46ZM51 59l8 8 7 1-4-6 7-8 3 10 12 3 7 6-16-4-9 3-10-3ZM60 85l14-10 5 3 5-3 5 13-8 10-5-6-14 2ZM72 44l9-11-3 10Z"
            />

            <path
              stroke="#e8f4ff"
              strokeWidth="2"
              d="M8 58Q24 27 40 28T70 14M18 77Q26 64 41 68T81 56M68 92l8-7 8 5M43 40l7 6 7-4"
            />
          </g>

          <circle
            cx="60"
            cy="60"
            r="49"
            fill="url(#night)"
          />

          {Array.from({ length: 88 }, (_, i) => {
            const [x, y] = [
              [36, 36],
              [57, 42],
              [74, 39],
              [50, 56],
              [84, 89],
              [65, 69],
            ][i % 6];

            return (
              <circle
                key={i}
                cx={x + Math.sin(17 * i) * (i % 9)}
                cy={y + Math.cos(13 * i) * (i % 7)}
                r={i % 5 ? 0.48 : 0.9}
                fill="#ffeac1"
                opacity={0.3 + (i % 6) * 0.1}
              />
            );
          })}
        </g>

        <circle
          cx="60"
          cy="60"
          r="49"
          stroke="url(#rim)"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
}

const styles = `
#top .hero__bg {
  background:
    radial-gradient(
      ellipse 45% 76% at 81% 48%,
      #293d60,
      transparent 88%
    ),
    radial-gradient(
      ellipse 48% 80% at 56% 44%,
      #252e3b,
      #10141b 59%,
      #06080c 96%
    );
}

#top .hk-rays {
  position: absolute;
  inset: -2% -1% 39% 45%;

  background:
    linear-gradient(
      90deg,
      transparent 31%,
      #abcaff30 32% 38%,
      transparent 39% 57%,
      #cde1ff54 58% 65%,
      transparent 66% 84%,
      #bcd9ff5c 85% 91%,
      transparent 92% 96%,
      #ceebff40 97%
    );

  mask-image:
    linear-gradient(
      black,
      transparent 82%
    );

  filter: blur(4px);
}

#top .hk-mist {
  position: absolute;
  left: 9%;
  top: -7%;
  width: 104%;
  height: 116%;
  max-width: none;
  opacity: .25;

  mask-image:
    radial-gradient(
      ellipse 54% 51% at 55% 46%,
      black,
      transparent
    );

  pointer-events: none;
}

#top .hk-earth {
  position: absolute;
  width: min(7.3vw, 13svh);
  right: 1.35%;
  top: max(78px, 14svh);

  filter:
    drop-shadow(
      -4px -4px 7px #639bff30
    );
}

#top .hk-guides {
  position: absolute;
  top: 56%;
  left: 40%;
  width: 13%;
  height: 7%;

  --l: linear-gradient(
    #c6dfff55,
    #c6dfff55
  );

  background:
    var(--l) left 11px / 22px 1px,
    var(--l) 11px top / 1px 22px,
    var(--l) right top / 10px 1px,
    var(--l) right bottom / 10px 1px,
    var(--l) calc(100% - 9px) top / 1px 100%;

  background-repeat: no-repeat;
}

#top .hero__giant {
  width: 100%;
  left: 0;
  height: min(17.5vw, 38svh);
  translate: none;
  background: none;
  text-shadow: none;
  -webkit-text-stroke: 0;
  animation: none;
  filter: none;
}

#top .hk-name,
#top .hk-static {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

#top .hk-static {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #a7b6d0;
  font-size: min(16.6vw, 35svh);
}

#top .hero__portrait-wrap {
  mask-image:
    linear-gradient(
      90deg,
      transparent,
      #000 9% 92%,
      transparent
    );
}

#top .readout__meter i {
  background: #94a7c454;
  box-shadow: none;
  transition: background .12s;
}

#top .readout__meter i:first-child,
#top .readout__meter .lit {
  background: #a6c9ff;
  box-shadow: 0 0 7px #76a9ff80;
}

#top .chapters__link.current::after {
  opacity: 1;
  width: 11px;
}

#top .chapters__blurb {
  font: 500 12px var(--f-body);
  text-transform: none;
  letter-spacing: 0;
}

#top .status__head > svg {
  color: var(--accent);
}

#top .chapters::before {
  opacity: .32;
}

@media (min-width: 760px)
  and (aspect-ratio > 5/4)
  and (min-height: 501px) {

  #top {
    height: 218svh;
  }

  #top .hero__giant {
    top: max(
      5.55svh,
      calc(88px - 2vw)
    );
  }

  #top .hero__portrait-wrap {
    height: min(102svh, 60vw);

    --photo-w: min(
      79vw,
      142svh
    );

    left: clamp(
      65%,
      calc(79% - 21svh),
      71%
    );
  }

  #top .hero__scrim {
    z-index: 1;
  }

  #top .chapters {
    top: clamp(
      125px,
      41svh,
      calc(88svh - 345px)
    );
  }

  #top .readout {
    top: max(98px, 14svh);
    gap: 10px;
  }

  #top .readout__row {
    font-size: clamp(
      9px,
      .68vw,
      13px
    );
  }

  #top .hero__eyebrow {
    text-shadow: 0 1px 5px #050811;
  }
}

@media (max-height: 680px),
       (max-aspect-ratio: 5/4),
       (max-width: 759px) {

  #top .hk-guides {
    display: none;
  }

  #top .hk-earth {
    width: min(10vw, 64px);
    top: 74px;
    right: 3%;
  }
}

@media (max-height: 680px)
  and (aspect-ratio > 5/4) {

  #top .hk-earth {
    top: 68px;
    width: min(6.8vw, 10svh);
    right: 1.6%;
  }

  #top .hk-earth > path {
    display: none;
  }
}

@media (max-height: 500px)
  and (aspect-ratio > 5/4) {

  #top .hk-earth {
    display: none;
  }
}

@media (aspect-ratio <= 5/4) {

  #top .hero__giant {
    top: 56px;
    left: -2%;
    width: 91%;
    height: min(17vw, 8svh);
  }

  #top .hero__portrait-wrap {
    top: calc(
      56px + min(15vw, 7svh)
    );

    height: clamp(
      136px,
      84svh - 325px,
      50svh
    );

    mask-image:
      linear-gradient(
        transparent,
        #000 4% 77%,
        transparent
      );
  }

  #top .hk-earth {
    top: 66px;
    width: 9vw;
    max-width: 56px;
  }
}

@media (prefers-reduced-motion: reduce) {

  #top {
    height: 100svh;
  }

  #top .hk-name {
    display: none;
  }
}
`;

export default function Hero({
  booted,
}: {
  booted: boolean;
}) {
  const root = useRef<HTMLElement>(null);

  const photo = useRef<HeroPortraitHandle>(null);

  const reduced = usePrefersReducedMotion();

  const active = booted && !reduced;

  const [index, setIndex] = useState(0);

  const [hover, setHover] = useState(-1);

  const [paused, setPaused] = useState(false);

  const fact = heroFacts[index];

  const Icon = icons[fact.icon];

  const next = () =>
    setIndex(
      (i) => (i + 1) % heroFacts.length
    );

  useEffect(() => {
    if (active && root.current) {
      return glide(root.current);
    }
  }, [active]);

  useLayoutEffect(() => {
    const el = root.current;

    if (!active || !el) return;

    const ui =
      el.querySelector<HTMLElement>(
        ".hero__ui"
      )!;

    const giant =
      el.querySelector<HTMLElement>(
        ".hero__giant"
      )!;

    function update(p: number) {
      const fade =
        1 - clamp((p - 0.05) / 0.68);

      ui.inert = fade < 0.08;

      ui.style.opacity = String(fade);

      ui.style.transform =
        "translateY(" +
        (fade - 1) * 116 +
        "px)";

      giant.style.opacity = String(
        1 - 0.78 * clamp((p - 0.73) / 0.27)
      );

      photo.current?.setDecompile(p);
    }

    const ctx = gsap.context(() => {
      gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      })

        .fromTo(
          ".hero__line-inner",
          {
            yPercent: 112,
            rotationX: -52,
            transformPerspective: 800,
          },
          {
            yPercent: 0,
            rotationX: 0,
            duration: 1.05,
            stagger: 0.105,
          },
          0.05
        )

        .fromTo(
          "[data-reveal]",
          {
            opacity: 0,
            y: 18,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            stagger: 0.07,
          },
          0.3
        )

        .fromTo(
          ".hero__portrait-wrap",
          {
            opacity: 0,
            scale: 0.96,
            y: 24,
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 1.3,
          },
          0.25
        );

      ScrollTrigger.create({
        trigger: el,

        start: "top top",

        end: "bottom bottom",

        onUpdate: (s) => update(s.progress),

        onRefresh: (s) => update(s.progress),
      });
    }, el);

    return () => {
      ctx.revert();

      update(0);
    };
  }, [active]);

  return (
    <section
      id="top"
      ref={root}
      className={
        booted ? "hero is-revealed" : "hero"
      }
      aria-label="Introduction"
    >
      <style>{styles}</style>

      <div className="hero__stage">
        <Sky />

        <div
          className="hero__giant"
          aria-hidden="true"
        >
          <span className="hk-static">
            {[...title].map((ch, i) => (
              <span key={i}>{ch}</span>
            ))}
          </span>

          <canvas className="hk-name" />
        </div>

        <div className="hero__portrait-wrap">
          <HeroPortrait
            ref={photo}
            start={booted}
            reduced={reduced}
            onClick={() => photo.current?.pulse()}
          />
        </div>

        <div
          className="hero__scrim"
          aria-hidden="true"
        />

        <div className="hero__content">
          <div className="hero__ui">
            <div
              className="readout hud-label"
              data-reveal
              aria-hidden="true"
            >
              <div className="readout__row">
                <i className="readout__dot" />
                SYS ONLINE
              </div>

              <div className="readout__row readout__coords">
                X 0.500 Y 0.500
              </div>

              <div className="readout__row">
                SIGNAL

                <span className="readout__meter">
                  {Array.from(
                    { length: 12 },
                    (_, i) => (
                      <i key={i} />
                    )
                  )}
                </span>
              </div>
            </div>

            <div className="hero__copy">
              <p
                className="hud-label hero__eyebrow"
                data-reveal
              >
                HARISH KUMAR V — CSE UNDERGRADUATE
              </p>

              <h1 className="hero__title">
                <span className="sr-only">
                  {profile.name} —{" "}
                </span>

                {profile.headline.map((line, i) => (
                  <span
                    key={line}
                    className={
                      i === 2
                        ? "hero__line is-dim"
                        : "hero__line"
                    }
                  >
                    <span className="hero__line-inner">
                      {line}
                    </span>
                  </span>
                ))}
              </h1>

              <p
                className="hero__lede"
                data-reveal
              >
                <strong>{profile.name}</strong>
                {" — "}
                {profile.lede}
              </p>
            </div>

            <nav
              className="chapters"
              aria-label="Chapters"
              data-reveal
            >
              <ol>
                {chapters.map((item, i) => {
                  const current =
                    (hover < 0 ? index : hover) === i;

                  return (
                    <li key={item.id}>
                      <a
                        href={"#" + item.id}
                        className={
                          current
                            ? "chapters__link current"
                            : "chapters__link"
                        }
                        onMouseEnter={() => setHover(i)}
                        onMouseLeave={() => setHover(-1)}
                        onFocus={() => setHover(i)}
                        onBlur={() => setHover(-1)}
                        onClick={(e) => {
                          e.preventDefault();

                          scrollToTarget("#" + item.id);
                        }}
                      >
                        <span className="chapters__blurb">
                          {item.full}
                        </span>

                        <span className="chapters__label">
                          <Decode
                            key={
                              hover === i
                                ? "hover"
                                : current
                                  ? "on"
                                  : "off"
                            }
                            value={item.heading}
                          />
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>

            <aside
              className="status"
              aria-label="Quick facts"
              data-reveal
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              <div className="status__head">
                <Box
                  size={21}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />

                <span className="hud-label">
                  STATUS
                </span>

                <span
                  className="hud-label status__count"
                  aria-live="polite"
                >
                  {fact.index}
                </span>

                <button
                  type="button"
                  className="status__next"
                  onClick={next}
                  aria-label="Show next fact"
                >
                  <ArrowRight size={14} />
                </button>
              </div>

              <div
                key={index}
                className="status__body"
              >
                <h2 className="status__title">
                  <Decode value={fact.title} />
                </h2>

                <p className="status__sub">
                  {fact.subtitle.replaceAll(
                    "\uFFFD",
                    "·"
                  )}
                </p>

                <p className="hud-label status__meta">
                  <span className="status__led" />

                  <span>
                    {fact.meta.replaceAll(
                      "\uFFFD",
                      "·"
                    )}
                  </span>

                  <Icon
                    size={12}
                    className="status__icon"
                    aria-hidden="true"
                  />
                </p>
              </div>

              {active && (
                <div
                  className="status__progress"
                  aria-hidden="true"
                >
                  <span
                    key={index}
                    className={
                      paused
                        ? "status__bar is-paused"
                        : "status__bar"
                    }
                    style={{
                      animationDuration: "5400ms",
                    }}
                    onAnimationEnd={next}
                  />
                </div>
              )}
            </aside>

            <div
              className="hero__scroll"
              data-reveal
            >
              <span className="hud-label hero__hint">
                MOVE TO GLIDE · CLICK TO PULSE
              </span>

              <span
                className="hero__scroll-line"
                aria-hidden="true"
              />

              <span className="hud-label">
                SCROLL TO DECOMPILE
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}