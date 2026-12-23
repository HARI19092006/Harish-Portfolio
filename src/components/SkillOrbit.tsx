import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
} from "react";

import type {
  Skill,
  SkillOrbit as Orbit,
} from "../data/portfolio";

import {
  usePrefersReducedMotion,
} from "../lib/hooks";

import {
  ScrollTrigger,
} from "../lib/scroll";

export type ActiveSkill = {
  orbitId: string;
  skill: Skill;
} | null;

type Props = {
  orbits: Orbit[];
  active: ActiveSkill;
  focusOrbit: string | null;
  solo: string | null;
  cgpa: string;
  onHover: (value: ActiveSkill) => void;
  onPin: (id: string, skill: Skill) => void;
};

const TAU = Math.PI * 2;

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n));

const radii = [
  0.79,
  1,
  0.51,
  0.65,
];

const phases = [
  0.45,
  0.01,
  1.12,
  0.78,
];

const groups = [
  [
    "Python",
    "TensorFlow",
    "MobileNetV2",
    "CUDA",
    "cuDNN",
  ],

  [
    "Python",
    "Pandas",
  ],

  [
    "Django",
    "MySQL",
    "CSV / Excel",
    "HTML",
    "CSS",
  ],

  [
    "React.js",
    "localStorage",
  ],

  [
    "JavaScript",
    "HTML",
    "CSS",
    "localStorage",
  ],

  [
    "WSL2",
    "Ubuntu",
  ],
];

function related(
  a: string,
  b: string
) {
  return (
    a !== b &&
    groups.some(
      (g) =>
        g.includes(a) &&
        g.includes(b)
    )
  );
}

