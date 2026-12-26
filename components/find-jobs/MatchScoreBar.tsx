type Props = {
  score: number;
};

// The bands are the ones the Find Jobs design shows
function fillClass(score: number): string {
  if (score >= 90) return "fill-success-alt";
  if (score >= 80) return "fill-info-medium";
  return "fill-warning";
}

export function MatchScoreBar({ score }: Props) {
  return (
    <div className="flex items-center gap-2">
      <svg
        aria-hidden
        className="h-1.5 w-[93px] shrink-0 overflow-hidden rounded-full bg-border-light"
      >
        {/* An SVG width attribute draws any score without an inline style */}
        <rect
          width={`${score}%`}
          height="100%"
          rx="3"
          className={fillClass(score)}
        />
      </svg>
      <span className="font-semibold text-text-dark">{score}%</span>
    </div>
  );
}
