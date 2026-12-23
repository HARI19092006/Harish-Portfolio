import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
} from "react";

import {
  BarChart3,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Compass,
  Cpu,
  Database,
  FileText,
  Filter,
  HardDrive,
  Layers,
  LayoutDashboard,
  LineChart,
  ListChecks,
  ScanLine,
  Search,
  Settings2,
  Table2,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

import ChapterHead from "../components/ChapterHead";
import FlowCanvas from "../components/FlowCanvas";
import NodeBurst from "../components/NodeBurst";

import { Decode } from "../components/Motion";

import {
  projects,
  type FlowIcon,
  type FlowNode,
} from "../data/portfolio";

import {
  usePrefersReducedMotion,
} from "../lib/hooks";

import {
  gsap,
  ScrollTrigger,
  scrollToTarget,
} from "../lib/scroll";

const icons: Record<FlowIcon, LucideIcon> = {
  layout: LayoutDashboard,
  search: Search,
  database: Database,
  wallet: Wallet,
  table: Table2,
  brain: BrainCircuit,
  cpu: Cpu,
  layers: Layers,
  scan: ScanLine,
  compass: Compass,
  list: ListChecks,
  drive: HardDrive,
  calendar: CalendarDays,
  check: CheckCircle2,
  settings: Settings2,
  clipboard: ClipboardList,
  chart: BarChart3,
  chartLine: LineChart,
  filter: Filter,
  file: FileText,
};

const info: Record<string, [string[], string]> = {
  app: [
    ["Django", "Python"],
    "Manage customer records, imports and dashboards from one Django app.",
  ],

  search: [
    ["Django", "Python"],
    "Filter the customer list before reviewing or exporting records.",
  ],

  db: [
    ["MySQL"],
    "MySQL stores the customer records used by search and reporting.",
  ],

  loans: [
    ["Django", "MySQL"],
    "Compare groups of customers by loan status.",
  ],

  csv: [
    ["CSV / Excel", "Python"],
    "Import customer data in bulk and export filtered results.",
  ],

  py: [
    ["Python"],
    "Prepare a food photo for the image classifier.",
  ],

  tf: [
    ["TensorFlow", "Python"],
    "Train the classifier and predict a food label from a new image.",
  ],

  mnv2: [
    ["MobileNetV2", "TensorFlow"],
    "Extract visual features that help distinguish food categories.",
  ],

  gpu: [
    ["CUDA", "cuDNN"],
    "Accelerate neural network training on the GPU.",
  ],

  rec: [
    ["Python", "MobileNetV2"],
    "Use the predicted label to look up calories, protein, carbs and fat.",
  ],

  checkin: [
    ["React 18", "TypeScript"],
    "Capture mood, focus and available practice time.",
  ],

  matcher: [
    ["TypeScript"],
    "Match the check-in to one manageable practice task.",
  ],

  missions: [
    ["React 18", "Vite", "Vercel"],
    "Present one of 27 missions in the web app built with Vite and deployed on Vercel.",
  ],

  compass: [
    ["Three.js", "Motion"],
    "Animate the 3D compass to show the selected direction.",
  ],

  storage: [
    ["TypeScript", "React 18"],
    "Save progress in this browser for the next visit.",
  ],
};

type Slot = FlowNode["slot"];

type Wire = {
  from: Slot;
  to: Slot;
  d: string;
};

const routes: [Slot, Slot][] = [
  ["left", "top-mid"],
  ["left", "bottom-mid"],
  ["top-mid", "top-right"],
  ["bottom-mid", "bottom-right"],
  ["top-right", "bottom-right"],
];

const number = (n: number) =>
  String(n).padStart(2, "0");

const glow: CSSProperties = {
  color: "var(--ink)",
  borderColor: "var(--accent)",
  boxShadow:
    "0 0 24px color-mix(in srgb, var(--accent) 28%, transparent)",
};

function path(
  a: HTMLElement,
  b: HTMLElement,
  vertical: boolean
) {
  const x =
    a.offsetLeft +
    a.offsetWidth * (vertical ? 0.5 : 1);

  const y =
    a.offsetTop +
    a.offsetHeight * (vertical ? 1 : 0.5);

  const u =
    b.offsetLeft +
    b.offsetWidth * (vertical ? 0.5 : 0);

  const v =
    b.offsetTop +
    b.offsetHeight * (vertical ? 0 : 0.5);

  const mid = vertical
    ? (y + v) / 2
    : (x + u) / 2;

  return vertical
    ? `M${x} ${y} C${x} ${mid} ${u} ${mid} ${u} ${v}`
    : `M${x} ${y} C${mid} ${y} ${mid} ${v} ${u} ${v}`;
}

function Wires({
  lit,
  animate,
}: {
  lit: Slot[];
  animate: boolean;
}) {
  const ref =
    useRef<SVGSVGElement>(null);

  const [wires, setWires] =
    useState<Wire[]>([]);

  useLayoutEffect(() => {
    const host =
      ref.current?.parentElement;

    if (!host) return;

    const nodes = Array.from(
      host.querySelectorAll<HTMLElement>(
        ".sys-node"
      )
    );

    const find = (slot: Slot) =>
      nodes.find(
        (n) => n.dataset.slot === slot
      );

    const measure = () => {
      if (!host.clientWidth) return;

      setWires(
        routes.flatMap(([from, to]) => {
          const a = find(from);

          const b = find(to);

          if (!a || !b) return [];

          return [
            {
              from,
              to,
              d: path(
                a,
                b,
                from === "top-right"
              ),
            },
          ];
        })
      );
    };

    measure();

    const resize =
      new ResizeObserver(measure);

    resize.observe(host);

    nodes.forEach((node) =>
      resize.observe(node)
    );

    window.addEventListener(
      "resize",
      measure
    );

    return () => {
      resize.disconnect();

      window.removeEventListener(
        "resize",
        measure
      );
    };
  }, []);

  useLayoutEffect(() => {
    if (
      !animate ||
      !ref.current ||
      !wires.length
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".sys-edge",
        {
          strokeDashoffset: 1,
        },
        {
          strokeDashoffset: 0,
          delay: 0.38,
          duration: 0.62,
          stagger: 0.075,
          ease: "power2.inOut",
        }
      );

      gsap.from(".wire-flow", {
        opacity: 0,
        delay: 0.92,
        duration: 0.38,
        stagger: 0.06,
      });
    }, ref.current);

    return () => {
      ctx.revert();
    };
  }, [animate, wires.length]);

  return (
    <svg
      ref={ref}
      className="schematic__svg"
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <g className="sys-edges">
        {wires.map(
          ({ from, to, d }, i) => {
            const hot =
              lit.includes(from) ||
              lit.includes(to);

            return (
              <g
                key={from + to}
                opacity={
                  lit.length && !hot
                    ? 0.2
                    : 1
                }
              >
                <path
                  className="sys-edge"
                  d={d}
                  pathLength={1}
                  style={
                    hot
                      ? {
                          stroke:
                            "var(--accent)",
                          strokeWidth: 2,
                        }
                      : undefined
                  }
                />

                {animate && (
                  <g className="wire-flow">
                    <path
                      className="sys-edge-flow"
                      d={d}
                    />

                    <circle
                      r={hot ? 3.5 : 2.5}
                      fill="var(--accent)"
                    >
                      <animateMotion
                        path={d}
                        dur="2.6s"
                        begin={`-${i * 0.43}s`}
                        repeatCount="indefinite"
                      />
                    </circle>
                  </g>
                )}
              </g>
            );
          }
        )}
      </g>
    </svg>
  );
}

