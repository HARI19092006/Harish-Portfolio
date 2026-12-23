import DotHeading from "./DotHeading";

type ChapterHeadProps = {
  /** e.g. "CHAPTER 01". */
  index: string;
  /** e.g. "EDUCATION & SKILLS". */
  label: string;
  /** Pixel-matrix word, e.g. "LEARN". */
  heading: string;
  caption?: string;
};

/** Shared chapter opener: HUD eyebrow + dot-matrix heading + one-line caption. */
export default function ChapterHead({ index, label, heading, caption }: ChapterHeadProps) {
  return (
    <header className="chapter-head">
      <p className="hud-label chapter-head__label">
        <span className="chapter-head__index">{index}</span>
        <span aria-hidden="true">/</span>
        <span>{label}</span>
      </p>
      <h2 className="chapter-head__title">
        <DotHeading text={heading} />
      </h2>
      {caption && <p className="chapter-head__caption">{caption}</p>}
    </header>
  );
}