export default function SkillOrbit({
  orbits,
  active,
  focusOrbit,
  solo,
  cgpa,
  onHover,
  onPin,
}: Props) {
  const root =
    useRef<HTMLDivElement>(null);

  const reduced =
    usePrefersReducedMotion();

  const dragged = useRef(false);

  const selection = useRef(active);

  const wake = useRef<() => void>(
    () => {}
  );

  const nodes = useMemo(
    () =>
      orbits.flatMap((orbit, i) =>
        orbit.skills.map((skill, j) => ({
          skill,
          orbit,
          i,

          angle:
            (TAU * j) /
              orbit.skills.length +
            phases[i % 4],
        }))
      ),
    [orbits]
  );

  useLayoutEffect(() => {
    selection.current = active;

    wake.current();
  }, [active, focusOrbit, solo]);

  useEffect(() => {
    const el = root.current;

    if (!el) return;

    const rings = Array.from(
      el.querySelectorAll<SVGGElement>(
        ".tracks"
      )
    );

    const lines = Array.from(
      el.querySelectorAll<SVGLineElement>(
        ".orbit__link"
      )
    );

    const buttons = Array.from(
      el.querySelectorAll<HTMLButtonElement>(
        ".orb-node"
      )
    );

    const labels = buttons.map(
      (b) =>
        b.querySelector<HTMLElement>(
          ".orb-node__label"
        )!
    );

    const core =
      el.querySelector<HTMLElement>(
        ".orbit__core"
      )!;

    const score =
      el.querySelector<HTMLElement>(
        ".core__value"
      )!;

    let w = 0;
    let h = 0;

    let radius = 0;
    let size = 0;

    let spin = 0;
    let speed = 0;

    let progress = 0;

    let tilt = 0;
    let aim = 0;

    let pointer = -1;

    let down = 0;
    let prev = 0;
    let stamp = 0;

    let frame = 0;
    let last = 0;
    let start = -1;

    let visible = false;

    let widths: number[] = [];

    function requestDraw() {
      if (visible && !frame) {
        frame =
          requestAnimationFrame(draw);
      }
    }

    wake.current = requestDraw;

    const measure = () => {
      w = el.clientWidth;

      h = el.clientHeight;

      radius = Math.min(
        w * 0.435,
        h * 1.02
      );

      size = Math.max(
        62,
        Math.min(
          220,
          radius * 0.56,
          h * 0.6
        )
      );

      Object.assign(core.style, {
        left: "50%",
        top: "50%",

        width: size + "px",

        height: size + "px",
      });

      widths = labels.map(
        (label) => label.offsetWidth
      );

      requestDraw();
    };

    function draw(now: number) {
      frame = 0;

      if (!visible || !w || !h) {
        return;
      }

      const dt = Math.min(
        0.05,
        Math.max(
          0,
          (now - last) / 1000
        )
      );

      last = now;

      if (start < 0) {
        start = now;
      }

      const entry = reduced
        ? 1
        : clamp((now - start) / 940);

      const count =
        1 - (1 - entry) ** 3;

      const value =
        entry < 1
          ? (
              Number(cgpa) * count
            ).toFixed(2)
          : cgpa;

      if (score.textContent !== value) {
        score.textContent = value;
      }

      const selected =
        selection.current;

      const auto =
        !reduced &&
        !selected &&
        pointer === -1;

      if (auto) {
        spin +=
          (0.052 + speed) * dt;

        speed *= Math.exp(
          -dt * 4.8
        );

        tilt +=
          (aim - tilt) *
          (1 - Math.exp(-dt * 5));

      } else if (
        selected &&
        pointer === -1
      ) {
        speed = 0;
      }

      const cx = w / 2;

      const cy = h / 2;

      const open = reduced
        ? 1
        : (0.32 + 0.68 * count) *
          (0.9 + 0.1 * progress);

      const pitch =
        (w < 520 ? 0.53 : 0.34) +
        tilt * 0.046;

      const tracks = rings.map(
        (ring, i) => {
          const rx =
            radius *
            radii[i % 4] *
            open;

          const ry = Math.min(
            h * 0.41,
            rx * pitch
          );

          ring.setAttribute(
            "transform",
            `translate(${cx} ${cy}) scale(${rx} ${ry})`
          );

          return {
            rx,
            ry,
          };
        }
      );

      const points = nodes.map(
        ({ angle, i, skill }, j) => {
          const a =
            angle +
            (spin + progress * 0.66) *
              (1.05 - i * 0.105);

          const z = Math.sin(a);

          const x =
            cx +
            Math.cos(a) *
              tracks[i].rx;

          const y =
            cy +
            z * tracks[i].ry;

          const on =
            selected?.skill.name ===
            skill.name;

          const linked =
            !!selected &&
            related(
              selected.skill.name,
              skill.name
            );

          const scale = on
            ? 1.1
            : 0.9 + z * 0.14;

          const wide =
            (widths[j] || 80) *
            scale;

          const left =
            x > w - wide - 14 ||
            (x < cx &&
              x > wide + 14);

          const button = buttons[j];

          button.style.transform =
            `translate3d(${x}px,${y}px,0) scale(${scale})`;

          button.style.zIndex = on
            ? "38"
            : String(
                Math.round(
                  20 + 12 * z
                )
              );

          button.style.opacity =
            on || linked
              ? "1"
              : String(
                  (0.71 + 0.29 * z) *
                    count
                );

          const side = left
            ? "left"
            : "right";

          if (
            button.dataset.side !==
            side
          ) {
            button.dataset.side =
              side;
          }

          return {
            x,
            y,
            z,
            j,
            on,
            linked,
            left,
            scale,
            wide,
          };
        }
      );

      const origin = points.find(
        (p) => p.on
      );

      const boxes = [
        {
          x: cx - size * 0.37,
          y: cy - size * 0.22,
          w: size * 0.74,
          h: size * 0.44,
        },
      ];

      points.sort(
        (a, b) =>
          Number(b.on) -
            Number(a.on) ||
          Number(b.linked) -
            Number(a.linked) ||
          b.z - a.z
      );

      for (const p of points) {
        const {
          x,
          y,
          j,
          wide,
          scale,
          on,
          linked,
        } = p;

        const line = lines[j];

        if (origin && linked) {
          line.setAttribute(
            "x1",
            String(origin.x)
          );

          line.setAttribute(
            "y1",
            String(origin.y)
          );

          line.setAttribute(
            "x2",
            String(x)
          );

          line.setAttribute(
            "y2",
            String(y)
          );

          line.setAttribute(
            "visibility",
            "visible"
          );
        } else if (
          line.getAttribute(
            "visibility"
          ) !== "hidden"
        ) {
          line.setAttribute(
            "visibility",
            "hidden"
          );
        }

        const left = p.left
          ? x - wide - 11 * scale
          : x + 11 * scale;

        const clear = (dy: number) =>
          y + dy > 11 &&
          y + dy < h - 11 &&
          !boxes.some(
            (b) =>
              left < b.x + b.w + 2 &&
              left + wide > b.x - 2 &&
              y + dy - 11 <
                b.y + b.h &&
              y + dy + 11 > b.y
          );

        const offset = on
          ? 0
          : [0, 24, -24].find(clear);

        const show =
          offset !== undefined &&
          (
            on ||
            linked ||
            w > 510 ||
            p.z > 0.05
          );

        if (show) {
          boxes.push({
            x: left,
            y: y + offset - 11,
            w: wide,
            h: 22,
          });
        }

        labels[j].style.visibility =
          show ? "visible" : "hidden";

        labels[j].style.top =
          (offset ?? 0) / scale +
          "px";
      }

      if (auto || entry < 1) {
        requestDraw();
      }
    }

    const trigger = reduced
      ? null
      : ScrollTrigger.create({
          trigger:
            el.closest("#learn") ??
            el,

          start: "top top",

          end: "bottom bottom",

          onUpdate: (self) => {
            progress = self.progress;

            requestDraw();
          },
        });

    const resize =
      new ResizeObserver(measure);

    resize.observe(el);

    measure();

    const screen =
      new IntersectionObserver(
        ([entry]) => {
          visible =
            entry.isIntersecting;

          if (visible) {
            requestDraw();
          }
        }
      );

    screen.observe(el);

    const begin = (e: PointerEvent) => {
      if (
        !e.isPrimary ||
        e.button !== 0
      ) {
        return;
      }

      pointer = e.pointerId;

      down = prev = e.clientX;

      stamp = e.timeStamp;

      speed = 0;

      dragged.current = false;
    };

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointer) {
        if (
          visible &&
          e.pointerType === "mouse"
        ) {
          aim =
            e.clientY /
              window.innerHeight -
            0.5;
        }

        return;
      }

      if (
        !dragged.current &&
        Math.abs(e.clientX - down) < 5
      ) {
        return;
      }

      dragged.current = true;

      el.classList.add(
        "is-dragging"
      );

      const delta =
        ((e.clientX - prev) * 3) /
        Math.max(240, radius);

      spin += delta;

      const v =
        (delta * 1000) /
        Math.max(
          10,
          e.timeStamp - stamp
        );

      speed = reduced
        ? 0
        : Math.max(
            -3,
            Math.min(3, v)
          );

      prev = e.clientX;

      stamp = e.timeStamp;

      requestDraw();
    };

    const end = (e?: PointerEvent) => {
      if (
        e &&
        pointer !== e.pointerId
      ) {
        return;
      }

      pointer = -1;

      el.classList.remove(
        "is-dragging"
      );

      if (
        !e ||
        e.type === "pointercancel" ||
        e.timeStamp - stamp > 95
      ) {
        speed = 0;
      }

      requestDraw();
    };

    const events =
      new AbortController();

    const opts = {
      signal: events.signal,
      passive: true,
    };

    el.addEventListener(
      "pointerdown",
      begin,
      opts
    );

    window.addEventListener(
      "pointermove",
      move,
      opts
    );

    window.addEventListener(
      "pointerup",
      end,
      opts
    );

    window.addEventListener(
      "pointercancel",
      end,
      opts
    );

    window.addEventListener(
      "blur",
      () => end(),
      opts
    );

    window.addEventListener(
      "resize",
      measure,
      opts
    );

    document.fonts.addEventListener(
      "loadingdone",
      measure,
      opts
    );

    return () => {
      events.abort();

      resize.disconnect();

      screen.disconnect();

      trigger?.kill();

      cancelAnimationFrame(frame);

      el.classList.remove(
        "is-dragging"
      );

      wake.current = () => {};
    };
  }, [nodes, cgpa, reduced]);

  const fraction = clamp(
    Number(cgpa) / 10
  );

  return (
    <div
      ref={root}
      className={
        "orbit" +
        (active ? " has-active" : "") +
        (focusOrbit ? " has-focus" : "")
      }
      role="group"
      aria-label="Skills. Drag to spin or select a skill to see connections."
    >
      <svg
        className="orbit__svg"
        width="100%"
        height="100%"
        aria-hidden="true"
      >
        {orbits.map((o) => (
          <g
            key={o.id}
            className="tracks"
            stroke={o.color}
            fill="none"
            opacity={
              solo && solo !== o.id
                ? 0.13
                : 1
            }
          >
            <path
              d="M -1 0 A 1 1 0 0 1 1 0"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="2 5"
              opacity=".28"
            />

            <path
              d="M 1 0 A 1 1 0 0 1 -1 0"
              vectorEffect="non-scaling-stroke"
              opacity={
                focusOrbit === o.id
                  ? 1
                  : 0.64
              }
              strokeWidth={
                focusOrbit === o.id
                  ? 2
                  : 1
              }
            />
          </g>
        ))}

        {nodes.map((n) => (
          <line
            key={n.skill.name}
            className="orbit__link"
            visibility="hidden"
          />
        ))}
      </svg>

      <div className="orbit__core">
        <div className="core">

          <span
            className="core__sphere"
          />

          <svg
            className="core__svg"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            <circle
              className="core__track"
              cx="100"
              cy="100"
              r="86"
            />

            <circle
              className="core__arc"
              cx="100"
              cy="100"
              r="86"
              stroke="#88acff"
              pathLength={100}
              strokeDasharray={
                fraction * 100 + " 100"
              }
              transform="rotate(-90 100 100)"
            />

            <circle
              className="core__inner"
              cx="100"
              cy="100"
              r="66"
            />

            <circle
              cx="100"
              cy="100"
              r="97"
              stroke="#c9e2ff44"
              fill="none"
              strokeWidth="4"
              strokeDasharray="1 9.16"
            />

            <g className="core__cap">
              <circle
                cx={
                  100 +
                  86 *
                    Math.sin(
                      TAU * fraction
                    )
                }
                cy={
                  100 -
                  86 *
                    Math.cos(
                      TAU * fraction
                    )
                }
                r="3.3"
              />
            </g>

          </svg>

          <div className="core__readout">
            <span className="core__value">
              {cgpa}
            </span>

            <span className="hud-label core__unit">
              CGPA / 10
            </span>
          </div>

        </div>
      </div>

      {nodes.map(({ orbit, skill }) => {
        const on =
          active?.skill.name ===
          skill.name;

        const match =
          active &&
          related(
            active.skill.name,
            skill.name
          );

        const dim =
          (solo && solo !== orbit.id) ||
          (focusOrbit &&
            focusOrbit !== orbit.id);

        const state = on
          ? "is-active"
          : match
            ? "is-related"
            : dim
              ? "is-dim"
              : "";

        const value = {
          orbitId: orbit.id,
          skill,
        };

        return (
          <button
            key={skill.name}
            type="button"

            className={
              "orb-node is-applied " +
              state
            }

            style={
              {
                "--c": orbit.color,
              } as CSSProperties
            }

            aria-label={
              skill.name +
              " - " +
              orbit.label
            }

            onPointerEnter={(e) => {
              if (
                e.pointerType === "mouse" &&
                !e.buttons
              ) {
                onHover(value);
              }
            }}

            onPointerLeave={(e) => {
              if (
                e.pointerType === "mouse"
              ) {
                onHover(null);
              }
            }}

            onFocus={(e) => {
              if (
                e.currentTarget.matches(
                  ":focus-visible"
                )
              ) {
                onHover(value);
              }
            }}

            onBlur={() =>
              onHover(null)
            }

            onClick={(e) => {
              if (
                !dragged.current ||
                e.detail === 0
              ) {
                onPin(
                  orbit.id,
                  skill
                );
              }
            }}
          >
            <span
              className="orb-node__dot"
              aria-hidden="true"
            />

            <span className="orb-node__label">
              {skill.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}