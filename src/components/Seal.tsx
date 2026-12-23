import { useId } from "react";

type SealProps = {
  /** Text that runs around the circular seal. */
  text: string;
};

/** Rotating circular stamp used on the HackerRank credential visual. */
export default function Seal({ text }: SealProps) {
  const rawId = useId();
  const pathId = `seal-path-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ringText = `${text} · ${text} · `;

  return (
    <svg className="seal" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">
      <defs>
        <path
          id={pathId}
          d="M 60,60 m -43,0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
        />
      </defs>
      <circle className="seal__disc" cx="60" cy="60" r="57" />
      <circle className="seal__ring" cx="60" cy="60" r="52.5" />
      <circle className="seal__ring" cx="60" cy="60" r="34" strokeDasharray="2 4" />
      <g className="seal__spin">
        <text className="seal__text">
          <textPath href={`#${pathId}`} startOffset="0" textLength="270" lengthAdjust="spacing">
            {ringText}
          </textPath>
        </text>
      </g>
      <path
        className="seal__star"
        d="M60 42 L64.6 55.4 L78 60 L64.6 64.6 L60 78 L55.4 64.6 L42 60 L55.4 55.4 Z"
      />
      <circle className="seal__centre" cx="60" cy="60" r="12.5" />
      <path className="seal__check" d="M54.5 60 l4 4.2 7.5 -8.6" />
    </svg>
  );
}
