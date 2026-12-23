import { useMemo, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import ChapterHead from "../components/ChapterHead";
import SkillOrbit, { type ActiveSkill } from "../components/SkillOrbit";
import { education, skillOrbits } from "../data/portfolio";

export default function Learn() {
  const [hovered, setHovered] = useState<ActiveSkill>(null);
  const [pinned, setPinned] = useState<ActiveSkill>(null);
  const [legendHover, setLegendHover] = useState<string | null>(null);
  const [solo, setSolo] = useState<string | null>(null);

  const active = hovered ?? pinned;
  const focusOrbit = active?.orbitId ?? legendHover ?? solo;
  const activeOrbit = active ? skillOrbits.find((orbit) => orbit.id === active.orbitId) ?? null : null;

  const { totalSkills, traced } = useMemo(() => {
    const skills = skillOrbits.flatMap((orbit) => orbit.skills);
    return {
      totalSkills: skills.length,
      traced: skills.filter((skill) => Boolean(skill.trace)).length,
    };
  }, []);

  const toggleSolo = (id: string) => setSolo((current) => (current === id ? null : id));

  return (
    <section id="learn" className="learn" aria-label="Chapter 01 — Learn">
      <div className="learn__stage">
        <div className="learn__bg" aria-hidden="true" />

        <div className="learn__left">
          <ChapterHead
            index="CHAPTER 01"
            label="EDUCATION & SKILLS"
            heading="LEARN"
            caption="The core — and everything that orbits it."
          />
        </div>

        {/* Core education */}
        <aside className="learn__edu">
          <p className="hud-label edu__label">
            <span className="edu__led" aria-hidden="true" />
            <span>CORE · EDUCATION</span>
          </p>
          <h3 className="edu__school">{education.institution}</h3>
          <p className="edu__degree">{education.degree}</p>
          <p className="hud-label edu__period">{education.period}</p>
          <div className="edu__schools">
            <p className="edu__school-name">{education.school.name}</p>
            <p className="edu__school-detail">{education.school.detail}</p>
          </div>
        </aside>

        {/* Orbital skill constellation */}
        <div className="learn__orbit">
          <SkillOrbit
            orbits={skillOrbits}
            active={active}
            focusOrbit={focusOrbit}
            solo={solo}
            cgpa={education.cgpa}
            onHover={setHovered}
            onPin={(orbitId, skill) =>
              setPinned((current) =>
                current && current.orbitId === orbitId && current.skill.name === skill.name
                  ? null
                  : { orbitId, skill },
              )
            }
          />
        </div>

        {/* Orbit legend / filters */}
        <div className="learn__legend">
          <p className="hud-label legend__label">ORBITS</p>
          <ul>
            {skillOrbits.map((orbit) => {
              const isOn = focusOrbit === orbit.id;
              return (
                <li key={orbit.id}>
                  <button
                    type="button"
                    className={`legend__item ${isOn ? "is-on" : ""}`}
                    style={{ "--c": orbit.color } as CSSProperties}
                    aria-pressed={solo === orbit.id}
                    title={`Highlight the ${orbit.label} orbit`}
                    onMouseEnter={() => setLegendHover(orbit.id)}
                    onMouseLeave={() => setLegendHover(null)}
                    onFocus={() => setLegendHover(orbit.id)}
                    onBlur={() => setLegendHover(null)}
                    onClick={() => toggleSolo(orbit.id)}
                  >
                    <svg width="34" height="18" viewBox="0 0 34 18" aria-hidden="true">
                      <ellipse
                        cx="17"
                        cy="9"
                        rx="14"
                        ry="5.5"
                        transform={`rotate(${orbit.tilt} 17 9)`}
                      />
                    </svg>
                    <span>{orbit.label}</span>
                    <span className="hud-label legend__count">
                      {String(orbit.skills.length).padStart(2, "0")}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Signal trace card */}
        <div className="learn__detail">
          <aside className="skill-detail" aria-live="polite">
            <div className="skill-detail__head">
              <span className="hud-label skill-detail__cat">
                {activeOrbit ? activeOrbit.label : solo ? "ORBIT FILTERED" : "SIGNAL TRACE"}
              </span>
              {pinned && (
                <button
                  type="button"
                  className="skill-detail__close"
                  aria-label="Clear pinned skill"
                  onClick={() => setPinned(null)}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {active ? (
              <div key={`${active.orbitId}-${active.skill.name}`} className="skill-detail__body">
                <h3 className="skill-detail__title">{active.skill.name}</h3>
                <p className="hud-label skill-detail__sub">WHERE IT&apos;S BEEN USED</p>
                <p className="skill-detail__note">
                  {active.skill.trace ?? "Part of my day-to-day toolkit."}
                </p>
              </div>
            ) : (
              <div className="skill-detail__body">
                <h3 className="skill-detail__title">Hover a skill</h3>
                <p className="skill-detail__note">
                  Every dot on the orbits is something I&apos;ve worked with. Hover, focus or tap a
                  skill to trace where it&apos;s been used — or drag the orbits to spin them.
                </p>
              </div>
            )}

            <p className="hud-label skill-detail__stats">
              <span>{String(totalSkills).padStart(2, "0")} SKILLS</span>
              <span>{String(skillOrbits.length).padStart(2, "0")} ORBITS</span>
              <span>{String(traced).padStart(2, "0")} FIELD NOTES</span>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