export default function Build() {
  const root =
    useRef<HTMLElement>(null);

  const trigger =
    useRef<ScrollTrigger | null>(null);

  const panel =
    useRef<HTMLElement>(null);

  const reduced =
    usePrefersReducedMotion();

  const [visible, setVisible] =
    useState(false);

  const [target, setTarget] =
    useState(0);

  const [
    { index, direction },
    setPage,
  ] = useState({
    index: 0,
    direction: 1,
  });

  const [preview, setPreview] =
    useState("");

  const [pin, setPin] =
    useState("");

  const total = projects.length;

  const project = projects[index];

  const animate =
    visible && !reduced;

  const active = preview || pin;

  const selected =
    project.flow.find(
      (n) => n.id === active
    );

  const tools = (id: string) =>
    info[id]?.[0] ?? [];

  const matches =
    project.flow.filter(
      (n) =>
        n.id === active ||
        tools(n.id).includes(active)
    );

  const lit = matches.map(
    (n) => n.slot
  );

  useLayoutEffect(() => {
    const el = root.current;

    if (!el) return;

    const bars =
      el.querySelectorAll<HTMLElement>(
        ".rail__bar i"
      );

    const update = (
      self: ScrollTrigger
    ) => {
      const p = self.progress * total;

      bars.forEach((bar, i) => {
        const fill = Math.max(
          0,
          Math.min(1, p - i)
        );

        bar.style.transform =
          `scaleX(${fill})`;
      });

      setTarget(
        Math.min(
          total - 1,
          Math.floor(p)
        )
      );
    };

    const watch = ScrollTrigger.create({
      trigger: el,
      start: "top 75%",
      end: "bottom 5%",

      onToggle: (self) =>
        setVisible(self.isActive),

      onRefresh: (self) =>
        setVisible(self.isActive),
    });

    const scroll =
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: update,
        onRefresh: update,
      });

    trigger.current = scroll;

    setVisible(watch.isActive);

    update(scroll);

    return () => {
      watch.kill();

      scroll.kill();

      trigger.current = null;
    };
  }, [total]);

  useLayoutEffect(() => {
    const el = root.current;

    if (!el || target === index) {
      return;
    }

    const dir = Math.sign(
      target - index
    );

    const swap = () => {
      setPreview("");

      setPin("");

      setPage({
        index: target,
        direction: dir,
      });
    };

    if (!animate) {
      swap();

      return;
    }

    const exit = gsap.to(
      el.querySelectorAll(
        ".proj, .schematic__inner, .build-detail"
      ),
      {
        opacity: 0,

        x: -24 * dir,

        rotationY: -6 * dir,

        transformPerspective: 950,

        duration: 0.15,

        ease: "power2.in",

        onComplete: swap,
      }
    );

    return () => {
      exit.revert();
    };
  }, [target, index, animate]);

  useLayoutEffect(() => {
    if (!animate || !root.current) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".proj__anim",
        {
          opacity: 0,

          x: 30 * direction,

          y: 12,

          rotationX: -14,

          transformPerspective: 900,
        },
        {
          opacity: 1,

          x: 0,

          y: 0,

          rotationX: 0,

          duration: 0.56,

          stagger: 0.05,

          ease: "power3.out",

          clearProps:
            "transform,opacity",
        }
      );
    }, root.current);

    return () => {
      ctx.revert();
    };
  }, [index, direction, animate]);

  useLayoutEffect(() => {
    if (panel.current) {
      panel.current.scrollTop = 0;
    }
  }, [index, active]);

  function go(i: number) {
    const st = trigger.current;

    if (!st) return;

    const progress =
      (i + 0.12) / total;

    scrollToTarget(
      st.start +
        (st.end - st.start) *
          progress
    );
  }

  function clear() {
    setPin("");

    setPreview("");
  }

  function inspect(id: string) {
    return {
      "aria-pressed": pin === id,

      "aria-controls": "build-details",

      onPointerEnter: (
        e: PointerEvent<HTMLButtonElement>
      ) => {
        if (e.pointerType === "mouse") {
          setPreview(id);
        }
      },

      onPointerLeave: () => {
        setPreview("");
      },

      onFocus: (
        e: FocusEvent<HTMLButtonElement>
      ) => {
        if (
          e.currentTarget.matches(
            ":focus-visible"
          )
        ) {
          setPreview(id);
        }
      },

      onBlur: () => {
        setPreview("");
      },

      onClick: () => {
        setPreview("");

        setPin((old) =>
          old === id ? "" : id
        );
      },
    };
  }

  return (
    <section
      id="build"
      ref={root}
      className="build"
      aria-label="Chapter 02 - Build"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          clear();
        }
      }}
      style={
        {
          "--steps": total,

          "--project-color":
            project.accent,
        } as CSSProperties
      }
    >
      <div className="build__stage">
        <div
          className="build__bg"
          aria-hidden="true"
        />

        <div className="build__left">
          <ChapterHead
            index="CHAPTER 02"
            label="PROJECTS"
            heading="BUILD"
            caption="Explore the systems behind each project."
          />

          <div
            className="proj"
            aria-live="polite"
          >
            <p className="hud-label proj__meta proj__anim">
              <span className="proj__index">
                PROJECT{" "}
                {number(index + 1)}
                {" / "}
                {number(total)}
              </span>

              {project.category.toUpperCase()}
            </p>

            <h3 className="proj__name proj__anim">
              {animate ? (
                <Decode
                  value={project.title}
                />
              ) : (
                project.title
              )}
            </h3>

            <p className="proj__summary proj__anim">
              {project.summary}
            </p>

            <div className="proj__links proj__anim">
              {project.links.repo && (
                <a
                  href={project.links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
              )}

              {project.links.live && (
                <a
                  href={project.links.live}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live demo ↗
                </a>
              )}
            </div>

            <ul
              className="proj__stack proj__anim"
              aria-label="Tech stack"
            >
              {project.tags.map((tag) => (
                <li key={tag}>
                  <button
                    type="button"
                    className="proj__chip"
                    {...inspect(tag)}
                    style={
                      active === tag ||
                      (selected &&
                        tools(
                          selected.id
                        ).includes(tag))
                        ? glow
                        : undefined
                    }
                  >
                    {tag}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="build__schematic">
          <div className="schematic">
            <FlowCanvas
              index={index}
              accent={project.accent}
              reduced={reduced}
            />

            <div
              key={project.id}
              className="schematic__inner"
            >
              {animate && (
                <NodeBurst
                  color={project.accent}
                  direction={direction}
                />
              )}

              <Wires
                lit={lit}
                animate={animate}
              />

              {project.flow.map((node) => {
                const Icon =
                  icons[node.icon];

                const hot =
                  lit.includes(node.slot);

                return (
                  <button
                    key={node.id}
                    type="button"
                    className="sys-node"
                    data-slot={node.slot}
                    {...inspect(node.id)}
                    style={
                      hot
                        ? glow
                        : lit.length
                          ? {
                              filter:
                                "opacity(0.42)",
                            }
                          : undefined
                    }
                  >
                    <span
                      className="sys-node__icon"
                      aria-hidden="true"
                    >
                      <Icon
                        size={18}
                        className="sys-icon"
                      />
                    </span>

                    <span className="sys-node__text">
                      <span className="sys-node__label">
                        {node.title}
                      </span>

                      <span className="sys-node__tech">
                        {node.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <aside
          ref={panel}
          id="build-details"
          className="build__inspector"
          aria-live="polite"
        >
          <div className="build-detail">
            {pin && (
              <button
                type="button"
                aria-label="Show build log"
                onClick={clear}
                style={{
                  float: "right",
                  padding: 6,
                }}
              >
                <X size={16} />
              </button>
            )}

            <p className="hud-label inspector__kind">
              {selected
                ? "MODULE"
                : active
                  ? "TECHNOLOGY"
                  : "BUILD LOG"}

              {" / "}

              {project.category.toUpperCase()}
            </p>

            {active ? (
              <div
                style={{
                  fontSize: 13,
                  color: "var(--ink-2)",
                }}
              >
                <h3
                  style={{
                    color: "var(--ink)",
                    fontSize: 18,
                  }}
                >
                  <Decode
                    value={
                      selected?.title ??
                      active
                    }
                  />
                </h3>

                {selected ? (
                  <>
                    <p
                      style={{
                        color:
                          "var(--accent)",
                        marginBlock: 4,
                      }}
                    >
                      {tools(
                        selected.id
                      ).join(" · ")}
                    </p>

                    <p>
                      {info[
                        selected.id
                      ]?.[1] ??
                        selected.subtitle}
                    </p>
                  </>
                ) : (
                  <p>
                    {matches
                      .map((n) => n.title)
                      .join(" · ")}
                  </p>
                )}
              </div>
            ) : (
              <ol
                className="inspector__log"
                key={project.id}
              >
                {project.buildLog.map(
                  (line, i) => (
                    <li
                      key={line}
                      style={
                        {
                          "--d":
                            i * 0.1 + "s",
                        } as CSSProperties
                      }
                    >
                      <span className="inspector__n hud-label">
                        {number(i + 1)}
                      </span>

                      <span>{line}</span>
                    </li>
                  )
                )}
              </ol>
            )}
          </div>
        </aside>

        <ol
          className="build__rail"
          aria-label="Projects"
        >
          {projects.map((p, i) => (
            <li
              key={p.id}
              className={
                i === index
                  ? "rail__item is-active"
                  : "rail__item"
              }
            >
              <button
                type="button"
                className="rail__btn"
                aria-current={
                  i === index
                    ? "true"
                    : undefined
                }
                aria-label={p.title}
                onClick={() => go(i)}
              >
                <span className="hud-label rail__n">
                  {number(i + 1)}
                </span>

                <span className="rail__name">
                  {p.title}
                </span>

                <span
                  className="rail__bar"
                  aria-hidden="true"
                >
                  <i />
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}