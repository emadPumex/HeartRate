type HeartbeatTraceProps = {
  bpm: number;
  alert: boolean;
};

// A single ECG-style beat, drawn twice back to back so the looped
// animation has no visible seam.
const BEAT_PATH =
  "M0,40 L18,40 L26,40 L32,16 L38,64 L44,8 L50,40 L58,40 L64,34 L70,40 L80,40";

export default function HeartbeatTrace({ bpm, alert }: HeartbeatTraceProps) {
  // Faster heart rate -> faster scroll, within a sane visual range.
  const duration = Math.max(0.6, Math.min(2.4, 60 / bpm));
  const color = alert ? "var(--pulse-high)" : "var(--pulse-normal)";

  return (
    <div className="relative h-20 w-full overflow-hidden rounded-md border border-panel-border bg-background/60">
      <svg
        className="trace-line absolute inset-y-0 left-0 h-full"
        width="240"
        height="80"
        viewBox="0 0 160 80"
        preserveAspectRatio="none"
        style={{ animationDuration: `${duration}s` }}
        aria-hidden="true"
      >
        <path
          id="beat"
          d={BEAT_PATH}
          fill="none"
          stroke={color}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <use href="#beat" x="80" />
      </svg>
    </div>
  );
}
