import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import ChapterHead from "../components/ChapterHead";

import { Decode } from "../components/Motion";

import RadarCanvas, {
  computeRadarGeo,
  type RadarGeo,
  type RadarState,
} from "../components/RadarCanvas";

import {
  missions,
  type Mission,
} from "../data/portfolio";

import {
  usePrefersReducedMotion,
} from "../lib/hooks";

import {
  ScrollTrigger,
  scrollToTarget,
} from "../lib/scroll";

const MONTHS =
  "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ");

const INTRO = 0.32;

const STEPS =
  INTRO + missions.length;

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n));

const pad = (n: number) =>
  String(n).padStart(2, "0");

function month(ym: string) {
  const [year, m] =
    ym.split("-").map(Number);

  return year * 12 + m - 1;
}

function label(n: number) {
  return (
    MONTHS[n % 12] +
    " " +
    Math.floor(n / 12)
  );
}

const starts = missions.map(
  (m) => month(m.window.from)
);

const bars = missions.map(
  ({ bar }) => ({
    from: month(bar.from),

    end:
      month(bar.to) +
      (bar.open ? 0 : 1),
  })
);

const first =
  Math.floor(
    Math.min(
      ...bars.map((b) => b.from)
    ) / 12
  ) * 12;

const end =
  Math.ceil(
    Math.max(
      ...bars.map((b) => b.end)
    ) / 12
  ) * 12;

const span = end - first;

const ticks = Array.from(
  { length: span },
  (_, i) => first + i
);

function position(progress: number) {
  const travel =
    clamp(progress) * STEPS - INTRO;

  const index = Math.min(
    missions.length - 1,

    Math.floor(
      Math.max(0, travel)
    )
  );

  const local =
    clamp(travel - index);

  const from = starts[index];

  const until =
    starts[index + 1] ??
    month(missions[index].window.to) + 1;

  const date = Math.min(
    until - 0.0001,

    from +
      (until - from) * local
  );

  return {
    index,
    local,
    date,

    active:
      travel < 0 ? -1 : index,
  };
}

type Navigate = (
  index: number
) => void;

function FlightPlan({
  go,
  compact,
}: {
  go: Navigate;
  compact: boolean;
}) {
  return (
    <article className="dossier flight-plan">
      <p className="hud-label dossier__kicker">
        FLIGHT PLAN
      </p>

      <h3
        className="dossier__role"
        style={{
          margin: "8px 0 14px",
        }}
      >
        Education, training &amp; internship
      </h3>

      {missions.map((m, i) => (
        <button
          key={m.id}
          type="button"
          onClick={() => go(i)}
          aria-label={
            m.short + " - " + m.role
          }
          style={{
            display: "flex",

            alignItems: "center",

            gap: 12,

            width: "100%",

            textAlign: "left",

            borderTop:
              "1px solid var(--line)",

            padding: compact
              ? "9px 0"
              : "15px 0",

            fontSize: compact
              ? 13
              : 15,

            animation:
              `log-in 0.48s var(--ease-out) ${i * 0.08}s both`,
          }}
        >
          <span
            className="hud-label"
            style={{
              color: m.accent,
            }}
          >
            {pad(i + 1)}
          </span>

          <span
            style={{
              flex: 1,
            }}
          >
            <strong>
              {m.short}
            </strong>

            {!compact && (
              <small
                style={{
                  display: "block",
                  color: "var(--ink-2)",
                }}
              >
                {m.role}
              </small>
            )}
          </span>

          <ArrowRight
            size={17}
            color={m.accent}
            aria-hidden="true"
          />
        </button>
      ))}
    </article>
  );
}

function Details({
  item,
  index,
  go,
}: {
  item: Mission;
  index: number;
  go: Navigate;
}) {
  return (
    <article
      className={
        `dossier${item.current ? " is-current" : ""}`
      }
      style={
        {
          "--c": item.accent,
        } as CSSProperties
      }
    >
      <div className="dossier__head">
        <button
          type="button"
          className="hud-label dossier__kicker"
          onClick={() => go(-1)}
          aria-label="Back to flight plan"
          style={{
            display: "flex",

            alignItems: "center",

            gap: 7,

            minHeight: 28,
          }}
        >
          <ArrowLeft
            size={14}
            aria-hidden="true"
          />

          FLIGHT PLAN
        </button>

        <span
          className={
            item.current
              ? "dossier__live hud-label"
              : "hud-label dossier__kicker"
          }
        >
          {item.current && (
            <i aria-hidden="true" />
          )}

          {pad(index + 1)}
          {" / "}
          {pad(missions.length)}
        </span>
      </div>

      <h3 className="dossier__role">
        <Decode value={item.role} />
      </h3>

      <p className="dossier__org">
        <span
          className="dossier__swatch"
          aria-hidden="true"
        />

        <span>{item.org}</span>

        <span className="org-tag org-tag--lg">
          {item.tag}
        </span>
      </p>

      <p className="hud-label dossier__period">
        {item.period}
      </p>

      <p className="hud-label dossier__sub">
        LOG
      </p>

      <ol className="dossier__log">
        {item.log.map((line, i) => (
          <li
            key={line}
            style={
              {
                "--d":
                  i * 0.09 + "s",
              } as CSSProperties
            }
          >
            <span className="hud-label dossier__n">
              {pad(i + 1)}
            </span>

            <span>{line}</span>
          </li>
        ))}
      </ol>

      <p className="hud-label dossier__sub">
        LOADOUT
      </p>

      <ul className="dossier__stack">
        {item.loadout.map((skill) => (
          <li key={skill}>
            {skill}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function Explore() {
  const reduced =
    usePrefersReducedMotion();

  const wrap =
    useRef<HTMLElement>(null);

  const stage =
    useRef<HTMLDivElement>(null);

  const panel =
    useRef<HTMLDivElement>(null);

  const cursor =
    useRef<HTMLSpanElement>(null);

  const trigger =
    useRef<ScrollTrigger | null>(null);

  const previous = useRef(-1);

  const radar = useRef<RadarState>({
    index: 0,
    local: 0,
  });

  const [geo, setGeo] =
    useState<RadarGeo | null>(null);

  const [active, setActive] =
    useState(-1);

  const [date, setDate] =
    useState(starts[0]);

  const overview = active === -1;

  const mission =
    missions[overview ? 0 : active];

  const width = geo?.w ?? 1280;

  const interval =
    width >= 1120
      ? 2
      : width >= 680
        ? 3
        : width >= 360
          ? 6
          : 12;

  useLayoutEffect(() => {
    const el = stage.current;

    if (!el) return;

    const measure = () => {
      const w = el.clientWidth;

      const h = el.clientHeight;

      if (!w || !h) return;

      setGeo((old) =>
        old?.w === w &&
        old.h === h
          ? old
          : computeRadarGeo(w, h)
      );
    };

    measure();

    const observer =
      new ResizeObserver(measure);

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const el = wrap.current;

    if (!el) return;

    const fills =
      el.querySelectorAll<HTMLElement>(
        ".tl-fill"
      );

    let lastMonth = -1;

    let lastActive = -2;

    const update = (
      self: ScrollTrigger
    ) => {
      const p = position(
        self.progress
      );

      radar.current.index = p.index;

      radar.current.local = p.local;

      if (lastActive !== p.active) {
        lastActive = p.active;

        setActive(p.active);
      }

      const current =
        Math.floor(p.date);

      if (lastMonth !== current) {
        lastMonth = current;

        setDate(current);
      }

      if (cursor.current) {
        cursor.current.style.left =
          100 *
            clamp(
              (p.date - first) /
                span
            ) +
          "%";
      }

      fills.forEach((fill, i) => {
        const bar = bars[i];

        const amount = clamp(
          (p.date - bar.from) /
            (bar.end - bar.from)
        );

        fill.style.transform =
          `scaleX(${amount})`;
      });
    };

    const st = ScrollTrigger.create({
      trigger: el,

      start: "top top",

      end: "bottom bottom",

      onUpdate: update,

      onRefresh: update,
    });

    trigger.current = st;

    update(st);

    return () => {
      st.kill();

      trigger.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const box = panel.current;

    if (!box) return;

    box.scrollTop = 0;

    const dir = Math.sign(
      active - previous.current
    );

    previous.current = active;

    if (reduced || !dir) return;

    const slide =
      box.firstElementChild?.animate(
        [
          {
            translate:
              dir * 28 + "px 0",
          },
          {
            translate: "0px 0",
          },
        ],
        {
          duration: 480,
          easing:
            "cubic-bezier(.16,1,.3,1)",
        }
      );

    return () => {
      slide?.cancel();
    };
  }, [active, reduced]);

  function go(i: number) {
    const st = trigger.current;

    if (!st) return;

    const progress =
      i < 0
        ? 0
        : (
            INTRO +
            i +
            0.015
          ) / STEPS;

    scrollToTarget(
      st.start +
        (st.end - st.start) *
          progress
    );
  }

  return (
    <section
      id="explore"
      ref={wrap}
      className="explore"
      aria-label="Chapter 03 - Explore"
      style={
        {
          "--steps": STEPS,
        } as CSSProperties
      }
    >
      <div
        ref={stage}
        className="explore__stage"
      >
        {geo && (
          <RadarCanvas
            geo={geo}
            missions={missions}
            stateRef={radar}
            reduced={reduced}
          />
        )}

        <div
          className="explore__vignette"
          aria-hidden="true"
        />

        {geo &&
          missions.map((m, i) => (
            <button
              key={m.id}
              type="button"
              className={
                `gate-label${i === active ? " is-active" : ""}${m.current ? " is-featured" : ""}`
              }
              style={
                {
                  "--c": m.accent,
                } as CSSProperties
              }
              onClick={() => go(i)}
              aria-label={
                m.short +
                " - " +
                m.period
              }
              aria-current={
                i === active
                  ? "step"
                  : undefined
              }
            >
              <span className="gate-label__n hud-label">
                {pad(i + 1)}
              </span>

              <span className="gate-label__org">
                {m.short}

                {m.current && (
                  <span className="org-tag org-tag--live">
                    <i aria-hidden="true" />
                    LIVE
                  </span>
                )}
              </span>

              <span className="gate-label__period hud-label">
                {m.period}
              </span>
            </button>
          ))}

        <div className="explore__left">
          <ChapterHead
            index="CHAPTER 03"
            label="EXPERIENCE & TRAINING"
            heading="EXPLORE"
            caption="Scroll through my journey or choose a stop."
          />

          <div className="clock">
            <span className="hud-label clock__label">
              MISSION CLOCK
            </span>

            <strong className="clock__value">
              {label(date)}
            </strong>

            <span
              key={active}
              className="clock__status"
              style={{
                color: mission.accent,
              }}
            >
              {overview
                ? `Flight plan · ${missions.length} stops`
                : mission.status}
            </span>
          </div>
        </div>

        <div
          ref={panel}
          className="explore__dossier"
          aria-live="polite"
        >
          {overview ? (
            <FlightPlan
              go={go}
              compact={
                geo?.compact ?? false
              }
            />
          ) : (
            <Details
              key={mission.id}
              item={mission}
              index={active}
              go={go}
            />
          )}
        </div>

        <div className="explore__timeline">
          <div
            className="timeline"
            style={
              {
                "--lanes":
                  missions.length,

                "--accent":
                  mission.accent,
              } as CSSProperties
            }
          >
            <div className="timeline__lanes">
              {missions.map((m, i) => {
                const bar = bars[i];

                return (
                  <button
                    key={m.id}
                    type="button"
                    className={
                      `tl-bar${i === active ? " is-active" : ""}${m.current ? " is-current" : ""}`
                    }
                    style={
                      {
                        "--c": m.accent,

                        "--lane": i,

                        left:
                          100 *
                            (bar.from - first) /
                            span +
                          "%",

                        width:
                          100 *
                            (bar.end - bar.from) /
                            span +
                          "%",
                      } as CSSProperties
                    }
                    onClick={() => go(i)}
                    aria-label={
                      m.org +
                      " - " +
                      m.period
                    }
                    aria-current={
                      i === active
                        ? "step"
                        : undefined
                    }
                  >
                    <span
                      className="tl-fill"
                      aria-hidden="true"
                      style={{
                        position: "absolute",

                        inset: 0,

                        background: m.accent,

                        opacity: 0.28,

                        transformOrigin:
                          "left",

                        transform:
                          "scaleX(0)",
                      }}
                    />

                    <span
                      className="tl-bar__label"
                      style={{
                        position:
                          "relative",
                      }}
                    >
                      {m.short}
                    </span>
                  </button>
                );
              })}

              <span
                ref={cursor}
                className="timeline__cursor"
                aria-hidden="true"
              >
                <i />
              </span>
            </div>

            <div
              className="timeline__axis"
              aria-hidden="true"
            >
              {ticks.map((t) => {
                const m = t % 12;

                const kind =
                  m === 0
                    ? " is-year is-quarter"
                    : m % 3 === 0
                      ? " is-quarter"
                      : "";

                return (
                  <span
                    key={t}
                    className={
                      "tl-tick hud-label" +
                      kind
                    }
                  >
                    {m === 0 && (
                      <span
                        className="tl-tick__y hud-label"
                        style={{
                          left: 0,

                          right: "auto",

                          translate: "none",
                        }}
                      >
                        {t / 12}
                      </span>
                    )}

                    <span className="tl-tick__m">
                      {m % interval === 0
                        ? MONTHS[m]
                        : ""}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}